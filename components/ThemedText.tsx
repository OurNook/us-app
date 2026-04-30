import { Text, TextStyle, StyleSheet } from 'react-native';
import { Colors } from '@/constants';

interface Props {
  children: React.ReactNode;
  style?: TextStyle;
  variant?: 'heading' | 'subheading' | 'body' | 'caption';
}

export function ThemedText({ children, style, variant = 'body' }: Props) {
  return <Text style={[styles[variant], style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  heading: { fontSize: 28, fontWeight: 'bold', color: Colors.textPrimary },
  subheading: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  body: { fontSize: 16, color: Colors.textPrimary },
  caption: { fontSize: 13, color: Colors.textSecondary },
});
