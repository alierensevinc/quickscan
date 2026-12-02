const lightPalette = {
  primary: '#3b5998',
  secondary: '#8b9dc3',
  background: '#f2f2f7',
  surface: '#ffffff',
  border: 'rgba(0, 0, 0, 0.1)',
  error: '#B00020',
  destructive: '#ff3b30',
  warning: '#b45309',
  warningBg: 'rgba(245, 158, 11, 0.14)',
  text: '#000000',
  onBackground: '#000000',
  onSurface: '#000000',
  cameraBg: '#000000',
  disabled: 'rgba(0, 0, 0, 0.28)',
  placeholder: 'rgba(0, 0, 0, 0.54)',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  notification: '#f50057',
};

const darkPalette = {
  primary: '#7da0e6',
  secondary: '#dfe3ee',
  background: '#000000',
  surface: '#1c1c1e',
  border: 'rgba(255, 255, 255, 0.12)',
  error: '#ff6b6b',
  destructive: '#ff453a',
  warning: '#fbbf24',
  warningBg: 'rgba(251, 191, 36, 0.16)',
  text: '#ffffff',
  onBackground: '#ffffff',
  onSurface: '#ffffff',
  cameraBg: '#000000',
  disabled: 'rgba(255, 255, 255, 0.28)',
  placeholder: 'rgba(255, 255, 255, 0.58)',
  backdrop: 'rgba(0, 0, 0, 0.65)',
  notification: '#ff80ab',
};

const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

const typeSizes = {
  caption: 12,
  button: 14,
  body: 16,
  subhead: 14,
  title: 20,
  headline: 24,
};

const typeWeights = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
};

export const lightTheme = {
  colors: lightPalette,
  spacing,
  typography: {
    sizes: typeSizes,
    weights: typeWeights,
  },
  dark: false,
};

export const darkTheme = {
  colors: darkPalette,
  spacing,
  typography: {
    sizes: typeSizes,
    weights: typeWeights,
  },
  dark: true,
};

export default lightTheme;
