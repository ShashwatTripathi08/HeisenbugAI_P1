import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Download,
  FileCode2,
  FileText,
  FileUp,
  Layers,
  Lock,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  REPAIR_RULES,
  detectLanguage,
  extractStudyNotes,
  generateFlashcards,
  healCodeWithRules,
  runBrowserOcr,
} from '../utils/offlineEngine.js';
import { buildHtmlExport, buildMarkdown, highlightCode } from '../utils/syntaxHealer.js';
import { AnimatedContent, BlurText, LogoLoader, SpotlightCard } from '../components/reactbits';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import SegmentedPill from '../components/ui/SegmentedPill.jsx';
import CodeDiffViewer from '../components/studio/CodeDiffViewer.jsx';
import { SAMPLES } from '../data/samples.js';
import { DIFF_CHALLENGES } from '../data/libraryData.js';

const LANG_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'C', label: 'C' },
  { value: 'C++', label: 'C++' },
  { value: 'Java', label: 'Java' },
  { value: 'Python', label: 'Python' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'SQL', label: 'SQL' },
];

const EXT_MAP = {
  c: 'c',
  'c++': 'cpp',
  cpp: 'cpp',
  java: 'java',
  python: 'py',
  javascript: 'js',
  typescript: 'ts',
  sql: 'sql',
};

const DEFAULT_PASTE_SNIPPET = `#include (stdio.h>

int main() {
    int arr[5] = (1, 2, 3, 4, 5):
    int ptr = arr
    for(int i=0: i<5: i++) |
        printf("%d\\n", (ptr+i)):
    }
    return 0:
}`;

const FALLBACK_JS_SAMPLE = {
  id: 'js-async-fallback',
  title: 'Async Fetch & Error Handling',
  language: 'JavaScript',
  fileName: 'async_fetch.js',
  badge: 'ES6 Promises',
  broken: `async function loadUsers(url) |
    const res = await fetch(url):
    if (!res.ok) throw new Error(“Failed”):
    const data = await res.json():
    console.log(data.users.length):
    return data:
}`,
};

const FALLBACK_SQL_SAMPLE = {
  id: 'sql-join-fallback',
  title: 'Department Aggregation Query',
  language: 'SQL',
  fileName: 'dept_summary.sql',
  badge: 'Joins & Group By',
  broken: `SELECT d.name, COUNT(e.id) AS headcount
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.active = 1
GROUP BY d.name
ORDER BY headcount DESC:`,
};

function formatFileSize(bytes = 0) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(lang = '') {
  return EXT_MAP[String(lang).trim().toLowerCase()] || 'txt';
}

