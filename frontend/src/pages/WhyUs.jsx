import { ArrowRight, ExternalLink, FileCheck2, KeyRound, Zap } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo.jsx';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import SoftTiltCard from '../components/ui/SoftTiltCard.jsx';

const BARCODE = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];

export default function WhyUs({ onGoTool }) {
  return (
    <div>
      <section className="bg-cobalt px-5 pb-16 pt-12 text-white sm:px-10 lg:px-16 lg:pb-20 lg:pt-16">
        <div className="mx-auto max-w-[1040px]">
          <span className="inline-flex items-center rounded-full border border-white/25 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            Why Heisenbug
          </span>
          <h1 className="weav-display mt-5 max-w-[18ch] text-[clamp(2.4rem,4.8vw,3.9rem)] text-blush">
            Built for scanned code, not long chats.
          </h1>
          <p className="mt-5 max-w-[50ch] text-[18px] font-light leading-relaxed text-white/85">
            Chatbots make you rewrite prompts every lecture and hide fixed code in paragraphs. Heisenbug keeps it direct, readable, and tracked under your own API key.
          </p>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      <section className="bg-blush px-5 py-16 text-espresso sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            { icon: Zap, title: 'Zero prompting', desc: 'Drop your PDF and get structured notes immediately.' },
            { icon: FileCheck2, title: 'Clear diffs', desc: 'Every repaired semicolon, brace, or indent is shown clearly.' },
            { icon: KeyRound, title: 'Your key, your log', desc: 'Runs on your Gemini key and tracks every scan in History.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <SoftTiltCard key={item.title} className="weav-card p-6">
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt text-white">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h2 className="font-display text-[20px] font-semibold tracking-[-0.025em] text-espresso">{item.title}</h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-espresso-muted">{item.desc}</p>
              </SoftTiltCard>
            );
          })}
        </div>
      </section>

      <WovenDivider topColor="#fadbe5" bottomColor="#e7e7e2" accentColor="#2052eb" variant={1} />

      {/* Sole Creator Pass */}
      <section className="bg-stone-bg px-5 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1040px] space-y-5">
          <span className="weav-pill">Creator</span>
          <SoftTiltCard className="weav-card p-7 sm:p-9">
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
                  I built Heisenbug on an iPad using cloud dev environments because staring at blurry textbook scans to tell a colon from a semicolon was wasting hours.
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2 rounded-xl border border-hairline bg-stone-soft px-4 py-3 sm:items-end">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-espresso-muted">SOLO BUILDER</span>
                <svg viewBox="0 0 80 20" className="h-5 w-20 text-espresso" aria-hidden="true">
                  {BARCODE.map((w, i) => (
                    <rect key={i} x={i * 4} y="0" width={Math.min(2.6, w * 0.85)} height="20" fill="currentColor" opacity={i % 2 ? 0.45 : 0.8} />
                  ))}
                </svg>
                <span className="font-mono text-[10px] text-espresso-muted">MUMBAI, IN</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
              <div className="flex flex-wrap gap-5 text-[14px] font-medium text-espresso">
                <a href="https://github.com/ShashwatTripathi08" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cobalt">
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a href="https://linkedin.com/in/shashwat-tripathi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cobalt">
                  LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a href="https://instagram.com/shashwat.tripathi18" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-cobalt">
                  Instagram <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <button
                type="button"
                onClick={onGoTool}
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
              >
                Try the tool <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </SoftTiltCard>
        </div>
      </section>
    </div>
  );
}
