import '@/global.css';

import { Platform } from 'react-native';

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const colors = {
  navy: '#0B1F33',
  navyMid: '#122B45',
  navyCard: '#16324E',
  navyCardHi: '#1E3F60',
  blue: '#2E7EBB',
  blueSoft: 'rgba(46,126,187,0.16)',
  ember: '#FF6B35',
  emberSoft: 'rgba(255,107,53,0.16)',
  mist: '#F4F8FB',
  slate: '#9FB2C4',
  slateDim: '#6E839A',
  line: 'rgba(255,255,255,0.08)',
  gold: '#F4C542',
  goldSoft: 'rgba(244,197,66,0.18)',
} as const;

export const FontFamily = {
  display: 'BebasNeue_400Regular',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;
