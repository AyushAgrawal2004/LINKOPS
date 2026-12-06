import { AlertTriangle, Loader2, X } from 'lucide-react';

export const ConfirmDeleteModal = ({
  url,
  deleting,
  onConfirm,
  onCancel,
}) => {
  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090D]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md nothing-panel-strong rounded-2xl p-6 animate-modal-in">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D71921]/15 border border-[#D71921]/40 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#D71921]" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/50">
                CONFIRM // PURGE
              </p>
              <h3
                id="delete-modal-title"
                className="font-dot text-lg font-bold text-[#DBE0EB] uppercase mt-0.5"
              >
                Delete Short URL
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close modal"
            className="text-[#DBE0EB]/55 hover:text-[#DBE0EB] p-1.5 rounded-full hover:bg-[#DBE0EB]/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="liquid-glass-subtle mt-4 p-3.5 rounded-xl space-y-1.5">
          <p className="text-xs font-bold text-[#DBE0EB] break-all">
            {url.shortUrl}
          </p>
          <p className="text-[11px] text-[#DBE0EB]/55 truncate" title={url.originalUrl}>
            {url.originalUrl}
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#DBE0EB]/70">
          Are you sure you want to remove this endpoint? Once deleted, visitors will receive a 404 status.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="liquid-glass-subtle px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] text-[#DBE0EB] hover:border-white/35 transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(url.id)}
            disabled={deleting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] text-white bg-[#D71921] hover:bg-[#b9151c] transition-colors cursor-pointer disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete URL'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
