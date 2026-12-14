import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import docSizes from "../../assets/docs/sizes.json";
import piSizes from "../../assets/docs/pi/sizes.json";

const sizes = { ...docSizes, ...piSizes };
// CV/certificates: few pages, bundled from src/assets/docs
const urls = import.meta.glob("../../assets/docs/*.webp", { eager: true, import: "default" });
// Intermodular pages (~700) live in public/docs/pi: plain static files, fetched only when shown.
// Globbing them eagerly made the dev server load every page as a module on startup.
export const pageUrl = (name) =>
  name.startsWith("pi/") ? `${import.meta.env.BASE_URL}docs/${name}.webp` : urls[`../../assets/docs/${name}.webp`];

// Pages of one intermodular project document (from scripts/build-pi-docs.py), e.g. piPages("geos")
export const piPages = (stem) => Object.keys(piSizes).filter((k) => k.slice(3, -4) === stem); // "pi/<stem>-001"

// Long documents (up to ~180 pages): a page only sets its background when it nears the viewport
function Page({ name, label, root }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { root: root.current, rootMargin: "1500px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [root]);

  return (
    <div
      ref={ref}
      className="doc-viewer-page"
      role="img"
      aria-label={label}
      style={{
        backgroundImage: visible ? `url(${pageUrl(name)})` : undefined,
        aspectRatio: `${sizes[name][0]} / ${sizes[name][1]}`,
      }}
    />
  );
}

// doc = { title, pages: ["cv-1", ...] } (names of files in src/assets/docs).
// View-only preview of CV/certificate pages (watermarked WebP from scripts/build-docs.sh).
// Pages are CSS backgrounds, not <img>, so there is no "Save image" / drag-out.
// shortcut: a static site can only deter copying, never prevent it (devtools/screenshots still work).
export default function DocViewer({ doc, onClose }) {
  const overlayRef = useRef(null);
  useEffect(() => {
    if (!doc) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doc, onClose]);

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          ref={overlayRef}
          className="doc-viewer-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            e.stopPropagation(); // don't also close the parent modal
            onClose();
          }}
          onContextMenu={(e) => e.preventDefault()}
          role="dialog"
          aria-modal="true"
          aria-label={doc.title}
        >
          <div className="doc-viewer-bar" onClick={(e) => e.stopPropagation()}>
            <span>{doc.title}</span>
            <button className="close-btn" onClick={onClose} aria-label="Cerrar vista">
              <FiX size={22} />
            </button>
          </div>
          <div className="doc-viewer-pages" onClick={(e) => e.stopPropagation()}>
            {doc.pages.map((name, i) => (
              <Page key={name} name={name} label={`${doc.title}, página ${i + 1}`} root={overlayRef} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
