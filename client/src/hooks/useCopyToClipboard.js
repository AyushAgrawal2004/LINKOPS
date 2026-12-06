import { useCallback, useRef, useState } from 'react';

export const useCopyToClipboard = (resetDelay = 2000) => {
  const [copiedKey, setCopiedKey] = useState(null);
  const timerRef = useRef(null);

  const copy = useCallback(
    async (text, key = 'default') => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const textArea = document.createElement('textarea');
          textArea.value = text;
          textArea.style.position = 'fixed';
          textArea.style.opacity = '0';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }

        setCopiedKey(key);
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
          setCopiedKey(null);
        }, resetDelay);

        return true;
      } catch {
        return false;
      }
    },
    [resetDelay]
  );

  return { copiedKey, copy };
};
