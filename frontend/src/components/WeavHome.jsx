import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  KeyRound,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLES } from '../data/samples.js';
import { buildMarkdown, highlightCode } from '../utils/syntaxHealer.js';
import WovenDivider from './ui/WovenDivider.jsx';
import SegmentedPill from './ui/SegmentedPill.jsx';
import SubtleDecode from './ui/SubtleDecode.jsx';
import SubtleMagnetic from './ui/SubtleMagnetic.jsx';
import SoftTiltCard from './ui/SoftTiltCard.jsx';
import BrandLogo from './ui/BrandLogo.jsx';
import HeroDemoCard from './HeroDemoCard.jsx';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function maskApiKey(key) {
  const clean = (key || '').trim();
  if (!clean) return 'Demo key';
  if (clean.length <= 8) return `${clean.slice(0, 2)}…${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}…${clean.slice(-4)}`;
}

const ACCORDION_ITEMS = [
  { id: 'c', label: 'C & Pointers', desc: 'Fixes degraded semicolons, missing asterisks (*), and margin-skewed loop braces.' },
  { id: 'java', label: 'Java & OOP', desc: 'Restores @Override annotations, extends keywords, and String[] brackets.' },
  { id: 'python', label: 'Python Indents', desc: 'Rebuilds lost 4-space indentation blocks and repairs // floor division.' },
  { id: 'cpp', label: 'C++ Structs', desc: 'Repairs stream operators (<<), arrow pointers (->), and header brackets.' },
];

