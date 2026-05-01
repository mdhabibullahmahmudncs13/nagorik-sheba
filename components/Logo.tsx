import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'full' | 'icon-only';
}

export function Logo({ size = 'medium', variant = 'full' }: LogoProps) {
  const iconSize = size === 'small' ? 32 : size === 'medium' ? 48 : 64;
  const fontSize = size === 'small' ? FontSize.lg : size === 'medium' ? FontSize.xxl : FontSize.xxxl;

  return (
    <View style={styles.container}>
      {/* Icon - Bangladesh flag inspired circle */}
      <View style={[styles.iconContainer, { width: iconSize, height: iconSize }]}>
        <View style={[styles.iconCircle, { width: iconSize, height: iconSize }]} />
      </View>

      {/* Text */}
      {variant === 'full' && (
        <View style={styles.textContainer}>
          <Text style={[styles.title, { fontSize }]}>নাগরিক সেবা</Text>
          <Text style={[styles.subtitle, { fontSize: fontSize * 0.5 }]}>Nagorik Sheba</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    backgroundColor: Colors.bangladeshGreen,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.bangladeshRed,
  },
  textContainer: {
    marginLeft: 12,
  },
  title: {
    fontWeight: FontWeight.bold,
    color: Colors.bangladeshGreen,
  },
  subtitle: {
    fontWeight: FontWeight.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
