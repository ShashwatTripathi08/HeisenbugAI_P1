import { useMemo, useState } from 'react';
import { ArrowRight, Cpu, FileText, KeyRound, Search, Trash2, X } from 'lucide-react';
import WovenDivider from '../components/ui/WovenDivider.jsx';
import { BlurText, AnimatedContent } from '../components/reactbits';

function isLocalScan(apiKeyUsed) {
  const val = String(apiKeyUsed || '').trim().toLowerCase();
  return val === 'no key (local)' || val.includes('no key') || val.includes('local');
}

export default function PersonalHistory({
  scans = [],
  activeKeyMasked,
  onOpenScan,
  onDeleteScan,
}) {
  const [query, setQuery] = useState('');

  const filteredScans = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter((s) =>
      `${s.fileName || ''} ${s.language || ''} ${s.apiKeyUsed || ''} ${s.title || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [scans, query]);

  return (
    <div>
      {/* Cobalt header band */}
      <section className="bg-cobalt px-5 pb-12 pt-12 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1040px]">
          <span className="inline-flex items-center rounded-full border border-white/25 px-3.5 py-1 text-[12.5px] font-medium text-blush">
            Personal space
          </span>
          <h1 className="weav-display mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)] text-blush">
            <BlurText text="Your scan & key history" delay={40} as="span" />
          </h1>
          <p className="mt-3 max-w-[54ch] text-[16px] font-normal text-white/85">
            Revisit any scan you processed locally or with Gemini Vision, and see which mode or API key produced it.
          </p>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#e7e7e2" accentColor="#fadbe5" variant={1} />

      <section className="bg-stone-bg px-5 py-14 sm:px-10 lg:px-16">
        <AnimatedContent distance={16} className="mx-auto max-w-[1040px] space-y-6">
          <div className="weav-card overflow-hidden">
            {/* Clean single header: Past Scans (N) + filter input */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-6 py-4">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-espresso">
                Past Scans{' '}
                <span className="font-mono text-[14px] font-medium text-espresso-muted">
                  ({scans.length})
                </span>
              </h2>

              <div className="flex h-10 w-full items-center gap-2 rounded-xl border border-hairline bg-stone-soft px-3 transition-colors focus-within:border-cobalt sm:w-72">
                <Search className="h-4 w-4 shrink-0 text-espresso-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by file, language, or key"
                  aria-label="Filter past scans"
                  className="w-full bg-transparent text-[13px] text-espresso outline-none placeholder:text-espresso-muted"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear filter"
                    className="rounded p-0.5 text-espresso-muted hover:text-espresso"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filteredScans.length === 0 ? (
              <div className="px-6 py-14 text-center text-[14.5px] text-espresso-muted">
                {scans.length === 0
                  ? 'No scans saved yet. Run a file in Gemini AI Studio or Zero-Key Local Mode to see it here.'
                  : 'No scans match your filter.'}
              </div>
            ) : (
              <div className="divide-y divide-hairline">
                {filteredScans.map((item) => {
                  const rawKeyLabel = item.apiKeyUsed || 'Demo key';
                  const local = isLocalScan(rawKeyLabel);
                  const sameKey = !local && rawKeyLabel === activeKeyMasked;

                  return (
                    <div
                      key={item.runId}
                      className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-stone-soft/60 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${
                            local ? 'bg-espresso' : 'bg-cobalt'
                          }`}
                        >
                          {local ? <Cpu className="h-4 w-4 text-emerald-300" /> : <FileText className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold text-espresso">
                            {item.fileName}
                          </p>
                          <p className="mt-0.5 text-[13px] text-espresso-muted">
                            {item.timestamp} · {item.language} · {item.bugs?.length || 0}{' '}
                            {(item.bugs?.length || 0) === 1 ? 'fix' : 'fixes'}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {local ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-emerald-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                No key (Local)
                              </span>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1 rounded-md border border-hairline bg-stone-soft px-2 py-0.5 font-mono text-[11.5px] text-espresso">
                                  <KeyRound className="h-3 w-3 text-cobalt" /> {rawKeyLabel}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${
                                    sameKey
                                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                                      : 'border border-cobalt/15 bg-blush text-cobalt'
                                  }`}
                                >
                                  {sameKey ? 'Same key' : 'Different key'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => onOpenScan(item)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-hairline bg-white px-3.5 text-[13px] font-medium text-espresso transition-colors hover:border-cobalt/40 hover:bg-stone-soft hover:text-cobalt"
                        >
                          Open <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(item.runId)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-hairline bg-white text-espresso-muted transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${item.fileName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-center text-[13px] text-espresso-muted">
            Saved locally on this device in browser storage. Clear entries anytime above.
          </p>
        </AnimatedContent>
      </section>
    </div>
  );
}
