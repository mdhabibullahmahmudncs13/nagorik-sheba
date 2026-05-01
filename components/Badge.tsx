import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';
import { Spacing, BorderRadius } from '../constants/spacing';

type BadgeVariant =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

interface BadgeProps {
  label: string;
  variant: BadgeVariant;
  size?: 'small' | 'medium';
  style?: ViewStyle;
}

export function Badge({ label, variant, size = 'medium', style }: BadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        styles[`${variant}Badge`],
        styles[`${size}Badge`],
        style,
      ]}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${label}`}
    >
      <Text style={[styles.text, styles[`${variant}Text`], styles[`${size}Text`]]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Sizes
  smallBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs / 2,
  },
  mediumBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  // Variants
  pendingBadge: {
    backgroundColor: Colors.pending,
  },
  approvedBadge: {
    backgroundColor: Colors.approved,
  },
  rejectedBadge: {
    backgroundColor: Colors.rejected,
  },
  infoBadge: {
    backgroundColor: Colors.info,
  },
  successBadge: {
    backgroundColor: Colors.success,
  },
  warningBadge: {
    backgroundColor: Colors.warning,
  },
  errorBadge: {
    backgroundColor: Colors.error,
  },
  // Text styles
  text: {
    fontWeight: FontWeight.semibold,
    color: Colors.textOnPrimary,
  },
  smallText: {
    fontSize: FontSize.xs,
  },
  mediumText: {
    fontSize: FontSize.sm,
  },
  pendingText: {
    color: Colors.textOnPrimary,
  },
  approvedText: {
    color: Colors.textOnPrimary,
  },
  rejectedText: {
    color: Colors.textOnPrimary,
  },
  infoText: {
    color: Colors.textOnPrimary,
  },
  successText: {
    color: Colors.textOnPrimary,
  },
  warningText: {
    color: Colors.textOnPrimary,
  },
  errorText: {
    color: Colors.textOnPrimary,
  },
});
