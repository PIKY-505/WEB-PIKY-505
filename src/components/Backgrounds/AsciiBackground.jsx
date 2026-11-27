import React, { useEffect, useState } from "react";
import AsciiPlayer from "../UI/AsciiPlayer";
import { DEFAULT_ASCII_CONFIG } from "./defaults/ascii";

// Each piece is its own small chunk, fetched when selected.
const PIECE_MODULES = import.meta.glob("../../lib/ascii/pieces/*.js");

export default function AsciiBackground(props) {
  const cfg = { ...DEFAULT_ASCII_CONFIG, ...props };
  const [piece, setPiece] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = PIECE_MODULES[`../../lib/ascii/pieces/${cfg.piece}.js`];
    load?.().then((mod) => alive && setPiece(mod));
    return () => {
      alive = false;
    };
  }, [cfg.piece]);

  return (
    <div className={`ascii-bg ascii-bg--${cfg.fit}`} style={{ opacity: cfg.opacity }}>
      {piece && (
        <AsciiPlayer
          piece={piece}
          colorMode={cfg.colorMode}
          tint={cfg.tint}
          speed={cfg.speed}
          className="ascii-bg__art"
        />
      )}
      <style>{`
        .ascii-bg {
          position: absolute;
          inset: 0;
          container-type: size;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #000;
        }
        .ascii-bg__art {
          margin: 0;
          font-family: "Courier New", Courier, monospace;
          line-height: 1.15;
          white-space: pre;
          color: #d8d8d8;
          text-shadow: 0 0 8px rgba(255, 255, 255, 0.25);
        }
        /* Courier New cells are 0.6em wide; 1.15 line-height keeps the ~2:1 cell pieces expect */
        .ascii-bg--cover .ascii-bg__art {
          font-size: max(calc(100cqw / var(--cols) / 0.6), calc(100cqh / var(--rows) / 1.15));
        }
        .ascii-bg--contain .ascii-bg__art {
          font-size: min(calc(96cqw / var(--cols) / 0.6), calc(90cqh / var(--rows) / 1.15));
        }
      `}</style>
    </div>
  );
}
