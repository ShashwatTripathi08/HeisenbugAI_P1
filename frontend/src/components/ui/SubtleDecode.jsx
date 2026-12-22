import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/* Toned-down version of portfolio EncryptedText:
   Resolves garbled OCR punctuation into clean text once on mount. */
const GLYPHS = ':;|(){}*';

export default function SubtleDecode({ text, duration = 620, className = '' }) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(() => (reduced ? text : text));
  const ranRef = useRef(false);

  useEffect(() => {
    if (reduced || ranRef.current) return undefined;
    ranRef.current = true;
    const chars = Array.from(text);
    const t0 = performance.now();
    let raf = 0;
    let last = -100;

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      if (now - last >= 55 || p === 1) {
        last = now;
        const done = Math.floor(p * chars.length);
        setDisplay(
          chars
            .map((ch, i) => {
              if (ch === ' ' || ch === '→' || i < done) return ch;
              return GLYPHS[(i + Math.floor(now / 60)) % GLYPHS.length];
            })
            .join('')
        );
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration, reduced]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
