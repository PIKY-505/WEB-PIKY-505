import React, { useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiGithub, FiExternalLink, FiFolder, FiCode, FiLock, FiFileText, FiGitBranch } from "react-icons/fi";
import { useStore } from "../../store/useStore";
import SpotlightCard from "../UI/reactbits/SpotlightCard";
import "../../styles/Portfolio.scss";

// marked + DOMPurify (+ mermaid on demand) only load when a README is opened
const ReadmeViewer = lazy(() => import("./ReadmeViewer"));

// private: no repo link (GitHub would 404); `readme` = file in src/content/readmes
const PROJECTS = [
  {
    title: "AETHER",
    repo: "AetherHub",
    category: "Ciberseguridad",
    private: true,
    description:
      "Plataforma Purple Team de lazo cerrado para Fedora: emula técnicas adversarias, correlaciona la telemetría (red, auditd, journald) por ventana temporal y sintetiza reglas Sigma/YARA para lo que no se detectó.",
    tech: ["Python", "FastAPI", "NATS JetStream", "ClickHouse", "Sigma", "YARA"],
    readme: "AetherHub",
  },
  {
    title: "Agent Bug Bounty",
    repo: "Agent-Bug-Bounty",
    category: "Ciberseguridad",
    private: true,
    description:
      "Framework agéntico de investigación de seguridad: máquina de estados AsyncIO que orquesta herramientas de recon y verificación con LLMs, cortacircuitos ante WAF y revisión humana obligatoria antes de reportar.",
    tech: ["Python", "AsyncIO", "LLM", "MCP", "Recon"],
    readme: "Agent-Bug-Bounty",
  },
  {
    title: "Infraestructura Clínica Rehabia",
    category: "Sistemas & Redes",
    private: true,
    description:
      "Proyecto intermodular de 2º ASIR en equipo de tres: rediseño de la red de una clínica con cuatro sedes (VLSM y VLANs, firewall, DNS/DHCP, OpenLDAP, PostgreSQL conforme al RGPD, Samba, WireGuard y copias 3-2-1), desplegado en 14 contenedores Docker y en Raspberry Pi.",
    tech: ["Docker", "VLAN / VLSM", "OpenLDAP", "PostgreSQL", "WireGuard", "BIND9"],
    readme: "Proyecto-Intermodular-ASIR-2",
  },
  {
    title: "HOME-LAB",
    category: "Sistemas & Redes",
    private: true,
    description:
      "Homelab personal: panel web propio (hub) servido tras un proxy inverso, scripts de despliegue y un sincronizador de canales de YouTube.",
    tech: ["Linux", "Proxy inverso", "JavaScript", "Bash", "Python"],
  },
  {
    title: "Fedora-Conf",
    category: "Sistemas & Redes",
    private: true,
    description:
      "Mi configuración de escritorio en Fedora: Ghostty, Kitty, tema de GRUB, Obsidian y una CLI propia para reproducir arte ASCII animado en la terminal.",
    tech: ["Fedora", "Bash", "Node.js", "Dotfiles"],
  },
  {
    title: "WEB-PIKY-505",
    category: "Desarrollo",
    description:
      "Este portfolio: React + Vite con fondos WebGL en tiempo real (Three.js y shaders propios), pantalla de carga tipo terminal con arte ASCII y visor protegido de CV y certificados.",
    tech: ["React", "Vite", "Three.js", "WebGL", "Framer Motion", "SCSS"],
    github: "https://github.com/PIKY-505/WEB-PIKY-505",
    demo: "https://piky-505.github.io/WEB-PIKY-505/",
    readme: "WEB-PIKY-505",
  },
  {
    title: "Only Game",
    category: "Desarrollo",
    private: true,
    description:
      "Experiencia arcade que simula un sistema operativo web con minijuegos, tienda de cosméticos y estado persistente, manteniendo 60 FPS con Three.js y Framer Motion.",
    tech: ["React", "Vite", "Three.js", "Zustand", "Sass"],
    readme: "OnlyGame-2026",
  },
  {
    title: "Calima Delivery",
    category: "Desarrollo",
    private: true,
    description:
      "Aplicación de consola en Python (proyecto intermodular, en equipo de tres) para gestionar pedidos de reparto: modo cliente con catálogo y carrito, y modo empresa con estados de pedido y estadísticas.",
    tech: ["Python 3", "CLI", "Biblioteca estándar"],
    readme: "Proyecto-Intermodular-Python-ASIR-2",
  },
  {
    title: "TROYANET",
    category: "Desarrollo",
    description:
      "Web estática para una convención de hacking: agenda, ponentes y retos, maquetada con CSS Grid avanzado y diseño responsive.",
    tech: ["HTML5", "CSS Grid", "Responsive"],
    github: "https://github.com/PIKY-505/TROYANET",
    demo: "https://piky-505.github.io/TROYANET/",
    readme: "TROYANET",
  },
  {
    title: "Red-XTART",
    category: "Desarrollo",
    description:
      "Web oficial simulada del centro XTART: HTML5 semántico estricto, metodología BEM y maquetación con Flexbox y CSS Grid.",
    tech: ["HTML5", "CSS3 BEM", "Flexbox", "CSS Grid"],
    github: "https://github.com/PIKY-505/Red-XTART",
    demo: "https://piky-505.github.io/Red-XTART/",
    readme: "Red-XTART",
  },
  {
    title: "Geo-s-Corp",
    category: "Sistemas & Redes",
    description: "Proyecto intermodular del 2º trimestre de ASIR en XTART: web de una empresa ficticia publicada en GitHub Pages.",
    tech: ["HTML5", "CSS3", "GitHub Pages"],
    github: "https://github.com/PIKY-505/Geo-s-Corp",
    demo: "https://piky-505.github.io/Geo-s-Corp/",
  },
  {
    title: "FXSound for Linux",
    category: "Sistemas & Redes",
    fork: "Raul909/FXSound_For_Linux",
    description:
      "Fork del ecualizador y suite de efectos de audio FXSound para Linux, con el que sigo mejoras para Fedora.",
    tech: ["Tauri", "Rust", "PulseAudio", "Linux"],
    github: "https://github.com/PIKY-505/FXSound_For_Linux",
    readme: "FXSound_For_Linux",
  },
];

