// Shared by AsciiBackground (lazy chunk) and BackgroundCustomizer.
// Slugs are file names in src/lib/ascii/pieces.
export const ASCII_BG_PIECES = [
  { value: "wireframe-globe", label: "Globo wireframe" },
  { value: "tesseract", label: "Teseracto" },
  { value: "spinning-torus", label: "Donut 3D" },
  { value: "rotating-cube", label: "Cubo 3D" },
];

export const ASCII_COLOR_MODES = [
  { value: "grey", label: "Gris" },
  { value: "original", label: "Original" },
  { value: "tint", label: "Tinte" },
];

export const DEFAULT_ASCII_CONFIG = {
  piece: "wireframe-globe",
  colorMode: "grey",
  tint: "#ffffff",
  speed: 1,
  opacity: 0.55,
  fit: "contain", // solids look best whole; "cover" crops them
};
