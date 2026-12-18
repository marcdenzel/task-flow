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
  sidebar: '#FFFFFF',
  header: '#FFFFFF',
  searchBg: '#FFFFFF',
  searchBorder: '#C3CEE1',
  placeholder: '#667085',
  hover: '#F1F5FB',

  // Navigation
  activeBg: '#E6EEFC',
  activeText: '#0F3D91',
  nameText: '#3F4B60',

  // Avatar
  avatar: '#00288E',
};

const darkCustom = {
  sidebar: '#111A2B',
  header: '#111A2B',
  searchBg: '#0B1220',
  searchBorder: '#26324A',
  placeholder: '#7D8CA5',
  hover: '#17233A',

  activeBg: '#1D355D',
  activeText: '#BFD3FF',
  nameText: '#C4CEDF',

  // Avatar
  avatar: '#2F4F86',
};

export const appTheme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  defaultColorScheme: 'light',
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif',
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
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { fontWeight: 600, textTransform: 'none' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 14 },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: 18 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: 'var(--mui-palette-divider)' },
        head: {
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'var(--mui-palette-text-secondary)',
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
        sizeSmall: { height: 22, fontSize: 11 },
      },
    },
  },
  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: { main: '#1D4ED8' },
        background: { default: '#F6F7F9', paper: '#FFFFFF' },
        text: { primary: '#0B1C30', secondary: '#51667D' },
        divider: '#C9D3E5',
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
