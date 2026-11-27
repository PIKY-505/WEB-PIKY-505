import React, { useEffect, useRef } from "react";

// Plays an ascii-magic-art piece (src/lib/ascii, MIT) into a <pre> at the piece's own fps,
// writing innerHTML directly so React doesn't re-render every frame.

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
const esc = (s) => s.replace(/[&<>]/g, (c) => ESC[c]);

const hex2 = (v) => Math.round(v).toString(16).padStart(2, "0");

// colorMode: "grey" (luminance greys, fits the B/W site), "original" (piece palette),
// "tint" (luminance scaled onto one colour).
function tonePalette(pal = {}, colorMode, tint) {
  if (colorMode === "original") return pal;
  const t = parseInt((tint || "#ffffff").slice(1, 7), 16);
  const out = {};
  for (const [k, hex] of Object.entries(pal)) {
    const n = parseInt(hex.slice(1, 7), 16);
    const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
    const l = Math.max(70, lum) / 255; // floor keeps dim cells visible on black
    out[k] =
      colorMode === "tint"
        ? `#${hex2((t >> 16) * l)}${hex2(((t >> 8) & 255) * l)}${hex2((t & 255) * l)}`
        : `#${hex2(l * 255).repeat(3)}`;
  }
  return out;
}

// Frame (string or {text, color}) to HTML; each colour run becomes one span.
function frameHTML(frame, pal) {
  if (typeof frame === "string") return esc(frame);
  const T = frame.text.split("\n");
  const C = frame.color.split("\n");
  let out = "";
  for (let y = 0; y < T.length; y++) {
    const t = [...T[y]];
    const c = [...C[y]];
    let run = "";
    let key = c[0];
    const flush = () => {
      if (!run) return;
      const hex = pal[key];
      out += hex ? `<span style="color:${hex}">${esc(run)}</span>` : esc(run);
      run = "";
    };
    for (let x = 0; x < t.length; x++) {
      if (c[x] !== key) {
        flush();
        key = c[x];
      }
      run += t[x];
    }
    flush();
    if (y < T.length - 1) out += "\n";
  }
  return out;
}

export default function AsciiPlayer({ piece, colorMode = "grey", tint, speed = 1, className = "" }) {
  const preRef = useRef(null);
  const speedRef = useRef(speed); // read per frame, so the slider doesn't restart the piece
  speedRef.current = speed;
  const palRef = useRef({}); // swapped live, so colour changes don't restart the piece
  palRef.current = tonePalette(piece?.meta.palette, colorMode, tint);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre || !piece) return;
    const { meta } = piece;
    const render = piece.default();
    const draw = (t) => (pre.innerHTML = frameHTML(render(t), palRef.current));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(2); // one still frame, a little into the motion
      return;
    }
    let raf = 0;
    let t = 0;
    let last = performance.now();
    let lastDraw = -Infinity;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      t += (Math.min(now - last, 100) / 1000) * speedRef.current;
      last = now;
      if (document.hidden || now - lastDraw < 1000 / meta.fps) return;
      lastDraw = now;
      draw(t);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [piece]);

  return (
    <pre
      ref={preRef}
      className={className}
      style={{ "--cols": piece?.meta.cols ?? 80, "--rows": piece?.meta.rows ?? 30 }}
      aria-hidden="true"
    />
  );
}
