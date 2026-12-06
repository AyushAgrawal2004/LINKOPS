import { useEffect, useState } from 'react';

export const TypewriterText = ({
  text,
  phrases,
  speed = 24,
  deleteSpeed = 14,
  pauseMs = 1100,
  cursor = '_',
  keepCursor = true,
  className = '',
}) => {
  const items = phrases && phrases.length > 0 ? phrases : [text || ''];
  const isLooping = Boolean(phrases && phrases.length > 1);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(() =>
    reducedMotion ? items[0].length : 0
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setCharCount(items[0].length);
      return undefined;
    }

    const currentPhrase = items[phraseIndex % items.length];

    if (!isDeleting && charCount < currentPhrase.length) {
      const timer = setTimeout(() => {
        setCharCount((c) => c + 1);
      }, speed);
      return () => clearTimeout(timer);
    }

    if (!isDeleting && charCount === currentPhrase.length) {
      if (!isLooping) return undefined;
      const timer = setTimeout(() => {
        setIsDeleting(true);
      }, pauseMs);
      return () => clearTimeout(timer);
    }

    if (isDeleting && charCount > 0) {
      const timer = setTimeout(() => {
        setCharCount((c) => c - 1);
      }, deleteSpeed);
      return () => clearTimeout(timer);
    }

    if (isDeleting && charCount === 0) {
      setIsDeleting(false);
      setPhraseIndex((idx) => (idx + 1) % items.length);
    }

    return undefined;
  }, [charCount, deleteSpeed, isDeleting, isLooping, items, pauseMs, phraseIndex, reducedMotion, speed]);

  const activeText = items[phraseIndex % items.length];
  const visibleText = reducedMotion ? items[0] : activeText.slice(0, charCount);
  const finishedSingle = !isLooping && charCount >= activeText.length;

  return (
    <span className={className}>
      {visibleText}
      {(keepCursor || !finishedSingle) && (
        <span
          aria-hidden="true"
          className="inline-block ml-0.5 text-[#D71921] animate-cursor-blink"
        >
          {cursor}
        </span>
      )}
    </span>
  );
};
