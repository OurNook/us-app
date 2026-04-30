import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHASTITY_STORAGE_KEY = 'chastity_lock_start';
export const CHASTITY_END_KEY = 'chastity_lock_end';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function formatRemaining(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.unit}>
      <Text style={styles.unitValue}>{pad(value)}</Text>
      <Text style={styles.unitLabel}>{label}</Text>
    </View>
  );
}

interface Props {
  lockStart?: Date | null;
  lockEnd?: Date | null;
}

export function ChastityTimer({ lockStart: propStart, lockEnd: propEnd }: Props = {}) {
  const controlled = propStart !== undefined || propEnd !== undefined;

  const [storedStart, setStoredStart] = useState<Date | null>(null);
  const [storedEnd, setStoredEnd] = useState<Date | null>(null);
  const [loading, setLoading] = useState(!controlled);
  const [remaining, setRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [complete, setComplete] = useState(false);

  // Uncontrolled mode: read from AsyncStorage (used by Dashboard)
  useEffect(() => {
    if (controlled) return;
    Promise.all([
      AsyncStorage.getItem(CHASTITY_STORAGE_KEY),
      AsyncStorage.getItem(CHASTITY_END_KEY),
    ]).then(([start, end]) => {
      if (start) setStoredStart(new Date(start));
      if (end) setStoredEnd(new Date(end));
      setLoading(false);
    });
  }, [controlled]);

  const lockStart = controlled ? (propStart ?? null) : storedStart;
  const lockEnd = controlled ? (propEnd ?? null) : storedEnd;

  useEffect(() => {
    if (!lockEnd) {
      setComplete(false);
      return;
    }
    const tick = () => {
      const ms = lockEnd.getTime() - Date.now();
      if (ms <= 0) {
        setComplete(true);
        setRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setComplete(false);
        setRemaining(formatRemaining(ms));
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lockEnd]);

  if (loading) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Chastity</Text>
      {lockEnd ? (
        <>
          {complete ? (
            <Text style={styles.completeText}>Time complete</Text>
          ) : (
            <View style={styles.timerRow}>
              <TimeUnit value={remaining.days} label="days" />
              <Text style={styles.colon}>:</Text>
              <TimeUnit value={remaining.hours} label="hrs" />
              <Text style={styles.colon}>:</Text>
              <TimeUnit value={remaining.minutes} label="min" />
              <Text style={styles.colon}>:</Text>
              <TimeUnit value={remaining.seconds} label="sec" />
            </View>
          )}
          {lockStart && (
            <Text style={styles.lockedSince}>
              Locked {lockStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              {' · '}
              Until {lockEnd.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          )}
        </>
      ) : (
        <Text style={styles.idleText}>Not locked</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 24,
  },
  cardTitle: {
    fontSize: 13,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginBottom: 12,
  },
  unit: { alignItems: 'center', minWidth: 52 },
  unitValue: { fontSize: 40, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'] },
  unitLabel: { fontSize: 11, color: '#666', marginTop: 2, textTransform: 'uppercase', letterSpacing: 1 },
  colon: { fontSize: 34, fontWeight: '300', color: '#8B0000', marginBottom: 12 },
  lockedSince: { fontSize: 12, color: '#555', textAlign: 'center' },
  idleText: { fontSize: 15, color: '#555', paddingVertical: 8 },
  completeText: { fontSize: 20, fontWeight: '600', color: '#c0a060', paddingVertical: 12 },
});
