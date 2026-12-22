import { useMemo, useState } from 'react';
import { ArrowRight, Clock, FileText, KeyRound, Search, Trash2 } from 'lucide-react';

export default function PersonalHistory({
  scans,
  searchHistory,
  activeKeyMasked,
  onAddSearch,
  onClearSearches,
  onOpenScan,
  onDeleteScan,
}) {
  const [tab, setTab] = useState('scans'); // 'scans' | 'searches'
  const [query, setQuery] = useState('');

  const distinctKeys = useMemo(() => {
    const s = new Set(scans.map((item) => item.apiKeyUsed || 'Demo key'));
    return s.size;
  }, [scans]);

  const filteredScans = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter((s) =>
      `${s.fileName} ${s.language} ${s.apiKeyUsed} ${s.title}`.toLowerCase().includes(q)
    );
  }, [scans, query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onAddSearch(query.trim());
  };

  return (
    <div className="mx-auto w-full max-w-[920px] space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-[32px] font-bold tracking-[-0.03em] text-ink">Your History</h1>
        <p className="mt-1.5 text-[15px] text-ink-2">
          Track past scans, recent searches, and which API key was used every time.
        </p>
      </div>

      {/* Spacious Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="tool-card rounded-2xl p-5">
          <p className="text-[13px] text-ink-3">Past scans</p>
          <p className="mt-1 text-[28px] font-bold tracking-[-0.02em] text-ink">{scans.length}</p>
        </div>
        <div className="tool-card rounded-2xl p-5">
          <p className="text-[13px] text-ink-3">API keys used</p>
          <p className="mt-1 text-[28px] font-bold tracking-[-0.02em] text-ink">{distinctKeys}</p>
        </div>
        <div className="tool-card rounded-2xl p-5">
          <p className="text-[13px] text-ink-3">Current key</p>
          <p className="mt-2 truncate font-mono text-[15px] font-semibold text-accent">{activeKeyMasked}</p>
        </div>
      </div>

      {/* Main Personal Workspace Card */}
      <section className="tool-card overflow-hidden rounded-2xl">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
          <div className="inline-flex rounded-xl bg-muted p-1">
            <button
              type="button"
              onClick={() => setTab('scans')}
              className={`rounded-lg px-4 py-1.5 text-[13px] font-medium transition-colors ${
                tab === 'scans' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2 hover:text-ink'
              }`}
            >
              Past Scans ({scans.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('searches')}
              className={`rounded-lg px-4 py-1.5 text-[13px] font-medium transition-colors ${
                tab === 'searches' ? 'bg-surface text-ink shadow-xs' : 'text-ink-2 hover:text-ink'
              }`}
            >
              Search History ({searchHistory.length})
            </button>
          </div>

          {tab === 'scans' ? (
            <form onSubmit={handleSearchSubmit} className="flex h-9 w-full items-center gap-2 rounded-xl border border-line bg-canvas px-3 sm:w-64">
              <Search className="h-4 w-4 text-ink-3" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search scans & press Enter"
                className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3"
              />
            </form>
          ) : (
            searchHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearSearches}
                className="text-[12.5px] font-medium text-ink-3 hover:text-danger"
              >
                Clear searches
              </button>
            )
          )}
        </div>

        {/* Content */}
        {tab === 'scans' ? (
          filteredScans.length === 0 ? (
            <div className="px-6 py-14 text-center text-[14px] text-ink-3">
              No scans match your search yet.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredScans.map((item) => {
                const sameKey = (item.apiKeyUsed || 'Demo key') === activeKeyMasked;
                return (
                  <div
                    key={item.runId}
                    className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                        <FileText className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-semibold text-ink">{item.fileName}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-3">
                          <span>{item.timestamp}</span>
                          <span>· {item.language}</span>
                          <span>· {item.bugs?.length || 0} fixes</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 font-mono text-[11.5px] text-ink-2">
                            <KeyRound className="h-3 w-3" /> {item.apiKeyUsed || 'Demo key'}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
                              sameKey ? 'bg-ok-soft text-ok' : 'bg-accent-soft text-accent'
                            }`}
                          >
                            {sameKey ? 'Same key' : 'Different key'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => onOpenScan(item)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-[12.5px] font-medium text-ink hover:bg-muted"
                      >
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScan(item.runId)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-3 hover:border-danger/40 hover:text-danger"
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
          <div className="px-6 py-14 text-center text-[14px] text-ink-3">
            No searches saved yet. Try searching your scans tab above.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {searchHistory.map((entry, idx) => (
              <li key={idx} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/40">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-ink-3" />
                  <span className="text-[14px] font-medium text-ink">{entry.term}</span>
                  <span className="text-[12px] text-ink-3">{entry.when}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuery(entry.term);
                    setTab('scans');
                  }}
                  className="text-[12.5px] font-medium text-accent hover:underline"
                >
                  Search again
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-[12.5px] text-ink-3">
        Saved locally in this browser for now. Once accounts go live, this page will sync across all your devices.
      </p>
    </div>
  );
}
