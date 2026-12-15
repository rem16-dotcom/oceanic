import axios from '@/api/axios';
import { PinGrid, Post } from '@/src/components/pin-grid';
import { colors } from '@/src/theme';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/post');
      setPosts(response.data.posts);
    } catch (error) {
      console.log('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // The tab stays mounted, so reload the list every time Home comes back into view.
  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.user?.name?.toLowerCase().includes(q)
    );
  }, [posts, query]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 10 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>P</Text>
        </View>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.surface,
            borderRadius: 24,
            paddingHorizontal: 14,
            height: 44,
            gap: 8,
          }}
        >
          <Feather name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search for ideas"
            placeholderTextColor={colors.textDim}
            style={{ flex: 1, color: colors.text, fontSize: 15 }}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={10}>
              <Feather name="x" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 6, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {loading ? (
          <View style={{ marginTop: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.accent} />
          </View>
        ) : filtered.length === 0 ? (
          <View style={{ marginTop: 60, alignItems: 'center', gap: 12 }}>
            <Feather name="image" size={40} color={colors.textDim} />
            <Text style={{ color: colors.textMuted, fontSize: 15 }}>
              {query ? 'No pins match your search' : 'No pins yet'}
            </Text>
            {!query && (
              <TouchableOpacity
                onPress={() => router.push('/(authenticated)/(tabs)/create-post')}
                style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24 }}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>Create a pin</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <PinGrid posts={filtered} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
