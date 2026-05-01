export const Alert = {
  alert: jest.fn(),
};

export const Platform = {
  OS: 'ios',
  select: jest.fn((obj: Record<string, unknown>) => obj.ios ?? obj.default),
};

export const StyleSheet = {
  create: jest.fn((styles: Record<string, unknown>) => styles),
  flatten: jest.fn((style: unknown) => style),
};

export const Dimensions = {
  get: jest.fn(() => ({ width: 375, height: 812 })),
};

export const Animated = {
  Value: jest.fn(() => ({ setValue: jest.fn() })),
  timing: jest.fn(() => ({ start: jest.fn() })),
  loop: jest.fn(() => ({ start: jest.fn() })),
  createAnimatedComponent: jest.fn((c: unknown) => c),
};

export const View = 'View';
export const Text = 'Text';
export const TextInput = 'TextInput';
export const TouchableOpacity = 'TouchableOpacity';
export const ScrollView = 'ScrollView';
export const FlatList = 'FlatList';
export const Image = 'Image';
export const ActivityIndicator = 'ActivityIndicator';
export const Modal = 'Modal';
export const Switch = 'Switch';
export const SafeAreaView = 'SafeAreaView';
export const KeyboardAvoidingView = 'KeyboardAvoidingView';
export const Linking = {
  openURL: jest.fn(),
  canOpenURL: jest.fn(() => Promise.resolve(true)),
};
