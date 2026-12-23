/*
 * theme.js
 * The look of the whole site in one place: the colors, the font and the
 * style of the MUI components. Every screen gets it from App.jsx, so a
 * change here changes all the screens together.
 */
import { createTheme } from '@mui/material/styles';

// Colors that several screens use, outside of the MUI palette
export const siteColors = {
  // The light green gray behind the whole site
  ground: '#EDF3F3',
  // The background of the side panels
  panel: '#D8E8E7',
  // Lines inside a panel and lines inside a white card
  panelLine: '#BDD5D4',
  cardLine: '#E1EAEA',
  // A light button, and the bars that are not highlighted
  soft: '#E1EDEC',
  softBar: '#8FBFBF'
};

// The settings that MUI uses to draw all of its components
export const theme = createTheme({
  palette: {
    primary: { main: '#0F6E70', dark: '#0A5254' },
    error: { main: '#9C3526' },
    background: { default: siteColors.ground },
    text: { primary: '#1D3336', secondary: '#4A5F62' }
  },
  // The font is loaded in index.html; the others are used without it
  typography: {
    fontFamily: "Figtree, system-ui, 'Segoe UI', sans-serif",
    h1: { fontSize: '2.25rem', fontWeight: 600, lineHeight: 1.15 },
    h2: { fontSize: '1.375rem', fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: '1rem', fontWeight: 600 },
    // Buttons are written as typed, not in capital letters
    button: { fontSize: '1rem', fontWeight: 600, textTransform: 'none' }
  },
  shape: { borderRadius: 12 },
  // The width of the page, 1120 pixels with its margins
  breakpoints: { values: { xs: 0, sm: 620, md: 900, lg: 1120, xl: 1536 } },
  // Changes to the default style of single MUI components
  components: {
    MuiCssBaseline: {
      // Keep a place for the scroll bar, so the page never jumps
      styleOverrides: { html: { scrollbarGutter: 'stable' } }
    },
    // Browsers give buttons another font, so use the font of the page
    MuiButtonBase: {
      styleOverrides: { root: { fontFamily: 'inherit' } }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 48, padding: '0 24px' } }
    },
    // White fields with a line that is dark enough to see
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: 'white' },
        notchedOutline: { borderColor: '#849A9C' },
        input: { height: 48, padding: '0 14px', boxSizing: 'border-box' }
      }
    },
    // The cards are flat, without a shadow
    MuiPaper: { defaultProps: { elevation: 0 } }
  }
});

// The style of a white card, shared by all the screens
export const cardStyle = { p: { xs: 2.5, sm: 4 }, borderRadius: '20px' };
