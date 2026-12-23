import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { highlightCode } from '../utils/syntaxHealer.js';

const DEMO_SLIDES = {
  local: [
    {
      id: 'c-local',
      file: 'lecture_04_pointers.pdf',
      lang: 'C',
      latency: '0.04s',
      fixes: '4 syntax fixes',
      userMsg: 'Dropped PDF · No key needed',
      brokenLine: 'int arr[5] = (1, 2, 3, 4, 5):',
      fixedLine: 'int arr[5] = {1, 2, 3, 4, 5};',
      code: `int arr[5] = {1, 2, 3, 4, 5};\nint *ptr = arr;\nfor (int i = 0; i < 5; i++) {\n    printf("%d\\n", *(ptr + i));\n}`,
      note: 'Fixed braces, colons, and missing pointer * right in your browser.',
      chips: ['No key needed', '19 syntax rules', 'Instant diff'],
      cta: 'Try Free Mode',
    },
    {
      id: 'java-local',
      file: 'unit2_polymorphism.pdf',
      lang: 'Java',
      latency: '0.03s',
      fixes: '4 syntax fixes',
      userMsg: 'Scanned handout · 2 pages',
      brokenLine: 'class Circle extend Shape |',
      fixedLine: 'class Circle extends Shape {',
      code: `class Circle extends Shape {\n    @Override\n    void draw() {\n        System.out.println("Circle");\n    }\n}`,
      note: 'Restored extends, @Override, and opening brace with private local parsing.',
      chips: ['Private on device', 'No sign-up', 'Study sheets'],
      cta: 'Try Free Mode',
    },
    {
      id: 'py-local',
      file: 'ds_lab_search.pdf',
      lang: 'Python',
      latency: '0.03s',
      fixes: '3 indent fixes',
      userMsg: 'Pasted broken OCR code',
      brokenLine: 'mid = (low + high) / 2',
      fixedLine: '    mid = (low + high) // 2',
      code: `def binary_search(arr, t, lo, hi):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2\n    return mid`,
      note: 'Rebuilt 4-space indentation, == comparison, and // floor division.',
      chips: ['Free forever', 'Auto-indent', 'Flashcards'],
      cta: 'Try Free Mode',
    },
  ],
  gemini: [
    {
      id: 'c-gemini',
      file: 'handwritten_pointers.pdf',
      lang: 'C',
      latency: '1.8s',
      fixes: '4 vision fixes',
      userMsg: 'Blurry photo · Your Gemini key',
      brokenLine: 'printf("%d\\n", (ptr+i)):',
      fixedLine: '    printf("%d\\n", *(ptr + i));',
      code: `int arr[5] = {1, 2, 3, 4, 5};\nint *ptr = arr;\nfor (int i = 0; i < 5; i++) {\n    printf("%d\\n", *(ptr + i));\n}`,
      note: 'Gemini Vision reads slanted handwriting and writes clean study notes.',
      chips: ['Handwriting AI', 'Concept notes', 'Practice quiz'],
      cta: 'Open API Key Scanner',
    },
    {
      id: 'cpp-gemini',
      file: 'linked_list_handout.pdf',
      lang: 'C++',
      latency: '1.9s',
      fixes: '3 vision fixes',
      userMsg: 'Shadowed photocopy · 3 pages',
      brokenLine: 'std::cout < curr-›data < " -> ":',
      fixedLine: '    std::cout << curr->data << " -> ";',
      code: `struct Node {\n    int data;\n    Node* next;\n    explicit Node(int v)\n        : data(v), next(nullptr) {}\n};`,
      note: 'Recovered header brackets, stream << operators, and arrow -> syntax.',
      chips: ['Your own key', 'Multi-page PDF', 'HTML export'],
      cta: 'Open API Key Scanner',
    },
    {
      id: 'py-gemini',
      file: 'exam_prep_notes.pdf',
      lang: 'Python',
      latency: '1.5s',
      fixes: '3 vision fixes',
      userMsg: 'Phone snapshot · Gemini Vision',
      brokenLine: 'if arr[mid] = target;',
      fixedLine: '    if arr[mid] == target:',
      code: `def binary_search(arr, t, lo, hi):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2\n    return mid if arr[mid] == t else -1`,
      note: 'Preserved visual pixel indentation straight from your notebook photo.',
      chips: ['Visual layout', 'Clear diff', 'Practice quiz'],
      cta: 'Open API Key Scanner',
    },
  ],
};

