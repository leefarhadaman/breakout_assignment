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

export default function ActivityItem({ enquiry, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {enquiry.customer_name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.name}>{enquiry.customer_name}</Text>
          <Text style={styles.time}>{formatTime(enquiry.created_at)}</Text>
        </View>
        <Text style={styles.message} numberOfLines={1}>{enquiry.message}</Text>
        <View style={styles.badges}>
          <ChannelBadge channel={enquiry.channel} size="sm" />
          <StatusBadge status={enquiry.status} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#6366F1' },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  name: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  time: { fontSize: 11, color: '#94A3B8' },
  message: { fontSize: 13, color: '#64748B', marginBottom: 6 },
  badges: { flexDirection: 'row', gap: 6 },
});
