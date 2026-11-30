import React, { lazy, Suspense } from "react";
import { useStore } from "../../store/useStore";
import GradientBackground from "./GradientBackground";

// WebGL backgrounds load on demand: only the active one is downloaded.
const Galaxy = lazy(() => import("./Galaxy"));
const Silk = lazy(() => import("./Silk"));
const Ballpit = lazy(() => import("./Ballpit"));
const FloatingLines = lazy(() => import("./FloatingLines"));
const LightPillars = lazy(() => import("./LightPillars"));
const PixelSnow = lazy(() => import("./PixelSnow"));
const Hyperspeed = lazy(() => import("./Hyperspeed"));
const GlassCoins = lazy(() => import("./GlassCoins"));
const AsciiBackground = lazy(() => import("./AsciiBackground"));
const FaultyTerminal = lazy(() => import("./FaultyTerminal"));
const LetterGlitch = lazy(() => import("./LetterGlitch"));
const Scanner = lazy(() => import("./Scanner"));
import { EXTRA_BACKGROUNDS } from "./defaults/extra";

// The React Bits backgrounds in defaults/extra.js: one lazy chunk each
const EXTRA_MODULES = import.meta.glob("./reactbits/*.jsx");
const EXTRA_COMPONENTS = Object.fromEntries(
  EXTRA_BACKGROUNDS.map((b) => [b.id, lazy(EXTRA_MODULES[`./reactbits/${b.component}.jsx`])]),
);
import { AnimatePresence, motion } from "framer-motion";
import { DEFAULT_FLOATING_LINES_CONFIG } from "./defaults/floatingLines";
import { DEFAULT_LIGHT_PILLARS_CONFIG } from "./defaults/lightPillars";
import { DEFAULT_BALLPIT_CONFIG } from "./defaults/ballpit";
import { DEFAULT_SILK_CONFIG } from "./defaults/silk";
import { DEFAULT_GALAXY_CONFIG } from "./defaults/galaxy";
import { DEFAULT_GRADIENT_CONFIG } from "./defaults/gradient";
import { DEFAULT_PIXEL_SNOW_CONFIG } from "./defaults/pixelSnow";
import { DEFAULT_HYPERSPEED_CONFIG } from "./defaults/hyperspeed";
import { DEFAULT_FAULTY_TERMINAL_CONFIG } from "./defaults/faultyTerminal";
import { DEFAULT_LETTER_GLITCH_CONFIG } from "./defaults/letterGlitch";
import { DEFAULT_SCANNER_CONFIG } from "./defaults/scanner";

