import axios from '@/api/axios';
import { colors, storageUrl } from '@/src/theme';
import { notify } from '@/src/utils/dialog';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type FieldErrors = { title?: string; description?: string; image?: string };

export default function EditPost() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [newImage, setNewImage] = useState<ImagePicker.ImagePickerAsset | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loadFailed, setLoadFailed] = useState(false);

  // Load the current post into the form every time this screen is opened (tab screens stay mounted).
  useFocusEffect(
    useCallback(() => {
      if (!id || id === 'undefined') {
        setLoadFailed(true);
        setLoading(false);
        return;
      }

      let active = true;
      setLoading(true);
      setLoadFailed(false);
      setErrors({});
      setNewImage(null);

      const fetchPost = async () => {
        try {
          const response = await axios.get(`/post/${id}`);
          const post = response.data.post;
          if (!active) return;
          if (!post) {
            setLoadFailed(true);
            return;
          }
          setTitle(post.title ?? '');
          setDescription(post.description ?? '');
          setExistingImage(post.image ?? null);
        } catch (error) {
          console.log('Error fetching post for edit:', error);
          if (active) setLoadFailed(true);
        } finally {
          if (active) setLoading(false);
        }
      };
      fetchPost();

      return () => {
        active = false;
      };
    }, [id])
  );

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setNewImage(result.assets[0]);
    }
  };

  const handleUpdate = async () => {
    const clientErrors: FieldErrors = {};
    if (!title.trim()) clientErrors.title = 'The title field is required.';
    if (!description.trim()) clientErrors.description = 'The description field is required.';
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSaving(true);
    try {
      const formData = new FormData();
      // Laravel only reads multipart bodies sent with POST, so the request is POST + _method=PUT.
      // It is handled by the existing PUT /api/post/{id} route.
      formData.append('_method', 'PUT');
      formData.append('title', title);
      formData.append('description', description);

      if (newImage) {
        if (Platform.OS === 'web') {
          const blob = await (await fetch(newImage.uri)).blob();
          formData.append('image', blob, newImage.fileName || 'upload.jpg');
        } else {
          const filename = newImage.fileName || newImage.uri.split('/').pop() || 'photo.jpg';
          const type = newImage.mimeType || (filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
          formData.append('image', { uri: newImage.uri, name: filename, type } as any);
        }
      }

      await axios.post(`/post/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      // Back to Post details, which reloads the post when it regains focus.
      notify('Success', 'Pin updated successfully!', () => router.back());
    } catch (error: any) {
      console.log('Update Error:', error.response?.data || error.message);

      if (error.response?.status === 422 && error.response.data?.errors) {
        const e = error.response.data.errors;
        setErrors({ title: e.title?.[0], description: e.description?.[0], image: e.image?.[0] });
      } else if (!error.response) {
        notify('Error', 'Cannot reach the server. Check your connection and that the backend is running.');
      } else {
        notify('Error', error.response.data?.message || 'Failed to update pin');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (loadFailed) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 }}
      >
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>Could not load this pin</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 16, backgroundColor: colors.surface, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 }}
        >
          <Text style={{ color: colors.text, fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const previewUri = newImage?.uri || (existingImage ? storageUrl(existingImage) : null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="x" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>Edit Pin</Text>
        <TouchableOpacity
          onPress={handleUpdate}
          disabled={saving}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 20,
            opacity: saving ? 0.6 : 1,
            minWidth: 72,
            alignItems: 'center',
          }}
        >
          {saving ? <ActivityIndicator color={colors.text} /> : <Text style={{ color: colors.text, fontWeight: '700' }}>Save</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <TouchableOpacity activeOpacity={0.85} onPress={pickImage}>
          {previewUri ? (
            <View>
              <Image
                source={{ uri: previewUri }}
                style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 24, backgroundColor: colors.surface }}
                resizeMode="cover"
              />
              <View
                style={{
                  position: 'absolute',
                  right: 12,
                  bottom: 12,
                  backgroundColor: colors.overlay,
                  borderRadius: 20,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Feather name="edit-2" size={14} color={colors.text} />
                <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13 }}>Change photo</Text>
              </View>
            </View>
          ) : (
            <View
              style={{
                aspectRatio: 4 / 3,
                borderRadius: 24,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: colors.dashed,
                backgroundColor: colors.surfaceAlt,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <Feather name="image" size={32} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, fontSize: 15 }}>Tap to add a photo</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={{ color: colors.textDim, fontSize: 12, marginTop: 8, marginLeft: 4 }}>
          {newImage ? 'New photo selected' : 'Tap the photo to change it, or leave it to keep the current one'}
        </Text>
        {!!errors.image && <Text style={{ color: colors.danger, marginTop: 4, marginLeft: 4 }}>{errors.image}</Text>}

        <TextInput
          style={{
            color: colors.text,
            fontSize: 24,
            fontWeight: '700',
            marginTop: 24,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: errors.title ? colors.danger : colors.border,
          }}
          placeholder="Add a title"
          placeholderTextColor={colors.textDim}
          value={title}
          onChangeText={setTitle}
        />
        {!!errors.title && <Text style={{ color: colors.danger, marginTop: 4 }}>{errors.title}</Text>}

        <TextInput
          style={{
            color: colors.text,
            fontSize: 16,
            marginTop: 16,
            paddingVertical: 10,
            minHeight: 110,
            borderBottomWidth: 1,
            borderBottomColor: errors.description ? colors.danger : colors.border,
          }}
          placeholder="Tell everyone what your Pin is about"
          placeholderTextColor={colors.textDim}
          multiline
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />
        {!!errors.description && <Text style={{ color: colors.danger, marginTop: 4 }}>{errors.description}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
