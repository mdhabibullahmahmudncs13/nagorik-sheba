export interface DocumentPickerAsset {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
}

export interface DocumentPickerResult {
  canceled: boolean;
  assets: DocumentPickerAsset[];
}

export const getDocumentAsync = jest.fn(
  async (_options?: { type?: string | string[]; copyToCacheDirectory?: boolean }): Promise<DocumentPickerResult> => ({
    canceled: false,
    assets: [{ uri: 'file://test.pdf', name: 'test.pdf', mimeType: 'application/pdf', size: 1024 }],
  })
);
