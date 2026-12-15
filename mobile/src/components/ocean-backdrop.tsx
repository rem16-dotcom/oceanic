import { View } from 'react-native';
import { colors } from '@/src/theme';

// Decorative underwater scene: glowing bubbles up top, layered waves at the bottom.
// Purely visual, never intercepts touches.
const bubbles = [
  { top: -60, right: -50, size: 220, opacity: 0.10 },
  { top: 90, left: -70, size: 150, opacity: 0.08 },
  { top: 210, right: 30, size: 28, opacity: 0.22 },
  { top: 150, left: 50, size: 16, opacity: 0.25 },
  { top: 300, left: 24, size: 36, opacity: 0.12 },
];

const waves = [
  { bottom: -150, color: '#0a2a3b', opacity: 0.9 },
  { bottom: -185, color: '#0b93b8', opacity: 0.35 },
  { bottom: -215, color: '#5ce1e6', opacity: 0.18 },
];

export default function OceanBackdrop() {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {bubbles.map((b, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: b.top,
            left: (b as any).left,
            right: (b as any).right,
            width: b.size,
            height: b.size,
            borderRadius: b.size / 2,
            backgroundColor: colors.accent,
            opacity: b.opacity,
          }}
        />
      ))}
      {waves.map((w, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            bottom: w.bottom,
            left: -120,
            right: -120,
            height: 300,
            borderRadius: 300,
            backgroundColor: w.color,
            opacity: w.opacity,
          }}
        />
      ))}
    </View>
  );
}
