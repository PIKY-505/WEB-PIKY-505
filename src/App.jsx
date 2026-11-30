import React, { useState, useEffect, useCallback } from "react";
import { useStore } from "./store/useStore";
import BackgroundController from "./components/Backgrounds/BackgroundController";
import { AnimatePresence, motion } from "framer-motion";
import "./styles/main.scss";
import BackgroundCustomizer from "./components/UI/BackgroundCustomizer";
import Dock from "./components/UI/Dock";
import LoadingScreen from "./components/UI/LoadingScreen";
import TerminalText from "./components/UI/TerminalText";
import {
  FiBriefcase,
  FiAward,
  FiUser,
  FiLayers,
  FiSliders,
} from "react-icons/fi";

// Portfolio Modals
import Projects from "./components/Portfolio/Projects";
import Resume from "./components/Portfolio/Resume";
import Certificates from "./components/Portfolio/Certificates";
import BackgroundSelector from "./components/Portfolio/BackgroundSelector";
import { EXTRA_BY_ID } from "./components/Backgrounds/defaults/extra";

function App() {
  const {
    activeModal,
    openModal,
    closeModal,
    activeBackground,
  } = useStore();

  const [showBackgroundSettings, setShowBackgroundSettings] = useState(false);
  const [showHero, setShowHero] = useState(true);

  const [floatingLinesConfig, setFloatingLinesConfig] = useState(null);
  const [lightPillarsConfig, setLightPillarsConfig] = useState(null);
  const [ballpitConfig, setBallpitConfig] = useState(null);
  const [silkConfig, setSilkConfig] = useState(null);
  const [galaxyConfig, setGalaxyConfig] = useState(null);
  const [gradientConfig, setGradientConfig] = useState(null);
  const [pixelSnowConfig, setPixelSnowConfig] = useState(null);
  const [hyperspeedConfig, setHyperspeedConfig] = useState(null);
  const [glassCoinsConfig, setGlassCoinsConfig] = useState(null);
  const [asciiConfig, setAsciiConfig] = useState(null);
  const [faultyTerminalConfig, setFaultyTerminalConfig] = useState(null);
  const [letterGlitchConfig, setLetterGlitchConfig] = useState(null);
  const [scannerConfig, setScannerConfig] = useState(null);
  // settings of the React Bits backgrounds in defaults/extra.js, keyed by background id
  const [extraConfigs, setExtraConfigs] = useState({});
  const setExtraConfig = useCallback((id, config) => setExtraConfigs((all) => ({ ...all, [id]: config })), []);

  const toggleBackgroundSettings = () => {
    if (!showBackgroundSettings) {
      closeModal();
      setShowBackgroundSettings(true);
    } else {
      setShowBackgroundSettings(false);
    }
  };

  const dockItems = [
    {
      id: "projects",
      icon: <FiBriefcase size={16} />,
      label: "Proyectos",
      onClick: () => {
        openModal("projects");
        setShowBackgroundSettings(false);
      },
    },
    {
      id: "certificates",
      icon: <FiAward size={16} />,
      label: "Certificados",
      onClick: () => {
        openModal("certificates");
        setShowBackgroundSettings(false);
      },
    },
    {
      id: "resume",
      icon: <FiUser size={16} />,
      label: "CV",
      onClick: () => {
        openModal("resume");
        setShowBackgroundSettings(false);
      },
    },
    {
      id: "themes",
      icon: <FiLayers size={16} />,
      label: "Temas",
      onClick: () => {
        openModal("themes");
        setShowBackgroundSettings(false);
      },
    },
    {
      id: "customizer",
      icon: <FiSliders size={16} />,
      label: "Ajustes",
      onClick: toggleBackgroundSettings,
    },
  ];

  // --- LOADING LOGIC ---
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  // ~3 s on average (plus a short "DONE" hold); skippable.
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + Math.random() * 4 + 5));
    }, 200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const t = setTimeout(() => setIsLoading(false), 500); // let "DONE" show
    return () => clearTimeout(t);
  }, [progress]);

  const skipLoading = useCallback(() => setProgress(100), []);

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
      }}>
      
      <AnimatePresence mode="wait">
        {isLoading && <LoadingScreen key="loader" progress={progress} onSkip={skipLoading} />}
      </AnimatePresence>

      <AnimatePresence>
        {!isLoading && (
          <motion.div
            key="main-content"
            className="app-content"
            initial={{ opacity: 0, scale: 0.98, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              scale: 1.05,
              filter: "blur(8px)",
              transition: { duration: 0.8 },
            }}
            transition={{ duration: 0.8 }}
            style={{
              width: "100%",
              height: "100%",
              position: "relative",
              overflow: "hidden",
            }}>
            
            {/* 3D WEBGL BACKGROUND CONTROLLER */}
            <BackgroundController
              floatingLinesConfig={floatingLinesConfig}
              lightPillarsConfig={lightPillarsConfig}
              ballpitConfig={ballpitConfig}
              silkConfig={silkConfig}
              galaxyConfig={galaxyConfig}
              gradientConfig={gradientConfig}
              pixelSnowConfig={pixelSnowConfig}
              hyperspeedConfig={hyperspeedConfig}
              glassCoinsConfig={glassCoinsConfig}
              asciiConfig={asciiConfig}
              faultyTerminalConfig={faultyTerminalConfig}
              letterGlitchConfig={letterGlitchConfig}
              scannerConfig={scannerConfig}
              extraConfigs={extraConfigs}
            />

            {/* MAIN HERO WELCOME OVERLAY (Visible when no modal is open) */}
            <AnimatePresence>
              {showHero && !activeModal && !showBackgroundSettings && (
                <div className="portfolio-hero-container">
                  <motion.div
                    className="portfolio-hero-banner"
                    initial={{ opacity: 0, y: 25, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -25, scale: 0.95 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <span className="hero-badge">CYBERSECURITY & SYSTEMS // ASIR</span>
                    <h1 className="hero-title">
                      <TerminalText text="PIKY-505" />
                    </h1>
                    <p className="hero-subtitle">
                      Portfolio personal enfocado en ciberseguridad, administración de infraestructuras en red y desarrollo web interactivo.
                    </p>
                    <div className="hero-actions">
                      <button
                        onClick={() => openModal("projects")}
                        className="hero-btn primary"
                      >
                        <FiBriefcase /> Ver Proyectos
                      </button>
                      <button
                        onClick={() => openModal("certificates")}
                        className="hero-btn secondary"
                      >
                        <FiAward /> Certificados
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* PORTFOLIO SECTIONS */}
            <Projects />
            <Certificates />
            <Resume />
            <BackgroundSelector />

            {/* BACKGROUND CONTROLS CUSTOMIZER */}
            <AnimatePresence>
              {showBackgroundSettings &&
                ([
                  "floatinglines",
                  "lightpillars",
                  "ballpit",
                  "silk",
                  "galaxy",
                  "gradient",
                  "pixelsnow",
                  "hyperspeed",
                  "glasscoins",
                  "ascii",
                  "faultyterminal",
                  "letterglitch",
                  "scanner",
                ].includes(activeBackground) || EXTRA_BY_ID[activeBackground]) && (
                  <motion.div
                    // opacity only: a transform here would trap the panel's position:fixed
                    // inside this wrapper (on mobile it ended up off-screen)
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ position: "relative", zIndex: 200 }}>
                    <div>
                      <BackgroundCustomizer
                        onClose={toggleBackgroundSettings}
                        floatingLinesConfig={floatingLinesConfig}
                        setFloatingLinesConfig={setFloatingLinesConfig}
                        lightPillarsConfig={lightPillarsConfig}
                        setLightPillarsConfig={setLightPillarsConfig}
                        ballpitConfig={ballpitConfig}
                        setBallpitConfig={setBallpitConfig}
                        silkConfig={silkConfig}
                        setSilkConfig={setSilkConfig}
                        galaxyConfig={galaxyConfig}
                        setGalaxyConfig={setGalaxyConfig}
                        gradientConfig={gradientConfig}
                        setGradientConfig={setGradientConfig}
                        pixelSnowConfig={pixelSnowConfig}
                        setPixelSnowConfig={setPixelSnowConfig}
                        hyperspeedConfig={hyperspeedConfig}
                        setHyperspeedConfig={setHyperspeedConfig}
                        glassCoinsConfig={glassCoinsConfig}
                        setGlassCoinsConfig={setGlassCoinsConfig}
                        asciiConfig={asciiConfig}
                        setAsciiConfig={setAsciiConfig}
                        faultyTerminalConfig={faultyTerminalConfig}
                        setFaultyTerminalConfig={setFaultyTerminalConfig}
                        letterGlitchConfig={letterGlitchConfig}
                        setLetterGlitchConfig={setLetterGlitchConfig}
                        scannerConfig={scannerConfig}
                        setScannerConfig={setScannerConfig}
                        extraConfigs={extraConfigs}
                        setExtraConfig={setExtraConfig}
                      />
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>

            {/* BOTTOM NAVIGATION DOCK */}
            <Dock
              items={dockItems}
              activeId={activeModal || (showBackgroundSettings ? "customizer" : null)}
              heroVisible={showHero}
              onToggleHero={() => setShowHero((v) => !v)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
