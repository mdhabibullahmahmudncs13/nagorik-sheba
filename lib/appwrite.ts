import AsyncStorage from '@react-native-async-storage/async-storage';

export class AppwriteException extends Error {
  code: number;
  type: string;
  response: object;

  constructor(message: string, code = 0, type = '', response: object = {}) {
    super(message);
    this.name = 'AppwriteException';
    this.code = code;
    this.type = type;
    this.response = response;
  }
}

type QueryCondition =
  | { op: 'equal'; field: string; value: unknown }
  | { op: 'search'; field: string; value: string }
  | { op: 'orderAsc'; field: string }
  | { op: 'orderDesc'; field: string }
  | { op: 'limit'; value: number }
  | { op: 'offset'; value: number }
  | { op: 'greaterThanEqual'; field: string; value: unknown };

interface AuthAccount {
  $id: string;
  email: string;
  password: string;
  name: string;
}

interface StoredFile {
  $id: string;
  name: string;
  type: string;
  size: number;
  uri: string;
  bucketId: string;
  $createdAt: string;
  $updatedAt: string;
}

interface LocalState {
  collections: Record<string, Record<string, Record<string, any>>>;
  files: Record<string, Record<string, StoredFile>>;
  authAccounts: Record<string, AuthAccount>;
  currentUserId: string | null;
  currentSessionId: string | null;
  seeded?: boolean;
}

const STATE_KEY = 'nagorik_sheba_local_backend_v1';

export const DATABASE_ID = 'local-db';
export const USERS_COLLECTION_ID = 'users';
export const APPLICATIONS_COLLECTION_ID = 'applications';
export const NOTICES_COLLECTION_ID = 'notices';
export const ALLOWANCES_COLLECTION_ID = 'allowances';
export const PROBLEMS_COLLECTION_ID = 'problems';
export const APPOINTMENTS_COLLECTION_ID = 'appointments';
export const HEIRS_COLLECTION_ID = 'heirs';
export const DOCTORS_COLLECTION_ID = 'doctors';

export const DOCUMENTS_BUCKET_ID = 'documents';
export const PHOTOS_BUCKET_ID = 'photos';
export const VIDEOS_BUCKET_ID = 'videos';

const initialState: LocalState = {
  collections: {},
  files: {},
  authAccounts: {},
  currentUserId: null,
  currentSessionId: null,
  seeded: false,
};

let inMemoryState: LocalState | null = null;

