import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { highlightCode } from '../utils/syntaxHealer.js';

const DEMO_SLIDES = [
  {
    file: 'lecture_04_pointers.pdf',
    lang: 'C',
    fixes: '4 syntax fixes',
    userMsg: 'Uploaded blurry scan (3 pages)',
    code: `int arr[5] = {1, 2, 3, 4, 5};\nint *ptr = arr;\nfor (int i = 0; i < 5; i++) {\n    printf("%d\\n", *(ptr + i));\n}`,
    note: 'Fixed ; colons, pipe brace, and missing pointer *.',
  },
  {
    file: 'unit2_polymorphism.pdf',
    lang: 'Java',
    fixes: '3 syntax fixes',
    userMsg: 'Uploaded photocopy handout (2 pages)',
    code: `class Circle extends Shape {\n    @Override\n    void draw() {\n        System.out.println("Circle");\n    }\n}`,
    note: 'Restored extends, @Override, and opening brace.',
  },
  {
    file: 'ds_lab_search.pdf',
    lang: 'Python',
    fixes: '3 indent fixes',
    userMsg: 'Uploaded lab manual scan (1 page)',
    code: `def binary_search(arr, t, lo, hi):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2`,
    note: 'Recovered 4-space indentation and // floor division.',
  },
];

export default function HeroDemoCard({ onTryNow }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % DEMO_SLIDES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const slide = DEMO_SLIDES[idx];

  return (
    <div className="relative mx-auto w-full max-w-[500px] lg:ml-auto lg:mr-0">
      <div className="weav-stage-shadow overflow-hidden rounded-[20px] bg-white text-espresso">
        {/* Card top bar */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cobalt text-white">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em]">{slide.file}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {DEMO_SLIDES.map((s, i) => (
              <button
                key={s.file}
                type="button"
                aria-label={`Preview ${s.lang} scan`}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? 'w-5 bg-cobalt' : 'w-1.5 bg-espresso/20 hover:bg-espresso/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Auto-playing repair conversation */}
        <div className="space-y-4 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.file}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="space-y-3.5"
            >
              {/* User bubble (Weav black pill style) */}
              <div className="flex justify-end">
                <span className="rounded-2xl rounded-br-sm bg-espresso px-4 py-2 text-[13px] font-medium text-white">
                  {slide.userMsg}
                </span>
              </div>

              {/* Assistant healed output bubble */}
              <div className="space-y-2.5 rounded-2xl rounded-bl-sm bg-stone-soft p-4">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-cobalt">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {slide.fixes}
                  </span>
                  <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                    {slide.lang}
                  </span>
                </div>

                <pre className="overflow-x-auto rounded-xl bg-espresso p-3.5 font-mono text-[12px] leading-[1.65] text-white">
                  <code dangerouslySetInnerHTML={{ __html: highlightCode(slide.code) }} />
                </pre>

                <p className="text-[12.5px] text-espresso-muted">{slide.note}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom quick chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {['Clean notes', 'Before / After diff', 'Markdown export'].map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-hairline bg-white px-3 py-1 text-[12px] font-medium text-espresso"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Signature floating dark toast pill echoing weav.com */}
      <button
        type="button"
        onClick={onTryNow}
        className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 text-[12.5px] font-medium text-white shadow-[0_14px_30px_rgba(38,35,32,0.28)] transition-transform hover:-translate-y-0.5 lg:ml-auto lg:mr-0"
      >
        <span>Try it with your own PDF</span>
        <ArrowRight className="h-3.5 w-3.5 text-blush" />
      </button>
    </div>
  );
}
