import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, useWindowDimensions } from 'react-native';
import { Notice } from '../lib/types';
import { Colors, withOpacity } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';
import { Spacing } from '../constants/spacing';

interface NoticeMarqueeProps {
  notice: Notice;
  speed?: number; // pixels per second
}

export function NoticeMarquee({ notice, speed = 50 }: NoticeMarqueeProps) {
  const { width: screenWidth } = useWindowDimensions();
  const translateX = useRef(new Animated.Value(screenWidth)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const textWidth = useRef(0);

  useEffect(() => {
    return () => {
      animationRef.current?.stop();
      animationRef.current = null;
    };
  }, [notice, screenWidth]);

  useEffect(() => {
    startAnimation();
  }, [notice, screenWidth]);

  const startAnimation = () => {
    animationRef.current?.stop();
    translateX.setValue(screenWidth);

    animationRef.current = Animated.loop(
      Animated.timing(translateX, {
        toValue: -(textWidth.current || screenWidth),
        duration: ((screenWidth + (textWidth.current || screenWidth)) / speed) * 1000,
        useNativeDriver: true,
      })
    );

    animationRef.current.start();
  };

  const onTextLayout = (event: any) => {
    textWidth.current = event.nativeEvent.layout.width;
    startAnimation();
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📢</Text>
      </View>
      <View style={styles.marqueeContainer}>
        <Animated.View
          style={[
            styles.animatedContainer,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          <Text
            style={styles.text}
            numberOfLines={1}
            onLayout={onTextLayout}
          >
            {notice.title}: {notice.body}
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: withOpacity(Colors.primaryLight, 0.12),
    borderRadius: 8,
    overflow: 'hidden',
    paddingVertical: Spacing.sm,
  },
  iconContainer: {
    paddingHorizontal: Spacing.md,
  },
  icon: {
    fontSize: 20,
  },
  marqueeContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  animatedContainer: {
    flexDirection: 'row',
  },
  text: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: FontWeight.medium,
  },
});
