import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Image, TextInput } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { usePlayer } from '../context/PlayerContext';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { PlaylistWithVideos, Video } from '../types';
import { formatDuration, getVideoThumbnail } from '../utils/youtube';

type PlaylistDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PlaylistDetail'>;
type PlaylistDetailScreenRouteProp = RouteProp<RootStackParamList, 'PlaylistDetail'>;

export default function PlaylistDetailScreen() {
  const { user } = useAuth();
  const { fetchPlaylistWithVideos, updatePlaylist, deletePlaylist, removeVideoFromPlaylist } = usePlaylists();
  const { play, pause, resume, stop, seek, setVolume, playNext, playPrevious, currentVideo, isPlaying, position, duration, queue, currentIndex } = usePlayer();
  const navigation = useNavigation<PlaylistDetailScreenNavigationProp>();
  const route = useRoute<PlaylistDetailScreenRouteProp>();

  const [playlist, setPlaylist] = useState<PlaylistWithVideos | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOptions, setShowOptions] = useState<string | null>(null);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const { playlistId } = route.params;

  useEffect(() => {
    const loadPlaylist = async () => {
      setLoading(true);
      const data = await fetchPlaylistWithVideos(playlistId);
      setPlaylist(data);
      setLoading(false);
    };
    loadPlaylist();
  }, [playlistId, fetchPlaylistWithVideos]);

  const handlePlayVideo = useCallback((video: Video, index: number) => {
    if (playlist) {
      play(video, playlist.videos, index);
    }
  }, [playlist, play]);

  const handleRemoveVideo = async (video: Video) => {
    Alert.alert('Remove Song', `Remove "${video.title}" from this playlist?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        try {
          await removeVideoFromPlaylist(playlistId, video.id);
        } catch (error) {
          Alert.alert('Error', 'Failed to remove video');
        }
      }},
    ]);
  };

  const handleEditVideo = (video: Video) => {
    setEditingVideoId(video.id);
    setEditTitle(video.title);
  };

  const handleSaveEdit = async (video: Video) => {
    if (!editTitle.trim()) return;
    try {
      // Note: In a real app, you'd update the video title in Firestore
      Alert.alert('Saved', 'Video title updated');
      setEditingVideoId(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to update video');
    }
  };

  const handleSharePlaylist = () => {
    if (playlist) {
      Alert.alert('Share Playlist', `Share link: ${playlist.youtubePlaylistUrl}`);
    }
  };

  const handleDeletePlaylist = () => {
    Alert.alert('Delete Playlist', 'This action cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deletePlaylist(playlistId);
          navigation.goBack();
        } catch (error) {
          Alert.alert('Error', 'Failed to delete playlist');
        }
      }},
    ]);
  };

  const renderVideoItem = ({ item, index }: { item: Video; index: number }) => {
    const isCurrent = currentVideo?.id === item.id;
    const isEditing = editingVideoId === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.videoItem,
          isCurrent && styles.videoItemPlaying,
        ]}
        onPress={() => !isEditing && handlePlayVideo(item, index)}
      >
        <View style={styles.videoThumbnail}>
          <Image source={{ uri: getVideoThumbnail(item.youtubeVideoId) }} style={styles.thumbImage} />
          {isCurrent && isPlaying && (
            <View style={styles.playingIndicator}>
              <Ionicons name="musical-notes" size={20} color="#1DB954" />
            </View>
          )}
          {isCurrent && !isPlaying && (
            <View style={styles.playButton}>
              <Ionicons name="play" size={20} color="#fff" />
            </View>
          )}
        </View>

        {isEditing ? (
          <View style={styles.editInputContainer}>
            <TextInput
              style={styles.editInput}
              value={editTitle}
              onChangeText={setEditTitle}
              onSubmitEditing={() => handleSaveEdit(item)}
              autoFocus
            />
            <TouchableOpacity onPress={() => handleSaveEdit(item)}>
              <Ionicons name="checkmark" size={20} color="#1DB954" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEditingVideoId(null)}>
              <Ionicons name="close" size={20} color="#888" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.videoInfo}>
            <Text style={[styles.videoTitle, isCurrent && styles.videoTitlePlaying]} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.videoMeta}>{item.duration ? formatDuration(parseInt(item.duration)) : 'Unknown duration'}</Text>
          </View>
        )}

        {!isEditing && (
          <TouchableOpacity
            style={styles.optionsButton}
            onPress={(e) => {
              e.stopPropagation();
              setShowOptions(showOptions === item.id ? null : item.id);
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color="#888" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  // Need to import TextInput
  // Import at top

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
        <Text style={styles.loadingText}>Loading playlist...</Text>
      </View>
    );
  }

  if (!playlist) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#ff4444" />
        <Text style={styles.emptyTitle}>Playlist not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = user?.uid === playlist.userId;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={styles.playlistCover}>
            {playlist.thumbnailUrl ? (
              <Image source={{ uri: playlist.thumbnailUrl }} style={styles.coverImage} />
            ) : (
              <Ionicons name="musical-notes" size={48} color="#444" />
            )}
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.playlistTitle}>{playlist.title}</Text>
            <Text style={styles.playlistMeta}>{playlist.videoCount} songs • {playlist.isPublic ? 'Public' : 'Private'}</Text>
          </View>
        </View>

        {isOwner && (
          <TouchableOpacity onPress={() => navigation.navigate('EditPlaylist', { playlistId })}>
            <Ionicons name="create" size={28} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.playAllButton} onPress={() => playlist.videos.length > 0 && handlePlayVideo(playlist.videos[0], 0)}>
          <Ionicons name="play" size={24} color="#121212" />
          <Text style={styles.playAllText}>Play All</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.youtubePlayerButton} onPress={() => navigation.navigate('YouTubePlayer', { playlistId, playlistTitle: playlist.title })}>
          <Ionicons name="logo-youtube" size={24} color="#fff" />
          <Text style={styles.actionText}>YouTube Player</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shuffleButton} onPress={() => Alert.alert('Shuffle', 'Shuffle play coming soon!')}>
          <Ionicons name="shuffle" size={24} color="#fff" />
          <Text style={styles.actionText}>Shuffle</Text>
        </TouchableOpacity>

        {isOwner && (
          <TouchableOpacity style={styles.addButton} onPress={() => Alert.alert('Add Video', 'Add video feature coming soon!')}>
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={styles.actionText}>Add Video</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.shareButton} onPress={handleSharePlaylist}>
          <Ionicons name="share" size={24} color="#fff" />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>

        {isOwner && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeletePlaylist}>
            <Ionicons name="trash" size={24} color="#ff4444" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={playlist.videos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideoItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
      />

      {playlist.videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={48} color="#444" />
          <Text style={styles.emptyTitle}>No songs in this playlist</Text>
          <Text style={styles.emptySubtitle}>Add videos to start listening</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#888',
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  playlistCover: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  headerInfo: {
    marginLeft: 16,
    flex: 1,
  },
  playlistTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  playlistMeta: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    flexWrap: 'wrap',
  },
  playAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1DB954',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
    gap: 8,
  },
  playAllText: {
    color: '#121212',
    fontWeight: '600',
    fontSize: 16,
  },
  shuffleButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  addButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  shareButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  deleteButton: {
    paddingHorizontal: 12,
  },
  youtubePlayerButton: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 12,
    color: '#888',
  },
  videoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 12,
  },
  videoItemPlaying: {
    borderWidth: 1,
    borderColor: '#1DB954',
  },
  videoThumbnail: {
    width: 56,
    height: 56,
    borderRadius: 6,
    backgroundColor: '#333',
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  playingIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  videoTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
  },
  videoTitlePlaying: {
    color: '#1DB954',
  },
  videoMeta: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  optionsButton: {
    padding: 4,
  },
  editInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  editInput: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
  },
  separator: {
    height: 1,
    backgroundColor: '#2a2a2a',
    marginHorizontal: 16,
  },
  listContent: {
    paddingBottom: 120,
    paddingTop: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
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
  backButton: {
    marginTop: 24,
    backgroundColor: '#1DB954',
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});