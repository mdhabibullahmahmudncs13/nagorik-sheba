import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Button } from './Button';
import { Colors } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';
import { Spacing } from '../constants/spacing';

interface FileUploaderProps {
  onFileSelect: (file: DocumentPicker.DocumentPickerAsset) => void;
  acceptedTypes?: string[];
  maxSizeInMB?: number;
  label?: string;
}

export function FileUploader({
  onFileSelect,
  acceptedTypes = ['application/pdf', 'image/*'],
  maxSizeInMB = 10,
  label = 'Upload File',
}: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePickDocument = async () => {
    try {
      setError(null);
      
      const result = await DocumentPicker.getDocumentAsync({
        type: acceptedTypes,
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];

      // Validate file size
      const fileSizeInMB = file.size ? file.size / (1024 * 1024) : 0;
      if (fileSizeInMB > maxSizeInMB) {
        setError(`File size must be less than ${maxSizeInMB}MB`);
        Alert.alert('File Too Large', `Please select a file smaller than ${maxSizeInMB}MB`);
        return;
      }

      // Validate file type
      if (file.mimeType && acceptedTypes.length > 0) {
        const isValidType = acceptedTypes.some((type) => {
          if (type.endsWith('/*')) {
            const baseType = type.split('/')[0];
            return file.mimeType?.startsWith(baseType + '/');
          }
          return file.mimeType === type;
        });

        if (!isValidType) {
          setError('Invalid file type');
          Alert.alert('Invalid File Type', 'Please select a valid file type');
          return;
        }
      }

      setSelectedFile(file);
      onFileSelect(file);
    } catch (err: any) {
      setError(err.message || 'Failed to pick file');
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <TouchableOpacity
        style={styles.uploadArea}
        onPress={handlePickDocument}
        activeOpacity={0.7}
      >
        <Text style={styles.uploadIcon}>📎</Text>
        <Text style={styles.uploadText}>
          {selectedFile ? selectedFile.name : 'Tap to select file'}
        </Text>
        {selectedFile && (
          <Text style={styles.fileSizeText}>
            {formatFileSize(selectedFile.size)}
          </Text>
        )}
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Text style={styles.hintText}>
        Max size: {maxSizeInMB}MB • Accepted: {acceptedTypes.join(', ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  uploadText: {
    fontSize: FontSize.md,
    color: Colors.text,
    textAlign: 'center',
  },
  fileSizeText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  errorText: {
    fontSize: FontSize.sm,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  hintText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});
