/**
 * Hearthstone — Family Calendar color system
 * Moody, warm palette inspired by twilight and hearth-glow.
 */

export const Colors = {
  // Core palette
  plum: '#4A2545',
  plumLight: '#6B3A66',
  midnight: '#1A1A2E',
  midnightLight: '#252540',
  amber: '#D4A843',
  amberLight: '#E8C76A',
  sage: '#8FAE7E',
  sageLight: '#A8C49A',
  rose: '#E07A7A',
  roseLight: '#EDA0A0',
  lavender: '#B8A9D0',
  lavenderLight: '#D0C5E2',
  teal: '#2A9D8F',
  tealLight: '#4DB8AB',
  purple: '#9B72CF',
  purpleLight: '#B694DF',
  coral: '#E07A7A',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F5F0EB',
  cream: '#EDE5DB',
  gray100: '#E5DDD4',
  gray200: '#C4BAB0',
  gray300: '#9E9490',
  gray400: '#756B67',
  gray500: '#524945',
  gray600: '#3A3230',
  gray700: '#2A2220',
  gray800: '#1E1816',
  black: '#0D0A09',

  // Semantic — Dark mode (primary)
  dark: {
    background: '#0F0D1A',
    surface: '#1A1728',
    surfaceElevated: '#252238',
    card: 'rgba(40, 36, 60, 0.65)',
    cardBorder: 'rgba(184, 169, 208, 0.12)',
    text: '#F5F0EB',
    textSecondary: '#9E9490',
    textMuted: '#756B67',
    accent: '#D4A843',
    accentSecondary: '#B8A9D0',
    danger: '#E07A7A',
    success: '#8FAE7E',
    tabBar: 'rgba(15, 13, 26, 0.92)',
    tabBarBorder: 'rgba(184, 169, 208, 0.08)',
  },

  // Semantic — Light mode
  light: {
    background: '#F5F0EB',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    card: 'rgba(255, 255, 255, 0.75)',
    cardBorder: 'rgba(0, 0, 0, 0.06)',
    text: '#1E1816',
    textSecondary: '#524945',
    textMuted: '#9E9490',
    accent: '#D4A843',
    accentSecondary: '#4A2545',
    danger: '#C94C4C',
    success: '#5E8A4E',
    tabBar: 'rgba(245, 240, 235, 0.92)',
    tabBarBorder: 'rgba(0, 0, 0, 0.06)',
  },

  // Category colors
  category: {
    baby: '#B8A9D0',
    work: '#2A9D8F',
    dateNight: '#E07A7A',
    house: '#8FAE7E',
    bills: '#D4A843',
    family: '#9B72CF',
  },

  // Time-of-day gradients
  gradients: {
    morning: ['#D4A843', '#E8C76A', '#EDA0A0', '#F5D6C8'],
    afternoon: ['#E07A7A', '#D4A843', '#8FAE7E', '#A8C49A'],
    evening: ['#4A2545', '#6B3A66', '#1A1A2E', '#252540'],
    night: ['#0D0A09', '#1A1A2E', '#252540', '#1A1A2E'],
  },

  // Glass effect
  glass: {
    background: 'rgba(40, 36, 60, 0.45)',
    backgroundLight: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(184, 169, 208, 0.15)',
    borderLight: 'rgba(255, 255, 255, 0.12)',
  },
} as const;

export type ThemeColors = typeof Colors.dark;

export function getTimeOfDayGradient(): string[] {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return [...Colors.gradients.morning];
  if (hour >= 12 && hour < 17) return [...Colors.gradients.afternoon];
  if (hour >= 17 && hour < 21) return [...Colors.gradients.evening];
  return [...Colors.gradients.night];
}
