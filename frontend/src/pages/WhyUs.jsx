import {
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  GitCompare,
  KeyRound,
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
import BrandLogo from '../components/ui/BrandLogo.jsx';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { COMPARISON_ROWS } from '../data/libraryData.js';

const BARCODE = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];

const PILLARS = [
  {
    icon: Zap,
    title: 'Zero prompt typing',
    desc: 'Drop a PDF or photo and get readable notes, clean code, and flashcards right away — no repeating instructions every lecture.',
  },
  {
    icon: FileCheck2,
    title: 'See every single fix',
    desc: 'Every repaired semicolon, brace, pointer asterisk, or Python indent shows up clearly side by side so subtle bugs never sneak through.',
  },
  {
    icon: Sparkles,
    title: 'Free Mode built in',
    desc: 'Scan printed handouts and clean screenshots right inside your browser tab without signing up or adding an API key.',
  },
  {
    icon: KeyRound,
    title: 'Optional Gemini Vision',
    desc: 'When you have messy handwriting or skewed phone photos, connect your own free Google AI Studio key for smarter image reading.',
  },
  {
    icon: GitCompare,
    title: 'Made for 6 languages',
    desc: 'Auto-detection, syntax highlighting, and repair rules built for C, C++, Java, Python, JavaScript, and SQL coursework.',
  },
  {
    icon: ShieldCheck,
    title: 'Private scan history',
    desc: 'Your saved scans, preferred repair rules, and any optional API key stay privately inside your own browser storage.',
  },
];

export default function WhyUs({ onNavigate }) {
  return (
    <div className="overflow-x-clip">
      {/* =================================================================
          BAND 1: COBALT HEADER — Organic HeroTexture
          ================================================================= */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-16 pt-12 text-white sm:px-10 lg:px-16 lg:pb-20 lg:pt-16">
        <HeroTexture className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative z-10 mx-auto max-w-[1080px]">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            About Heisenbug
          </span>
          <h1 className="weav-display mt-5 max-w-[18ch] text-[clamp(2.45rem,4.9vw,4rem)] text-blush">
            <BlurText
              text="Built for scanned code, not long chats."
              delay={45}
              animateBy="words"
              direction="bottom"
              as="span"
            />
          </h1>
          <p className="mt-5 max-w-[54ch] text-[17.5px] font-light leading-relaxed text-white/88">
            Basic OCR tools drop punctuation and flatten indentation. Everyday chatbots bury fixed code inside long replies. Heisenbug keeps it simple, honest, and easy to study from.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('no-key')}
              className="inline-flex h-11 items-center gap-2 rounded-[11px] bg-blush px-5 text-[14.5px] font-semibold text-cobalt hover:opacity-95"
            >
              Open Free Scanner <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('tool')}
              className="inline-flex h-11 items-center gap-2 rounded-[11px] border border-white/25 bg-white/10 px-5 text-[14.5px] font-medium text-white hover:bg-white/15"
            >
              <KeyRound className="h-4 w-4 text-blush" /> API Key Scanner
            </button>
          </div>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* =================================================================
          BAND 2: BLUSH PILLARS
          ================================================================= */}
      <section className="bg-blush px-5 py-16 text-espresso sm:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[1080px] space-y-10">
          <div>
            <span className="weav-pill border-cobalt/25 bg-white/60 text-cobalt">
              Why students use it
            </span>
            <h2 className="weav-display mt-4 max-w-[20ch] text-[clamp(2rem,3.6vw,3rem)] text-cobalt">
              Made to save time before every lab and exam.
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
                    <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-espresso">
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
          <AnimatedContent distance={20}>
            <div className="space-y-6">
              <div>
                <span className="weav-pill bg-white/70">Comparison</span>
                <h2 className="weav-display mt-4 max-w-[22ch] text-[clamp(1.9rem,3.4vw,2.85rem)] text-espresso">
                  Heisenbug vs Classic OCR vs Chatbots
                </h2>
              </div>

              <div className="weav-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-hairline bg-stone-soft text-[12px] uppercase tracking-[0.04em] text-espresso-muted">
                        <th className="px-6 py-4 font-semibold">Feature</th>
                        <th className="bg-cobalt/[0.06] px-4 py-4 font-semibold text-cobalt">
                          Free Mode
                        </th>
                        <th className="bg-blush-soft px-4 py-4 font-semibold text-espresso">
                          My API Key
                        </th>
                        <th className="px-4 py-4 font-semibold">Classic OCR</th>
                        <th className="px-4 py-4 font-semibold">Chatbots</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.feature} className="hover:bg-stone-soft/50">
                          <td className="px-6 py-3.5 font-medium text-espresso">{row.feature}</td>
                          <td className="bg-cobalt/[0.04] px-4 py-3.5 font-medium text-cobalt">
                            <span className="inline-flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-cobalt" />
                              {row.zeroKey}
                            </span>
                          </td>
                          <td className="bg-blush-soft/45 px-4 py-3.5 font-medium text-espresso">
                            <span className="inline-flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-espresso" />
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
                        <h2 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-espresso">
                          Shashwat Tripathi
                        </h2>
                        <p className="text-[13.5px] font-medium text-cobalt">
                          Solo creator · First-year CSE (AI &amp; ML)
                        </p>
                      </div>
                    </div>
                    <p className="max-w-[56ch] text-[15px] leading-relaxed text-espresso-muted">
                      I built Heisenbug on an iPad using cloud dev environments because squinting at blurry textbook scans to tell a colon from a semicolon was wasting hours every exam week.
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
                      Free Scanner
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate?.('tool')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                    >
                      API Key Scanner <ArrowRight className="h-3.5 w-3.5" />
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
