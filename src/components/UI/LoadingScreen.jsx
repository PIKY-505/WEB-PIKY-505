import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "../../styles/LoadingScreen.scss";
import AsciiPlayer from "./AsciiPlayer";
// Live ASCII pieces from ascii-magic-art (MIT, see src/lib/ascii/LICENSE)
import * as torus from "../../lib/ascii/pieces/spinning-torus.js";
import * as tesseract from "../../lib/ascii/pieces/tesseract.js";
import * as globe from "../../lib/ascii/pieces/wireframe-globe.js";
import * as holo from "../../lib/ascii/pieces/holo-grid-sphere.js";
import * as cube from "../../lib/ascii/pieces/rotating-cube.js";
import * as matrix from "../../lib/ascii/pieces/matrix-rain.js";

const PIECES = [torus, tesseract, globe, holo, cube, matrix];

// [tag, text]: tag "" = kernel line, otherwise a systemd-style status
const BOOT_LOG = [
  ["", "[    0.000000] Linux version 6.8.0-piky (gcc 13.2.0) #505 SMP PREEMPT_DYNAMIC"],
  ["", "[    0.004120] Command line: BOOT_IMAGE=/vmlinuz root=/dev/nvme0n1p2 ro quiet"],
  ["", "[    0.089400] Memory: 32768M available (16384K kernel code, 2048K rwdata)"],
  ["", "[    0.184320] PCI: Using configuration type 1 for base access"],
  ["", "[    0.312040] EXT4-fs (nvme0n1p2): mounted filesystem with ordered data mode"],
  ["OK", "Reached target Local File Systems."],
  ["OK", "Started Journal Service."],
  ["OK", "Loaded nftables firewall ruleset (policy: drop)."],
  ["OK", "Started OpenSSH Daemon (key-only auth)."],
  ["OK", "Reached target Network."],
  ["OK", "Mounted /srv/portfolio."],
  ["OK", "Loaded module: projects."],
  ["OK", "Loaded module: certificates."],
  ["OK", "Loaded module: resume."],
  ["OK", "Started WebGL renderer (three.js)."],
  ["OK", "Reached target Graphical Interface."],
];

const VISIBLE_LINES = 7;
const BAR_CELLS = 30;
const SPINNER = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";

const LoadingScreen = ({ progress, onSkip }) => {
  const [pieceIndex, setPieceIndex] = useState(() => Math.floor(Math.random() * PIECES.length));
  const [spin, setSpin] = useState(0);
  const piece = PIECES[pieceIndex];

  // Log lines follow the progress bar, so both finish together at a steady pace.
  const shown = Math.min(BOOT_LOG.length, Math.ceil((progress / 100) * BOOT_LOG.length));
  const start = Math.max(0, shown - VISIBLE_LINES);
  const done = progress >= 100;

  useEffect(() => {
    const id = setInterval(() => setSpin((s) => s + 1), 90);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Enter" || e.key === "Escape" || e.key === " ") onSkip?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  const filled = Math.round((progress / 100) * BAR_CELLS);
  const bar = "█".repeat(filled) + "░".repeat(BAR_CELLS - filled);

  return (
    <motion.div
      className="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(6px)" }}
      transition={{ duration: 0.5 }}>
      <div className="terminal-window" role="status" aria-live="polite" aria-label={`Cargando portfolio, ${Math.round(progress)}%`}>
        <div className="terminal-titlebar">
          <span className="titlebar-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="titlebar-title">raven@piky-505: ~/boot</span>
          <button
            className="titlebar-btn"
            onClick={() => setPieceIndex((prev) => (prev + 1) % PIECES.length)}
            title="Cambiar animación">
            CYCLE [»]
          </button>
        </div>

        <div className="ascii-stage">
          <AsciiPlayer piece={piece} className="ascii-art" />
          <span className="ascii-caption">
            [ ENGINE // {piece.meta.name.toUpperCase()} · {piece.meta.cols}×{piece.meta.rows} @ {piece.meta.fps}FPS ]
          </span>
        </div>

        <div className="boot-log" aria-hidden="true">
          {BOOT_LOG.slice(start, shown).map(([tag, text], i) => (
            <div key={start + i} className="log-line">
              {tag ? (
                <>
                  <span className="log-tag">[{"  "}OK{"  "}]</span> {text}
                </>
              ) : (
                <span className="log-kernel">{text}</span>
              )}
            </div>
          ))}
          <div className="log-line log-prompt">
            {done ? (
              <>
                <span className="log-tag">[ DONE ]</span> Portfolio listo. Bienvenido.
              </>
            ) : (
              <>
                <span className="log-spin">{SPINNER[spin % SPINNER.length]}</span> Inicializando módulos…
              </>
            )}
            <span className="cursor" />
          </div>
        </div>

        <div className="boot-progress">
          <span className="boot-bar" aria-hidden="true">[{bar}]</span>
          <span className="boot-percent">{progress.toFixed(0).padStart(3, " ")}%</span>
        </div>

        <button className="skip-hint" onClick={onSkip}>
          ENTER / ESC para saltar
        </button>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
