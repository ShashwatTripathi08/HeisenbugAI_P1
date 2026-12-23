import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileCode2,
  GitCompareArrows,
  HelpCircle,
  History,
  Home,
  KeyRound,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { SAMPLES } from '../../data/samples.js';

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectSample,
  onStartTutorial,
  onOpenKeyGuide,
  onOpenRulePlayground,
  onOpenAccount,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const items = useMemo(() => {
    const pages = [
      {
        id: 'page-home',
        group: 'Studio & Pages',
        label: 'Home',
        subtitle: 'Overview and quick start',
        keywords: 'landing start overview index',
        icon: Home,
        action: () => onNavigate('home'),
      },
      {
        id: 'page-no-key',
        group: 'Studio & Pages',
        label: 'Free Scanner',
        subtitle: 'Scan printed PDFs & paste code — no API key needed',
        keywords: 'free mode scanner no key browser private tesseract pdfjs',
        icon: Sparkles,
        badge: 'Free',
        action: () => onNavigate('no-key'),
      },
      {
        id: 'page-tool',
        group: 'Studio & Pages',
        label: 'API Key Scanner',
        subtitle: 'Connect Gemini for messy handwriting & blurry notes',
        keywords: 'gemini api key pdf upload studio scan handwriting ai',
        icon: KeyRound,
        badge: 'Gemini',
        action: () => onNavigate('tool'),
      },
      {
        id: 'page-diff',
        group: 'Studio & Pages',
        label: 'Fix & Compare',
        subtitle: 'Toggle repair rules and inspect side-by-side diffs',
        keywords: 'diff compare rules playground syntax heal studio',
        icon: GitCompareArrows,
        action: () => onNavigate('diff'),
      },
      {
        id: 'page-cheat-sheets',
        group: 'Studio & Pages',
        label: 'Study Sheets',
        subtitle: 'Quick C, C++, Java, Python, JS & SQL guides',
        keywords: 'cheat sheets reference syntax guides notes study',
        icon: BookOpen,
        action: () => onNavigate('cheat-sheets'),
      },
      {
        id: 'page-history',
        group: 'Studio & Pages',
        label: 'My Scans',
        subtitle: 'Reopen saved scans from Free Mode or your API key',
        keywords: 'history past scans saved records localstorage',
        icon: History,
        action: () => onNavigate('history'),
      },
      {
        id: 'page-why',
        group: 'Studio & Pages',
        label: 'About',
        subtitle: 'Why students use Heisenbug and creator notes',
        keywords: 'why us about creator compare shashwat',
        icon: Compass,
        action: () => onNavigate('why'),
      },
      {
        id: 'page-docs',
        group: 'Studio & Pages',
        label: 'Help',
        subtitle: 'Quick guides, API key setup, FAQs & privacy',
        keywords: 'docs help documentation faq shortcuts privacy',
        icon: HelpCircle,
        action: () => onNavigate('docs'),
      },
    ];

    const sampleItems = Object.values(SAMPLES).map((sample) => ({
      id: `sample-${sample.id}`,
      group: 'Sample Scans',
      label: sample.title,
      subtitle: `${sample.language} · ${sample.fileName} · ${sample.badge}`,
      keywords: `${sample.language} ${sample.topic} ${sample.badge} sample load`,
      icon: FileCode2,
      badge: sample.language,
      action: () => onSelectSample(sample.id),
    }));

    const actions = [
      {
        id: 'act-rule-playground',
        group: 'Quick Actions',
        label: 'Open Fix & Compare with C pointer bugs',
        subtitle: 'Test individual OCR repair rules side-by-side',
        keywords: 'toggle rules repair regex playground diff',
        icon: SlidersHorizontal,
        action: onOpenRulePlayground,
      },
      {
        id: 'act-tutorial',
        group: 'Quick Actions',
        label: 'Start Guided Tour',
        subtitle: 'Walk through Free Scanner, API Key Scanner & My Scans',
        keywords: 'tour guide walkthrough help onboarding tutorial',
        icon: Compass,
        action: onStartTutorial,
      },
      {
        id: 'act-key-guide',
        group: 'Quick Actions',
        label: 'How to get a free Gemini API key',
        subtitle: 'Step-by-step setup for handwritten & blurry notes',
        keywords: 'api key gemini aistudio token setup',
        icon: KeyRound,
        action: onOpenKeyGuide,
      },
      {
        id: 'act-account',
        group: 'Quick Actions',
        label: 'Sign in / Account',
        subtitle: 'Optional account sync preview',
        keywords: 'login account profile sync',
        icon: UserRound,
        action: onOpenAccount,
      },
    ];

    return [...pages, ...sampleItems, ...actions];
  }, [
    onNavigate,
    onSelectSample,
    onOpenRulePlayground,
    onStartTutorial,
    onOpenKeyGuide,
    onOpenAccount,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.label} ${item.subtitle} ${item.group} ${item.keywords || ''}`.toLowerCase();
      return q.split(/\s+/).every((token) => hay.includes(token));
    });
  }, [items, query]);

  const grouped = useMemo(() => {
    const order = ['Studio & Pages', 'Sample Scans', 'Quick Actions'];
    const map = new Map();
    for (const item of filtered) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push(item);
    }
    return order
      .filter((g) => map.has(g))
      .map((g) => ({ group: g, items: map.get(g) }));
  }, [filtered]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        onClose();
        chosen.action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector(`[data-cp-index="${activeIndex}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-espresso/55 px-4 pt-[10vh] backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label="Search saved scans and tools"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="w-full max-w-[580px] overflow-hidden rounded-[20px] border border-hairline bg-white text-espresso shadow-[0_32px_90px_rgba(0,0,0,0.28)]"
          >
            {/* Search input header */}
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-cobalt" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saved scans, studio tools, or guides…"
                className="w-full bg-transparent text-[15px] text-espresso placeholder:text-espresso-muted/70 outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-md p-1 text-espresso-muted hover:bg-stone-soft hover:text-espresso"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-hairline px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-espresso-muted hover:bg-stone-soft"
              >
                ESC
              </button>
            </div>

            {/* Results list */}
            <div ref={listRef} className="max-h-[380px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-[14px] font-medium text-espresso">No matching results</p>
                  <p className="mt-1 text-[12.5px] text-espresso-muted">
                    Try searching &ldquo;free scanner&rdquo;, &ldquo;pointers&rdquo;, &ldquo;study sheets&rdquo;, or &ldquo;tour&rdquo;.
                  </p>
                </div>
              ) : (
                grouped.map(({ group, items: groupItems }) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <p className="px-3 pb-1.5 pt-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-espresso-muted">
                      {group}
                    </p>
                    {groupItems.map((item) => {
                      runningIndex += 1;
                      const currentIdx = runningIndex;
                      const active = currentIdx === activeIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-cp-index={currentIdx}
                          onMouseEnter={() => setActiveIndex(currentIdx)}
                          onClick={() => {
                            onClose();
                            item.action();
                          }}
                          className={`flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors ${
                            active ? 'bg-blush-soft text-espresso' : 'hover:bg-stone-soft'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${
                              active ? 'bg-cobalt text-white' : 'bg-stone-soft text-espresso-muted'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-[14px] font-medium text-espresso">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span
                                  className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase ${
                                    item.badge === 'Free'
                                      ? 'bg-blush text-cobalt'
                                      : 'bg-cobalt/10 text-cobalt'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </span>
                            <span className="block truncate text-[12px] text-espresso-muted">
                              {item.subtitle}
                            </span>
                          </span>
                          <ArrowRight
                            className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                              active ? 'text-cobalt opacity-100' : 'opacity-0'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer key hints */}
            <div className="flex items-center justify-between border-t border-hairline bg-stone-soft/70 px-4 py-2.5 text-[11.5px] text-espresso-muted">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-hairline bg-white px-1.5 py-0.5 font-mono text-[10px]">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-hairline bg-white px-1.5 py-0.5 font-mono text-[10px]">
                    ↵
                  </kbd>
                  Open
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-hairline bg-white px-1.5 py-0.5 font-mono text-[10px]">
                  Esc
                </kbd>
                Close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
