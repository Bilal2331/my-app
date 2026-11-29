// Neutral placeholder brand. Swap these values for your real brand later.
// Everything in the UI reads from here, so changing the brand is a one-file edit.

export const brand = {
  name: "Mailnook",
  tagline: "Email that sorts itself.",
  description:
    "Connect your mailbox and let Mailnook color, tag and clean up every email automatically.",
  // Primary brand color (indigo) and accent (teal).
  colors: {
    primary: "#4f46e5",
    primaryDark: "#4338ca",
    accent: "#0d9488",
    ink: "#0f172a",
    muted: "#64748b",
    surface: "#ffffff",
    canvas: "#f8fafc",
    border: "#e2e8f0",
  },
  logoGlyph: "◆", // simple mark used next to the wordmark
  // Placeholder store links + QR target — swap for the real URLs at launch.
  appLinks: {
    appStore: "https://apps.apple.com/app/mailnook",
    playStore: "https://play.google.com/store/apps/details?id=com.mailnook",
    // What the QR code opens (use the live site / install URL for now).
    qrTarget: "https://mailnook.app",
  },
} as const;

export type Brand = typeof brand;
