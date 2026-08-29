import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, RefreshControl, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { Ionicons } from '@expo/vector-icons';
import { Playlist } from '../types';
import { RootStackParamList } from '../navigation/types';

export default function HomeScreen() {
  const { user } = useAuth();
  const { playlists, fetchUserPlaylists, loading, error } = usePlaylists();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      const unsubscribe = fetchUserPlaylists(user.uid);
      return unsubscribe;
    }
  }, [user, fetchUserPlaylists]);

  const onRefresh = () => {
    setRefreshing(true);
    if (user) {
      fetchUserPlaylists(user.uid);
    }
    setRefreshing(false);
  };

  const handlePlaylistPress = (playlist: Playlist) => {
    navigation.navigate('PlaylistDetail', { playlistId: playlist.id });
  };

  const handleAddPlaylist = () => {
    navigation.navigate('AddPlaylist');
  };

  const handleLongPress = (playlist: Playlist) => {
    Alert.alert(
      playlist.title,
      '',
      [
        { text: 'Edit', onPress: () => navigation.navigate('EditPlaylist', { playlistId: playlist.id }) },
        { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Delete', 'Delete playlist?', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive' }]) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  if (loading && playlists.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Playlists</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddPlaylist}>
          <Ionicons name="add" size={28} color="#1DB954" />
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.playlistCard}
            onPress={() => handlePlaylistPress(item)}
            onLongPress={() => handleLongPress(item)}
          >
            <View style={styles.playlistThumbnail}>
              {item.thumbnailUrl ? (
                <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnailImage} />
              ) : (
                <Ionicons name="musical-notes" size={40} color="#444" />
              )}
              <View style={styles.playOverlay}>
                <Ionicons name="play" size={32} color="#fff" />
              </View>
            </View>
            <View style={styles.playlistInfo}>
              <Text style={styles.playlistTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.playlistMeta}>{item.videoCount} songs • {item.isPublic ? 'Public' : 'Private'}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#666" />
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1DB954']} />
        }
      />

      {playlists.length === 0 && !loading && (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={64} color="#444" />
          <Text style={styles.emptyTitle}>No playlists yet</Text>
          <Text style={styles.emptySubtitle}>Add your first YouTube playlist to get started</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={handleAddPlaylist}>
            <Text style={styles.emptyButtonText}>Add Playlist</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1e1e1e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playlistCard: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  playlistThumbnail: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0,
  },
  playlistInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 12,
  },
  playlistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  playlistMeta: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#2a2a2a',
    marginHorizontal: 16,
  },
  listContent: {
    paddingBottom: 100, // Space for mini player
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#1DB954',
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    backgroundColor: '#ff4444',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#fff',
    textAlign: 'center',
  },
});