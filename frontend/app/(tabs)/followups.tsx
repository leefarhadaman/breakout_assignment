import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import ScreenHeader from '../../components/ScreenHeader';
import FollowUpCard from '../../components/FollowUpCard';
import EmptyState from '../../components/EmptyState';
import { followUps } from '../../mock/enquiries';

export default function FollowUpsScreen() {
  const scheduled = followUps.filter(f => f.status === 'scheduled');

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Follow-ups"
        subtitle={`${scheduled.length} task${scheduled.length !== 1 ? 's' : ''} scheduled`}
      />
      <FlatList
        data={scheduled}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.list,
          scheduled.length === 0 && styles.listEmpty,
        ]}
        renderItem={({ item }) => <FollowUpCard followUp={item} />}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No follow-ups due"
            subtitle="You're all caught up. No scheduled follow-ups right now."
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16 },
  listEmpty: { flex: 1 },
});
