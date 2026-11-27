import React from "react";
import { FiTerminal } from "react-icons/fi";
import PillNav from "./reactbits/PillNav";
import Magnet from "./reactbits/Magnet";
import ClickSpark from "./reactbits/ClickSpark";
import StarBorder from "./reactbits/StarBorder";
import "../../styles/Dock.scss";

// Our items are actions (open a modal), not links: PillNav renders items that have an
// href through `linkComponent`, so this makes them real buttons while `href` still drives
// the controlled active pill (activeHref).
const ActionButton = ({ href, ...props }) => <button type="button" {...props} />;

// items: [{ id, icon, label, onClick }]; activeId marks the open section (or null).
export default function Dock({ items, activeId, heroVisible, onToggleHero }) {
  const navItems = items.map((item) => ({
    href: `#${item.id}`,
    icon: item.icon,
    // wrapped so CSS can hide the text on phones and keep icon-only pills
    label: <span className="dock-label-text">{item.label}</span>,
    ariaLabel: item.label,
  }));
  const byHref = Object.fromEntries(items.map((item) => [`#${item.id}`, item]));

  return (
    <div className="dock-outer">
      <ClickSpark sparkColor="#ffffff" sparkCount={10} sparkRadius={26} style={{ width: "auto", height: "auto" }}>
        <div className="dock-row">
          <Magnet padding={60} magnetStrength={3}>
            <StarBorder
              className="dock-logo"
              radius={999}
              duration={5}
              color="#ffffff"
              aria-label={heroVisible ? "Ocultar presentación" : "Mostrar presentación"}
              aria-pressed={heroVisible}
              onClick={onToggleHero}>
              <FiTerminal size={20} aria-hidden="true" />
            </StarBorder>
          </Magnet>
          <PillNav
            items={navItems}
            activeHref={activeId ? `#${activeId}` : ""}
            linkComponent={ActionButton}
            onItemClick={(item) => byHref[item.href]?.onClick()}
            collapse="never"
            size="md"
            ariaLabel="Secciones del portfolio"
            highlightColor="#ffffff"
            highlightTextColor="#000000"
            barColor="rgba(14, 14, 16, 0.72)"
            // neutral greys instead of React Bits' purple-tinted pills (site is B/W)
            style={{ "--pn-tile": "linear-gradient(180deg, #2a2a2e 0%, #1b1b1e 100%)" }}
          />
        </div>
      </ClickSpark>
    </div>
  );
}
