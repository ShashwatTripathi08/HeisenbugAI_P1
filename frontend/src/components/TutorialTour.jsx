import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, KeyRound, Sparkles, X } from 'lucide-react';

const STEPS = [
  {
    selector: '[data-tour="upload"]',
    page: 'tool',
    step: '1 of 5',
    title: 'Drop a scan or photo',
    body: 'Upload a blurry lecture PDF or phone photo of your code. Want a quick preview? Pick any sample scan right inside the scanner.',
  },
  {
    selector: '[data-tour="apikey"]',
    page: 'tool',
    step: '2 of 5',
    title: 'Optional: add your Gemini key',
    body: 'Use this when reading messy handwriting or heavily blurred pages. Your key stays masked inside My Scans so you stay in control.',
    hasKeyLink: true,
  },
  {
    selector: '[data-tour="submit"]',
    page: 'tool',
    step: '3 of 5',
    title: 'Clean up your notes',
    body: 'Click Fix My PDF to turn broken scan text into readable study notes, side-by-side code fixes, and quick practice questions.',
  },
  {
    selector: '[data-tour="nokey"]',
    page: null,
    isTopBar: true,
    step: '4 of 5',
    title: 'Or just Start Free',
    body: 'No API key handy? The Free Scanner reads printed PDFs and pasted code right in your browser while keeping files on your device.',
    hasNoKeyLink: true,
  },
  {
    selector: '[data-tour="history"]',
    page: null,
    isTopBar: true,
    step: '5 of 5',
    title: 'Find everything in My Scans',
    body: 'Every scan you run—whether in Free Mode or with your API key—is saved neatly here so you can reopen it before exams.',
  },
];

export default function TutorialTour({ open, onClose, onOpenKeyGuide, onNavigate }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [rect, setRect] = useState(null);
  const rafTrackRef = useRef(null);

  const measureRect = useCallback((selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  }, []);

  const focusStep = useCallback(
    (smooth = true) => {
      const step = STEPS[index];
      if (!step) return;
      const el = document.querySelector(step.selector);
      if (!el) {
        setRect(null);
        return;
      }
      const initial = measureRect(step.selector);
      if (!initial) {
        setRect(null);
        return;
      }

      // Gently scroll element into view without jarring jump
      const needsScroll =
        !step.isTopBar &&
        (initial.top < 96 || initial.top + initial.height > window.innerHeight - 40);

      if (needsScroll) {
        el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
      } else if (step.isTopBar && window.scrollY > 10) {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      }

      // Track live element coordinates smoothly across the scroll animation
      const startTime = performance.now();
      const duration = smooth && (needsScroll || (step.isTopBar && window.scrollY > 10)) ? 520 : 120;
      const tick = (now) => {
        const next = measureRect(step.selector);
        setRect(next);
        if (now - startTime < duration) {
          rafTrackRef.current = requestAnimationFrame(tick);
        }
      };
      if (rafTrackRef.current) cancelAnimationFrame(rafTrackRef.current);
      rafTrackRef.current = requestAnimationFrame(tick);
    },
    [index, measureRect]
  );

  useEffect(() => {
    if (!open) {
      setIndex(0);
      setDirection(1);
      if (rafTrackRef.current) cancelAnimationFrame(rafTrackRef.current);
      return undefined;
    }

    const step = STEPS[index];
    if (step?.page && typeof onNavigate === 'function') {
      const el = document.querySelector(step.selector);
      if (!el) {
        onNavigate(step.page, { skipScroll: true });
      }
    }

    const initTimer = window.setTimeout(() => focusStep(true), 160);
    const onResize = () => setRect(measureRect(STEPS[index]?.selector));
    const onScroll = () => setRect(measureRect(STEPS[index]?.selector));
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setDirection(1);
        setIndex((i) => Math.min(STEPS.length - 1, i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(initTimer);
      if (rafTrackRef.current) cancelAnimationFrame(rafTrackRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, index, focusStep, measureRect, onClose, onNavigate]);

  const goToStep = (nextIdx) => {
    setDirection(nextIdx >= index ? 1 : -1);
    setIndex(nextIdx);
  };

  if (!open) return null;

  const step = STEPS[index];
  const pad = 8;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const cardWidth = Math.min(358, vw - 32);
  const estCardHeight = step.hasKeyLink || step.hasNoKeyLink ? 248 : 210;
  let cardTop = vh / 2 - estCardHeight / 2;
  let cardLeft = (vw - cardWidth) / 2;

  if (rect) {
    const spaceBelow = vh - (rect.top + rect.height + pad);
    if (spaceBelow > estCardHeight + 18) {
      cardTop = rect.top + rect.height + pad + 14;
    } else {
      cardTop = rect.top - pad - estCardHeight - 14;
    }
    cardTop = Math.max(16, Math.min(vh - estCardHeight - 16, cardTop));
    cardLeft = Math.max(
      16,
      Math.min(vw - cardWidth - 16, rect.left + rect.width / 2 - cardWidth / 2)
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="no-print fixed inset-0 z-50"
        role="dialog"
        aria-modal="true"
        aria-label="Guided tour"
      >
        {/* Click-catcher backdrop */}
        <div onClick={onClose} className="fixed inset-0" />

        {/* Smoothly gliding spotlight cutout frame (blush ring on top-bar targets) */}
        {rect ? (
          <motion.div
            initial={false}
            animate={{
              top: rect.top - pad,
              left: rect.left - pad,
              width: rect.width + pad * 2,
              height: rect.height + pad * 2,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.85 }}
            className={`pointer-events-none fixed rounded-2xl border-2 ${
              step.isTopBar ? 'border-blush' : 'border-cobalt'
            } shadow-[0_0_0_9999px_rgba(38,35,32,0.5)]`}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pointer-events-none fixed inset-0 bg-espresso/50"
          />
        )}

        {/* Smoothly gliding tour card with crossfading step content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, top: cardTop, left: cardLeft, width: cardWidth, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ type: 'spring', stiffness: 270, damping: 29, mass: 0.8 }}
          className="weav-card fixed z-10 overflow-hidden p-5 text-espresso shadow-[0_24px_70px_rgba(20,18,16,0.28)]"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="rounded-full bg-blush-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-cobalt">
              Step {step.step}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-espresso-muted transition-colors hover:bg-stone-soft hover:text-espresso"
              aria-label="Close tour"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={{ opacity: 0, x: direction * 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <h3 className="font-display text-[19px] font-medium tracking-[-0.02em] text-espresso">
                {step.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-espresso-muted">
                {step.body}
              </p>

              {step.hasKeyLink && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenKeyGuide?.();
                    }}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-cobalt hover:underline"
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Get a free Gemini key
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate?.('no-key');
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-espresso-muted hover:text-cobalt hover:underline"
                  >
                    Or use Free Scanner
                  </button>
                </div>
              )}

              {step.hasNoKeyLink && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate?.('no-key');
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-cobalt hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Open Free Scanner now
                </button>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex items-center justify-between border-t border-hairline pt-3.5">
            <div className="flex items-center gap-1.5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goToStep(i)}
                  aria-label={`Go to step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-5 bg-cobalt' : 'w-1.5 bg-espresso/20 hover:bg-espresso/40'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => goToStep(index - 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline px-2.5 text-[12.5px] font-medium text-espresso transition-colors hover:bg-stone-soft"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (index < STEPS.length - 1) goToStep(index + 1);
                  else onClose();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-cobalt px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
              >
                {index < STEPS.length - 1 ? (
                  <>
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </>
                ) : (
                  'Got it'
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
