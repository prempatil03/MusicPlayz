import { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { Ionicons } from '@expo/vector-icons';
import { Playlist } from '../types';
import { RootStackParamList } from '../navigation/types';

export default function LibraryScreen() {
  const { user } = useAuth();
  const { playlists, fetchUserPlaylists, loading } = usePlaylists();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    if (user) {
      const unsubscribe = fetchUserPlaylists(user.uid);
      return unsubscribe;
    }
  }, [user, fetchUserPlaylists]);

  const handlePlaylistPress = (playlist: Playlist) => {
    navigation.navigate('PlaylistDetail', { playlistId: playlist.id } as { playlistId: string });
  };

  const handleLongPress = (playlist: Playlist) => {
    Alert.alert(
      playlist.title,
      '',
      [
        { text: 'Edit', onPress: () => navigation.navigate('EditPlaylist', { playlistId: playlist.id } as { playlistId: string }) },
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
        <Text style={styles.headerTitle}>Library</Text>
      </View>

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
      />

      {playlists.length === 0 && !loading && (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={64} color="#444" />
          <Text style={styles.emptyTitle}>Your library is empty</Text>
          <Text style={styles.emptySubtitle}>Add playlists from Home to see them here</Text>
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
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
    paddingBottom: 100,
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});