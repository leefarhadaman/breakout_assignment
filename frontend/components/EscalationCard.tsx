import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChannelBadge from './ChannelBadge';
import UrgencyIndicator from './UrgencyIndicator';
import { formatTime } from '../utils/formatTime';
import type { Enquiry } from '../mock/enquiries';

interface Props {
  enquiry: Enquiry;
  onPress: () => void;
}

export default function EscalationCard({ enquiry, onPress }: Props) {
  const [resolved, setResolved] = useState(false);

  const handleResolve = () => {
    Alert.alert(
      'Resolve Escalation',
      `Mark escalation for ${enquiry.customer_name} as resolved?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Resolve', style: 'destructive', onPress: () => setResolved(true) },
      ]
    );
  };

  if (resolved) return null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <Text style={styles.name}>{enquiry.customer_name}</Text>
          <Text style={styles.time}>{formatTime(enquiry.created_at)}</Text>
        </View>
        <UrgencyIndicator urgency={enquiry.urgency} />
      </View>

      <View style={styles.reasonRow}>
        <Ionicons name="alert-circle-outline" size={14} color="#DC2626" />
        <Text style={styles.reason} numberOfLines={2}>{enquiry.escalation_reason}</Text>
      </View>

      <View style={styles.footer}>
        <ChannelBadge channel={enquiry.channel} size="sm" />
        <TouchableOpacity style={styles.resolveBtn} onPress={handleResolve}>
          <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
          <Text style={styles.resolveTxt}>Resolve</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  leftCol: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  time: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  reasonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 12 },
  reason: { fontSize: 13, color: '#475569', flex: 1, lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resolveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#22C55E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  resolveTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
