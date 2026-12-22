import { ExternalLink, FileCheck2, KeyRound, Zap } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo.jsx';
import SoftTiltCard from '../components/ui/SoftTiltCard.jsx';

const BARCODE = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];

export default function WhyUs() {
  return (
    <div className="mx-auto w-full max-w-[780px] space-y-14">
      <section className="space-y-6">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.03em] text-ink">Why Heisenbug</h1>
          <p className="mt-2 max-w-[58ch] text-[15.5px] leading-relaxed text-ink-2">
            General chatbots make you rewrite prompts every lecture and bury code inside long chats.
            Heisenbug does one job cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: Zap, title: 'Zero prompting', desc: 'Drop your PDF and get structured notes immediately.' },
            { icon: FileCheck2, title: 'Visible fixes', desc: 'Every repaired semicolon, brace, or indent is listed clearly.' },
            { icon: KeyRound, title: 'Your key, your log', desc: 'Runs on your own Gemini key and logs every scan in History.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <SoftTiltCard key={item.title} className="rounded-2xl p-5">
                <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h2 className="text-[15px] font-semibold text-ink">{item.title}</h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{item.desc}</p>
              </SoftTiltCard>
            );
          })}
        </div>
      </section>

      {/* Toned-down Creator ID Pass (inspired by portfolio ReflectiveCard — solo creator) */}
      <section className="space-y-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-3">Creator</p>
        <SoftTiltCard className="rounded-2xl p-6 sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3.5">
                <BrandLogo size={40} />
                <div>
                  <h2 className="text-[21px] font-bold tracking-[-0.02em] text-ink">Shashwat Tripathi</h2>
                  <p className="text-[13px] font-medium text-accent">
                    Solo builder · First-year CSE (AI &amp; ML)
                  </p>
                </div>
              </div>
              <p className="max-w-[54ch] text-[14px] leading-relaxed text-ink-2">
                Built during the Ziro.Digital Agentic AI Hackathon 2026 on an iPad using cloud dev
                environments—created so students stop losing time to blurry textbook scans breaking
                code syntax.
              </p>
            </div>

            {/* Minimal Builder Pass detail */}
            <div className="flex shrink-0 flex-col items-start gap-2 rounded-xl border border-line bg-muted/60 px-4 py-3 sm:items-end">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-3">
                HB-2026 · SOLO
              </span>
              <svg viewBox="0 0 80 20" className="h-5 w-20 text-ink-3" aria-hidden="true">
                {BARCODE.map((w, i) => (
                  <rect
                    key={i}
                    x={i * 4}
                    y="0"
                    width={Math.min(2.6, w * 0.85)}
                    height="20"
                    fill="currentColor"
                    opacity={i % 2 ? 0.45 : 0.75}
                  />
                ))}
              </svg>
              <span className="font-mono text-[10px] text-ink-3">MUMBAI, IN</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-5 border-t border-line pt-4 text-[13px] font-medium">
            <a href="https://github.com/ShashwatTripathi08" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent">
              GitHub <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a href="https://linkedin.com/in/shashwat-tripathi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent">
              LinkedIn <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a href="https://instagram.com/shashwat.tripathi18" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent">
              Instagram <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </SoftTiltCard>
      </section>
    </div>
  );
}
