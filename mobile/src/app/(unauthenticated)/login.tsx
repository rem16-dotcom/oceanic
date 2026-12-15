import axios from '@/api/axios';
import Button from '@/src/components/button';
import Input from '@/src/components/input';
import OceanBackdrop from '@/src/components/ocean-backdrop';
import { colors } from '@/src/theme';
import { useAuth } from '@/contexts/auth-context';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      if (Platform.OS === 'web') window.alert('Please fill in all fields');
      else Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/login', { email, password });
      await login(response.data.token);
    } catch (error: any) {
      console.log('Login Error:', error.response?.data);
      const msg = error.response?.data?.message || 'Something went wrong. Check your connection.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <OceanBackdrop />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <View
              style={{
                width: 92,
                height: 92,
                borderRadius: 46,
                borderWidth: 2,
                borderColor: colors.accent,
                backgroundColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 18,
              }}
            >
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 34,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: colors.text, fontSize: 34, fontWeight: '800' }}>P</Text>
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 30, fontWeight: '700', textAlign: 'center' }}>
              WELCOME TO PICSTORESTS!
            </Text>
            <Text style={{ color: colors.accent, fontSize: 15, marginTop: 6 }}>Dive in and log in to see more</Text>
          </View>

          <View
            style={{
              gap: 14,
              backgroundColor: 'rgba(10,42,59,0.85)',
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 24,
              padding: 20,
            }}
          >
            <Input
              label="Email"
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input
              label="Password"
              placeholder="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <View style={{ marginTop: 8 }}>
              <Button label="Log in" onPress={handleLogin} loading={loading} />
            </View>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 28 }}>
            <Text style={{ color: colors.textSoft }}>Not on PicStorest yet? </Text>
            <TouchableOpacity onPress={() => router.push('/(unauthenticated)/register')}>
              <Text style={{ color: colors.accent, fontWeight: '700' }}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
