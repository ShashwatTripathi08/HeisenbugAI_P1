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
  Printer,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  CountUp,
  GlareHover,
  HeroTexture,
  Magnet,
  SpotlightCard,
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
  'zero-key': Zap,
  'diff-playground': GitCompare,
  'cheat-sheets': FileCode2,
  history: History,
  docs: BookOpen,
};

const TOOL_META_OVERRIDES = {
  'ai-studio': {
    title: 'API Key Scanner',
    badge: 'Handwriting AI',
    cta: 'Open API Key Scanner',
    accent: 'espresso',
  },
  'zero-key': {
    title: 'Free Scanner',
    badge: 'No Key Needed',
    cta: 'Start Free',
    accent: 'cobalt',
  },
  'diff-playground': {
    title: 'Fix & Compare',
    badge: 'Interactive',
    cta: 'Open Fix & Compare',
    accent: 'stone',
  },
  'cheat-sheets': {
    title: 'Study Sheets',
    badge: '7 Guides',
    cta: 'Browse Study Sheets',
    accent: 'blush',
  },
  history: {
    title: 'My Scans',
    badge: 'Saved Locally',
    cta: 'Open My Scans',
    accent: 'stone',
  },
  docs: {
    title: 'Help',
    badge: 'Guides',
    cta: 'Open Help',
    accent: 'cobalt',
  },
};

const TOOL_BADGE_STYLES = {
  cobalt: 'bg-cobalt/10 text-cobalt border-cobalt/20',
  blush: 'bg-blush text-cobalt border-cobalt/15',
  stone: 'bg-stone-soft text-espresso border-hairline',
  espresso: 'bg-espresso text-blush border-espresso',
};

const TOOL_ICON_STYLES = {
  cobalt: 'bg-cobalt text-white',
  blush: 'bg-blush text-cobalt',
  stone: 'bg-espresso text-white',
  espresso: 'bg-espresso text-blush',
};

function maskKey(key) {
  const clean = (key || '').trim();
  if (!clean) return 'No key set (Free Mode ready)';
  if (clean.length <= 8) return `${clean.slice(0, 2)}…${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}…${clean.slice(-4)}`;
}

