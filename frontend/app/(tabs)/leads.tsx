import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import ScreenHeader from '../../components/ScreenHeader';
import LeadCard from '../../components/LeadCard';
import EmptyState from '../../components/EmptyState';
import { enquiries } from '../../mock/enquiries';
import type { Status } from '../../mock/enquiries';

const FILTERS: { label: string; value: Status | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Qualified', value: 'qualified' },
  { label: 'Escalated', value: 'escalated' },
];

export default function LeadsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<Status | 'all'>('all');

  const filtered = filter === 'all'
    ? enquiries
    : enquiries.filter(e => e.status === filter);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Leads"
        subtitle={`${enquiries.length} inbound enquiries`}
      />

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.chip, filter === f.value && styles.chipActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.chipTxt, filter === f.value && styles.chipTxtActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.list,
          filtered.length === 0 && styles.listEmpty,
        ]}
        renderItem={({ item }) => (
          <LeadCard
            enquiry={item}
            onPress={() =>
              router.push({ pathname: '/conversation/[id]', params: { id: item.id } })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No leads found"
            subtitle="There are no leads matching this filter right now."
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  chipActive: { backgroundColor: '#6366F1' },
  chipTxt: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  chipTxtActive: { color: '#FFFFFF' },
  list: { padding: 16 },
  listEmpty: { flex: 1 },
});
