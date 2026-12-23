import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  FileCode2,
  GitCompare,
  KeyRound,
  Keyboard,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  HeroTexture,
  SpotlightCard,
} from '../components/reactbits';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { DOCS_SECTIONS } from '../data/libraryData.js';

const SECTION_ICONS = {
  'quick-start': Zap,
  'zero-key-mode': Sparkles,
  'gemini-setup': KeyRound,
  'keyboard-shortcuts': Keyboard,
  architecture: Cpu,
  'privacy-storage': ShieldCheck,
};

function ArchitectureDiagram() {
  const nodes = [
    {
      step: '01',
      title: 'Your Input',
      sub: 'PDF / Photo / Pasted code',
      tone: 'bg-white border-hairline text-espresso',
    },
    {
      step: '02',
      title: 'Text Reading',
      sub: 'PDF.js · Tesseract · Gemini',
      tone: 'bg-blush-soft border-cobalt/20 text-cobalt',
    },
    {
      step: '03',
      title: 'Syntax Cleanup',
      sub: 'Clean → Detect → 19 Rules',
      tone: 'bg-cobalt/[0.08] border-cobalt/20 text-cobalt',
    },
    {
      step: '04',
      title: 'Review & Export',
      sub: 'Diff · Notes · .md / .html',
      tone: 'bg-espresso border-espresso text-white',
    },
  ];

  return (
    <div className="mt-6 rounded-[18px] border border-hairline bg-stone-soft p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-espresso-muted">
          How Your Scan Moves Through Heisenbug
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
          Free Mode runs in your browser
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {nodes.map((node, idx) => (
          <div key={node.step} className="relative flex flex-col">
            <div className={`flex h-full flex-col rounded-[14px] border p-4 ${node.tone}`}>
              <span className="font-mono text-[10.5px] font-semibold opacity-70">
                STEP {node.step}
              </span>
              <span className="mt-1.5 font-display text-[15.5px] font-semibold tracking-[-0.02em]">
                {node.title}
              </span>
              <span className="mt-1 font-mono text-[11px] opacity-80">{node.sub}</span>
            </div>
            {idx < nodes.length - 1 && (
              <ArrowRight
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-white p-0.5 text-cobalt shadow-xs lg:block"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-cobalt/20 bg-white px-3.5 py-2.5 text-[12.5px] text-espresso">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
          <span>
            <strong className="font-semibold text-cobalt">Free Mode:</strong> Once loaded, files stay private inside your browser memory and saved scans stay in <code className="font-mono text-[11.5px]">localStorage</code>.
          </span>
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-[12.5px] text-espresso">
          <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
          <span>
            <strong className="font-semibold text-espresso">My API Key:</strong> Connects Google Gemini image AI using your personal key — best for handwritten or heavily blurred notes.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DocsPage({ onNavigate, onOpenKeyGuide }) {
  const [activeId, setActiveId] = useState(DOCS_SECTIONS[0]?.id || 'quick-start');
  const [query, setQuery] = useState('');

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOCS_SECTIONS;
    return DOCS_SECTIONS.filter((sec) => {
      const hay = [
        sec.title,
        sec.badge,
        sec.summary,
        ...(sec.blocks || []).map((b) => `${b.heading} ${b.body}`),
        ...(sec.shortcuts || []).map((s) => `${s.keys} ${s.action}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  const activeSection =
    filteredSections.find((s) => s.id === activeId) ||
    filteredSections[0] ||
    DOCS_SECTIONS[0];

  const handleSelectSection = (id) => {
    setActiveId(id);
    const el = document.getElementById(`doc-section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* =================================================================
          BAND 1: COBALT HELP CENTER HEADER — Organic HeroTexture
          ================================================================= */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-14 pt-12 text-white sm:px-10 lg:px-16 lg:pb-18 lg:pt-16">
        <HeroTexture className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative z-10 mx-auto max-w-[1200px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            <BookOpen className="h-3.5 w-3.5" /> Help Center
          </span>
          <h1 className="weav-display mt-5 max-w-[18ch] text-[clamp(2.35rem,4.6vw,3.8rem)] text-blush">
            <BlurText
              text="Everything you need to know."
              delay={45}
              animateBy="words"
              direction="bottom"
              as="span"
            />
          </h1>
          <p className="mt-4 max-w-[54ch] text-[17px] font-light leading-relaxed text-white/88">
            Simple guides covering Free Mode vs My API Key, how to get a free Gemini key for handwriting, shortcuts, privacy, and exports.
          </p>

          {/* Clean non-glowing search bar */}
          <div className="mt-7 flex max-w-[500px] items-center gap-2.5 rounded-[14px] border border-white/80 bg-white px-4 py-1 shadow-[0_12px_30px_rgba(10,24,90,0.16)]">
            <Search className="h-4.5 w-4.5 shrink-0 text-cobalt" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help topics (e.g. Free Mode, key, privacy)…"
              aria-label="Search help center"
              className="h-11 w-full bg-transparent text-[14.5px] text-espresso outline-none placeholder:text-espresso/45"
            />
          </div>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#e7e7e2" accentColor="#fadbe5" variant={0} />

      {/* =================================================================
          BAND 2: WARM STONE — Mode Explainer + Sidebar + Guides
          ================================================================= */}
      <section className="bg-stone-bg px-5 pb-20 pt-10 text-espresso sm:px-10 lg:px-16 lg:pt-14">
        <div className="mx-auto max-w-[1200px] space-y-8">
          {/* Plain-English Mode Comparison Banner */}
          {!query.trim() && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="weav-card flex items-start gap-4 border border-cobalt/15 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-[17.5px] font-semibold text-espresso">
                    Free Mode (Built-in Scanner)
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-espresso-muted">
                    Runs inside your browser once the page loads over internet — no key needed. Best for printed notes, textbook pages, PDFs, and clean screenshots.
                  </p>
                </div>
              </div>
              <div className="weav-card flex items-start gap-4 border border-hairline p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-espresso text-blush">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-[17.5px] font-semibold text-espresso">
                    My API Key (Google Gemini Vision)
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-espresso-muted">
                    Connects your own free Google Gemini image AI key so Heisenbug can read messy handwriting, curved book spines, and heavily blurred scans.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10">
            {/* Sticky Sidebar Navigation */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="weav-card p-4">
                <p className="mb-3 px-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-espresso-muted">
                  Help Topics
                </p>
                <nav aria-label="Help sections" className="space-y-1">
                  {DOCS_SECTIONS.map((sec) => {
                    const Icon = SECTION_ICONS[sec.id] || BookOpen;
                    const active = activeSection?.id === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleSelectSection(sec.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors ${
                          active
                            ? 'bg-cobalt text-white'
                            : 'text-espresso hover:bg-stone-soft'
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-blush' : 'text-cobalt'
                            }`}
                          />
                          <span className="truncate">{sec.title}</span>
                        </span>
                      </button>
                    );
                  })}
                </nav>

                <div className="mt-5 space-y-2 border-t border-hairline pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate?.('no-key')}
                    className="flex w-full items-center justify-between rounded-xl bg-cobalt/[0.08] px-3 py-2 text-[12.5px] font-semibold text-cobalt hover:bg-cobalt/[0.14]"
                  >
                    <span>Free Scanner</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenKeyGuide?.()}
                    className="flex w-full items-center justify-between rounded-xl bg-blush-soft px-3 py-2 text-[12.5px] font-semibold text-espresso hover:bg-blush"
                  >
                    <span>API Key Setup Guide</span>
                    <KeyRound className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </aside>

            {/* Main Documentation Column */}
            <div className="space-y-6">
              {!query.trim() && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      icon: Sparkles,
                      title: 'Free Scanner',
                      desc: 'No key needed',
                      route: 'no-key',
                      bg: 'bg-cobalt text-white',
                    },
                    {
                      icon: GitCompare,
                      title: 'Fix & Compare',
                      desc: 'Test 19 syntax rules',
                      route: 'diff',
                      bg: 'bg-blush text-cobalt',
                    },
                    {
                      icon: FileCode2,
                      title: 'Study Sheets',
                      desc: '7 printable guides',
                      route: 'cheat-sheets',
                      bg: 'bg-espresso text-blush',
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <SpotlightCard
                        key={card.title}
                        className="weav-card flex cursor-pointer items-center gap-3.5 p-4 transition-transform hover:-translate-y-0.5"
                        spotlightColor="rgba(32,82,235,0.08)"
                        radius={200}
                        onClick={() => onNavigate?.(card.route)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onNavigate?.(card.route);
                          }
                        }}
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bg}`}>
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-[15px] font-semibold text-espresso">
                            {card.title}
                          </p>
                          <p className="truncate text-[12px] text-espresso-muted">{card.desc}</p>
                        </div>
                      </SpotlightCard>
                    );
                  })}
                </div>
              )}

              {filteredSections.length === 0 ? (
                <div className="weav-card p-10 text-center">
                  <p className="font-display text-[19px] font-semibold text-espresso">
                    No matching help topics
                  </p>
                  <p className="mt-2 text-[14px] text-espresso-muted">
                    Try searching for &quot;Free Mode&quot;, &quot;Gemini&quot;, &quot;shortcuts&quot;, or &quot;privacy&quot;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-5 inline-flex h-10 items-center rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                filteredSections.map((sec, idx) => {
                  const Icon = SECTION_ICONS[sec.id] || BookOpen;
                  return (
                    <AnimatedContent key={sec.id} delay={idx * 0.04} distance={16}>
                      <article
                        id={`doc-section-${sec.id}`}
                        onMouseEnter={() => setActiveId(sec.id)}
                        className="weav-card scroll-mt-24 p-6 sm:p-8"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-5">
                          <div className="flex items-start gap-3.5">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blush text-cobalt">
                              <Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <h2 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-espresso">
                                {sec.title}
                              </h2>
                              <p className="mt-1 max-w-[60ch] text-[14.5px] leading-relaxed text-espresso-muted">
                                {sec.summary}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-cobalt/15 bg-blush-soft px-3 py-1 font-mono text-[10.5px] font-semibold text-cobalt">
                            {sec.badge}
                          </span>
                        </div>

                        {sec.shortcuts?.length > 0 && (
                          <div className="mt-6 overflow-hidden rounded-[14px] border border-hairline">
                            <table className="w-full border-collapse text-left text-[13.5px]">
                              <thead>
                                <tr className="border-b border-hairline bg-stone-soft text-[11.5px] uppercase tracking-[0.05em] text-espresso-muted">
                                  <th className="px-4 py-3 font-semibold">Shortcut</th>
                                  <th className="px-4 py-3 font-semibold">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-hairline bg-white">
                                {sec.shortcuts.map((sc) => (
                                  <tr key={sc.keys}>
                                    <td className="px-4 py-3">
                                      <kbd className="rounded-md border border-hairline bg-stone-soft px-2 py-1 font-mono text-[12px] font-medium text-espresso shadow-2xs">
                                        {sc.keys}
                                      </kbd>
                                    </td>
                                    <td className="px-4 py-3 text-espresso-muted">{sc.action}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <div className="mt-6 grid grid-cols-1 gap-4">
                          {(sec.blocks || []).map((block) => (
                            <div
                              key={block.heading}
                              className="rounded-[14px] border border-hairline bg-stone-soft/55 p-4 sm:p-5"
                            >
                              <h3 className="font-display text-[16.5px] font-semibold tracking-[-0.02em] text-espresso">
                                {block.heading}
                              </h3>
                              <p className="mt-1.5 text-[14px] leading-relaxed text-espresso-muted">
                                {block.body}
                              </p>
                            </div>
                          ))}
                        </div>

                        {sec.id === 'architecture' && <ArchitectureDiagram />}

                        {sec.id === 'gemini-setup' && (
                          <div className="mt-6 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => onOpenKeyGuide?.()}
                              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                            >
                              <KeyRound className="h-4 w-4" /> Step-by-step Key Guide
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate?.('tool')}
                              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[13.5px] font-medium text-espresso hover:bg-stone-soft"
                            >
                              Open API Key Scanner <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        {sec.id === 'zero-key-mode' && (
                          <div className="mt-6 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => onNavigate?.('no-key')}
                              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                            >
                              Open Free Scanner <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate?.('diff')}
                              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-hairline bg-white px-4 text-[13.5px] font-medium text-espresso hover:bg-stone-soft"
                            >
                              Fix &amp; Compare
                            </button>
                          </div>
                        )}
                      </article>
                    </AnimatedContent>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
