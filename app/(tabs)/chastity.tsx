import { useEffect, useState, useCallback } from 'react';
import { Text, StyleSheet, ScrollView, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChastityTimer, CHASTITY_STORAGE_KEY, CHASTITY_END_KEY } from '@/components/ChastityTimer';
import { useRole } from '@/context/RoleContext';

type Duration = { years: number; months: number; days: number; hours: number };

const ZERO_DURATION: Duration = { years: 0, months: 0, days: 0, hours: 0 };

function isDurationEmpty(d: Duration) {
  return d.years === 0 && d.months === 0 && d.days === 0 && d.hours === 0;
}

function computeEndDate(from: Date, d: Duration): Date {
  const end = new Date(from);
  end.setFullYear(end.getFullYear() + d.years);
  end.setMonth(end.getMonth() + d.months);
  end.setDate(end.getDate() + d.days);
  end.setHours(end.getHours() + d.hours);
  return end;
}

function DurationRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <View style={styles.durationRow}>
      <Text style={styles.durationLabel}>{label}</Text>
      <View style={styles.durationControls}>
        <TouchableOpacity
          style={[styles.stepBtn, value === 0 && styles.stepBtnDisabled]}
          onPress={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
        >
          <Text style={styles.stepBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.durationValue}>{value}</Text>
        <TouchableOpacity style={styles.stepBtn} onPress={() => onChange(value + 1)}>
          <Text style={styles.stepBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ChastityScreen() {
  const { role, loading: roleLoading } = useRole();
  const [lockStart, setLockStart] = useState<Date | null>(null);
  const [lockEnd, setLockEnd] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const [duration, setDuration] = useState<Duration>(ZERO_DURATION);

  const isDominant = role === 'dominant';

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(CHASTITY_STORAGE_KEY),
      AsyncStorage.getItem(CHASTITY_END_KEY),
    ]).then(([start, end]) => {
      if (start) setLockStart(new Date(start));
      if (end) setLockEnd(new Date(end));
      setLoading(false);
    });
  }, []);

  const setField = useCallback(
    (field: keyof Duration) => (value: number) =>
      setDuration((prev) => ({ ...prev, [field]: value })),
    []
  );

  const handleLock = useCallback(async () => {
    if (isDurationEmpty(duration)) return;
    const now = new Date();
    const end = computeEndDate(now, duration);
    await AsyncStorage.multiSet([
      [CHASTITY_STORAGE_KEY, now.toISOString()],
      [CHASTITY_END_KEY, end.toISOString()],
    ]);
    setLockStart(now);
    setLockEnd(end);
    setShowPicker(false);
  }, [duration]);

  const handleUnlock = useCallback(() => {
    Alert.alert('Confirm Unlock', 'Clear the lock and reset the timer?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Unlock',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.multiRemove([CHASTITY_STORAGE_KEY, CHASTITY_END_KEY]);
          setLockStart(null);
          setLockEnd(null);
          setDuration(ZERO_DURATION);
        },
      },
    ]);
  }, []);

  if (loading || roleLoading) return null;

  // No role chosen yet
  if (!role) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Role not set</Text>
          <Text style={styles.emptyBody}>Go to Settings and choose Dominant or Submissive to continue.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Chastity</Text>
        <Text style={styles.subtitle}>
          {lockStart ? 'Currently locked' : isDominant ? 'Not locked' : 'Not locked'}
        </Text>

        <ChastityTimer lockStart={lockStart} lockEnd={lockEnd} />

        {/* Dominant-only controls */}
        {isDominant && !lockStart && (
          <>
            <TouchableOpacity
              style={styles.setDurationBtn}
              onPress={() => setShowPicker((v) => !v)}
            >
              <Text style={styles.setDurationBtnText}>
                {showPicker ? 'Hide Duration' : 'Set Duration'}
              </Text>
            </TouchableOpacity>

            {showPicker && (
              <View style={styles.pickerCard}>
                <DurationRow label="Years"  value={duration.years}  onChange={setField('years')} />
                <DurationRow label="Months" value={duration.months} onChange={setField('months')} />
                <DurationRow label="Days"   value={duration.days}   onChange={setField('days')} />
                <DurationRow label="Hours"  value={duration.hours}  onChange={setField('hours')} />
              </View>
            )}

            <TouchableOpacity
              style={[styles.lockButton, isDurationEmpty(duration) && styles.lockButtonDisabled]}
              onPress={handleLock}
              disabled={isDurationEmpty(duration)}
            >
              <Text style={styles.lockButtonText}>Start Lock</Text>
            </TouchableOpacity>
          </>
        )}

        {isDominant && lockStart && (
          <TouchableOpacity style={styles.unlockButton} onPress={handleUnlock}>
            <Text style={styles.unlockButtonText}>Unlock</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 0 },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginBottom: 10 },
  emptyBody: { fontSize: 14, color: '#555', textAlign: 'center', lineHeight: 22 },

  setDurationBtn: {
    borderWidth: 1,
    borderColor: '#8B0000',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  setDurationBtnText: { color: '#8B0000', fontSize: 15, fontWeight: '600' },

  pickerCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  durationLabel: { fontSize: 16, color: '#ccc' },
  durationControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: { opacity: 0.3 },
  stepBtnText: { color: '#fff', fontSize: 20, lineHeight: 22 },
  durationValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    minWidth: 32,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  lockButton: {
    backgroundColor: '#8B0000',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  lockButtonDisabled: { opacity: 0.4 },
  lockButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  unlockButton: {
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#555',
    alignItems: 'center',
  },
  unlockButtonText: { color: '#aaa', fontSize: 16, fontWeight: '600' },
});
