import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import CodeDiffViewer from '../components/studio/CodeDiffViewer.jsx';
import { generateFlashcards } from '../utils/offlineEngine.js';
import { buildHtmlExport, buildMarkdown, highlightCode } from '../utils/syntaxHealer.js';
import { SAMPLES } from '../data/samples.js';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import SegmentedPill from '../components/ui/SegmentedPill.jsx';
import SoftTiltCard from '../components/ui/SoftTiltCard.jsx';
import { AnimatedContent, BlurText, LogoLoader } from '../components/reactbits';

const SAMPLE_LIST = [
  SAMPLES['c-pointers'],
  SAMPLES['java-oop'],
  SAMPLES['python-recursion'],
  SAMPLES['cpp-list'],
].filter(Boolean);

const MODEL_OPTIONS = [
  { value: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Fast · Default)' },
  { value: 'gemini-helium', label: 'gemini-helium (Smartest · Free tier)' },
  { value: 'gemini-3.8-flash', label: 'gemini-3.8-flash (Balanced · Stable)' },
  { value: 'custom', label: 'Custom model ID…' },
];

const LANGUAGE_OPTIONS = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'C', label: 'C' },
  { value: 'C++', label: 'C++' },
  { value: 'Java', label: 'Java' },
  { value: 'Python', label: 'Python' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'SQL', label: 'SQL' },
];

const PROFILE_OPTIONS = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'standard', label: 'Standard' },
  { value: 'exam-deep', label: 'Exam Deep' },
];

const PROFILE_DESCRIPTIONS = {
  minimal: 'Only repairs obvious OCR punctuation, broken braces, and indentation.',
  standard: 'Balanced code reconstruction with inline diff reasons, notes, and quiz.',
  'exam-deep': 'Adds thorough edge-case warnings, formulas, and viva-style self-checks.',
};

const PIPELINE_STEPS = [
  { id: 'uploading', label: 'Inspect & encode' },
  { id: 'fixing', label: 'Vision repair' },
  { id: 'verifying', label: 'Diff & study notes' },
];

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function maskApiKey(key) {
  const clean = (key || '').trim();
  if (!clean) return 'Demo key';
  if (clean.length <= 8) return `${clean.slice(0, 2)}…${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}…${clean.slice(-4)}`;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read uploaded file.'));
    reader.readAsDataURL(file);
  });
}

function extractJsonObject(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('Model response did not contain valid JSON.');
  }
}

