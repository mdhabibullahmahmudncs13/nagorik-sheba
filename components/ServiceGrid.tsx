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
      {services.map((service) => (
        <TouchableOpacity
          key={service.id}
          style={styles.serviceItem}
          onPress={() => onServicePress(service.id)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={service.title}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{service.icon}</Text>
          </View>
          <Text style={styles.label} numberOfLines={2}>
            {service.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceItem: {
    width: '31%',
    aspectRatio: 1,
    marginBottom: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  icon: {
    fontSize: 24,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    textAlign: 'center',
  },
});
