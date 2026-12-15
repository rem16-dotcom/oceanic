import axios from '@/api/axios';
import Button from '@/src/components/button';
import Input from '@/src/components/input';
import { colors } from '@/src/theme';
import { useAuth } from '@/contexts/auth-context';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const notify = (title: string, message: string) => {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(title, message);
};

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const handleRegister = async () => {
    if (!name || !email || !password || !passwordConfirmation) {
      notify('Error', 'Please fill in all fields');
      return;
    }

    if (password !== passwordConfirmation) {
      notify('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      // RootLayoutNav redirects automatically once the user is set
      await login(response.data.token);
    } catch (error: any) {
      console.log(error.response?.data);
      const errorMessage = !error.response
        ? 'Cannot reach the server. Check your connection and that the backend is running.'
        : error.response.data?.errors
          ? Object.values(error.response.data.errors).flat().join('\n')
          : error.response.data?.message || 'Registration failed';

      notify('Registration Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: 28 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 30, fontWeight: '800' }}>V</Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'center' }}>
              Find new ideas to try
            </Text>
          </View>

          <View style={{ gap: 14 }}>
            <Input label="Name" placeholder="Full name" value={name} onChangeText={setName} />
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
              placeholder="Create a password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <Input
              label="Confirm Password"
              placeholder="Confirm password"
              secureTextEntry
              value={passwordConfirmation}
              onChangeText={setPasswordConfirmation}
            />
            <View style={{ marginTop: 8 }}>
              <Button label="Continue" onPress={handleRegister} loading={loading} />
            </View>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 28 }}>
            <Text style={{ color: colors.textMuted }}>Already a member? </Text>
            <TouchableOpacity onPress={() => router.push('/(unauthenticated)/login')}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
