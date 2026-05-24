import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import StatCard from '../../components/StatCard';
import ActivityItem from '../../components/ActivityItem';
import { enquiries, stats } from '../../mock/enquiries';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const recent = [...enquiries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>B</Text>
        </View>
      </View>

      {/* Stats grid */}
      <View style={styles.section}>
        <View style={styles.statsRow}>
          <StatCard
            label="Leads Today"
            value={stats.totalLeadsToday}
            icon="people-outline"
            iconBg="#EDE9FE"
            iconColor="#6366F1"
          />
          <StatCard
            label="Missed"
            value={stats.missedEnquiries}
            icon="warning-outline"
            iconBg="#FEE2E2"
            iconColor="#EF4444"
          />
        </View>
        <View style={[styles.statsRow, { marginTop: 10 }]}>
          <StatCard
            label="Escalations"
            value={stats.openEscalations}
            icon="alert-circle-outline"
            iconBg="#FEF3C7"
            iconColor="#F59E0B"
          />
          <StatCard
            label="Follow-ups Due"
            value={stats.followUpsDue}
            icon="calendar-outline"
            iconBg="#DCFCE7"
            iconColor="#16A34A"
          />
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#EDE9FE' }]}
            onPress={() => router.push('/(tabs)/leads')}
          >
            <Ionicons name="people-outline" size={20} color="#6366F1" />
            <Text style={[styles.actionTxt, { color: '#6366F1' }]}>View Leads</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#FEE2E2' }]}
            onPress={() => router.push('/(tabs)/escalations')}
          >
            <Ionicons name="alert-circle-outline" size={20} color="#EF4444" />
            <Text style={[styles.actionTxt, { color: '#EF4444' }]}>Escalations</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#DCFCE7' }]}
            onPress={() => router.push('/(tabs)/followups')}
          >
            <Ionicons name="calendar-outline" size={20} color="#16A34A" />
            <Text style={[styles.actionTxt, { color: '#16A34A' }]}>Follow-ups</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Activity feed */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.card}>
          {recent.map(enq => (
            <ActivityItem
              key={enq.id}
              enquiry={enq}
              onPress={() =>
                router.push({ pathname: '/conversation/[id]', params: { id: enq.id } })
              }
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  greeting: { fontSize: 13, color: '#64748B', marginBottom: 2 },
  title: { fontSize: 26, fontWeight: '800', color: '#0F172A' },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 18 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 10 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 6,
  },
  actionTxt: { fontSize: 11, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
});
