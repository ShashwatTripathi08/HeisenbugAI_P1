import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/**
 * DecryptedText — resolves scrambled OCR punctuation into crisp target text.
 * Supports animateOn: 'view' | 'hover' | 'both' | 'mount'.
 */
export function DecryptedText({
  text = '',
  className = '',
  speed = 38,
  maxIterations = 10,
  characters = ';:{}()[]*<>_/',
  animateOn = 'view',
  ...rest
}) {
  const safeText = String(text ?? '');
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });

  const [display, setDisplay] = useState(safeText);
  const intervalRef = useRef(null);
  const ranViewRef = useRef(false);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const runDecrypt = useCallback(() => {
    if (reduced || !safeText) {
      setDisplay(safeText);
      return;
    }
    stop();

    const glyphs = characters && characters.length > 0 ? characters : ';:{}()[]*<>_/';
    const targetChars = Array.from(safeText);
    const totalSteps = Math.max(4, maxIterations);
    let iteration = 0;

    intervalRef.current = window.setInterval(() => {
      iteration += 1;
      const progress = Math.min(1, iteration / totalSteps);
      const revealedCount = Math.floor(progress * targetChars.length);

      if (progress >= 1) {
        setDisplay(safeText);
        stop();
        return;
      }

      const next = targetChars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '\n' || ch === '\t' || ch === '→' || idx < revealedCount) {
            return ch;
          }
          const pick = Math.floor(Math.random() * glyphs.length);
          return glyphs[pick];
        })
        .join('');

      setDisplay(next);
    }, Math.max(16, speed));
  }, [safeText, characters, maxIterations, speed, reduced, stop]);

  useEffect(() => {
    setDisplay(safeText);
    ranViewRef.current = false;
    return stop;
  }, [safeText, stop]);

  useEffect(() => {
    if (reduced) {
      setDisplay(safeText);
      return;
    }
    if (animateOn === 'mount' && !ranViewRef.current) {
      ranViewRef.current = true;
      runDecrypt();
    } else if ((animateOn === 'view' || animateOn === 'both') && inView && !ranViewRef.current) {
      ranViewRef.current = true;
      runDecrypt();
    }
  }, [animateOn, inView, reduced, runDecrypt, safeText]);

  const handlePointerEnter = () => {
    if (animateOn === 'hover' || animateOn === 'both') {
      runDecrypt();
    }
  };

  return (
    <span
      ref={ref}
      className={className}
      aria-label={safeText}
      onPointerEnter={handlePointerEnter}
      {...rest}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

export default DecryptedText;
