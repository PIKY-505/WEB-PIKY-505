import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiAward, FiEye, FiCalendar, FiBookOpen } from "react-icons/fi";
import { useStore } from "../../store/useStore";
import DocViewer from "./DocViewer";
import "../../styles/Portfolio.scss";

// Each cert maps to watermarked previews in src/assets/docs (see scripts/build-docs.sh).
const CERTIFICATES_DATA = [
  {
    title: "Fortinet Certified Fundamentals in Cybersecurity",
    issuer: "Fortinet Training Institute",
    year: "2026",
    category: "Fortinet",
    pages: ["fortinet-fcf"],
  },
  {
    title: "Introduction to the Threat Landscape 3.0",
    issuer: "Fortinet Training Institute",
    year: "2026",
    category: "Fortinet",
    pages: ["fortinet-threat-landscape"],
  },
  {
    title: "Getting Started in Cybersecurity 3.0",
    issuer: "Fortinet Training Institute",
    year: "2026",
    category: "Fortinet",
    pages: ["fortinet-getting-started"],
  },
  {
    title: "Technical Introduction to Cybersecurity 3.0",
    issuer: "Fortinet Training Institute",
    year: "2026",
    category: "Fortinet",
    pages: ["fortinet-technical-intro"],
  },
  {
    title: "Introducción a la Ciberseguridad",
    issuer: "Cisco Networking Academy",
    year: "2026",
    category: "Cisco",
    pages: ["cisco-intro-cyber-es", "cisco-intro-cyber-en"],
  },
  {
    title: "Fundamentos de Ciberseguridad I",
    issuer: "Accenture · Learning to Earning",
    year: "2026",
    category: "Accenture",
    pages: ["accenture-fundamentos-ciber"],
  },
  {
    title: "Information Security Through The Ages",
    issuer: "Accenture",
    year: "2026",
    category: "Accenture",
    pages: ["accenture-infosec-ages"],
  },
  {
    title: "Hack Hunters",
    issuer: "Accenture",
    year: "2026",
    category: "Accenture",
    pages: ["accenture-hack-hunters"],
  },
  {
    title: "When Harrie met Bari",
    issuer: "Accenture",
    year: "2026",
    category: "Accenture",
    pages: ["accenture-harrie-bari"],
  },
];

const CATEGORIES = ["Todos", "Fortinet", "Cisco", "Accenture"];

export default function Certificates() {
  const { activeModal, closeModal } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [openDoc, setOpenDoc] = useState(null);

  const filteredCerts =
    selectedCategory === "Todos"
      ? CERTIFICATES_DATA
      : CERTIFICATES_DATA.filter((c) => c.category === selectedCategory);

  return (
    <AnimatePresence>
      {activeModal === "certificates" && (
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
                <FiAward style={{ marginRight: "10px", verticalAlign: "middle" }} />
                Certificados y Formación Técnica
              </h2>
              <button className="close-btn" onClick={closeModal} aria-label="Cerrar modal">
                <FiX size={24} />
              </button>
            </div>

            <div className="modal-content">
              <p className="modal-intro">
                Certificaciones y cursos en ciberseguridad y redes. Vista previa protegida, sin descarga:
              </p>

              {/* Categorías */}
              <div className="filter-pills">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="certificates-list">
                {filteredCerts.map((cert) => (
                  <div key={cert.title} className="certificate-item">
                    <div className="cert-badge-wrapper">
                      <FiAward className="cert-icon" />
                    </div>

                    <div className="cert-details">
                      <div className="cert-header-meta">
                        <span className="cert-category-tag">{cert.category}</span>
                        <span className="cert-year">
                          <FiCalendar size={13} style={{ marginRight: 4 }} />
                          {cert.year}
                        </span>
                      </div>

                      <h3>{cert.title}</h3>
                      <p className="cert-issuer">
                        <FiBookOpen size={14} style={{ marginRight: 6 }} />
                        {cert.issuer}
                      </p>

                      <button className="doc-btn" onClick={() => setOpenDoc(cert)}>
                        <FiEye /> Ver certificado
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
          <DocViewer doc={openDoc} onClose={() => setOpenDoc(null)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
