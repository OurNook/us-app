import { View, ViewStyle } from 'react-native';
import { Colors } from '@/constants';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'background' | 'surface';
}

export function ThemedView({ children, style, variant = 'background' }: Props) {
  const backgroundColor = variant === 'surface' ? Colors.surface : Colors.background;
  return <View style={[{ backgroundColor }, style]}>{children}</View>;
}
