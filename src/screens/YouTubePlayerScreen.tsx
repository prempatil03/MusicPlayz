import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform, BackHandler } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';

type YouTubePlayerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'YouTubePlayer'>;
type YouTubePlayerScreenRouteProp = RouteProp<RootStackParamList, 'YouTubePlayer'>;

// Type assertion helper
type YouTubePlayerParams = { playlistId: string; playlistTitle: string };

export default function YouTubePlayerScreen() {
  const navigation = useNavigation<YouTubePlayerScreenNavigationProp>();
  const route = useRoute<YouTubePlayerScreenRouteProp>();
  const { playlistId, playlistTitle } = route.params;

  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);

  const embedUrl = `https://www.youtube.com/embed/videoseries?list=${playlistId}&autoplay=1&controls=1&rel=0&modestbranding=1&playsinline=1`;

  // Handle hardware back button on Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => backHandler.remove();
  }, [canGoBack]);

  const webViewRef = React.useRef<WebView>(null);

  const onNavigationStateChange = (navState: { canGoBack: boolean }) => {
    setCanGoBack(navState.canGoBack);
  };

  const onLoadEnd = () => {
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>{playlistTitle}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* WebView with YouTube Embed */}
      <View style={styles.webViewContainer}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#1DB954" />
            <Text style={styles.loadingText}>Loading YouTube Player...</Text>
          </View>
        )}
        <WebView
          ref={webViewRef}
          source={{ uri: embedUrl }}
          style={styles.webView}
          onNavigationStateChange={onNavigationStateChange}
          onLoadEnd={onLoadEnd}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          mixedContentMode="always"
          // iOS specific
          allowsLinkPreview={false}
          // Android specific
          thirdPartyCookiesEnabled={true}
          userAgent={`${Platform.OS === 'ios' ? '' : 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36'} MusicPlayz/1.0`}
        />
      </View>
    </View>
  );
}

import { TouchableOpacity, Text } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
});