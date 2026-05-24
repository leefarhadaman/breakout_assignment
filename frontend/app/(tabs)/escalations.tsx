import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import ScreenHeader from '../../components/ScreenHeader';
import EscalationCard from '../../components/EscalationCard';
import EmptyState from '../../components/EmptyState';
import { escalations } from '../../mock/enquiries';

export default function EscalationsScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Escalations"
        subtitle={`${escalations.length} active escalation${escalations.length !== 1 ? 's' : ''}`}
      />
      <FlatList
        data={escalations}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.list,
          escalations.length === 0 && styles.listEmpty,
        ]}
        renderItem={({ item }) => (
          <EscalationCard
            enquiry={item}
            onPress={() =>
              router.push({ pathname: '/conversation/[id]', params: { id: item.id } })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-circle-outline"
            title="All clear!"
            subtitle="No active escalations right now. Great work."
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
