import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Status } from '../mock/enquiries';

interface Props {
  status: Status;
}

const CONFIG: Record<Status, { label: string; bg: string; text: string }> = {
  pending:   { label: 'Pending',   bg: '#F1F5F9', text: '#64748B' },
  processing:{ label: 'Processing',bg: '#EDE9FE', text: '#7C3AED' },
  open:      { label: 'Open',      bg: '#EDE9FE', text: '#7C3AED' },
  qualified: { label: 'Qualified', bg: '#DCFCE7', text: '#16A34A' },
  escalated: { label: 'Escalated', bg: '#FEE2E2', text: '#DC2626' },
};

export default function StatusBadge({ status }: Props) {
  const cfg = CONFIG[status] ?? CONFIG.pending;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.label, { color: cfg.text }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
