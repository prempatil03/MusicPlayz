import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { Playlist, Video, PlaylistWithVideos, PlaylistState } from '../types';

interface PlaylistContextType extends PlaylistState {
  fetchUserPlaylists: (userId: string) => () => void;
  fetchPublicPlaylists: () => () => void;
  createPlaylist: (data: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updatePlaylist: (id: string, data: Partial<Playlist>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  fetchPlaylistWithVideos: (playlistId: string) => Promise<PlaylistWithVideos | null>;
  addVideoToPlaylist: (playlistId: string, video: Omit<Video, 'id' | 'playlistId' | 'addedAt'>) => Promise<void>;
  removeVideoFromPlaylist: (playlistId: string, videoId: string) => Promise<void>;
  reorderVideos: (playlistId: string, videos: Video[]) => Promise<void>;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(undefined);

const convertTimestamp = (timestamp: Timestamp | Date | undefined): Date => {
  if (!timestamp) return new Date();
  if (timestamp instanceof Date) return timestamp;
  if (timestamp instanceof Timestamp) return timestamp.toDate();
  return new Date();
};

export const PlaylistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlaylistState>({
    playlists: [],
    currentPlaylist: null,
    loading: false,
    error: null,
  });

  const fetchUserPlaylists = useCallback((userId: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const q = query(
      collection(db, 'playlists'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const playlists = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: convertTimestamp(doc.data().createdAt),
        updatedAt: convertTimestamp(doc.data().updatedAt),
      })) as Playlist[];
      setState((prev) => ({ ...prev, playlists, loading: false }));
    }, (error) => {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
    });

    return unsubscribe;
  }, []);

  const fetchPublicPlaylists = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const q = query(
      collection(db, 'playlists'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const playlists = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: convertTimestamp(doc.data().createdAt),
        updatedAt: convertTimestamp(doc.data().updatedAt),
      })) as Playlist[];
      setState((prev) => ({ ...prev, playlists, loading: false }));
    }, (error) => {
      setState((prev) => ({ ...prev, error: error.message, loading: false }));
    });

    return unsubscribe;
  }, []);

  const createPlaylist = async (data: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const docRef = await addDoc(collection(db, 'playlists'), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create playlist';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  const updatePlaylist = async (id: string, data: Partial<Playlist>) => {
    try {
      await updateDoc(doc(db, 'playlists', id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update playlist';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  const deletePlaylist = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'playlists', id));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete playlist';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  const fetchPlaylistWithVideos = async (playlistId: string): Promise<PlaylistWithVideos | null> => {
    try {
      const playlistDoc = await getDocs(query(collection(db, 'playlists'), where('__name__', '==', playlistId)));
      if (playlistDoc.empty) return null;

      const playlistData = playlistDoc.docs[0].data();
      const playlist: Playlist = {
        id: playlistDoc.docs[0].id,
        ...playlistData,
        createdAt: convertTimestamp(playlistData.createdAt),
        updatedAt: convertTimestamp(playlistData.updatedAt),
      } as Playlist;

      const videosQuery = query(
        collection(db, 'playlists', playlistId, 'videos'),
        orderBy('position', 'asc')
      );
      const videosSnapshot = await getDocs(videosQuery);
      const videos = videosSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        addedAt: convertTimestamp(doc.data().addedAt),
      })) as Video[];

      const playlistWithVideos: PlaylistWithVideos = { ...playlist, videos };
      return playlistWithVideos;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch playlist';
      setState((prev) => ({ ...prev, error: message }));
      return null;
    }
  };

  const addVideoToPlaylist = async (playlistId: string, video: Omit<Video, 'id' | 'playlistId' | 'addedAt'>) => {
    try {
      await addDoc(collection(db, 'playlists', playlistId, 'videos'), {
        ...video,
        playlistId,
        addedAt: serverTimestamp(),
      });
      await updatePlaylist(playlistId, { videoCount: (state.currentPlaylist?.videos.length || 0) + 1 });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add video';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  const removeVideoFromPlaylist = async (playlistId: string, videoId: string) => {
    try {
      await deleteDoc(doc(db, 'playlists', playlistId, 'videos', videoId));
      await updatePlaylist(playlistId, { videoCount: Math.max(0, (state.currentPlaylist?.videos.length || 1) - 1) });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to remove video';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  const reorderVideos = async (playlistId: string, videos: Video[]) => {
    try {
      const batch = videos.map((video, index) =>
        updateDoc(doc(db, 'playlists', playlistId, 'videos', video.id), { position: index })
      );
      await Promise.all(batch);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reorder videos';
      setState((prev) => ({ ...prev, error: message }));
      throw error;
    }
  };

  return (
    <PlaylistContext.Provider
      value={{
        ...state,
        fetchUserPlaylists,
        fetchPublicPlaylists,
        createPlaylist,
        updatePlaylist,
        deletePlaylist,
        fetchPlaylistWithVideos,
        addVideoToPlaylist,
        removeVideoFromPlaylist,
        reorderVideos,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylists = (): PlaylistContextType => {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error('usePlaylists must be used within a PlaylistProvider');
  }
  return context;
};