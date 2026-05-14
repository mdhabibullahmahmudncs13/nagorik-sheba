import { AppwriteException, account, databases, DATABASE_ID, USERS_COLLECTION_ID, Query } from './appwrite';
import { setItem, getItem, deleteItem } from './secureStorage';
import { User, RegisterData } from './types';

const SESSION_TOKEN_KEY = 'session_token';

async function getUserDocument(userId: string) {
  if (typeof databases.getDocument === 'function') {
    return databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, userId);
  }

  const result = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.equal('$id', userId)]);
  const doc = result.documents?.[0];

  if (!doc) {
    throw new Error('User document not found');
  }

  return doc;
}

export async function registerUser(data: RegisterData): Promise<{ user: User; session: string }> {
  const email = data.email && data.email.trim() !== '' ? data.email : `${data.phone}@nagoriksheba.app`;

  // Create local auth account
  const appwriteAccount = await account.create('unique()', email, data.password, data.name);

  // Create email session
  const session = await account.createEmailPasswordSession(email, data.password);

  // Create user document in users collection (use same ID as auth account)
  const userDoc = await databases.createDocument(
    DATABASE_ID,
    USERS_COLLECTION_ID,
    appwriteAccount.$id,
    {
      name: data.name,
      email: email,
      phone: data.phone,
      nid: data.nid,
      address: data.address,
      role: 'citizen',
    }
  );

  const user: User = {
    $id: userDoc.$id,
    name: userDoc.name,
    email: userDoc.email,
    phone: userDoc.phone,
    nid: userDoc.nid,
    address: userDoc.address,
    role: userDoc.role,
    $createdAt: userDoc.$createdAt,
    $updatedAt: userDoc.$updatedAt,
  };

  await setItem(SESSION_TOKEN_KEY, session.$id);

  return { user, session: session.$id };
}

export async function loginUser(email: string, password: string): Promise<{ user: User; session: string }> {
  // Delete any existing session first to avoid 401 "session already active"
  try {
    await account.deleteSession('current');
  } catch {
    // No active session, that's fine
  }

  const loginEmail = email.includes('@') ? email : `${email}@nagoriksheba.app`;
  const session = await account.createEmailPasswordSession(loginEmail, password);

  const appwriteAccount = await account.get();

  // Use getDocument directly — document ID matches auth account ID
  const doc = await getUserDocument(appwriteAccount.$id);

  const user: User = {
    $id: doc.$id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    nid: doc.nid,
    address: doc.address,
    role: doc.role,
    $createdAt: doc.$createdAt,
    $updatedAt: doc.$updatedAt,
  };

  await setItem(SESSION_TOKEN_KEY, session.$id);

  return { user, session: session.$id };
}

export async function logoutUser(): Promise<void> {
  try {
    await account.deleteSession('current');
  } catch {
    // Ignore errors when deleting session (e.g. already expired)
  }
  await deleteItem(SESSION_TOKEN_KEY);
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const appwriteAccount = await account.get();

    // Use getDocument directly — document ID matches auth account ID
    const doc = await getUserDocument(appwriteAccount.$id);

    return {
      $id: doc.$id,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      nid: doc.nid,
      address: doc.address,
      role: doc.role,
      $createdAt: doc.$createdAt,
      $updatedAt: doc.$updatedAt,
    };
  } catch {
    return null;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppwriteException) {
    switch (error.code) {
      case 401:
        return 'Invalid email or password. Please try again.';
      case 409:
        return 'An account with this email already exists.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return error.message || 'An unexpected error occurred.';
    }
  }

  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = Number((error as { code?: unknown }).code);
    if (code === 401) return 'Invalid email or password. Please try again.';
    if (code === 409) return 'An account with this email already exists.';
    if (code === 429) return 'Too many requests. Please wait a moment and try again.';
    if (code === 500) return 'Server error. Please try again later.';
  }

  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred.';
}
