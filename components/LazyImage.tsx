import React, { useState } from 'react';
import { View, Image, StyleSheet, ActivityIndicator, ImageStyle, StyleProp } from 'react-native';
import { Colors } from '../constants/colors';

interface LazyImageProps {
  uri: string;
  style?: StyleProp<ImageStyle>;
  placeholder?: string;
}

export function LazyImage({ uri, style, placeholder }: LazyImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <View style={[styles.container, style]}>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      )}
      
      {hasError ? (
        <View style={styles.errorContainer}>
          <Image
            source={{ uri: placeholder || 'https://via.placeholder.com/150?text=No+Image' }}
            style={[styles.image, style]}
            resizeMode="cover"
          />
        </View>
      ) : (
        <Image
          source={{ uri }}
          style={[styles.image, style]}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          resizeMode="cover"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: Colors.backgroundSecondary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
});
