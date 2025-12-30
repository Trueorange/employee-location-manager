// Design system and theme constants
export const colors = {
  // Primary colors
  primary: "#1976d2",
  primaryDark: "#1565c0",

  // Status colors
  success: "#388e3c",
  error: "#d32f2f",
  warning: "#fbc02d",

  // Neutral colors
  background: "#181c2f",
  backgroundSecondary: "#1f2a48",
  backgroundActive: "#22305a",
  backgroundDark: "#181818",
  backgroundLight: "#222",

  // Text colors
  text: "#fff",
  textSecondary: "#e0e6f7",
  textMuted: "#bfc8e6",

  // Border colors
  border: "#444",
  borderLight: "#333",

  // Pin colors
  pin: {
    blue: "#1976d2",
    red: "#d32f2f",
    green: "#388e3c",
    yellow: "#fbc02d",
    purple: "#7b1fa2",
  },
};

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  xxl: "32px",
};

export const borderRadius = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  round: "50%",
};

export const shadows = {
  sm: "0 1px 4px rgba(20,33,61,0.10)",
  md: "0 2px 8px rgba(20,33,61,0.18)",
  lg: "0 4px 16px rgba(20,33,61,0.25)",
  xl: "0 8px 32px rgba(20,33,61,0.35)",
};

export const zIndex = {
  sidebar: 1000,
  overlay: 2000,
  modal: 3000,
  tooltip: 4000,
};

export const transitions = {
  fast: "0.12s ease",
  normal: "0.2s cubic-bezier(.4,0,.2,1)",
  slow: "0.3s ease-out",
};

export const fonts = {
  primary: "Inter, Segoe UI, Arial, sans-serif",
  mono: "Monaco, Consolas, monospace",
};

export const fontSize = {
  xs: "12px",
  sm: "13px",
  md: "14px",
  lg: "15px",
  xl: "16px",
  xxl: "18px",
  title: "22px",
};

// Common style objects
export const buttonBase = {
  border: "none",
  cursor: "pointer",
  fontWeight: 600,
  borderRadius: borderRadius.sm,
  transition: transitions.fast,
  fontFamily: fonts.primary,
};

export const inputBase = {
  borderRadius: borderRadius.sm,
  border: `1px solid ${colors.border}`,
  background: colors.backgroundLight,
  color: colors.text,
  fontFamily: fonts.primary,
};

export const cardBase = {
  background: colors.backgroundSecondary,
  borderRadius: borderRadius.lg,
  boxShadow: shadows.md,
  color: colors.text,
  transition: transitions.normal,
};
