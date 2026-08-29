import React, { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';
import { Audio } from 'expo-av';
import { Video, PlayerState } from '../types';

interface PlayerContextType extends PlayerState {
  play: (video: Video, queue?: Video[], index?: number) => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => Promise<void>;
  seek: (position: number) => Promise<void>;
  setVolume: (volume: number) => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  setQueue: (queue: Video[], startIndex?: number) => Promise<void>;
  addToQueue: (video: Video) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlayerState>({
    currentVideo: null,
    isPlaying: false,
    position: 0,
    duration: 0,
    volume: 1,
    queue: [],
    currentIndex: 0,
  });

  const soundRef = useRef<Audio.Sound | null>(null);
  const positionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanupSound = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
    if (positionIntervalRef.current) {
      clearInterval(positionIntervalRef.current);
      positionIntervalRef.current = null;
    }
  }, []);

  const startPositionTracking = useCallback(() => {
    if (positionIntervalRef.current) {
      clearInterval(positionIntervalRef.current);
    }
    positionIntervalRef.current = setInterval(async () => {
      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          setState((prev) => ({
            ...prev,
            position: status.positionMillis,
            duration: status.durationMillis,
            isPlaying: status.isPlaying,
          }));

          // Auto-play next when current ends
          if (!status.isPlaying && status.didJustFinish && !status.isLooping) {
            await playNext();
          }
        }
      }
    }, 500);
  }, []);

  const play = useCallback(async (video: Video, queue?: Video[], index?: number) => {
    await cleanupSound();

    const newQueue = queue || [video];
    const startIndex = index !== undefined ? index : 0;

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: `https://www.youtube.com/watch?v=${video.youtubeVideoId}` },
        { shouldPlay: true, volume: state.volume }
      );

      soundRef.current = sound;
      setState((prev) => ({
        ...prev,
        currentVideo: video,
        isPlaying: true,
        queue: newQueue,
        currentIndex: startIndex,
        position: 0,
        duration: 0,
      }));

      startPositionTracking();

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setState((prev) => ({
            ...prev,
            position: status.positionMillis,
            duration: status.durationMillis,
            isPlaying: status.isPlaying,
          }));
        }
      });
    } catch (error) {
      console.error('Error playing video:', error);
      setState((prev) => ({ ...prev, isPlaying: false, error: 'Failed to play' }));
    }
  }, [cleanupSound, startPositionTracking, state.volume]);

  const pause = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.pauseAsync();
      setState((prev) => ({ ...prev, isPlaying: false }));
    }
  }, []);

  const resume = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.playAsync();
      setState((prev) => ({ ...prev, isPlaying: true }));
    }
  }, []);

  const stop = useCallback(async () => {
    await cleanupSound();
    setState((prev) => ({
      ...prev,
      currentVideo: null,
      isPlaying: false,
      position: 0,
      duration: 0,
      queue: [],
      currentIndex: 0,
    }));
  }, [cleanupSound]);

  const seek = useCallback(async (position: number) => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(position);
      setState((prev) => ({ ...prev, position }));
    }
  }, []);

  const setVolume = useCallback(async (volume: number) => {
    if (soundRef.current) {
      await soundRef.current.setVolumeAsync(volume);
    }
    setState((prev) => ({ ...prev, volume }));
  }, []);

  const playNext = useCallback(async () => {
    const { queue, currentIndex } = state;
    if (queue.length > 0 && currentIndex < queue.length - 1) {
      const nextIndex = currentIndex + 1;
      await play(queue[nextIndex], queue, nextIndex);
    }
  }, [state.queue, state.currentIndex, play]);

  const playPrevious = useCallback(async () => {
    const { queue, currentIndex } = state;
    if (queue.length > 0 && currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      await play(queue[prevIndex], queue, prevIndex);
    }
  }, [state.queue, state.currentIndex, play]);

  const setQueue = useCallback(async (queue: Video[], startIndex = 0) => {
    if (queue.length > 0) {
      await play(queue[startIndex], queue, startIndex);
    }
  }, [play]);

  const addToQueue = useCallback((video: Video) => {
    setState((prev) => ({
      ...prev,
      queue: [...prev.queue, video],
    }));
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState((prev) => {
      const newQueue = prev.queue.filter((_, i) => i !== index);
      let newIndex = prev.currentIndex;
      if (index < prev.currentIndex) {
        newIndex = prev.currentIndex - 1;
      } else if (index === prev.currentIndex && newQueue.length > 0) {
        newIndex = Math.min(prev.currentIndex, newQueue.length - 1);
      }
      return { ...prev, queue: newQueue, currentIndex: newIndex };
    });
  }, []);

  const clearQueue = useCallback(() => {
    setState((prev) => ({ ...prev, queue: [], currentIndex: 0 }));
  }, []);

  useEffect(() => {
    return () => {
      cleanupSound();
    };
  }, [cleanupSound]);

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        play,
        pause,
        resume,
        stop,
        seek,
        setVolume,
        playNext,
        playPrevious,
        setQueue,
        addToQueue,
        removeFromQueue,
        clearQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = (): PlayerContextType => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};