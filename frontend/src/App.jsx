import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import Lenis from 'lenis';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import CommandPalette from './components/layout/CommandPalette.jsx';
import TutorialTour from './components/TutorialTour.jsx';
import ApiKeyGuideModal from './components/ApiKeyGuideModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import HomePage from './pages/HomePage.jsx';
import ToolPage from './pages/ToolPage.jsx';
import NoKeyStudioPage from './pages/NoKeyStudioPage.jsx';
import DiffPlaygroundPage from './pages/DiffPlaygroundPage.jsx';
import CheatSheetsPage from './pages/CheatSheetsPage.jsx';
import PersonalHistory from './pages/PersonalHistory.jsx';
import WhyUs from './pages/WhyUs.jsx';
import DocsPage from './pages/DocsPage.jsx';
import { SAMPLES } from './data/samples.js';

const STORAGE_SCANS = 'hb_weav_scans';
const STORAGE_KEY = 'hb_weav_apikey';

const VALID_PAGES = new Set([
  'home',
  'tool',
  'no-key',
  'diff',
  'cheat-sheets',
  'history',
  'why',
  'docs',
]);

function maskApiKey(key = '') {
  const k = key.trim();
  if (!k) return 'Free Mode';
  if (k.length <= 8) return `${k.slice(0, 2)}…${k.slice(-2)}`;
  return `${k.slice(0, 4)}…${k.slice(-4)}`;
}

function getPageFromHash() {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (!raw) return 'home';
  return VALID_PAGES.has(raw) ? raw : 'home';
}

function seedScans() {
  return [
    {
      ...SAMPLES['c-pointers'],
      runId: 's-1',
      timestamp: 'Today, 14:12',
      apiKeyUsed: 'Free Mode',
    },
    {
      ...SAMPLES['java-oop'],
      runId: 's-2',
      timestamp: 'Yesterday, 21:05',
      apiKeyUsed: 'AIza…9f2K',
    },
    {
      ...SAMPLES['python-recursion'],
      runId: 's-3',
      timestamp: 'Dec 19, 18:40',
      apiKeyUsed: 'AQ.x…4m1P',
    },
  ];
}

