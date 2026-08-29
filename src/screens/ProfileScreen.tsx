import { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { Ionicons } from '@expo/vector-icons';
import { Playlist } from '../types';
import { RootStackParamList } from '../navigation/types';

export default function ProfileScreen() {
  const { user, signOut, loading: authLoading } = useAuth();
  const { playlists, fetchUserPlaylists, loading: playlistsLoading } = usePlaylists();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    if (user) {
      const unsubscribe = fetchUserPlaylists(user.uid);
      return unsubscribe;
    }
  }, [user, fetchUserPlaylists]);

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        try {
          await signOut();
        } catch (error) {
          Alert.alert('Error', 'Failed to sign out');
        }
      }},
    ]);
  };

  const handlePlaylistPress = (playlist: Playlist) => {
    navigation.navigate('PlaylistDetail', { playlistId: playlist.id });
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Not signed in</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileHeader}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={40} color="#666" />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.displayName}>{user.displayName}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Playlists</Text>
          <Text style={styles.sectionCount}>{playlists.length} playlists</Text>
        </View>

        {playlistsLoading && playlists.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#1DB954" />
          </View>
        ) : playlists.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="musical-notes-outline" size={48} color="#444" />
            <Text style={styles.emptyTitle}>No playlists yet</Text>
            <Text style={styles.emptySubtitle}>Add playlists from the Home tab</Text>
          </View>
        ) : (
          <View style={styles.playlistsList}>
            {playlists.map((playlist) => (
              <TouchableOpacity
                key={playlist.id}
                style={styles.playlistItem}
                onPress={() => handlePlaylistPress(playlist)}
              >
                <View style={styles.playlistThumb}>
                  {playlist.thumbnailUrl ? (
                    <Image source={{ uri: playlist.thumbnailUrl }} style={styles.thumbImage} />
                  ) : (
                    <Ionicons name="musical-notes" size={24} color="#666" />
                  )}
                </View>
                <View style={styles.playlistItemInfo}>
                  <Text style={styles.playlistItemTitle}>{playlist.title}</Text>
                  <Text style={styles.playlistItemMeta}>{playlist.videoCount} songs</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="settings" size={24} color="#fff" style={styles.settingsIcon} />
          <Text style={styles.settingsText}>Settings</Text>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.settingsButton, styles.signOutButton]} onPress={handleSignOut}>
          <Ionicons name="log-out" size={24} color="#ff4444" style={styles.settingsIcon} />
          <Text style={[styles.settingsText, { color: '#ff4444' }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>MusicPlayz v1.0.0</Text>
      </View>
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
    paddingTop: 20,
    paddingBottom: 10,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#333',
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  displayName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  email: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  sectionCount: {
    fontSize: 14,
    color: '#888',
  },
  playlistsList: {
    maxHeight: 300,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  playlistThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  playlistItemInfo: {
    marginLeft: 12,
    flex: 1,
  },
  playlistItemTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
  },
  playlistItemMeta: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  signOutButton: {
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
    marginTop: 4,
  },
  settingsIcon: {
    marginRight: 16,
    width: 28,
    textAlign: 'center',
  },
  settingsText: {
    fontSize: 16,
    color: '#fff',
    flex: 1,
  },
  versionContainer: {
    padding: 20,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
    color: '#555',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});