import { useState } from 'react';
import {
  Link as LinkIcon,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value.trim());
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname) &&
      (parsed.hostname.includes('.') || parsed.hostname === 'localhost')
    );
  } catch {
    return false;
  }
};

export const CreateUrlForm = ({ onCreateUrl, onCopy }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestUrl, setLatestUrl] = useState(null);
  const { copiedKey, copy } = useCopyToClipboard();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = originalUrl.trim();
    if (!trimmed) {
      setError('Please enter a URL to shorten.');
      return;
    }

    if (!isValidHttpUrl(trimmed)) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateUrl(trimmed);
      setLatestUrl(created);
      setOriginalUrl('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to shorten URL. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLatest = async () => {
    if (!latestUrl) return;
    const ok = await copy(latestUrl.shortUrl, 'latest');
    if (ok && onCopy) {
      onCopy();
    }
  };

  return (
    <section
      style={{ animationDelay: '260ms' }}
      className="nothing-panel-strong rounded-3xl p-6 animate-panel-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DBE0EB]/55">
            04 // ENDPOINT GENERATOR
          </p>
          <h2 className="font-dot text-xl font-bold tracking-wide text-[#DBE0EB] uppercase mt-1">
            Create Short URL
          </h2>
        </div>
        <span className="text-[11px] text-[#DBE0EB]/50 uppercase tracking-[0.12em]">
          HTTP // HTTPS ONLY
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <LinkIcon className="w-4 h-4 text-[#DBE0EB]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="url"
            value={originalUrl}
            onChange={(e) => {
              setOriginalUrl(e.target.value);
              if (error) setError('');
            }}
            placeholder="https://www.example.com/some/very/long/destination-url"
            aria-label="Original long URL"
            className="liquid-glass-input w-full pl-10 pr-4 py-3 rounded-xl text-xs text-[#DBE0EB] placeholder:text-[#DBE0EB]/40 focus:outline-none transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="liquid-glass-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-[0.14em] transition-all cursor-pointer shrink-0"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              Shorten URL
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-3.5 flex items-center gap-2.5 text-xs text-[#DBE0EB] bg-[#D71921]/15 border border-[#D71921]/45 rounded-xl px-3.5 py-2.5 animate-panel-in">
          <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {latestUrl && (
        <div className="liquid-glass-subtle mt-4 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-panel-in">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/60 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
              Generated Short Link
            </p>
            <a
              href={latestUrl.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#DBE0EB] hover:underline underline-offset-4 break-all"
            >
              {latestUrl.shortUrl}
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#DBE0EB]/55" />
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopyLatest}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#DBE0EB]/12 hover:bg-[#DBE0EB]/22 active:scale-95 text-[11px] font-bold uppercase tracking-[0.12em] text-[#DBE0EB] border border-[#DBE0EB]/25 transition-all cursor-pointer shrink-0"
          >
            {copiedKey === 'latest' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#DBE0EB]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#DBE0EB]/75" />
                Copy Link
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
