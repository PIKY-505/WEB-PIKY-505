import React from "react";
import { useStore } from "../../store/useStore";
import { FiX, FiCheck, FiRotateCcw } from "react-icons/fi";
import "../../styles/BackgroundCustomizer.scss";
import {
  DEFAULT_GLASS_COINS_CONFIG,
  GLASS_COINS_PATTERNS,
} from "../Backgrounds/defaults/glassCoins";
import {
  ASCII_BG_PIECES,
  ASCII_COLOR_MODES,
  DEFAULT_ASCII_CONFIG,
} from "../Backgrounds/defaults/ascii";
import { DEFAULT_FAULTY_TERMINAL_CONFIG } from "../Backgrounds/defaults/faultyTerminal";
import { DEFAULT_LETTER_GLITCH_CONFIG } from "../Backgrounds/defaults/letterGlitch";
import { DEFAULT_SCANNER_CONFIG } from "../Backgrounds/defaults/scanner";
import { EXTRA_BY_ID } from "../Backgrounds/defaults/extra";
import { DEFAULT_FLOATING_LINES_CONFIG } from "../Backgrounds/defaults/floatingLines";
import { DEFAULT_LIGHT_PILLARS_CONFIG } from "../Backgrounds/defaults/lightPillars";
import { DEFAULT_BALLPIT_CONFIG } from "../Backgrounds/defaults/ballpit";
import { DEFAULT_SILK_CONFIG } from "../Backgrounds/defaults/silk";
import { DEFAULT_GALAXY_CONFIG } from "../Backgrounds/defaults/galaxy";
import { DEFAULT_GRADIENT_CONFIG } from "../Backgrounds/defaults/gradient";
import { DEFAULT_PIXEL_SNOW_CONFIG } from "../Backgrounds/defaults/pixelSnow";
import { HYPERSPEED_PRESETS, DEFAULT_HYPERSPEED_CONFIG } from "../Backgrounds/defaults/hyperspeed";

// Shared bits for the React Bits terminal backgrounds' panels
const FT_SLIDERS = [
  { key: "brightness", label: "Brillo", min: 0.1, max: 2, step: 0.05 },
  { key: "timeScale", label: "Velocidad", min: 0, max: 2, step: 0.05 },
  { key: "digitSize", label: "Tamaño de glifo", min: 0.5, max: 4, step: 0.1 },
  { key: "curvature", label: "Curvatura CRT", min: 0, max: 0.6, step: 0.01 },
  { key: "scanlineIntensity", label: "Scanlines", min: 0, max: 1, step: 0.05 },
  { key: "glitchAmount", label: "Glitch", min: 0, max: 3, step: 0.05 },
  { key: "flickerAmount", label: "Parpadeo", min: 0, max: 3, step: 0.05 },
  { key: "glow", label: "Resplandor", min: 0, max: 3, step: 0.05 },
  { key: "chromaticAberration", label: "Aberración cromática", min: 0, max: 3, step: 0.05 },
];
const SC_SLIDERS = [
  { key: "speed", label: "Velocidad", min: 0, max: 2, step: 0.05 },
  { key: "sweepSpeed", label: "Velocidad del barrido", min: 0, max: 1, step: 0.05 },
  { key: "bandDensity", label: "Densidad de líneas", min: 2, max: 30, step: 1 },
  { key: "glow", label: "Resplandor", min: 0, max: 2, step: 0.05 },
  { key: "brightness", label: "Brillo", min: 0.2, max: 2, step: 0.05 },
];
const LG_SLIDERS = [
  { key: "fontSize", label: "Tamaño de letra", min: 8, max: 32, step: 1 },
  { key: "density", label: "Densidad", min: 0, max: 1, step: 0.05 },
  { key: "baseOpacity", label: "Opacidad base", min: 0, max: 1, step: 0.01 },
  { key: "glitchAmount", label: "Glitch", min: 0, max: 1, step: 0.05 },
  { key: "speed", label: "Velocidad", min: 0, max: 3, step: 0.05 },
  { key: "flow", label: "Flujo", min: 0, max: 1, step: 0.05 },
];

function SliderList({ sliders, config, onChange }) {
  return sliders.map(({ key, label, min, max, step }) => (
    <React.Fragment key={key}>
      <label>
        {label} <span>{config[key]}</span>
      </label>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={config[key]}
        onChange={(e) => onChange(key, parseFloat(e.target.value))}
      />
    </React.Fragment>
  ));
}

