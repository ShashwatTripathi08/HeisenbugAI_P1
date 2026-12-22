import { useMemo, useState } from 'react';
import { ArrowRight, Clock, FileText, KeyRound, Search, Trash2 } from 'lucide-react';
import SegmentedPill from '../components/ui/SegmentedPill.jsx';
import SoftTiltCard from '../components/ui/SoftTiltCard.jsx';
import WovenDivider from '../components/ui/WovenDivider.jsx';

export default function PersonalHistory({
  scans,
  searchHistory,
  activeKeyMasked,
  onAddSearch,
  onClearSearches,
  onOpenScan,
  onDeleteScan,
}) {
  const [tab, setTab] = useState('scans');
  const [query, setQuery] = useState('');

  const distinctKeys = useMemo(() => new Set(scans.map((i) => i.apiKeyUsed || 'Demo key')).size, [scans]);

  const filteredScans = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter((s) => `${s.fileName} ${s.language} ${s.apiKeyUsed} ${s.title}`.toLowerCase().includes(q));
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
            Your scan &amp; key history
          </h1>
          <p className="mt-3 max-w-[50ch] text-[16.5px] font-light text-white/85">
            See every PDF you processed, searches you ran, and whether you used the same or a different Gemini API key.
          </p>
        </div>
      </section>

      <WovenDivider topColor="#2052eb" bottomColor="#e7e7e2" />

      <section className="bg-stone-bg px-5 py-14 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1040px] space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SoftTiltCard className="weav-card p-6">
              <p className="text-[13px] text-espresso-muted">Past scans</p>
              <p className="mt-1 font-display text-[32px] font-medium tracking-[-0.03em] text-espresso">{scans.length}</p>
            </SoftTiltCard>
            <SoftTiltCard className="weav-card p-6">
              <p className="text-[13px] text-espresso-muted">API keys used</p>
              <p className="mt-1 font-display text-[32px] font-medium tracking-[-0.03em] text-espresso">{distinctKeys}</p>
            </SoftTiltCard>
            <SoftTiltCard className="weav-card p-6">
              <p className="text-[13px] text-espresso-muted">Active key</p>
              <p className="mt-2 truncate font-mono text-[16px] font-medium text-cobalt">{activeKeyMasked}</p>
            </SoftTiltCard>
          </div>

          <div className="weav-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-6 py-4">
              <SegmentedPill
                ariaLabel="History section"
                value={tab}
                onChange={setTab}
                options={[
                  { value: 'scans', label: `Past Scans (${scans.length})` },
                  { value: 'searches', label: `Searches (${searchHistory.length})` },
                ]}
              />

              {tab === 'scans' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (query.trim()) onAddSearch(query.trim());
                  }}
                  className="flex h-10 w-full items-center gap-2 rounded-xl border border-hairline bg-stone-soft px-3 sm:w-64"
                >
                  <Search className="h-4 w-4 text-espresso-muted" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search & press Enter"
                    className="w-full bg-transparent text-[13px] text-espresso outline-none placeholder:text-espresso-muted"
                  />
                </form>
              ) : (
                searchHistory.length > 0 && (
                  <button type="button" onClick={onClearSearches} className="text-[13px] font-medium text-espresso-muted hover:text-rose-600">
                    Clear searches
                  </button>
                )
              )}
            </div>

            {tab === 'scans' ? (
              filteredScans.length === 0 ? (
                <div className="px-6 py-14 text-center text-[14.5px] text-espresso-muted">
                  No scans match your search.
                </div>
              ) : (
                <div className="divide-y divide-hairline">
                  {filteredScans.map((item) => {
                    const sameKey = (item.apiKeyUsed || 'Demo key') === activeKeyMasked;
                    return (
                      <div key={item.runId} className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-stone-soft/50 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3.5">
                          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-medium text-espresso">{item.fileName}</p>
                            <p className="mt-0.5 text-[13px] text-espresso-muted">
                              {item.timestamp} · {item.language} · {item.bugs?.length || 0} fixes
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-md border border-hairline bg-stone-soft px-2 py-0.5 font-mono text-[11.5px] text-espresso">
                                <KeyRound className="h-3 w-3 text-cobalt" /> {item.apiKeyUsed || 'Demo key'}
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${sameKey ? 'bg-emerald-50 text-emerald-800' : 'bg-blush text-cobalt'}`}>
                                {sameKey ? 'Same key' : 'Different key'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => onOpenScan(item)}
                            className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-hairline bg-white px-3 text-[13px] font-medium text-espresso hover:bg-stone-soft"
                          >
                            Open <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteScan(item.runId)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-hairline text-espresso-muted hover:text-rose-600"
                            aria-label="Delete scan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : searchHistory.length === 0 ? (
              <div className="px-6 py-14 text-center text-[14.5px] text-espresso-muted">
                No searches saved yet.
              </div>
            ) : (
              <ul className="divide-y divide-hairline">
                {searchHistory.map((entry, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-stone-soft/50">
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-espresso-muted" />
                      <span className="text-[14.5px] font-medium text-espresso">{entry.term}</span>
                      <span className="text-[12.5px] text-espresso-muted">{entry.when}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setQuery(entry.term); setTab('scans'); }}
                      className="text-[13px] font-medium text-cobalt hover:underline"
                    >
                      Search again
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="text-center text-[13px] text-espresso-muted">
            Saved locally on this device until user accounts are connected.
          </p>
        </div>
      </section>
    </div>
  );
}
