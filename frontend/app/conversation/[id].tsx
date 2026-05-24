import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ChannelBadge from '../../components/ChannelBadge';
import StatusBadge from '../../components/StatusBadge';
import UrgencyIndicator from '../../components/UrgencyIndicator';
import { formatDateTime } from '../../utils/formatTime';
import { enquiries } from '../../mock/enquiries';

const EVENT_ICONS: Record<string, string> = {
  created: 'add-circle-outline',
  sop_matched: 'checkmark-circle-outline',
  escalated: 'alert-circle-outline',
  auto_escalated: 'alert-circle-outline',
  follow_up_scheduled: 'calendar-outline',
  processing_error: 'close-circle-outline',
};

const EVENT_COLORS: Record<string, string> = {
  created: '#6366F1',
  sop_matched: '#22C55E',
  escalated: '#EF4444',
  auto_escalated: '#EF4444',
  follow_up_scheduled: '#F59E0B',
  processing_error: '#EF4444',
};

export default function ConversationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const enquiry = enquiries.find(e => e.id === id);

  if (!enquiry) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.notFound}>Enquiry not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Custom header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>{enquiry.customer_name}</Text>
          <ChannelBadge channel={enquiry.channel} size="sm" />
        </View>
        <StatusBadge status={enquiry.status} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Message bubble */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Customer Message</Text>
          <View style={styles.messageBubble}>
            <Text style={styles.messageText}>{enquiry.message}</Text>
            <Text style={styles.messageTime}>{formatDateTime(enquiry.created_at)}</Text>
          </View>
        </View>

        {/* AI / SOP response */}
        {enquiry.suggested_response ? (
          <View style={styles.section}>
            <View style={styles.sopHeader}>
              <Ionicons name="sparkles-outline" size={14} color="#6366F1" />
              <Text style={styles.sectionLabel}>
                AI Suggested Response
                {enquiry.matched_sop ? ` · ${enquiry.matched_sop.replace(/_/g, ' ')}` : ''}
              </Text>
            </View>
            <View style={styles.responseBubble}>
              <Text style={styles.responseText}>{enquiry.suggested_response}</Text>
            </View>
          </View>
        ) : null}

        {/* Escalation reason */}
        {enquiry.escalation_reason ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Escalation Reason</Text>
            <View style={styles.escalationBox}>
              <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
              <View style={styles.escalationContent}>
                <Text style={styles.escalationText}>{enquiry.escalation_reason}</Text>
                <UrgencyIndicator urgency={enquiry.urgency} />
              </View>
            </View>
          </View>
        ) : null}

        {/* Status timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Status Timeline</Text>
          <View style={styles.timelineCard}>
            {enquiry.timeline.map((event, index) => {
              const iconName = EVENT_ICONS[event.event_type] ?? 'ellipse-outline';
              const iconColor = EVENT_COLORS[event.event_type] ?? '#94A3B8';
              const isLast = index === enquiry.timeline.length - 1;

              return (
                <View key={event.id} style={styles.timelineRow}>
                  <View style={styles.timelineLeft}>
                    <View style={[styles.timelineDot, { borderColor: iconColor }]}>
                      <Ionicons name={iconName as any} size={14} color={iconColor} />
                    </View>
                    {!isLast && <View style={styles.timelineLine} />}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineType}>
                      {event.event_type.replace(/_/g, ' ')}
                    </Text>
                    <Text style={styles.timelineDesc}>{event.description}</Text>
                    <Text style={styles.timelineTime}>{formatDateTime(event.created_at)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Follow-ups */}
        {enquiry.follow_ups.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Scheduled Follow-ups</Text>
            {enquiry.follow_ups.map(fu => (
              <View key={fu.id} style={styles.followUpRow}>
                <Ionicons name="calendar-outline" size={16} color="#F59E0B" />
                <View style={styles.followUpContent}>
                  <Text style={styles.followUpTime}>
                    Due {formatDateTime(fu.scheduled_at)}
                  </Text>
                  {fu.message_template ? (
                    <Text style={styles.followUpMsg}>{fu.message_template}</Text>
                  ) : null}
                </View>
                <View style={[
                  styles.fuStatus,
                  { backgroundColor: fu.status === 'sent' ? '#DCFCE7' : '#FEF3C7' },
                ]}>
                  <Text style={[
                    styles.fuStatusTxt,
                    { color: fu.status === 'sent' ? '#16A34A' : '#B45309' },
                  ]}>
                    {fu.status}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, color: '#64748B', marginBottom: 12 },
  backLink: { color: '#6366F1', fontWeight: '600' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, gap: 4 },
  headerName: { fontSize: 17, fontWeight: '700', color: '#0F172A' },

  scroll: { flex: 1 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  sopHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },

  messageBubble: {
    backgroundColor: '#EDE9FE',
    borderRadius: 14,
    borderTopLeftRadius: 4,
    padding: 14,
  },
  messageText: { fontSize: 15, color: '#1E1B4B', lineHeight: 22 },
  messageTime: { fontSize: 11, color: '#7C3AED', marginTop: 6, textAlign: 'right' },

  responseBubble: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    borderTopRightRadius: 4,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#22C55E',
  },
  responseText: { fontSize: 14, color: '#14532D', lineHeight: 21 },

  escalationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  escalationContent: { flex: 1, gap: 6 },
  escalationText: { fontSize: 14, color: '#7F1D1D', lineHeight: 20 },

  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineLeft: { alignItems: 'center', width: 28 },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  timelineLine: { width: 2, flex: 1, backgroundColor: '#F1F5F9', marginVertical: 4 },
  timelineContent: { flex: 1, paddingBottom: 16 },
  timelineType: { fontSize: 13, fontWeight: '700', color: '#0F172A', textTransform: 'capitalize' },
  timelineDesc: { fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 17 },
  timelineTime: { fontSize: 11, color: '#94A3B8', marginTop: 4 },

  followUpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  followUpContent: { flex: 1 },
  followUpTime: { fontSize: 13, fontWeight: '600', color: '#0F172A', marginBottom: 3 },
  followUpMsg: { fontSize: 12, color: '#64748B', lineHeight: 17 },
  fuStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  fuStatusTxt: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
});
