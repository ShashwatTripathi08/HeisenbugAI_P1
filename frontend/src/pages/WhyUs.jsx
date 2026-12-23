import {
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  GitCompare,
  KeyRound,
  ShieldCheck,
  Sparkles,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  AnimatedContent,
  BlurText,
  SpotlightCard,
  Squares,
} from '../components/reactbits';
import BrandLogo from '../components/ui/BrandLogo.jsx';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { COMPARISON_ROWS } from '../data/libraryData.js';

const BARCODE = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];

const PILLARS = [
  {
    icon: Zap,
    title: 'Zero prompting friction',
    desc: 'Drop your PDF or screenshot and get clean, structured notes and flashcards immediately — no prompt engineering per lecture.',
  },
  {
    icon: FileCheck2,
    title: 'Explicit LCS diffs',
    desc: 'Every repaired semicolon, brace, pointer asterisk, or Python indent is shown line by line so silent logic bugs never slip through.',
  },
  {
    icon: WifiOff,
    title: 'Zero-Key offline first',
    desc: 'Use Tesseract.js, PDF.js, and 19 deterministic syntax rules right in your browser tab without accounts, keys, or cloud uploads.',
  },
  {
    icon: KeyRound,
    title: 'Optional BYOK Gemini Vision',
    desc: 'When a scan has messy handwriting or skewed shadows, plug in your own free Google AI Studio key directly in the browser.',
  },
  {
    icon: GitCompare,
    title: 'Built for 6 languages',
    desc: 'Weighted auto-detection and syntax highlighting tailored for C, C++, Java, Python, JavaScript/TS, and SQL courseware.',
  },
  {
    icon: ShieldCheck,
    title: 'Private local vault',
    desc: 'Scan history, preferred repair rules, and any optional API key live strictly inside your own browser localStorage.',
  },
];

