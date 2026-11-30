// Default settings for the "Escáner" background (React Bits Scanner), kept black & white.
export const DEFAULT_SCANNER_CONFIG = {
  color1: "#ffffff",
  color2: "#71717a",
  color3: "#ffffff",
  speed: 0.5,
  sweepSpeed: 0.25,
  bandDensity: 11,
  glow: 0.6,
  brightness: 1,
  scanDirection: "vertical",
  scanline: true,
  mouseInteraction: true,
  clickEffect: "ping",
  dpr: 1, // render at 1x (HiDPI screens would shade 4x the pixels)
};
