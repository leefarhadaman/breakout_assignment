import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Channel } from '../mock/enquiries';

interface Props {
  channel: Channel;
  size?: 'sm' | 'md';
}

const CONFIG: Record<Channel, { label: string; bg: string; text: string; icon: string }> = {
  whatsapp: { label: 'WhatsApp', bg: '#DCFCE7', text: '#16A34A', icon: 'logo-whatsapp' },
  email:    { label: 'Email',    bg: '#DBEAFE', text: '#1D4ED8', icon: 'mail-outline' },
  call:     { label: 'Call',     bg: '#FEF3C7', text: '#B45309', icon: 'call-outline' },
};

export default function ChannelBadge({ channel, size = 'md' }: Props) {
  const cfg = CONFIG[channel];
  const isSmall = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }, isSmall && styles.badgeSm]}>
      <Ionicons name={cfg.icon as any} size={isSmall ? 10 : 12} color={cfg.text} />
      <Text style={[styles.label, { color: cfg.text }, isSmall && styles.labelSm]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 10,
  },
});
