import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

function getDecimals(num) {
  const str = String(num);
  if (str.includes('e-') || str.includes('E-')) {
    const [, exp] = str.toLowerCase().split('e-');
    return parseInt(exp, 10) || 0;
  }
  const idx = str.indexOf('.');
  return idx === -1 ? 0 : str.length - idx - 1;
}

function formatNumber(val, decimals, separator) {
  const fixed = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
  if (!separator) return fixed;
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

/**
 * CountUp — smooth eased numeric counter triggered on viewport entry.
 * Supports integers, decimals, prefixes/suffixes, and prefers-reduced-motion.
 */
export function CountUp({
  to = 0,
  from = 0,
  suffix = '',
  prefix = '',
  duration = 1.4,
  separator = ',',
  className = '',
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });

  const target = Number.isFinite(Number(to)) ? Number(to) : 0;
  const start = Number.isFinite(Number(from)) ? Number(from) : 0;
  const decimals = useMemo(
    () => Math.max(getDecimals(target), getDecimals(start)),
    [target, start]
  );

  const [value, setValue] = useState(reduced ? target : start);

  useEffect(() => {
    if (reduced) {
      setValue(target);
      return undefined;
    }
    if (!inView) return undefined;

    const totalMs = Math.max(150, (Number(duration) || 1.4) * 1000);
    const t0 = performance.now();
    let raf = 0;

    const tick = (now) => {
      const elapsed = now - t0;
      const t = Math.min(1, elapsed / totalMs);
      // easeOutExpo with exact landing on 1
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = start + (target - start) * eased;
      setValue(next);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, start, target, duration, reduced]);

  const formatted = formatNumber(value, decimals, separator);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} {...rest}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default CountUp;
