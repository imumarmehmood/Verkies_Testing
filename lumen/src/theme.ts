import { Platform } from 'react-native';

/** Lumen palette, taken verbatim from the design. */
export const colors = {
  bg: '#0B0D12',
  surface: '#141824',
  surfaceRaised: '#1C2130',
  border: '#23293A',
  switchOff: '#2A3145',
  grabber: '#3A4257',
  text: '#FFFFFF',
  textSoft: '#F8F0F3',
  muted: '#8E96AA',
  faint: '#5C6378',
  cyan: '#00F5D4',
  pink: '#FF2A85',
  cyanTint: 'rgba(0,245,212,0.12)',
  pinkTint: 'rgba(255,42,133,0.12)',
  scrim: 'rgba(5,6,10,0.62)',
} as const;

export type Tone = 'cyan' | 'pink' | 'neutral';

export const toneColor: Record<Tone, string> = {
  cyan: colors.cyan,
  pink: colors.pink,
  neutral: colors.muted,
};

export const toneTile: Record<Tone, string> = {
  cyan: colors.cyanTint,
  pink: colors.pinkTint,
  neutral: colors.surfaceRaised,
};

/** iOS system font (SF Pro) is what the design specifies; fall back to the platform default elsewhere. */
export const fontFamily = Platform.select({
  web: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif",
  default: undefined,
});

/** Neon glow shadows, matching the CSS box-shadows in the design. */
export const glow = {
  cyanButton: '0 0 0 1px rgba(0,245,212,0.5), 0 8px 32px rgba(0,245,212,0.35)',
  fab: '0 0 0 5px #0B0D12, 0 0 22px rgba(0,245,212,0.75), 0 0 48px rgba(0,245,212,0.3)',
  switchOn: '0 0 14px rgba(0,245,212,0.55)',
  dot: '0 0 10px rgba(0,245,212,0.6)',
  tabBar: '0 12px 40px rgba(0,0,0,0.55)',
} as const;

/** Space the floating tab bar takes up, so scroll content can clear it. */
export const TAB_BAR_HEIGHT = 68;
