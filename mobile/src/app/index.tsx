import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return <Redirect href={user ? '/(authenticated)/(tabs)/home' : '/(unauthenticated)/login'} />;
}
