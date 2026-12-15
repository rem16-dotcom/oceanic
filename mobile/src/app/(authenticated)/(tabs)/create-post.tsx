import axios from '@/api/axios';
import { colors } from '@/src/theme';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleCreatePost = async () => {
    if (!title || !description) {
      if (Platform.OS === 'web') window.alert('Please fill in title and description');
      else Alert.alert('Error', 'Please fill in title and description');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);

    if (image) {
      if (Platform.OS === 'web') {
        const response = await fetch(image);
        const blob = await response.blob();
        const ext = blob.type.split('/')[1] || 'jpg';
        formData.append('image', blob, `upload.${ext}`);
      } else {
        const filename = image.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('image', { uri: image, name: filename, type } as any);
      }
    }

    try {
      await axios.post('/post', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (Platform.OS === 'web') window.alert('Pin created successfully!');
      else Alert.alert('Success', 'Pin created successfully!');

      setTitle('');
      setDescription('');
      setImage(null);
      router.replace('/(authenticated)/(tabs)/home');
    } catch (error: any) {
      console.log('ERROR DETAILS:', error.response?.data || error.message);

      let errorMsg = 'Failed to create pin';
      if (error.response?.data?.errors) {
        errorMsg = Object.values(error.response.data.errors).flat().join('\n');
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }

      if (Platform.OS === 'web') window.alert(errorMsg);
      else Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.replace('/(authenticated)/(tabs)/home')} hitSlop={10}>
          <Feather name="x" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>Create Pin</Text>
        <TouchableOpacity
          onPress={handleCreatePost}
          disabled={loading}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 20,
            opacity: loading ? 0.6 : 1,
            minWidth: 80,
            alignItems: 'center',
          }}
        >
          {loading ? <ActivityIndicator color={colors.text} /> : <Text style={{ color: colors.text, fontWeight: '700' }}>Publish</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* Image picker */}
        <TouchableOpacity activeOpacity={0.85} onPress={pickImage}>
          {image ? (
            <View>
              <Image
                source={{ uri: image }}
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
                <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13 }}>Change</Text>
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
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name="arrow-up" size={26} color={colors.text} />
              </View>
              <Text style={{ color: colors.textMuted, fontSize: 15 }}>Tap to add a photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <TextInput
          style={{
            color: colors.text,
            fontSize: 24,
            fontWeight: '700',
            marginTop: 24,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
          placeholder="Add a title"
          placeholderTextColor={colors.textDim}
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={{
            color: colors.text,
            fontSize: 16,
            marginTop: 16,
            paddingVertical: 10,
            minHeight: 110,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
          placeholder="Tell everyone what your Pin is about"
          placeholderTextColor={colors.textDim}
          multiline
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
