import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileDiff,
  Filter,
  Printer,
  Rows3,
  Sparkles,
} from 'lucide-react';
import { computeLineDiff } from '../../utils/offlineEngine.js';
import { highlightCode } from '../../utils/syntaxHealer.js';
import SegmentedPill from '../ui/SegmentedPill.jsx';

const EXT_MAP = {
  c: 'c',
  'c++': 'cpp',
  cpp: 'cpp',
  java: 'java',
  python: 'py',
  py: 'py',
  javascript: 'js',
  js: 'js',
  typescript: 'ts',
  ts: 'ts',
  sql: 'sql',
};

function getExtension(language = '') {
  const key = String(language).trim().toLowerCase();
  return EXT_MAP[key] || 'txt';
}

function getSafeFilename(baseName, ext) {
  const clean = String(baseName || 'repaired_code')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '_');
  if (new RegExp(`\\.${ext}$`, 'i').test(clean)) return clean;
  const stripped = clean.replace(/\.(pdf|png|jpg|jpeg|webp|txt|md)$/i, '');
  return `${stripped || 'repaired_code'}.${ext}`;
}

function triggerDownload(content, filename, mime = 'text/plain;charset=utf-8') {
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

function buildUnifiedPatch(fileName, before, after, diffRows) {
  const beforeLines = before ? before.replace(/\r\n/g, '\n').split('\n').length : 0;
  const afterLines = after ? after.replace(/\r\n/g, '\n').split('\n').length : 0;
  const header = [
    `--- a/${fileName}`,
    `+++ b/${fileName}`,
    `@@ -${beforeLines ? 1 : 0},${beforeLines} +${afterLines ? 1 : 0},${afterLines} @@`,
  ];
  const body = diffRows.map((row) => {
    const prefix = row.type === 'del' ? '-' : row.type === 'add' ? '+' : ' ';
    return `${prefix}${row.content}`;
  });
  return [...header, ...body].join('\n') + '\n';
}

function buildSplitRows(diffRows) {
  const pairs = [];
  let i = 0;
  while (i < diffRows.length) {
    const cur = diffRows[i];
    if (cur.type === 'ctx') {
      pairs.push({
        kind: 'ctx',
        left: cur,
        right: cur,
        oldLine: cur.oldLine,
        newLine: cur.newLine,
      });
      i += 1;
      continue;
    }

    const dels = [];
    const adds = [];
    while (i < diffRows.length && diffRows[i].type === 'del') {
      dels.push(diffRows[i]);
      i += 1;
    }
    while (i < diffRows.length && diffRows[i].type === 'add') {
      adds.push(diffRows[i]);
      i += 1;
    }

    const maxLen = Math.max(dels.length, adds.length);
    for (let k = 0; k < maxLen; k += 1) {
      const left = dels[k] || null;
      const right = adds[k] || null;
      pairs.push({
        kind: 'change',
        left,
        right,
        oldLine: left?.oldLine ?? null,
        newLine: right?.newLine ?? null,
      });
    }
  }
  return pairs;
}

function safeHighlight(line, language = 'auto') {
  if (!line) return '&nbsp;';
  try {
    return highlightCode(line, language);
  } catch {
    return line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}

const SEVERITY_STYLES = {
  high: 'bg-rose-50 text-rose-700 border-rose-200',
  error: 'bg-rose-50 text-rose-700 border-rose-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  warn: 'bg-amber-50 text-amber-800 border-amber-200',
  low: 'bg-sky-50 text-sky-700 border-sky-200',
  info: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function CodeDiffViewer({
  before = '',
  after = '',
  bugs = [],
  language = 'C',
  fileName = 'repaired_code',
  title = 'OCR Syntax Diff',
  onToast,
  defaultMode = 'split',
  showFilters = true,
  showActions = true,
  showExplanations = true,
  compact = false,
  emptyMessage = 'No differences detected — the code is already clean.',
}) {
  const [viewMode, setViewMode] = useState(defaultMode);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [changedOnly, setChangedOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedLine, setSelectedLine] = useState(null);
  const [notesExpanded, setNotesExpanded] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    setActiveCategory('ALL');
    setSelectedLine(null);
  }, [before, after]);

  const ext = getExtension(language);
  const downloadName = getSafeFilename(fileName, ext);

  const normalizedBefore = String(before ?? '').replace(/\r\n/g, '\n');
  const normalizedAfter = String(after ?? '').replace(/\r\n/g, '\n');

  const diffRows = useMemo(() => {
    try {
      const computed = computeLineDiff(normalizedBefore, normalizedAfter);
      if (Array.isArray(computed)) return computed;
    } catch {
      // Fallback below
    }
    const oldLines = normalizedBefore ? normalizedBefore.split('\n') : [];
    const newLines = normalizedAfter ? normalizedAfter.split('\n') : [];
    const max = Math.max(oldLines.length, newLines.length);
    const fallback = [];
    for (let i = 0; i < max; i += 1) {
      if (oldLines[i] === newLines[i]) {
        fallback.push({ type: 'ctx', oldLine: i + 1, newLine: i + 1, content: oldLines[i] ?? '' });
      } else {
        if (i < oldLines.length) fallback.push({ type: 'del', oldLine: i + 1, newLine: null, content: oldLines[i] });
        if (i < newLines.length) fallback.push({ type: 'add', oldLine: null, newLine: i + 1, content: newLines[i] });
      }
    }
    return fallback;
  }, [normalizedBefore, normalizedAfter]);

  const splitRows = useMemo(() => buildSplitRows(diffRows), [diffRows]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    let unchanged = 0;
    diffRows.forEach((r) => {
      if (r.type === 'add') added += 1;
      else if (r.type === 'del') removed += 1;
      else unchanged += 1;
    });
    return { added, removed, unchanged, changed: added + removed };
  }, [diffRows]);

  const categories = useMemo(() => {
    const counts = new Map();
    bugs.forEach((b) => {
      const cat = b.category || 'OCR REPAIR';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [bugs]);

  const filteredBugs = useMemo(() => {
    if (activeCategory === 'ALL') return bugs;
    return bugs.filter((b) => (b.category || 'OCR REPAIR') === activeCategory);
  }, [bugs, activeCategory]);

  const highlightedLineSet = useMemo(() => {
    const set = new Set();
    if (activeCategory !== 'ALL') {
      filteredBugs.forEach((b) => {
        if (b.line != null) set.add(Number(b.line));
      });
    }
    return set;
  }, [activeCategory, filteredBugs]);

  const visibleSplitRows = useMemo(() => {
    if (!changedOnly) return splitRows;
    const keep = new Set();
    splitRows.forEach((row, idx) => {
      if (row.kind === 'change') {
        keep.add(idx);
        if (idx > 0) keep.add(idx - 1);
        if (idx < splitRows.length - 1) keep.add(idx + 1);
      }
    });
    const out = [];
    let skipped = 0;
    splitRows.forEach((row, idx) => {
      if (keep.has(idx)) {
        if (skipped > 0) {
          out.push({ kind: 'fold', count: skipped });
          skipped = 0;
        }
        out.push(row);
      } else {
        skipped += 1;
      }
    });
    if (skipped > 0) out.push({ kind: 'fold', count: skipped });
    return out;
  }, [splitRows, changedOnly]);

  const visibleUnifiedRows = useMemo(() => {
    if (!changedOnly) return diffRows;
    const keep = new Set();
    diffRows.forEach((row, idx) => {
      if (row.type !== 'ctx') {
        keep.add(idx);
        if (idx > 0) keep.add(idx - 1);
        if (idx < diffRows.length - 1) keep.add(idx + 1);
      }
    });
    const out = [];
    let skipped = 0;
    diffRows.forEach((row, idx) => {
      if (keep.has(idx)) {
        if (skipped > 0) {
          out.push({ type: 'fold', count: skipped });
          skipped = 0;
        }
        out.push(row);
      } else {
        skipped += 1;
      }
    });
    if (skipped > 0) out.push({ type: 'fold', count: skipped });
    return out;
  }, [diffRows, changedOnly]);

  const notify = (msg) => {
    if (onToast) onToast(msg);
  };

  const handleCopyFixed = async () => {
    try {
      await navigator.clipboard.writeText(normalizedAfter);
      setCopied(true);
      notify(`Copied fixed ${language} code`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not access clipboard');
    }
  };

  const handleDownloadFixed = () => {
    triggerDownload(normalizedAfter + (normalizedAfter.endsWith('\n') ? '' : '\n'), downloadName);
    notify(`Downloaded ${downloadName}`);
  };

  const handleDownloadPatch = () => {
    const patch = buildUnifiedPatch(downloadName, normalizedBefore, normalizedAfter, diffRows);
    const patchName = `${downloadName}.patch`;
    triggerDownload(patch, patchName, 'text/x-diff;charset=utf-8');
    notify(`Downloaded ${patchName}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const jumpToLine = (lineNum) => {
    const num = Number(lineNum);
    setSelectedLine(num);
    if (changedOnly) setChangedOnly(false);
    window.setTimeout(() => {
      const target = containerRef.current?.querySelector(`[data-diff-line="${num}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const isHighlightedRow = (oldLine, newLine) => {
    if (selectedLine != null && (oldLine === selectedLine || newLine === selectedLine)) {
      return 'selected';
    }
    if (activeCategory !== 'ALL' && ((oldLine != null && highlightedLineSet.has(oldLine)) || (newLine != null && highlightedLineSet.has(newLine)))) {
      return 'category';
    }
    return null;
  };

  const hasChanges = stats.changed > 0 || bugs.length > 0;

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Top Toolbar */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-hairline bg-stone-soft/80 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt text-white">
              <FileDiff className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-[14.5px] font-semibold tracking-[-0.015em] text-espresso">
                {title}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-espresso-muted">
                <span className="font-mono">{downloadName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-emerald-700">+{stats.added}</span>
                <span className="font-mono font-medium text-rose-600">−{stats.removed}</span>
                {bugs.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {bugs.length} rule fix{bugs.length === 1 ? '' : 'es'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedPill
              ariaLabel="Diff view mode"
              value={viewMode}
              onChange={setViewMode}
              options={[
                {
                  value: 'split',
                  label: (
                    <>
                      <Columns2 className="h-3.5 w-3.5" /> Split
                    </>
                  ),
                },
                {
                  value: 'unified',
                  label: (
                    <>
                      <Rows3 className="h-3.5 w-3.5" /> Unified
                    </>
                  ),
                },
              ]}
            />

            {stats.unchanged > 2 && stats.changed > 0 && (
              <button
                type="button"
                onClick={() => setChangedOnly((v) => !v)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium transition-colors ${
                  changedOnly
                    ? 'border-cobalt bg-cobalt text-white'
                    : 'border-hairline bg-white text-espresso hover:bg-stone-bg/60'
                }`}
                title="Toggle collapsing unchanged lines"
              >
                {changedOnly ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {changedOnly ? 'Show All' : 'Changed Only'}
              </button>
            )}
          </div>
        </div>

        {/* Category Filters & Action Buttons */}
        {(showFilters && categories.length > 0) || showActions ? (
          <div className="flex flex-col gap-2.5 border-t border-hairline pt-3 lg:flex-row lg:items-center lg:justify-between">
            {showFilters && categories.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by bug category">
                <span className="mr-1 inline-flex items-center gap-1 text-[11.5px] font-medium uppercase tracking-[0.06em] text-espresso-muted">
                  <Filter className="h-3 w-3" /> Filter
                </span>
                <button
                  type="button"
                  onClick={() => setActiveCategory('ALL')}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    activeCategory === 'ALL'
                      ? 'bg-espresso text-white'
                      : 'border border-hairline bg-white text-espresso-muted hover:text-espresso'
                  }`}
                >
                  All ({bugs.length})
                </button>
                {categories.map((cat) => {
                  const active = activeCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setActiveCategory(active ? 'ALL' : cat.name)}
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                        active
                          ? 'bg-cobalt text-white'
                          : 'border border-hairline bg-white text-espresso-muted hover:border-cobalt/40 hover:text-cobalt'
                      }`}
                    >
                      {cat.name} ({cat.count})
                    </button>
                  );
                })}
              </div>
            ) : (
              <div />
            )}

            {showActions && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyFixed}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Fixed'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFixed}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  <FileCode2 className="h-3.5 w-3.5" /> .{ext}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPatch}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  <Download className="h-3.5 w-3.5" /> .patch
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 text-[12px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Main Code Diff Frame */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1d1a17] text-[#f3f1ed] shadow-[0_18px_42px_rgba(38,35,32,0.16)]">
        {/* Window Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#262320] px-4 py-2.5 text-[12px]">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="ml-1 font-mono text-white/75">{downloadName}</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-white/60">
            <span>{language}</span>
            <span className="inline-flex items-center gap-1 text-rose-300">
              <span className="h-2 w-2 rounded-sm bg-rose-500/60" /> Original OCR
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <span className="h-2 w-2 rounded-sm bg-emerald-500/60" /> Repaired
            </span>
          </div>
        </div>

        {!hasChanges && !normalizedAfter.trim() ? (
          <div className="px-6 py-12 text-center text-[13.5px] text-white/65">{emptyMessage}</div>
        ) : (
          <>
            {!hasChanges && (
              <div className="flex items-center gap-2 border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-[12.5px] text-emerald-200">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{emptyMessage}</span>
              </div>
            )}

            <div className={`overflow-x-auto ${compact ? 'max-h-[340px]' : 'max-h-[540px]'} overflow-y-auto`}>
              {viewMode === 'split' ? (
                <table className="w-full min-w-[640px] border-collapse font-mono text-[12.5px] leading-[1.6]">
                  <thead>
                    <tr className="sticky top-0 z-10 border-b border-white/10 bg-[#23201d] text-[11px] uppercase tracking-[0.06em] text-white/50">
                      <th className="w-11 border-r border-white/10 px-2 py-1.5 text-right font-medium">Old</th>
                      <th className="w-1/2 border-r border-white/15 px-3 py-1.5 text-left font-medium">
                        Raw / Before
                      </th>
                      <th className="w-11 border-r border-white/10 px-2 py-1.5 text-right font-medium">New</th>
                      <th className="w-1/2 px-3 py-1.5 text-left font-medium">Healed / After</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSplitRows.map((row, idx) => {
                      if (row.kind === 'fold') {
                        return (
                          <tr key={`fold-${idx}`} className="border-y border-white/5 bg-white/[0.03]">
                            <td colSpan={4} className="px-4 py-1.5 text-center text-[11.5px] text-white/45">
                              <button
                                type="button"
                                onClick={() => setChangedOnly(false)}
                                className="hover:text-blush"
                              >
                                ··· {row.count} unchanged line{row.count === 1 ? '' : 's'} hidden — click to expand ···
                              </button>
                            </td>
                          </tr>
                        );
                      }

                      const matchState = isHighlightedRow(row.oldLine, row.newLine);
                      const isLeftDel = row.left && row.left.type === 'del';
                      const isRightAdd = row.right && row.right.type === 'add';
                      const lineAnchor = row.newLine ?? row.oldLine;

                      return (
                        <tr
                          key={`s-${idx}`}
                          data-diff-line={lineAnchor ?? undefined}
                          className={`group border-b border-white/[0.04] transition-colors ${
                            matchState === 'selected'
                              ? 'ring-1 ring-inset ring-blush bg-blush/10'
                              : matchState === 'category'
                              ? 'bg-cobalt/15'
                              : ''
                          }`}
                        >
                          {/* Old Line Number */}
                          <td
                            className={`select-none border-r border-white/10 px-2 py-0.5 text-right align-top text-[11px] tabular-nums ${
                              isLeftDel
                                ? 'bg-rose-500/20 text-rose-200/80'
                                : row.left
                                ? 'text-white/35'
                                : 'bg-white/[0.02] text-white/15'
                            }`}
                          >
                            {row.left?.oldLine ?? ''}
                          </td>

                          {/* Left Code */}
                          <td
                            className={`border-r border-white/15 px-3 py-0.5 align-top whitespace-pre ${
                              isLeftDel
                                ? 'bg-rose-500/[0.16] text-rose-100'
                                : row.left
                                ? 'text-white/80'
                                : 'bg-white/[0.02]'
                            }`}
                          >
                            {row.left ? (
                              <span className="inline-flex w-full gap-2">
                                <span
                                  className={`select-none ${isLeftDel ? 'text-rose-300' : 'text-transparent'}`}
                                  aria-hidden="true"
                                >
                                  −
                                </span>
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: safeHighlight(row.left.content, language),
                                  }}
                                />
                              </span>
                            ) : (
                              <span className="select-none text-white/10">&nbsp;</span>
                            )}
                          </td>

                          {/* New Line Number */}
                          <td
                            className={`select-none border-r border-white/10 px-2 py-0.5 text-right align-top text-[11px] tabular-nums ${
                              isRightAdd
                                ? 'bg-emerald-500/20 text-emerald-200/80'
                                : row.right
                                ? 'text-white/35'
                                : 'bg-white/[0.02] text-white/15'
                            }`}
                          >
                            {row.right?.newLine ?? ''}
                          </td>

                          {/* Right Code */}
                          <td
                            className={`px-3 py-0.5 align-top whitespace-pre ${
                              isRightAdd
                                ? 'bg-emerald-500/[0.16] text-emerald-50'
                                : row.right
                                ? 'text-white/85'
                                : 'bg-white/[0.02]'
                            }`}
                          >
                            {row.right ? (
                              <span className="inline-flex w-full gap-2">
                                <span
                                  className={`select-none ${isRightAdd ? 'text-emerald-300' : 'text-transparent'}`}
                                  aria-hidden="true"
                                >
                                  +
                                </span>
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: safeHighlight(row.right.content, language),
                                  }}
                                />
                              </span>
                            ) : (
                              <span className="select-none text-white/10">&nbsp;</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <table className="w-full min-w-[460px] border-collapse font-mono text-[12.5px] leading-[1.6]">
                  <thead>
                    <tr className="sticky top-0 z-10 border-b border-white/10 bg-[#23201d] text-[11px] uppercase tracking-[0.06em] text-white/50">
                      <th className="w-11 border-r border-white/10 px-2 py-1.5 text-right font-medium">Old</th>
                      <th className="w-11 border-r border-white/10 px-2 py-1.5 text-right font-medium">New</th>
                      <th className="px-3 py-1.5 text-left font-medium">Unified Patch View</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleUnifiedRows.map((row, idx) => {
                      if (row.type === 'fold') {
                        return (
                          <tr key={`ufold-${idx}`} className="border-y border-white/5 bg-white/[0.03]">
                            <td colSpan={3} className="px-4 py-1.5 text-center text-[11.5px] text-white/45">
                              <button
                                type="button"
                                onClick={() => setChangedOnly(false)}
                                className="hover:text-blush"
                              >
                                ··· {row.count} unchanged line{row.count === 1 ? '' : 's'} hidden — click to expand ···
                              </button>
                            </td>
                          </tr>
                        );
                      }

                      const isDel = row.type === 'del';
                      const isAdd = row.type === 'add';
                      const matchState = isHighlightedRow(row.oldLine, row.newLine);
                      const lineAnchor = row.newLine ?? row.oldLine;

                      return (
                        <tr
                          key={`u-${idx}`}
                          data-diff-line={lineAnchor ?? undefined}
                          className={`border-b border-white/[0.04] transition-colors ${
                            matchState === 'selected'
                              ? 'ring-1 ring-inset ring-blush bg-blush/15'
                              : isDel
                              ? 'bg-rose-500/[0.16]'
                              : isAdd
                              ? 'bg-emerald-500/[0.16]'
                              : matchState === 'category'
                              ? 'bg-cobalt/15'
                              : ''
                          }`}
                        >
                          <td className="select-none border-r border-white/10 px-2 py-0.5 text-right align-top text-[11px] tabular-nums text-white/35">
                            {row.oldLine ?? ''}
                          </td>
                          <td className="select-none border-r border-white/10 px-2 py-0.5 text-right align-top text-[11px] tabular-nums text-white/35">
                            {row.newLine ?? ''}
                          </td>
                          <td className="px-3 py-0.5 align-top whitespace-pre">
                            <span className="inline-flex w-full gap-2.5">
                              <span
                                className={`select-none font-bold ${
                                  isDel ? 'text-rose-300' : isAdd ? 'text-emerald-300' : 'text-white/20'
                                }`}
                                aria-hidden="true"
                              >
                                {isDel ? '−' : isAdd ? '+' : ' '}
                              </span>
                              <span dangerouslySetInnerHTML={{ __html: safeHighlight(row.content, language) }} />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      {/* Rule Explanations List */}
      {showExplanations && filteredBugs.length > 0 && (
        <div className="rounded-2xl border border-hairline bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setNotesExpanded((v) => !v)}
            className="flex w-full items-center justify-between gap-3 border-b border-hairline bg-stone-soft/60 px-4 py-3 text-left transition-colors hover:bg-stone-soft"
          >
            <span className="font-display text-[13.5px] font-semibold tracking-[-0.015em] text-espresso">
              Rule Explanations{' '}
              <span className="ml-1 font-mono text-[12px] font-medium text-espresso-muted">
                ({filteredBugs.length}
                {activeCategory !== 'ALL' ? ` in ${activeCategory}` : ''})
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] text-espresso-muted">
              {notesExpanded ? 'Hide' : 'Show'}
              {notesExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {notesExpanded && (
            <div className="divide-y divide-hairline">
              {filteredBugs.map((bug, idx) => {
                const isSelected = selectedLine != null && Number(bug.line) === selectedLine;
                const sevKey = String(bug.severity || 'medium').toLowerCase();
                const sevStyle = SEVERITY_STYLES[sevKey] || SEVERITY_STYLES.medium;

                return (
                  <button
                    key={`${bug.ruleId || 'rule'}-${bug.line}-${idx}`}
                    type="button"
                    onClick={() => jumpToLine(bug.line)}
                    className={`flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors hover:bg-stone-soft/70 sm:flex-row sm:items-start sm:justify-between ${
                      isSelected ? 'bg-blush-soft/70' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-espresso px-2 py-0.5 font-mono text-[11px] font-medium text-blush">
                          Line {bug.line}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-cobalt/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-cobalt">
                          {bug.category || 'OCR REPAIR'}
                        </span>
                        {bug.severity && (
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-medium capitalize ${sevStyle}`}
                          >
                            {bug.severity}
                          </span>
                        )}
                      </div>
                      <p className="text-[13.5px] leading-snug text-espresso">{bug.reason}</p>
                      {(bug.before || bug.after) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
                          {bug.before && (
                            <span className="max-w-full truncate rounded-md bg-rose-50 px-2 py-0.5 text-rose-800 line-through decoration-rose-400/80">
                              {bug.before}
                            </span>
                          )}
                          <span className="text-espresso-muted" aria-hidden="true">
                            →
                          </span>
                          {bug.after && (
                            <span className="max-w-full truncate rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">
                              {bug.after}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="no-print shrink-0 self-start rounded-lg border border-hairline bg-white px-2.5 py-1 text-[11px] font-medium text-espresso-muted">
                      Jump →
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
