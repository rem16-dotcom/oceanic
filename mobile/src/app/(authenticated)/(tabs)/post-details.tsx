import axios from '@/api/axios';
import { useAuth } from '@/contexts/auth-context';
import { colors, storageUrl } from '@/src/theme';
import { confirmAction, notify } from '@/src/utils/dialog';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const roundButton = {
  width: 40,
  height: 40,
  borderRadius: 20,
  backgroundColor: colors.surface,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

export default function PostDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [ratio, setRatio] = useState(0.8);

  // Tab screens stay mounted, so clear the previous post when a different one is opened.
  useEffect(() => {
    setPost(null);
    setLoading(true);
  }, [id]);

  // Reload whenever this screen gains focus, so edits show up when returning from Edit.
  useFocusEffect(
    useCallback(() => {
      if (!id || id === 'undefined') {
        setLoading(false);
        return;
      }

      let active = true;

      const fetchPost = async () => {
        try {
          const response = await axios.get(`/post/${id}`);
          if (active) setPost(response.data.post);
        } catch (error) {
          console.log('Error fetching post details:', error);
          if (active) notify('Error', 'Failed to load pin.');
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

  const executeDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`/post/${id}`);
      // Home reloads its list when it regains focus.
      notify('Success', 'Pin deleted successfully', () => router.replace('/(authenticated)/(tabs)/home'));
    } catch (error: any) {
      console.log('Error deleting post:', error);
      notify('Error', error.response?.data?.message || 'Failed to delete pin');
    } finally {
      setDeleting(false);
    }
  };

  const handleDelete = () =>
    confirmAction('Delete Pin', 'Are you sure you want to delete this pin? This cannot be undone.', 'Delete', executeDelete);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 }}
      >
        <Feather name="alert-circle" size={50} color={colors.textDim} />
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 16 }}>Pin not found</Text>
        <Text style={{ color: colors.textDim, textAlign: 'center', marginTop: 8 }}>
          This pin does not exist or was deleted.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace('/(authenticated)/(tabs)/home')}
          style={{ marginTop: 24, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 }}
        >
          <Text style={{ color: colors.text, fontWeight: '700' }}>Back to home</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isOwner = currentUser?.id === post.user_id;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 8,
        }}
      >
        <TouchableOpacity style={roundButton} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>

        {isOwner ? (
          <TouchableOpacity
            style={roundButton}
            onPress={() => router.push({ pathname: '/(authenticated)/(tabs)/edit-post', params: { id: post.id } })}
          >
            <Feather name="edit-2" size={20} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {post.image && (
          <Image
            source={{ uri: storageUrl(post.image) }}
            style={{ width: '100%', aspectRatio: ratio, borderRadius: 28, backgroundColor: colors.surface }}
            resizeMode="cover"
            onLoad={(e) => {
              const src = e.nativeEvent?.source;
              if (src?.width && src?.height) {
                setRatio(Math.min(Math.max(src.width / src.height, 0.6), 1.5));
              }
            }}
          />
        )}

        <View style={{ paddingHorizontal: 8, paddingTop: 20 }}>
          <Text style={{ color: colors.text, fontSize: 26, fontWeight: '700', lineHeight: 32 }}>{post.title}</Text>

          {!!post.description && (
            <Text style={{ color: colors.textSoft, fontSize: 16, lineHeight: 24, marginTop: 10 }}>{post.description}</Text>
          )}

          {/* Author row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.surface,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {post.user?.avatar ? (
                <Image source={{ uri: storageUrl(post.user.avatar) }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Feather name="user" size={22} color={colors.textMuted} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>{post.user?.name}</Text>
              <Text style={{ color: colors.textDim, fontSize: 13 }}>
                {new Date(post.created_at).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {isOwner && (
            <TouchableOpacity
              onPress={handleDelete}
              disabled={deleting}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                height: 50,
                borderRadius: 25,
                backgroundColor: colors.surface,
                marginTop: 28,
                opacity: deleting ? 0.5 : 1,
              }}
            >
              {deleting ? (
                <ActivityIndicator color={colors.danger} />
              ) : (
                <>
                  <Feather name="trash-2" size={18} color={colors.danger} />
                  <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 15 }}>Delete pin</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
