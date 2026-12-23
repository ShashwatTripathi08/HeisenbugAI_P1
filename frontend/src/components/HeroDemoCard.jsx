import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { highlightCode } from '../utils/syntaxHealer.js';

const DEMO_SLIDES = {
  local: [
    {
      id: 'c-local',
      file: 'lecture_04_pointers.pdf',
      lang: 'C',
      engineLabel: 'Zero-Key Local',
      latency: '0.04s',
      fixes: '4 heuristic fixes',
      userMsg: 'Paste or drop PDF · No API key',
      brokenLine: 'int arr[5] = (1, 2, 3, 4, 5):',
      fixedLine: 'int arr[5] = {1, 2, 3, 4, 5};',
      code: `int arr[5] = {1, 2, 3, 4, 5};\nint *ptr = arr;\nfor (int i = 0; i < 5; i++) {\n    printf("%d\\n", *(ptr + i));\n}`,
      note: 'Deterministic rules fixed braces, colons, and missing pointer * right in your browser.',
      chips: ['100% offline', '19 syntax rules', 'Instant diff'],
      cta: 'Try Zero-Key Free',
    },
    {
      id: 'java-local',
      file: 'unit2_polymorphism.pdf',
      lang: 'Java',
      engineLabel: 'Zero-Key Local',
      latency: '0.03s',
      fixes: '4 heuristic fixes',
      userMsg: 'Tesseract.js browser OCR · 2 pages',
      brokenLine: 'class Circle extend Shape |',
      fixedLine: 'class Circle extends Shape {',
      code: `class Circle extends Shape {\n    @Override\n    void draw() {\n        System.out.println("Circle");\n    }\n}`,
      note: 'Restored extends, @Override, String[], and opening brace with zero cloud uploads.',
      chips: ['No key required', 'Private local storage', '.md export'],
      cta: 'Try Zero-Key Free',
    },
    {
      id: 'py-local',
      file: 'ds_lab_search.pdf',
      lang: 'Python',
      engineLabel: 'Zero-Key Local',
      latency: '0.03s',
      fixes: '3 indent fixes',
      userMsg: 'Raw OCR snippet pasted locally',
      brokenLine: 'mid = (low + high) / 2',
      fixedLine: '    mid = (low + high) // 2',
      code: `def binary_search(arr, t, lo, hi):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2`,
      note: 'Reconstructed 4-space indentation, == comparison, and // integer floor division.',
      chips: ['Zero cost', 'Auto-indent', 'Flashcards'],
      cta: 'Try Zero-Key Free',
    },
  ],
  gemini: [
    {
      id: 'c-gemini',
      file: 'blurry_handout_scan.pdf',
      lang: 'C',
      engineLabel: 'Gemini Vision',
      latency: '1.8s',
      fixes: '4 semantic fixes',
      userMsg: 'Low-contrast scan · Gemini 2.5 Flash',
      brokenLine: 'printf("%d\\n", (ptr+i)):',
      fixedLine: '    printf("%d\\n", *(ptr + i));',
      code: `int arr[5] = {1, 2, 3, 4, 5};\nint *ptr = arr;\nfor (int i = 0; i < 5; i++) {\n    printf("%d\\n", *(ptr + i));\n}`,
      note: 'Vision model read skewed handwriting, rebuilt comments, and added study quiz Q&As.',
      chips: ['Handwriting OCR', 'Theory notes', 'Viva quiz'],
      cta: 'Open Gemini AI Studio',
    },
    {
      id: 'cpp-gemini',
      file: 'linked_list_handout.pdf',
      lang: 'C++',
      engineLabel: 'Gemini Vision',
      latency: '1.9s',
      fixes: '3 semantic fixes',
      userMsg: 'Photocopy with margin shadow · 3 pages',
      brokenLine: 'std::cout < curr-›data < " -> ":',
      fixedLine: '    std::cout << curr->data << " -> ";',
      code: `struct Node {\n    int data;\n    Node* next;\n    explicit Node(int v) : data(v), next(nullptr) {}\n};`,
      note: 'Recovered header brackets, initializer colon, stream shift <<, and arrow -> operator.',
      chips: ['BYOK key safety', 'Full PDF pages', 'HTML export'],
      cta: 'Open Gemini AI Studio',
    },
    {
      id: 'py-gemini',
      file: 'exam_prep_notes.pdf',
      lang: 'Python',
      engineLabel: 'Gemini Vision',
      latency: '1.5s',
      fixes: '3 semantic fixes',
      userMsg: 'Cropped phone photo · Gemini Vision',
      brokenLine: 'if arr[mid] = target;',
      fixedLine: '    if arr[mid] == target:',
      code: `def binary_search(arr, target, lo, hi):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2\n    if arr[mid] == target:\n        return mid`,
      note: 'Preserved visual pixel indentation straight from the scan and wrote complexity notes.',
      chips: ['Visual layout', 'Diff report', 'Study quiz'],
      cta: 'Open Gemini AI Studio',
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
    if (paused) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % slides.length);
    }, 4400);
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
      <div className="weav-stage-shadow overflow-hidden rounded-[22px] bg-white text-espresso ring-1 ring-white/40">
        {/* Card Header: Mode Switcher + Progress Dots */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-stone-soft/60 px-4 py-3 sm:px-5">
          <div
            role="tablist"
            aria-label="Preview engine mode"
            className="inline-flex items-center rounded-xl border border-hairline bg-white p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'local'}
              onClick={() => handleModeChange('local')}
              className={`relative inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                mode === 'local' ? 'text-white' : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {mode === 'local' && (
                <motion.span
                  layoutId="hero-demo-mode"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-[9px] bg-emerald-600"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1">
                <WifiOff className="h-3 w-3" /> Zero-Key Local
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'gemini'}
              onClick={() => handleModeChange('gemini')}
              className={`relative inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                mode === 'gemini' ? 'text-white' : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {mode === 'gemini' && (
                <motion.span
                  layoutId="hero-demo-mode"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-[9px] bg-cobalt"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Gemini Vision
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
                      ? 'w-5 bg-emerald-600'
                      : 'w-5 bg-cobalt'
                    : 'w-1.5 bg-espresso/20 hover:bg-espresso/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* File Context Strip */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-2.5 text-[12.5px]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white ${
                mode === 'local' ? 'bg-emerald-600' : 'bg-cobalt'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span className="truncate font-mono text-[12px] font-medium text-espresso">{slide.file}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-espresso-muted">
            <Cpu className="h-3 w-3" /> {slide.latency}
          </span>
        </div>

        {/* Animated Before → After Repair Conversation */}
        <div className="space-y-3.5 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${mode}-${slide.id}`}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3.5"
            >
              {/* Input Source Pill */}
              <div className="flex justify-end">
                <span className="rounded-2xl rounded-br-sm bg-espresso px-3.5 py-1.5 text-[12.5px] font-medium text-white shadow-xs">
                  {slide.userMsg}
                </span>
              </div>

              {/* Micro Before/After Diff Preview */}
              <div className="overflow-hidden rounded-xl border border-hairline font-mono text-[11px]">
                <div className="truncate bg-blush-soft px-3 py-1.5 text-rose-700">
                  <span className="mr-1.5 font-bold">-</span>
                  {slide.brokenLine}
                </div>
                <div className="truncate bg-emerald-50 px-3 py-1.5 text-emerald-800">
                  <span className="mr-1.5 font-bold">+</span>
                  {slide.fixedLine}
                </div>
              </div>

              {/* Healed Code Output Bubble */}
              <div className="space-y-2.5 rounded-2xl rounded-bl-sm bg-stone-soft p-3.5 sm:p-4">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      mode === 'local' ? 'text-emerald-700' : 'text-cobalt'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {slide.fixes}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                      {slide.lang}
                    </span>
                  </div>
                </div>

                <pre className="overflow-x-auto rounded-xl bg-espresso p-3.5 font-mono text-[11.5px] leading-[1.65] text-white sm:text-[12px]">
                  <code dangerouslySetInnerHTML={{ __html: highlightCode(slide.code) }} />
                </pre>

                <p className="text-[12.5px] leading-snug text-espresso-muted">{slide.note}</p>
              </div>

              {/* Feature Chips */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {slide.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-hairline bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-espresso"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Auto-advance progress bar */}
        <div className="h-0.5 w-full bg-stone-soft">
          {!paused && !reduced && (
            <motion.div
              key={`${mode}-${idx}-bar`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 4.4, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
              className={`h-full w-full ${mode === 'local' ? 'bg-emerald-500' : 'bg-cobalt'}`}
            />
          )}
        </div>
      </div>

      {/* Floating Dark Action Pill echoing weav.com */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 lg:justify-end">
        <span className="text-[11.5px] font-medium text-white/75">
          {paused ? 'Preview paused' : 'Auto-playing live preview'}
        </span>
        <button
          type="button"
          onClick={handlePrimaryCta}
          className="inline-flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 text-[12.5px] font-medium text-white shadow-[0_14px_30px_rgba(38,35,32,0.3)] transition-transform hover:-translate-y-0.5"
        >
          <span>{slide.cta}</span>
          <ArrowRight className="h-3.5 w-3.5 text-blush" />
        </button>
      </div>
    </div>
  );
}
