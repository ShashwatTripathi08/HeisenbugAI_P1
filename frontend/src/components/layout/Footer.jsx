import { ArrowRight, ShieldCheck } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo.jsx';

export default function Footer({
  page,
  onNavigate,
  onOpenKeyGuide,
  onStartTutorial,
  onOpenCommandPalette,
}) {
  // Blend seamlessly with the final band color of each page
  const outerBg = page === 'home' ? 'bg-espresso' : 'bg-stone-bg';

  return (
    <div className={`no-print ${outerBg} pt-6`}>
      <footer className="rounded-t-[28px] bg-white px-5 pb-12 pt-16 text-espresso sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1200px]">
          {/* Pre-footer callout */}
          <div className="flex flex-col items-start justify-between gap-8 border-b border-hairline pb-14 lg:flex-row lg:items-end">
            <div>
              <h2 className="weav-display max-w-[19ch] text-[clamp(2.1rem,4.4vw,3.6rem)] text-cobalt">
                You&apos;ve seen how it works. Now clean up your notes.
              </h2>
              <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-espresso-muted">
                No key? Start immediately in{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('no-key')}
                  className="font-semibold text-cobalt underline underline-offset-4 hover:text-cobalt-dark"
                >
                  Zero-Key Local Mode
                </button>{' '}
                — OCR and syntax repair run privately in your browser with no account or billing.
                For handwritten or heavily skewed scans, bring your own free Gemini API key.{' '}
                <button
                  type="button"
                  onClick={onOpenKeyGuide}
                  className="font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-dark"
                >
                  How to get a free Gemini key
                </button>
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('no-key')}
                className="inline-flex h-[48px] items-center gap-2 rounded-[12px] bg-blush px-5 text-[14.5px] font-semibold text-cobalt transition-opacity hover:opacity-90"
              >
                <ShieldCheck className="h-4 w-4" />
                Try Zero-Key Free
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tool')}
                className="inline-flex h-[48px] items-center gap-2 rounded-[12px] bg-cobalt px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
              >
                Open AI Studio <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 4-column footer with enlarged BrandLogo */}
          <div className="grid grid-cols-2 gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <div className="col-span-2 md:col-span-1">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="rounded-lg text-left"
                aria-label="Back to home"
              >
                <BrandLogo tone="dark" size={34} wordClass="text-[28px]" />
              </button>
              <p className="mt-4 max-w-[30ch] text-[13.5px] leading-relaxed text-espresso-muted">
                Clean, copy-ready notes and repaired code from scanned engineering PDFs — locally
                or with Gemini Vision.
              </p>
            </div>

            <div className="space-y-2.5 text-[14.5px]">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-espresso-muted">
                Tools
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('tool')}
                    className="transition-colors hover:text-cobalt"
                  >
                    PDF AI Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('no-key')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Zero-Key OCR
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('diff')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Diff Playground
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cheat-sheets')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Cheat Sheets
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-[14.5px]">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-espresso-muted">
                Product
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Your History
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('why')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Why Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('docs')}
                    className="transition-colors hover:text-cobalt"
                  >
                    Docs &amp; Guides
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-[14.5px]">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-espresso-muted">
                Resources
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={onStartTutorial}
                    className="transition-colors hover:text-cobalt"
                  >
                    Quick Tutorial
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenKeyGuide}
                    className="transition-colors hover:text-cobalt"
                  >
                    API Key Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenCommandPalette}
                    className="transition-colors hover:text-cobalt"
                  >
                    Command Palette
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/ShashwatTripathi08/Heisenbug_agent"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-cobalt"
                  >
                    GitHub Repo
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pr-14 pt-6 text-[13px] text-espresso-muted">
            <span>Built by Shashwat Tripathi</span>
            <span>© 2026 Heisenbug</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