export default function App() {
  const [page, setPage] = useState(() => getPageFromHash());
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [scans, setScans] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SCANS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return seedScans();
    } catch {
      return seedScans();
    }
  });
  const [reopenedResult, setReopenedResult] = useState(null);
  const [diffSeed, setDiffSeed] = useState({ code: '', lang: 'auto' });
  const [tourOpen, setTourOpen] = useState(false);
  const [keyGuideOpen, setKeyGuideOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const lenisRef = useRef(null);

  // Silky Lenis smooth scroll (disabled automatically under prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = null;
    let lenis = null;
    try {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;
      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    } catch {
      lenisRef.current = null;
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (lenis) lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis background scroll whenever a modal overlay is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paletteOpen || keyGuideOpen || accountOpen || tourOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paletteOpen, keyGuideOpen, accountOpen, tourOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCANS, JSON.stringify(scans.slice(0, 40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [scans]);

  useEffect(() => {
    try {
      if (apiKey) localStorage.setItem(STORAGE_KEY, apiKey);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [apiKey]);

  // Sync page state with browser hash (back/forward navigation & direct links)
  useEffect(() => {
    const syncFromHash = () => {
      const next = getPageFromHash();
      setPage(next);
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Global Cmd/Ctrl+K shortcut opens Search Saved Scans palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__hbWeavToast);
    window.__hbWeavToast = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const scrollToTopSmooth = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.5 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const go = useCallback(
    (id, options = {}) => {
      const target = VALID_PAGES.has(id) ? id : 'home';
      setPage(target);
      const nextHash = `#/${target}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      if (!options.skipScroll) {
        scrollToTopSmooth();
      }
    },
    [scrollToTopSmooth]
  );

  const activeKeyMasked = apiKey.trim() ? maskApiKey(apiKey) : 'Demo key';

  const handleRunComplete = useCallback((result, usedKeyMasked) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setScans((prev) => [
      {
        ...result,
        runId: `s-${Date.now()}`,
        timestamp: `Today, ${time}`,
        apiKeyUsed: usedKeyMasked || 'Free Mode',
      },
      ...prev,
    ]);
  }, []);

  const handleSelectSample = useCallback(
    (sampleId) => {
      const sample = SAMPLES[sampleId];
      if (!sample) return;
      setReopenedResult({ ...sample, _reopenAt: Date.now() });
      go('tool');
      showToast(`Loaded sample: ${sample.fileName}`);
      window.setTimeout(() => {
        const el = document.getElementById('studio');
        if (el) {
          if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -84, duration: 0.65 });
          else el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 140);
    },
    [go, showToast]
  );

  const handleOpenScan = useCallback(
    (scan) => {
      setReopenedResult({ ...scan, _reopenAt: Date.now() });
      go('tool');
      window.setTimeout(() => {
        const el = document.getElementById('studio');
        if (el) {
          if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -84, duration: 0.65 });
          else el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 140);
    },
    [go]
  );

  const handleDeleteScan = useCallback(
    (runId) => {
      setScans((prev) => prev.filter((s) => s.runId !== runId));
      showToast('Removed scan');
    },
    [showToast]
  );

  const handleStartTutorial = useCallback(() => {
    if (page !== 'tool') go('tool', { skipScroll: true });
    window.setTimeout(() => setTourOpen(true), 180);
  }, [page, go]);

  const handleOpenRulePlayground = useCallback(() => {
    const seed = SAMPLES['c-pointers'];
    setDiffSeed({
      code: seed?.rawOcr || '',
      lang: 'C',
    });
    go('diff');
    showToast('Opened Fix & Compare');
  }, [go, showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-cobalt text-espresso">
      <Navbar
        page={page}
        onNavigate={go}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onMobileMenuChange={setMobileMenuOpen}
        scanCount={scans.length}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {page === 'home' && (
              <HomePage
                onNavigate={go}
                onStartTutorial={handleStartTutorial}
                onOpenKeyGuide={() => setKeyGuideOpen(true)}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                onSelectSample={handleSelectSample}
              />
            )}

            {page === 'tool' && (
              <ToolPage
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                onOpenKeyGuide={() => setKeyGuideOpen(true)}
                onStartTutorial={handleStartTutorial}
                onRunComplete={handleRunComplete}
                initialResult={reopenedResult}
                onToast={showToast}
                onNavigate={go}
              />
            )}

            {page === 'no-key' && (
              <NoKeyStudioPage
                onRunComplete={handleRunComplete}
                onToast={showToast}
                onNavigate={go}
              />
            )}

            {page === 'diff' && (
              <DiffPlaygroundPage
                onToast={showToast}
                initialCode={diffSeed.code}
                initialLang={diffSeed.lang}
              />
            )}

            {page === 'cheat-sheets' && (
              <CheatSheetsPage
                onToast={showToast}
                onOpenInDiff={(code, lang) => {
                  setDiffSeed({ code, lang });
                  go('diff');
                }}
              />
            )}

            {page === 'history' && (
              <PersonalHistory
                scans={scans}
                activeKeyMasked={activeKeyMasked}
                onOpenScan={handleOpenScan}
                onDeleteScan={handleDeleteScan}
              />
            )}

            {page === 'why' && <WhyUs onNavigate={go} />}

            {page === 'docs' && (
              <DocsPage
                onNavigate={go}
                onOpenKeyGuide={() => setKeyGuideOpen(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        page={page}
        onNavigate={go}
        onOpenKeyGuide={() => setKeyGuideOpen(true)}
        onStartTutorial={handleStartTutorial}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      {/* Labeled floating Tour pill button (espresso + soft blush icon accent) */}
      {!mobileMenuOpen && (
        <motion.button
          type="button"
          onClick={handleStartTutorial}
          title="Take a quick guided tour"
          aria-label="Take a quick guided tour"
          whileHover={{ y: -2, scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="no-print fixed bottom-4 right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full border border-white/12 bg-espresso px-4 text-[13.5px] font-medium text-white shadow-[0_16px_40px_rgba(38,35,32,0.34)] transition-colors hover:bg-[#312d29] sm:bottom-5 sm:right-5"
        >
          <Compass className="h-4 w-4 text-blush" />
          <span>Tour</span>
        </motion.button>
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={go}
        onSelectSample={handleSelectSample}
        onStartTutorial={handleStartTutorial}
        onOpenKeyGuide={() => setKeyGuideOpen(true)}
        onOpenRulePlayground={handleOpenRulePlayground}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <TutorialTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onOpenKeyGuide={() => setKeyGuideOpen(true)}
        onNavigate={go}
      />

      <ApiKeyGuideModal
        open={keyGuideOpen}
        onClose={() => setKeyGuideOpen(false)}
        onOpenNoKey={() => go('no-key')}
      />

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
