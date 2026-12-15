import { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@/src/theme';

interface InputProps extends TextInputProps {
  label: string;
}

export default function Input({ label, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <Text style={{ color: colors.textSoft, fontSize: 13, fontWeight: '600', marginBottom: 6, marginLeft: 4 }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={colors.textDim}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          {
            height: 52,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: focused ? colors.accent : colors.border,
            backgroundColor: colors.surfaceAlt,
            color: colors.text,
            paddingHorizontal: 16,
            fontSize: 16,
          },
          style,
        ]}
      />
    </View>
  );
}
