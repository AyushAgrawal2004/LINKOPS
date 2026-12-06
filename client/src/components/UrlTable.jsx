import {
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Link2Off,
  RefreshCw,
} from 'lucide-react';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';

const formatDate = (dateString) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return '—';
  }
};

export const UrlTable = ({
  urls,
  loading,
  refreshing,
  onRefresh,
  onRequestDelete,
  onCopy,
}) => {
  const { copiedKey, copy } = useCopyToClipboard();

  const handleCopy = async (url) => {
    const ok = await copy(url.shortUrl, url.id);
    if (ok && onCopy) {
      onCopy();
    }
  };

  return (
    <section
      style={{ animationDelay: '340ms' }}
      className="nothing-panel-strong rounded-3xl overflow-hidden animate-panel-in"
    >
      <div className="px-6 py-4 border-b border-[#DBE0EB]/14 flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/55">
            05 // LINK MATRIX
          </p>
          <h2 className="font-dot text-xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1">
            Shortened URLs
          </h2>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || refreshing}
          className="liquid-glass-subtle inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] text-[#DBE0EB] hover:border-white/35 active:scale-95 transition-all cursor-pointer disabled:opacity-45"
          title="Refresh links and click counts"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-6 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-12 rounded-xl bg-[#DBE0EB]/8 animate-pulse"
            />
          ))}
        </div>
      ) : urls.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="liquid-glass-subtle w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Link2Off className="w-5 h-5 text-[#DBE0EB]/75" />
          </div>
          <h3 className="font-dot text-base font-bold uppercase tracking-wider text-[#DBE0EB]">
            Matrix Empty
          </h3>
          <p className="text-xs text-[#DBE0EB]/60 mt-1.5 max-w-sm mx-auto">
            Paste a long URL in the generator above to mint your first shortened link.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/14 bg-white/[0.04] text-[10px] font-bold uppercase tracking-[0.16em] text-[#DBE0EB]/65">
                <th className="py-3.5 px-6">Original URL</th>
                <th className="py-3.5 px-4">Short URL</th>
                <th className="py-3.5 px-4 text-center">Clicks</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Created At</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DBE0EB]/12 text-xs">
              {urls.map((url) => (
                <tr
                  key={url.id}
                  className="hover:bg-[#DBE0EB]/[0.05] transition-colors"
                >
                  <td className="py-4 px-6 max-w-[260px]">
                    <a
                      href={url.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={url.originalUrl}
                      className="inline-flex items-center gap-1.5 text-[#DBE0EB]/85 hover:text-[#DBE0EB] max-w-full"
                    >
                      <span className="truncate">{url.originalUrl}</span>
                      <ExternalLink className="w-3 h-3 text-[#DBE0EB]/45 shrink-0" />
                    </a>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    <a
                      href={url.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#DBE0EB] hover:underline underline-offset-4"
                    >
                      {url.shortUrl}
                    </a>
                  </td>

                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <span className="liquid-glass-subtle font-dot inline-flex items-center justify-center min-w-[2.5rem] px-2.5 py-0.5 rounded-full text-sm font-bold text-[#DBE0EB]">
                      {url.clicks}
                    </span>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    {url.isActive ? (
                      <span className="liquid-glass-subtle inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] text-[#DBE0EB]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
                        Active
                      </span>
                    ) : (
                      <span className="liquid-glass-subtle inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] text-[#DBE0EB]/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DBE0EB]/35" />
                        Inactive
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-4 text-[#DBE0EB]/60 whitespace-nowrap">
                    {formatDate(url.createdAt)}
                  </td>

                  <td className="py-4 px-6 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(url)}
                        title="Copy short URL"
                        className="liquid-glass-subtle inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] text-[#DBE0EB] hover:border-white/35 active:scale-95 transition-all cursor-pointer"
                      >
                        {copiedKey === url.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDelete(url)}
                        title="Delete URL"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] text-[#DBE0EB] hover:text-white bg-[#D71921]/18 hover:bg-[#D71921]/35 active:scale-95 border border-[#D71921]/45 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#D71921]" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
