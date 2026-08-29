import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { Ionicons } from '@expo/vector-icons';
import { extractPlaylistId, getPlaylistThumbnail, buildPlaylistUrl } from '../utils/youtube';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';

type AddPlaylistScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddPlaylist'>;
type AddPlaylistScreenRouteProp = RouteProp<RootStackParamList, 'AddPlaylist'>;

export default function AddPlaylistScreen() {
  const { user } = useAuth();
  const { createPlaylist } = usePlaylists();
  const navigation = useNavigation<AddPlaylistScreenNavigationProp>();
  const route = useRoute<AddPlaylistScreenRouteProp>();

  const [playlistUrl, setPlaylistUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewThumbnail, setPreviewThumbnail] = useState<string | null>(null);

  const handleUrlChange = (text: string) => {
    setPlaylistUrl(text);
    const playlistId = extractPlaylistId(text);
    if (playlistId) {
      setPreviewThumbnail(getPlaylistThumbnail(playlistId));
      // Auto-fetch title from URL if possible
      if (!title) {
        setTitle(`Playlist ${playlistId.slice(0, 8)}`);
      }
    } else {
      setPreviewThumbnail(null);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'Please sign in first');
      return;
    }

    const playlistId = extractPlaylistId(playlistUrl);
    if (!playlistId) {
      Alert.alert('Error', 'Please enter a valid YouTube playlist URL');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a playlist title');
      return;
    }

    setLoading(true);
    try {
      await createPlaylist({
        userId: user.uid,
        title: title.trim(),
        description: description.trim(),
        youtubePlaylistId: playlistId,
        youtubePlaylistUrl: buildPlaylistUrl(playlistId),
        thumbnailUrl: previewThumbnail || getPlaylistThumbnail(playlistId),
        videoCount: 0,
        isPublic,
      });
      navigation.goBack();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create playlist';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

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
          <Text style={styles.headerTitle}>Add Playlist</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>YouTube Playlist Link</Text>
          <Text style={styles.sectionSubtitle}>Paste a YouTube playlist URL or playlist ID</Text>

          <View style={styles.inputGroup}>
            <Ionicons name="link" size={24} color="#888" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="https://youtube.com/playlist?list=PL..."
              value={playlistUrl}
              onChangeText={handleUrlChange}
              autoCapitalize="none"
            />
          </View>

          {previewThumbnail && (
            <View style={styles.previewContainer}>
              <View style={styles.previewThumbnail}>
                <Image source={{ uri: previewThumbnail }} style={styles.previewImage} />
              </View>
              <Text style={styles.previewText}>Playlist preview</Text>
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

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Add Playlist</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import { Image } from 'react-native';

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
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#888',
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
  submitButton: {
    backgroundColor: '#1DB954',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});