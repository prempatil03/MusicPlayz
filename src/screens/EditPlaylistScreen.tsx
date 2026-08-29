import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { extractPlaylistId, getPlaylistThumbnail, buildPlaylistUrl } from '../utils/youtube';

type EditPlaylistScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EditPlaylist'>;
type EditPlaylistScreenRouteProp = RouteProp<RootStackParamList, 'EditPlaylist'>;

export default function EditPlaylistScreen() {
  const { user } = useAuth();
  const { fetchPlaylistWithVideos, updatePlaylist, deletePlaylist } = usePlaylists();
  const navigation = useNavigation<EditPlaylistScreenNavigationProp>();
  const route = useRoute<EditPlaylistScreenRouteProp>();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewThumbnail, setPreviewThumbnail] = useState<string | null>(null);

  const { playlistId } = route.params;

  useEffect(() => {
    const loadPlaylist = async () => {
      const data = await fetchPlaylistWithVideos(playlistId);
      if (data) {
        setTitle(data.title);
        setDescription(data.description || '');
        setIsPublic(data.isPublic);
        setPlaylistUrl(data.youtubePlaylistUrl);
        setPreviewThumbnail(data.thumbnailUrl || getPlaylistThumbnail(data.youtubePlaylistId));
      }
      setLoading(false);
    };
    loadPlaylist();
  }, [playlistId, fetchPlaylistWithVideos]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a playlist title');
      return;
    }

    setSaving(true);
    try {
      await updatePlaylist(playlistId, {
        title: title.trim(),
        description: description.trim(),
        isPublic,
      });
      Alert.alert('Saved', 'Playlist updated successfully');
      navigation.goBack();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update playlist';
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Playlist</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.formContainer}>
          {previewThumbnail && (
            <View style={styles.previewContainer}>
              <View style={styles.previewThumbnail}>
                <Image source={{ uri: previewThumbnail }} style={styles.previewImage} />
              </View>
              <Text style={styles.previewText}>Current playlist cover</Text>
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Details</Text>

          <View style={styles.inputGroup}>
            <Ionicons name="text" size={24} color="#888" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Playlist Title"
              value={title}
              onChangeText={setTitle}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Ionicons name="create" size={24} color="#888" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description (optional)"
              value={description}
              onChangeText={setDescription}
              multiline
              autoCapitalize="sentences"
            />
          </View>

          <View style={styles.toggleContainer}>
            <View style={styles.toggleLabel}>
              <Text style={styles.toggleTitle}>Make Public</Text>
              <Text style={styles.toggleSubtitle}>Others can discover and play this playlist</Text>
            </View>
            <TouchableOpacity style={[
              styles.toggleTrack,
              isPublic && styles.toggleTrackOn
            ]} onPress={() => setIsPublic(!isPublic)}>
              <View style={[
                styles.toggleThumb,
                isPublic && styles.toggleThumbOn
              ]} />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>Delete Playlist</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 56,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#2a2a2a',
    marginVertical: 24,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  previewThumbnail: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#333',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewText: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#333',
  },
  toggleLabel: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  toggleSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  toggleTrack: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#444',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleTrackOn: {
    backgroundColor: '#1DB954',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  toggleThumbOn: {
    marginLeft: 24,
  },
  saveButton: {
    backgroundColor: '#1DB954',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  deleteButtonText: {
    color: '#ff4444',
    fontSize: 18,
    fontWeight: '600',
  },
});