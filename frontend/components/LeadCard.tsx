import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ChannelBadge from './ChannelBadge';
import StatusBadge from './StatusBadge';
import { formatTime } from '../utils/formatTime';
import type { Enquiry } from '../mock/enquiries';

interface Props {
  enquiry: Enquiry;
  onPress: () => void;
}

export default function LeadCard({ enquiry, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.header}>
        <Text style={styles.name}>{enquiry.customer_name}</Text>
        <Text style={styles.time}>{formatTime(enquiry.created_at)}</Text>
      </View>
      <Text style={styles.message} numberOfLines={2}>{enquiry.message}</Text>
      <View style={styles.footer}>
        <ChannelBadge channel={enquiry.channel} size="sm" />
        <StatusBadge status={enquiry.status} />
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  time: { fontSize: 12, color: '#94A3B8' },
  message: { fontSize: 13, color: '#475569', lineHeight: 18, marginBottom: 10 },
  footer: { flexDirection: 'row', gap: 8, alignItems: 'center' },
});
