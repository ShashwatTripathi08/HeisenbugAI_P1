import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck, X } from 'lucide-react';

const STEPS = [
  {
    selector: '[data-tour="upload"]',
    page: 'tool',
    step: '1 of 5',
    title: 'Drop your scanned PDF or image',
    body: 'Inside Gemini AI Studio, drop a lecture PDF or handwritten photo—or pick a sample preset to test instant OCR repair.',
  },
  {
    selector: '[data-tour="apikey"]',
    page: 'tool',
    step: '2 of 5',
    title: 'Optional: paste your Gemini API key',
    body: 'Best for blurry or handwritten notes. Your key stays masked in local History so you always control usage.',
    hasKeyLink: true,
  },
  {
    selector: '[data-tour="submit"]',
    page: 'tool',
    step: '3 of 5',
    title: 'Click Fix My PDF',
    body: 'Heisenbug extracts clean theory notes, side-by-side code diffs, editable Markdown, and a quick study quiz.',
  },
  {
    selector: '[data-tour="nokey"]',
    page: null,
    isTopBar: true,
    step: '4 of 5',
    title: 'No key? Try Zero-Key Local Mode',
    body: 'Runs 100% offline in your browser with Tesseract.js OCR, PDF.js, and deterministic syntax repair—no API key or uploads needed.',
    hasNoKeyLink: true,
  },
  {
    selector: '[data-tour="history"]',
    page: null,
    isTopBar: true,
    step: '5 of 5',
    title: 'Revisit scans in History',
    body: 'Both Zero-Key local scans and Gemini AI Studio runs are saved right in your browser History for instant reopening.',
  },
];

export default function TutorialTour({ open, onClose, onOpenKeyGuide, onNavigate }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);

  const measure = useCallback(() => {
    const step = STEPS[index];
    if (!step) return;
    const el = document.querySelector(step.selector);
    if (!el) {
      setRect(null);
      return;
    }
    const r0 = el.getBoundingClientRect();
    // Skip hidden mobile/desktop duplicates
    if (r0.width === 0 && r0.height === 0) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ behavior: 'instant', block: step.isTopBar ? 'start' : 'center' });
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setRect(null);
        return;
      }
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    requestAnimationFrame(update);
    window.setTimeout(update, 140);
  }, [index]);

  useEffect(() => {
    if (!open) {
      setIndex(0);
      return undefined;
    }
    const step = STEPS[index];
    if (step?.page && typeof onNavigate === 'function') {
      const el = document.querySelector(step.selector);
      if (!el) {
        onNavigate(step.page, { skipScroll: true });
      }
    }
    const initTimer = window.setTimeout(measure, 120);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(STEPS.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, index, measure, onClose, onNavigate]);

  if (!open) return null;

  const step = STEPS[index];
  const pad = 8;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const cardWidth = Math.min(350, vw - 32);
  const estCardHeight = step.hasKeyLink || step.hasNoKeyLink ? 250 : 210;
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
    cardLeft = Math.max(16, Math.min(vw - cardWidth - 16, rect.left + rect.width / 2 - cardWidth / 2));
  }

  return (
    <AnimatePresence>
      <div className="no-print fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Quick tutorial">
        {/* Click-catcher backdrop */}
        <div onClick={onClose} className="fixed inset-0" />

        {/* Animated spotlight highlight frame (blush border on top-bar targets) */}
        {rect ? (
          <motion.div
            initial={false}
            animate={{
              top: rect.top - pad,
              left: rect.left - pad,
              width: rect.width + pad * 2,
              height: rect.height + pad * 2,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`pointer-events-none fixed rounded-2xl border-2 ${
              step.isTopBar ? 'border-blush' : 'border-cobalt'
            } shadow-[0_0_0_9999px_rgba(38,35,32,0.52)]`}
          />
        ) : (
          <div className="pointer-events-none fixed inset-0 bg-espresso/52" />
        )}

        {/* Gliding explanation card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, top: cardTop, left: cardLeft, width: cardWidth, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="weav-card fixed z-10 p-5 text-espresso"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium text-cobalt">Step {step.step}</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-espresso-muted hover:bg-stone-soft hover:text-espresso"
              aria-label="Close tutorial"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-espresso">
            {step.title}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-espresso-muted">{step.body}</p>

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
                Or use Zero-Key Mode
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
              <ShieldCheck className="h-3.5 w-3.5" /> Open Zero-Key Local OCR now
            </button>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-hairline pt-3.5">
            <div className="flex items-center gap-1.5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-5 bg-cobalt' : 'w-1.5 bg-espresso/20'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => i - 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline px-2.5 text-[12.5px] font-medium text-espresso hover:bg-stone-soft"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (index < STEPS.length - 1) setIndex((i) => i + 1);
                  else onClose();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-cobalt px-3 text-[12.5px] font-medium text-white hover:bg-cobalt-dark"
              >
                {index < STEPS.length - 1 ? (
                  <>Next <ArrowRight className="h-3.5 w-3.5" /></>
                ) : (
                  'Got it'
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
