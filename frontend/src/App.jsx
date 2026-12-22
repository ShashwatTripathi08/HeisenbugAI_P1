import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import WeavHome, { maskApiKey } from './components/WeavHome.jsx';
import TutorialTour from './components/TutorialTour.jsx';
import ApiKeyGuideModal from './components/ApiKeyGuideModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import BrandLogo from './components/ui/BrandLogo.jsx';
import PersonalHistory from './pages/PersonalHistory.jsx';
import WhyUs from './pages/WhyUs.jsx';
import { SAMPLES } from './data/samples.js';

const STORAGE_SCANS = 'hb_weav_scans';
const STORAGE_SEARCHES = 'hb_weav_searches';
const STORAGE_KEY = 'hb_weav_apikey';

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
    window.clearTimeout(window.__hbWeavToast);
    window.__hbWeavToast = window.setTimeout(() => setToast(null), 2400);
  };

  const activeKeyMasked = apiKey.trim() ? maskApiKey(apiKey) : 'Demo key';

  const handleRunComplete = (result, usedKeyMasked) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setScans((prev) => [
      { ...result, runId: `s-${Date.now()}`, timestamp: `Today, ${time}`, apiKeyUsed: usedKeyMasked },
      ...prev,
    ]);
  };

  const go = (id) => {
    setPage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTutorial = () => {
    if (page !== 'tool') setPage('tool');
    window.setTimeout(() => setTourOpen(true), 120);
  };

  const handleAddSearch = (term) => {
    setSearchHistory((prev) => [
      { term, when: 'Just now' },
      ...prev.filter((item) => item.term.toLowerCase() !== term.toLowerCase()),
    ]);
  };

  return (
    <div className="flex min-h-screen flex-col bg-cobalt text-espresso">
      {/* Seamless Weav-style cobalt top bar */}
      <header className="no-print bg-cobalt px-5 text-white sm:px-10 lg:px-16">
        <div className="mx-auto flex h-[82px] max-w-[1200px] items-center justify-between gap-4">
          <button type="button" onClick={() => go('tool')} className="shrink-0">
            <BrandLogo tone="light" size={24} />
          </button>

          <nav className="hidden items-center gap-7 text-[15px] font-normal md:flex" aria-label="Main navigation">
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
                className={`transition-colors ${page === item.id ? 'font-medium text-blush' : 'text-white/90 hover:text-white'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="hidden text-[15px] font-normal text-white/90 hover:text-white sm:inline"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                if (page !== 'tool') go('tool');
                setTimeout(() => document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }), 80);
              }}
              className="inline-flex h-[40px] items-center rounded-[12px] bg-blush px-4 text-[14.5px] font-medium text-cobalt transition-opacity hover:opacity-95"
            >
              Try free
            </button>
          </div>
        </div>

        {/* Compact mobile nav row */}
        <div className="flex items-center justify-center gap-6 border-t border-white/15 py-2.5 text-[14px] md:hidden">
          {[
            { id: 'tool', label: 'Tool' },
            { id: 'why', label: 'Why Us' },
            { id: 'history', label: 'History' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={page === item.id ? 'font-medium text-blush' : 'text-white/85'}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {page === 'tool' && (
          <motion.div key="tool" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <WeavHome
              apiKey={apiKey}
              onApiKeyChange={setApiKey}
              onOpenKeyGuide={() => setKeyGuideOpen(true)}
              onStartTutorial={handleStartTutorial}
              onRunComplete={handleRunComplete}
              initialResult={reopenedResult}
              onNavigate={go}
              onToast={showToast}
            />
          </motion.div>
        )}

        {page === 'why' && (
          <motion.div key="why" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <WhyUs onGoTool={() => go('tool')} />
          </motion.div>
        )}

        {page === 'history' && (
          <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <PersonalHistory
              scans={scans}
              searchHistory={searchHistory}
              activeKeyMasked={activeKeyMasked}
              onAddSearch={handleAddSearch}
              onClearSearches={() => { setSearchHistory([]); showToast('Cleared search history'); }}
              onOpenScan={(scan) => {
                setReopenedResult(scan);
                go('tool');
                setTimeout(() => document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }), 100);
              }}
              onDeleteScan={(runId) => {
                setScans((prev) => prev.filter((s) => s.runId !== runId));
                showToast('Removed scan');
              }}
            />
          </motion.div>
        )}
      </main>

      {/* Signature Weav White Rounded-Top Pre-Footer CTA + Disclaimer + 4-Col Footer */}
      <div className={`no-print ${page === 'tool' ? 'bg-espresso' : 'bg-stone-bg'} pt-6`}>
        <footer className="rounded-t-[24px] bg-white px-5 pb-12 pt-16 text-espresso sm:px-10 lg:px-16">
          <div className="mx-auto max-w-[1200px]">
            {/* Pre-footer callout */}
            <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-14 md:flex-row md:items-end">
              <div>
                <h2 className="weav-display max-w-[18ch] text-[clamp(2.2rem,4.5vw,3.75rem)] text-cobalt">
                  You&apos;ve seen how it works. Now clean up your notes.
                </h2>
                <p className="mt-4 max-w-[56ch] text-[15px] text-espresso-muted">
                  We&apos;re working on adding our own API keys, but at the moment we can&apos;t afford to cover them—so you need to provide your own free Gemini API key.{' '}
                  <button type="button" onClick={() => setKeyGuideOpen(true)} className="font-medium text-cobalt underline underline-offset-4">
                    How to get one
                  </button>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  go('tool');
                  setTimeout(() => document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' }), 100);
                }}
                className="inline-flex h-[48px] shrink-0 items-center gap-2 rounded-[12px] bg-cobalt px-6 text-[15px] font-medium text-white hover:bg-cobalt-dark"
              >
                Open PDF tool <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* 4-column footer matching weav.com */}
            <div className="grid grid-cols-2 gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
              <div className="col-span-2 md:col-span-1">
                <BrandLogo tone="dark" size={22} />
                <p className="mt-3 max-w-[28ch] text-[13.5px] leading-relaxed text-espresso-muted">
                  Clean, copy-ready notes from scanned engineering PDFs.
                </p>
              </div>

              <div className="space-y-2.5 text-[14.5px]">
                <p className="text-[13px] font-medium text-espresso-muted">Product</p>
                <ul className="space-y-2">
                  <li><button type="button" onClick={() => go('tool')} className="hover:text-cobalt">PDF Tool</button></li>
                  <li><button type="button" onClick={() => go('why')} className="hover:text-cobalt">Why Us</button></li>
                  <li><button type="button" onClick={() => go('history')} className="hover:text-cobalt">Your History</button></li>
                </ul>
              </div>

              <div className="space-y-2.5 text-[14.5px]">
                <p className="text-[13px] font-medium text-espresso-muted">Resources</p>
                <ul className="space-y-2">
                  <li><button type="button" onClick={handleStartTutorial} className="hover:text-cobalt">Tutorial</button></li>
                  <li><button type="button" onClick={() => setKeyGuideOpen(true)} className="hover:text-cobalt">API Key Guide</button></li>
                  <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="hover:text-cobalt">Google AI Studio</a></li>
                </ul>
              </div>

              <div className="space-y-2.5 text-[14.5px]">
                <p className="text-[13px] font-medium text-espresso-muted">Creator</p>
                <ul className="space-y-2">
                  <li><a href="https://github.com/ShashwatTripathi08/Heisenbug_agent" target="_blank" rel="noreferrer" className="hover:text-cobalt">GitHub</a></li>
                  <li><a href="https://linkedin.com/in/shashwat-tripathi" target="_blank" rel="noreferrer" className="hover:text-cobalt">LinkedIn</a></li>
                  <li><a href="https://instagram.com/shashwat.tripathi18" target="_blank" rel="noreferrer" className="hover:text-cobalt">Instagram</a></li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pr-14 pt-6 text-[13px] text-espresso-muted">
              <span>Built by Shashwat Tripathi</span>
              <span>© 2026 Heisenbug · Ziro.Digital Hackathon</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating circular dark launcher echoing weav.com — opens the animated tutorial anytime */}
      <button
        type="button"
        onClick={handleStartTutorial}
        title="Start quick tutorial"
        aria-label="Start quick tutorial"
        className="no-print fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-espresso text-white shadow-[0_16px_40px_rgba(38,35,32,0.32)] transition-transform hover:scale-105"
      >
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </button>

      <TutorialTour open={tourOpen} onClose={() => setTourOpen(false)} onOpenKeyGuide={() => setKeyGuideOpen(true)} />
      <ApiKeyGuideModal open={keyGuideOpen} onClose={() => setKeyGuideOpen(false)} />
      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-espresso px-5 py-2.5 text-[13px] font-medium text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