// Each *Config prop is null until the user touches the customizer; until then the
// background's defaults (src/components/Backgrounds/defaults/) apply.
const BackgroundController = ({
  floatingLinesConfig,
  lightPillarsConfig,
  ballpitConfig,
  silkConfig,
  galaxyConfig,
  gradientConfig,
  pixelSnowConfig,
  hyperspeedConfig,
  glassCoinsConfig,
  asciiConfig,
  faultyTerminalConfig,
  letterGlitchConfig,
  scannerConfig,
  extraConfigs = {},
}) => {
  const { activeBackground } = useStore();

  const flConfig = floatingLinesConfig || DEFAULT_FLOATING_LINES_CONFIG;
  const lpConfig = lightPillarsConfig || DEFAULT_LIGHT_PILLARS_CONFIG;
  const bpConfig = ballpitConfig || DEFAULT_BALLPIT_CONFIG;
  const sConfig = silkConfig || DEFAULT_SILK_CONFIG;
  const gConfig = galaxyConfig || DEFAULT_GALAXY_CONFIG;
  const gradConfig = gradientConfig || DEFAULT_GRADIENT_CONFIG;
  const psConfig = pixelSnowConfig || DEFAULT_PIXEL_SNOW_CONFIG;
  const hsConfig = hyperspeedConfig || DEFAULT_HYPERSPEED_CONFIG;

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
      <Suspense fallback={null}>
        <AnimatePresence mode="wait">
          {/* --- GRADIENT --- */}
          {activeBackground === "gradient" && (
            <motion.div
              key="gradient"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0 }}
            >
              <GradientBackground
                color1={gradConfig.color1}
                color2={gradConfig.color2}
                speed={gradConfig.speed}
              />
            </motion.div>
          )}

          {/* --- GALAXY --- */}
          {activeBackground === "galaxy" && (
            <motion.div
              key="galaxy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              style={{ position: "absolute", inset: 0, background: "#050010" }}
            >
              <Galaxy
                density={gConfig.density}
                glowIntensity={gConfig.glowIntensity}
                saturation={gConfig.saturation}
                hueShift={gConfig.hueShift}
                twinkleIntensity={gConfig.twinkleIntensity}
                rotationSpeed={gConfig.rotationSpeed}
                starSpeed={gConfig.starSpeed}
                speed={gConfig.speed}
                rainbow={gConfig.rainbow}
                warp={gConfig.warp}
              />
            </motion.div>
          )}

          {/* --- SILK --- */}
          {activeBackground === "silk" && (
            <motion.div
              key="silk"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0 }}
            >
              <Silk
                speed={sConfig.speed}
                scale={sConfig.scale}
                color={sConfig.color}
                noiseIntensity={sConfig.noiseIntensity}
                rotation={sConfig.rotation}
              />
            </motion.div>
          )}

          {/* --- BALLPIT --- */}
          {activeBackground === "ballpit" && (
            <motion.div
              key="ballpit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#111111" }}
            >
              <Ballpit
                count={bpConfig.count}
                gravity={bpConfig.gravity}
                friction={bpConfig.friction}
                wallBounce={bpConfig.wallBounce}
                followCursor={bpConfig.followCursor}
                colors={bpConfig.colors}
                enableExplosion={bpConfig.enableExplosion}
                rainbow={bpConfig.rainbow}
              />
            </motion.div>
          )}

          {/* --- FLOATING LINES --- */}
          {activeBackground === "floatinglines" && (
            <motion.div
              key="floatinglines"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <FloatingLines
                linesGradient={flConfig.colors}
                lineCount={flConfig.count}
                lineDistance={flConfig.distance}
                animationSpeed={0.5}
                bendRadius={flConfig.bendRadius}
                bendStrength={flConfig.bendStrength}
                enabledWaves={flConfig.enabledWaves}
                interactive={flConfig.interactive ?? false}
                parallax={flConfig.parallax ?? false}
                amplitude={flConfig.amplitude ?? 1.0}
                rainbow={flConfig.rainbow}
              />
            </motion.div>
          )}
          {/* --- LIGHT PILLARS --- */}
          {activeBackground === "lightpillars" && (
            <motion.div
              key="lightpillars"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <LightPillars
                topColor={lpConfig.topColor}
                bottomColor={lpConfig.bottomColor}
                intensity={lpConfig.intensity}
                rotationSpeed={lpConfig.rotationSpeed}
                glowAmount={lpConfig.glowAmount ?? 0.002}
                pillarWidth={lpConfig.pillarWidth}
                pillarHeight={lpConfig.pillarHeight}
                noiseIntensity={lpConfig.noiseIntensity}
                pillarRotation={lpConfig.pillarRotation}
                interactive={lpConfig.interactive ?? true}
                quality={lpConfig.quality ?? "high"}
              />
            </motion.div>
          )}

          {/* --- PIXEL SNOW --- */}
          {activeBackground === "pixelsnow" && (
            <motion.div
              key="pixelsnow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <PixelSnow
                color={psConfig.color}
                flakeSize={psConfig.flakeSize}
                minFlakeSize={psConfig.minFlakeSize}
                pixelResolution={psConfig.pixelResolution}
                speed={psConfig.speed}
                density={psConfig.density}
                direction={psConfig.direction}
                brightness={psConfig.brightness}
                variant={psConfig.variant}
                rainbow={psConfig.rainbow}
                storm={psConfig.storm}
              />
            </motion.div>
          )}

          {/* --- GLASS COINS --- */}
          {activeBackground === "glasscoins" && (
            <motion.div
              key="glasscoins"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#0a0a0a" }}
            >
              <GlassCoins {...glassCoinsConfig} />
            </motion.div>
          )}

          {/* --- ASCII ART --- */}
          {activeBackground === "ascii" && (
            <motion.div
              key="ascii"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <AsciiBackground {...asciiConfig} />
            </motion.div>
          )}

          {/* --- FAULTYTERMINAL --- */}
          {activeBackground === "faultyterminal" && (
            <motion.div
              key="faultyterminal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <FaultyTerminal {...DEFAULT_FAULTY_TERMINAL_CONFIG} {...faultyTerminalConfig} />
            </motion.div>
          )}

          {/* --- LETTERGLITCH --- */}
          {activeBackground === "letterglitch" && (
            <motion.div
              key="letterglitch"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <LetterGlitch {...DEFAULT_LETTER_GLITCH_CONFIG} {...letterGlitchConfig} />
            </motion.div>
          )}

          {/* --- REACT BITS BACKGROUNDS (defaults/extra.js) --- */}
          {EXTRA_BACKGROUNDS.filter((b) => b.id === activeBackground).map((b) => {
            const Component = EXTRA_COMPONENTS[b.id];
            const props = { ...b.defaults, ...extraConfigs[b.id] };
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                style={{ position: "absolute", inset: 0, background: "#000" }}
              >
                <Component {...props} />
              </motion.div>
            );
          })}

          {/* --- SCANNER --- */}
          {activeBackground === "scanner" && (
            <motion.div
              key="scanner"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <Scanner {...DEFAULT_SCANNER_CONFIG} {...scannerConfig} />
            </motion.div>
          )}

          {/* --- HYPERSPEED --- */}
          {activeBackground === "hyperspeed" && (
            <motion.div
              key="hyperspeed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ position: "absolute", inset: 0, background: "#000" }}
            >
              <Hyperspeed effectOptions={hsConfig} />
            </motion.div>
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
};

export default BackgroundController;