async function callGeminiVision({ file, apiKey, model, language, profile }) {
  const base64 = await fileToBase64(file);
  const mimeType = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png');
  const prompt = [
    'You are Heisenbug, an expert OCR code repair and engineering study-note engine.',
    `Language hint: ${language === 'auto' ? 'auto-detect from the scan' : language}.`,
    `Healing profile: ${profile} (minimal = strictly syntax fixes, standard = full notes + diff + quiz, exam-deep = extra viva edge cases & formulas).`,
    'Analyze the attached scanned document or code image and return ONLY a JSON object with this exact shape:',
    '{',
    '  "language": "C" | "C++" | "Java" | "Python" | "JavaScript" | "SQL",',
    '  "title": "concise lecture/snippet title",',
    '  "topic": "one-line topic summary",',
    '  "summary": "one-line repair summary",',
    '  "confidence": "97.5%",',
    '  "rawOcr": "exact raw OCR text before repairs",',
    '  "code": "clean, compiling repaired source code",',
    '  "theory": [{ "label": "Concept", "text": "Concise explanation" }],',
    '  "formulas": ["key formula or complexity"],',
    '  "bugs": [{ "line": 1, "category": "PUNCTUATION", "before": "...", "after": "...", "reason": "..." }],',
    '  "quiz": [{ "q": "question", "options": ["A","B","C","D"], "answer": 0, "explain": "why" }]',
    '}',
  ].join('\n');

  const normalizedModel = String(model || 'gemini-3.5-flash-lite')
    .trim()
    .replace(/^models\//i, '') || 'gemini-3.5-flash-lite';

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    normalizedModel
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64 } },
          ],
        },
      ],
      generationConfig: {
        temperature: profile === 'minimal' ? 0.1 : 0.25,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    let errMsg = `Gemini API returned HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) errMsg = errJson.error.message;
    } catch {
      // Keep fallback message
    }
    throw new Error(errMsg);
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText =
    parts
      .filter((p) => !p?.thought && typeof p?.text === 'string')
      .map((p) => p.text)
      .join('\n') ||
    parts.find((p) => typeof p?.text === 'string')?.text ||
    '';
  const parsed = extractJsonObject(rawText);

  return {
    id: `gemini-${Date.now()}`,
    fileName: file.name,
    fileSize: formatBytes(file.size),
    pages: 1,
    language: parsed.language || (language === 'auto' ? 'C' : language),
    badge: `Gemini · ${model}`,
    title: parsed.title || `Repaired — ${file.name}`,
    topic: parsed.topic || 'Multimodal scan reconstruction',
    summary: parsed.summary || `Repaired ${(parsed.bugs || []).length} OCR defects.`,
    confidence: parsed.confidence || '96.5%',
    rawOcr: parsed.rawOcr || '',
    code: parsed.code || '',
    theory: Array.isArray(parsed.theory) ? parsed.theory : [],
    formulas: Array.isArray(parsed.formulas) ? parsed.formulas : [],
    bugs: Array.isArray(parsed.bugs) ? parsed.bugs : [],
    quiz: Array.isArray(parsed.quiz) ? parsed.quiz : [],
  };
}

export default function ToolPage({
  apiKey = '',
  onApiKeyChange,
  onOpenKeyGuide,
  onStartTutorial,
  onRunComplete,
  initialResult,
  onToast,
  onNavigate,
}) {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [modelPreset, setModelPreset] = useState('gemini-3.5-flash-lite');
  const [customModel, setCustomModel] = useState('');
  const [language, setLanguage] = useState('auto');
  const [profile, setProfile] = useState('standard');

  const [phase, setPhase] = useState(initialResult ? 'done' : 'idle');
  const [runError, setRunError] = useState('');
  const [result, setResult] = useState(initialResult || SAMPLES['c-pointers']);
  const [outTab, setOutTab] = useState('notes');

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  // Markdown editor state
  const [mdOpts, setMdOpts] = useState({ theory: true, code: true, diff: true, quiz: true });
  const [mdDraft, setMdDraft] = useState(() => buildMarkdown(initialResult || SAMPLES['c-pointers']));
  const [mdEdited, setMdEdited] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);

  const effectiveModel =
    modelPreset === 'custom'
      ? customModel.trim().replace(/^models\//i, '') || 'gemini-3.5-flash-lite'
      : modelPreset;

  // Clean up object URLs for image previews
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Sync initialResult when reopened from History
  useEffect(() => {
    if (!initialResult) return;
    setResult(initialResult);
    setPhase('done');
    setRunError('');
    setQuizAnswers({});
    setFlashIdx(0);
    setFlashFlipped(false);
    setMdEdited(false);
    setMdDraft(buildMarkdown(initialResult, mdOpts));
  }, [initialResult]);

  // Keep markdown draft synced when toggles change (unless manually edited)
  useEffect(() => {
    if (!result || mdEdited) return;
    setMdDraft(buildMarkdown(result, mdOpts));
  }, [result, mdOpts, mdEdited]);

  const flashcards = useMemo(
    () => generateFlashcards(result?.code || '', result?.language || 'C', result?.theory || []),
    [result]
  );

  const handleFile = (file) => {
    if (!file) return;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      setPreviewUrl(URL.createObjectURL(file));
    }
    setSelectedFile({
      name: file.name,
      sizeLabel: formatBytes(file.size),
      isImage,
      rawFile: file,
      sampleId: 'c-pointers',
    });
    setRunError('');
    setPhase('idle');
    onToast?.(`Loaded ${file.name}`);
  };

  const clearSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile(null);
    setRunError('');
  };

  const loadSample = (sampleId) => {
    const sample = SAMPLES[sampleId] || SAMPLES['c-pointers'];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSelectedFile({
      name: sample.fileName,
      sizeLabel: sample.fileSize,
      isSample: true,
      sampleId: sample.id,
    });
    setResult(sample);
    setLanguage(sample.language || 'auto');
    setRunError('');
    setQuizAnswers({});
    setFlashIdx(0);
    setFlashFlipped(false);
    setMdEdited(false);
    setMdDraft(buildMarkdown(sample, mdOpts));
    setPhase('idle');
    onToast?.(`Selected sample: ${sample.fileName}`);
  };

  const handleRun = async () => {
    setRunError('');
    const target = selectedFile || {
      name: SAMPLES['c-pointers'].fileName,
      sizeLabel: SAMPLES['c-pointers'].fileSize,
      sampleId: 'c-pointers',
      isSample: true,
    };
    if (!selectedFile) setSelectedFile(target);

    const startTime = performance.now();
    const canCallLiveGemini = Boolean(target.rawFile && apiKey.trim().length >= 16);

    try {
      setPhase('uploading');
      await new Promise((r) => setTimeout(r, 380));
      setPhase('fixing');

      let output;
      if (canCallLiveGemini) {
        output = await callGeminiVision({
          file: target.rawFile,
          apiKey,
          model: effectiveModel,
          language,
          profile,
        });
        setPhase('verifying');
        await new Promise((r) => setTimeout(r, 260));
      } else {
        await new Promise((r) => setTimeout(r, 560));
        setPhase('verifying');
        await new Promise((r) => setTimeout(r, 320));
        const base = SAMPLES[target.sampleId] || SAMPLES['c-pointers'];
        const bugs =
          profile === 'minimal' ? (base.bugs || []).slice(0, Math.max(1, (base.bugs || []).length - 1)) : base.bugs || [];
        output = {
          ...base,
          id: `run-${Date.now()}`,
          fileName: target.name,
          fileSize: target.sizeLabel,
          language: language === 'auto' ? base.language : language,
          badge: apiKey.trim() ? `Preview · ${effectiveModel}` : 'Demo preview',
          bugs,
        };
        if (target.rawFile && !apiKey.trim()) {
          onToast?.('No API key entered — showing sample preview. Try Free Scanner to scan in your browser.');
        }
      }

      const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
      const finalResult = {
        ...output,
        duration: `${elapsed}s`,
        modelUsed: effectiveModel,
        profileUsed: profile,
      };

      setResult(finalResult);
      setQuizAnswers({});
      setFlashIdx(0);
      setFlashFlipped(false);
      setMdEdited(false);
      setMdDraft(buildMarkdown(finalResult, mdOpts));
      setOutTab('notes');
      setPhase('done');
      onRunComplete?.(finalResult, maskApiKey(apiKey));
      onToast?.(
        canCallLiveGemini
          ? `Repaired with ${effectiveModel}`
          : `Processed ${finalResult.fileName} (${finalResult.bugs?.length || 0} fixes)`
      );
    } catch (err) {
      setPhase('error');
      const msg = err?.message || 'Gemini Vision request failed.';
      setRunError(msg);
      onToast?.('Gemini request failed — see studio notice');
    }
  };

  const copyCode = () => {
    if (!result?.code) return;
    navigator.clipboard?.writeText(result.code).then(() => {
      setCopiedCode(true);
      onToast?.('Copied repaired code');
      window.setTimeout(() => setCopiedCode(false), 1600);
    });
  };

  const copyMarkdown = () => {
    navigator.clipboard?.writeText(mdDraft).then(() => {
      setCopiedMd(true);
      onToast?.('Copied Markdown notes');
      window.setTimeout(() => setCopiedMd(false), 1600);
    });
  };

  const downloadBlob = (content, fileName, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.(`Downloaded ${fileName}`);
  };

  const downloadMarkdown = () => {
    const base = (result?.fileName || 'heisenbug').replace(/\.[^.]+$/, '');
    downloadBlob(mdDraft, `${base}_notes.md`, 'text/markdown;charset=utf-8');
  };

  const downloadHtml = () => {
    if (!result) return;
    const base = (result.fileName || 'heisenbug').replace(/\.[^.]+$/, '');
    const html = buildHtmlExport(result, mdOpts);
    downloadBlob(html, `${base}_notes.html`, 'text/html;charset=utf-8');
  };

  const running = phase === 'uploading' || phase === 'fixing' || phase === 'verifying';
  const activeStepIdx = PIPELINE_STEPS.findIndex((s) => s.id === phase);

  const quizItems = result?.quiz || [];
  const quizAnsweredCount = Object.keys(quizAnswers).length;
  const quizCorrectCount = quizItems.reduce(
    (sum, item, idx) => (quizAnswers[idx] === item.answer ? sum + 1 : sum),
    0
  );

  return (
    <div>
      {/* Cobalt Header */}
      <section className="no-print bg-cobalt px-5 pb-12 pt-11 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1 text-[12.5px] font-medium text-blush">
              <Sparkles className="h-3.5 w-3.5" /> API Key Scanner
            </span>

            {onStartTutorial && (
              <button
                type="button"
                onClick={onStartTutorial}
                className="text-[13px] font-medium text-blush underline underline-offset-4 transition-colors hover:text-white"
              >
                Take quick guided tour
              </button>
            )}
          </div>

          <h1 className="weav-display mt-4 max-w-[19ch] text-[clamp(2.25rem,4.6vw,3.6rem)] text-blush">
            <BlurText text="API Key Scanner" delay={35} as="span" />
          </h1>
          <p className="mt-3 max-w-[56ch] text-[16.5px] font-normal text-white/85">
            Best for messy handwriting and heavily blurred scans. Use your own free Google Gemini key to rebuild clean code, inspect every fix, and generate study notes.
          </p>

          {/* Quick switch banner to Free Scanner */}
          <button
            type="button"
            onClick={() => onNavigate?.('no-key')}
            className="mt-6 inline-flex w-full max-w-[520px] items-center justify-between gap-3 rounded-2xl border border-blush/35 bg-white/10 px-4 py-3 text-left text-[14px] text-white backdrop-blur-xs transition-colors hover:bg-white/18 sm:w-auto"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blush text-cobalt">
                <Cpu className="h-4 w-4" />
              </span>
              <span>
                <strong className="font-semibold text-blush">No API key?</strong>{' '}
                Open Free Scanner
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-blush" />
          </button>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* Blush Studio Band */}
      <section id="studio" className="scroll-mt-4 bg-blush px-3 pb-16 pt-8 sm:px-6 lg:px-10 lg:pb-24">
        <div className="mx-auto max-w-[1260px]">
          <AnimatedContent distance={16} className="weav-card overflow-hidden p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[410px_minmax(0,1fr)]">
              {/* Left Control Rail */}
              <div className="no-print flex flex-col gap-5 rounded-[18px] border border-hairline bg-white p-5 sm:p-6">
                {/* Drag-Drop PDF / Image Zone with Image Preview Thumbnail */}
                <div
                  data-tour="upload"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFile(e.dataTransfer?.files?.[0]);
                  }}
                  className={`cursor-pointer rounded-[14px] border-2 border-dashed p-5 text-center transition-colors ${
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
                    <div className="flex flex-col items-center gap-2 py-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-cobalt shadow-xs">
                        <Upload className="h-5 w-5" />
                      </span>
                      <p className="text-[14.5px] font-semibold text-espresso">Drop a scanned PDF or image</p>
                      <p className="text-[12px] text-espresso-muted">PDF, PNG, JPG, or WebP</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 text-left">
                      <div className="flex min-w-0 items-center gap-3">
                        {previewUrl ? (
                          <img
                            src={previewUrl}
                            alt={`Preview of ${selectedFile.name}`}
                            className="h-12 w-12 shrink-0 rounded-xl border border-hairline object-cover shadow-xs"
                          />
                        ) : (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white">
                            {selectedFile.isImage ? (
                              <ImageIcon className="h-5 w-5" />
                            ) : (
                              <FileText className="h-5 w-5" />
                            )}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold text-espresso">
                            {selectedFile.name}
                          </p>
                          <p className="text-[12px] text-espresso-muted">
                            {selectedFile.sizeLabel}
                            {selectedFile.isSample ? ' · Sample preset' : previewUrl ? ' · Image preview' : ' · Ready'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearSelectedFile();
                        }}
                        className="rounded-lg p-1.5 text-espresso-muted hover:bg-white hover:text-rose-600"
                        aria-label="Remove selected file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Sample Picker (4 Presets) */}
                <div className="space-y-2">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-espresso-muted">
                    Or pick a sample scan (4)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {SAMPLE_LIST.map((sample) => {
                      const active = selectedFile?.sampleId === sample.id && selectedFile?.isSample;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => loadSample(sample.id)}
                          className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all ${
                            active
                              ? 'border-cobalt bg-blush-soft text-cobalt shadow-xs'
                              : 'border-hairline bg-stone-soft/70 text-espresso hover:border-cobalt/40 hover:bg-white'
                          }`}
                        >
                          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-cobalt">
                            {sample.language}
                          </span>
                          <span className="mt-0.5 line-clamp-1 w-full text-[12px] font-medium">
                            {sample.badge || sample.fileName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Single Masked Gemini API Key Input */}
                <div data-tour="apikey" className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="tool-gemini-key" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-espresso">
                      <KeyRound className="h-3.5 w-3.5 text-cobalt" /> Gemini API key
                    </label>
                    <button
                      type="button"
                      onClick={onOpenKeyGuide}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-cobalt hover:underline"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> How to get a key
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="tool-gemini-key"
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => onApiKeyChange?.(e.target.value)}
                      placeholder="AIza… or AQ…"
                      className="h-10 flex-1 rounded-[11px] border border-hairline bg-stone-soft px-3 font-mono text-[12.5px] text-espresso outline-none transition-colors focus:border-cobalt focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((s) => !s)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-hairline bg-white text-espresso-muted hover:text-espresso"
                      aria-label={showKey ? 'Hide API key' : 'Show API key'}
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[11.5px] text-espresso-muted">
                    Stored only in this browser. Active label:{' '}
                    <span className="font-mono font-medium text-espresso">{maskApiKey(apiKey)}</span>
                  </p>
                </div>

                {/* Model + Language selectors */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="tool-model" className="block text-[12.5px] font-medium text-espresso">
                      Model
                    </label>
                    <select
                      id="tool-model"
                      value={modelPreset}
                      onChange={(e) => setModelPreset(e.target.value)}
                      className="h-10 w-full rounded-[11px] border border-hairline bg-stone-soft px-2.5 text-[12.5px] font-medium text-espresso outline-none focus:border-cobalt"
                    >
                      {MODEL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="tool-lang" className="block text-[12.5px] font-medium text-espresso">
                      Language
                    </label>
                    <select
                      id="tool-lang"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="h-10 w-full rounded-[11px] border border-hairline bg-stone-soft px-2.5 text-[12.5px] font-medium text-espresso outline-none focus:border-cobalt"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {modelPreset === 'custom' && (
                  <input
                    type="text"
                    value={customModel}
                    onChange={(e) => setCustomModel(e.target.value)}
                    placeholder="Enter Gemini model ID (e.g. gemini-3.6-flash)"
                    aria-label="Custom Gemini model ID"
                    className="h-10 w-full rounded-[11px] border border-hairline bg-stone-soft px-3 font-mono text-[12.5px] text-espresso outline-none focus:border-cobalt"
                  />
                )}

                {/* Healing Profile */}
                <div className="space-y-1.5">
                  <p className="text-[12.5px] font-medium text-espresso">Healing profile</p>
                  <SegmentedPill
                    ariaLabel="Healing profile"
                    options={PROFILE_OPTIONS}
                    value={profile}
                    onChange={setProfile}
                    className="w-full justify-between"
                  />
                  <p className="text-[11.5px] text-espresso-muted">{PROFILE_DESCRIPTIONS[profile]}</p>
                </div>

                {/* Primary CTA */}
                <button
                  data-tour="submit"
                  type="button"
                  onClick={handleRun}
                  disabled={running}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-cobalt text-[15px] font-semibold text-white transition-colors hover:bg-cobalt-dark disabled:opacity-75"
                >
                  {running ? (
                    <span className="inline-flex items-center gap-2.5">
                      <LogoLoader size={20} tone="light" layout="inline" />
                      <span>
                        {phase === 'uploading'
                          ? 'Inspecting & encoding…'
                          : phase === 'fixing'
                          ? `Reading with ${effectiveModel}…`
                          : 'Building diff & notes…'}
                      </span>
                    </span>
                  ) : (
                    <>
                      Fix My PDF <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                {/* Animated 3-Step Pipeline Bar */}
                <div className="rounded-xl border border-hairline bg-stone-soft/80 p-3">
                  <div className="flex items-center justify-between gap-1.5">
                    {PIPELINE_STEPS.map((step, idx) => {
                      const done = phase === 'done' || (activeStepIdx > idx && running);
                      const current = activeStepIdx === idx && running;
                      return (
                        <div key={step.id} className="flex flex-1 flex-col gap-1.5">
                          <div className="h-1.5 overflow-hidden rounded-full bg-espresso/10">
                            <motion.div
                              initial={false}
                              animate={{
                                width: done ? '100%' : current ? '65%' : '0%',
                              }}
                              transition={{ duration: 0.35 }}
                              className={`h-full rounded-full ${
                                done ? 'bg-cobalt' : current ? 'bg-cobalt/70' : 'bg-transparent'
                              }`}
                            />
                          </div>
                          <span
                            className={`flex items-center gap-1 text-[10.5px] font-medium ${
                              done || current ? 'text-cobalt' : 'text-espresso-muted'
                            }`}
                          >
                            {done && <Check className="h-3 w-3 shrink-0" />}
                            <span className="truncate">{step.label}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Error Notice with Free Scanner Escape Hatch */}
                {runError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-[12.5px] text-rose-800">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <div className="space-y-1.5">
                        <p className="font-semibold">Live API call failed</p>
                        <p className="leading-snug text-rose-700">{runError}</p>
                        <button
                          type="button"
                          onClick={() => onNavigate?.('no-key')}
                          className="font-semibold text-cobalt underline underline-offset-4"
                        >
                          Open Free Scanner instead →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 4-Tab Output Studio */}
              <div className="relative flex min-w-0 flex-col rounded-[18px] bg-stone-soft p-5 sm:p-6">
                <AnimatePresence>
                  {running && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="no-print absolute inset-0 z-20 flex flex-col items-center justify-center rounded-[18px] bg-stone-soft/90 p-6 backdrop-blur-[2px]"
                    >
                      <LogoLoader
                        size={58}
                        tone="cobalt"
                        label={
                          phase === 'uploading'
                            ? 'Inspecting your file…'
                            : phase === 'fixing'
                            ? `Scanning with ${effectiveModel}…`
                            : 'Preparing notes & diff…'
                        }
                        sublabel="Rebuilding clean code, spotting scan mistakes, and generating study checks."
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* Output Top Header */}
                <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
                  <SegmentedPill
                    ariaLabel="Output view"
                    value={outTab}
                    onChange={setOutTab}
                    className="max-w-full overflow-x-auto"
                    options={[
                      { value: 'notes', label: 'Notes' },
                      { value: 'diff', label: `Diff Report (${result?.bugs?.length || 0})` },
                      { value: 'markdown', label: 'Markdown' },
                      { value: 'quiz', label: `Study Quiz (${quizItems.length})` },
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="rounded-full border border-hairline bg-white px-2.5 py-1 font-mono font-medium text-cobalt">
                      {result?.language || 'C'}
                    </span>
                    <span className="rounded-full border border-hairline bg-white px-2.5 py-1 font-mono text-espresso-muted">
                      {result?.confidence || '98%'}
                    </span>
                    {result?.duration && (
                      <span className="hidden rounded-full border border-hairline bg-white px-2.5 py-1 font-mono text-espresso-muted sm:inline-flex">
                        {result.duration}
                      </span>
                    )}
                  </div>
                </div>

                {/* Output Summary Banner */}
                <div className="mb-5 rounded-2xl border border-hairline bg-white px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-cobalt">
                        {result?.fileName || 'lecture_04_pointers.pdf'} · {result?.badge || 'Gemini Vision'}
                      </p>
                      <h2 className="weav-subhead mt-1 text-[21px] text-espresso sm:text-[23px]">
                        {result?.title || 'Repaired Notes'}
                      </h2>
                      <p className="mt-1 text-[13.5px] text-espresso-muted">
                        {result?.summary || 'Cleaned code, diff audit, and study notes ready to copy.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadMarkdown()}
                      className="no-print inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline bg-stone-soft px-3 text-[12.5px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                    >
                      <Download className="h-3.5 w-3.5" /> .md
                    </button>
                  </div>
                </div>

                {/* Animated Tab Content */}
                <AnimatePresence mode="wait">
                  {outTab === 'notes' && (
                    <motion.div
                      key="tab-notes"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-5"
                    >
                      {/* Theory bullets */}
                      {result?.theory?.length > 0 && (
                        <SoftTiltCard className="rounded-2xl border border-hairline bg-white p-5">
                          <p className="mb-3 flex items-center gap-1.5 font-display text-[14.5px] font-semibold text-espresso">
                            <BookOpen className="h-4 w-4 text-cobalt" /> Key Concepts
                          </p>
                          <ul className="space-y-2.5">
                            {result.theory.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-espresso/90">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                                <span>
                                  <strong className="font-semibold text-espresso">{item.label}:</strong>{' '}
                                  {item.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </SoftTiltCard>
                      )}

                      {/* Quick-reference formulas */}
                      {result?.formulas?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {result.formulas.map((formula, idx) => (
                            <span
                              key={idx}
                              className="rounded-xl border border-cobalt/20 bg-blush/65 px-3 py-1.5 font-mono text-[12px] font-medium text-cobalt"
                            >
                              {formula}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Verified Syntax-Highlighted Code */}
                      <div className="overflow-hidden rounded-2xl bg-espresso text-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[12px] text-white/70">
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <FileCode2 className="h-3.5 w-3.5 text-blush" />
                            {result?.codeLabel || `repaired.${(result?.language || 'c').toLowerCase()}`}
                          </span>
                          <div className="no-print flex items-center gap-2">
                            <button
                              type="button"
                              onClick={copyCode}
                              className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-[11.5px] font-medium text-white/90 hover:bg-white/10"
                            >
                              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                              {copiedCode ? 'Copied' : 'Copy code'}
                            </button>
                          </div>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.7]">
                          <code
                            dangerouslySetInnerHTML={{
                              __html: highlightCode(result?.code || '', result?.language || 'auto'),
                            }}
                          />
                        </pre>
                      </div>
                    </motion.div>
                  )}

                  {outTab === 'diff' && (
                    <motion.div
                      key="tab-diff"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                    >
                      <CodeDiffViewer
                        before={result?.rawOcr || ''}
                        after={result?.code || ''}
                        bugs={result?.bugs || []}
                        language={result?.language || 'C'}
                        fileName={result?.codeLabel || result?.fileName || 'repaired_code'}
                        title="Gemini OCR Diff Report"
                        onToast={onToast}
                        defaultMode="split"
                        showFilters={true}
                        showActions={true}
                        showExplanations={true}
                        emptyMessage="No line-by-line differences detected between raw scan and repaired output."
                      />
                    </motion.div>
                  )}

                  {outTab === 'markdown' && (
                    <motion.div
                      key="tab-markdown"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-4"
                    >
                      {/* Section toggles + export buttons */}
                      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-white p-3.5">
                        <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
                          {[
                            { key: 'theory', label: 'Notes' },
                            { key: 'code', label: 'Code' },
                            { key: 'diff', label: 'Diff log' },
                            { key: 'quiz', label: 'Quiz' },
                          ].map((sec) => (
                            <label key={sec.key} className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-espresso">
                              <input
                                type="checkbox"
                                checked={mdOpts[sec.key]}
                                onChange={(e) => {
                                  setMdEdited(false);
                                  setMdOpts((prev) => ({ ...prev, [sec.key]: e.target.checked }));
                                }}
                                className="h-3.5 w-3.5 accent-cobalt"
                              />
                              {sec.label}
                            </label>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {mdEdited && (
                            <button
                              type="button"
                              onClick={() => {
                                setMdEdited(false);
                                setMdDraft(buildMarkdown(result, mdOpts));
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline px-2.5 text-[12px] font-medium text-espresso-muted hover:text-espresso"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={copyMarkdown}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline bg-stone-soft px-2.5 text-[12px] font-medium text-espresso hover:border-cobalt/40 hover:text-cobalt"
                          >
                            {copiedMd ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedMd ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={downloadMarkdown}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-cobalt px-2.5 text-[12px] font-medium text-white hover:bg-cobalt-dark"
                          >
                            <Download className="h-3.5 w-3.5" /> .md
                          </button>
                          <button
                            type="button"
                            onClick={downloadHtml}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso hover:border-cobalt/40 hover:text-cobalt"
                          >
                            <Download className="h-3.5 w-3.5" /> .html
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso hover:border-cobalt/40 hover:text-cobalt"
                          >
                            <Printer className="h-3.5 w-3.5" /> Print
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={mdDraft}
                        onChange={(e) => {
                          setMdEdited(true);
                          setMdDraft(e.target.value);
                        }}
                        aria-label="Editable Markdown notes"
                        spellCheck={false}
                        className="min-h-[380px] w-full resize-y rounded-2xl border border-hairline bg-white p-5 font-mono text-[12.5px] leading-[1.65] text-espresso outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/15"
                      />
                    </motion.div>
                  )}

                  {outTab === 'quiz' && (
                    <motion.div
                      key="tab-quiz"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-4"
                    >
                      {/* Live Score Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-white px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 items-center rounded-xl bg-blush px-3 font-mono text-[13px] font-semibold text-cobalt">
                            Score: {quizCorrectCount}/{quizItems.length || 0}
                          </span>
                          <span className="text-[13px] text-espresso-muted">
                            {quizAnsweredCount} of {quizItems.length} answered
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {flashcards.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setShowFlashcards((v) => !v)}
                              className="inline-flex h-8 items-center rounded-lg border border-hairline bg-stone-soft px-3 text-[12px] font-medium text-espresso hover:border-cobalt/40 hover:text-cobalt"
                            >
                              {showFlashcards ? 'Show Quiz' : `Flashcards (${flashcards.length})`}
                            </button>
                          )}
                          {quizAnsweredCount > 0 && !showFlashcards && (
                            <button
                              type="button"
                              onClick={() => setQuizAnswers({})}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline px-2.5 text-[12px] font-medium text-espresso-muted hover:text-espresso"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset Quiz
                            </button>
                          )}
                        </div>
                      </div>

                      {showFlashcards && flashcards.length > 0 ? (
                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={() => setFlashFlipped((f) => !f)}
                            className="flex min-h-[210px] w-full flex-col items-center justify-center rounded-2xl border border-hairline bg-white p-8 text-center shadow-xs transition-colors hover:border-cobalt/40"
                          >
                            <span className="rounded-full bg-blush px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cobalt">
                              {flashFlipped ? 'ANSWER' : flashcards[flashIdx]?.tag || 'CONCEPT'}
                            </span>
                            <p className="mt-4 max-w-[46ch] font-display text-[19px] font-semibold leading-snug text-espresso">
                              {flashFlipped ? flashcards[flashIdx]?.a : flashcards[flashIdx]?.q}
                            </p>
                            <span className="mt-5 text-[12px] text-espresso-muted">
                              Click card to {flashFlipped ? 'see question' : 'reveal answer'}
                            </span>
                          </button>

                          <div className="flex items-center justify-between text-[13px]">
                            <button
                              type="button"
                              onClick={() => {
                                setFlashFlipped(false);
                                setFlashIdx((i) => (i - 1 + flashcards.length) % flashcards.length);
                              }}
                              className="rounded-lg border border-hairline bg-white px-3 py-1.5 font-medium text-espresso hover:border-cobalt/40"
                            >
                              Previous
                            </button>
                            <span className="font-mono text-espresso-muted">
                              {flashIdx + 1} / {flashcards.length}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setFlashFlipped(false);
                                setFlashIdx((i) => (i + 1) % flashcards.length);
                              }}
                              className="rounded-lg border border-hairline bg-white px-3 py-1.5 font-medium text-espresso hover:border-cobalt/40"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      ) : quizItems.length === 0 ? (
                        <div className="rounded-2xl border border-hairline bg-white p-10 text-center text-[14px] text-espresso-muted">
                          No quiz questions generated for this scan yet.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {quizItems.map((item, qIdx) => {
                            const picked = quizAnswers[qIdx];
                            const hasAnswered = picked !== undefined;
                            const isCorrect = picked === item.answer;
                            return (
                              <div key={qIdx} className="rounded-2xl border border-hairline bg-white p-5">
                                <p className="font-display text-[15.5px] font-semibold leading-snug text-espresso">
                                  <span className="mr-2 font-mono text-[13px] text-cobalt">
                                    Q{qIdx + 1}.
                                  </span>
                                  {item.q}
                                </p>
                                <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {(item.options || []).map((opt, oIdx) => {
                                    const chosen = picked === oIdx;
                                    const right = oIdx === item.answer;
                                    let cls =
                                      'border-hairline bg-stone-soft/70 text-espresso hover:border-cobalt/40 hover:bg-white';
                                    if (hasAnswered) {
                                      if (right) {
                                        cls = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                                      } else if (chosen && !right) {
                                        cls = 'border-rose-300 bg-rose-50 text-rose-900';
                                      } else {
                                        cls = 'border-hairline bg-stone-soft/40 text-espresso-muted opacity-75';
                                      }
                                    }
                                    return (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        disabled={hasAnswered}
                                        onClick={() =>
                                          setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                        }
                                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-colors ${cls}`}
                                      >
                                        <span>{opt}</span>
                                        {hasAnswered && right && (
                                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                        )}
                                        {hasAnswered && chosen && !right && (
                                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                {hasAnswered && item.explain && (
                                  <p
                                    className={`mt-3 rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                                      isCorrect
                                        ? 'bg-emerald-50 text-emerald-800'
                                        : 'bg-blush-soft text-espresso'
                                    }`}
                                  >
                                    <strong className="font-semibold">
                                      {isCorrect ? 'Spot on!' : 'Review:'}
                                    </strong>{' '}
                                    {item.explain}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </div>
  );
}
