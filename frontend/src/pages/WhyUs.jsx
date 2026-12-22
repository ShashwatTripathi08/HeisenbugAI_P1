import { ExternalLink } from 'lucide-react';

export default function WhyUs() {
  return (
    <div className="mx-auto w-full max-w-[760px] space-y-14">
      {/* Why a separate tool */}
      <section className="space-y-6">
        <div>
          <h1 className="text-[32px] font-bold tracking-[-0.03em] text-ink">Why Heisenbug</h1>
          <p className="mt-2 text-[16px] leading-relaxed text-ink-2">
            General chatbots make you paste prompts every time and bury your code in long replies.
            Heisenbug does one job cleanly: turn scanned programming PDFs into accurate, study-ready notes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            {
              title: 'Zero prompting',
              desc: 'Upload your PDF and get structured notes right away—no rewriting instructions every lecture.',
            },
            {
              title: 'Visible fixes',
              desc: 'Every repaired semicolon, brace, or missing indentation appears in a clean before-and-after list.',
            },
            {
              title: 'Your key, your log',
              desc: 'Every run uses your own Gemini API key and stays organized inside your personal History page.',
            },
          ].map((item) => (
            <div key={item.title} className="tool-card rounded-2xl p-5">
              <h2 className="text-[15.5px] font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sole Creator Brief */}
      <section className="tool-card rounded-2xl p-7 sm:p-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3">Creator</p>
        <h2 className="mt-2 text-[24px] font-bold tracking-[-0.02em] text-ink">Shashwat Tripathi</h2>
        <p className="mt-1 text-[13.5px] font-medium text-accent">
          First-year CSE (AI &amp; ML) student · Solo developer
        </p>
        <p className="mt-4 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
          I built Heisenbug during the National-Level Agentic AI Hackathon 2026 hosted by Ziro.Digital,
          working entirely on an iPad in cloud dev environments. I was tired of blurry textbook scans
          breaking semicolons and braces in C and Java notes—so I made a simple, dedicated tool that
          cleans them up fast.
        </p>

        <div className="mt-6 flex flex-wrap gap-5 border-t border-line pt-5 text-[13.5px] font-medium">
          <a
            href="https://github.com/ShashwatTripathi08"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent"
          >
            GitHub <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://linkedin.com/in/shashwat-tripathi"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent"
          >
            LinkedIn <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://instagram.com/shashwat.tripathi18"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-ink-2 hover:text-accent"
          >
            Instagram <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