function downloadBlob(content, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildResultObject({
  rawText,
  fileName,
  fileSize,
  pages = 1,
  languagePref = 'auto',
  enabledRuleIds,
  autoIndent,
  durationSec,
  ocrMode = 'paste',
  titleOverride = null,
}) {
  const normalizedRaw = String(rawText ?? '').replace(/\r\n/g, '\n');
  const healed = healCodeWithRules(normalizedRaw, {
    language: languagePref,
    enabledRules: enabledRuleIds,
    autoIndent,
  });

  const healedCode = healed?.healedCode ?? normalizedRaw;
  const lang = healed?.language || (languagePref !== 'auto' ? languagePref : detectLanguage(normalizedRaw));
  const bugs = Array.isArray(healed?.bugs) ? healed.bugs : [];

  let extractedNotes = { notes: [], formulas: [] };
  try {
    const rawNotes = extractStudyNotes(healedCode, lang);
    if (Array.isArray(rawNotes)) {
      extractedNotes = { notes: rawNotes, formulas: [] };
    } else if (rawNotes && typeof rawNotes === 'object') {
      extractedNotes = {
        notes: Array.isArray(rawNotes.notes)
          ? rawNotes.notes
          : Array.isArray(rawNotes.theory)
          ? rawNotes.theory
          : [],
        formulas: Array.isArray(rawNotes.formulas) ? rawNotes.formulas : [],
      };
    }
  } catch {
    extractedNotes = { notes: [], formulas: [] };
  }

  const mergedTheory =
    healed?.notes?.length > 0
      ? healed.notes
      : extractedNotes.notes.length > 0
      ? extractedNotes.notes
      : [
          {
            label: 'Built-in browser check',
            text: 'Fixed right inside your browser using built-in syntax rules — your file stays private on your device.',
          },
        ];

  const mergedFormulas =
    healed?.formulas?.length > 0
      ? healed.formulas
      : extractedNotes.formulas.length > 0
      ? extractedNotes.formulas
      : [
          `Lines: ${healed?.stats?.totalLines ?? normalizedRaw.split('\n').length}`,
          `Fixed: ${healed?.stats?.fixedLines ?? bugs.length}`,
          `Language: ${lang}`,
        ];

  let flashcards = [];
  try {
    const generated = generateFlashcards(healedCode, lang, mergedTheory);
    if (Array.isArray(generated)) flashcards = generated;
  } catch {
    flashcards = [];
  }

  if (flashcards.length === 0) {
    flashcards = [
      {
        tag: lang,
        q: `How many formatting or syntax glitches were fixed in ${fileName}?`,
        a: `${bugs.length} fix${bugs.length === 1 ? '' : 'es'} detected and cleaned right in your browser across ${normalizedRaw.split('\n').length} lines.`,
      },
      {
        tag: 'Privacy',
        q: 'Where was this code processed?',
        a: 'Right inside your browser on your own device — your code and files are never uploaded to any server.',
      },
    ];
  }

  const confidenceVal = healed?.stats?.confidence;
  const confidenceStr =
    typeof confidenceVal === 'number'
      ? `${confidenceVal.toFixed(1)}%`
      : typeof confidenceVal === 'string' && confidenceVal.trim()
      ? confidenceVal
      : bugs.length
      ? '95.2%'
      : '99.0%';

  const ext = getFileExtension(lang);
  const safeBase = String(fileName || 'local_snippet')
    .replace(/\.(pdf|png|jpg|jpeg|webp|bmp|tiff|txt)$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_');

  const quiz = flashcards.slice(0, 3).map((card) => ({
    q: card.q,
    options: [
      card.a,
      'Not applicable to this snippet',
      'Requires server-side compilation first',
      'Depends on API key permissions',
    ],
    answer: 0,
    explain: card.a,
  }));

  const modeLabel =
    ocrMode === 'pdf-text'
      ? 'PDF Text Reader'
      : ocrMode === 'pdf-ocr'
      ? 'PDF Page Scanner'
      : ocrMode === 'image-ocr'
      ? 'Image Text Scanner'
      : ocrMode === 'sample'
      ? 'Sample Snippet'
      : 'Built-in Code Fixer';

  return {
    id: `local-${Date.now()}`,
    fileName: fileName || `pasted_code.${ext}`,
    fileSize: fileSize || `${normalizedRaw.length} chars`,
    pages,
    language: lang,
    badge: 'Free Mode',
    modeLabel,
    title: titleOverride || `Free Scan — ${lang} (${fileName || 'Snippet'})`,
    topic: `Browser ${modeLabel} + automatic syntax cleanup`,
    summary: bugs.length
      ? `Cleaned ${bugs.length} scan error${bugs.length === 1 ? '' : 's'} across ${healed?.stats?.fixedLines ?? bugs.length} line${(healed?.stats?.fixedLines ?? bugs.length) === 1 ? '' : 's'} right in your browser using ${modeLabel}.`
      : `Checked ${healed?.stats?.totalLines ?? normalizedRaw.split('\n').length} lines cleanly with ${modeLabel} — no common scan glitches found.`,
    duration: typeof durationSec === 'number' ? `${durationSec.toFixed(2)}s` : '0.03s',
    confidence: confidenceStr,
    stats: healed?.stats || {
      totalLines: normalizedRaw.split('\n').length,
      fixedLines: bugs.length,
      rulesTriggered: new Set(bugs.map((b) => b.ruleId).filter(Boolean)).size,
      confidence: confidenceStr,
    },
    theory: mergedTheory,
    formulas: mergedFormulas,
    codeLabel: `${safeBase || 'repaired'}.${ext}`,
    rawOcr: normalizedRaw,
    code: healedCode,
    bugs,
    flashcards,
    quiz,
  };
}

function getDefaultEnabledRuleIds() {
  const map = {};
  (REPAIR_RULES || []).forEach((rule) => {
    map[rule.id] = rule.enabledByDefault !== false;
  });
  return map;
}

export default function NoKeyStudioPage({ onRunComplete, onToast, onNavigate }) {
  const reduced = useReducedMotion();
  const fileInputRef = useRef(null);
  const outputRef = useRef(null);

  const [inputMode, setInputMode] = useState('paste'); // 'upload' | 'paste' | 'sample'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [pasteCode, setPasteCode] = useState(DEFAULT_PASTE_SNIPPET);
  const [liveAutoHeal, setLiveAutoHeal] = useState(true);

  const [languagePref, setLanguagePref] = useState('auto');
  const [autoIndent, setAutoIndent] = useState(true);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [enabledRulesMap, setEnabledRulesMap] = useState(() => getDefaultEnabledRuleIds());

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ stage: '', pct: 0, message: '', page: null, totalPages: null });
  const [ocrError, setOcrError] = useState(null);

  const [result, setResult] = useState(() =>
    buildResultObject({
      rawText: DEFAULT_PASTE_SNIPPET,
      fileName: 'lecture_04_pointers.c',
      languagePref: 'auto',
      enabledRuleIds: (REPAIR_RULES || []).filter((r) => r.enabledByDefault !== false).map((r) => r.id),
      autoIndent: true,
      durationSec: 0.02,
      ocrMode: 'paste',
      titleOverride: 'Local Repair — C Pointers Demo',
    })
  );

  const [activeTab, setActiveTab] = useState('diff'); // 'notes' | 'diff' | 'markdown' | 'flashcards' | 'raw'
  const [markdownDraft, setMarkdownDraft] = useState('');
  const [rawDraft, setRawDraft] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  // Flashcards state
  const [cardsOrder, setCardsOrder] = useState([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Sync preview object URL cleanly
  useEffect(() => {
    if (!selectedFile || !selectedFile.type?.startsWith('image/')) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Sync markdown, raw draft, and flashcard order whenever a new result lands
  useEffect(() => {
    if (!result) return;
    try {
      setMarkdownDraft(buildMarkdown(result));
    } catch {
      setMarkdownDraft(`# ${result.title}\n\n\`\`\`\n${result.code}\n\`\`\``);
    }
    setRawDraft(result.rawOcr || '');
    const cards = Array.isArray(result.flashcards) ? result.flashcards : [];
    setCardsOrder(cards);
    setCardIndex(0);
    setCardFlipped(false);
  }, [result]);

  const enabledRuleIds = useMemo(
    () => (REPAIR_RULES || []).filter((r) => enabledRulesMap[r.id]).map((r) => r.id),
    [enabledRulesMap]
  );

  const enabledCount = enabledRuleIds.length;
  const totalRulesCount = (REPAIR_RULES || []).length;

  // Build 6 real samples across C, C++, Java, Python, JavaScript, SQL
  const sampleCards = useMemo(() => {
    const core = [
      SAMPLES['c-pointers'],
      SAMPLES['cpp-list'],
      SAMPLES['java-oop'],
      SAMPLES['python-recursion'],
    ]
      .filter(Boolean)
      .map((s) => ({
        id: s.id,
        title: s.title.replace(/^[^—]+—\s*/, ''),
        language: s.language,
        fileName: s.codeLabel || s.fileName,
        badge: s.badge,
        broken: s.rawOcr,
        bugsCount: s.bugs?.length || 0,
      }));

    const jsChallenge = (DIFF_CHALLENGES || []).find((c) => /javascript|js/i.test(c.lang));
    const sqlChallenge = (DIFF_CHALLENGES || []).find((c) => /sql/i.test(c.lang));

    const jsItem = jsChallenge
      ? {
          id: jsChallenge.id,
          title: jsChallenge.title,
          language: 'JavaScript',
          fileName: `${jsChallenge.id}.js`,
          badge: jsChallenge.tags?.[0] || 'ES6',
          broken: jsChallenge.broken,
          bugsCount: null,
        }
      : FALLBACK_JS_SAMPLE;

    const sqlItem = sqlChallenge
      ? {
          id: sqlChallenge.id,
          title: sqlChallenge.title,
          language: 'SQL',
          fileName: `${sqlChallenge.id}.sql`,
          badge: sqlChallenge.tags?.[0] || 'Query',
          broken: sqlChallenge.broken,
          bugsCount: null,
        }
      : FALLBACK_SQL_SAMPLE;

    return [...core, jsItem, sqlItem];
  }, []);

  const detectedPasteLang = useMemo(() => {
    if (languagePref !== 'auto') return languagePref;
    try {
      return detectLanguage(pasteCode || '');
    } catch {
      return 'C';
    }
  }, [pasteCode, languagePref]);

  // Live auto-heal preview when typing in paste mode (does NOT spam History)
  useEffect(() => {
    if (inputMode !== 'paste' || !liveAutoHeal || !pasteCode.trim()) return undefined;
    const timer = window.setTimeout(() => {
      const next = buildResultObject({
        rawText: pasteCode,
        fileName: `pasted_${detectedPasteLang.toLowerCase().replace('c++', 'cpp')}.${getFileExtension(detectedPasteLang)}`,
        languagePref,
        enabledRuleIds,
        autoIndent,
        durationSec: 0.02,
        ocrMode: 'paste',
      });
      setResult(next);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [inputMode, liveAutoHeal, pasteCode, languagePref, enabledRuleIds, autoIndent, detectedPasteLang]);

  const notify = useCallback(
    (msg) => {
      if (onToast) onToast(msg);
    },
    [onToast]
  );

  const commitResult = useCallback(
    (nextResult, switchTab = null, scrollToOutput = false) => {
      setResult(nextResult);
      if (switchTab) setActiveTab(switchTab);
      if (onRunComplete) onRunComplete(nextResult, 'Free Mode');
      if (scrollToOutput) {
        window.setTimeout(() => {
          outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    },
    [onRunComplete]
  );

  const handleFileAccepted = (file) => {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImg = file.type?.startsWith('image/') || /\.(png|jpe?g|webp|bmp|tiff?)$/i.test(file.name);
    if (!isPdf && !isImg) {
      setOcrError('Unsupported file format. Please drop a PDF or image (PNG, JPG, WebP, BMP).');
      return;
    }
    setOcrError(null);
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    handleFileAccepted(dropped);
  };

  const handleRunOcr = async () => {
    if (!selectedFile || running) return;
    setRunning(true);
    setOcrError(null);
    setProgress({ stage: 'starting', pct: 4, message: 'Starting browser scanner…', page: null, totalPages: null });
    const startedAt = performance.now();

    try {
      const isPdf = selectedFile.type === 'application/pdf' || /\.pdf$/i.test(selectedFile.name);
      const ocrOutput = await runBrowserOcr(
        selectedFile,
        { ocrLang: 'eng', maxPages: 5 },
        (info) => {
          if (!info) return;
          const pct =
            typeof info.pct === 'number'
              ? Math.max(0, Math.min(100, Math.round(info.pct)))
              : typeof info.progress === 'number'
              ? Math.max(0, Math.min(100, Math.round(info.progress * 100)))
              : 25;
          const pageMatch = typeof info.message === 'string' ? info.message.match(/page\s+(\d+)\s*\/\s*(\d+)/i) : null;
          setProgress({
            stage: info.stage || 'processing',
            pct,
            message: info.message || 'Scanning right in your browser…',
            page: info.page ?? (pageMatch ? Number(pageMatch[1]) : null),
            totalPages: info.totalPages ?? info.pages ?? (pageMatch ? Number(pageMatch[2]) : null),
          });
        }
      );

      const rawText =
        typeof ocrOutput === 'string'
          ? ocrOutput
          : ocrOutput?.text ?? ocrOutput?.rawText ?? '';

      const pageCount =
        typeof ocrOutput === 'object' && ocrOutput
          ? ocrOutput.pages ?? ocrOutput.processedPages ?? 1
          : 1;

      const ocrMode =
        typeof ocrOutput === 'object' && ocrOutput?.method === 'pdf-text'
          ? 'pdf-text'
          : typeof ocrOutput === 'object' && ocrOutput?.method === 'pdf-ocr'
          ? 'pdf-ocr'
          : isPdf
          ? 'pdf-ocr'
          : 'image-ocr';

      if (!rawText.trim()) {
        throw new Error(
          'No readable text could be pulled from this file. Try a sharper crop, or switch to API Key Scanner for messy handwritten notes.'
        );
      }

      const elapsed = (performance.now() - startedAt) / 1000;
      const nextResult = buildResultObject({
        rawText,
        fileName: selectedFile.name,
        fileSize: formatFileSize(selectedFile.size),
        pages: pageCount,
        languagePref,
        enabledRuleIds,
        autoIndent,
        durationSec: elapsed,
        ocrMode,
      });

      if (typeof ocrOutput === 'object' && ocrOutput?.warnings?.length) {
        nextResult.summary = `${nextResult.summary} (${ocrOutput.warnings[0]})`;
      }

      setProgress({ stage: 'done', pct: 100, message: 'Done — saved to My Scans.', page: pageCount, totalPages: pageCount });
      commitResult(nextResult, 'diff', true);
      notify(`Fixed ${nextResult.bugs.length} issues · Saved to My Scans`);
    } catch (err) {
      const msg = err?.message || 'Could not scan that file. Try pasting the text directly or switching to API Key Scanner.';
      setOcrError(msg);
      notify('Scan stopped — see details');
    } finally {
      setRunning(false);
    }
  };

  const handleRunPaste = () => {
    if (!pasteCode.trim()) {
      notify('Paste some broken code first');
      return;
    }
    const t0 = performance.now();
    const next = buildResultObject({
      rawText: pasteCode,
      fileName: `pasted_${detectedPasteLang.toLowerCase().replace('c++', 'cpp')}.${getFileExtension(detectedPasteLang)}`,
      languagePref,
      enabledRuleIds,
      autoIndent,
      durationSec: Math.max(0.01, (performance.now() - t0) / 1000),
      ocrMode: 'paste',
    });
    commitResult(next, 'diff', true);
    notify(`Fixed ${next.bugs.length} issue${next.bugs.length === 1 ? '' : 's'} · Saved to My Scans`);
  };

  const handleLoadSample = (sample) => {
    const t0 = performance.now();
    setPasteCode(sample.broken);
    const next = buildResultObject({
      rawText: sample.broken,
      fileName: sample.fileName,
      languagePref: sample.language,
      enabledRuleIds,
      autoIndent,
      durationSec: Math.max(0.01, (performance.now() - t0) / 1000),
      ocrMode: 'sample',
      titleOverride: `Free Scan — ${sample.title}`,
    });
    setLanguagePref(sample.language);
    commitResult(next, 'diff', true);
    notify(`Loaded ${sample.language} sample · Saved to My Scans`);
  };

  const handleRehealRaw = () => {
    if (!rawDraft.trim()) {
      notify('Raw OCR text is empty');
      return;
    }
    const next = buildResultObject({
      rawText: rawDraft,
      fileName: result?.fileName || 'edited_ocr.txt',
      fileSize: `${rawDraft.length} chars`,
      pages: result?.pages || 1,
      languagePref,
      enabledRuleIds,
      autoIndent,
      durationSec: 0.02,
      ocrMode: result?.modeLabel?.includes('PDF') ? 'pdf-ocr' : 'paste',
      titleOverride: result?.title,
    });
    commitResult(next, 'diff', false);
    notify(`Re-healed ${next.bugs.length} defect${next.bugs.length === 1 ? '' : 's'} from edited OCR`);
  };

  const toggleRule = (ruleId) => {
    setEnabledRulesMap((prev) => ({ ...prev, [ruleId]: !prev[ruleId] }));
  };

  const setAllRules = (mode) => {
    const next = {};
    (REPAIR_RULES || []).forEach((r) => {
      if (mode === 'all') next[r.id] = true;
      else if (mode === 'none') next[r.id] = false;
      else next[r.id] = r.enabledByDefault !== false;
    });
    setEnabledRulesMap(next);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(result?.code || '');
      setCopiedCode(true);
      notify(`Copied fixed ${result?.language || ''} code`);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      notify('Could not access clipboard');
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownDraft);
      setCopiedMd(true);
      notify('Copied Markdown notes');
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      notify('Could not access clipboard');
    }
  };

  const handleDownloadMarkdown = () => {
    const name = `${(result?.codeLabel || 'notes').replace(/\.[^.]+$/, '')}_notes.md`;
    downloadBlob(markdownDraft, name, 'text/markdown;charset=utf-8');
    notify(`Downloaded ${name}`);
  };

  const handleDownloadHtml = () => {
    const name = `${(result?.codeLabel || 'notes').replace(/\.[^.]+$/, '')}_notes.html`;
    let htmlContent = '';
    try {
      htmlContent = buildHtmlExport({ ...result, markdown: markdownDraft });
    } catch {
      htmlContent = `<!doctype html><html><head><meta charset="utf-8"><title>${result?.title || 'Notes'}</title></head><body><pre>${(result?.code || '').replace(/</g, '&lt;')}</pre></body></html>`;
    }
    downloadBlob(htmlContent, name, 'text/html;charset=utf-8');
    notify(`Downloaded ${name}`);
  };

  const handleShuffleCards = () => {
    if (cardsOrder.length <= 1) return;
    const shuffled = [...cardsOrder];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCardsOrder(shuffled);
    setCardIndex(0);
    setCardFlipped(false);
    notify('Shuffled flashcards');
  };

  const activeCard = cardsOrder[cardIndex] || null;
  const highlightedCodeHtml = useMemo(() => {
    try {
      return highlightCode(result?.code || '', result?.language || 'auto');
    } catch {
      return (result?.code || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }, [result?.code, result?.language]);

  return (
    <div className="bg-stone-bg">
      {/* 1. Cobalt Hero Header */}
      <section className="relative overflow-hidden bg-cobalt px-5 pb-14 pt-12 text-white sm:px-10 lg:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blush/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-white/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1160px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12.5px] font-medium text-blush backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              Runs in your browser · Files stay private on your device
            </span>
          </div>

          <h1 className="weav-display mt-5 max-w-[18ch] text-[clamp(2.45rem,5vw,4.15rem)] text-blush">
            <BlurText text="Free PDF & code scanner." animateBy="words" delay={45} as="span" />
          </h1>

          <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-white/90">
            Drop a printed lecture PDF, screenshot, or pasted code snippet. We clean broken quotes, braces,
            semicolons, and Python spacing right in your browser — no API key, no sign-up, and no uploads.
          </p>

          {/* Supported Languages Showcase (moved from landing hero) */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.08em] text-white/75">
              <Layers className="h-3.5 w-3.5 text-blush" /> Supports
            </span>
            {['C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL'].map((lang) => {
              const active = languagePref === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguagePref(active ? 'auto' : lang)}
                  className={`rounded-full border px-3 py-1 font-mono text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-blush bg-blush text-cobalt'
                      : 'border-white/25 bg-white/10 text-white hover:border-blush/70 hover:bg-white/20'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/15 pt-5 text-[13px] text-white/80">
            <span className="inline-flex items-center gap-2 font-mono">
              <Lock className="h-3.5 w-3.5 text-blush" />
              0 bytes uploaded
            </span>
            <span className="inline-flex items-center gap-2 font-mono">
              <SlidersHorizontal className="h-3.5 w-3.5 text-blush" />
              {totalRulesCount} syntax fix rules
            </span>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('tool')}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-white/20"
            >
              Messy handwriting? API Key Scanner <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Transitional WovenDivider */}
      <WovenDivider topColor="#2052eb" bottomColor="#e7e7e2" accentColor="#fadbe5" variant={0} />

      {/* 3. Full Interactive Studio Card on Warm Stone */}
      <section className="bg-stone-bg px-5 pb-16 pt-10 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1160px] space-y-8">
          <AnimatedContent distance={18} duration={0.45}>
            <div className="weav-card overflow-hidden border border-hairline">
              {/* Studio Input Mode Header */}
              <div className="flex flex-col gap-4 border-b border-hairline bg-white px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="font-display text-[21px] font-semibold tracking-[-0.02em] text-espresso">
                    Free Scanner Studio
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-espresso-muted">
                    Pick how you want to add code. Every run stays private in your browser and saves to My Scans.
                  </p>
                </div>

                <div className="overflow-x-auto pb-1 lg:pb-0">
                  <SegmentedPill
                    ariaLabel="Input mode"
                    value={inputMode}
                    onChange={(m) => {
                      setInputMode(m);
                      setOcrError(null);
                    }}
                    options={[
                      {
                        value: 'upload',
                        label: (
                          <>
                            <Upload className="h-3.5 w-3.5" /> Upload Image / PDF
                          </>
                        ),
                      },
                      {
                        value: 'paste',
                        label: (
                          <>
                            <ClipboardPaste className="h-3.5 w-3.5" /> Paste Broken Code
                          </>
                        ),
                      },
                      {
                        value: 'sample',
                        label: (
                          <>
                            <Sparkles className="h-3.5 w-3.5" /> Load Sample
                          </>
                        ),
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Input Workspace Body */}
              <div className="space-y-5 bg-stone-soft/50 p-5 sm:p-7">
                {inputMode === 'upload' && (
                  <div className="space-y-4">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => !running && fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !running) {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`group flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                        isDragging
                          ? 'border-cobalt bg-cobalt/5'
                          : selectedFile
                          ? 'border-cobalt/60 bg-white'
                          : 'border-espresso/20 bg-white hover:border-cobalt/55 hover:bg-blush-soft/30'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,image/png,image/jpeg,image/webp,image/bmp,image/tiff"
                        className="sr-only"
                        onChange={(e) => handleFileAccepted(e.target.files?.[0])}
                      />

                      {!selectedFile ? (
                        <>
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cobalt/10 text-cobalt transition-transform group-hover:scale-105">
                            <FileUp className="h-7 w-7" />
                          </span>
                          <p className="mt-4 font-display text-[17px] font-semibold text-espresso">
                            Drop a code screenshot, scan, or PDF here
                          </p>
                          <p className="mt-1 max-w-[46ch] text-[13.5px] text-espresso-muted">
                            Supports PNG, JPG, WebP, BMP, and PDF (extracts native PDF text instantly, or OCRs up to 5 scanned pages locally).
                          </p>
                          <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-stone-soft px-3.5 py-1.5 text-[12.5px] font-medium text-espresso">
                            Browse local file
                          </span>
                        </>
                      ) : (
                        <div
                          className="flex w-full max-w-[680px] flex-col items-center gap-5 sm:flex-row sm:text-left"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {previewUrl ? (
                            <div className="relative h-32 w-40 shrink-0 overflow-hidden rounded-xl border border-hairline bg-stone-soft shadow-sm">
                              <img
                                src={previewUrl}
                                alt="Selected scan preview"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-28 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-cobalt/20 bg-cobalt/10 text-cobalt">
                              <FileText className="h-9 w-9" />
                              <span className="mt-1 font-mono text-[10px] font-semibold uppercase">PDF</span>
                            </div>
                          )}

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="truncate font-display text-[16px] font-semibold text-espresso">
                              {selectedFile.name}
                            </p>
                            <p className="text-[13px] text-espresso-muted">
                              {formatFileSize(selectedFile.size)} ·{' '}
                              {previewUrl ? 'Image scan (Tesseract.js WASM OCR)' : 'PDF document (PDF.js + OCR fallback)'}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:justify-start">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={running}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-stone-soft px-3 text-[12px] font-medium text-espresso hover:bg-stone-bg"
                              >
                                Replace file
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedFile(null);
                                  setOcrError(null);
                                  if (fileInputRef.current) fileInputRef.current.value = '';
                                }}
                                disabled={running}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Honest first-run note */}
                    <div className="flex items-start gap-2.5 rounded-xl border border-cobalt/15 bg-white px-4 py-3 text-[12.5px] leading-relaxed text-espresso-muted">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                      <span>
                        <strong className="font-semibold text-espresso">Zero uploads:</strong> First image OCR downloads the Tesseract English language pack (~4–10 MB) once and caches it locally in your browser. Native-text PDFs extract instantaneously without downloading OCR weights.
                      </span>
                    </div>

                    {/* Live Progress Bar */}
                    <AnimatePresence>
                      {(running || progress.stage === 'done') && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="rounded-xl border border-hairline bg-white p-4 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                            {running ? (
                              <LogoLoader
                                size={28}
                                tone="cobalt"
                                layout="inline"
                                label={progress.message || 'Scanning right in your browser…'}
                              />
                            ) : (
                              <span className="inline-flex items-center gap-2 font-medium text-espresso">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cobalt text-white">
                                  <Check className="h-3 w-3" />
                                </span>
                                {progress.message || 'Done — saved to My Scans.'}
                              </span>
                            )}
                            <div className="flex items-center gap-2 font-mono text-[12px] text-espresso-muted">
                              {progress.page && progress.totalPages && (
                                <span className="rounded bg-stone-soft px-2 py-0.5 text-espresso">
                                  Page {progress.page}/{progress.totalPages}
                                </span>
                              )}
                              <span className="font-semibold text-cobalt">{progress.pct}%</span>
                            </div>
                          </div>
                          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-stone-soft">
                            <motion.div
                              className={`h-full rounded-full ${
                                progress.stage === 'done' ? 'bg-espresso' : 'bg-cobalt'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${progress.pct}%` }}
                              transition={{ duration: reduced ? 0 : 0.25 }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {ocrError && (
                      <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <div className="space-y-1">
                          <p className="font-medium">Local extraction stopped</p>
                          <p className="text-rose-700">{ocrError}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {inputMode === 'paste' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-espresso-muted">
                        <span className="inline-flex items-center gap-1 rounded-full bg-cobalt/10 px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-cobalt">
                          Detected: {detectedPasteLang}
                        </span>
                        <span className="font-mono text-[12px]">
                          {pasteCode ? pasteCode.split('\n').length : 0} lines · {pasteCode.length} chars
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-white px-2.5 py-1 text-[12px] font-medium text-espresso">
                          <input
                            type="checkbox"
                            checked={liveAutoHeal}
                            onChange={(e) => setLiveAutoHeal(e.target.checked)}
                            className="h-3.5 w-3.5 rounded accent-cobalt"
                          />
                          Live auto-heal
                        </label>
                        <button
                          type="button"
                          onClick={() => setPasteCode('')}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso-muted hover:text-espresso"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <textarea
                      value={pasteCode}
                      onChange={(e) => setPasteCode(e.target.value)}
                      spellCheck={false}
                      rows={9}
                      placeholder="Paste broken OCR output from Tesseract, Google Lens, PDF copy-paste, or scanned notes…"
                      aria-label="Broken OCR code editor"
                      className="w-full resize-y rounded-2xl border border-white/10 bg-[#1d1a17] p-4 font-mono text-[13px] leading-[1.6] text-[#f4f2ee] placeholder:text-white/35 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/35"
                    />
                  </div>
                )}

                {inputMode === 'sample' && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {sampleCards.map((sample) => (
                      <SpotlightCard
                        key={sample.id}
                        spotlightColor="rgba(32,82,235,0.12)"
                        className="rounded-2xl border border-hairline bg-white transition-transform hover:-translate-y-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadSample(sample)}
                          className="flex h-full w-full flex-col justify-between p-4 text-left"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center rounded-md bg-cobalt px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                                {sample.language}
                              </span>
                              <span className="truncate text-[11px] font-medium text-espresso-muted">
                                {sample.badge}
                              </span>
                            </div>
                            <p className="mt-2.5 font-display text-[15px] font-semibold tracking-[-0.015em] text-espresso">
                              {sample.title}
                            </p>
                            <pre className="mt-2 max-h-[82px] overflow-hidden rounded-lg bg-[#1d1a17] p-2.5 font-mono text-[10.5px] leading-snug text-white/80">
                              {sample.broken}
                            </pre>
                          </div>
                          <div className="mt-3 flex items-center justify-between text-[12px] font-medium text-cobalt">
                            <span>Load &amp; Heal Locally</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                        </button>
                      </SpotlightCard>
                    ))}
                  </div>
                )}

                {/* Collapsible Repair Rules & Language Controls */}
                <div className="overflow-hidden rounded-2xl border border-hairline bg-white">
                  <button
                    type="button"
                    onClick={() => setRulesOpen((v) => !v)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-soft/60"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-stone-soft text-cobalt">
                        <SlidersHorizontal className="h-4 w-4" />
                      </span>
                      <div>
                        <span className="font-display text-[14px] font-semibold text-espresso">
                          Repair Rules &amp; Language Controls
                        </span>
                        <p className="text-[12px] text-espresso-muted">
                          {enabledCount}/{totalRulesCount} rules enabled · Language:{' '}
                          <span className="font-mono font-medium text-espresso">
                            {languagePref === 'auto' ? 'Auto-detect' : languagePref}
                          </span>{' '}
                          · Auto-indent: {autoIndent ? 'On' : 'Off'}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full border border-hairline bg-stone-soft px-3 py-1 text-[12px] font-medium text-espresso">
                      {rulesOpen ? 'Hide controls' : 'Customize rules'}
                      {rulesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {rulesOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduced ? 0 : 0.2 }}
                        className="overflow-hidden border-t border-hairline"
                      >
                        <div className="space-y-5 p-4 sm:p-5">
                          {/* Language override + Auto-indent */}
                          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="mr-1 text-[12px] font-semibold uppercase tracking-[0.05em] text-espresso-muted">
                                Language
                              </span>
                              {LANG_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setLanguagePref(opt.value)}
                                  className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                                    languagePref === opt.value
                                      ? 'bg-cobalt text-white'
                                      : 'border border-hairline bg-stone-soft text-espresso-muted hover:text-espresso'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-stone-soft px-3 py-1.5 text-[12.5px] font-medium text-espresso">
                                <input
                                  type="checkbox"
                                  checked={autoIndent}
                                  onChange={(e) => setAutoIndent(e.target.checked)}
                                  className="h-3.5 w-3.5 accent-cobalt"
                                />
                                Auto-indent blocks
                              </label>
                            </div>
                          </div>

                          {/* Rule batch toggles */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
                            <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-espresso-muted">
                              Deterministic OCR Rules ({enabledCount}/{totalRulesCount})
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                              <button
                                type="button"
                                onClick={() => setAllRules('all')}
                                className="rounded-lg border border-hairline bg-white px-2.5 py-1 font-medium text-espresso hover:bg-stone-soft"
                              >
                                Enable All
                              </button>
                              <button
                                type="button"
                                onClick={() => setAllRules('defaults')}
                                className="rounded-lg border border-hairline bg-white px-2.5 py-1 font-medium text-espresso hover:bg-stone-soft"
                              >
                                Defaults
                              </button>
                              <button
                                type="button"
                                onClick={() => setAllRules('none')}
                                className="rounded-lg border border-hairline bg-white px-2.5 py-1 font-medium text-espresso-muted hover:text-rose-600"
                              >
                                Disable All
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {(REPAIR_RULES || []).map((rule) => {
                              const checked = Boolean(enabledRulesMap[rule.id]);
                              return (
                                <label
                                  key={rule.id}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                                    checked
                                      ? 'border-cobalt/35 bg-cobalt/[0.04]'
                                      : 'border-hairline bg-stone-soft/50 opacity-75 hover:opacity-100'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleRule(rule.id)}
                                    className="mt-0.5 h-4 w-4 shrink-0 accent-cobalt"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[12.5px] font-semibold text-espresso">
                                        {rule.label}
                                      </span>
                                      {rule.lang && (
                                        <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-espresso-muted border border-hairline">
                                          {Array.isArray(rule.lang) ? rule.lang.join('/') : rule.lang}
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-[11.5px] leading-snug text-espresso-muted">
                                      {rule.description}
                                    </p>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Primary Action Bar */}
                {inputMode !== 'sample' && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[12.5px] text-espresso-muted">
                      {inputMode === 'upload'
                        ? selectedFile
                          ? `Ready to scan ${selectedFile.name} right in your browser.`
                          : 'Select or drop a PDF or code screenshot to start.'
                        : 'Clicking Fix saves this scan to My Scans on your device.'}
                    </p>

                    <button
                      type="button"
                      onClick={inputMode === 'upload' ? handleRunOcr : handleRunPaste}
                      disabled={running || (inputMode === 'upload' ? !selectedFile : !pasteCode.trim())}
                      className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-cobalt px-6 text-[15px] font-semibold text-white shadow-[0_8px_22px_rgba(32,82,235,0.28)] transition-all hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {running ? (
                        <>
                          <LogoLoader size={20} tone="light" layout="inline" />
                          Scanning…
                        </>
                      ) : inputMode === 'upload' ? (
                        <>
                          <Zap className="h-4 w-4" />
                          Scan &amp; Fix Free
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4" />
                          Fix Code Free
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </AnimatedContent>

          {/* 4. 5-Tab Output Studio */}
          {result && (
            <div ref={outputRef} className="scroll-mt-8">
              <div className="weav-card overflow-hidden border border-hairline">
                {/* Result Status Header */}
                <div className="flex flex-col gap-4 border-b border-hairline bg-white px-5 py-5 sm:px-7">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-cobalt/20 bg-blush-soft px-2.5 py-0.5 text-[11.5px] font-semibold text-cobalt">
                          <ShieldCheck className="h-3 w-3" /> Free Mode
                        </span>
                        <span className="inline-flex items-center rounded-full bg-cobalt/10 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-cobalt">
                          {result.language}
                        </span>
                        <span className="text-[12px] text-espresso-muted">
                          {result.modeLabel} · {result.duration} · {result.confidence} confidence
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate font-display text-[19px] font-semibold tracking-[-0.02em] text-espresso">
                        {result.title}
                      </h3>
                      <p className="mt-0.5 text-[13.5px] text-espresso-muted">{result.summary}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 font-mono text-[12px]">
                      <div className="rounded-xl border border-hairline bg-stone-soft px-3 py-1.5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-espresso-muted">Fixes</p>
                        <p className="font-semibold text-cobalt">{result.bugs?.length || 0}</p>
                      </div>
                      <div className="rounded-xl border border-hairline bg-stone-soft px-3 py-1.5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-espresso-muted">Lines</p>
                        <p className="font-semibold text-espresso">
                          {result.stats?.totalLines ?? (result.rawOcr ? result.rawOcr.split('\n').length : 0)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-hairline bg-stone-soft px-3 py-1.5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-espresso-muted">Cards</p>
                        <p className="font-semibold text-espresso">{cardsOrder.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* 5-Tab SegmentedPill */}
                  <div className="no-print overflow-x-auto pb-1">
                    <SegmentedPill
                      ariaLabel="Output studio tabs"
                      value={activeTab}
                      onChange={setActiveTab}
                      options={[
                        { value: 'notes', label: 'Clean Notes' },
                        { value: 'diff', label: `Code Diff (${result.bugs?.length || 0})` },
                        { value: 'markdown', label: 'Markdown' },
                        { value: 'flashcards', label: `Flashcards (${cardsOrder.length})` },
                        { value: 'raw', label: 'Raw OCR Text' },
                      ]}
                    />
                  </div>
                </div>

                {/* Output Body */}
                <div className="bg-white p-5 sm:p-7">
                  {activeTab === 'notes' && (
                    <div className="space-y-6">
                      {/* Theory & Formulas Grid */}
                      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
                        <div className="rounded-2xl border border-hairline bg-stone-soft/50 p-5">
                          <h4 className="flex items-center gap-2 font-display text-[15px] font-semibold text-espresso">
                            <BookOpen className="h-4 w-4 text-cobalt" /> Extracted Concept Notes
                          </h4>
                          <ul className="mt-3 space-y-2.5">
                            {(result.theory || []).map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-espresso">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                                <span>
                                  <strong className="font-semibold text-espresso">{item.label}:</strong>{' '}
                                  <span className="text-espresso-muted">{item.text}</span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-blush bg-blush-soft/55 p-5">
                          <h4 className="font-display text-[15px] font-semibold text-espresso">
                            Quick Reference
                          </h4>
                          <div className="mt-3 flex flex-col gap-2">
                            {(result.formulas || []).map((f, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-cobalt/15 bg-white px-3 py-2 font-mono text-[12px] text-espresso"
                              >
                                {f}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Syntax-Highlighted Clean Code */}
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1d1a17] text-[#f3f1ed] shadow-[0_14px_34px_rgba(38,35,32,0.14)]">
                        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#262320] px-4 py-2.5">
                          <div className="flex items-center gap-2 font-mono text-[12px] text-white/80">
                            <FileCode2 className="h-4 w-4 text-blush" />
                            <span>{result.codeLabel}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleCopyCode}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-[12px] font-medium text-white hover:bg-white/20"
                            >
                              {copiedCode ? <Check className="h-3.5 w-3.5 text-blush" /> : <Copy className="h-3.5 w-3.5" />}
                              {copiedCode ? 'Copied' : 'Copy Code'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                downloadBlob(
                                  (result.code || '') + '\n',
                                  result.codeLabel || `repaired.${getFileExtension(result.language)}`
                                );
                                notify(`Downloaded ${result.codeLabel}`);
                              }}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-[12px] font-medium text-white hover:bg-white/20"
                            >
                              <Download className="h-3.5 w-3.5" /> Download
                            </button>
                          </div>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.65]">
                          <code dangerouslySetInnerHTML={{ __html: highlightedCodeHtml }} />
                        </pre>
                      </div>
                    </div>
                  )}

                  {activeTab === 'diff' && (
                    <CodeDiffViewer
                      before={result.rawOcr}
                      after={result.code}
                      bugs={result.bugs}
                      language={result.language}
                      fileName={result.codeLabel || result.fileName}
                      title="Local OCR Syntax Diff"
                      onToast={notify}
                    />
                  )}

                  {activeTab === 'markdown' && (
                    <div className="space-y-4">
                      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-stone-soft p-3">
                        <span className="font-mono text-[12px] text-espresso-muted">
                          Editable Markdown · {markdownDraft.length} chars
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setMarkdownDraft(buildMarkdown(result));
                              notify('Reset Markdown from scan');
                            }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso hover:bg-stone-soft"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </button>
                          <button
                            type="button"
                            onClick={handleCopyMarkdown}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso hover:border-cobalt/40 hover:text-cobalt"
                          >
                            {copiedMd ? <Check className="h-3.5 w-3.5 text-cobalt" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedMd ? 'Copied' : 'Copy .md'}
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadMarkdown}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-cobalt px-3 text-[12px] font-medium text-white hover:bg-cobalt-dark"
                          >
                            <Download className="h-3.5 w-3.5" /> .md
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadHtml}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-espresso px-3 text-[12px] font-medium text-white hover:bg-espresso/90"
                          >
                            <Download className="h-3.5 w-3.5" /> .html
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso hover:bg-stone-soft"
                          >
                            <Printer className="h-3.5 w-3.5" /> Print PDF
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={markdownDraft}
                        onChange={(e) => setMarkdownDraft(e.target.value)}
                        spellCheck={false}
                        rows={16}
                        aria-label="Editable Markdown output"
                        className="w-full resize-y rounded-2xl border border-hairline bg-stone-soft/50 p-4 font-mono text-[13px] leading-[1.6] text-espresso focus:border-cobalt focus:bg-white focus:outline-none focus:ring-2 focus:ring-cobalt/20"
                      />
                    </div>
                  )}

                  {activeTab === 'flashcards' && (
                    <div className="mx-auto max-w-[680px] space-y-5 py-2">
                      {activeCard ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-espresso-muted">
                            <span className="font-mono">
                              Card <strong className="text-espresso">{cardIndex + 1}</strong> of {cardsOrder.length}
                            </span>
                            <button
                              type="button"
                              onClick={handleShuffleCards}
                              disabled={cardsOrder.length <= 1}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-stone-soft px-3 py-1 text-[12px] font-medium text-espresso hover:bg-stone-bg disabled:opacity-45"
                            >
                              <Shuffle className="h-3.5 w-3.5" /> Shuffle
                            </button>
                          </div>

                          <div
                            onClick={() => setCardFlipped((f) => !f)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setCardFlipped((f) => !f);
                              }
                            }}
                            className="cursor-pointer select-none"
                            aria-label="Flip flashcard"
                          >
                            <motion.div
                              key={`${cardIndex}-${cardFlipped ? 'back' : 'front'}`}
                              initial={reduced ? false : { rotateX: -12, opacity: 0.4, scale: 0.985 }}
                              animate={{ rotateX: 0, opacity: 1, scale: 1 }}
                              transition={{ duration: reduced ? 0 : 0.24 }}
                              className={`flex min-h-[250px] flex-col justify-between rounded-3xl border p-7 shadow-[0_18px_40px_rgba(38,35,32,0.08)] sm:p-9 ${
                                cardFlipped
                                  ? 'border-cobalt/20 bg-cobalt text-white'
                                  : 'border-blush bg-blush-soft/75 text-espresso'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] ${
                                    cardFlipped ? 'bg-white/15 text-blush' : 'bg-white text-cobalt border border-cobalt/15'
                                  }`}
                                >
                                  {cardFlipped ? 'Answer' : 'Question'}
                                </span>
                                {activeCard.tag && (
                                  <span
                                    className={`font-mono text-[11.5px] ${
                                      cardFlipped ? 'text-white/75' : 'text-espresso-muted'
                                    }`}
                                  >
                                    {activeCard.tag}
                                  </span>
                                )}
                              </div>

                              <p className="my-6 font-display text-[clamp(1.2rem,2.4vw,1.55rem)] font-semibold leading-snug tracking-[-0.02em]">
                                {cardFlipped ? activeCard.a : activeCard.q}
                              </p>

                              <p
                                className={`text-[12.5px] font-medium ${
                                  cardFlipped ? 'text-blush/90' : 'text-espresso-muted'
                                }`}
                              >
                                Click card or press Space to flip back
                              </p>
                            </motion.div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setCardIndex((i) => (i - 1 + cardsOrder.length) % cardsOrder.length);
                                setCardFlipped(false);
                              }}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-hairline bg-white px-4 text-[13.5px] font-medium text-espresso hover:bg-stone-soft"
                            >
                              <ChevronLeft className="h-4 w-4" /> Prev
                            </button>

                            <div className="flex items-center gap-1.5" aria-hidden="true">
                              {cardsOrder.map((_, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    setCardIndex(idx);
                                    setCardFlipped(false);
                                  }}
                                  className={`h-2 rounded-full transition-all ${
                                    idx === cardIndex ? 'w-6 bg-cobalt' : 'w-2 bg-espresso/20 hover:bg-espresso/40'
                                  }`}
                                />
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setCardIndex((i) => (i + 1) % cardsOrder.length);
                                setCardFlipped(false);
                              }}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
                            >
                              Next <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="py-12 text-center text-[14px] text-espresso-muted">
                          Run a scan or paste code to generate study flashcards locally.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'raw' && (
                    <div className="space-y-4">
                      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-stone-soft p-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[13.5px] font-semibold text-espresso">
                            Unprocessed OCR Output
                          </p>
                          <p className="text-[12px] text-espresso-muted">
                            Fix stubborn glyph typos (like <code className="font-mono">0</code> vs <code className="font-mono">O</code>) directly and re-run the local rule healer.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRehealRaw}
                          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-cobalt px-4 text-[13px] font-semibold text-white hover:bg-cobalt-dark"
                        >
                          <RefreshCw className="h-3.5 w-3.5" /> Re-heal Edited Text
                        </button>
                      </div>

                      <textarea
                        value={rawDraft}
                        onChange={(e) => setRawDraft(e.target.value)}
                        spellCheck={false}
                        rows={14}
                        aria-label="Raw OCR text editor"
                        className="w-full resize-y rounded-2xl border border-white/10 bg-[#1d1a17] p-4 font-mono text-[13px] leading-[1.6] text-[#f3f1ed] focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/35"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 5. Honest Side-by-Side Comparison Callout */}
          <div className="grid gap-5 pt-4 md:grid-cols-2">
            <SpotlightCard
              spotlightColor="rgba(32,82,235,0.10)"
              className="rounded-3xl border border-cobalt/15 bg-white p-6 shadow-sm sm:p-7"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/20 bg-blush-soft px-3 py-1 text-[11.5px] font-semibold text-cobalt">
                <ShieldCheck className="h-3.5 w-3.5" /> Free Mode
              </span>
              <h3 className="mt-3 font-display text-[22px] font-semibold tracking-[-0.02em] text-espresso">
                Best for printed notes &amp; screenshots
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-espresso-muted">
                {[
                  'Typed lecture PDFs, lab manuals, and clear code screenshots',
                  'Pasting messy text from Google Lens, phone scans, or PDF copy-paste',
                  'Private coursework — everything stays on your own device',
                  'No API key, no sign-up, and free to run anytime',
                ].map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-cobalt" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(250,219,229,0.22)"
              className="flex flex-col justify-between rounded-3xl border border-cobalt/20 bg-cobalt p-6 text-white shadow-sm sm:p-7"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11.5px] font-semibold text-blush">
                  <Sparkles className="h-3.5 w-3.5" /> API Key Scanner
                </span>
                <h3 className="mt-3 font-display text-[22px] font-semibold tracking-[-0.02em] text-blush">
                  Need help with messy handwritten notes?
                </h3>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-white/85">
                  {[
                    'Whiteboard photos and handwritten notebook pages',
                    'Skewed, shadowed, curved-page, or low-light phone photos',
                    'Dense textbook pages mixing diagrams, math, and code',
                    'Missing variable names or cut-off blocks that need context',
                  ].map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-blush" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('tool')}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-blush px-5 text-[14.5px] font-semibold text-cobalt transition-opacity hover:opacity-95"
                >
                  Switch to API Key Scanner <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>
    </div>
  );
}