export default function HomePage({
  onNavigate,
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
          BAND 1: COBALT HERO (#2052eb) — Organic HeroTexture + Fraunces
          ================================================================= */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-16 pt-14 text-white sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
        <HeroTexture className="pointer-events-none absolute inset-0 h-full w-full" />

        <div className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-14">
          {/* Left Copy Column — calm, uncluttered, student-friendly */}
          <div>
            <h1 className="weav-display text-[clamp(2.7rem,5.4vw,4.45rem)] text-blush">
              <BlurText
                text="Clean notes from"
                delay={45}
                animateBy="words"
                direction="bottom"
                as="span"
                className="block"
              />
              <span className="mt-1 block text-white">
                <BlurText
                  text="messy scans."
                  delay={80}
                  animateBy="words"
                  direction="bottom"
                  as="span"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-[40ch] text-[18px] font-light leading-[1.52] text-white/90 sm:text-[19.5px]">
              Drop a blurry lecture PDF or code photo. Get readable notes and fixed syntax in seconds.
            </p>

            {/* Clean non-glowing white action bar */}
            <form
              onSubmit={handleHeroSubmit}
              className="mt-8 flex max-w-[500px] flex-col gap-2 rounded-[16px] border border-white/80 bg-white p-1.5 shadow-[0_14px_34px_rgba(10,24,90,0.18)] sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <FileText className="h-4 w-4 shrink-0 text-cobalt" />
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Drop a PDF or paste code…"
                  aria-label="Drop a PDF or paste code to start"
                  className="h-[46px] w-full bg-transparent text-[14.5px] text-espresso outline-none placeholder:text-espresso/45"
                />
              </div>
              <Magnet strength={0.12} maxShift={4} className="shrink-0">
                <button
                  type="submit"
                  className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[11px] bg-cobalt px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark sm:w-auto"
                >
                  {quickInput.trim() && /^(AIza|AQ\.)/.test(quickInput.trim())
                    ? 'Open API Scanner'
                    : 'Start Free'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Magnet>
            </form>

            {/* Subtle, calm single trust line */}
            <p className="mt-4 text-[13.5px] text-white/75">
              No account needed
            </p>
          </div>

          {/* Right Fixed-Height Demo Card (zero layout shift!) */}
          <AnimatedContent distance={20} duration={0.6} delay={0.08}>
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
          BAND 2: BLUSH (#fadbe5) — 6-Tool Studio Suite Grid
          ================================================================= */}
      <section className="bg-blush px-5 pb-20 pt-14 text-espresso sm:px-10 lg:px-16 lg:pb-24 lg:pt-16">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="weav-pill border-cobalt/25 bg-white/60 text-cobalt">
                Studio
              </span>
              <h2 className="weav-display mt-4 max-w-[18ch] text-[clamp(2.1rem,4vw,3.4rem)] text-cobalt">
                Everything you need in one place.
              </h2>
            </div>
            <p className="max-w-[40ch] text-[15px] leading-relaxed text-espresso-muted">
              Scan printed handouts for free, read handwriting with your own Gemini key, compare fixes line by line, and print clean study sheets.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CATALOG.map((tool, i) => {
              const Icon = TOOL_ICONS[tool.id] || Code2;
              const override = TOOL_META_OVERRIDES[tool.id] || {};
              const title = override.title || tool.title;
              const badge = override.badge || tool.badge;
              const cta = override.cta || tool.cta;
              const accent = override.accent || tool.accent || 'cobalt';
              return (
                <AnimatedContent key={tool.id} delay={i * 0.05} distance={18}>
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
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                          TOOL_ICON_STYLES[accent] || TOOL_ICON_STYLES.cobalt
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium ${
                          TOOL_BADGE_STYLES[accent] || TOOL_BADGE_STYLES.cobalt
                        }`}
                      >
                        {badge}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-[22px] font-semibold tracking-[-0.025em] text-espresso transition-colors group-hover:text-cobalt">
                      {title}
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
                      <span>{cta}</span>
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
          BAND 3: WARM STONE (#e7e7e2) — 4-Tab Workflow + Live Metrics
          ================================================================= */}
      <section className="bg-stone-bg px-5 py-16 text-espresso sm:px-10 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="weav-pill bg-white/70">How it works</span>
              <h2 className="weav-display mt-4 max-w-[16ch] text-[clamp(2.2rem,4.4vw,3.75rem)] text-espresso">
                From blurry scan to verified study sheet.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('no-key')}
                className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-cobalt px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
              >
                Open Free Scanner <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-hairline bg-white px-4 text-[14.5px] font-medium text-espresso transition-colors hover:bg-stone-soft"
              >
                Help Center
              </button>
            </div>
          </div>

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
              Click any step to preview
            </span>
          </div>

          <div className="weav-card grid grid-cols-1 overflow-hidden lg:grid-cols-[0.86fr_1.14fr]">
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
                          className={`font-display text-[21px] font-semibold tracking-[-0.02em] ${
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
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-stone-soft/50 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-blush" />
                      <span className="h-2.5 w-2.5 rounded-full bg-cobalt/40" />
                      <span className="h-2.5 w-2.5 rounded-full bg-espresso/25" />
                      <span className="ml-2 font-mono text-[12px] text-espresso-muted">
                        {currentWorkflow.previewLabel}
                      </span>
                    </div>
                    <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                      {currentWorkflow.previewBadge}
                    </span>
                  </div>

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
                                ? 'bg-blush-soft text-espresso'
                                : 'bg-cobalt/[0.08] text-cobalt'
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
                            Flashcards Ready
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: 19, suffix: '', label: 'Smart syntax repair rules', icon: Cpu },
              { value: 6, suffix: '', label: 'Supported languages', icon: Layers },
              { value: 100, suffix: '%', label: 'Private on your device', icon: ShieldCheck },
              { value: 12, suffix: '', label: 'Practice diff examples', icon: GitCompare },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <AnimatedContent key={stat.label} delay={idx * 0.06} distance={16}>
                  <div className="weav-card flex h-full flex-col justify-between p-5 sm:p-6">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blush text-cobalt">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="mt-4">
                      <p className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] text-espresso">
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
          BAND 4: COBALT (#2052eb) — Two Ways to Scan + Comparison Table
          ================================================================= */}
      <section className="relative bg-cobalt px-5 pb-16 pt-14 text-white sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="max-w-[660px]">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush">
              Two Ways to Scan
            </span>
            <h2 className="weav-display mt-4 text-[clamp(2.15rem,4.2vw,3.55rem)] text-blush">
              Start free right away. Add your own key for handwriting.
            </h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-white/85">
              Use the built-in Free Scanner for clean handouts and screenshots. Switch to your own free Gemini API key when you need help reading messy handwritten notes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Free Mode Card — Cobalt & White with Blush StarBorder */}
            <StarBorder
              as="div"
              color="#fadbe5"
              speed="6.5s"
              className="rounded-[22px] bg-white p-7 text-espresso shadow-2xl sm:p-8"
            >
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cobalt text-white">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-blush px-3 py-1 font-mono text-[11px] font-semibold text-cobalt">
                    Free · No Key Needed
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[26px] font-semibold tracking-[-0.025em] text-espresso">
                  Free Scanner
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-espresso-muted">
                  Built-in browser OCR and 19 syntax repair rules — ideal for printed PDFs, lab manuals, and clean code screenshots.
                </p>

                <ul className="mt-5 space-y-2.5 text-[14px] text-espresso">
                  {[
                    'No account, no API key, files stay private on your device',
                    'Reads selectable PDF text instantly or scans up to 5 pages',
                    'Shows clear side-by-side diffs, notes, and flashcards',
                    'Great for everyday homework, slides, and pasted OCR text',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('no-key')}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-cobalt px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
                  >
                    Start Free <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('diff')}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-hairline bg-stone-soft px-4 text-[14px] font-medium text-espresso hover:bg-stone-bg"
                  >
                    Fix &amp; Compare
                  </button>
                </div>
              </div>
            </StarBorder>

            {/* My API Key Card — Espresso & Blush GlareHover */}
            <GlareHover
              glareColor="#fadbe5"
              glareOpacity={0.22}
              className="rounded-[22px] border border-white/15 bg-espresso p-7 text-white shadow-2xl sm:p-8"
            >
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-cobalt">
                    <KeyRound className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-blush">
                    My API Key · Handwriting AI
                  </span>
                </div>

                <h3 className="mt-5 font-display text-[26px] font-semibold tracking-[-0.025em] text-white">
                  API Key Scanner
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">
                  Connect your own free Google Gemini API key to turn angled photos, blurry scans, and handwritten notebooks into clean code.
                </p>

                <ul className="mt-5 space-y-2.5 text-[14px] text-white/95">
                  {[
                    'Reads messy handwriting, curved pages, and whiteboard photos',
                    'Understands context across multi-column lecture handouts',
                    'Writes tailored explanations and interactive practice quizzes',
                    'Your key stays only inside your own browser storage',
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
                    Open API Key Scanner <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenKeyGuide}
                    className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-white/20 bg-white/10 px-4 text-[14px] font-medium text-white hover:bg-white/15"
                  >
                    How to get a free key
                  </button>
                </div>
              </div>
            </GlareHover>
          </div>

          {/* Harmonious Comparison Matrix */}
          <AnimatedContent distance={18}>
            <div className="overflow-hidden rounded-[22px] bg-white text-espresso shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-stone-soft/70 px-6 py-4">
                <div>
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-espresso">
                    How Heisenbug compares
                  </h3>
                  <p className="text-[13px] text-espresso-muted">
                    Side-by-side with basic OCR tools and everyday chatbots
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('why')}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-cobalt hover:underline"
                >
                  About Heisenbug <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-hairline bg-stone-soft/30 text-[12px] uppercase tracking-[0.04em] text-espresso-muted">
                      <th className="px-6 py-3.5 font-semibold">Feature</th>
                      <th className="bg-cobalt/[0.06] px-4 py-3.5 font-semibold text-cobalt">
                        Free Mode
                      </th>
                      <th className="bg-blush-soft px-4 py-3.5 font-semibold text-espresso">
                        My API Key
                      </th>
                      <th className="px-4 py-3.5 font-semibold">Classic OCR</th>
                      <th className="px-4 py-3.5 font-semibold">Chatbots</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature} className="hover:bg-stone-soft/40">
                        <td className="px-6 py-3.5 font-medium text-espresso">{row.feature}</td>
                        <td className="bg-cobalt/[0.04] px-4 py-3.5 font-medium text-cobalt">
                          {row.zeroKey}
                        </td>
                        <td className="bg-blush-soft/50 px-4 py-3.5 font-medium text-espresso">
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
                  Questions
                </span>
                <h2 className="weav-subhead text-[clamp(2rem,3.6vw,3rem)] text-white">
                  Straight answers on privacy, Free Mode, and exports.
                </h2>
                <p className="text-[15px] leading-relaxed text-white/70">
                  See how Free Mode keeps files private in your browser, when to add your own Gemini key for handwriting, and why every fix is shown clearly.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('docs')}
                    className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/20 bg-white/5 px-4 text-[13.5px] font-medium text-white hover:bg-white/10"
                  >
                    <BookOpen className="h-4 w-4 text-blush" /> Open Help Center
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
                        <span className="font-display text-[16.5px] font-medium tracking-[-0.015em] text-white sm:text-[17.5px]">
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

            {/* Solo Creator Strip */}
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
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-white">
                      Built by Shashwat Tripathi
                    </h3>
                  </div>
                </div>
                <p className="max-w-[54ch] text-[15px] leading-relaxed text-white/75">
                  First-year CSE (AI &amp; ML) student building practical study tools on an iPad in cloud dev environments — so students stop losing hours squinting at blurry textbook scans.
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
                    About Heisenbug <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 rounded-[20px] border border-white/15 bg-white/[0.04] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-white/60">
                      Creator Pass
                    </p>
                    <p className="mt-1 font-display text-[18px] font-semibold text-white">
                      Heisenbug · Studio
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
                    <span className="text-white/50">modes:</span>{' '}
                    <span className="text-white">[&quot;free-mode&quot;, &quot;my-api-key&quot;]</span>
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
                    Open My Scans →
                  </button>
                  <button
                    type="button"
                    onClick={onOpenKeyGuide}
                    className="font-medium text-blush hover:underline"
                  >
                    {apiKey ? 'Key guide' : 'Get a free Gemini key'}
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
