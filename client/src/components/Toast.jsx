import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export const Toast = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-toast-in">
      <div
        className={`nothing-panel-strong flex items-center gap-3 px-4 py-3 rounded-full shadow-2xl shadow-black/60 ${
          isError ? 'border-[#D71921]/50' : 'border-[#DBE0EB]/25'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-[#D71921] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#DBE0EB] shrink-0" />
        )}
        <p className="text-xs font-bold tracking-wide text-[#DBE0EB]">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-[#DBE0EB]/55 hover:text-[#DBE0EB] ml-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
