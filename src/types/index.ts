export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
}

export interface Playlist {
  id: string;
  userId: string;
  title: string;
  description?: string;
  youtubePlaylistId: string;
  youtubePlaylistUrl: string;
  thumbnailUrl?: string;
  videoCount: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Video {
  id: string;
  playlistId: string;
  title: string;
  description?: string;
  youtubeVideoId: string;
  youtubeVideoUrl: string;
  thumbnailUrl: string;
  duration?: string;
  position: number;
  addedAt: Date;
}

export interface PlaylistWithVideos extends Playlist {
  videos: Video[];
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface PlaylistState {
  playlists: Playlist[];
  currentPlaylist: PlaylistWithVideos | null;
  loading: boolean;
  error: string | null;
}

export interface PlayerState {
  currentVideo: Video | null;
  isPlaying: boolean;
  position: number;
  duration: number | undefined;
  volume: number;
  queue: Video[];
  currentIndex: number;
}