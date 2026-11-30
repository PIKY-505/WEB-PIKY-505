import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiCheck, FiLayers } from "react-icons/fi";
import { useStore } from "../../store/useStore";
import { EXTRA_BACKGROUNDS } from "../Backgrounds/defaults/extra";
import "../../styles/Portfolio.scss";

// Animated previews (<id>.webp), recorded with scripts/capture-previews.py
const PREVIEWS = import.meta.glob("../../assets/img/bkg/*.webp", { eager: true, import: "default" });
const previewOf = (id) => PREVIEWS[`../../assets/img/bkg/${id}.webp`];

const BACKGROUNDS = [
  {
    id: "floatinglines",
    name: "Líneas Flotantes",
    description: "Ondas de energía vectoriales interactivas en WebGL.",
  },
  {
    id: "lightpillars",
    name: "Pilares de Luz",
    description: "Haces de luz etéreos y niebla volumétrica 3D.",
  },
  {
    id: "galaxy",
    name: "Galaxia Espacial",
    description: "Cúmulo estelar 3D dinámico con polvo cósmico.",
  },
  {
    id: "hyperspeed",
    name: "Hipervelocidad",
    description: "Túnel de aceleración lumínica y distorsión de campo.",
  },
  {
    id: "glasscoins",
    name: "Monedas de Cristal",
    description: "Discos de vidrio refractivo que giran y fluyen en bucle.",
  },
  {
    id: "faultyterminal",
    name: "Terminal Averiada",
    description: "Monitor CRT con glifos que parpadean, estela bajo el cursor y glitch al hacer clic.",
  },
  {
    id: "letterglitch",
    name: "Glitch de Letras",
    description: "Campo de caracteres que se revuelven y hacen glitch con el ratón.",
  },
  {
    id: "scanner",
    name: "Escáner",
    description: "Líneas de interferencia barridas por un haz de escaneo con acabado CRT.",
  },
  {
    id: "ascii",
    name: "Arte ASCII",
    description: "Sólidos 3D en caracteres: globo, teseracto, donut y cubo.",
  },
  {
    id: "silk",
    name: "Seda Fluida",
    description: "Malla generativa con deformación orgánica suave.",
  },
  {
    id: "pixelsnow",
    name: "Nieve Píxel",
    description: "Partículas en caída retro con estética pixel-art.",
  },
  {
    id: "ballpit",
    name: "Físicas 3D",
    description: "Simulación de colisiones elásticas y esferas.",
  },
  {
    id: "gradient",
    name: "Gradiente Minimalista",
    description: "Degradado ambiental oscuro, sobrio y elegante.",
  },
  ...EXTRA_BACKGROUNDS.map(({ id, name, description }) => ({ id, name, description })),
];

export default function BackgroundSelector() {
  const { activeModal, closeModal, activeBackground, setBackground } = useStore();

  return (
    <AnimatePresence>
      {activeModal === "themes" && (
        <motion.div
          className="portfolio-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
        >
          <motion.div
            className="portfolio-modal themes-modal"
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                <FiLayers style={{ marginRight: "10px", verticalAlign: "middle" }} />
                Temas Visuales
              </h2>
              <button className="close-btn" onClick={closeModal} aria-label="Cerrar modal">
                <FiX size={24} />
              </button>
            </div>

            <div className="modal-content">
              <p className="modal-intro">
                Selecciona el entorno gráfico y shader 3D activo para el fondo del portfolio:
              </p>
              <div className="themes-grid">
                {BACKGROUNDS.map((bg) => {
                  const isSelected = activeBackground === bg.id;
                  return (
                    <div
                      key={bg.id}
                      className={`theme-card ${isSelected ? "selected" : ""}`}
                      onClick={() => setBackground(bg.id)}
                    >
                      <div className="theme-preview">
                        {previewOf(bg.id) && (
                          <img
                            src={previewOf(bg.id)}
                            alt=""
                            className="theme-preview-img"
                            loading="lazy"
                          />
                        )}
                        {isSelected && (
                          <div className="active-badge">
                            <FiCheck /> Activo
                          </div>
                        )}
                      </div>
                      <div className="theme-info">
                        <h3>{bg.name}</h3>
                        <p>{bg.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

