// Unified design tokens for Aromacandle
export const theme = {
  // Color palette
  colors: {
    // Primary palette - Warm Modern
    rust: '#B84B2F',
    'rust-light': '#D4744A',
    'rust-lighter': '#E8926B',
    'rust-dark': '#8B3820',

    cream: '#FAF8F4',
    'cream-light': '#FEF9F5',
    white: '#ffffff',
    charcoal: '#2C2420',
    'charcoal-light': '#3D3530',

    // Accent colors
    sage: '#7A9B8E',
    'sage-light': '#9DB5A8',
    'sage-dark': '#5B7B71',
    terracotta: '#D68A5C',
    'terracotta-light': '#E8B8A0',

    // Semantic colors
    success: '#6BA87C',
    warning: '#D4874A',
    error: '#C85A52',
    info: '#5B93B8',

    // Text & overlay
    text: '#2C2420',
    'text-secondary': '#3D3530',
    muted: 'rgba(44, 36, 32, 0.65)',
    'muted-light': 'rgba(44, 36, 32, 0.45)',
    overlay: 'rgba(184, 75, 47, 0.08)',
    'overlay-strong': 'rgba(184, 75, 47, 0.15)',
  },

  // Shadows - depth scale
  shadows: {
    xs: '0 1px 2px rgba(61, 53, 53, 0.05)',
    sm: '0 2px 8px rgba(61, 53, 53, 0.08)',
    md: '0 4px 16px rgba(61, 53, 53, 0.1)',
    lg: '0 12px 32px rgba(61, 53, 53, 0.12)',
    xl: '0 18px 50px rgba(61, 53, 53, 0.12)',
    '2xl': '0 25px 60px rgba(61, 53, 53, 0.15)',
    hover: '0 20px 40px rgba(138, 174, 138, 0.2)',
  },

  // Spacing scale (4px base)
  spacing: {
    'xs': '0.25rem', // 4px
    'sm': '0.5rem',  // 8px
    'md': '1rem',    // 16px
    'lg': '1.5rem',  // 24px
    'xl': '2rem',    // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
    '4xl': '6rem',   // 96px
  },

  // Border radius
  radius: {
    sm: '8px',
    md: '12px',
    base: '14px',
    lg: '18px',
    full: '999px',
  },

  // Typography
  fonts: {
    serif: "'Cormorant Garamond', Georgia, serif",
    sans: "'Inter', system-ui, sans-serif",
  },

  fontSizes: {
    'xs': '0.75rem',
    'sm': '0.875rem',
    'base': '1rem',
    'lg': '1.125rem',
    'xl': '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
  },

  fontWeights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeights: {
    tight: 1.1,
    snug: 1.3,
    normal: 1.6,
    relaxed: 1.8,
  },

  // Transitions & animations
  transitions: {
    fast: '0.15s cubic-bezier(0.4, 0, 0.2, 1)',
    base: '0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '0.35s cubic-bezier(0.4, 0, 0.2, 1)',
  },

  easing: {
    'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
    'out': 'cubic-bezier(0.16, 1, 0.3, 1)',
    'in': 'cubic-bezier(0.4, 0, 1, 1)',
  },

  // Z-index scale
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 10,
    sticky: 20,
    fixed: 30,
    'modal-backdrop': 40,
    modal: 50,
    tooltip: 60,
    notification: 100,
  },

  // Container widths
  container: {
    max: '1120px',
    mobile: '92vw',
  },

  // Breakpoints
  breakpoints: {
    mobile: '640px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },
};

export default theme;
