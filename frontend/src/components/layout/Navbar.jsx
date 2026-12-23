import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  FileCode2,
  GitCompareArrows,
  History,
  KeyRound,
  Menu,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo.jsx';

const STUDIO_LINKS = [
  {
    id: 'no-key',
    label: 'Free Scanner',
    desc: 'Scan printed PDFs & paste code with no API key',
    icon: Sparkles,
    badge: 'Free',
  },
  {
    id: 'tool',
    label: 'API Key Scanner',
    desc: 'Connect Gemini for messy handwriting & blurry notes',
    icon: KeyRound,
    badge: 'Gemini',
  },
  {
    id: 'diff',
    label: 'Fix & Compare',
    desc: 'Toggle repair rules and inspect side-by-side diffs',
    icon: GitCompareArrows,
  },
  {
    id: 'cheat-sheets',
    label: 'Study Sheets',
    desc: 'Quick C, C++, Java, Python, JS & SQL guides',
    icon: BookOpen,
  },
];

const NAV_LINKS = [
  { id: 'history', label: 'My Scans', tour: 'history' },
  { id: 'why', label: 'About' },
  { id: 'docs', label: 'Help' },
];

export default function Navbar({
  page,
  onNavigate,
  onOpenCommandPalette,
  onOpenAccount,
  onMobileMenuChange,
  scanCount = 0,
}) {
  const [studioOpen, setStudioOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [logoHovered, setLogoHovered] = useState(false);
  const dropdownRef = useRef(null);
  const isStudioActive = STUDIO_LINKS.some((t) => t.id === page);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
  }, [mobileOpen, onMobileMenuChange]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setStudioOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setStudioOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleGo = (id) => {
    setStudioOpen(false);
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`no-print sticky top-0 z-40 bg-cobalt text-white transition-all duration-200 ${
        scrolled
          ? 'border-b border-white/15 shadow-[0_8px_28px_rgba(25,66,194,0.28)]'
          : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[78px] max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-10 lg:px-16">
        {/* Left: Enlarged BrandLogo with gentle spring scale + 15° lattice wiggle on hover */}
        <motion.button
          type="button"
          onClick={() => handleGo('home')}
          onHoverStart={() => setLogoHovered(true)}
          onHoverEnd={() => setLogoHovered(false)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="group shrink-0 rounded-lg focus-visible:outline-blush"
          aria-label="Go to heisenbug home"
        >
          <motion.span
            className="inline-flex items-center [&_svg]:transition-transform [&_svg]:duration-300"
            animate={logoHovered ? { rotate: [0, -8, 15, -4, 0] } : { rotate: 0 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            style={{ transformOrigin: '14px 50%' }}
          >
            <BrandLogo tone="light" size={28} wordClass="text-[22px]" />
          </motion.span>
        </motion.button>

        {/* Center: Desktop Nav with fluid layoutId hover pill */}
        <nav
          className="hidden items-center gap-0.5 lg:flex"
          aria-label="Main navigation"
          onMouseLeave={() => setHoveredNav(null)}
        >
          {/* Studio dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setStudioOpen((v) => !v)}
              onMouseEnter={() => setHoveredNav('studio')}
              aria-expanded={studioOpen}
              aria-haspopup="menu"
              data-tour="tools-nav"
              className={`relative inline-flex items-center gap-1 rounded-[10px] px-3.5 py-2 text-[14.5px] transition-colors focus-visible:outline-blush ${
                isStudioActive || studioOpen
                  ? 'font-medium text-blush'
                  : 'text-white/92 hover:text-white'
              }`}
            >
              {(hoveredNav === 'studio' || (!hoveredNav && (isStudioActive || studioOpen))) && (
                <motion.span
                  layoutId="nav-hover-bg"
                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  className="absolute inset-0 -z-0 rounded-[10px] bg-white/14"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1">
                Studio
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    studioOpen ? 'rotate-180 text-blush' : 'opacity-80'
                  }`}
                />
              </span>
            </button>

            <AnimatePresence>
              {studioOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute left-0 top-[calc(100%+10px)] w-[332px] rounded-[18px] border border-hairline bg-white p-2 text-espresso shadow-[0_24px_64px_rgba(38,35,32,0.22)]"
                >
                  <div className="px-3 pb-1.5 pt-2">
                    <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-espresso-muted">
                      Study Studio
                    </p>
                  </div>
                  {STUDIO_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = page === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleGo(item.id)}
                        className={`group flex w-full items-start gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors ${
                          active ? 'bg-blush-soft' : 'hover:bg-stone-soft'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                            active
                              ? 'bg-cobalt text-white'
                              : 'bg-stone-soft text-cobalt group-hover:bg-blush/65'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-espresso">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wide ${
                                  item.badge === 'Free'
                                    ? 'bg-blush text-cobalt'
                                    : 'bg-cobalt/10 text-cobalt'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-snug text-espresso-muted">
                            {item.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                  <div className="mt-1.5 flex items-center justify-between border-t border-hairline px-3 pb-1.5 pt-2.5">
                    <span className="text-[11.5px] text-espresso-muted">No API key? Start free.</span>
                    <button
                      type="button"
                      onClick={() => handleGo('no-key')}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-cobalt hover:underline"
                    >
                      Open <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {NAV_LINKS.map((item) => {
            const active = page === item.id;
            const showHighlight = hoveredNav === item.id || (!hoveredNav && active);
            return (
              <button
                key={item.id}
                type="button"
                data-tour={item.tour}
                onMouseEnter={() => setHoveredNav(item.id)}
                onClick={() => handleGo(item.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[14.5px] transition-colors focus-visible:outline-blush ${
                  active ? 'font-medium text-blush' : 'text-white/92 hover:text-white'
                }`}
              >
                {showHighlight && (
                  <motion.span
                    layoutId="nav-hover-bg"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 -z-0 rounded-[10px] bg-white/14"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {item.label}
                  {item.id === 'history' && scanCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none ${
                        active ? 'bg-blush text-cobalt' : 'bg-white/18 text-white/95'
                      }`}
                    >
                      {scanCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right: Search saved scans pill (no Ctrl K badge!) + Sign in + Start Free CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Search saved scans"
            className="hidden h-[36px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 text-[13px] text-white/85 backdrop-blur-xs transition-colors hover:border-white/40 hover:bg-white/16 hover:text-white focus-visible:outline-blush md:inline-flex"
          >
            <Search className="h-3.5 w-3.5 shrink-0 opacity-85" />
            <span className="whitespace-nowrap text-white/80">Search saved scans…</span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="hidden rounded-[10px] px-2.5 py-1.5 text-[14.5px] font-normal text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-blush sm:inline-flex"
          >
            Sign in
          </button>

          <button
            type="button"
            data-tour="nokey"
            onClick={() => handleGo('no-key')}
            className="hidden h-[40px] items-center gap-1.5 rounded-[12px] bg-blush px-4 text-[14px] font-semibold text-cobalt shadow-[0_6px_18px_rgba(25,66,194,0.18)] transition-transform hover:scale-[1.02] hover:opacity-95 focus-visible:outline-white sm:inline-flex"
          >
            Start Free
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {/* Compact mobile controls */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Search saved scans"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/20 bg-white/10 text-white hover:bg-white/18 md:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/20 bg-white/10 text-white hover:bg-white/18 lg:hidden"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-white/15 bg-cobalt-dark lg:hidden"
          >
            <div className="mx-auto max-w-[1200px] space-y-5 px-5 py-5 sm:px-10">
              <div>
                <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-blush/85">
                  Studio
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {STUDIO_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = page === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleGo(item.id)}
                        className={`flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'bg-blush text-cobalt'
                            : 'bg-white/8 text-white hover:bg-white/14'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 text-[14px] font-medium">
                            {item.label}
                            {item.badge && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                                  active
                                    ? 'bg-cobalt text-white'
                                    : 'bg-blush/20 text-blush'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </span>
                          <span
                            className={`block truncate text-[12px] ${
                              active ? 'text-cobalt/80' : 'text-white/70'
                            }`}
                          >
                            {item.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 border-t border-white/12 pt-4 sm:grid-cols-4">
                {[
                  { id: 'home', label: 'Home', icon: FileCode2 },
                  { id: 'history', label: `My Scans (${scanCount})`, icon: History },
                  { id: 'why', label: 'About', icon: Sparkles },
                  { id: 'docs', label: 'Help', icon: BookOpen },
                ].map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleGo(item.id)}
                      className={`rounded-[10px] px-3 py-2 text-left text-[14px] font-medium transition-colors ${
                        active
                          ? 'bg-white/18 text-blush'
                          : 'text-white/90 hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-white/12 pt-4">
                <button
                  type="button"
                  onClick={() => handleGo('no-key')}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-blush px-4 text-[14px] font-semibold text-cobalt"
                >
                  Start Free <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAccount();
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-[12px] border border-white/25 px-4 text-[14px] font-medium text-white hover:bg-white/10"
                >
                  Sign in
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
