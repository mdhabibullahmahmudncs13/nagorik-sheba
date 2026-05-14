import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

type ThemePalette = Record<string, string>;

const lightPalette: ThemePalette = {
  background: '#FFFFFF',
  backgroundSecondary: '#F5F5F5',
  surface: '#F5F5F5',
  card: '#FFFFFF',
  white: '#FFFFFF',
  border: '#E0E0E0',
  divider: '#EEEEEE',
  text: '#212121',
  textSecondary: '#757575',
  textDisabled: '#BDBDBD',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',
  primary: '#006A4E',
  primaryLight: '#00A86B',
  primaryDark: '#004D38',
  accent: '#F42A41',
  accentLight: '#FF5A6E',
  accentDark: '#C21E33',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  pending: '#FF9800',
  approved: '#4CAF50',
  rejected: '#F44336',
  readyToCollect: '#2196F3',
  priorityLow: '#4CAF50',
  priorityMedium: '#FF9800',
  priorityHigh: '#FF5722',
  priorityUrgent: '#F44336',
  bangladeshGreen: '#006A4E',
  bangladeshRed: '#F42A41',
};

const darkPalette: ThemePalette = {
  background: '#0F1412',
  backgroundSecondary: '#151C19',
  surface: '#18211D',
  card: '#1B241F',
  white: '#FFFFFF',
  border: '#2B3631',
  divider: '#26322D',
  text: '#EAF2EE',
  textSecondary: '#B3C0BA',
  textDisabled: '#75847E',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',
  primary: '#31B67F',
  primaryLight: '#5BCD98',
  primaryDark: '#1D8F60',
  accent: '#FF687C',
  accentLight: '#FF8795',
  accentDark: '#D94E62',
  success: '#68D391',
  warning: '#F6AD55',
  error: '#FC8181',
  info: '#63B3ED',
  pending: '#F6AD55',
  approved: '#68D391',
  rejected: '#FC8181',
  readyToCollect: '#63B3ED',
  priorityLow: '#68D391',
  priorityMedium: '#F6AD55',
  priorityHigh: '#F97316',
  priorityUrgent: '#FC8181',
  bangladeshGreen: '#31B67F',
  bangladeshRed: '#FF687C',
};

function hexToRgba(hex: string, opacity: number): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) {
    return hex;
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

export function withOpacity(color: string, opacity: number): string {
  if (color.startsWith('var(')) {
    return `color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`;
  }

  return hexToRgba(color, opacity);
}

export const themePalettes = {
  light: lightPalette,
  dark: darkPalette,
} as const;

const webColorMap: Record<string, string> = Object.fromEntries(
  Object.keys(lightPalette).map((key) => [key, `var(--nagorik-${key})`])
);

export const Colors = Platform.OS === 'web' ? (webColorMap as typeof lightPalette) : lightPalette;

export function applyWebTheme(mode: ThemeMode): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return;
  }

  const palette = themePalettes[mode];
  const root = document.documentElement;

  Object.entries(palette).forEach(([key, value]) => {
    root.style.setProperty(`--nagorik-${key}`, value);
  });
}

applyWebTheme('light');