const CATEGORIES = ["Todos", "Ciberseguridad", "Sistemas & Redes", "Desarrollo"];

export default function Projects() {
  const { activeModal, closeModal } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [readmeOf, setReadmeOf] = useState(null);

  const filteredProjects =
    selectedCategory === "Todos" ? PROJECTS : PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <AnimatePresence>
      {activeModal === "projects" && (
        <motion.div
          className="portfolio-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
        >
          <motion.div
            className="portfolio-modal"
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                <FiFolder style={{ marginRight: "10px", verticalAlign: "middle" }} />
                Proyectos
              </h2>
              <button className="close-btn" onClick={closeModal} aria-label="Cerrar modal">
                <FiX size={24} />
              </button>
            </div>

            <div className="modal-content">
              <p className="modal-intro">
                Proyectos personales y académicos de ciberseguridad, sistemas y desarrollo. Los privados no tienen
                repositorio público, pero puedes leer su README cuando está disponible.
              </p>

              <div className="filter-pills">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}
                    aria-pressed={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="projects-grid">
                {filteredProjects.map((p) => (
                  <SpotlightCard
                    key={p.title}
                    className="project-card"
                    spotlightColor="rgba(255, 255, 255, 0.14)"
                    spotlightSize={280}
                  >
                    <div className="project-header-row">
                      <span className="project-category">{p.category}</span>
                      {p.private ? (
                        <span className="project-badge">
                          <FiLock /> Privado
                        </span>
                      ) : p.fork ? (
                        <span className="project-badge" title={`Fork de ${p.fork}`}>
                          <FiGitBranch /> Fork
                        </span>
                      ) : (
                        <FiCode className="project-corner-icon" aria-hidden="true" />
                      )}
                    </div>

                    <h3>{p.title}</h3>
                    <p>{p.description}</p>

                    <div className="tech-stack">
                      {p.tech.map((t) => (
                        <span key={t} className="tech-badge">
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="project-links">
                      {p.github ? (
                        <a href={p.github} target="_blank" rel="noopener noreferrer">
                          <FiGithub /> Repositorio
                        </a>
                      ) : (
                        <span className="project-private-note">
                          <FiLock /> Repositorio privado
                        </span>
                      )}
                      {p.demo && (
                        <a href={p.demo} target="_blank" rel="noopener noreferrer">
                          <FiExternalLink /> Demo
                        </a>
                      )}
                      {p.readme && (
                        <button className="project-readme-btn" onClick={() => setReadmeOf(p)}>
                          <FiFileText /> README
                        </button>
                      )}
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </motion.div>
          <AnimatePresence>
            {readmeOf && (
              <Suspense fallback={null}>
                <ReadmeViewer key={readmeOf.title} project={readmeOf} onClose={() => setReadmeOf(null)} />
              </Suspense>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
