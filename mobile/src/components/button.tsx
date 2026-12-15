import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { colors } from '@/src/theme';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

export default function Button({ label, onPress, disabled, loading, variant = 'primary' }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={{
        width: '100%',
        height: 52,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: primary ? colors.primary : colors.surface,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}
