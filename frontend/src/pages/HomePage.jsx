import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  ExternalLink,
  FileCode2,
  FileText,
  GitCompare,
  History,
  KeyRound,
  Layers,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  DecryptedText,
  GlareHover,
  Magnet,
  ShinyText,
  SpotlightCard,
  Squares,
  StarBorder,
} from '../components/reactbits';
import BrandLogo from '../components/ui/BrandLogo.jsx';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import SegmentedPill from '../components/ui/SegmentedPill.jsx';
import HeroDemoCard from '../components/HeroDemoCard.jsx';
import {
  COMPARISON_ROWS,
  FAQ_ITEMS,
  TOOL_CATALOG,
  WORKFLOW_TABS,
} from '../data/libraryData.js';
import { SAMPLES } from '../data/samples.js';
import { highlightCode } from '../utils/syntaxHealer.js';

const BARCODE = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];

const TOOL_ICONS = {
  'ai-studio': Sparkles,
  'zero-key': WifiOff,
  'diff-playground': GitCompare,
  'cheat-sheets': FileCode2,
  history: History,
  docs: BookOpen,
};

const TOOL_BADGE_STYLES = {
  cobalt: 'bg-cobalt/10 text-cobalt border-cobalt/20',
  blush: 'bg-blush text-cobalt border-cobalt/15',
  stone: 'bg-stone-soft text-espresso border-hairline',
  espresso: 'bg-espresso text-blush border-espresso',
};

const TOOL_ICON_STYLES = {
  cobalt: 'bg-cobalt text-white',
  blush: 'bg-emerald-600 text-white',
  stone: 'bg-espresso text-white',
  espresso: 'bg-cobalt-dark text-blush',
};

const SUPPORTED_LANGUAGES = ['C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL'];

function maskKey(key) {
  const clean = (key || '').trim();
  if (!clean) return 'No key set (Zero-Key ready)';
  if (clean.length <= 8) return `${clean.slice(0, 2)}…${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}…${clean.slice(-4)}`;
}

