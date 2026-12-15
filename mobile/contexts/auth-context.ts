import axios from '@/api/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

type User = {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  uploadAvatar: (uri: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await axios.get('/user');
      setUser(response.data.user);
    } catch (error: any) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        await AsyncStorage.removeItem('token');
        setUser(null);
      }
      throw error;
    }
  };

  const login = async (token: string) => {
    await AsyncStorage.setItem('token', token);
    await refreshUser();
  };

  const logout = async () => {
    try {
      await axios.post('/logout');
    } catch (error) {
      console.log('Logout request failed:', error);
    }
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  const uploadAvatar = async (uri: string) => {
    const formData = new FormData();

    if (Platform.OS === 'web') {
      const blob = await (await fetch(uri)).blob();
      formData.append('avatar', blob, 'avatar.jpg');
    } else {
      const filename = uri.split('/').pop() || 'avatar.jpg';
      const ext = /\.(\w+)$/.exec(filename)?.[1]?.toLowerCase();
      const type = ext === 'png' ? 'image/png' : 'image/jpeg';
      formData.append('avatar', { uri, name: filename, type } as any);
    }

    const response = await axios.post('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setUser(response.data.user);
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');

        if (token) {
          await refreshUser();
        }
      } catch (error) {
        console.log('Authentication check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const contextValue: AuthContextType = {
    user,
    loading,
    refreshUser,
    login,
    logout,
    uploadAvatar,
  };

  return React.createElement(
    AuthContext.Provider,
    { value: contextValue },
    children,
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
