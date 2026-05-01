export const SaveFormat = {
  JPEG: 'jpeg' as const,
  PNG: 'png' as const,
  WEBP: 'webp' as const,
};

export type ImageGravity = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

export const manipulateAsync = jest.fn(
  async (
    uri: string,
    actions: Array<{ resize?: { width?: number; height?: number } }>,
    options: { compress?: number; format?: string }
  ) => {
    const quality = options?.compress ?? 1.0;
    const resizeAction = actions?.find((a) => a.resize);
    const outWidth = resizeAction?.resize?.width ?? 1200;
    const outHeight = resizeAction?.resize?.height ?? outWidth;
    const simulatedSize = Math.floor(outWidth * outHeight * 3 * quality);
    return {
      uri: `compressed://${simulatedSize}`,
      width: outWidth,
      height: outHeight,
    };
  }
);
