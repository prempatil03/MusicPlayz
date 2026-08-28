import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { PlaylistProvider } from './src/context/PlaylistContext';
import { PlayerProvider } from './src/context/PlayerContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import { Audio } from 'expo-av';

// Keep splash screen visible until we're ready
SplashScreen.preventAutoHideAsync();

const AppContent = () => {
  const { loading } = useAuth();
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Configure audio mode
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (error) {
        console.warn('Audio setup failed:', error);
      }
      setAppReady(true);
    };
    prepareApp();
  }, []);

  if (!appReady) {
    return (
      <View style={styles.splashContainer}>
        <Ionicons name="musical-notes" size={80} color="#1DB954" />
        <Text style={styles.splashText}>MusicPlayz</Text>
        <ActivityIndicator size="large" color="#1DB954" style={{ marginTop: 20 }} />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="musical-notes" size={60} color="#1DB954" />
        <ActivityIndicator size="large" color="#1DB954" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return <AppNavigator />;
};

const App = () => {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <PlaylistProvider>
        <PlayerProvider>
          <StatusBar barStyle="light-content" backgroundColor="#121212" />
          <AppContent />
        </PlayerProvider>
      </PlaylistProvider>
    </AuthProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginTop: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
});