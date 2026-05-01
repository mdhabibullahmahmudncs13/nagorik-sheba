import { ID, ImageGravity } from 'react-native-appwrite';
import * as ImageManipulator from 'expo-image-manipulator';
import {
  storage,
  DOCUMENTS_BUCKET_ID,
  PHOTOS_BUCKET_ID,
  VIDEOS_BUCKET_ID,
} from './appwrite';

// ============================================================================
// File Upload Functions
// ============================================================================

/**
 * Upload a document (PDF or image) to the documents bucket
 */
export async function uploadDocument(
  file: { uri: string; name: string; type: string; size?: number }
): Promise<string> {
  try {
    // Create a file object compatible with Appwrite
    const fileToUpload = {
      name: file.name,
      type: file.type,
      size: file.size || 0,
      uri: file.uri,
    };

    const response = await storage.createFile(
      DOCUMENTS_BUCKET_ID,
      ID.unique(),
      fileToUpload as any
    );

    return response.$id;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to upload document');
  }
}

/**
 * Upload a photo with compression to the photos bucket
 */
export async function uploadPhoto(
  file: { uri: string; name: string; type: string; size?: number }
): Promise<string> {
  try {
    // Compress the image before upload
    const compressedImage = await compressImage(file.uri);

    const fileToUpload = {
      name: file.name,
      type: file.type,
      size: file.size || 0,
      uri: compressedImage.uri,
    };

    const response = await storage.createFile(
      PHOTOS_BUCKET_ID,
      ID.unique(),
      fileToUpload as any
    );

    return response.$id;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to upload photo');
  }
}

/**
 * Upload a video to the videos bucket
 */
export async function uploadVideo(
  file: { uri: string; name: string; type: string; size?: number }
): Promise<string> {
  try {
    const fileToUpload = {
      name: file.name,
      type: file.type,
      size: file.size || 0,
      uri: file.uri,
    };

    const response = await storage.createFile(
      VIDEOS_BUCKET_ID,
      ID.unique(),
      fileToUpload as any
    );

    return response.$id;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to upload video');
  }
}

// ============================================================================
// File Retrieval Functions
// ============================================================================

/**
 * Get file preview URL (for images)
 */
export function getFilePreview(
  bucketId: string,
  fileId: string,
  width: number = 400,
  height: number = 400
): string {
  try {
    const result = storage.getFilePreview(
      bucketId,
      fileId,
      width,
      height,
      'center' as ImageGravity,
      100
    );
    return result.toString();
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get file preview');
  }
}

/**
 * Get file view URL (for direct viewing/downloading)
 */
export function getFileView(bucketId: string, fileId: string): string {
  try {
    const result = storage.getFileView(bucketId, fileId);
    return result.toString();
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get file view');
  }
}

/**
 * Get file download URL
 */
export function getFileDownload(bucketId: string, fileId: string): string {
  try {
    const result = storage.getFileDownload(bucketId, fileId);
    return result.toString();
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get file download');
  }
}

// ============================================================================
// File Deletion Function
// ============================================================================

/**
 * Delete a file from storage
 */
export async function deleteFile(bucketId: string, fileId: string): Promise<void> {
  try {
    await storage.deleteFile(bucketId, fileId);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to delete file');
  }
}

// ============================================================================
// Image Compression Utilities
// ============================================================================

/**
 * Compress an image to reduce file size
 */
export async function compressImage(
  uri: string,
  quality: number = 0.7
): Promise<{ uri: string; width: number; height: number }> {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1200 } }], // Resize to max width of 1200px
      { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    );

    return manipResult;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to compress image');
  }
}

/**
 * Create a thumbnail from an image
 */
export async function compressThumbnail(
  uri: string,
  size: number = 200
): Promise<{ uri: string; width: number; height: number }> {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: size, height: size } }],
      { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
    );

    return manipResult;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create thumbnail');
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get bucket ID based on file type
 */
export function getBucketIdForFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) {
    return PHOTOS_BUCKET_ID;
  } else if (mimeType.startsWith('video/')) {
    return VIDEOS_BUCKET_ID;
  } else if (mimeType === 'application/pdf' || mimeType.startsWith('application/')) {
    return DOCUMENTS_BUCKET_ID;
  }
  return DOCUMENTS_BUCKET_ID; // Default to documents
}

/**
 * Validate file size
 */
export function validateFileSize(
  sizeInBytes: number,
  maxSizeInMB: number
): { valid: boolean; error?: string } {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  if (sizeInBytes > maxSizeInBytes) {
    return {
      valid: false,
      error: `File size must be less than ${maxSizeInMB}MB`,
    };
  }
  return { valid: true };
}

/**
 * Validate file type
 */
export function validateFileType(
  mimeType: string,
  allowedTypes: string[]
): { valid: boolean; error?: string } {
  const isValid = allowedTypes.some((type) => {
    if (type.endsWith('/*')) {
      const baseType = type.split('/')[0];
      return mimeType.startsWith(baseType + '/');
    }
    return mimeType === type;
  });

  if (!isValid) {
    return {
      valid: false,
      error: `File type ${mimeType} is not allowed`,
    };
  }
  return { valid: true };
}
