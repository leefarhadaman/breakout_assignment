import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { UrgencyLevel } from '../mock/enquiries';

interface Props {
  urgency: UrgencyLevel;
}

const CONFIG: Record<UrgencyLevel, { label: string; color: string; dot: string }> = {
  high:   { label: 'High',   color: '#DC2626', dot: '#EF4444' },
  medium: { label: 'Medium', color: '#D97706', dot: '#F59E0B' },
  low:    { label: 'Low',    color: '#16A34A', dot: '#22C55E' },
};

export default function UrgencyIndicator({ urgency }: Props) {
  const cfg = CONFIG[urgency];
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: cfg.dot }]} />
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  label: { fontSize: 12, fontWeight: '600' },
});