export default function HomePage({
  onNavigate,
  onStartTutorial,
  onOpenKeyGuide,
  apiKey = '',
  onApiKeyChange,
  onSelectSample,
}) {
  const reduced = useReducedMotion();
  const [quickInput, setQuickInput] = useState('');
  const [activeTab, setActiveTab] = useState(WORKFLOW_TABS[0]?.id || 'ingest');
  const [openFaq, setOpenFaq] = useState(0);

  const currentWorkflow =
    WORKFLOW_TABS.find((t) => t.id === activeTab) || WORKFLOW_TABS[0];

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (trimmed && /^(AIza|AQ\.)/.test(trimmed) && onApiKeyChange) {
      onApiKeyChange(trimmed);
      onNavigate('tool');
      return;
    }
    onNavigate('no-key');
  };

  const handleSelectHeroSample = (sampleId) => {
    if (onSelectSample && SAMPLES[sampleId]) {
      onSelectSample(sampleId);
    } else {
      onNavigate('tool');
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* =================================================================
          BAND 1: COBALT HERO (#2052eb) — Squares Canvas + BlurText + Demo
          ================================================================= */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-16 pt-12 text-white sm:px-10 lg:px-16 lg:pb-24 lg:pt-16">
        <Squares
          className="pointer-events-auto absolute inset-0 h-full w-full opacity-90"
          borderColor="rgba(255,255,255,0.075)"
          hoverFillColor="rgba(250,219,229,0.12)"
          squareSize={52}
          speed={0.2}
        />
        {/* Soft radial atmosphere behind headline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-blush/15 blur-3xl"
        />

        <div className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-14">
          {/* Left Copy Column */}
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              <DecryptedText
                text="ZERO-KEY OFFLINE + GEMINI VISION"
                className="font-mono text-[11px] font-medium tracking-[0.06em] text-blush sm:text-[11.5px]"
                speed={32}
                maxIterations={8}
                animateOn="mount"
              />
            </div>

            <h1 className="weav-display text-[clamp(2.55rem,5.2vw,4.25rem)] text-blush">
              <BlurText
                text="Scanned code notes,"
                delay={45}
                animateBy="words"
                direction="bottom"
                as="span"
                className="block"
              />
              <span className="mt-1 block">
                <ShinyText
                  text="healed in seconds."
                  speed={3.6}
                  shineColor="#ffffff"
                  className="text-white"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-[46ch] text-[17.5px] font-light leading-[1.52] text-white/90 sm:text-[19px]">
              Turn blurry lecture PDFs, phone photos, and broken OCR dumps into clean, diff-verified code, structured study notes, and flashcards — right in your browser with{' '}
              <strong className="font-medium text-blush">no API key needed</strong>, or plug in your own Gemini key for handwriting.
            </p>

            {/* White-halo inline action bar */}
            <form
              onSubmit={handleHeroSubmit}
              className="weav-halo-input mt-8 flex max-w-[530px] flex-col gap-2 rounded-[16px] bg-white p-1.5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <FileText className="h-4 w-4 shrink-0 text-cobalt" />
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Drop PDF inside or paste Gemini key…"
                  aria-label="Quick start or optional Gemini API key"
                  className="h-[46px] w-full bg-transparent text-[14px] text-espresso outline-none placeholder:text-espresso/45"
                />
              </div>
              <Magnet strength={0.14} maxShift={5} className="shrink-0">
                <button
                  type="submit"
                  className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[11px] bg-cobalt px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark sm:w-auto"
                >
                  {quickInput.trim() && /^(AIza|AQ\.)/.test(quickInput.trim())
                    ? 'Open AI Studio'
                    : 'Try Zero-Key Free'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Magnet>
            </form>

            {/* Secondary actions */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-white/85">
              <button
                type="button"
                onClick={() => onNavigate('tool')}
                className="inline-flex items-center gap-1.5 font-medium text-white hover:text-blush"
              >
                <Sparkles className="h-3.5 w-3.5 text-blush" /> Open Gemini AI Studio
              </button>
              <span className="hidden text-white/30 sm:inline">·</span>
              <button
                type="button"
                onClick={() => onNavigate('diff')}
                className="inline-flex items-center gap-1.5 font-medium text-white/90 hover:text-blush"
              >
                <GitCompare className="h-3.5 w-3.5 text-blush" /> Live Diff Playground
              </button>
              <span className="hidden text-white/30 sm:inline">·</span>
              <button
                type="button"
                onClick={onStartTutorial}
                className="font-medium text-blush underline underline-offset-4 hover:text-white"
              >
                Take the tour
              </button>
            </div>

            {/* Trust micro-strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/15 pt-5 text-[12.5px] text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-blush" /> No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-blush" /> Works offline in browser
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-white/80">
                C / C++ / Java / Python / JS / SQL
              </span>
            </div>
          </div>

          {/* Right Live Interactive Demo Card */}
          <AnimatedContent distance={22} duration={0.65} delay={0.1}>
            <HeroDemoCard
              onTryNoKey={() => onNavigate('no-key')}
              onTryNow={() => handleSelectHeroSample('c-pointers')}
            />
          </AnimatedContent>
        </div>
      </section>

      {/* Long Translucent Overlapping Wave: Cobalt → Blush */}
      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* =================================================================
          BAND 2: BLUSH (#fadbe5) — Language Strip + 6-Tool Suite Grid
          ================================================================= */}
      <section className="bg-blush px-5 pb-20 pt-10 text-espresso sm:px-10 lg:px-16 lg:pb-24">
        <div className="mx-auto max-w-[1200px]">
          {/* Language support strip */}
          <div className="grid grid-cols-2 items-center gap-y-4 border-y border-cobalt/15 py-5 sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(6,1fr)]">
            <p className="col-span-2 pr-4 text-[13.5px] font-medium leading-snug text-cobalt sm:col-span-3 lg:col-span-1">
              Auto-detects, heals &amp; highlights
            </p>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang}
                className="flex items-center justify-center border-cobalt/15 font-display text-[19px] font-semibold tracking-[-0.03em] text-cobalt lg:border-l"
              >
                {lang}
              </div>
            ))}
          </div>

          {/* Section header */}
          <div className="mt-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="weav-pill border-cobalt/25 bg-white/60 text-cobalt">
                Complete Tool Suite
              </span>
              <h2 className="weav-display mt-4 max-w-[18ch] text-[clamp(2.1rem,4vw,3.35rem)] text-cobalt">
                Six focused tools for every scan.
              </h2>
            </div>
            <p className="max-w-[40ch] text-[15px] leading-relaxed text-espresso-muted">
              Jump straight to the tool you need — offline OCR, multimodal AI repair, live diffing, printable cheat sheets, local vault, or setup docs.
            </p>
          </div>

          {/* 6 SpotlightCard Tool Launcher Grid */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CATALOG.map((tool, i) => {
              const Icon = TOOL_ICONS[tool.id] || Code2;
              return (
                <AnimatedContent key={tool.id} delay={i * 0.05} distance={20}>
                  <SpotlightCard
                    className="weav-card group flex h-full cursor-pointer flex-col border border-cobalt/10 p-6 transition-transform duration-200 hover:-translate-y-1"
                    spotlightColor="rgba(32,82,235,0.1)"
                    radius={280}
                    onClick={() => onNavigate(tool.route)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onNavigate(tool.route);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                          TOOL_ICON_STYLES[tool.accent] || TOOL_ICON_STYLES.cobalt
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium ${
                          TOOL_BADGE_STYLES[tool.accent] || TOOL_BADGE_STYLES.cobalt
                        }`}
                      >
                        {tool.badge}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-[21px] font-semibold tracking-[-0.028em] text-espresso group-hover:text-cobalt">
                      {tool.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[14px] leading-relaxed text-espresso-muted">
                      {tool.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4">
                      {tool.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-center gap-2 text-[12.5px] text-espresso"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-cobalt" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-cobalt">
                      <span>{tool.cta}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </SpotlightCard>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blush → Warm Stone WovenDivider */}
      <WovenDivider topColor="#fadbe5" bottomColor="#e7e7e2" accentColor="#2052eb" variant={1} />

      {/* =================================================================
          BAND 3: WARM STONE (#e7e7e2) — 4-Tab Workflow + Live CountUp Metrics
          ================================================================= */}
      <section className="bg-stone-bg px-5 py-16 text-espresso sm:px-10 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] space-y-12">
          {/* Header + quick CTA */}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="weav-pill bg-white/70">How it works</span>
              <h2 className="weav-display mt-4 max-w-[16ch] text-[clamp(2.2rem,4.4vw,3.7rem)] text-espresso">
                From blurry scan to verified study sheet.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('no-key')}
                className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-cobalt px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
              >
                Launch Zero-Key Mode <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-hairline bg-white px-4 text-[14.5px] font-medium text-espresso transition-colors hover:bg-stone-soft"
              >
                Read Docs
              </button>
            </div>
          </div>

          {/* Segmented Tab Strip (mobile/desktop accessible) */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SegmentedPill
              ariaLabel="Workflow stage"
              value={activeTab}
              onChange={setActiveTab}
              className="bg-white/90"
              options={WORKFLOW_TABS.map((t) => ({
                value: t.id,
                label: `${t.step} · ${t.label}`,
              }))}
            />
            <span className="font-mono text-[12px] text-espresso-muted">
              Click any step to inspect the pipeline stage
            </span>
          </div>

          {/* 2-Column Weav Product Frame */}
          <div className="weav-card grid grid-cols-1 overflow-hidden lg:grid-cols-[0.86fr_1.14fr]">
            {/* Left Vertical Step Rail */}
            <div className="divide-y divide-hairline bg-white">
              {WORKFLOW_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full px-6 py-5 text-left transition-colors sm:px-8 ${
                      active ? 'bg-stone-soft/80' : 'hover:bg-stone-soft/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-[11.5px] font-semibold ${
                            active ? 'text-cobalt' : 'text-espresso-muted'
                          }`}
                        >
                          {tab.step}
                        </span>
                        <span
                          className={`font-display text-[20px] font-semibold tracking-[-0.025em] ${
                            active ? 'text-cobalt' : 'text-espresso'
                          }`}
                        >
                          {tab.label}
                        </span>
                      </div>
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          active ? 'bg-cobalt' : 'bg-espresso/15'
                        }`}
                      />
                    </div>
                    {active && (
                      <motion.div
                        initial={reduced ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2.5 space-y-3"
                      >
                        <p className="text-[14.5px] font-medium text-espresso">{tab.title}</p>
                        <p className="text-[13.5px] leading-relaxed text-espresso-muted">
                          {tab.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {tab.metrics.map((m) => (
                            <span
                              key={m}
                              className="rounded-full border border-cobalt/15 bg-blush-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Interactive UI Preview Stage */}
            <div className="flex flex-col justify-center bg-stone-soft p-5 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentWorkflow.id}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="overflow-hidden rounded-[18px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.07)] ring-1 ring-black/5"
                >
                  {/* Window Chrome */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-stone-soft/50 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                      <span className="ml-2 font-mono text-[12px] text-espresso-muted">
                        {currentWorkflow.previewLabel}
                      </span>
                    </div>
                    <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                      {currentWorkflow.previewBadge}
                    </span>
                  </div>

                  {/* Preview Body */}
                  <div className="p-5 sm:p-6">
                    {currentWorkflow.previewCode && (
                      <pre className="overflow-x-auto rounded-[12px] bg-espresso p-4 font-mono text-[12px] leading-[1.7] text-white sm:text-[12.5px]">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: highlightCode(currentWorkflow.previewCode),
                          }}
                        />
                      </pre>
                    )}

                    {currentWorkflow.previewRows && (
                      <div className="overflow-hidden rounded-[12px] border border-hairline font-mono text-[12px]">
                        {currentWorkflow.previewRows.map((row, idx) => (
                          <div
                            key={`${row.line}-${row.type}-${idx}`}
                            className={`flex items-start gap-3 border-b border-hairline px-4 py-2 last:border-b-0 ${
                              row.type === 'del'
                                ? 'bg-blush-soft text-rose-800'
                                : 'bg-emerald-50 text-emerald-900'
                            }`}
                          >
                            <span className="w-6 shrink-0 select-none text-right opacity-60">
                              {row.line}
                            </span>
                            <span className="w-3 shrink-0 select-none font-bold">
                              {row.type === 'del' ? '-' : '+'}
                            </span>
                            <code className="overflow-x-auto whitespace-pre">{row.text}</code>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentWorkflow.previewNotes && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-espresso">
                            <Printer className="h-4 w-4 text-cobalt" /> Structured Study Sheet
                          </span>
                          <span className="rounded-md bg-stone-soft px-2 py-0.5 font-mono text-[10.5px] text-espresso-muted">
                            .md · .html · print
                          </span>
                        </div>
                        <ul className="space-y-2.5">
                          {currentWorkflow.previewNotes.map((note, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 rounded-xl bg-stone-soft/70 px-3.5 py-2.5 text-[13.5px] text-espresso"
                            >
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cobalt" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="rounded-lg bg-cobalt px-3 py-1.5 text-[12px] font-medium text-white">
                            Download .html
                          </span>
                          <span className="rounded-lg border border-hairline bg-white px-3 py-1.5 text-[12px] font-medium text-espresso">
                            Copy Markdown
                          </span>
                          <span className="rounded-lg border border-hairline bg-white px-3 py-1.5 text-[12px] font-medium text-espresso">
                            3 Flashcards Ready
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Live Animated Metrics Strip (CountUp) */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: 19, suffix: '', label: 'Deterministic OCR repair rules', icon: Cpu },
              { value: 6, suffix: '', label: 'Auto-detected languages', icon: Layers },
              { value: 100, suffix: '%', label: 'Offline privacy in Zero-Key', icon: ShieldCheck },
              { value: 12, suffix: '', label: 'Built-in diff challenges', icon: GitCompare },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <AnimatedContent key={stat.label} delay={idx * 0.06} distance={16}>
                  <div className="weav-card flex h-full flex-col justify-between p-5 sm:p-6">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-cobalt">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="mt-4">
                      <p className="font-display text-[clamp(2rem,3.4vw,2.7rem)] font-semibold leading-none tracking-[-0.04em] text-espresso">
                        <CountUp to={stat.value} suffix={stat.suffix} duration={1.3} />
                      </p>
                      <p className="mt-2 text-[13px] text-espresso-muted">{stat.label}</p>
                    </div>
                  </div>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stone → Cobalt WovenDivider */}
      <WovenDivider topColor="#e7e7e2" bottomColor="#2052eb" accentColor="#fadbe5" variant={0} />

      {/* =================================================================
          BAND 4: COBALT (#2052eb) — Two Engines + Comparison Matrix
          ================================================================= */}
      <section className="relative bg-cobalt px-5 pb-16 pt-14 text-white sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="max-w-[680px]">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush">
              Two Engines · One Platform
            </span>
            <h2 className="weav-display mt-4 text-[clamp(2.15rem,4.2vw,3.5rem)] text-blush">
              Start offline free. Add Gemini Vision whenever you want.
            </h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-white/85">
              Never hit a forced API key wall again. Run clean screenshots and PDFs right in your browser tab, or switch to Gemini Vision for messy whiteboard photos and handwriting.
            </p>
          </div>

          {/* Side-by-side Engine Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Zero-Key Local Card with StarBorder */}
            <StarBorder
              as="div"
              color="#6ee7b7"
              speed="6s"
              className="rounded-[22px] bg-white p-7 text-espresso shadow-2xl sm:p-8"
            >
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <WifiOff className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                    100% Free · Offline
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[26px] font-semibold tracking-[-0.03em] text-espresso">
                  Zero-Key Local Engine
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-espresso-muted">
                  Tesseract.js OCR, PDF.js native text extraction, and 19 deterministic syntax rules running entirely in your browser tab.
                </p>

                <ul className="mt-5 space-y-2.5 text-[14px] text-espresso">
                  {[
                    'No API key, no sign-up, zero network upload of code',
                    'Instant native text-layer extraction for digital PDFs',
                    'Live LCS diff, study notes, and flashcards included',
                    'Best for screenshots, textbook printouts & pasted OCR',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('no-key')}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-emerald-600 px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-emerald-700"
                  >
                    Launch Zero-Key Mode <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('diff')}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-hairline bg-stone-soft px-4 text-[14px] font-medium text-espresso hover:bg-stone-bg"
                  >
                    Test Rules
                  </button>
                </div>
              </div>
            </StarBorder>

            {/* Gemini Vision Studio Card with GlareHover */}
            <GlareHover
              glareColor="#fadbe5"
              glareOpacity={0.28}
              className="rounded-[22px] border border-white/25 bg-cobalt-dark p-7 text-white shadow-2xl sm:p-8"
            >
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-cobalt">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-blush">
                    BYOK · Free Tier Ready
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[26px] font-semibold tracking-[-0.03em] text-white">
                  Gemini Vision Studio
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">
                  Multimodal reconstruction powered by your own Google AI Studio key — ideal when scans are skewed, shadowed, or handwritten.
                </p>

                <ul className="mt-5 space-y-2.5 text-[14px] text-white/95">
                  {[
                    'Reads messy handwriting, curved book spines & whiteboards',
                    'Understands semantic intent across multi-column pages',
                    'Generates tailored theory notes & interactive viva quizzes',
                    'Key stays strictly in your own browser storage',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Zap className="mt-0.5 h-4 w-4 shrink-0 text-blush" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('tool')}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-blush px-5 text-[14.5px] font-semibold text-cobalt transition-opacity hover:opacity-95"
                  >
                    Open Gemini AI Studio <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenKeyGuide}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-white/25 bg-white/10 px-4 text-[14px] font-medium text-white hover:bg-white/15"
                  >
                    <KeyRound className="h-4 w-4" /> Get free key
                  </button>
                </div>
              </div>
            </GlareHover>
          </div>

          {/* Comparison Matrix (COMPARISON_ROWS) */}
          <AnimatedContent distance={20}>
            <div className="overflow-hidden rounded-[22px] bg-white text-espresso shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-stone-soft/70 px-6 py-4">
                <div>
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.025em] text-espresso">
                    How Heisenbug compares
                  </h3>
                  <p className="text-[13px] text-espresso-muted">
                    Side-by-side against traditional OCR tools and generic AI chatbots
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('why')}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-cobalt hover:underline"
                >
                  Full breakdown <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-hairline bg-stone-soft/30 text-[12px] uppercase tracking-[0.04em] text-espresso-muted">
                      <th className="px-6 py-3.5 font-semibold">Capability</th>
                      <th className="bg-emerald-50/70 px-4 py-3.5 font-semibold text-emerald-800">
                        Zero-Key Local
                      </th>
                      <th className="bg-blush-soft/80 px-4 py-3.5 font-semibold text-cobalt">
                        Gemini Vision
                      </th>
                      <th className="px-4 py-3.5 font-semibold">Traditional OCR</th>
                      <th className="px-4 py-3.5 font-semibold">Generic Chatbots</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature} className="hover:bg-stone-soft/40">
                        <td className="px-6 py-3.5 font-medium text-espresso">{row.feature}</td>
                        <td className="bg-emerald-50/40 px-4 py-3.5 font-medium text-emerald-900">
                          {row.zeroKey}
                        </td>
                        <td className="bg-blush-soft/40 px-4 py-3.5 font-medium text-cobalt">
                          {row.gemini}
                        </td>
                        <td className="px-4 py-3.5 text-espresso-muted">{row.traditional}</td>
                        <td className="px-4 py-3.5 text-espresso-muted">{row.chatbots}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* =================================================================
          BAND 5: ESPRESSO ROUNDED-TOP (#262320) — FAQ + Solo Creator Strip
          ================================================================= */}
      <section className="bg-cobalt pt-6">
        <div className="rounded-t-[28px] bg-espresso px-5 py-16 text-white sm:px-10 lg:px-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] space-y-20">
            {/* FAQ Accordion */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
              <div className="space-y-4">
                <span className="inline-flex items-center rounded-full border border-white/20 px-3.5 py-1 text-[12.5px] font-medium text-blush">
                  Frequently asked
                </span>
                <h2 className="weav-subhead text-[clamp(2rem,3.6vw,3rem)] text-white">
                  Straight answers on privacy, engines, and exports.
                </h2>
                <p className="text-[15px] leading-relaxed text-white/70">
                  Everything about how Zero-Key Local Mode runs offline, how your optional Gemini key is stored, and why we never overwrite code silently.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('docs')}
                    className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/20 bg-white/5 px-4 text-[13.5px] font-medium text-white hover:bg-white/10"
                  >
                    <BookOpen className="h-4 w-4 text-blush" /> Open full Docs
                  </button>
                </div>
              </div>

              <div className="divide-y divide-white/12 rounded-[20px] border border-white/12 bg-white/[0.03]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.04] sm:px-6"
                      >
                        <span className="font-display text-[16px] font-medium tracking-[-0.015em] text-white sm:text-[17px]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`h-4.5 w-4.5 shrink-0 text-blush transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={reduced ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={reduced ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-white/75 sm:px-6">
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Solo Creator Strip + Local Key Status */}
            <div className="grid grid-cols-1 items-center gap-10 border-t border-white/12 pt-14 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cobalt">
                    <BrandLogo tone="light" size={24} showWord={false} />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-blush">
                      SOLO BUILDER · MUMBAI, IN
                    </p>
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.028em] text-white">
                      Built by Shashwat Tripathi
                    </h3>
                  </div>
                </div>
                <p className="max-w-[54ch] text-[15px] leading-relaxed text-white/75">
                  First-year CSE (AI &amp; ML) student crafting practical developer study tools on an iPad in cloud dev environments — built so students stop wasting hours squinting at smudged semicolons in textbook scans.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="https://github.com/ShashwatTripathi08/Heisenbug_agent"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/20 bg-white/5 px-4 text-[13.5px] font-medium text-white hover:bg-white/10"
                  >
                    GitHub <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('why')}
                    className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-blush px-4 text-[13.5px] font-semibold text-cobalt hover:opacity-95"
                  >
                    Why Heisenbug <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Creator Pass + Key Status */}
              <div className="space-y-3 rounded-[20px] border border-white/15 bg-white/[0.04] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-white/60">
                      Creator Pass
                    </p>
                    <p className="mt-1 font-display text-[18px] font-semibold text-white">
                      Heisenbug · v3 Studio
                    </p>
                  </div>
                  <svg viewBox="0 0 80 20" className="h-5 w-20 text-blush" aria-hidden="true">
                    {BARCODE.map((w, i) => (
                      <rect
                        key={i}
                        x={i * 4}
                        y="0"
                        width={Math.min(2.6, w * 0.85)}
                        height="20"
                        fill="currentColor"
                        opacity={i % 2 ? 0.45 : 0.85}
                      />
                    ))}
                  </svg>
                </div>

                <div className="rounded-xl bg-[#1d1a18] p-4 font-mono text-[12px] leading-relaxed text-white/90">
                  <div>
                    <span className="text-white/50">builder:</span>{' '}
                    <span className="text-blush">&quot;SOLO BUILDER · MUMBAI, IN&quot;</span>
                  </div>
                  <div>
                    <span className="text-white/50">engines:</span>{' '}
                    <span className="text-emerald-300">[&quot;zero-key-local&quot;, &quot;gemini-vision&quot;]</span>
                  </div>
                  <div>
                    <span className="text-white/50">api_key:</span>{' '}
                    <span className="text-sky-300">&quot;{maskKey(apiKey)}&quot;</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="text-white/80 hover:text-blush"
                  >
                    Open Scan History →
                  </button>
                  <button
                    type="button"
                    onClick={onOpenKeyGuide}
                    className="font-medium text-blush hover:underline"
                  >
                    {apiKey ? 'Key guide' : 'Get free Gemini key'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
