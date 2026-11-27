import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import sizes from "../../assets/docs/sizes.json";

const urls = import.meta.glob("../../assets/docs/*.webp", { eager: true, import: "default" });
export const pageUrl = (name) => urls[`../../assets/docs/${name}.webp`];

// doc = { title, pages: ["cv-1", ...] } (names of files in src/assets/docs).
// View-only preview of CV/certificate pages (watermarked WebP from scripts/build-docs.sh).
// Pages are CSS backgrounds, not <img>, so there is no "Save image" / drag-out.
// shortcut: a static site can only deter copying, never prevent it (devtools/screenshots still work).
export default function DocViewer({ doc, onClose }) {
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
              <div
                key={name}
                className="doc-viewer-page"
                role="img"
                aria-label={`${doc.title}, página ${i + 1}`}
                style={{
                  backgroundImage: `url(${pageUrl(name)})`,
                  aspectRatio: `${sizes[name][0]} / ${sizes[name][1]}`,
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
