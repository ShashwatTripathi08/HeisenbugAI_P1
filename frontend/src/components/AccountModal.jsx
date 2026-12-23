import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';

export default function AccountModal({ open, onClose }) {
  const [mode, setMode] = useState('signin');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    setNote('');
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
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
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Account sign in preview"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="weav-card w-full max-w-sm p-6 text-espresso"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[20px] font-semibold tracking-[-0.025em] text-espresso">
                  {mode === 'signin' ? 'Sign in' : 'Create account'}
                </h2>
                <p className="mt-0.5 text-[13px] text-espresso-muted">
                  Optional cloud sync preview — local mode needs no account.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-espresso-muted hover:bg-stone-soft hover:text-espresso"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 rounded-xl bg-stone-soft p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setNote('');
                }}
                className={`rounded-lg py-1.5 text-[13px] font-medium transition-all ${
                  mode === 'signin' ? 'bg-white text-espresso shadow-xs' : 'text-espresso-muted hover:text-espresso'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setNote('');
                }}
                className={`rounded-lg py-1.5 text-[13px] font-medium transition-all ${
                  mode === 'signup' ? 'bg-white text-espresso shadow-xs' : 'text-espresso-muted hover:text-espresso'
                }`}
              >
                Sign up
              </button>
            </div>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setNote('Preview only — cloud accounts are not enabled yet. Your scan history already saves locally in this browser.');
              }}
            >
              <input
                type="email"
                required
                placeholder="Email address"
                autoComplete="email"
                className="h-10 w-full rounded-[10px] border border-hairline bg-stone-soft px-3 text-[13.5px] text-espresso outline-none transition-colors focus:border-cobalt focus:bg-white"
              />
              <input
                type="password"
                required
                placeholder="Password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="h-10 w-full rounded-[10px] border border-hairline bg-stone-soft px-3 text-[13.5px] text-espresso outline-none transition-colors focus:border-cobalt focus:bg-white"
              />
              <button
                type="submit"
                className="h-10 w-full rounded-[10px] bg-cobalt text-[13.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
              >
                {mode === 'signin' ? 'Continue' : 'Create account'}
              </button>
            </form>

            {note ? (
              <div className="mt-3.5 flex items-start gap-2 rounded-[10px] bg-blush-soft p-2.5 text-[12px] leading-relaxed text-espresso">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                <span>{note}</span>
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-3.5 text-[12px] text-espresso-muted">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cobalt" />
                <span>Everything works right now without signing in.</span>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
