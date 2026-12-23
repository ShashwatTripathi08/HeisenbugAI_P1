import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CHEAT_SHEETS } from '../data/libraryData.js';
import { highlightCode } from '../utils/syntaxHealer.js';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { AnimatedContent, BlurText, SpotlightCard } from '../components/reactbits';

const FILTER_LANGS = ['All', 'C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL', 'OCR'];

const LANG_BADGE_STYLES = {
  C: 'bg-blue-50 text-blue-700 border-blue-200/80',
  'C++': 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  Java: 'bg-amber-50 text-amber-800 border-amber-200/80',
  Python: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  JavaScript: 'bg-yellow-50 text-yellow-800 border-yellow-200/80',
  SQL: 'bg-cyan-50 text-cyan-800 border-cyan-200/80',
  OCR: 'bg-blush text-cobalt border-cobalt/20',
  Multi: 'bg-blush text-cobalt border-cobalt/20',
};

function sheetToMarkdown(sheet) {
  const lines = [
    `# ${sheet.title}`,
    '',
    `> Language: **${sheet.lang}** · Read time: **${sheet.readTime}**`,
    '',
    sheet.summary,
    '',
  ];
  (sheet.sections || []).forEach((sec) => {
    lines.push(`## ${sec.heading}`, '');
    (sec.items || []).forEach((item) => {
      lines.push(`- ${item}`);
    });
    if (sec.code) {
      const langSlug = sheet.lang.toLowerCase().replace('c++', 'cpp').replace('ocr', 'text');
      lines.push('', `\`\`\`${langSlug}`, sec.code, '```');
    }
    lines.push('');
  });
  return lines.join('\n');
}

function mapLangForDiff(lang) {
  if (!lang || lang === 'OCR' || lang === 'Multi') return 'auto';
  return lang;
}

