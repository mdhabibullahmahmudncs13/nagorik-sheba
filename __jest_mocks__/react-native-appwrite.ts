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

export const Client = jest.fn().mockImplementation(() => ({
  setEndpoint: jest.fn().mockReturnThis(),
  setProject: jest.fn().mockReturnThis(),
  setPlatform: jest.fn().mockReturnThis(),
}));

export const Account = jest.fn().mockImplementation(() => ({
  create: jest.fn(),
  createEmailPasswordSession: jest.fn(),
  get: jest.fn(),
  deleteSession: jest.fn(),
}));

export const Databases = jest.fn().mockImplementation(() => ({
  createDocument: jest.fn(),
  listDocuments: jest.fn(),
  getDocument: jest.fn(),
  updateDocument: jest.fn(),
  deleteDocument: jest.fn(),
}));

export const Storage = jest.fn().mockImplementation(() => ({
  createFile: jest.fn(),
  getFilePreview: jest.fn(),
  getFileView: jest.fn(),
  deleteFile: jest.fn(),
}));

export const Query = {
  equal: jest.fn((field: string, value: unknown) => `equal(${field},${value})`),
  notEqual: jest.fn((field: string, value: unknown) => `notEqual(${field},${value})`),
  lessThan: jest.fn((field: string, value: unknown) => `lessThan(${field},${value})`),
  greaterThan: jest.fn((field: string, value: unknown) => `greaterThan(${field},${value})`),
  orderAsc: jest.fn((field: string) => `orderAsc(${field})`),
  orderDesc: jest.fn((field: string) => `orderDesc(${field})`),
  limit: jest.fn((limit: number) => `limit(${limit})`),
  offset: jest.fn((offset: number) => `offset(${offset})`),
  search: jest.fn((field: string, value: string) => `search(${field},${value})`),
};

export const ID = {
  unique: jest.fn(() => 'unique-id-' + Math.random().toString(36).substr(2, 9)),
};
