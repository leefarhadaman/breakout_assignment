import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChannelBadge from './ChannelBadge';
import { formatTime } from '../utils/formatTime';
import type { Enquiry, FollowUp } from '../mock/enquiries';

interface Props {
  followUp: FollowUp & { enquiry: Enquiry };
}

export default function FollowUpCard({ followUp }: Props) {
  const [done, setDone] = useState(false);

  const handleDone = () => {
    Alert.alert(
      'Mark as Done',
      `Mark follow-up for ${followUp.enquiry.customer_name} as completed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Done', onPress: () => setDone(true) },
      ]
    );
  };

  if (done) return null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.leftCol}>
          <Text style={styles.name}>{followUp.enquiry.customer_name}</Text>
          <View style={styles.dueRow}>
            <Ionicons name="time-outline" size={12} color="#F59E0B" />
            <Text style={styles.due}>Due {formatTime(followUp.scheduled_at)}</Text>
          </View>
        </View>
        <ChannelBadge channel={followUp.enquiry.channel} size="sm" />
      </View>

      {followUp.message_template ? (
        <Text style={styles.preview} numberOfLines={2}>
          {followUp.message_template}
        </Text>
      ) : null}

      <TouchableOpacity style={styles.doneBtn} onPress={handleDone}>
        <Ionicons name="checkmark-done-outline" size={14} color="#FFFFFF" />
        <Text style={styles.doneTxt}>Mark as Done</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  leftCol: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  due: { fontSize: 12, color: '#F59E0B', fontWeight: '600' },
  preview: { fontSize: 13, color: '#475569', lineHeight: 18, marginBottom: 12 },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#6366F1',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  doneTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