export default function CheatSheetsPage({ onToast, onOpenInDiff }) {
  const [selectedLang, setSelectedLang] = useState('All');
  const [query, setQuery] = useState('');
  const [activeSheet, setActiveSheet] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const sheets = CHEAT_SHEETS || [];

  useEffect(() => {
    if (!activeSheet) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveSheet(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSheet]);

  const filteredSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sheets.filter((sheet) => {
      const matchesLang =
        selectedLang === 'All' ||
        sheet.lang.toLowerCase() === selectedLang.toLowerCase() ||
        (selectedLang === 'OCR' &&
          (sheet.lang === 'Multi' ||
            sheet.lang.toLowerCase().includes('ocr') ||
            sheet.title.toLowerCase().includes('ocr')));
      if (!matchesLang) return false;
      if (!q) return true;
      const haystack = [
        sheet.title,
        sheet.lang,
        sheet.summary,
        ...(sheet.sections || []).flatMap((s) => [s.heading, ...(s.items || []), s.code || '']),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sheets, selectedLang, query]);

  const copySnippet = (text, key) => {
    if (!navigator.clipboard) {
      onToast?.('Clipboard unavailable in this browser');
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      onToast?.('Copied snippet to clipboard');
      window.setTimeout(() => setCopiedKey(null), 1600);
    });
  };

  const downloadSheet = (sheet) => {
    const md = sheetToMarkdown(sheet);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.id || 'cheatsheet'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.(`Downloaded ${sheet.id || 'cheatsheet'}.md`);
  };

  const getFirstSnippet = (sheet) => {
    const withCode = (sheet.sections || []).find((s) => s.code && s.code.trim());
    return withCode?.code || '';
  };

  const handleOpenInDiff = (code, lang) => {
    setActiveSheet(null);
    onOpenInDiff?.(code, mapLangForDiff(lang));
  };

  return (
    <div>
      {/* Cobalt header */}
      <section className="no-print bg-cobalt px-5 pb-12 pt-12 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1200px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            <BookOpen className="h-3.5 w-3.5" /> Reference library · {sheets.length} field guides
          </span>
          <h1 className="weav-display mt-4 max-w-[18ch] text-[clamp(2.25rem,4.5vw,3.5rem)] text-blush">
            <BlurText text="Engineering Cheat Sheets" delay={35} as="span" />
          </h1>
          <p className="mt-3 max-w-[58ch] text-[16.5px] font-normal text-white/85">
            Searchable, syntax-highlighted quick references for C, C++, Java, Python, JavaScript, SQL, and common OCR repair patterns. Open any snippet straight in the Diff Playground.
          </p>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#fadbe5" accentColor="#262320" variant={0} />

      {/* Blush filter strip */}
      <section className="no-print bg-blush px-5 py-8 text-cobalt sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1200px] space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Language filter pills */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter cheat sheets by language">
              {FILTER_LANGS.map((lang) => {
                const active = selectedLang === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-cobalt text-white shadow-sm'
                        : 'border border-cobalt/20 bg-white/75 text-cobalt hover:bg-white'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            {/* Search bar */}
            <div className="flex h-11 w-full items-center gap-2.5 rounded-2xl border border-cobalt/20 bg-white px-3.5 shadow-xs transition-colors focus-within:border-cobalt lg:w-[320px]">
              <Search className="h-4 w-4 shrink-0 text-cobalt/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search syntax, pointers, SQL joins…"
                aria-label="Search cheat sheets"
                className="w-full bg-transparent text-[13.5px] text-espresso outline-none placeholder:text-espresso-muted"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded p-0.5 text-espresso-muted hover:text-espresso"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-cobalt/80">
            <span>
              Showing <strong className="font-semibold text-cobalt">{filteredSheets.length}</strong> of{' '}
              {sheets.length} cheat sheets
            </span>
            {(selectedLang !== 'All' || query) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedLang('All');
                  setQuery('');
                }}
                className="font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-dark"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      <WovenDivider topColor="#fadbe5" bottomColor="#e7e7e2" accentColor="#2052eb" variant={1} />

      {/* Stone card grid */}
      <section className="no-print bg-stone-bg px-5 py-14 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1200px]">
          {filteredSheets.length === 0 ? (
            <div className="weav-card px-6 py-16 text-center">
              <p className="font-display text-[20px] font-semibold text-espresso">No matching cheat sheets</p>
              <p className="mt-2 text-[14.5px] text-espresso-muted">
                Try another keyword or clear your active language filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLang('All');
                  setQuery('');
                }}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-[11px] bg-cobalt px-4 text-[13.5px] font-medium text-white hover:bg-cobalt-dark"
              >
                Show all sheets
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredSheets.map((sheet, idx) => {
                const badgeCls = LANG_BADGE_STYLES[sheet.lang] || 'bg-stone-soft text-espresso border-hairline';
                const firstCode = getFirstSnippet(sheet);
                return (
                  <AnimatedContent key={sheet.id} distance={18} delay={Math.min(idx * 0.04, 0.24)}>
                    <SpotlightCard
                      spotlightColor="rgba(32,82,235,0.09)"
                      onClick={() => setActiveSheet(sheet)}
                      className="weav-card group flex h-full cursor-pointer flex-col border border-hairline p-6 transition-all hover:border-cobalt/35 hover:shadow-[0_18px_38px_rgba(32,82,235,0.08)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${badgeCls}`}>
                          {sheet.lang}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[12px] text-espresso-muted">
                          <Clock className="h-3.5 w-3.5" /> {sheet.readTime}
                        </span>
                      </div>

                      <h2 className="weav-subhead mt-4 text-[21px] text-espresso transition-colors group-hover:text-cobalt">
                        {sheet.title}
                      </h2>
                      <p className="mt-2 flex-1 text-[14px] leading-relaxed text-espresso-muted">
                        {sheet.summary}
                      </p>

                      {/* Section chips */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(sheet.sections || []).slice(0, 3).map((sec) => (
                          <span
                            key={sec.heading}
                            className="rounded-md bg-stone-soft px-2 py-0.5 text-[11.5px] font-medium text-espresso/80"
                          >
                            {sec.heading}
                          </span>
                        ))}
                        {(sheet.sections || []).length > 3 && (
                          <span className="rounded-md bg-stone-soft px-2 py-0.5 text-[11.5px] font-medium text-espresso-muted">
                            +{sheet.sections.length - 3} more
                          </span>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSheet(sheet);
                          }}
                          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-cobalt hover:text-cobalt-dark"
                        >
                          Open sheet <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </button>
                        {firstCode && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenInDiff(firstCode, sheet.lang);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-stone-soft px-2.5 py-1 text-[12px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                          >
                            <Code2 className="h-3.5 w-3.5" /> Test in Diff
                          </button>
                        )}
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Detail reader modal / drawer */}
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/55 p-3 backdrop-blur-[2px] sm:p-6 print:static print:block print:bg-white print:p-0"
            onClick={() => setActiveSheet(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-reader-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_32px_90px_rgba(0,0,0,0.28)] print:max-h-none print:max-w-none print:rounded-none print:shadow-none"
            >
              {/* Reader Header */}
              <div className="border-b border-hairline bg-stone-soft px-6 py-5 print:bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${
                          LANG_BADGE_STYLES[activeSheet.lang] || 'bg-white text-espresso border-hairline'
                        }`}
                      >
                        {activeSheet.lang}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12.5px] text-espresso-muted">
                        <Clock className="h-3.5 w-3.5" /> {activeSheet.readTime}
                      </span>
                      <span className="text-[12.5px] text-espresso-muted">
                        · {(activeSheet.sections || []).length} sections
                      </span>
                    </div>
                    <h2 id="sheet-reader-title" className="weav-subhead mt-2 text-[24px] text-espresso sm:text-[28px]">
                      {activeSheet.title}
                    </h2>
                    <p className="mt-1.5 max-w-[66ch] text-[14px] text-espresso-muted">
                      {activeSheet.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close cheat sheet"
                    className="no-print inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-espresso-muted transition-colors hover:text-espresso"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Action Bar */}
                <div className="no-print mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadSheet(activeSheet)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                  >
                    <Download className="h-3.5 w-3.5" /> Download .md
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline bg-white px-3 text-[12.5px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:text-cobalt"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print sheet
                  </button>
                  {getFirstSnippet(activeSheet) && (
                    <button
                      type="button"
                      onClick={() => handleOpenInDiff(getFirstSnippet(activeSheet), activeSheet.lang)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-cobalt px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-cobalt-dark"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Test in Diff Playground <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable sections */}
              <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6 print:overflow-visible">
                {(activeSheet.sections || []).map((sec, sIdx) => {
                  const key = `${activeSheet.id}-${sIdx}`;
                  const isCopied = copiedKey === key;
                  return (
                    <article key={sec.heading} className="space-y-3 border-b border-hairline pb-6 last:border-b-0 last:pb-0">
                      <h3 className="flex items-center gap-2 font-display text-[17.5px] font-semibold tracking-[-0.02em] text-espresso">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-blush font-mono text-[11px] font-semibold text-cobalt">
                          {String(sIdx + 1).padStart(2, '0')}
                        </span>
                        {sec.heading}
                      </h3>

                      {sec.items?.length > 0 && (
                        <ul className="space-y-1.5 pl-1">
                          {sec.items.map((item, iIdx) => (
                            <li key={iIdx} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-espresso/90">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {sec.code && (
                        <div className="overflow-hidden rounded-[14px] bg-espresso text-white shadow-sm">
                          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[12px] text-white/65">
                            <span className="font-mono">{activeSheet.lang} snippet</span>
                            <div className="no-print flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => copySnippet(sec.code, key)}
                                className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2 py-0.5 text-[11.5px] text-white/85 transition-colors hover:bg-white/10"
                              >
                                {isCopied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                                {isCopied ? 'Copied' : 'Copy'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenInDiff(sec.code, activeSheet.lang)}
                                className="inline-flex items-center gap-1 rounded-md bg-blush/15 px-2 py-0.5 text-[11.5px] font-medium text-blush transition-colors hover:bg-blush/25"
                              >
                                Open in Diff →
                              </button>
                            </div>
                          </div>
                          <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65]">
                            <code
                              dangerouslySetInnerHTML={{
                                __html: highlightCode(sec.code, activeSheet.lang),
                              }}
                            />
                          </pre>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
