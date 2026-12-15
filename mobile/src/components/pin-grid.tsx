import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { colors, PLACEHOLDERS, storageUrl } from '@/src/theme';

export type Post = {
  id: number;
  user_id?: number;
  title: string;
  description: string;
  image: string | null;
  created_at: string;
  user: {
    name: string;
    avatar: string | null;
  };
};

export function PinCard({ post }: { post: Post }) {
  const [ratio, setRatio] = useState(0.8);

  const openPin = () =>
    router.push({
      pathname: '/(authenticated)/(tabs)/post-details',
      params: { id: post.id },
    });

  return (
    <View style={{ marginBottom: 16 }}>
      <TouchableOpacity activeOpacity={0.85} onPress={openPin}>
        {post.image ? (
          <Image
            source={{ uri: storageUrl(post.image) }}
            style={{ width: '100%', aspectRatio: ratio, borderRadius: 16, backgroundColor: colors.surface }}
            resizeMode="cover"
            onLoad={(e) => {
              const src = e.nativeEvent?.source;
              if (src?.width && src?.height) {
                setRatio(Math.min(Math.max(src.width / src.height, 0.5), 1.4));
              }
            }}
          />
        ) : (
          <View
            style={{
              borderRadius: 16,
              backgroundColor: PLACEHOLDERS[post.id % PLACEHOLDERS.length],
              padding: 16,
              minHeight: 140,
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }} numberOfLines={6}>
              {post.description || post.title}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {!!post.title && (
        <Text
          style={{ color: colors.text, fontSize: 13, fontWeight: '600', marginTop: 8, marginHorizontal: 4 }}
          numberOfLines={2}
        >
          {post.title}
        </Text>
      )}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 6,
          marginHorizontal: 4,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 6 }}>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: colors.surface,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {post.user?.avatar ? (
              <Image source={{ uri: storageUrl(post.user.avatar) }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <Feather name="user" size={14} color={colors.textMuted} />
            )}
          </View>
          <Text style={{ color: colors.textMuted, fontSize: 12, flexShrink: 1 }} numberOfLines={1}>
            {post.user?.name || 'Unknown'}
          </Text>
        </View>
        <TouchableOpacity onPress={openPin} hitSlop={10}>
          <Feather name="more-horizontal" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Two-column masonry
export function PinGrid({ posts }: { posts: Post[] }) {
  const left = posts.filter((_, i) => i % 2 === 0);
  const right = posts.filter((_, i) => i % 2 === 1);

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={{ flex: 1 }}>
        {left.map((p) => (
          <PinCard key={p.id} post={p} />
        ))}
      </View>
      <View style={{ flex: 1 }}>
        {right.map((p) => (
          <PinCard key={p.id} post={p} />
        ))}
      </View>
    </View>
  );
}
