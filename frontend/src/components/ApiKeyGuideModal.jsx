import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Sparkles, X } from 'lucide-react';

export default function ApiKeyGuideModal({ open, onClose, onOpenNoKey }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const steps = [
    {
      num: '1',
      title: 'Open Google AI Studio',
      desc: 'Sign in with your Google account and visit the API Keys page.',
      link: 'https://aistudio.google.com/apikey',
      linkLabel: 'Open aistudio.google.com/apikey',
    },
    {
      num: '2',
      title: 'Create a free API key',
      desc: 'Click "Create API key", pick any project, and copy the key string that starts with AIza… or AQ….',
    },
    {
      num: '3',
      title: 'Paste it inside the API Key Scanner',
      desc: 'Gemini reads messy handwriting and heavily blurred scans directly from your browser. Only a masked label (e.g. AIza…9f2K) shows up in My Scans.',
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="How to create a Gemini API key"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="weav-card w-full max-w-md p-6 text-espresso"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-[22px] font-medium tracking-[-0.02em] text-espresso">
                  How to get a Gemini API key
                </h2>
                <p className="mt-1 text-[13.5px] text-espresso-muted">
                  Takes about 30 seconds and is free to start.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-espresso-muted hover:bg-stone-soft hover:text-espresso"
                aria-label="Close guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-4">
              {steps.map((s) => (
                <li key={s.num} className="flex gap-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blush font-mono text-[12px] font-semibold text-cobalt">
                    {s.num}
                  </span>
                  <div className="space-y-1">
                    <p className="text-[14px] font-medium text-espresso">{s.title}</p>
                    <p className="text-[13px] leading-relaxed text-espresso-muted">{s.desc}</p>
                    {s.link && (
                      <a
                        href={s.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 pt-0.5 text-[12.5px] font-medium text-cobalt hover:underline"
                      >
                        {s.linkLabel} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            {/* Free Scanner fallback callout */}
            <div className="mt-5 rounded-[14px] border border-cobalt/15 bg-blush-soft/75 p-3.5">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-espresso">
                    Don&apos;t want to set up a key?
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-espresso-muted">
                    Use the <strong className="font-medium text-espresso">Free Scanner</strong> —
                    scan printed PDFs and paste broken code right in your browser while files stay
                    private on your device.
                  </p>
                  {onOpenNoKey && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenNoKey();
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-cobalt hover:underline"
                    >
                      Open Free Scanner <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-hairline pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[10px] bg-cobalt px-4 py-2 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
