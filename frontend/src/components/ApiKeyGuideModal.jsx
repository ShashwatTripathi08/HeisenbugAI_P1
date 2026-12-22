import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';

export default function ApiKeyGuideModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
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
      title: 'Paste it here',
      desc: 'Every output is generated using the key you enter. We record only a short masked version (e.g. AIza…9f2K) inside your History page so you know which key you used.',
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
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
                <h2 className="font-display text-[20px] font-medium tracking-[-0.025em] text-espresso">How to get a Gemini API key</h2>
                <p className="mt-1 text-[13.5px] text-espresso-muted">Takes about 30 seconds and is free to start.</p>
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

            <div className="mt-6 flex justify-end border-t border-hairline pt-4">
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
