export const COLORS = {
  // Semáforo
  green: '#2ECC71',
  greenDark: '#1A7A44',
  greenGlow: '#27AE60',
  yellow: '#F1C40F',
  yellowDark: '#8A6D00',
  yellowGlow: '#F39C12',
  red: '#E74C3C',
  redDark: '#7B1818',
  redGlow: '#C0392B',

  // Fondos dinámicos
  bgGreen: '#0D2B1A',
  bgYellow: '#2B2200',
  bgRed: '#2B0A0A',
  bgDefault: '#0D0D1A',

  // UI General
  surface: '#1A1A2E',
  surfaceLight: '#16213E',
  card: '#0F3460',
  cardLight: '#1A2E4A',
  text: '#ECEFF4',
  textMuted: '#8899AA',
  textDim: '#556070',
  accent: '#00D4FF',
  accentDark: '#0094CC',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Gradientes por nivel
  gradientGreen: ['#0D2B1A', '#0D3D22'],
  gradientYellow: ['#2B2200', '#3D3100'],
  gradientRed: ['#2B0A0A', '#3D1010'],
};

export const NOISE_COLOR = (db) => {
  if (db < 50) return COLORS.green;
  if (db < 70) return COLORS.yellow;
  return COLORS.red;
};

export const NOISE_BG = (db) => {
  if (db < 50) return COLORS.bgGreen;
  if (db < 70) return COLORS.bgYellow;
  return COLORS.bgRed;
};
