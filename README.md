# MusicPlayz

A React Native + Expo music player app where users can add YouTube playlist URLs and play them in-app.

## Features

- **User Authentication** — Email/password via Firebase Auth
- **Playlist Management** — Create, edit, delete, and share playlists
- **YouTube Integration** — Add YouTube playlist URLs; embedded WebView player for ad-free playback
- **Native Audio Player** — Background playback with expo-av
- **Public Playlists** — Browse and play playlists shared by other users
- **Real-time Sync** — Firestore listeners for live updates

## Tech Stack

- React Native with Expo SDK 57
- TypeScript
- Firebase Auth + Firestore
- React Navigation v6
- expo-av (native audio)
- react-native-webview (YouTube embed)

## Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS App Store / Google Play Store)

### 1. Clone & Install

```bash
cd MusicPlayz
npm install
```

### 2. Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password provider
3. Enable **Firestore Database** → Start in test mode (or set rules)
4. Get your Web App config: Project Settings → General → Your apps → Web app

### 3. Configure Credentials

**Option A: Local config file (recommended for development)**
```bash
cp src/services/firebase.template.ts src/services/firebase.config.ts
```
Edit `src/services/firebase.config.ts` and paste your Firebase config values.

**Option B: Environment variables**
Create a `.env` file in the project root:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 4. Run the App

```bash
npx expo start
```

- Press **w** to open in browser (web)
- Scan QR code with **Expo Go** app on your phone (mobile)
- Press **a** for Android emulator / **i** for iOS simulator

## Project Structure

```
src/
├── context/          # React Context providers (Auth, Playlists, Player)
├── navigation/       # React Navigation setup (stack + tabs)
├── screens/          # Screen components
│   ├── auth/         # Login, Register
│   ├── HomeScreen.tsx
│   ├── LibraryScreen.tsx
│   ├── ExploreScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── AddPlaylistScreen.tsx
│   ├── EditPlaylistScreen.tsx
│   ├── PlaylistDetailScreen.tsx
│   ├── PublicPlaylistsScreen.tsx
│   ├── SettingsScreen.tsx
│   └── YouTubePlayerScreen.tsx
├── services/         # Firebase config
├── types/            # TypeScript interfaces
└── utils/            # YouTube URL parsing, formatting
```

## Firestore Data Model

```
playlists/{playlistId}
  - title: string
  - description: string
  - youtubePlaylistUrl: string
  - youtubePlaylistId: string
  - thumbnailUrl: string
  - userId: string
  - userEmail: string
  - isPublic: boolean
  - videoCount: number
  - createdAt: Timestamp
  - updatedAt: Timestamp
  - videos/ (subcollection)
      {videoId}
      - title: string
      - youtubeVideoId: string
      - thumbnailUrl: string
      - duration: string
      - position: number
      - addedAt: Timestamp

users/{userId}
  - email: string
  - displayName: string
  - createdAt: Timestamp
```

## Security

- **Never commit real credentials** — `src/services/firebase.config.ts` is gitignored
- Use the template file `src/services/firebase.template.ts` as reference
- For production, set Firestore security rules (see `firestore.rules.example`)

## Scripts

```bash
npm start         # Start Expo dev server
npm run android   # Run on Android emulator
npm run ios       # Run on iOS simulator
npm run web       # Run in browser
npm run lint      # TypeScript type-check
```

## License

MIT — see [LICENSE](LICENSE) for details.