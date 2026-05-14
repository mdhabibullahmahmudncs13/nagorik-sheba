import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ServiceItem } from '../lib/types';
import { Colors } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';
import { Spacing, BorderRadius } from '../constants/spacing';

interface ServiceGridProps {
  services: ServiceItem[];
  onServicePress: (serviceId: string) => void;
}

export function ServiceGrid({ services, onServicePress }: ServiceGridProps) {
  return (
    <View style={styles.grid}>
      {services.map((service, index) => (
        <TouchableOpacity
          key={service.id}
          style={styles.serviceItem}
          onPress={() => onServicePress(service.id)}
          activeOpacity={0.88}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={service.title}
        >
          <View style={[styles.iconContainer, { backgroundColor: ACCENT_TINTS[index % ACCENT_TINTS.length] }]}>
            <Text style={styles.icon}>{service.icon}</Text>
          </View>
          <Text style={styles.label} numberOfLines={2}>
            {service.title}
          </Text>
          <Text style={styles.actionText}>Open</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const ACCENT_TINTS = ['#EAF7F2', '#FDF1F3', '#EEF5FF', '#FFF4E8', '#F4F7EC', '#F2EEF9'];

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceItem: {
    width: '31%',
    minHeight: 132,
    marginBottom: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  icon: {
    fontSize: 24,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 15,
  },
  actionText: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.6,
    color: Colors.primary,
  },
});
