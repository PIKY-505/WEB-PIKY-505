import React, { useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiGithub, FiExternalLink, FiFolder, FiCode, FiLock, FiFileText, FiGitBranch, FiBookOpen } from "react-icons/fi";
import { useStore } from "../../store/useStore";
import SpotlightCard from "../UI/reactbits/SpotlightCard";
import DocViewer, { piPages } from "./DocViewer";
import "../../styles/Portfolio.scss";

// marked + DOMPurify (+ mermaid on demand) only load when a README is opened
const ReadmeViewer = lazy(() => import("./ReadmeViewer"));

// private: no repo link (GitHub would 404); `readme` = file in src/content/readmes
// intermodular: course and term of an ASIR intermodular project; `docs` = its PDFs as watermarked pages
// (stems of private-docs/PI/*.pdf, see scripts/build-pi-docs.py)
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
    title: "ALLMIND",
    repo: "ALLMIND",
    category: "Ciberseguridad",
    private: true,
    description:
      "Sistema propio de bug bounty en un monorepo: RECON (el antiguo Agent Bug Bounty, máquina de estados AsyncIO que orquesta el recon con LLMs y cortacircuitos ante WAF), ARTEX (fase activa en sandbox con aprobación humana) y VAULT (resultados y metodologías).",
    tech: ["Python", "AsyncIO", "LLM", "MCP", "Docker", "Recon"],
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
    intermodular: "2º ASIR · 1er trimestre",
    docs: [
      { label: "Memoria", stem: "neutron" },
      { label: "Defensa técnica", stem: "neutron-defensa" },
    ],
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
    intermodular: "2º ASIR · 1er trimestre",
    docs: [{ label: "Memoria", stem: "calima" }],
  },
  {
    title: "TallTech Support",
    category: "Desarrollo",
    description:
      "Proyecto intermodular de 2º ASIR en pareja: web corporativa de una empresa de asistencia técnica con WordPress, Elementor y WooCommerce sobre Apache, PHP y MariaDB orquestados con Docker Compose, con roles de usuario y pruebas tras reinicios y caídas.",
    tech: ["Docker Compose", "WordPress", "WooCommerce", "MariaDB", "Apache"],
    intermodular: "2º ASIR · 1er trimestre",
    docs: [
      { label: "Memoria", stem: "talltech" },
      { label: "Presentación", stem: "talltech-pres" },
    ],
  },
  {
    title: "SpaceX / Starlink: plan de sostenibilidad",
    category: "Sostenibilidad",
    description:
      "Análisis en equipo de cuatro del plan de sostenibilidad de SpaceX y Starlink: retos ambientales y sociales de una constelación de satélites en órbita baja, ODS relacionados, aspectos ASG y grupos de interés.",
    tech: ["ODS", "Criterios ASG", "Materialidad"],
    intermodular: "2º ASIR · 1er trimestre",
    docs: [{ label: "Memoria", stem: "spacex" }],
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
      "Proyecto intermodular de 1º ASIR en equipo de cuatro: diseño y configuración de la red del edificio XTART de Alcorcón (redes, sistemas, hardware y BBDD) y la web oficial del centro en HTML5 semántico, BEM, Flexbox y CSS Grid.",
    tech: ["Diseño de red", "HTML5", "CSS3 BEM", "Flexbox", "CSS Grid"],
    github: "https://github.com/PIKY-505/Red-XTART",
    demo: "https://piky-505.github.io/Red-XTART/",
    readme: "Red-XTART",
    intermodular: "1º ASIR · 1er trimestre",
    docs: [{ label: "Memoria", stem: "redxtart" }],
  },
  {
    title: "Geo-s-Corp",
    category: "Sistemas & Redes",
    description:
      "Proyecto intermodular de 1º ASIR en equipo de cuatro: infraestructura de una start-up en expansión con cuatro sedes (VLSM y enrutamiento en Packet Tracer, Apache, MariaDB, RAID y copias), propuesta de hardware, web corporativa y sales pitch en inglés.",
    tech: ["Packet Tracer", "VLSM", "Apache", "MariaDB", "HTML5", "CSS3"],
    github: "https://github.com/PIKY-505/Geo-s-Corp",
    demo: "https://piky-505.github.io/Geo-s-Corp/",
    intermodular: "1º ASIR · 2º trimestre",
    docs: [
      { label: "Memoria", stem: "geos" },
      { label: "Presentación", stem: "geos-infra" },
      { label: "Sales pitch", stem: "geos-pitch" },
      { label: "BBDD Farmacia Aurum", stem: "geos-farmacia" },
    ],
  },
  {
    title: "Cloudium Labs",
    category: "Sistemas & Redes",
    description:
      "Proyecto intermodular de 1º ASIR en pareja: renovación de la infraestructura de cinco sedes con topología en anillo y OSPF, VLANs y VLSM, Active Directory con GPOs, monitorización con Wazuh, Prometheus y Grafana, y copias 3-2-1 sobre RAID 5.",
    tech: ["Packet Tracer", "OSPF", "Active Directory", "Wazuh", "Prometheus", "Grafana"],
    intermodular: "1º ASIR · 3er trimestre",
    docs: [
      { label: "Memoria", stem: "cloudium" },
      { label: "Presentación", stem: "cloudium-pres" },
    ],
  },
  {
    title: "Intranet con IA",
    category: "Desarrollo",
    description:
      "Proyecto intermodular de 1º ASIR en pareja (Bases de Datos y Lenguaje de Marcas): intranet corporativa con API en PHP y JWT, MariaDB con usuarios por rol y transacciones, y consultas en lenguaje natural (NL2SQL) con un LLM local en Ollama.",
    tech: ["MariaDB", "PHP", "JWT", "Ollama", "Nginx", "Docker"],
    intermodular: "1º ASIR · 3er trimestre",
    docs: [{ label: "Memoria", stem: "intranet-ia" }],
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

const CATEGORIES = ["Todos", "Ciberseguridad", "Sistemas & Redes", "Desarrollo", "Intermodulares"];

export default function Projects() {
  const { activeModal, closeModal } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [readmeOf, setReadmeOf] = useState(null);
  const [openDoc, setOpenDoc] = useState(null);

  const filteredProjects =
    selectedCategory === "Todos"
      ? PROJECTS
      : selectedCategory === "Intermodulares"
        ? PROJECTS.filter((p) => p.intermodular)
        : PROJECTS.filter((p) => p.category === selectedCategory);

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
                repositorio público, pero puedes leer su README cuando está disponible. De los proyectos intermodulares
                de ASIR puedes consultar la memoria y la presentación.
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

                    {p.intermodular && <span className="project-pi">Proyecto intermodular · {p.intermodular}</span>}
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
                        !p.docs && (
                          <span className="project-private-note">
                            <FiLock /> Repositorio privado
                          </span>
                        )
                      )}
                      {p.demo && (
                        <a href={p.demo} target="_blank" rel="noopener noreferrer">
                          <FiExternalLink /> Demo
                        </a>
                      )}
                      {p.docs?.map((d) => (
                        <button
                          key={d.stem}
                          className="project-doc-btn"
                          onClick={() => setOpenDoc({ title: `${p.title} · ${d.label}`, pages: piPages(d.stem) })}
                        >
                          <FiBookOpen /> {d.label}
                        </button>
                      ))}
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
          <DocViewer doc={openDoc} onClose={() => setOpenDoc(null)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