function nowIso(): string {
  return new Date().toISOString();
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function normalizeId(id: string): string {
  return id === 'unique()' ? ID.unique() : id;
}

function generateId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

async function loadState(): Promise<LocalState> {
  if (inMemoryState) {
    return inMemoryState;
  }

  const raw = await AsyncStorage.getItem(STATE_KEY);
  if (!raw) {
    inMemoryState = clone(initialState);
    await seedLocalData(inMemoryState);
    await saveState(inMemoryState);
    return inMemoryState;
  }

  try {
    inMemoryState = JSON.parse(raw) as LocalState;
  } catch {
    inMemoryState = clone(initialState);
  }

  await seedLocalData(inMemoryState);
  await saveState(inMemoryState);
  return inMemoryState;
}

async function saveState(state: LocalState): Promise<void> {
  inMemoryState = state;
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function ensureCollection(state: LocalState, collectionId: string): Record<string, Record<string, any>> {
  if (!state.collections[collectionId]) {
    state.collections[collectionId] = {};
  }
  return state.collections[collectionId];
}

function ensureBucket(state: LocalState, bucketId: string): Record<string, StoredFile> {
  if (!state.files[bucketId]) {
    state.files[bucketId] = {};
  }
  return state.files[bucketId];
}

function throwNotFound(message: string, type: string): never {
  throw new AppwriteException(message, 404, type);
}

async function seedLocalData(state: LocalState): Promise<void> {
  if (state.seeded) {
    return;
  }

  const users = ensureCollection(state, USERS_COLLECTION_ID);
  const notices = ensureCollection(state, NOTICES_COLLECTION_ID);

  if (Object.keys(users).length === 0) {
    const createdAt = nowIso();
    users['local-admin'] = {
      $id: 'local-admin',
      name: 'System Admin',
      email: 'admin@nagoriksheba.gov.bd',
      phone: '01700000000',
      nid: '19900000000000000',
      address: 'Union Parishad Office',
      role: 'admin',
      $createdAt: createdAt,
      $updatedAt: createdAt,
    };
    users['local-citizen'] = {
      $id: 'local-citizen',
      name: 'Local Citizen',
      email: 'citizen@example.com',
      phone: '01711111111',
      nid: '29900000000000000',
      address: 'Village Road, Ward 1',
      role: 'citizen',
      $createdAt: createdAt,
      $updatedAt: createdAt,
    };

    state.authAccounts['local-admin'] = {
      $id: 'local-admin',
      email: 'admin@nagoriksheba.gov.bd',
      password: 'Admin@123456',
      name: 'System Admin',
    };
    state.authAccounts['local-citizen'] = {
      $id: 'local-citizen',
      email: 'citizen@example.com',
      password: 'Citizen@123456',
      name: 'Local Citizen',
    };
  }

  if (Object.keys(notices).length === 0) {
    const noticeId = generateId();
    const createdAt = nowIso();
    notices[noticeId] = {
      $id: noticeId,
      title: 'Welcome to Nagorik Sheba Local Mode',
      body: 'The app is now running without Appwrite. All data is stored locally on this device.',
      category: 'General',
      published: true,
      created_date: createdAt,
      author_id: 'local-admin',
      author_name: 'System Admin',
      $createdAt: createdAt,
      $updatedAt: createdAt,
    };
  }

  state.seeded = true;
}

function getFieldValue(doc: Record<string, any>, field: string): any {
  return doc[field];
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

function applyQueries(
  docs: Array<Record<string, unknown>>,
  queries: QueryCondition[] = []
): { documents: Array<Record<string, any>>; total: number } {
  let result = [...docs];
  let limitValue: number | null = null;
  let offsetValue = 0;

  for (const query of queries) {
    if (query.op === 'equal') {
      result = result.filter((doc) => {
        const value = getFieldValue(doc, query.field);
        if (Array.isArray(value)) {
          return value.includes(query.value);
        }
        return value === query.value;
      });
      continue;
    }

    if (query.op === 'search') {
      const needle = query.value.toLowerCase();
      result = result.filter((doc) => String(getFieldValue(doc, query.field) ?? '').toLowerCase().includes(needle));
      continue;
    }

    if (query.op === 'greaterThanEqual') {
      result = result.filter((doc) => {
        const value = getFieldValue(doc, query.field);
        return String(value ?? '') >= String(query.value ?? '');
      });
      continue;
    }

    if (query.op === 'orderAsc') {
      result.sort((a, b) => compareValues(getFieldValue(a, query.field), getFieldValue(b, query.field)));
      continue;
    }

    if (query.op === 'orderDesc') {
      result.sort((a, b) => compareValues(getFieldValue(b, query.field), getFieldValue(a, query.field)));
      continue;
    }

    if (query.op === 'limit') {
      limitValue = Math.max(0, query.value);
      continue;
    }

    if (query.op === 'offset') {
      offsetValue = Math.max(0, query.value);
    }
  }

  const total = result.length;
  if (offsetValue > 0) {
    result = result.slice(offsetValue);
  }
  if (typeof limitValue === 'number') {
    result = result.slice(0, limitValue);
  }

  return { documents: result, total };
}

export const ID = {
  unique(): string {
    return generateId();
  },
};

export const Query = {
  equal(field: string, value: unknown): QueryCondition {
    return { op: 'equal', field, value };
  },
  search(field: string, value: string): QueryCondition {
    return { op: 'search', field, value };
  },
  orderAsc(field: string): QueryCondition {
    return { op: 'orderAsc', field };
  },
  orderDesc(field: string): QueryCondition {
    return { op: 'orderDesc', field };
  },
  limit(value: number): QueryCondition {
    return { op: 'limit', value };
  },
  offset(value: number): QueryCondition {
    return { op: 'offset', value };
  },
  greaterThanEqual(field: string, value: unknown): QueryCondition {
    return { op: 'greaterThanEqual', field, value };
  },
};

export const account = {
  async create(id: string, email: string, password: string, name: string): Promise<{ $id: string }> {
    const state = await loadState();
    const existing = Object.values(state.authAccounts).find((user) => user.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new AppwriteException('An account with this email already exists.', 409, 'user_already_exists');
    }

    const userId = normalizeId(id);
    state.authAccounts[userId] = { $id: userId, email, password, name };
    await saveState(state);
    return { $id: userId };
  },

  async createEmailPasswordSession(email: string, password: string): Promise<{ $id: string; userId: string }> {
    const state = await loadState();
    const user = Object.values(state.authAccounts).find((entry) => entry.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      throw new AppwriteException('Invalid email or password.', 401, 'user_invalid_credentials');
    }

    state.currentUserId = user.$id;
    state.currentSessionId = generateId();
    await saveState(state);
    return { $id: state.currentSessionId, userId: user.$id };
  },

  async get(): Promise<{ $id: string; email: string; name: string }> {
    const state = await loadState();
    if (!state.currentUserId) {
      throw new AppwriteException('No active session.', 401, 'user_session_not_found');
    }

    const user = state.authAccounts[state.currentUserId];
    if (!user) {
      throw new AppwriteException('User account not found.', 404, 'user_not_found');
    }

    return { $id: user.$id, email: user.email, name: user.name };
  },

  async deleteSession(_sessionId: string): Promise<void> {
    const state = await loadState();
    state.currentUserId = null;
    state.currentSessionId = null;
    await saveState(state);
  },
};

export const databases = {
  async createDocument(
    _databaseId: string,
    collectionId: string,
    documentId: string,
    data: Record<string, any>
  ): Promise<Record<string, any>> {
    const state = await loadState();
    const collection = ensureCollection(state, collectionId);
    const docId = normalizeId(documentId);

    if (collection[docId]) {
      throw new AppwriteException('Document already exists.', 409, 'document_already_exists');
    }

    const timestamp = nowIso();
    const document = {
      $id: docId,
      ...data,
      $createdAt: timestamp,
      $updatedAt: timestamp,
    };

    collection[docId] = document;
    await saveState(state);
    return clone(document);
  },

  async listDocuments(
    _databaseId: string,
    collectionId: string,
    queries: QueryCondition[] = []
  ): Promise<{ total: number; documents: Array<Record<string, any>> }> {
    const state = await loadState();
    const collection = ensureCollection(state, collectionId);
    const docs = Object.values(collection).map((doc) => clone(doc));
    const { total, documents } = applyQueries(docs, queries);
    return { total, documents };
  },

  async getDocument(_databaseId: string, collectionId: string, documentId: string): Promise<Record<string, any>> {
    const state = await loadState();
    const collection = ensureCollection(state, collectionId);
    const doc = collection[documentId];
    if (!doc) {
      throwNotFound('Document not found.', 'document_not_found');
    }
    return clone(doc);
  },

  async updateDocument(
    _databaseId: string,
    collectionId: string,
    documentId: string,
    updates: Record<string, any>
  ): Promise<Record<string, any>> {
    const state = await loadState();
    const collection = ensureCollection(state, collectionId);
    const doc = collection[documentId];

    if (!doc) {
      throwNotFound('Document not found.', 'document_not_found');
    }

    const updatedDoc = {
      ...doc,
      ...updates,
      $updatedAt: nowIso(),
    };
    collection[documentId] = updatedDoc;
    await saveState(state);
    return clone(updatedDoc);
  },

  async deleteDocument(_databaseId: string, collectionId: string, documentId: string): Promise<void> {
    const state = await loadState();
    const collection = ensureCollection(state, collectionId);
    if (!collection[documentId]) {
      throwNotFound('Document not found.', 'document_not_found');
    }

    delete collection[documentId];
    await saveState(state);
  },
};

export const storage = {
  async createFile(bucketId: string, fileId: string, file: { name: string; type: string; size: number; uri: string }): Promise<StoredFile> {
    const state = await loadState();
    const bucket = ensureBucket(state, bucketId);
    const id = normalizeId(fileId);
    const timestamp = nowIso();

    bucket[id] = {
      $id: id,
      name: file.name,
      type: file.type,
      size: file.size,
      uri: file.uri,
      bucketId,
      $createdAt: timestamp,
      $updatedAt: timestamp,
    };

    await saveState(state);
    return clone(bucket[id]);
  },

  getFilePreview(
    bucketId: string,
    fileId: string,
    _width?: number,
    _height?: number,
    _gravity?: string,
    _quality?: number
  ): string {
    if (!inMemoryState?.files?.[bucketId]?.[fileId]) {
      throw new AppwriteException('File not found.', 404, 'storage_file_not_found');
    }
    return inMemoryState.files[bucketId][fileId].uri;
  },

  getFileView(bucketId: string, fileId: string): string {
    return this.getFilePreview(bucketId, fileId);
  },

  getFileDownload(bucketId: string, fileId: string): string {
    return this.getFilePreview(bucketId, fileId);
  },

  async deleteFile(bucketId: string, fileId: string): Promise<void> {
    const state = await loadState();
    const bucket = ensureBucket(state, bucketId);
    if (!bucket[fileId]) {
      throwNotFound('File not found.', 'storage_file_not_found');
    }
    delete bucket[fileId];
    await saveState(state);
  },
};
