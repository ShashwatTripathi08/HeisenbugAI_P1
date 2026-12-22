import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function AccountModal({ open, onClose }) {
  const [mode, setMode] = useState('signin');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    setNote('');
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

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
            aria-label="Account sign in preview"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="tool-card w-full max-w-sm rounded-2xl p-6"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-[18px] font-semibold text-ink">
                  {mode === 'signin' ? 'Sign in' : 'Create account'}
                </h2>
                <p className="mt-0.5 text-[13px] text-ink-3">Sync scans across devices (coming with backend).</p>
              </div>
              <button type="button" onClick={onClose} className="rounded-lg p-1 text-ink-3 hover:bg-muted hover:text-ink" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 rounded-xl bg-muted p-1">
              <button
                type="button"
                onClick={() => { setMode('signin'); setNote(''); }}
                className={`rounded-lg py-1.5 text-[13px] font-medium ${mode === 'signin' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2'}`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setNote(''); }}
                className={`rounded-lg py-1.5 text-[13px] font-medium ${mode === 'signup' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2'}`}
              >
                Sign up
              </button>
            </div>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setNote('Preview only — accounts will connect once the backend is added.');
              }}
            >
              <input
                type="email"
                required
                placeholder="Email address"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] outline-none focus:border-accent"
              />
              <input
                type="password"
                required
                placeholder="Password"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] outline-none focus:border-accent"
              />
              <button type="submit" className="h-10 w-full rounded-xl bg-accent text-[13.5px] font-medium text-white hover:bg-accent-hover">
                {mode === 'signin' ? 'Continue' : 'Create account'}
              </button>
            </form>

            {note && <p className="mt-3 text-[12.5px] text-ink-2">{note}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
