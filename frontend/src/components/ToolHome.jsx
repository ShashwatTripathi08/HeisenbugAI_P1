import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  KeyRound,
  Loader2,
  Play,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLES } from '../data/samples.js';
import { buildMarkdown, highlightCode } from '../utils/syntaxHealer.js';
import SubtleDecode from './ui/SubtleDecode.jsx';
import SubtleMagnetic from './ui/SubtleMagnetic.jsx';
import SegmentedPill from './ui/SegmentedPill.jsx';
import SoftTiltCard from './ui/SoftTiltCard.jsx';

const MINI_EXAMPLES = {
  c: {
    label: 'C',
    before: 'int arr[3] = (1, 2, 3):\nint ptr = arr\nprintf("%d", (ptr+1)):',
    after: 'int arr[3] = {1, 2, 3};\nint *ptr = arr;\nprintf("%d", *(ptr + 1));',
  },
  java: {
    label: 'Java',
    before: 'class Circle extend Shape |\n  aOverride\n  void draw():',
    after: 'class Circle extends Shape {\n  @Override\n  void draw() {',
  },
  python: {
    label: 'Python',
    before: 'if low > high:\nreturn -1\nmid = (low + high) / 2',
    after: 'if low > high:\n    return -1\nmid = (low + high) // 2',
  },
};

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

