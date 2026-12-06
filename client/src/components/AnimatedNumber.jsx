import { useEffect, useRef, useState } from 'react';

export const AnimatedNumber = ({ value = 0, duration = 480 }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      prevValueRef.current = value;
      setDisplayValue(value);
      return undefined;
    }

    const startValue = prevValueRef.current;
    const diff = value - startValue;
    if (diff === 0) return undefined;

    let rafId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + diff * eased));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        prevValueRef.current = value;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      prevValueRef.current = value;
    };
  }, [value, duration]);

  return <>{displayValue.toLocaleString()}</>;
};