// Generic panel for the backgrounds described in defaults/extra.js
function ExtraControls({ controls, config, onChange }) {
  return controls.map((ctrl) => {
    const { type, key, label } = ctrl;
    if (type === "slider") {
      return (
        <div key={key} className="section">
          <SliderList sliders={[ctrl]} config={config} onChange={onChange} />
        </div>
      );
    }
    if (type === "toggle") {
      return (
        <div key={key} className="section">
          <OptionRow options={[[true, label]]} value={config[key]} onChange={() => onChange(key, !config[key])} />
        </div>
      );
    }
    if (type === "option") {
      return (
        <div key={key} className="section">
          <label>{label}</label>
          <div className="toggles-row" style={{ flexWrap: "wrap" }}>
            {ctrl.options.map(([v, l]) => (
              <button
                key={v}
                style={{ flex: "1 1 calc(33.333% - 7px)" }}
                className={`toggle-btn ${config[key] === v ? "active" : ""}`}
                aria-pressed={config[key] === v}
                onClick={() => onChange(key, v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
      );
    }
    // color (one value) or colors (array prop, one picker per entry)
    const values = type === "colors" ? config[key] : [config[key]];
    const names = type === "colors" ? ctrl.labels : [label];
    return (
      <div key={key} className="section">
        <label>{label}</label>
        <div className="color-pickers">
          {values.map((value, i) => (
            <div key={i} className="color-input-wrapper">
              <input
                type="color"
                aria-label={`${label} ${names[i] ?? i + 1}`}
                value={value}
                onChange={(e) =>
                  onChange(key, type === "colors" ? values.map((v, j) => (j === i ? e.target.value : v)) : e.target.value)
                }
              />
              <span className="hex-code">{value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  });
}

function OptionRow({ options, value, onChange }) {
  return (
    <div className="toggles-row">
      {options.map(([v, label]) => (
        <button
          key={v}
          className={`toggle-btn ${value === v ? "active" : ""}`}
          aria-pressed={value === v}
          onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const PRESETS = [
  { name: "Neon", colors: ["#f700ff", "#bd71ff", "#29b1ff"] },
  { name: "Fire", colors: ["#ff0000", "#ff7f00", "#ffff00"] },
  { name: "Matrix", colors: ["#00ff00", "#003300", "#ccffcc"] },
  { name: "Ice", colors: ["#00ffff", "#ffffff", "#0088ff"] },
  { name: "CMY", colors: ["#ff00ff", "#ffff00", "#00ffff"] },
];

// --- DEFAULTS ---

const QUALITY_OPTIONS = [
  { label: "Baja", value: "low" },
  { label: "Media", value: "medium" },
  { label: "Alta", value: "high" },
];

// Each *Config is null until first edited (then the defaults in
// src/components/Backgrounds/defaults/ apply); the setters live in App.
const BackgroundCustomizer = ({
  onClose,
  floatingLinesConfig,
  setFloatingLinesConfig,
  lightPillarsConfig,
  setLightPillarsConfig,
  ballpitConfig,
  setBallpitConfig,
  silkConfig,
  setSilkConfig,
  galaxyConfig,
  setGalaxyConfig,
  gradientConfig,
  setGradientConfig,
  pixelSnowConfig,
  setPixelSnowConfig,
  hyperspeedConfig,
  setHyperspeedConfig,
  glassCoinsConfig,
  setGlassCoinsConfig,
  asciiConfig,
  setAsciiConfig,
  faultyTerminalConfig,
  setFaultyTerminalConfig,
  letterGlitchConfig,
  setLetterGlitchConfig,
  scannerConfig,
  setScannerConfig,
  extraConfigs = {},
  setExtraConfig,
}) => {
  const { activeBackground } = useStore();

  // --- CONFIGURACIÓN FLOATING LINES ---
  const flConfig = floatingLinesConfig || DEFAULT_FLOATING_LINES_CONFIG;

  const updateFlConfig = (key, value) => {
    if (setFloatingLinesConfig) {
      setFloatingLinesConfig({ ...flConfig, [key]: value });
    }
  };

  const toggleFlWave = (wave) => {
    const current = flConfig.enabledWaves;
    const next = current.includes(wave)
      ? current.filter((w) => w !== wave)
      : [...current, wave];
    updateFlConfig("enabledWaves", next);
  };

  const updateFlColor = (index, newColor) => {
    const newColors = [...flConfig.colors];
    newColors[index] = newColor;
    updateFlConfig("colors", newColors);
  };

  // --- CONFIGURACIÓN LIGHT PILLARS ---
  const lpConfig = lightPillarsConfig || DEFAULT_LIGHT_PILLARS_CONFIG;

  const updateLpConfig = (key, value) => {
    if (setLightPillarsConfig) {
      setLightPillarsConfig({ ...lpConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN BALLPIT ---
  const bpConfig = ballpitConfig || DEFAULT_BALLPIT_CONFIG;

  const updateBpConfig = (key, value) => {
    if (setBallpitConfig) {
      setBallpitConfig({ ...bpConfig, [key]: value });
    }
  };

  const updateBpColor = (index, newColor) => {
    const newColors = [...bpConfig.colors];
    newColors[index] = newColor;
    updateBpConfig("colors", newColors);
  };

  // --- CONFIGURACIÓN SILK ---
  const sConfig = silkConfig || DEFAULT_SILK_CONFIG;

  const updateSilkConfig = (key, value) => {
    if (setSilkConfig) {
      setSilkConfig({ ...sConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN GALAXY ---
  const gConfig = galaxyConfig || DEFAULT_GALAXY_CONFIG;

  const updateGalaxyConfig = (key, value) => {
    if (setGalaxyConfig) {
      setGalaxyConfig({ ...gConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN GRADIENT ---
  const gradConfig = gradientConfig || DEFAULT_GRADIENT_CONFIG;

  const updateGradientConfig = (key, value) => {
    if (setGradientConfig) {
      setGradientConfig({ ...gradConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN PIXEL SNOW ---
  const psConfig = pixelSnowConfig || DEFAULT_PIXEL_SNOW_CONFIG;

  const updatePixelSnowConfig = (key, value) => {
    if (setPixelSnowConfig) {
      setPixelSnowConfig({ ...psConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN HYPERSPEED ---
  const hsConfig = hyperspeedConfig || DEFAULT_HYPERSPEED_CONFIG;

  const updateHyperspeedPreset = (presetKey) => {
    if (setHyperspeedConfig && HYPERSPEED_PRESETS[presetKey]) {
      setHyperspeedConfig(HYPERSPEED_PRESETS[presetKey]);
    }
  };

  // --- HELPERS HYPERSPEED ---
  const updateHyperspeedConfig = (key, value) => {
    if (setHyperspeedConfig) {
      setHyperspeedConfig({ ...hsConfig, [key]: value });
    }
  };

  const updateHyperspeedColor = (key, value) => {
    if (setHyperspeedConfig) {
      setHyperspeedConfig({
        ...hsConfig,
        colors: { ...hsConfig.colors, [key]: value },
      });
    }
  };

  const ensureHex = (color) => {
    if (typeof color === "number") {
      return "#" + color.toString(16).padStart(6, "0");
    }
    return color || "#000000";
  };

  // --- CONFIGURACIÓN GLASS COINS ---
  const gcConfig = glassCoinsConfig || DEFAULT_GLASS_COINS_CONFIG;

  const updateGlassCoinsConfig = (key, value) => {
    if (setGlassCoinsConfig) {
      setGlassCoinsConfig({ ...gcConfig, [key]: value });
    }
  };

  const GC_SLIDERS = [
    { key: "count", label: "Cantidad", min: 3, max: 30, step: 1 },
    { key: "size", label: "Tamaño", min: 0.15, max: 0.8, step: 0.01 },
    { key: "thickness", label: "Grosor", min: 0.1, max: 0.7, step: 0.01 },
    { key: "speed", label: "Velocidad", min: 0, max: 3, step: 0.05 },
    { key: "spin", label: "Giro extra", min: -3, max: 3, step: 0.1 },
    { key: "ior", label: "Reflejo (IOR)", min: 1, max: 2.33, step: 0.01 },
    { key: "frost", label: "Esmerilado", min: 0, max: 1, step: 0.01 },
    { key: "glow", label: "Brillo", min: 0, max: 3, step: 0.05 },
  ];

  // --- CONFIGURACIÓN ASCII ---
  const asConfig = asciiConfig || DEFAULT_ASCII_CONFIG;

  const updateAsciiConfig = (key, value) => {
    if (setAsciiConfig) {
      setAsciiConfig({ ...asConfig, [key]: value });
    }
  };

  // --- CONFIGURACIÓN FAULTY TERMINAL / LETTER GLITCH ---
  const ftConfig = faultyTerminalConfig || DEFAULT_FAULTY_TERMINAL_CONFIG;
  const updateFtConfig = (key, value) =>
    setFaultyTerminalConfig?.({ ...ftConfig, [key]: value });
  const lgConfig = letterGlitchConfig || DEFAULT_LETTER_GLITCH_CONFIG;
  const updateLgConfig = (key, value) =>
    setLetterGlitchConfig?.({ ...lgConfig, [key]: value });
  const scConfig = scannerConfig || DEFAULT_SCANNER_CONFIG;
  const updateScConfig = (key, value) => setScannerConfig?.({ ...scConfig, [key]: value });
  const extra = EXTRA_BY_ID[activeBackground];
  const extraConfig = extra && { ...extra.defaults, ...extraConfigs[extra.id] };
  const updateExtraConfig = (key, value) => setExtraConfig?.(extra.id, { ...extraConfig, [key]: value });

  // --- RESET HANDLER ---
  const handleReset = () => {
    if (activeBackground === "floatinglines" && setFloatingLinesConfig) {
      setFloatingLinesConfig(DEFAULT_FLOATING_LINES_CONFIG);
    } else if (activeBackground === "lightpillars" && setLightPillarsConfig) {
      setLightPillarsConfig(DEFAULT_LIGHT_PILLARS_CONFIG);
    } else if (activeBackground === "ballpit" && setBallpitConfig) {
      setBallpitConfig(DEFAULT_BALLPIT_CONFIG);
    } else if (activeBackground === "silk" && setSilkConfig) {
      setSilkConfig(DEFAULT_SILK_CONFIG);
    } else if (activeBackground === "galaxy" && setGalaxyConfig) {
      setGalaxyConfig(DEFAULT_GALAXY_CONFIG);
    } else if (activeBackground === "gradient" && setGradientConfig) {
      setGradientConfig(DEFAULT_GRADIENT_CONFIG);
    } else if (activeBackground === "pixelsnow" && setPixelSnowConfig) {
      setPixelSnowConfig(DEFAULT_PIXEL_SNOW_CONFIG);
    } else if (activeBackground === "hyperspeed" && setHyperspeedConfig) {
      setHyperspeedConfig(DEFAULT_HYPERSPEED_CONFIG);
    } else if (activeBackground === "glasscoins" && setGlassCoinsConfig) {
      setGlassCoinsConfig(DEFAULT_GLASS_COINS_CONFIG);
    } else if (activeBackground === "ascii" && setAsciiConfig) {
      setAsciiConfig(DEFAULT_ASCII_CONFIG);
    } else if (activeBackground === "faultyterminal" && setFaultyTerminalConfig) {
      setFaultyTerminalConfig(DEFAULT_FAULTY_TERMINAL_CONFIG);
    } else if (activeBackground === "letterglitch" && setLetterGlitchConfig) {
      setLetterGlitchConfig(DEFAULT_LETTER_GLITCH_CONFIG);
    } else if (activeBackground === "scanner" && setScannerConfig) {
      setScannerConfig(DEFAULT_SCANNER_CONFIG);
    } else if (extra && setExtraConfig) {
      setExtraConfig(extra.id, extra.defaults);
    }
  };

  return (
    <div className="bg-customizer-panel" style={{ pointerEvents: "auto" }}>
      <style>{`
        @media (max-width: 768px) {
          .bg-customizer-panel {
            width: 100% !important;
            max-width: 100% !important;
            height: 60vh !important;
            top: auto !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            padding-bottom: env(safe-area-inset-bottom);
            border-radius: 20px 20px 0 0 !important;
            border-left: none !important;
            border-top: 1px solid rgba(255,255,255,0.2) !important;
            box-shadow: 0 -10px 30px rgba(0,0,0,0.5) !important;
            animation: slideUp 0.3s ease-out forwards;
          }
          @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        }
      `}</style>
      <div className="bg-customizer-header">
        <h3>Personalizar Fondo</h3>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={handleReset}
            className="reset-btn"
            title="Restaurar valores por defecto">
            <FiRotateCcw />
          </button>
          <button onClick={onClose} className="close-btn">
            <FiX />
          </button>
        </div>
      </div>

      <div className="bg-customizer-content">
        {/* --- FLOATING LINES UI --- */}
        {activeBackground === "floatinglines" && (
          <>
            <div className="section">
              <label>Presets de Color</label>
              <div className="presets-grid">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    className="preset-btn"
                    onClick={() => updateFlConfig("colors", preset.colors)}
                    style={{
                      background: `linear-gradient(to right, ${preset.colors[0]}, ${preset.colors[1]}, ${preset.colors[2]})`,
                    }}
                    title={preset.name}>
                    {JSON.stringify(flConfig.colors) ===
                      JSON.stringify(preset.colors) && <FiCheck />}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Colores Personalizados</label>
              <div className="color-pickers">
                {flConfig.colors.map((color, idx) => (
                  <div key={idx} className="color-input-wrapper">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => updateFlColor(idx, e.target.value)}
                    />
                    <span className="hex-code">{color}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <label>
                Cantidad de Líneas <span>{flConfig.count}</span>
              </label>
              <input
                type="range"
                min="1"
                max="20"
                value={flConfig.count}
                onChange={(e) =>
                  updateFlConfig("count", parseInt(e.target.value))
                }
              />

              <label>
                Distancia entre Líneas <span>{flConfig.distance}</span>
              </label>
              <input
                type="range"
                min="1"
                max="20"
                value={flConfig.distance}
                onChange={(e) =>
                  updateFlConfig("distance", parseInt(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>
                Amplitud de Onda <span>{flConfig.amplitude}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={flConfig.amplitude || 1.0}
                onChange={(e) =>
                  updateFlConfig("amplitude", parseFloat(e.target.value))
                }
              />

              <label>
                Radio de Curvatura <span>{flConfig.bendRadius}</span>
              </label>
              <input
                type="range"
                min="5"
                max="10"
                step="0.1"
                value={flConfig.bendRadius}
                onChange={(e) =>
                  updateFlConfig("bendRadius", parseFloat(e.target.value))
                }
              />

              <label>
                Fuerza de Curvatura <span>{flConfig.bendStrength}</span>
              </label>
              <input
                type="range"
                min="-7"
                max="7"
                step="0.1"
                value={flConfig.bendStrength}
                onChange={(e) =>
                  updateFlConfig("bendStrength", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>Capas Activas</label>
              <div className="toggles-row">
                {["top", "middle", "bottom"].map((wave) => (
                  <button
                    key={wave}
                    className={`toggle-btn ${
                      flConfig.enabledWaves.includes(wave) ? "active" : ""
                    }`}
                    onClick={() => toggleFlWave(wave)}>
                    {wave.charAt(0).toUpperCase() + wave.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Interacción</label>
              <button
                className={`toggle-btn ${flConfig.interactive !== false ? "active" : ""}`}
                onClick={() =>
                  updateFlConfig(
                    "interactive",
                    !(flConfig.interactive !== false),
                  )
                }
                style={{ width: "100%", textAlign: "center" }}>
                {flConfig.interactive !== false
                  ? "Activada (Ratón)"
                  : "Desactivada"}
              </button>
            </div>

            <div className="section">
              <label>Efectos</label>
              <button
                className={`toggle-btn ${flConfig.rainbow ? "active" : ""}`}
                onClick={() => updateFlConfig("rainbow", !flConfig.rainbow)}
                style={{ width: "100%", textAlign: "center" }}>
                🌈 Modo Arcoíris
              </button>
            </div>
          </>
        )}

        {/* --- LIGHT PILLARS UI --- */}
        {activeBackground === "lightpillars" && (
          <>
            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                <div className="color-input-wrapper">
                  <label style={{ fontSize: "0.8rem", marginBottom: 5 }}>
                    Superior
                  </label>
                  <input
                    type="color"
                    value={lpConfig.topColor}
                    onChange={(e) => updateLpConfig("topColor", e.target.value)}
                  />
                </div>
                <div className="color-input-wrapper">
                  <label style={{ fontSize: "0.8rem", marginBottom: 5 }}>
                    Inferior
                  </label>
                  <input
                    type="color"
                    value={lpConfig.bottomColor}
                    onChange={(e) =>
                      updateLpConfig("bottomColor", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="section">
              <label>
                Intensidad <span>{lpConfig.intensity}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={lpConfig.intensity}
                onChange={(e) =>
                  updateLpConfig("intensity", parseFloat(e.target.value))
                }
              />

              <label>
                Velocidad <span>{lpConfig.rotationSpeed}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={lpConfig.rotationSpeed}
                onChange={(e) =>
                  updateLpConfig("rotationSpeed", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>
                Ancho del Pilar <span>{lpConfig.pillarWidth}</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={lpConfig.pillarWidth}
                onChange={(e) =>
                  updateLpConfig("pillarWidth", parseFloat(e.target.value))
                }
              />

              <label>
                Rotación <span>{lpConfig.pillarRotation}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={lpConfig.pillarRotation}
                onChange={(e) =>
                  updateLpConfig("pillarRotation", parseInt(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>
                Altura del Pilar <span>{lpConfig.pillarHeight}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="2"
                step="0.1"
                value={lpConfig.pillarHeight}
                onChange={(e) =>
                  updateLpConfig("pillarHeight", parseFloat(e.target.value))
                }
              />

              <label>
                Intensidad Ruido <span>{lpConfig.noiseIntensity}</span>
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={lpConfig.noiseIntensity}
                onChange={(e) =>
                  updateLpConfig("noiseIntensity", parseFloat(e.target.value))
                }
              />

              <label>
                Resplandor <span>{lpConfig.glowAmount}</span>
              </label>
              <input
                type="range"
                min="0.0001"
                max="0.02"
                step="0.0001"
                value={lpConfig.glowAmount}
                onChange={(e) =>
                  updateLpConfig("glowAmount", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <div className="toggles-row">
                {QUALITY_OPTIONS.map((q) => (
                  <button
                    key={q.value}
                    className={`toggle-btn ${lpConfig.quality === q.value ? "active" : ""}`}
                    onClick={() => updateLpConfig("quality", q.value)}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Interacción</label>
              <button
                className={`toggle-btn ${lpConfig.interactive !== false ? "active" : ""}`}
                onClick={() =>
                  updateLpConfig(
                    "interactive",
                    !(lpConfig.interactive !== false),
                  )
                }
                style={{ width: "100%", textAlign: "center" }}>
                {lpConfig.interactive !== false
                  ? "Activada (Ratón)"
                  : "Desactivada"}
              </button>
            </div>
          </>
        )}

        {/* --- BALLPIT UI --- */}
        {activeBackground === "ballpit" && (
          <>
            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                {bpConfig.colors.map((color, idx) => (
                  <div key={idx} className="color-input-wrapper">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => updateBpColor(idx, e.target.value)}
                    />
                    <span className="hex-code">{color}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              <label>
                Cantidad <span>{bpConfig.count}</span>
              </label>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={bpConfig.count}
                onChange={(e) =>
                  updateBpConfig("count", parseInt(e.target.value))
                }
              />

              <label>
                Gravedad <span>{bpConfig.gravity}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={bpConfig.gravity}
                onChange={(e) =>
                  updateBpConfig("gravity", parseFloat(e.target.value))
                }
              />

              <label>
                Fricción <span>{bpConfig.friction}</span>
              </label>
              <input
                type="range"
                min="0.8"
                max="1"
                step="0.001"
                value={bpConfig.friction}
                onChange={(e) =>
                  updateBpConfig("friction", parseFloat(e.target.value))
                }
              />

              <label>
                Rebote Pared <span>{bpConfig.wallBounce}</span>
              </label>
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                value={bpConfig.wallBounce}
                onChange={(e) =>
                  updateBpConfig("wallBounce", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>Interacción</label>
              <button
                className={`toggle-btn ${bpConfig.followCursor ? "active" : ""}`}
                onClick={() =>
                  updateBpConfig("followCursor", !bpConfig.followCursor)
                }
                style={{ width: "100%", textAlign: "center" }}>
                {bpConfig.followCursor ? "Seguir Cursor" : "Cursor Libre"}
              </button>
            </div>

            <div className="section">
              <label>Eventos Divertidos</label>
              <div className="toggles-row">
                <button
                  className={`toggle-btn ${bpConfig.enableExplosion ? "active" : ""}`}
                  onClick={() =>
                    updateBpConfig("enableExplosion", !bpConfig.enableExplosion)
                  }
                  title="Haz clic para explotar las bolas">
                  💥 Explosión al Clic
                </button>
                <button
                  className={`toggle-btn ${bpConfig.rainbow ? "active" : ""}`}
                  onClick={() => updateBpConfig("rainbow", !bpConfig.rainbow)}
                  title="Ciclo de colores automático">
                  🌈 Modo Arcoíris
                </button>
              </div>
            </div>
          </>
        )}

        {/* --- SILK UI --- */}
        {activeBackground === "silk" && (
          <>
            <div className="section">
              <label>Color</label>
              <div className="color-pickers">
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={sConfig.color}
                    onChange={(e) => updateSilkConfig("color", e.target.value)}
                  />
                  <span className="hex-code">{sConfig.color}</span>
                </div>
              </div>
            </div>

            <div className="section">
              <label>
                Velocidad <span>{sConfig.speed}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={sConfig.speed}
                onChange={(e) =>
                  updateSilkConfig("speed", parseFloat(e.target.value))
                }
              />

              <label>
                Escala <span>{sConfig.scale}</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={sConfig.scale}
                onChange={(e) =>
                  updateSilkConfig("scale", parseFloat(e.target.value))
                }
              />

              <label>
                Ruido <span>{sConfig.noiseIntensity}</span>
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={sConfig.noiseIntensity}
                onChange={(e) =>
                  updateSilkConfig("noiseIntensity", parseFloat(e.target.value))
                }
              />

              <label>
                Rotación <span>{sConfig.rotation}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                step="15"
                value={sConfig.rotation}
                onChange={(e) =>
                  updateSilkConfig("rotation", parseInt(e.target.value))
                }
              />
            </div>
          </>
        )}

        {/* --- GALAXY UI --- */}
        {activeBackground === "galaxy" && (
          <>
            <div className="section">
              <label>
                Densidad <span>{gConfig.density}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="2"
                step="0.1"
                value={gConfig.density}
                onChange={(e) =>
                  updateGalaxyConfig("density", parseFloat(e.target.value))
                }
              />

              <label>
                Intensidad Brillo <span>{gConfig.glowIntensity}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={gConfig.glowIntensity}
                onChange={(e) =>
                  updateGalaxyConfig(
                    "glowIntensity",
                    parseFloat(e.target.value),
                  )
                }
              />

              <label>
                Saturación <span>{gConfig.saturation}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={gConfig.saturation}
                onChange={(e) =>
                  updateGalaxyConfig("saturation", parseFloat(e.target.value))
                }
              />

              <label>
                Cambio de Tono (Hue) <span>{gConfig.hueShift}</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={gConfig.hueShift}
                onChange={(e) =>
                  updateGalaxyConfig("hueShift", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>
                Velocidad Rotación <span>{gConfig.rotationSpeed}</span>
              </label>
              <input
                type="range"
                min="-0.5"
                max="0.5"
                step="0.01"
                value={gConfig.rotationSpeed}
                onChange={(e) =>
                  updateGalaxyConfig(
                    "rotationSpeed",
                    parseFloat(e.target.value),
                  )
                }
              />

              <label>
                Velocidad Estrellas <span>{gConfig.starSpeed}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={gConfig.starSpeed}
                onChange={(e) =>
                  updateGalaxyConfig("starSpeed", parseFloat(e.target.value))
                }
              />

              <label>
                Velocidad Animación <span>{gConfig.speed}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={gConfig.speed}
                onChange={(e) =>
                  updateGalaxyConfig("speed", parseFloat(e.target.value))
                }
              />
            </div>

            <div className="section">
              <label>Efectos</label>
              <button
                className={`toggle-btn ${gConfig.rainbow ? "active" : ""}`}
                onClick={() => updateGalaxyConfig("rainbow", !gConfig.rainbow)}
                style={{ width: "100%", textAlign: "center" }}>
                🌈 Modo Arcoíris
              </button>
              <button
                className={`toggle-btn ${gConfig.warp ? "active" : ""}`}
                onClick={() => updateGalaxyConfig("warp", !gConfig.warp)}
                style={{
                  width: "100%",
                  textAlign: "center",
                  marginTop: "10px",
                }}>
                🚀 Velocidad Warp
              </button>
            </div>
          </>
        )}

        {/* --- GRADIENT UI --- */}
        {activeBackground === "gradient" && (
          <>
            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                <div className="color-input-wrapper">
                  <label style={{ fontSize: "0.8rem", marginBottom: 5 }}>
                    Superior
                  </label>
                  <input
                    type="color"
                    value={gradConfig.color1}
                    onChange={(e) =>
                      updateGradientConfig("color1", e.target.value)
                    }
                  />
                </div>
                <div className="color-input-wrapper">
                  <label style={{ fontSize: "0.8rem", marginBottom: 5 }}>
                    Inferior
                  </label>
                  <input
                    type="color"
                    value={gradConfig.color2}
                    onChange={(e) =>
                      updateGradientConfig("color2", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="section">
              <label>
                Velocidad (segundos) <span>{gradConfig.speed}s</span>
              </label>
              <input
                type="range"
                min="1"
                max="60"
                step="1"
                value={gradConfig.speed}
                onChange={(e) =>
                  updateGradientConfig("speed", parseInt(e.target.value))
                }
              />
            </div>
          </>
        )}

        {/* --- PIXEL SNOW UI --- */}
        {activeBackground === "pixelsnow" && (
          <>
            <div className="section">
              <label>Color</label>
              <div className="color-pickers">
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={psConfig.color}
                    onChange={(e) =>
                      updatePixelSnowConfig("color", e.target.value)
                    }
                  />
                  <span className="hex-code">{psConfig.color}</span>
                </div>
              </div>
            </div>

            <div className="section">
              <label>Variante</label>
              <div className="toggles-row">
                {["snowflake", "square", "round"].map((v) => (
                  <button
                    key={v}
                    className={`toggle-btn ${psConfig.variant === v ? "active" : ""}`}
                    onClick={() => updatePixelSnowConfig("variant", v)}>
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>
                Velocidad <span>{psConfig.speed}</span>
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={psConfig.speed}
                onChange={(e) =>
                  updatePixelSnowConfig("speed", parseFloat(e.target.value))
                }
              />

              <label>
                Densidad <span>{psConfig.density}</span>
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={psConfig.density}
                onChange={(e) =>
                  updatePixelSnowConfig("density", parseFloat(e.target.value))
                }
              />

              <label>
                Dirección <span>{psConfig.direction}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={psConfig.direction}
                onChange={(e) =>
                  updatePixelSnowConfig("direction", parseInt(e.target.value))
                }
              />

              <label>
                Tamaño Copo <span>{psConfig.flakeSize}</span>
              </label>
              <input
                type="range"
                min="0.005"
                max="0.05"
                step="0.001"
                value={psConfig.flakeSize}
                onChange={(e) =>
                  updatePixelSnowConfig("flakeSize", parseFloat(e.target.value))
                }
              />

              <label>
                Brillo <span>{psConfig.brightness}</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={psConfig.brightness}
                onChange={(e) =>
                  updatePixelSnowConfig(
                    "brightness",
                    parseFloat(e.target.value),
                  )
                }
              />
            </div>

            <div className="section">
              <label>Efectos</label>
              <button
                className={`toggle-btn ${psConfig.rainbow ? "active" : ""}`}
                onClick={() =>
                  updatePixelSnowConfig("rainbow", !psConfig.rainbow)
                }
                style={{ width: "100%", textAlign: "center" }}>
                🌈 Modo Arcoíris
              </button>
              <button
                className={`toggle-btn ${psConfig.storm ? "active" : ""}`}
                onClick={() => updatePixelSnowConfig("storm", !psConfig.storm)}
                style={{
                  width: "100%",
                  textAlign: "center",
                  marginTop: "10px",
                }}>
                🌪️ Modo Tormenta
              </button>
            </div>
          </>
        )}

        {/* --- CONTENIDO PARA HYPERSPEED --- */}
        {activeBackground === "hyperspeed" && (
          <>
            <div className="section">
              <label>Estilo Visual</label>
              <div className="toggles-row" style={{ flexWrap: "wrap" }}>
                {Object.keys(HYPERSPEED_PRESETS).map((preset) => (
                  <button
                    key={preset}
                    className={`toggle-btn ${JSON.stringify(hsConfig.colors) === JSON.stringify(HYPERSPEED_PRESETS[preset].colors) ? "active" : ""}`}
                    onClick={() => updateHyperspeedPreset(preset)}>
                    {preset.charAt(0).toUpperCase() + preset.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Geometría</label>
              <label>
                Ancho Carretera <span>{hsConfig.roadWidth}</span>
              </label>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={hsConfig.roadWidth}
                onChange={(e) =>
                  updateHyperspeedConfig(
                    "roadWidth",
                    parseFloat(e.target.value),
                  )
                }
              />

              <label>
                Ancho Isla <span>{hsConfig.islandWidth}</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={hsConfig.islandWidth}
                onChange={(e) =>
                  updateHyperspeedConfig(
                    "islandWidth",
                    parseFloat(e.target.value),
                  )
                }
              />

              <label>
                Carriles <span>{hsConfig.lanesPerRoad}</span>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={hsConfig.lanesPerRoad}
                onChange={(e) =>
                  updateHyperspeedConfig(
                    "lanesPerRoad",
                    parseInt(e.target.value),
                  )
                }
              />
            </div>

            <div className="section">
              <label>Distorsión</label>
              <select
                value={hsConfig.distortion}
                onChange={(e) =>
                  updateHyperspeedConfig("distortion", e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "8px",
                  background: "rgba(255, 255, 255, 0.1)",
                  color: "white",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  marginTop: "5px",
                  cursor: "pointer",
                }}>
                <option style={{ color: "black" }} value="turbulentDistortion">
                  Turbulent
                </option>
                <option style={{ color: "black" }} value="deepDistortion">
                  Deep
                </option>
                <option style={{ color: "black" }} value="mountainDistortion">
                  Mountain
                </option>
                <option style={{ color: "black" }} value="xyDistortion">
                  XY
                </option>
                <option style={{ color: "black" }} value="LongRaceDistortion">
                  Long Race
                </option>
              </select>
            </div>
          </>
        )}

        {/* --- GLASS COINS UI --- */}
        {activeBackground === "glasscoins" && (
          <>
            <div className="section">
              <label>Patrón</label>
              <div
                className="toggles-row"
                style={{ flexWrap: "wrap", justifyContent: "center" }}>
                {GLASS_COINS_PATTERNS.map((pt) => (
                  <button
                    key={pt.value}
                    style={{ flex: "0 1 calc(33.333% - 7px)" }}
                    className={`toggle-btn ${gcConfig.pattern === pt.value ? "active" : ""}`}
                    onClick={() => updateGlassCoinsConfig("pattern", pt.value)}>
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                {[
                  ["glassColor", "Cristal"],
                  ["lightColor", "Luz"],
                ].map(([key, name]) => (
                  <div key={key} className="color-input-wrapper">
                    <input
                      type="color"
                      aria-label={`Color ${name}`}
                      value={gcConfig[key]}
                      onChange={(e) => updateGlassCoinsConfig(key, e.target.value)}
                    />
                    <span className="hex-code">
                      {name} {gcConfig[key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="section">
              {GC_SLIDERS.map(({ key, label, min, max, step }) => (
                <React.Fragment key={key}>
                  <label>
                    {label} <span>{gcConfig[key]}</span>
                  </label>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={gcConfig[key]}
                    onChange={(e) =>
                      updateGlassCoinsConfig(key, parseFloat(e.target.value))
                    }
                  />
                </React.Fragment>
              ))}
            </div>

            <div className="section">
              <div className="toggles-row">
                <button
                  className={`toggle-btn ${gcConfig.interactive ? "active" : ""}`}
                  onClick={() =>
                    updateGlassCoinsConfig("interactive", !gcConfig.interactive)
                  }>
                  Girar al pasar / clic
                </button>
              </div>
            </div>
          </>
        )}

        {/* --- ASCII UI --- */}
        {activeBackground === "ascii" && (
          <>
            <div className="section">
              <label>Animación</label>
              <div className="toggles-row" style={{ flexWrap: "wrap" }}>
                {ASCII_BG_PIECES.map((p) => (
                  <button
                    key={p.value}
                    style={{ flex: "1 1 calc(50% - 5px)" }}
                    className={`toggle-btn ${asConfig.piece === p.value ? "active" : ""}`}
                    aria-pressed={asConfig.piece === p.value}
                    onClick={() => updateAsciiConfig("piece", p.value)}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>Color</label>
              <div className="toggles-row">
                {ASCII_COLOR_MODES.map((m) => (
                  <button
                    key={m.value}
                    className={`toggle-btn ${asConfig.colorMode === m.value ? "active" : ""}`}
                    onClick={() => updateAsciiConfig("colorMode", m.value)}>
                    {m.label}
                  </button>
                ))}
              </div>
              {asConfig.colorMode === "tint" && (
                <div className="color-pickers">
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      aria-label="Color del tinte"
                      value={asConfig.tint}
                      onChange={(e) => updateAsciiConfig("tint", e.target.value)}
                    />
                    <span className="hex-code">{asConfig.tint}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="section">
              <label>Ajuste</label>
              <div className="toggles-row">
                {[
                  ["cover", "Cubrir"],
                  ["contain", "Contener"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    className={`toggle-btn ${asConfig.fit === value ? "active" : ""}`}
                    onClick={() => updateAsciiConfig("fit", value)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="section">
              <label>
                Velocidad <span>{asConfig.speed}</span>
              </label>
              <input
                type="range"
                min="0"
                max="3"
                step="0.05"
                value={asConfig.speed}
                onChange={(e) => updateAsciiConfig("speed", parseFloat(e.target.value))}
              />
              <label>
                Intensidad <span>{asConfig.opacity}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={asConfig.opacity}
                onChange={(e) => updateAsciiConfig("opacity", parseFloat(e.target.value))}
              />
            </div>
          </>
        )}

        {/* --- FAULTY TERMINAL UI --- */}
        {activeBackground === "faultyterminal" && (
          <>
            <div className="section">
              <label>Glifos</label>
              <OptionRow
                options={[
                  ["characters", "Letras"],
                  ["blocks", "Bloques"],
                  ["dots", "Puntos"],
                ]}
                value={ftConfig.glyphs}
                onChange={(v) => updateFtConfig("glyphs", v)}
              />
            </div>
            <div className="section">
              <label>Color</label>
              <div className="color-pickers">
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    aria-label="Color del terminal"
                    value={ftConfig.tint}
                    onChange={(e) => updateFtConfig("tint", e.target.value)}
                  />
                  <span className="hex-code">{ftConfig.tint}</span>
                </div>
              </div>
            </div>
            <div className="section">
              <SliderList sliders={FT_SLIDERS} config={ftConfig} onChange={updateFtConfig} />
            </div>
            <div className="section">
              <label>Al hacer clic</label>
              <OptionRow
                options={[
                  ["glitch", "Glitch"],
                  ["degauss", "Degauss"],
                  ["none", "Nada"],
                ]}
                value={ftConfig.clickEffect}
                onChange={(v) => updateFtConfig("clickEffect", v)}
              />
              <OptionRow
                options={[[true, "Reaccionar al ratón"]]}
                value={ftConfig.mouseReact}
                onChange={() => updateFtConfig("mouseReact", !ftConfig.mouseReact)}
              />
            </div>
          </>
        )}

        {/* --- REACT BITS BACKGROUNDS (defaults/extra.js) --- */}
        {extra && <ExtraControls controls={extra.controls} config={extraConfig} onChange={updateExtraConfig} />}

        {/* --- SCANNER UI --- */}
        {activeBackground === "scanner" && (
          <>
            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                {[
                  ["color1", "Líneas"],
                  ["color2", "Degradado"],
                  ["color3", "Haz"],
                ].map(([key, name]) => (
                  <div key={key} className="color-input-wrapper">
                    <input
                      type="color"
                      aria-label={`Color ${name}`}
                      value={scConfig[key]}
                      onChange={(e) => updateScConfig(key, e.target.value)}
                    />
                    <span className="hex-code">{name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="section">
              <SliderList sliders={SC_SLIDERS} config={scConfig} onChange={updateScConfig} />
            </div>
            <div className="section">
              <label>Dirección del barrido</label>
              <OptionRow
                options={[
                  ["vertical", "Vertical"],
                  ["horizontal", "Horizontal"],
                  ["diagonal", "Diagonal"],
                ]}
                value={scConfig.scanDirection}
                onChange={(v) => updateScConfig("scanDirection", v)}
              />
              <OptionRow
                options={[[true, "Reaccionar al ratón"]]}
                value={scConfig.mouseInteraction}
                onChange={() => updateScConfig("mouseInteraction", !scConfig.mouseInteraction)}
              />
            </div>
          </>
        )}

        {/* --- LETTER GLITCH UI --- */}
        {activeBackground === "letterglitch" && (
          <>
            <div className="section">
              <label>Colores</label>
              <div className="color-pickers">
                {[
                  ["baseColor", "Base"],
                  [0, "Glitch 1"],
                  [1, "Glitch 2"],
                ].map(([k, name]) => {
                  const value = typeof k === "number" ? lgConfig.glitchColors[k] : lgConfig[k];
                  const set = (v) =>
                    typeof k === "number"
                      ? updateLgConfig(
                          "glitchColors",
                          lgConfig.glitchColors.map((c, i) => (i === k ? v : c)),
                        )
                      : updateLgConfig(k, v);
                  return (
                    <div key={name} className="color-input-wrapper">
                      <input
                        type="color"
                        aria-label={`Color ${name}`}
                        value={value}
                        onChange={(e) => set(e.target.value)}
                      />
                      <span className="hex-code">{name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="section">
              <SliderList sliders={LG_SLIDERS} config={lgConfig} onChange={updateLgConfig} />
            </div>
            <div className="section">
              <label>Al hacer clic</label>
              <OptionRow
                options={[
                  ["tear", "Rasgar"],
                  ["burst", "Estallido"],
                  ["none", "Nada"],
                ]}
                value={lgConfig.clickEffect}
                onChange={(v) => updateLgConfig("clickEffect", v)}
              />
              <OptionRow
                options={[[true, "Reaccionar al ratón"]]}
                value={lgConfig.interactive}
                onChange={() => updateLgConfig("interactive", !lgConfig.interactive)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BackgroundCustomizer;
