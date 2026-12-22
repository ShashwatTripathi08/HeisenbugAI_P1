import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Play, Sun, User } from 'lucide-react';
import ToolHome, { maskApiKey } from './components/ToolHome.jsx';
import TutorialTour from './components/TutorialTour.jsx';
import ApiKeyGuideModal from './components/ApiKeyGuideModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import BrandLogo from './components/ui/BrandLogo.jsx';
import PersonalHistory from './pages/PersonalHistory.jsx';
import WhyUs from './pages/WhyUs.jsx';
import { SAMPLES } from './data/samples.js';

const STORAGE_THEME = 'hb_clean_theme';
const STORAGE_SCANS = 'hb_clean_scans';
const STORAGE_SEARCHES = 'hb_clean_searches';
const STORAGE_KEY = 'hb_clean_apikey';

function seedScans() {
  return [
    { ...SAMPLES['c-pointers'], runId: 's-1', timestamp: 'Today, 14:12', apiKeyUsed: 'AIza…9f2K' },
    { ...SAMPLES['java-oop'], runId: 's-2', timestamp: 'Yesterday, 21:05', apiKeyUsed: 'AQ.x…4m1P' },
    { ...SAMPLES['python-recursion'], runId: 's-3', timestamp: 'Dec 19, 18:40', apiKeyUsed: 'AIza…9f2K' },
  ];
}