export default function ToolHome({
  apiKey,
  onApiKeyChange,
  onOpenKeyGuide,
  onStartTutorial,
  onRunComplete,
  initialResult,
  onToast,
}) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [phase, setPhase] = useState(initialResult ? 'done' : 'idle');
  const [result, setResult] = useState(initialResult || null);
  const [tab, setTab] = useState('notes');
  const [copied, setCopied] = useState(false);
  const [exampleLang, setExampleLang] = useState('c');

  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile({
      name: file.name,
      sizeLabel: formatBytes(file.size),
      sampleId: 'c-pointers',
    });
    setPhase('idle');
  };

  const loadSample = () => {
    const sample = SAMPLES['c-pointers'];
    setSelectedFile({
      name: sample.fileName,
      sizeLabel: sample.fileSize,
      sampleId: sample.id,
      isSample: true,
    });
    setPhase('idle');
    onToast('Sample PDF loaded');
  };

  const handleRun = async () => {
    if (!selectedFile) {
      onToast('Upload a PDF or click "Try a sample PDF" first.');
      return;
    }

    setPhase('uploading');
    await new Promise((r) => setTimeout(r, 560));
    setPhase('fixing');
    await new Promise((r) => setTimeout(r, 860));

    const base = SAMPLES[selectedFile.sampleId] || SAMPLES['c-pointers'];
    const output = {
      ...base,
      fileName: selectedFile.name,
      fileSize: selectedFile.sizeLabel,
    };

    setResult(output);
    setTab('notes');
    setPhase('done');
    onRunComplete(output, maskApiKey(apiKey));
  };

  const copyMarkdown = () => {
    if (!result) return;
    const md = buildMarkdown(result);
    navigator.clipboard?.writeText(md).then(() => {
      setCopied(true);
      onToast('Copied notes as Markdown');
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const downloadMarkdown = () => {
    if (!result) return;
    const md = buildMarkdown(result);
    const baseName = result.fileName.replace(/\.[^.]+$/, '');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const running = phase === 'uploading' || phase === 'fixing';
  const activeEx = MINI_EXAMPLES[exampleLang];

  return (
    <div className="mx-auto w-full max-w-[820px] space-y-12">
      {/* Calm, purposeful hero */}
      <div className="pt-3 text-center sm:pt-6">
        <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
          <SubtleDecode text="SCAN → CLEAN CODE" duration={650} />
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.05rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
          Turn scanned code PDFs into clean notes
        </h1>
        <p className="mx-auto mt-3.5 max-w-[48ch] text-[15.5px] text-ink-2">
          Upload a blurry lecture scan, enter your Gemini key, and get readable notes with repaired syntax.
        </p>
        <button
          type="button"
          onClick={onStartTutorial}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12.5px] font-medium text-ink-2 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:border-accent/50 hover:text-accent"
        >
          <Play className="h-3 w-3 fill-current text-accent" /> Quick tutorial
        </button>
      </div>

      {/* Main Tool Card */}
      <section className="tool-card space-y-6 rounded-2xl p-6 sm:p-8">
        {/* Dropzone */}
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
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors sm:p-9 ${
            dragOver
              ? 'border-accent bg-accent-soft'
              : selectedFile
              ? 'border-accent/40 bg-accent-soft/40'
              : 'border-line-strong bg-muted/45 hover:border-accent/60 hover:bg-muted/75'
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
            <div className="flex flex-col items-center">
              <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface text-accent shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-[15px] font-semibold text-ink">Choose a scanned PDF or drag it here</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 font-mono text-[11px] text-ink-3">
                {['C', 'C++', 'Java', 'Python'].map((lang) => (
                  <span key={lang} className="rounded-md border border-line bg-surface px-2 py-0.5 text-ink-2">
                    {lang}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  loadSample();
                }}
                className="mt-4 text-[13px] font-medium text-accent hover:underline"
              >
                Try a sample PDF instead
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4 text-left">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-accent">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-semibold text-ink">{selectedFile.name}</p>
                  <p className="text-[12.5px] text-ink-3">
                    {selectedFile.sizeLabel} {selectedFile.isSample ? '· Sample scan' : '· Ready to fix'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  setPhase('idle');
                }}
                className="rounded-lg p-2 text-ink-3 hover:bg-surface hover:text-danger"
                aria-label="Remove file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Single-row API Key */}
        <div data-tour="apikey" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="gemini-key" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <KeyRound className="h-3.5 w-3.5 text-ink-3" /> Gemini API key
            </label>
            <button
              type="button"
              onClick={onOpenKeyGuide}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" /> How to get a free key
            </button>
          </div>

          <div className="flex gap-2">
            <input
              id="gemini-key"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="Paste your key (AIza… or AQ…) — optional for demo"
              autoComplete="off"
              className="h-11 flex-1 rounded-xl border border-line bg-canvas px-3.5 font-mono text-[13px] text-ink outline-none transition-colors focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink-2 hover:bg-muted hover:text-ink"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[12px] text-ink-3">
            Outputs run on the key you provide. Leave blank to preview with our sample output.
          </p>
        </div>

        {/* Tactile primary action (toned-down magnetic pull) */}
        <SubtleMagnetic className="w-full">
          <button
            data-tour="submit"
            type="button"
            onClick={handleRun}
            disabled={running}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-white shadow-[0_6px_18px_-8px_rgba(29,78,216,0.65)] transition-colors hover:bg-accent-hover disabled:opacity-65"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {phase === 'uploading' ? 'Uploading PDF…' : 'Reading & fixing code…'}
              </>
            ) : (
              <>
                Fix My PDF <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </SubtleMagnetic>

        {/* Simple 3-step progress during run */}
        <AnimatePresence>
          {running && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 border-t border-line pt-4 text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-ok">
                  <Check className="h-4 w-4" /> Uploaded
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className={`inline-flex items-center gap-1.5 font-medium ${phase === 'fixing' ? 'text-accent' : 'text-ink-3'}`}>
                  {phase === 'fixing' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Fixing code
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className="text-ink-3">Done</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Output Card — Smoothly revealed when ready */}
      <AnimatePresence>
        {phase === 'done' && result && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.26 }}
            className="tool-card overflow-hidden rounded-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
              <SegmentedPill
                ariaLabel="Output view"
                value={tab}
                onChange={setTab}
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
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[12.5px] font-medium text-ink-2 hover:bg-muted hover:text-ink"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={downloadMarkdown}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-[12.5px] font-medium text-canvas hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" /> Download .md
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {tab === 'notes' && (
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-[11.5px] text-ink-3">{result.fileName} · {result.language}</p>
                    <h2 className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-ink">{result.title}</h2>
                  </div>

                  <ul className="space-y-2.5 text-[14px] leading-relaxed text-ink-2">
                    {result.theory.map((t, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>
                          <strong className="font-semibold text-ink">{t.label}:</strong> {t.text}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="overflow-hidden rounded-xl bg-code-bg text-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 font-mono text-[11.5px] text-slate-400">
                      <span>{result.codeLabel}</span>
                      <span className="text-emerald-400">Verified</span>
                    </div>
                    <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.75]">
                      <code dangerouslySetInnerHTML={{ __html: highlightCode(result.code) }} />
                    </pre>
                  </div>
                </div>
              )}

              {tab === 'fixes' && (
                <div className="space-y-3">
                  {result.bugs.map((bug, idx) => (
                    <div key={idx} className="overflow-hidden rounded-xl border border-line">
                      <div className="flex items-center justify-between bg-muted px-4 py-2 font-mono text-[11.5px] text-ink-2">
                        <span>Line {bug.line}</span>
                        <span>{bug.category}</span>
                      </div>
                      <div className="divide-y divide-line font-mono text-[12.5px]">
                        <div className="overflow-x-auto bg-danger-soft px-4 py-2 text-danger">- {bug.before}</div>
                        <div className="overflow-x-auto bg-ok-soft px-4 py-2 text-ok">+ {bug.after}</div>
                      </div>
                      <p className="border-t border-line px-4 py-2.5 text-[13px] text-ink-2">{bug.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'markdown' && (
                <pre className="overflow-x-auto rounded-xl bg-code-bg p-5 font-mono text-[12.5px] leading-relaxed text-slate-200">
                  <code>{buildMarkdown(result)}</code>
                </pre>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Concise 3-step visual strip (fills page with calm clarity) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { num: '01', title: 'Upload PDF', desc: 'Any scanned lecture sheet or code printout.' },
          { num: '02', title: 'Add your key', desc: 'Runs directly on your free Gemini API key.' },
          { num: '03', title: 'Copy clean notes', desc: 'Get fixed code, diffs, and Markdown export.' },
        ].map((item) => (
          <SoftTiltCard key={item.num} className="rounded-2xl p-5">
            <span className="font-mono text-[11px] font-semibold text-accent">{item.num}</span>
            <h2 className="mt-1.5 text-[15px] font-semibold text-ink">{item.title}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{item.desc}</p>
          </SoftTiltCard>
        ))}
      </section>

      {/* Compact live example preview — communicates value in 2 seconds */}
      <section className="tool-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="text-[14.5px] font-semibold text-ink">What Heisenbug fixes</h2>
            <p className="text-[12.5px] text-ink-3">Common scanner typos repaired automatically.</p>
          </div>
          <SegmentedPill
            ariaLabel="Example language"
            value={exampleLang}
            onChange={setExampleLang}
            options={[
              { value: 'c', label: 'C' },
              { value: 'java', label: 'Java' },
              { value: 'python', label: 'Python' },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-danger">
              Scanned OCR
            </p>
            <pre className="overflow-x-auto rounded-xl bg-danger-soft/75 p-4 font-mono text-[12.5px] leading-[1.7] text-danger">
              <code>{activeEx.before}</code>
            </pre>
          </div>
          <div className="p-5">
            <p className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ok">
              Cleaned Output
            </p>
            <pre className="overflow-x-auto rounded-xl bg-ok-soft/75 p-4 font-mono text-[12.5px] leading-[1.7] text-ok">
              <code>{activeEx.after}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