export default function HeroDemoCard({ onTryNow, onTryNoKey }) {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState('local');
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = DEMO_SLIDES[mode];
  const slide = slides[idx % slides.length];

  useEffect(() => {
    if (paused) return undefined;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused, slides.length, mode]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setIdx(0);
  };

  const handlePrimaryCta = () => {
    if (mode === 'local' && onTryNoKey) {
      onTryNoKey();
    } else if (onTryNow) {
      onTryNow();
    }
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[520px] lg:ml-auto lg:mr-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-[22px] bg-white text-espresso shadow-[0_28px_72px_rgba(12,26,90,0.28)] ring-1 ring-white/50">
        {/* Card Header: Harmonious Cobalt / Espresso Mode Switcher + Progress Dots */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-stone-soft/70 px-4 py-3 sm:px-5">
          <div
            role="tablist"
            aria-label="Preview scanner mode"
            className="inline-flex items-center rounded-xl border border-hairline bg-white p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'local'}
              onClick={() => handleModeChange('local')}
              className={`relative inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1 text-[12px] font-medium transition-colors ${
                mode === 'local' ? 'text-white' : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {mode === 'local' && (
                <motion.span
                  layoutId="hero-demo-mode"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-[9px] bg-cobalt"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Free Mode
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'gemini'}
              onClick={() => handleModeChange('gemini')}
              className={`relative inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1 text-[12px] font-medium transition-colors ${
                mode === 'gemini' ? 'text-white' : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {mode === 'gemini' && (
                <motion.span
                  layoutId="hero-demo-mode"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-[9px] bg-espresso"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1">
                <KeyRound className="h-3 w-3" /> My API Key
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Preview ${s.lang} scan`}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === idx % slides.length
                    ? mode === 'local'
                      ? 'w-5 bg-cobalt'
                      : 'w-5 bg-espresso'
                    : 'w-1.5 bg-espresso/20 hover:bg-espresso/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* File Context Strip (fixed height) */}
        <div className="flex h-[46px] items-center justify-between border-b border-hairline px-5 text-[12.5px]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white transition-colors ${
                mode === 'local' ? 'bg-cobalt' : 'bg-espresso'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span className="truncate font-mono text-[12px] font-medium text-espresso">
              {slide.file}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-espresso-muted tabular-nums">
            <Cpu className="h-3 w-3" /> {slide.latency}
          </span>
        </div>

        {/* FIXED-HEIGHT Animated Content Area — ZERO Vertical Layout Shift */}
        <div className="relative h-[436px] overflow-hidden sm:h-[420px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${mode}-${slide.id}`}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex flex-col justify-between gap-2.5 p-4 sm:p-5"
            >
              {/* Input Source Bubble */}
              <div className="flex shrink-0 justify-end">
                <span className="rounded-2xl rounded-br-sm bg-espresso px-3.5 py-1.5 text-[12.5px] font-medium text-white">
                  {slide.userMsg}
                </span>
              </div>

              {/* Micro Before/After Diff Preview (Blush & Cobalt — NO green!) */}
              <div className="shrink-0 overflow-hidden rounded-xl border border-hairline font-mono text-[11px] leading-[1.45]">
                <div className="truncate bg-blush-soft px-3 py-1.5 text-espresso">
                  <span className="mr-1.5 font-bold text-rose-700">-</span>
                  {slide.brokenLine}
                </div>
                <div className="truncate bg-cobalt/[0.08] px-3 py-1.5 text-cobalt">
                  <span className="mr-1.5 font-bold">+</span>
                  {slide.fixedLine}
                </div>
              </div>

              {/* Healed Code Output Bubble */}
              <div className="shrink-0 space-y-2.5 rounded-2xl rounded-bl-sm bg-stone-soft p-3.5">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      mode === 'local' ? 'text-cobalt' : 'text-espresso'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {slide.fixes}
                  </span>
                  <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                    {slide.lang}
                  </span>
                </div>

                <pre className="h-[132px] overflow-hidden rounded-xl bg-espresso p-3 font-mono text-[11.5px] leading-[1.52] text-white sm:text-[12px]">
                  <code dangerouslySetInnerHTML={{ __html: highlightCode(slide.code) }} />
                </pre>

                <p className="line-clamp-2 min-h-[34px] text-[12px] leading-[1.42] text-espresso-muted">
                  {slide.note}
                </p>
              </div>

              {/* Feature Chips */}
              <div className="flex shrink-0 flex-wrap gap-1.5">
                {slide.chips.map((chip) => (
                  <span
                    key={chip}
                    className="whitespace-nowrap rounded-full border border-hairline bg-white px-2.5 py-0.5 text-[11px] font-medium text-espresso sm:text-[11.5px]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Subtle Auto-Advance Progress Line */}
        <div className="h-[3px] w-full bg-stone-soft">
          {!paused && !reduced && (
            <motion.div
              key={`${mode}-${idx}-bar`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 4.5, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
              className={`h-full w-full ${mode === 'local' ? 'bg-cobalt' : 'bg-espresso'}`}
            />
          )}
        </div>
      </div>

      {/* Clean Floating Action Button */}
      <div className="mt-4 flex justify-center lg:justify-end">
        <button
          type="button"
          onClick={handlePrimaryCta}
          className="inline-flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 text-[12.5px] font-medium text-white shadow-[0_14px_30px_rgba(38,35,32,0.28)] transition-transform hover:-translate-y-0.5"
        >
          <span>{slide.cta}</span>
          <ArrowRight className="h-3.5 w-3.5 text-blush" />
        </button>
      </div>
    </div>
  );
}
