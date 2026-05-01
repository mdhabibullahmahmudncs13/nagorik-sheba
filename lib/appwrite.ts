import { Client, Account, Databases, Storage, Query } from 'react-native-appwrite';

const client = new Client();

client
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!)
  .setPlatform('com.nagoriksheba.app');

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;

export const USERS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;
export const APPLICATIONS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_APPLICATIONS_COLLECTION_ID!;
export const NOTICES_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_NOTICES_COLLECTION_ID!;
export const ALLOWANCES_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ALLOWANCES_COLLECTION_ID!;
export const PROBLEMS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PROBLEMS_COLLECTION_ID!;
export const APPOINTMENTS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_APPOINTMENTS_COLLECTION_ID!;
export const HEIRS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_HEIRS_COLLECTION_ID!;
export const DOCTORS_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_DOCTORS_COLLECTION_ID!;

export const DOCUMENTS_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_DOCUMENTS_BUCKET_ID!;
export const PHOTOS_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_PHOTOS_BUCKET_ID!;
export const VIDEOS_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_VIDEOS_BUCKET_ID!;

export { Query };
