import React, { ReactNode, ReactElement } from 'react';
import { View, ScrollView, StyleSheet, ViewStyle, RefreshControl, RefreshControlProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { Spacing } from '../constants/spacing';

interface ScreenContainerProps {
  children: ReactNode;
  scrollable?: boolean;
  padding?: boolean;
  style?: ViewStyle;
  refreshControl?: ReactElement<RefreshControlProps>;
}

export function ScreenContainer({
  children,
  scrollable = true,
  padding = true,
  style,
  refreshControl,
}: ScreenContainerProps) {
  const containerStyle = [
    styles.container,
    padding && styles.padding,
    style,
  ];

  if (scrollable) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={containerStyle}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={containerStyle}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  padding: {
    padding: Spacing.md,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
