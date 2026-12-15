import axios from '@/api/axios';
import { useAuth } from '@/contexts/auth-context';
import { PinGrid, Post } from '@/src/components/pin-grid';
import { colors, storageUrl } from '@/src/theme';
import { notify } from '@/src/utils/dialog';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Profile() {
  const { user, uploadAvatar, logout } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyPosts = useCallback(async () => {
    try {
      const response = await axios.get('/post');
      const all: Post[] = response.data.posts;
      setMyPosts(all.filter((p) => p.user_id === user?.id));
    } catch (error) {
      console.log('Error fetching my posts:', error);
    } finally {
      setLoadingPosts(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      fetchMyPosts();
    }, [fetchMyPosts])
  );

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (result.canceled) return;

    setUploading(true);
    try {
      await uploadAvatar(result.assets[0].uri);
      notify('Success', 'Profile picture updated!');
    } catch (error: any) {
      console.log('Avatar upload error:', error.response?.data || error.message);
      const errors = error.response?.data?.errors;
      notify('Error', errors ? Object.values(errors).flat().join('\n') : error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploading(false);
    }
  };

  const hasAvatar = user?.avatar != null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <TouchableOpacity onPress={logout} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Feather name="log-out" size={20} color={colors.text} />
          <Text style={{ color: colors.text, fontWeight: '600' }}>Log out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchMyPosts();
            }}
            tintColor={colors.accent}
          />
        }
      >
        {/* Centered profile header */}
        <View style={{ alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 }}>
          <TouchableOpacity onPress={pickAvatar} disabled={uploading} activeOpacity={0.85}>
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {uploading ? (
                <ActivityIndicator color={colors.accent} />
              ) : hasAvatar ? (
                <Image source={{ uri: storageUrl(user!.avatar!) }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Text style={{ color: colors.text, fontSize: 48, fontWeight: '700' }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </Text>
              )}
            </View>
            <View
              style={{
                position: 'absolute',
                right: 2,
                bottom: 2,
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: colors.primary,
                borderWidth: 3,
                borderColor: colors.bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Feather name="camera" size={16} color={colors.text} />
            </View>
          </TouchableOpacity>

          <Text style={{ color: colors.text, fontSize: 30, fontWeight: '700', marginTop: 14 }}>{user?.name}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 15, marginTop: 2 }}>
            @{user?.email?.split('@')[0]}
          </Text>
          <Text style={{ color: colors.text, fontSize: 14, marginTop: 10 }}>
            <Text style={{ fontWeight: '700' }}>0</Text> followers · <Text style={{ fontWeight: '700' }}>0</Text> following
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <TouchableOpacity
              onPress={pickAvatar}
              disabled={uploading}
              style={{ backgroundColor: colors.surface, paddingHorizontal: 22, height: 44, borderRadius: 22, justifyContent: 'center' }}
            >
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>
                {hasAvatar ? 'Change profile picture' : 'Add profile picture'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* "Created" tab */}
        <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 12 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, paddingBottom: 6 }}>Created</Text>
          <View style={{ height: 3, width: 64, borderRadius: 2, backgroundColor: colors.accent }} />
        </View>

        <View style={{ paddingHorizontal: 8 }}>
          {loadingPosts ? (
            <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} />
          ) : myPosts.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
              <Feather name="image" size={36} color={colors.textDim} />
              <Text style={{ color: colors.textMuted, fontSize: 15 }}>You haven't created any pins yet</Text>
            </View>
          ) : (
            <PinGrid posts={myPosts} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