export default function WhyUs({ onNavigate }) {
  return (
    <div className="overflow-x-clip">
      {/* =================================================================
          BAND 1: COBALT HEADER
          ================================================================= */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-16 pt-12 text-white sm:px-10 lg:px-16 lg:pb-20 lg:pt-16">
        <Squares
          className="pointer-events-auto absolute inset-0 h-full w-full opacity-85"
          borderColor="rgba(255,255,255,0.075)"
          hoverFillColor="rgba(250,219,229,0.12)"
          squareSize={52}
          speed={0.18}
        />
        <div className="relative z-10 mx-auto max-w-[1080px]">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            Why Heisenbug
          </span>
          <h1 className="weav-display mt-5 max-w-[18ch] text-[clamp(2.4rem,4.8vw,3.95rem)] text-blush">
            <BlurText
              text="Built for scanned code, not long chats."
              delay={45}
              animateBy="words"
              direction="bottom"
              as="span"
            />
          </h1>
          <p className="mt-5 max-w-[54ch] text-[17.5px] font-light leading-relaxed text-white/88">
            Classic OCR drops punctuation and flattens indentation. Generic chatbots bury fixed code inside walls of text. Heisenbug gives you two honest engines, transparent diffs, and clean study exports.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('no-key')}
              className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-blush px-5 text-[14.5px] font-semibold text-cobalt hover:opacity-95"
            >
              Try Zero-Key Local <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('tool')}
              className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-white/25 bg-white/10 px-5 text-[14.5px] font-medium text-white hover:bg-white/15"
            >
              <Sparkles className="h-4 w-4 text-blush" /> Open Gemini AI Studio
            </button>
          </div>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* =================================================================
          BAND 2: BLUSH PILLARS (SpotlightCard grid)
          ================================================================= */}
      <section className="bg-blush px-5 py-16 text-espresso sm:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[1080px] space-y-10">
          <div>
            <span className="weav-pill border-cobalt/25 bg-white/60 text-cobalt">
              Design principles
            </span>
            <h2 className="weav-display mt-4 max-w-[20ch] text-[clamp(2rem,3.6vw,3rem)] text-cobalt">
              What makes a code scanner actually trustworthy.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <AnimatedContent key={item.title} delay={idx * 0.05} distance={18}>
                  <SpotlightCard
                    className="weav-card flex h-full flex-col border border-cobalt/10 p-6"
                    spotlightColor="rgba(32,82,235,0.1)"
                    radius={250}
                  >
                    <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt text-white">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="font-display text-[19.5px] font-semibold tracking-[-0.025em] text-espresso">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-espresso-muted">
                      {item.desc}
                    </p>
                  </SpotlightCard>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </section>

      <WovenDivider topColor="#fadbe5" bottomColor="#e7e7e2" accentColor="#2052eb" variant={1} />

      {/* =================================================================
          BAND 3: WARM STONE — Comparison Matrix + Sole Creator Pass
          ================================================================= */}
      <section className="bg-stone-bg px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1080px] space-y-16">
          {/* Comparison Matrix */}
          <AnimatedContent distance={20}>
            <div className="space-y-6">
              <div>
                <span className="weav-pill bg-white/70">Comparison matrix</span>
                <h2 className="weav-display mt-4 max-w-[22ch] text-[clamp(1.9rem,3.4vw,2.85rem)] text-espresso">
                  Heisenbug vs Classic OCR vs Generic Chatbots
                </h2>
              </div>

              <div className="weav-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-hairline bg-stone-soft text-[12px] uppercase tracking-[0.04em] text-espresso-muted">
                        <th className="px-6 py-4 font-semibold">Feature</th>
                        <th className="bg-emerald-50/80 px-4 py-4 font-semibold text-emerald-800">
                          Zero-Key Local
                        </th>
                        <th className="bg-blush-soft px-4 py-4 font-semibold text-cobalt">
                          Gemini Vision
                        </th>
                        <th className="px-4 py-4 font-semibold">Classic OCR</th>
                        <th className="px-4 py-4 font-semibold">Generic Chatbots</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.feature} className="hover:bg-stone-soft/50">
                          <td className="px-6 py-3.5 font-medium text-espresso">{row.feature}</td>
                          <td className="bg-emerald-50/40 px-4 py-3.5 font-medium text-emerald-900">
                            <span className="inline-flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              {row.zeroKey}
                            </span>
                          </td>
                          <td className="bg-blush-soft/45 px-4 py-3.5 font-medium text-cobalt">
                            <span className="inline-flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-cobalt" />
                              {row.gemini}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-espresso-muted">{row.traditional}</td>
                          <td className="px-4 py-3.5 text-espresso-muted">{row.chatbots}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </AnimatedContent>

          {/* Solo Creator Pass */}
          <AnimatedContent distance={22} delay={0.05}>
            <div className="space-y-5">
              <span className="weav-pill bg-white/70">Creator</span>
              <SpotlightCard
                className="weav-card p-7 sm:p-9"
                spotlightColor="rgba(32,82,235,0.08)"
                radius={320}
              >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cobalt">
                        <BrandLogo tone="light" size={26} showWord={false} />
                      </span>
                      <div>
                        <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-espresso">
                          Shashwat Tripathi
                        </h2>
                        <p className="text-[13.5px] font-medium text-cobalt">
                          Solo creator · First-year CSE (AI &amp; ML)
                        </p>
                      </div>
                    </div>
                    <p className="max-w-[56ch] text-[15px] leading-relaxed text-espresso-muted">
                      I built Heisenbug on an iPad using cloud dev environments because staring at blurry textbook scans to tell a colon from a semicolon was wasting hours every exam week.
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 rounded-xl border border-hairline bg-stone-soft px-4 py-3 sm:items-end">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-espresso-muted">
                      SOLO BUILDER
                    </span>
                    <svg viewBox="0 0 80 20" className="h-5 w-20 text-espresso" aria-hidden="true">
                      {BARCODE.map((w, i) => (
                        <rect
                          key={i}
                          x={i * 4}
                          y="0"
                          width={Math.min(2.6, w * 0.85)}
                          height="20"
                          fill="currentColor"
                          opacity={i % 2 ? 0.45 : 0.8}
                        />
                      ))}
                    </svg>
                    <span className="font-mono text-[10px] text-espresso-muted">MUMBAI, IN</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
                  <div className="flex flex-wrap gap-5 text-[14px] font-medium text-espresso">
                    <a
                      href="https://github.com/ShashwatTripathi08"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-cobalt"
                    >
                      GitHub <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="https://linkedin.com/in/shashwat-tripathi"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-cobalt"
                    >
                      LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href="https://instagram.com/shashwat.tripathi18"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-cobalt"
                    >
                      Instagram <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate?.('no-key')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-hairline bg-stone-soft px-4 text-[13.5px] font-medium text-espresso hover:bg-stone-bg"
                    >
                      Zero-Key Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('tool')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                    >
                      Try the tool <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </div>
  );
}
