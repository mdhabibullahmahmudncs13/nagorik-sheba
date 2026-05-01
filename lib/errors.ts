import { Alert } from 'react-native';

// ============================================================================
// AppError Class
// ============================================================================

export class AppError extends Error {
  code: string;
  statusCode: number;

  constructor(message: string, code: string = 'UNKNOWN', statusCode: number = 500) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

// ============================================================================
// Appwrite Error Codes
// ============================================================================

const APPWRITE_ERROR_MESSAGES: Record<string, string> = {
  '401': 'You are not authorized. Please log in again.',
  '403': 'You do not have permission to perform this action.',
  '404': 'The requested resource was not found.',
  '409': 'A conflict occurred. This record may already exist.',
  '429': 'Too many requests. Please wait a moment and try again.',
  '500': 'Server error. Please try again later.',
  user_already_exists: 'An account with this email already exists.',
  user_invalid_credentials: 'Invalid email or password.',
  user_not_found: 'User account not found.',
  document_not_found: 'Record not found.',
  document_already_exists: 'This record already exists.',
  storage_file_not_found: 'File not found.',
  storage_file_type_unsupported: 'This file type is not supported.',
  storage_device_not_found: 'Storage not available.',
};

// ============================================================================
// Error Parsing
// ============================================================================

export function handleApiError(error: any): AppError {
  if (error instanceof AppError) {
    return error;
  }

  // Appwrite errors have a `type` or `code` field
  const type = error?.type || '';
  const code = String(error?.code || error?.status || '');

  const message =
    APPWRITE_ERROR_MESSAGES[type] ||
    APPWRITE_ERROR_MESSAGES[code] ||
    error?.message ||
    'An unexpected error occurred';

  return new AppError(message, type || code, parseInt(code) || 500);
}

// ============================================================================
// User-Facing Error Display
// ============================================================================

export function showError(error: any, title: string = 'Error'): void {
  const appError = handleApiError(error);
  Alert.alert(title, appError.message);
}

export function showSuccess(message: string, title: string = 'Success'): void {
  Alert.alert(title, message);
}

// ============================================================================
// Error Boundary Helper
// ============================================================================

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred';
}

// ============================================================================
// Retry with Exponential Backoff
// ============================================================================

/**
 * Retry an async operation with exponential backoff.
 * Automatically handles Appwrite rate limit (429) errors.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 500
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isRateLimit = error?.code === 429 || String(error?.code) === '429';
      if (!isRateLimit || attempt === maxRetries) throw error;
      const delay = baseDelayMs * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}
