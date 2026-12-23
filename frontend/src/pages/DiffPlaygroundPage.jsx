import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Code2,
  Copy,
  Download,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import CodeDiffViewer from '../components/studio/CodeDiffViewer.jsx';
import { REPAIR_RULES, healCodeWithRules } from '../utils/offlineEngine.js';
import { DIFF_CHALLENGES } from '../data/libraryData.js';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { AnimatedContent, BlurText, SpotlightCard } from '../components/reactbits';

const LANG_FILTERS = ['All', 'C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL'];
const LANG_OVERRIDES = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'C', label: 'C' },
  { value: 'C++', label: 'C++' },
  { value: 'Java', label: 'Java' },
  { value: 'Python', label: 'Python' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'SQL', label: 'SQL' },
];

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  Starter: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200/70',
  Intermediate: 'bg-amber-50 text-amber-800 border-amber-200/70',
  Hard: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Tricky: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

function fileExtForLang(lang) {
  switch (String(lang || '').toLowerCase()) {
    case 'python':
      return 'py';
    case 'java':
      return 'java';
    case 'c++':
    case 'cpp':
      return 'cpp';
    case 'javascript':
    case 'js':
      return 'js';
    case 'sql':
      return 'sql';
    default:
      return 'c';
  }
}

function getDefaultEnabledRuleIds() {
  return (REPAIR_RULES || [])
    .filter((r) => r.enabledByDefault !== false)
    .map((r) => r.id);
}

