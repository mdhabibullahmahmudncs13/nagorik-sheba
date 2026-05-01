declare module 'expo-image-manipulator' {
  export type ImageGravity =
    | 'center'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'topLeft'
    | 'topRight'
    | 'bottomLeft'
    | 'bottomRight';

  export const SaveFormat: {
    JPEG: 'jpeg';
    PNG: 'png';
    WEBP: 'webp';
  };

  export interface ImageResult {
    uri: string;
    width: number;
    height: number;
  }

  export interface ResizeAction {
    resize: { width?: number; height?: number };
  }

  export type Action = ResizeAction | { rotate: number } | { flip: 'vertical' | 'horizontal' };

  export interface SaveOptions {
    compress?: number;
    format?: 'jpeg' | 'png' | 'webp';
    base64?: boolean;
  }

  export function manipulateAsync(
    uri: string,
    actions?: Action[],
    saveOptions?: SaveOptions
  ): Promise<ImageResult>;
}
