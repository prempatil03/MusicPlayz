export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  PlaylistDetail: { playlistId: string };
  YouTubePlayer: { playlistId: string; playlistTitle: string };
  Search: undefined;
  Profile: undefined;
  AddPlaylist: undefined;
  EditPlaylist: { playlistId: string };
  PublicPlaylists: undefined;
  Settings: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Explore: undefined;
  Profile: undefined;
};