// Default settings for the "Glitch de Letras" background (React Bits LetterGlitch).
export const DEFAULT_LETTER_GLITCH_CONFIG = {
  glitchColors: ["#ffffff", "#9ca3af"], // React Bits ships white + green; kept B/W for the site
  baseColor: "#ffffff",
  clickEffect: "burst",
  fontSize: 14,
  density: 0.9,
  baseOpacity: 0.16,
  glitchAmount: 0.5,
  speed: 1,
  flow: 0.5,
  interactive: true,
  dpr: 1, // render at 1x (HiDPI screens would shade 4x the pixels)
};
