import { createTheme } from '@mui/material/styles';

export const DRAWER_WIDTH = 240;
export const HEADER_HEIGHT = 56;
export const MODE_STORAGE_KEY = 'taskflow-mode';

/**
 * Design tokens sampled from public/ui-model/task-flow UI 1.png.
 * Colors that are not part of MUI's standard palette live under `palette.custom`
 * so they are generated as CSS variables and swap with the active color scheme.
 */
const lightCustom = {
  // Layout surfaces
  sidebar: '#EFF4FF',
  header: '#F7F8FF',
  searchBg: '#FFFFFF',
  searchBorder: '#DDE3F0',
  statusBg: '#FFFFFF',
  statusBorder: '#DDE3F0',
  placeholder: '#667085',
  hover: '#E4EDFC',

  // Navigation
  activeBg: '#D3E4FE',
  activeText: '#0F3D91',
  nameText: '#3F4B60',

  // Branding / footer
  versionBg: '#DCE6FA',
  versionText: '#3F5C87',
  userCard: '#E5EEFF',
  avatar: '#00288E',
  avatarSoft: '#DCE8FC',
  avatarSoftText: '#2C5CA8',

  // Status + teams
  online: '#22B07D',
  teamFrontend: '#1D4ED8',
  teamBackend: '#4F46E5',
  teamQA: '#94A3B8',

  // Kept for the existing Button component
  main: '#aa3bff',
  dark: '#9b33e6',
};

const darkCustom = {
  sidebar: '#0F1728',
  header: '#111A2B',
  searchBg: '#0B1220',
  searchBorder: '#26324A',
  statusBg: '#141F33',
  statusBorder: '#26324A',
  placeholder: '#7D8CA5',
  hover: '#17233A',

  activeBg: '#1D355D',
  activeText: '#BFD3FF',
  nameText: '#C4CEDF',

  versionBg: '#1B2A45',
  versionText: '#8FB3E8',
  userCard: '#172238',
  avatar: '#2F4F86',
  avatarSoft: '#1E3355',
  avatarSoftText: '#A9C7FF',

  online: '#34D399',
  teamFrontend: '#7DA2FF',
  teamBackend: '#A5A8FF',
  teamQA: '#7C8BA1',

  main: '#aa3bff',
  dark: '#9b33e6',
};

export const appTheme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  defaultColorScheme: 'light',
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Roboto", "Segoe UI", system-ui, -apple-system, sans-serif',
    fontSize: 14,
    body2: { fontSize: 13, lineHeight: 1.45 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    overline: { fontSize: 11, lineHeight: 1.6, letterSpacing: '0.08em' },
    button: { textTransform: 'none', fontWeight: 600, fontSize: 13.5 },
  },
  components: {
    MuiInputBase: {
      styleOverrides: {
        input: {
          '&::placeholder': { color: 'var(--mui-palette-custom-placeholder)', opacity: 1 },
        },
      },
    },
  },
  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: { main: '#1D4ED8' },
        background: { default: '#F8F9FF', paper: '#FFFFFF' },
        text: { primary: '#0B1C30', secondary: '#51667D' },
        divider: '#E4E7F2',
        custom: lightCustom,
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: '#6C9BFF' },
        background: { default: '#0B1120', paper: '#111A2B' },
        text: { primary: '#E8EDF6', secondary: '#A3B0C6' },
        divider: '#26324A',
        custom: darkCustom,
      },
    },
  },
});
