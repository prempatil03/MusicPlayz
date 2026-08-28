import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

/*
 * Firebase configuration loaded from environment variables.
 * Create a `src/services/firebase.config.ts` file (gitignored) with your credentials:
 *
 * export const firebaseConfig = {
 *   apiKey: "YOUR_API_KEY",
 *   authDomain: "YOUR_PROJECT.firebaseapp.com",
 *   projectId: "YOUR_PROJECT_ID",
 *   storageBucket: "YOUR_PROJECT.appspot.com",
 *   messagingSenderId: "YOUR_SENDER_ID",
 *   appId: "YOUR_APP_ID",
 * };
 */

let firebaseConfig: {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const config = require('./firebase.config').firebaseConfig;
  firebaseConfig = config;
} catch {
  // Fallback to environment variables (Expo/React Native)
  firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  };
}

// Validate config
const missingKeys = Object.entries(firebaseConfig).filter(([, v]) => !v).map(([k]) => k);
if (missingKeys.length > 0) {
  console.warn(
    `[Firebase] Missing config keys: ${missingKeys.join(', ')}. ` +
    `Create src/services/firebase.config.ts or set EXPO_PUBLIC_FIREBASE_* env vars.`
  );
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;