export default function WeavHome({
  apiKey,
  onApiKeyChange,
  onOpenKeyGuide,
  onStartTutorial,
  onRunComplete,
  initialResult,
  onNavigate,
  onToast,
}) {
  const fileInputRef = useRef(null);
  const studioRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [phase, setPhase] = useState(initialResult ? 'done' : 'idle');
  const [result, setResult] = useState(initialResult || SAMPLES['c-pointers']);
  const [outTab, setOutTab] = useState('notes');
  const [copied, setCopied] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState('c');
  const [heroUrlKey, setHeroUrlKey] = useState('');

  const scrollToStudio = () => {
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile({
      name: file.name,
      sizeLabel: formatBytes(file.size),
      sampleId: 'c-pointers',
    });
    setPhase('idle');
    onToast(`Loaded ${file.name}`);
  };

  const loadSample = (sampleId = 'c-pointers') => {
    const s = SAMPLES[sampleId] || SAMPLES['c-pointers'];
    setSelectedFile({
      name: s.fileName,
      sizeLabel: s.fileSize,
      sampleId: s.id,
      isSample: true,
    });
    setResult(s);
    setPhase('idle');
    onToast(`Loaded ${s.fileName}`);
  };

  const handleRun = async () => {
    const target = selectedFile || {
      name: SAMPLES['c-pointers'].fileName,
      sizeLabel: SAMPLES['c-pointers'].fileSize,
      sampleId: 'c-pointers',
      isSample: true,
    };
    if (!selectedFile) setSelectedFile(target);

    setPhase('uploading');
    await new Promise((r) => setTimeout(r, 520));
    setPhase('fixing');
    await new Promise((r) => setTimeout(r, 780));

    const base = SAMPLES[target.sampleId] || SAMPLES['c-pointers'];
    const output = { ...base, fileName: target.name, fileSize: target.sizeLabel };
    setResult(output);
    setOutTab('notes');
    setPhase('done');
    onRunComplete(output, maskApiKey(apiKey));
  };

  const copyMarkdown = () => {
    if (!result) return;
    navigator.clipboard?.writeText(buildMarkdown(result)).then(() => {
      setCopied(true);
      onToast('Copied Markdown notes');
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const downloadMarkdown = () => {
    if (!result) return;
    const blob = new Blob([buildMarkdown(result)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.fileName.replace(/\.[^.]+$/, '')}_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const running = phase === 'uploading' || phase === 'fixing';
  const accordionSample =
    activeAccordion === 'java'
      ? SAMPLES['java-oop']
      : activeAccordion === 'python'
      ? SAMPLES['python-recursion']
      : activeAccordion === 'cpp'
      ? SAMPLES['cpp-list']
      : SAMPLES['c-pointers'];

  return (
    <div>
      {/* ================================================================
          BAND 1: FULL-BLEED COBALT HERO (Signature Weav #2052eb + #fadbe5)
          ================================================================ */}
      <section className="bg-cobalt px-5 pb-16 pt-12 text-white sm:px-10 lg:px-16 lg:pb-24 lg:pt-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16">
          {/* Left Hero Copy + Glowing Halo Input Bar */}
          <div>
            <p className="mb-5 font-mono text-[12px] tracking-[0.06em] text-blush/90">
              <SubtleDecode text="SCAN → CLEAN CODE" duration={600} />
            </p>
            <h1 className="weav-display text-[clamp(2.65rem,5.2vw,4.15rem)] text-blush">
              Scanned code notes fixed in one drop
            </h1>
            <p className="mt-6 max-w-[44ch] text-[18px] font-light leading-[1.45] text-white/90 sm:text-[19px]">
              Upload blurry lecture PDFs and paste your Gemini API key. Heisenbug turns broken OCR code into clean, copy-ready notes in seconds.
            </p>

            {/* Weav-signature white halo inline CTA bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (heroUrlKey.trim()) onApiKeyChange(heroUrlKey.trim());
                scrollToStudio();
              }}
              className="weav-halo-input mt-8 flex max-w-[500px] flex-col gap-2 rounded-[16px] bg-white p-1.5 sm:flex-row sm:items-center"
            >
              <input
                type="password"
                value={heroUrlKey}
                onChange={(e) => setHeroUrlKey(e.target.value)}
                placeholder="Paste Gemini API key (optional)"
                aria-label="Gemini API key"
                className="h-[46px] flex-1 bg-transparent px-3.5 font-mono text-[13px] text-espresso outline-none placeholder:font-sans placeholder:text-espresso/45"
              />
              <SubtleMagnetic className="shrink-0">
                <button
                  type="submit"
                  className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[11px] bg-cobalt px-5 text-[15px] font-medium text-white transition-colors hover:bg-cobalt-dark sm:w-auto"
                >
                  Open PDF tool <ArrowRight className="h-4 w-4" />
                </button>
              </SubtleMagnetic>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-white/80">
              <span>Free with your Gemini key.</span>
              <button type="button" onClick={onStartTutorial} className="font-medium text-blush underline underline-offset-4 hover:text-white">
                Take the animated tour
              </button>
            </div>
          </div>

          {/* Right Live Interactive Demo Card */}
          <HeroDemoCard
            onTryNow={() => {
              loadSample('c-pointers');
              scrollToStudio();
            }}
          />
        </div>
      </section>

      {/* Translucent Overlapping Wave: Cobalt → Blush */}
      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* ================================================================
          BAND 2: BLUSH PINK SUPPORT STRIP & MAIN INTERACTIVE STUDIO
          ================================================================ */}
      <section className="bg-blush px-5 py-10 text-cobalt sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 items-center gap-y-6 border-y border-cobalt/15 py-6 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <p className="col-span-2 pr-4 text-[14px] font-medium leading-snug text-cobalt md:col-span-1">
            Built for scanned engineering notes
          </p>
          {['C', 'C++', 'Java', 'Python'].map((lang) => (
            <div
              key={lang}
              className="flex items-center justify-center border-cobalt/15 font-display text-[22px] font-semibold tracking-[-0.03em] text-cobalt md:border-l"
            >
              {lang}
            </div>
          ))}
        </div>
      </section>

      {/* Primary Interactive Tool Studio (Giant White Card inside Blush Frame) */}
      <section id="studio" ref={studioRef} className="scroll-mt-4 bg-blush px-3 pb-16 pt-6 sm:px-6 lg:px-10 lg:pb-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-8 px-2">
            <span className="weav-pill border-cobalt/25 text-cobalt">Interactive tool</span>
            <h2 className="weav-display mt-4 max-w-[18ch] text-[clamp(2.1rem,4vw,3.4rem)] text-cobalt">
              Drop your PDF. Get clean notes.
            </h2>
          </div>

          <div className="weav-card overflow-hidden p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[410px_minmax(0,1fr)]">
              {/* Left Control Rail */}
              <div className="flex flex-col gap-5 rounded-[16px] border border-hairline bg-white p-5 sm:p-6">
                {/* Upload Dropzone */}
                <div
                  data-tour="upload"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFile(e.dataTransfer?.files?.[0]);
                  }}
                  className={`cursor-pointer rounded-[14px] border-2 border-dashed p-7 text-center transition-colors ${
                    dragOver
                      ? 'border-cobalt bg-cobalt/5'
                      : selectedFile
                      ? 'border-cobalt/40 bg-blush-soft'
                      : 'border-espresso/20 bg-stone-soft hover:border-cobalt/60'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />

                  {!selectedFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-cobalt shadow-xs">
                        <Upload className="h-5 w-5" />
                      </span>
                      <p className="text-[15px] font-medium text-espresso">Choose a scanned PDF</p>
                      <p className="text-[12.5px] text-espresso-muted">PDF, PNG, or JPG scans</p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); loadSample('c-pointers'); }}
                        className="mt-2 text-[13px] font-medium text-cobalt hover:underline"
                      >
                        Try a sample PDF instead
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 text-left">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white">
                          <FileText className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-medium text-espresso">{selectedFile.name}</p>
                          <p className="text-[12px] text-espresso-muted">{selectedFile.sizeLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                        className="rounded-lg p-1.5 text-espresso-muted hover:bg-white hover:text-rose-600"
                        aria-label="Remove file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Single API Key Input */}
                <div data-tour="apikey" className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="studio-key" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-espresso">
                      <KeyRound className="h-3.5 w-3.5 text-cobalt" /> Gemini API key
                    </label>
                    <button
                      type="button"
                      onClick={onOpenKeyGuide}
                      className="inline-flex items-center gap-1 text-[12.5px] font-medium text-cobalt hover:underline"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> How to get a key
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="studio-key"
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => onApiKeyChange(e.target.value)}
                      placeholder="AIza… or AQ…"
                      className="h-11 flex-1 rounded-[11px] border border-hairline bg-stone-soft px-3 font-mono text-[12.5px] text-espresso outline-none focus:border-cobalt"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((s) => !s)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-[11px] border border-hairline bg-white text-espresso-muted hover:text-espresso"
                      aria-label={showKey ? 'Hide key' : 'Show key'}
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[12px] text-espresso-muted">
                    Output runs on whichever key you provide here.
                  </p>
                </div>

                {/* Primary CTA */}
                <SubtleMagnetic className="w-full">
                  <button
                    data-tour="submit"
                    type="button"
                    onClick={handleRun}
                    disabled={running}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-cobalt text-[15px] font-medium text-white transition-colors hover:bg-cobalt-dark disabled:opacity-70"
                  >
                    {running ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {phase === 'uploading' ? 'Uploading PDF…' : 'Fixing code…'}
                      </>
                    ) : (
                      <>Fix My PDF <ArrowRight className="h-4 w-4" /></>
                    )}
                  </button>
                </SubtleMagnetic>

                {/* Simple 3-step progress readout */}
                {running && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
                    <span className="inline-flex items-center gap-1 font-medium text-cobalt">
                      <Check className="h-3.5 w-3.5" /> Uploaded
                    </span>
                    <span className="h-px flex-1 bg-hairline" />
                    <span className={`font-medium ${phase === 'fixing' ? 'text-cobalt' : 'text-espresso-muted'}`}>
                      Fixing
                    </span>
                    <span className="h-px flex-1 bg-hairline" />
                    <span className="text-espresso-muted">Ready</span>
                  </div>
                )}
              </div>

              {/* Right Stone Preview / Output Stage */}
              <div className="flex flex-col rounded-[16px] bg-stone-soft p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <SegmentedPill
                    ariaLabel="Output view"
                    value={outTab}
                    onChange={setOutTab}
                    options={[
                      { value: 'notes', label: 'Notes' },
                      { value: 'fixes', label: `Fixes (${result.bugs.length})` },
                      { value: 'markdown', label: 'Markdown' },
                    ]}
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={copyMarkdown}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso hover:bg-stone-bg"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-cobalt" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={downloadMarkdown}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-espresso px-3 text-[12.5px] font-medium text-white hover:opacity-90"
                    >
                      <Download className="h-3.5 w-3.5" /> .md
                    </button>
                  </div>
                </div>

                <div className="flex-1 rounded-[14px] bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)] sm:p-6">
                  {outTab === 'notes' && (
                    <div className="space-y-5">
                      <div>
                        <p className="font-mono text-[11px] text-espresso-muted">
                          {result.fileName} · {result.language}
                        </p>
                        <h3 className="mt-1 font-display text-[22px] font-medium tracking-[-0.03em] text-espresso">
                          {result.title}
                        </h3>
                      </div>
                      <ul className="space-y-2 text-[14px] text-espresso-muted">
                        {result.theory.map((t, i) => (
                          <li key={i} className="flex gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                            <span><strong className="font-medium text-espresso">{t.label}:</strong> {t.text}</span>
                          </li>
                        ))}
                      </ul>
                      <pre className="overflow-x-auto rounded-[12px] bg-espresso p-4 font-mono text-[12.5px] leading-[1.7] text-white">
                        <code dangerouslySetInnerHTML={{ __html: highlightCode(result.code) }} />
                      </pre>
                    </div>
                  )}

                  {outTab === 'fixes' && (
                    <div className="space-y-3">
                      {result.bugs.map((bug, idx) => (
                        <div key={idx} className="overflow-hidden rounded-[12px] border border-hairline">
                          <div className="flex items-center justify-between bg-stone-soft px-4 py-2 font-mono text-[11px] text-espresso-muted">
                            <span>Line {bug.line}</span>
                            <span>{bug.category}</span>
                          </div>
                          <div className="divide-y divide-hairline font-mono text-[12px]">
                            <div className="overflow-x-auto bg-blush-soft px-4 py-2 text-rose-700">- {bug.before}</div>
                            <div className="overflow-x-auto bg-emerald-50 px-4 py-2 text-emerald-800">+ {bug.after}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {outTab === 'markdown' && (
                    <pre className="overflow-x-auto rounded-[12px] bg-espresso p-4 font-mono text-[12px] leading-relaxed text-white/90">
                      <code>{buildMarkdown(result)}</code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Translucent Overlapping Wave: Blush → Warm Stone */}
      <WovenDivider topColor="#fadbe5" bottomColor="#e7e7e2" accentColor="#2052eb" variant={1} />

      {/* ================================================================
          BAND 3: WARM STONE — Weav-style Interactive Accordion Showcase
          ================================================================ */}
      <section className="bg-stone-bg px-5 py-16 text-espresso sm:px-10 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="weav-pill">Problem solved</span>
              <h2 className="weav-display mt-4 max-w-[16ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-espresso">
                Solve broken scans, not blank prompts.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('why')}
              className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-cobalt px-5 text-[15px] font-medium text-white hover:bg-cobalt-dark"
            >
              Why Heisenbug <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* 2-Column Accordion Card echoing Weav's product showcase */}
          <div className="weav-card grid grid-cols-1 overflow-hidden lg:grid-cols-[0.88fr_1.12fr]">
            <div className="divide-y divide-hairline">
              {ACCORDION_ITEMS.map((item) => {
                const active = activeAccordion === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveAccordion(item.id)}
                    className={`w-full px-6 py-5 text-left transition-colors sm:px-8 ${active ? 'bg-stone-soft/70' : 'hover:bg-stone-soft/40'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-display text-[20px] font-medium tracking-[-0.025em] ${active ? 'text-cobalt' : 'text-espresso'}`}>
                        {item.label}
                      </span>
                      <span className={`h-2 w-2 rounded-full ${active ? 'bg-cobalt' : 'bg-espresso/15'}`} />
                    </div>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 max-w-[38ch] text-[14px] leading-relaxed text-espresso-muted"
                      >
                        {item.desc}
                      </motion.p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-center bg-stone-soft p-6 sm:p-10">
              <div className="overflow-hidden rounded-[16px] bg-white p-5 shadow-[0_18px_50px_rgba(0,0,0,0.06)]">
                <div className="mb-3 flex items-center justify-between text-[12px]">
                  <span className="font-mono text-espresso-muted">{accordionSample.fileName}</span>
                  <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt">
                    {accordionSample.bugs.length} fixes
                  </span>
                </div>
                <pre className="overflow-x-auto rounded-[12px] bg-espresso p-4 font-mono text-[12.5px] leading-[1.68] text-white">
                  <code dangerouslySetInnerHTML={{ __html: highlightCode(accordionSample.code) }} />
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Translucent Overlapping Wave: Stone → Cobalt */}
      <WovenDivider topColor="#e7e7e2" bottomColor="#2052eb" accentColor="#fadbe5" variant={0} />

      {/* ================================================================
          BAND 4: DARK ESPRESSO ROUNDED-TOP — Sole Creator + API Key Card
          ================================================================ */}
      <section className="bg-cobalt pt-8">
        <div className="rounded-t-[24px] bg-espresso px-5 py-16 text-white sm:px-10 lg:px-16 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <span className="inline-flex items-center rounded-full border border-white/20 px-3.5 py-1 text-[12.5px] font-medium text-blush">
                Built solo · Mumbai, IN
              </span>
              <h2 className="weav-subhead text-[clamp(2rem,3.6vw,2.9rem)] text-white">
                Made by Shashwat Tripathi. Runs on your Gemini key.
              </h2>
              <p className="max-w-[46ch] text-[16px] font-normal leading-relaxed text-white/75">
                First-year CSE (AI &amp; ML) student building practical tools on an iPad in cloud dev environments so engineering students stop losing time to blurry textbook scans.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="https://github.com/ShashwatTripathi08/Heisenbug_agent"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/20 bg-white/5 px-4 text-[14px] font-medium text-white hover:bg-white/10"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-blush px-4 text-[14px] font-medium text-cobalt hover:opacity-95"
                >
                  Open History <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Overlapping Masked API Key card (echoes Weav's developer block) */}
            <div className="relative mx-auto w-full max-w-[440px]">
              <SoftTiltCard className="rounded-[18px] bg-white p-5 text-espresso shadow-2xl">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.06em] text-espresso-muted">
                  History Record
                </p>
                <pre className="overflow-x-auto rounded-[12px] bg-stone-soft p-3.5 font-mono text-[12px] leading-relaxed text-espresso">
                  <code>{`{\n  "file": "lecture_04_pointers.pdf",\n  "fixes": 4,\n  "key": "${maskApiKey(apiKey)}",\n  "status": "Same key"\n}`}</code>
                </pre>
              </SoftTiltCard>
              <div className="mt-3 flex items-center justify-between rounded-[14px] border border-white/15 bg-[#312d29] px-4 py-3 font-mono text-[12.5px] text-white sm:ml-10 sm:-mt-5 sm:relative sm:z-10 sm:shadow-xl">
                <span className="inline-flex items-center gap-2">
                  <BrandLogo tone="light" size={18} showWord={false} />
                  <span>{maskApiKey(apiKey)}</span>
                </span>
                <button type="button" onClick={onOpenKeyGuide} className="text-blush hover:underline">
                  Get free key
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