function seedSearches() {
  return [
    { term: 'pointers', when: 'Today' },
    { term: 'Java', when: 'Yesterday' },
  ];
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem(STORAGE_THEME) || 'light'; } catch { return 'light'; }
  });
  const [page, setPage] = useState('tool');
  const [apiKey, setApiKey] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) || ''; } catch { return ''; }
  });
  const [scans, setScans] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SCANS);
      return raw ? JSON.parse(raw) : seedScans();
    } catch { return seedScans(); }
  });
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SEARCHES);
      return raw ? JSON.parse(raw) : seedSearches();
    } catch { return seedSearches(); }
  });
  const [reopenedResult, setReopenedResult] = useState(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [keyGuideOpen, setKeyGuideOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_THEME, theme); } catch {}
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_SCANS, JSON.stringify(scans.slice(0, 40))); } catch {}
  }, [scans]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_SEARCHES, JSON.stringify(searchHistory.slice(0, 20))); } catch {}
  }, [searchHistory]);

  useEffect(() => {
    try {
      if (apiKey) localStorage.setItem(STORAGE_KEY, apiKey);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [apiKey]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__hbCleanToast);
    window.__hbCleanToast = window.setTimeout(() => setToast(null), 2400);
  };

  const activeKeyMasked = apiKey.trim() ? maskApiKey(apiKey) : 'Demo key';

  const handleRunComplete = (result, usedKeyMasked) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setScans((prev) => [
      { ...result, runId: `s-${Date.now()}`, timestamp: `Today, ${time}`, apiKeyUsed: usedKeyMasked },
      ...prev,
    ]);
  };

  const handleStartTutorial = () => {
    if (page !== 'tool') setPage('tool');
    window.setTimeout(() => setTourOpen(true), 80);
  };

  const handleAddSearch = (term) => {
    setSearchHistory((prev) => [
      { term, when: 'Just now' },
      ...prev.filter((item) => item.term.toLowerCase() !== term.toLowerCase()),
    ]);
  };

  const go = (id) => {
    setPage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => go('tool')}
              className="flex items-center gap-2.5 text-[15.5px] font-bold tracking-[-0.02em] text-ink"
            >
              <BrandLogo size={30} />
              <span>Heisenbug</span>
            </button>

            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {[
                { id: 'tool', label: 'Tool' },
                { id: 'why', label: 'Why Us' },
                { id: 'history', label: 'History', tour: 'history' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-tour={item.tour}
                  onClick={() => go(item.id)}
                  className={`relative rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                    page === item.id
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-2 hover:bg-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartTutorial}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-ink-2 hover:bg-muted hover:text-ink sm:inline-flex"
            >
              <Play className="h-3 w-3 fill-current" /> Tutorial
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-2 hover:bg-muted hover:text-ink"
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-[13px] font-medium text-canvas hover:opacity-90"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign in</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pb-20 pt-10 sm:px-6 sm:pt-12">
        {page === 'tool' && (
          <motion.div key="tool" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <ToolHome
              apiKey={apiKey}
              onApiKeyChange={setApiKey}
              onOpenKeyGuide={() => setKeyGuideOpen(true)}
              onStartTutorial={handleStartTutorial}
              onRunComplete={handleRunComplete}
              initialResult={reopenedResult}
              onToast={showToast}
            />
          </motion.div>
        )}

        {page === 'why' && (
          <motion.div key="why" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <WhyUs />
          </motion.div>
        )}

        {page === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <PersonalHistory
              scans={scans}
              searchHistory={searchHistory}
              activeKeyMasked={activeKeyMasked}
              onAddSearch={handleAddSearch}
              onClearSearches={() => { setSearchHistory([]); showToast('Cleared search history'); }}
              onOpenScan={(scan) => {
                setReopenedResult(scan);
                go('tool');
              }}
              onDeleteScan={(runId) => {
                setScans((prev) => prev.filter((s) => s.runId !== runId));
                showToast('Removed scan');
              }}
            />
          </motion.div>
        )}
      </main>

      {/* Requested Disclaimer Banner Above Footer */}
      <div className="no-print border-t border-line bg-muted/50">
        <div className="mx-auto max-w-[1040px] px-4 py-4 text-center text-[13px] text-ink-2 sm:px-6">
          We&apos;re working on adding our own API keys, but at the moment we can&apos;t afford to cover them—so you need to provide your own free Gemini API key {page === 'tool' ? 'above' : 'on the Tool page'}.{' '}
          <button type="button" onClick={() => setKeyGuideOpen(true)} className="font-medium text-accent hover:underline">
            Learn how to get one
          </button>
          .
        </div>
      </div>

      {/* Branded 3-Column Footer */}
      <footer className="no-print border-t border-line bg-surface">
        <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-[15px] font-bold tracking-[-0.02em] text-ink">
                <BrandLogo size={26} />
                <span>Heisenbug</span>
              </div>
              <p className="max-w-[34ch] text-[13px] leading-relaxed text-ink-2">
                Clean, copy-ready notes from scanned programming PDFs—powered by your Gemini API key.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Product</p>
              <ul className="space-y-2 text-[13.5px] text-ink-2">
                <li><button type="button" onClick={() => go('tool')} className="hover:text-ink">PDF Tool</button></li>
                <li><button type="button" onClick={() => go('why')} className="hover:text-ink">Why Us</button></li>
                <li><button type="button" onClick={() => go('history')} className="hover:text-ink">Your History</button></li>
                <li><button type="button" onClick={handleStartTutorial} className="hover:text-ink">Quick Tutorial</button></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Links</p>
              <ul className="space-y-2 text-[13.5px] text-ink-2">
                <li><a href="https://github.com/ShashwatTripathi08/Heisenbug_agent" target="_blank" rel="noreferrer" className="hover:text-ink">GitHub Repo</a></li>
                <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="hover:text-ink">Google AI Studio</a></li>
                <li><a href="https://linkedin.com/in/shashwat-tripathi" target="_blank" rel="noreferrer" className="hover:text-ink">LinkedIn</a></li>
                <li><a href="https://instagram.com/shashwat.tripathi18" target="_blank" rel="noreferrer" className="hover:text-ink">Instagram</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-[12px] text-ink-3">
            <span>Created by Shashwat Tripathi · Ziro.Digital Hackathon 2026</span>
            <span className="font-mono">v2.0 frontend</span>
          </div>
        </div>
      </footer>

      <TutorialTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onOpenKeyGuide={() => setKeyGuideOpen(true)}
      />
      <ApiKeyGuideModal open={keyGuideOpen} onClose={() => setKeyGuideOpen(false)} />
      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-canvas shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