export default function DiffPlaygroundPage({ onToast, initialCode, initialLang }) {
  const challenges = DIFF_CHALLENGES || [];
  const rules = REPAIR_RULES || [];

  const [challengeFilter, setChallengeFilter] = useState('All');
  const [selectedChallengeId, setSelectedChallengeId] = useState(() =>
    initialCode ? 'custom' : challenges[0]?.id || 'custom'
  );
  const [code, setCode] = useState(() =>
    initialCode !== undefined && initialCode !== ''
      ? initialCode
      : challenges[0]?.broken || ''
  );
  const [languageOverride, setLanguageOverride] = useState(() => {
    if (initialLang && initialLang !== 'All') return initialLang;
    return 'auto';
  });
  const [enabledRuleIds, setEnabledRuleIds] = useState(() => getDefaultEnabledRuleIds());
  const [autoIndent, setAutoIndent] = useState(true);
  const [ruleSearch, setRuleSearch] = useState('');
  const [showRulesPanel, setShowRulesPanel] = useState(true);
  const [copiedFixed, setCopiedFixed] = useState(false);

  // Sync incoming seed from Cheat Sheets or Command Palette
  useEffect(() => {
    if (initialCode && initialCode.trim()) {
      setCode(initialCode);
      setSelectedChallengeId('custom');
      setLanguageOverride(initialLang && initialLang !== 'All' ? initialLang : 'auto');
    }
  }, [initialCode, initialLang]);

  const activeChallenge = useMemo(
    () => challenges.find((c) => c.id === selectedChallengeId) || null,
    [challenges, selectedChallengeId]
  );

  const filteredChallenges = useMemo(() => {
    if (challengeFilter === 'All') return challenges;
    return challenges.filter(
      (c) => String(c.lang || '').toLowerCase() === challengeFilter.toLowerCase()
    );
  }, [challenges, challengeFilter]);

  const enabledSet = useMemo(() => new Set(enabledRuleIds), [enabledRuleIds]);

  // Run live deterministic repair engine on every edit or rule toggle
  const repairResult = useMemo(() => {
    try {
      return healCodeWithRules(code, {
        language: languageOverride,
        enabledRules: enabledRuleIds,
        autoIndent,
      });
    } catch {
      return {
        healedCode: code,
        language: languageOverride === 'auto' ? 'C' : languageOverride,
        bugs: [],
        stats: { totalLines: code.split('\n').length, fixedLines: 0, rulesTriggered: 0, confidence: 100 },
        notes: [],
        formulas: [],
      };
    }
  }, [code, languageOverride, enabledRuleIds, autoIndent]);

  const triggeredRuleCounts = useMemo(() => {
    const map = {};
    (repairResult.bugs || []).forEach((b) => {
      if (b.ruleId) map[b.ruleId] = (map[b.ruleId] || 0) + 1;
    });
    return map;
  }, [repairResult.bugs]);

  const filteredRules = useMemo(() => {
    const q = ruleSearch.trim().toLowerCase();
    if (!q) return rules;
    return rules.filter((r) =>
      `${r.label} ${r.category} ${r.lang} ${r.description}`.toLowerCase().includes(q)
    );
  }, [rules, ruleSearch]);

  const toggleRule = (id) => {
    setEnabledRuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectChallenge = (ch) => {
    setSelectedChallengeId(ch.id);
    setCode(ch.broken);
    setLanguageOverride(ch.lang || 'auto');
    onToast?.(`Loaded challenge: ${ch.title}`);
  };

  const resetChallenge = () => {
    if (activeChallenge) {
      setCode(activeChallenge.broken);
      setLanguageOverride(activeChallenge.lang || 'auto');
      setEnabledRuleIds(getDefaultEnabledRuleIds());
      setAutoIndent(true);
      onToast?.('Reset challenge & rules');
    } else if (initialCode) {
      setCode(initialCode);
      setLanguageOverride(initialLang || 'auto');
      setEnabledRuleIds(getDefaultEnabledRuleIds());
      onToast?.('Reset snippet & rules');
    } else if (challenges[0]) {
      selectChallenge(challenges[0]);
      setEnabledRuleIds(getDefaultEnabledRuleIds());
    }
  };

  const copyFixed = () => {
    const text = repairResult.healedCode ?? code;
    if (!navigator.clipboard) {
      onToast?.('Clipboard unavailable in this browser');
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopiedFixed(true);
      onToast?.('Copied repaired code');
      window.setTimeout(() => setCopiedFixed(false), 1600);
    });
  };

  const downloadFixed = () => {
    const ext = fileExtForLang(repairResult.language);
    const base = activeChallenge?.id || 'repaired_snippet';
    const fileName = `${base}.${ext}`;
    const blob = new Blob([repairResult.healedCode ?? code], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.(`Downloaded ${fileName}`);
  };

  const bugCount = repairResult.bugs?.length || 0;
  const lineCount = code ? code.split('\n').length : 0;
  const activeConfidence = repairResult.stats?.confidence;
  const confidenceLabel =
    typeof activeConfidence === 'number'
      ? `${activeConfidence > 1 ? activeConfidence.toFixed(1) : (activeConfidence * 100).toFixed(1)}%`
      : activeConfidence || '100%';

  return (
    <div>
      {/* Cobalt header */}
      <section className="no-print bg-cobalt px-5 pb-12 pt-12 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            <Code2 className="h-3.5 w-3.5" /> Live sandbox · {challenges.length} OCR challenges
          </span>
          <h1 className="weav-display mt-4 max-w-[20ch] text-[clamp(2.25rem,4.5vw,3.5rem)] text-blush">
            <BlurText text="Code Diff & OCR Repair Playground" delay={35} as="span" />
          </h1>
          <p className="mt-3 max-w-[60ch] text-[16.5px] font-normal text-white/85">
            Edit broken OCR code directly, toggle individual deterministic repair rules on or off, and watch the live diff update on every keystroke—100% locally with zero API keys.
          </p>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#e7e7e2" accentColor="#fadbe5" variant={1} />

      {/* Warm Stone Workspace */}
      <section className="bg-stone-bg px-4 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="mx-auto max-w-[1280px] space-y-6">
          {/* Challenge picker strip */}
          <AnimatedContent distance={14} className="no-print space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter challenges by language">
                {LANG_FILTERS.map((lang) => {
                  const active = challengeFilter === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChallengeFilter(lang)}
                      className={`rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors ${
                        active
                          ? 'bg-cobalt text-white'
                          : 'border border-hairline bg-white text-espresso-muted hover:text-espresso'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
              <span className="text-[12.5px] font-medium text-espresso-muted">
                {filteredChallenges.length} challenge{filteredChallenges.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2">
              {filteredChallenges.map((ch) => {
                const selected = ch.id === selectedChallengeId;
                const diffCls = DIFFICULTY_STYLES[ch.difficulty] || 'bg-stone-soft text-espresso border-hairline';
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => selectChallenge(ch)}
                    className={`group flex w-[235px] shrink-0 flex-col rounded-[16px] border p-4 text-left transition-all ${
                      selected
                        ? 'border-cobalt bg-white shadow-[0_10px_24px_rgba(32,82,235,0.12)] ring-2 ring-cobalt/15'
                        : 'border-hairline bg-white/85 hover:border-cobalt/40 hover:bg-white'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="rounded-md bg-blush px-2 py-0.5 font-mono text-[11px] font-semibold text-cobalt">
                        {ch.lang}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${diffCls}`}>
                        {ch.difficulty}
                      </span>
                    </div>
                    <p className="mt-2.5 line-clamp-1 text-[13.5px] font-semibold text-espresso group-hover:text-cobalt">
                      {ch.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-espresso-muted">
                      {ch.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </AnimatedContent>

          {/* Main Workbench Card */}
          <div className="weav-card overflow-hidden border border-hairline">
            {/* Top Action Toolbar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-stone-soft px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3 py-1 font-mono text-[12px] font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  {bugCount} {bugCount === 1 ? 'bug fixed' : 'bugs fixed'}
                </span>
                <span className="rounded-full border border-hairline bg-white px-2.5 py-1 text-[12px] font-medium text-espresso">
                  Lang: <strong className="font-semibold text-cobalt">{repairResult.language}</strong>
                </span>
                <span className="hidden rounded-full border border-hairline bg-white px-2.5 py-1 font-mono text-[11.5px] text-espresso-muted sm:inline-flex">
                  {confidenceLabel} confidence
                </span>
                <label className="inline-flex items-center gap-1.5 text-[12px] font-medium text-espresso-muted">
                  <select
                    value={languageOverride}
                    onChange={(e) => setLanguageOverride(e.target.value)}
                    aria-label="Override detected language"
                    className="h-8 rounded-lg border border-hairline bg-white px-2.5 text-[12.5px] font-medium text-espresso outline-none focus:border-cobalt"
                  >
                    {LANG_OVERRIDES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRulesPanel((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors ${
                    showRulesPanel
                      ? 'border-cobalt/35 bg-blush/70 text-cobalt'
                      : 'border-hairline bg-white text-espresso hover:bg-stone-soft'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Rules ({enabledRuleIds.length}/{rules.length})
                </button>
                <button
                  type="button"
                  onClick={copyFixed}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  {copiedFixed ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedFixed ? 'Copied' : 'Copy Fixed'}
                </button>
                <button
                  type="button"
                  onClick={downloadFixed}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  <Download className="h-3.5 w-3.5" /> Download Fixed
                </button>
                <button
                  type="button"
                  onClick={resetChallenge}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso-muted transition-colors hover:text-espresso"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Challenge
                </button>
              </div>
            </div>

            {/* Editor + Rule Toggles Row */}
            <div
              className={`no-print grid grid-cols-1 divide-y divide-hairline border-b border-hairline lg:divide-x lg:divide-y-0 ${
                showRulesPanel ? 'lg:grid-cols-[minmax(0,1.25fr)_minmax(310px,0.75fr)]' : ''
              }`}
            >
              {/* Broken OCR Code Input */}
              <div className="flex flex-col p-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[15.5px] font-semibold text-espresso">
                      {activeChallenge ? activeChallenge.title : 'Custom Broken OCR Snippet'}
                    </h2>
                    <p className="text-[12.5px] text-espresso-muted">
                      {activeChallenge
                        ? activeChallenge.description
                        : 'Edit or paste mangled scan output to inspect deterministic fixes in real time.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11.5px] text-espresso-muted">
                      {lineCount} line{lineCount === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCode('');
                        setSelectedChallengeId('custom');
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-hairline px-2 text-[11.5px] text-espresso-muted hover:text-rose-600"
                      aria-label="Clear editor"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  </div>
                </div>

                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  aria-label="Broken OCR source code"
                  placeholder="Paste broken OCR code here..."
                  className="min-h-[260px] flex-1 resize-y rounded-[14px] border border-espresso/15 bg-espresso p-4 font-mono text-[13px] leading-[1.65] text-stone-soft outline-none transition-colors placeholder:text-white/35 focus:border-cobalt focus:ring-2 focus:ring-cobalt/20"
                />

                {activeChallenge?.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {activeChallenge.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-stone-soft px-2 py-0.5 font-mono text-[11px] text-espresso-muted"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Repair Rules Checkbox Panel */}
              {showRulesPanel && (
                <div className="flex flex-col bg-stone-soft/55 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-[15px] font-semibold text-espresso">
                      Repair Rules
                    </h2>
                    <div className="flex items-center gap-2 text-[11.5px] font-medium">
                      <button
                        type="button"
                        onClick={() => setEnabledRuleIds(rules.map((r) => r.id))}
                        className="text-cobalt hover:underline"
                      >
                        All
                      </button>
                      <span className="text-espresso/25">·</span>
                      <button
                        type="button"
                        onClick={() => setEnabledRuleIds([])}
                        className="text-espresso-muted hover:text-espresso"
                      >
                        None
                      </button>
                      <span className="text-espresso/25">·</span>
                      <button
                        type="button"
                        onClick={() => setEnabledRuleIds(getDefaultEnabledRuleIds())}
                        className="text-espresso-muted hover:text-espresso"
                      >
                        Default
                      </button>
                    </div>
                  </div>

                  {/* Auto-indent quick toggle + rule search */}
                  <div className="mt-3 flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-hairline bg-white px-3 py-2 text-[12.5px] font-medium text-espresso">
                      <span>Auto-indent recovery</span>
                      <input
                        type="checkbox"
                        checked={autoIndent}
                        onChange={(e) => setAutoIndent(e.target.checked)}
                        className="h-4 w-4 accent-cobalt"
                      />
                    </label>
                    <input
                      type="search"
                      value={ruleSearch}
                      onChange={(e) => setRuleSearch(e.target.value)}
                      placeholder="Filter repair rules…"
                      aria-label="Filter repair rules"
                      className="h-9 rounded-xl border border-hairline bg-white px-3 text-[12.5px] text-espresso outline-none placeholder:text-espresso-muted focus:border-cobalt"
                    />
                  </div>

                  {/* Scrollable rules list */}
                  <div className="mt-3 max-h-[250px] space-y-1.5 overflow-y-auto pr-1">
                    {filteredRules.map((rule) => {
                      const checked = enabledSet.has(rule.id);
                      const hits = triggeredRuleCounts[rule.id] || 0;
                      return (
                        <button
                          key={rule.id}
                          type="button"
                          onClick={() => toggleRule(rule.id)}
                          aria-pressed={checked}
                          className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                            checked
                              ? 'border-cobalt/25 bg-white text-espresso'
                              : 'border-hairline bg-stone-soft text-espresso-muted hover:bg-white/70'
                          }`}
                        >
                          <span className="mt-0.5 shrink-0 text-cobalt">
                            {checked ? (
                              <CheckSquare className="h-4 w-4" />
                            ) : (
                              <Square className="h-4 w-4 text-espresso-muted/60" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-[12.5px] font-semibold">
                                {rule.label}
                              </span>
                              <span className="flex shrink-0 items-center gap-1">
                                {hits > 0 && (
                                  <span className="rounded-full bg-blush px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                                    {hits}×
                                  </span>
                                )}
                                <span className="rounded bg-stone-soft px-1.5 py-0.5 font-mono text-[10px] text-espresso-muted">
                                  {rule.lang}
                                </span>
                              </span>
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-espresso-muted">
                              {rule.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Instant Live CodeDiffViewer */}
            <div className="p-4 sm:p-6">
              <CodeDiffViewer
                before={code}
                after={repairResult.healedCode ?? code}
                bugs={repairResult.bugs || []}
                language={repairResult.language || 'C'}
                fileName={`${activeChallenge?.id || 'playground'}.${fileExtForLang(repairResult.language)}`}
                title="Live OCR Syntax Diff"
                onToast={onToast}
                defaultMode="split"
                showFilters={true}
                showActions={true}
                showExplanations={true}
                emptyMessage="No differences under the currently enabled rules. Toggle a rule or paste broken OCR code above."
              />
            </div>
          </div>

          {/* Extracted notes strip if engine returned any */}
          {repairResult.notes?.length > 0 && (
            <div className="no-print grid grid-cols-1 gap-4 md:grid-cols-3">
              {repairResult.notes.slice(0, 3).map((note, idx) => (
                <SpotlightCard
                  key={`${note.label}-${idx}`}
                  spotlightColor="rgba(32,82,235,0.08)"
                  className="weav-card border border-hairline p-5"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-cobalt">
                    {note.label}
                  </p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-espresso-muted">
                    {note.text}
                  </p>
                </SpotlightCard>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
