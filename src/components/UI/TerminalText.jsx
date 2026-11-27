import React, { useEffect, useState } from "react";

// Types `text` after a "> " prompt with a blinking block cursor, like typing it in a
// terminal. The untyped part is rendered transparent so the centred title never shifts.
// Screen readers get the real text at once; reduced-motion users see it already typed.
export default function TerminalText({ text, speed = 110, delay = 350 }) {
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(text.length);
      return;
    }
    setTyped(0);
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => {
        setTyped((n) => {
          if (n + 1 >= text.length) clearInterval(id);
          return Math.min(n + 1, text.length);
        });
      }, speed);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [text, speed, delay]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="terminal-text" aria-hidden="true">
        <span className="terminal-text__prompt">&gt; </span>
        {text.slice(0, typed)}
        <span className="terminal-text__cursor" />
        <span className="terminal-text__ghost">{text.slice(typed)}</span>
      </span>
    </>
  );
}
