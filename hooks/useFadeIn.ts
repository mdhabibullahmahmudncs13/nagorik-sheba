import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

/**
 * useFadeIn — fades a component in on mount.
 * Returns an Animated.Value to use as the `opacity` style.
 *
 * Usage:
 *   const opacity = useFadeIn();
 *   <Animated.View style={{ opacity }}>...</Animated.View>
 */
export function useFadeIn(duration: number = 300, delay: number = 0): Animated.Value {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return opacity;
}
