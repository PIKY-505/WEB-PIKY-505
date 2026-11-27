import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiGithub } from "react-icons/fi";
import { marked } from "marked";
import DOMPurify from "dompurify";

// README snapshots in src/content/readmes (private ones are sanitised copies).
const READMES = import.meta.glob("../../content/readmes/*.md", { query: "?raw", import: "default" });

// GitHub-only syntax marked doesn't know: alerts ("> [!IMPORTANT]") become a bold label.
const ALERT_LABELS = { NOTE: "Nota", TIP: "Consejo", IMPORTANT: "Importante", WARNING: "Aviso", CAUTION: "Precaución" };
const prepare = (md) =>
  md.replace(/^>\s*\[!(\w+)\]\s*$/gm, (_, k) => `> **${ALERT_LABELS[k.toUpperCase()] || k}:**`);

const renderer = new marked.Renderer();
const baseCode = renderer.code.bind(renderer);
renderer.code = (token) =>
  token.lang === "mermaid"
    ? `<pre class="mermaid">${token.text.replace(/</g, "&lt;")}</pre>`
    : baseCode(token);

const isRelative = (url) => url && !/^([a-z]+:|\/\/|#|data:)/i.test(url);

// Point relative links/images at GitHub for public repos; for private ones, relative
// images are dropped and links to repo files are unwrapped to plain text.
function fixUrls(root, project) {
  const repo = project.github && project.github.replace("https://github.com/", "");
  root.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src");
    if (!isRelative(src)) return;
    if (repo) img.src = `https://raw.githubusercontent.com/${repo}/HEAD/${src.replace(/^\.\//, "")}`;
    else img.remove();
  });
  root.querySelectorAll("a").forEach((a) => {
    const href = a.getAttribute("href");
    if (isRelative(href)) {
      if (repo) a.href = `https://github.com/${repo}/blob/HEAD/${href.replace(/^\.\//, "")}`;
      else return a.replaceWith(...a.childNodes);
    }
    if (!href?.startsWith("#")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  });
}

export default function ReadmeViewer({ project, onClose }) {
  const bodyRef = useRef(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let alive = true;
    const load = READMES[`../../content/readmes/${project.readme}.md`];
    if (!load) return setState("error");
    load()
      .then(async (md) => {
        if (!alive || !bodyRef.current) return;
        const html = marked.parse(prepare(md), { renderer, gfm: true });
        bodyRef.current.innerHTML = DOMPurify.sanitize(html, { ADD_ATTR: ["align", "target"] });
        fixUrls(bodyRef.current, project);
        setState("ready");
        const diagrams = bodyRef.current.querySelectorAll("pre.mermaid");
        if (diagrams.length) {
          const mermaid = (await import("mermaid")).default; // big: only when a README has diagrams
          mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });
          if (alive) await mermaid.run({ nodes: diagrams });
        }
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, [project]);

  return (
    <motion.div
      className="readme-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        e.stopPropagation(); // don't also close the projects modal
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`README de ${project.title}`}>
      <div className="readme-window" onClick={(e) => e.stopPropagation()}>
        <div className="readme-header">
          <span className="readme-title">{project.title} / README.md</span>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="readme-gh">
              <FiGithub /> GitHub
            </a>
          )}
          <button className="close-btn" onClick={onClose} aria-label="Cerrar README">
            <FiX size={22} />
          </button>
        </div>
        <div className="readme-scroll">
          {state === "loading" && <p className="readme-status">Cargando README…</p>}
          {state === "error" && <p className="readme-status">No se pudo cargar el README.</p>}
          <article ref={bodyRef} className="readme-body" />
        </div>
      </div>
    </motion.div>
  );
}
