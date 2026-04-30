import { Text, StyleSheet, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRole, UserRole } from '@/context/RoleContext';

const ROLES: { value: UserRole; label: string; description: string }[] = [
  { value: 'dominant', label: 'Dominant', description: 'Set timers, assign tasks, and manage the dynamic' },
  { value: 'submissive', label: 'Submissive', description: 'View timers, complete tasks, and log check-ins' },
];

export default function SettingsScreen() {
  const { role, setRole } = useRole();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Profile and app preferences</Text>

        <Text style={styles.sectionLabel}>Your Role</Text>
        <View style={styles.roleGroup}>
          {ROLES.map(({ value, label, description }) => {
            const active = role === value;
            return (
              <TouchableOpacity
                key={value}
                style={[styles.roleCard, active && styles.roleCardActive]}
                onPress={() => setRole(value)}
                activeOpacity={0.8}
              >
                <View style={styles.roleCardHeader}>
                  <Text style={[styles.roleLabel, active && styles.roleLabelActive]}>
                    {label}
                  </Text>
                  {active && <View style={styles.activeIndicator} />}
                </View>
                <Text style={styles.roleDescription}>{description}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 8 },

  sectionLabel: {
    fontSize: 12,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  roleGroup: { gap: 10 },
  roleCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#333',
    padding: 18,
  },
  roleCardActive: {
    borderColor: '#8B0000',
    backgroundColor: '#1f0a0a',
  },
  roleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  roleLabel: { fontSize: 17, fontWeight: '600', color: '#aaa' },
  roleLabelActive: { color: '#fff' },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8B0000',
  },
  roleDescription: { fontSize: 13, color: '#555', lineHeight: 18 },
});
