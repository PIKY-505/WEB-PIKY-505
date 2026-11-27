// Shared by GlassCoins (lazy WebGL chunk) and BackgroundCustomizer, kept apart so the
// customizer doesn't pull three.js into the main bundle.
export const GLASS_COINS_PATTERNS = [
  { value: "stream", label: "Corriente" },
  { value: "ring", label: "Anillo" },
  { value: "helix", label: "Hélice" },
  { value: "wave", label: "Ola" },
  { value: "grid", label: "Rejilla" },
  { value: "vortex", label: "Vórtice" },
  { value: "float", label: "Flotar" },
];

export const DEFAULT_GLASS_COINS_CONFIG = {
  pattern: "ring",
  glassColor: "#d4d4d8",
  lightColor: "#ffffff",
  count: 10,
  size: 0.26,
  thickness: 0.38,
  speed: 1,
  spin: 0,
  ior: 1.5,
  frost: 0.04,
  glow: 1,
  interactive: true,
};
