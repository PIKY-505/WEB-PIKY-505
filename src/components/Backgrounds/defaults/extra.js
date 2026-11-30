// React Bits backgrounds driven by one generic panel. Each entry: the component file in
// Backgrounds/reactbits/, its default props (black & white like the site; heavy mouse/click
// effects start off) and the controls the customizer shows.
// Control types: color, colors (array prop), slider, option, toggle.
// solid silhouette of the braille raven (dots merged), so the arcs trace its outline
import ravenLogo from "../../../assets/brand/raven-electric.png";

const s = (key, label, min, max, step) => ({ type: "slider", key, label, min, max, step });
const o = (key, label, options) => ({ type: "option", key, label, options });
const t = (key, label) => ({ type: "toggle", key, label });
const c = (key, label) => ({ type: "color", key, label });
const cs = (key, label, labels) => ({ type: "colors", key, label, labels });

export const EXTRA_BACKGROUNDS = [
  {
    id: "neonglyphs",
    component: "NeonGlyphs",
    name: "Glifos de Neón",
    description: "Lluvia de glifos en un túnel 3D con estelas y brillo de neón.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      colors: ["#ffffff", "#e4e4e7", "#a1a1aa", "#d4d4d8", "#71717a"],
      cellSize: 16, speed: 0.15, density: 0.1, glow: 0.75, flicker: 0.5, trails: 0.25, tilt: 25,
      mouseInteraction: false, burstOnClick: false,
    },
    controls: [
      cs("colors", "Colores", ["1", "2", "3", "4", "5"]),
      s("cellSize", "Tamaño de celda", 8, 40, 1), s("speed", "Velocidad", 0, 1, 0.01),
      s("density", "Densidad", 0, 1, 0.01), s("glow", "Brillo", 0, 2, 0.05),
      s("flicker", "Parpadeo", 0, 1, 0.05), s("trails", "Estelas", 0, 1, 0.05), s("tilt", "Inclinación", -60, 60, 1),
      t("mouseInteraction", "Reaccionar al ratón"), t("burstOnClick", "Estallido al hacer clic"),
    ],
  },
  {
    id: "holomosaic",
    component: "HoloMosaic",
    name: "Mosaico Holográfico",
    description: "Teselas metálicas con reflejo holográfico que ondulan como una ola.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      color: "#0a0a0c", metalColor: "#e8ebf1", spectrum: "pearl", filter: "none",
      tileSize: 1, gap: 0.08, intensity: 1.25, glitter: 0.85, swirl: 1, speed: 0.5, saturation: 0.1,
      mouseInteraction: false, flipOnClick: false,
    },
    controls: [
      c("color", "Fondo"), c("metalColor", "Metal"),
      o("spectrum", "Espectro", [["full", "Completo"], ["warm", "Cálido"], ["cool", "Frío"], ["pearl", "Perla"]]),
      o("filter", "Filtro", [["none", "Ninguno"], ["dither", "Tramado"], ["ascii", "ASCII"]]),
      s("tileSize", "Tamaño de tesela", 0.5, 3, 0.05), s("gap", "Separación", 0, 0.3, 0.01),
      s("intensity", "Intensidad", 0, 2, 0.05), s("saturation", "Saturación", 0, 1, 0.05),
      s("glitter", "Purpurina", 0, 1, 0.05), s("swirl", "Remolino", 0, 2, 0.05), s("speed", "Velocidad", 0, 2, 0.05),
      t("mouseInteraction", "Reaccionar al ratón"), t("flipOnClick", "Voltear al hacer clic"),
    ],
  },
  {
    id: "gradientascii",
    component: "GradientASCII",
    name: "Degradado ASCII",
    description: "Degradados suaves dibujados con caracteres que se revuelven bajo el cursor.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      colors: ["#18181b", "#f4f4f5", "#a1a1aa", "#52525b"], shape: "horizon",
      cellSize: 18, density: 0.8, glow: 0.2, speed: 1, flow: 0.5,
      mouseInteraction: true, clickEffect: "none",
    },
    controls: [
      cs("colors", "Colores", ["1", "2", "3", "4"]),
      o("shape", "Forma", [["horizon", "Horizonte"], ["pinch", "Pinza"], ["rise", "Ascenso"], ["eclipse", "Eclipse"]]),
      s("cellSize", "Tamaño de celda", 8, 40, 1), s("density", "Densidad", 0, 1, 0.05),
      s("glow", "Brillo", 0, 1, 0.05), s("speed", "Velocidad", 0, 3, 0.05), s("flow", "Flujo", 0, 1, 0.05),
      o("clickEffect", "Al hacer clic", [["none", "Nada"], ["wave", "Onda"], ["burst", "Estallido"]]),
      t("mouseInteraction", "Revolver bajo el cursor"),
    ],
  },
  {
    id: "crystalizedball",
    component: "CrystalizedBall",
    name: "Bola de Cristal",
    description: "Esfera de energía con rayos, chispas y polvo en suspensión.",
    defaults: { preset: "plasma", color: "#ffffff", size: 0.7, speed: 1, interactive: true },
    controls: [
      o("preset", "Estilo", [["plasma", "Plasma"], ["nebula", "Nebulosa"], ["ember", "Brasa"], ["frost", "Escarcha"]]),
      c("color", "Color"), s("size", "Tamaño", 0.3, 1, 0.01), s("speed", "Velocidad", 0, 3, 0.05),
      t("interactive", "Reaccionar al ratón"),
    ],
  },
  {
    id: "electriclogo",
    component: "ElectricLogo",
    name: "Cuervo Eléctrico",
    description: "El cuervo del logo recorrido por arcos de electricidad.",
    defaults: {
      src: ravenLogo, color: "#ffffff", glowColor: "#a1a1aa",
      scale: 0.7, intensity: 0.9, glow: 0.6, thickness: 1.2, strands: 4, crackle: 1.5, speed: 2.5,
      interactive: true,
    },
    controls: [
      c("color", "Rayo"), c("glowColor", "Resplandor"),
      s("scale", "Tamaño", 0.3, 1, 0.01), s("intensity", "Intensidad", 0, 2, 0.05), s("glow", "Brillo", 0, 2, 0.05),
      s("thickness", "Grosor", 0.5, 4, 0.1), s("strands", "Hilos", 1, 8, 1), s("crackle", "Chisporroteo", 0, 3, 0.05),
      s("speed", "Velocidad", 0, 5, 0.1), t("interactive", "Reaccionar al ratón"),
    ],
  },
  {
    id: "ghostfibers",
    component: "GhostFibers",
    name: "Fibras Fantasma",
    description: "Haces de fibras luminosas que se enrollan en capas con profundidad de campo.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      glowColor: "#d4d4d8", fiberStyle: "dots", gradient: "depth",
      speed: 0.5, threads: 72, layers: 3, twist: 1.2, glow: 0.8, brightness: 1,
      mouseInteraction: false, pulseOnClick: false,
    },
    controls: [
      c("glowColor", "Color"),
      o("fiberStyle", "Trazo", [["dots", "Puntos"], ["dashes", "Guiones"], ["lines", "Líneas"]]),
      o("gradient", "Degradado", [["depth", "Profundidad"], ["along", "A lo largo"], ["across", "A lo ancho"]]),
      s("speed", "Velocidad", 0, 2, 0.05), s("threads", "Fibras", 16, 160, 1), s("layers", "Capas", 1, 6, 1),
      s("twist", "Giro", 0, 3, 0.05), s("glow", "Brillo", 0, 2, 0.05), s("brightness", "Luminosidad", 0.2, 2, 0.05),
      t("mouseInteraction", "Reaccionar al ratón"), t("pulseOnClick", "Pulso al hacer clic"),
    ],
  },
  {
    id: "lighttunnel",
    component: "LightTunnel",
    name: "Túnel de Luz",
    description: "Túnel de cables con pulsos de luz que viajan hacia el fondo.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      cableColor: "#ffffff", pulseColor: "#ffffff", flowDirection: "inward",
      speed: 0.1, cableCount: 56, pulseSpeed: 2, waviness: 0.3, glow: 1, brightness: 1, colorVariance: false,
      mouseInteraction: false, clickSurge: false,
    },
    controls: [
      c("cableColor", "Cables"), c("pulseColor", "Pulsos"),
      o("flowDirection", "Dirección", [["inward", "Hacia dentro"], ["outward", "Hacia fuera"]]),
      s("speed", "Velocidad", 0, 1, 0.01), s("cableCount", "Cables", 8, 120, 1), s("pulseSpeed", "Velocidad de pulsos", 0, 6, 0.1),
      s("waviness", "Ondulación", 0, 1, 0.05), s("glow", "Brillo", 0, 2, 0.05), s("brightness", "Luminosidad", 0.2, 2, 0.05),
      t("mouseInteraction", "Reaccionar al ratón"), t("clickSurge", "Acelerón al hacer clic"),
    ],
  },
  {
    id: "topography",
    component: "Topography",
    name: "Topografía",
    description: "Curvas de nivel de un terreno que se desplaza en perspectiva.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      color: "#e4e4e7", direction: "forward", lineCount: 22, elevation: 1, speed: 0.25, glow: 0.6, tilt: 32,
      mouseInteraction: false, clickEffect: "none",
    },
    controls: [
      c("color", "Color"),
      o("direction", "Dirección", [["forward", "Adelante"], ["backward", "Atrás"], ["left", "Izquierda"], ["right", "Derecha"]]),
      s("lineCount", "Curvas", 6, 60, 1), s("elevation", "Relieve", 0, 2, 0.05), s("speed", "Velocidad", 0, 1, 0.01),
      s("glow", "Brillo", 0, 2, 0.05), s("tilt", "Inclinación", 0, 70, 1),
      o("clickEffect", "Al hacer clic", [["none", "Nada"], ["pulse", "Pulso"], ["peak", "Pico"]]),
      t("mouseInteraction", "Reaccionar al ratón"),
    ],
  },
  {
    id: "webthreads",
    component: "WebThreads",
    name: "Hilos de Red",
    description: "Hilos de luz entrelazados con nodos, como una red en tensión.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      colors: ["#ffffff", "#a1a1aa"], coreColor: "#ffffff",
      threadCount: 6, speed: 0.2, frequency: 5, spread: 0.18, brightness: 0.6,
      mouseInteraction: true, pulseOnClick: false,
    },
    controls: [
      cs("colors", "Colores", ["1", "2"]), c("coreColor", "Núcleo"),
      s("threadCount", "Hilos", 1, 16, 1), s("speed", "Velocidad", 0, 1, 0.01), s("frequency", "Frecuencia", 1, 12, 0.5),
      s("spread", "Apertura", 0, 0.5, 0.01), s("brightness", "Luminosidad", 0.1, 1.5, 0.05),
      t("mouseInteraction", "Reaccionar al ratón"), t("pulseOnClick", "Pulso al hacer clic"),
    ],
  },
  {
    id: "lightfall",
    component: "Lightfall",
    name: "Lluvia de Luz",
    description: "Estelas de luz que caen hacia la cámara con destellos y bloom.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      colors: ["#ffffff"], backgroundColor: "#18181b",
      speed: 0.3, streakCount: 2, density: 0.6, glow: 1, zoom: 3, bloom: 0.35,
      mouseInteraction: false, holdToWarp: false,
    },
    controls: [
      cs("colors", "Estelas", ["1"]), c("backgroundColor", "Fondo"),
      s("speed", "Velocidad", 0, 1, 0.01), s("streakCount", "Estelas", 1, 6, 1), s("density", "Densidad", 0, 1, 0.05),
      s("glow", "Brillo", 0, 2, 0.05), s("zoom", "Zoom", 1, 6, 0.1), s("bloom", "Bloom", 0, 1, 0.05),
      t("mouseInteraction", "Lente bajo el cursor"), t("holdToWarp", "Mantener para acelerar"),
    ],
  },
  {
    id: "lightrays",
    component: "LightRays",
    name: "Rayos de Luz",
    description: "Rayos de luz volumétricos que entran desde un borde, con halo y bruma.",
    defaults: {
      maxDevicePixelRatio: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      raysOrigin: "top-center", raysColor: "#ffffff",
      raysSpeed: 1, lightSpread: 0.5, rayLength: 3, intensity: 1, glow: 0.6, haze: 0.25, pulsating: false,
      followMouse: false, cursorShadow: false, clickPulse: false,
    },
    controls: [
      c("raysColor", "Color"),
      o("raysOrigin", "Origen", [
        ["top-left", "Arriba izq."], ["top-center", "Arriba"], ["top-right", "Arriba der."],
        ["left", "Izquierda"], ["right", "Derecha"], ["bottom-center", "Abajo"],
      ]),
      s("raysSpeed", "Velocidad", 0, 3, 0.05), s("lightSpread", "Apertura", 0.1, 2, 0.05),
      s("rayLength", "Longitud", 0.5, 5, 0.1), s("intensity", "Intensidad", 0, 2, 0.05),
      s("glow", "Brillo", 0, 2, 0.05), s("haze", "Bruma", 0, 1, 0.05),
      t("pulsating", "Latido"), t("followMouse", "Seguir al ratón"),
      t("cursorShadow", "Sombra del cursor"), t("clickPulse", "Pulso al hacer clic"),
    ],
  },
  {
    id: "radar",
    component: "Radar",
    name: "Radar",
    description: "Pantalla de radar con barrido, anillos, retícula y blancos.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      color: "#e4e4e7", mode: "sweep", speed: 1, ringCount: 6, spokeCount: 12, targets: 6, trail: 0.35, glow: 1,
      mouseInteraction: true,
    },
    controls: [
      c("color", "Color"), o("mode", "Modo", [["sweep", "Barrido"], ["pulse", "Pulso"]]),
      s("speed", "Velocidad", 0, 3, 0.05), s("ringCount", "Anillos", 2, 12, 1), s("spokeCount", "Radios", 4, 24, 1),
      s("targets", "Blancos", 0, 20, 1), s("trail", "Estela", 0, 1, 0.05), s("glow", "Brillo", 0, 2, 0.05),
      t("mouseInteraction", "Reaccionar al ratón"),
    ],
  },
  {
    id: "magicrings",
    component: "MagicRings",
    name: "Anillos Mágicos",
    description: "Anillos concéntricos que laten y se expanden con brillo.",
    defaults: {
      maxDevicePixelRatio: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      color: "#ffffff", colorTwo: "#71717a", motion: "pulse", ringCount: 6, speed: 1, lineThickness: 2, glow: 1,
      followMouse: false, clickBurst: false,
    },
    controls: [
      c("color", "Color 1"), c("colorTwo", "Color 2"),
      o("motion", "Movimiento", [["pulse", "Latido"], ["ripple", "Onda"], ["breathe", "Respiración"]]),
      s("ringCount", "Anillos", 2, 12, 1), s("speed", "Velocidad", 0, 3, 0.05),
      s("lineThickness", "Grosor", 1, 6, 0.5), s("glow", "Brillo", 0, 2, 0.05),
      t("followMouse", "Seguir al ratón"), t("clickBurst", "Estallido al hacer clic"),
    ],
  },
  {
    id: "gridscan",
    component: "GridScan",
    name: "Escaneo de Rejilla",
    description: "Sala de rejilla 3D barrida por un haz de escaneo.",
    defaults: {
      dpr: 1, // render at 1x: HiDPI screens would shade 4x the pixels for little visible gain
      linesColor: "#3f3f46", scanColor: "#ffffff", lineStyle: "solid", scanDirection: "forward",
      cells: 8, scanDuration: 2.4, depth: 3, glow: 0.6,
      interactive: false, clickEffect: "none", enableWebcam: false,
    },
    controls: [
      c("linesColor", "Rejilla"), c("scanColor", "Haz"),
      o("lineStyle", "Línea", [["solid", "Continua"], ["dashed", "Discontinua"], ["dotted", "Punteada"]]),
      o("scanDirection", "Barrido", [["forward", "Adelante"], ["backward", "Atrás"], ["pingpong", "Ida y vuelta"]]),
      s("cells", "Celdas", 4, 16, 1), s("scanDuration", "Duración del barrido", 0.5, 6, 0.1),
      s("depth", "Profundidad", 1, 6, 0.1), s("glow", "Brillo", 0, 2, 0.05),
      t("interactive", "Reaccionar al ratón"),
      // opt-in only: asks for the camera and loads face-api.js from jsDelivr
      t("enableWebcam", "Seguir mi cara con la cámara"),
    ],
  },
];

export const EXTRA_BY_ID = Object.fromEntries(EXTRA_BACKGROUNDS.map((b) => [b.id, b]));
