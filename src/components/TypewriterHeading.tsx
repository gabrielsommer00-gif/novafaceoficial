import { useEffect, useRef, useState } from 'react';

interface TypewriterHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  className?: string;
  speedMs?: number;
  startDelayMs?: number;
  showCursor?: boolean;
}

export function TypewriterHeading({
  text,
  as = 'h2',
  className = '',
  speedMs,
  startDelayMs = 80,
  showCursor = true,
}: TypewriterHeadingProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [done, setDone] = useState(false);

  // Reset cleanly only if the text string itself changes
  useEffect(() => {
    hasTriggeredRef.current = false;
    setHasEntered(false);
    setVisibleCount(0);
    setDone(false);
  }, [text]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      hasTriggeredRef.current = true;
      setHasEntered(true);
      setVisibleCount(text.length);
      setDone(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      hasTriggeredRef.current = true;
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasTriggeredRef.current) {
          hasTriggeredRef.current = true;
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    if (!hasEntered || done) return;

    const computedSpeed =
      speedMs ?? Math.max(18, Math.min(34, Math.round(780 / Math.max(text.length, 8))));

    let delayTimer: number | undefined;
    let charTimer: number | undefined;
    let finishTimer: number | undefined;

    delayTimer = window.setTimeout(() => {
      let idx = 0;
      charTimer = window.setInterval(() => {
        idx += 1;
        setVisibleCount(idx);
        if (idx >= text.length) {
          if (charTimer) window.clearInterval(charTimer);
          finishTimer = window.setTimeout(() => setDone(true), 380);
        }
      }, computedSpeed);
    }, startDelayMs);

    return () => {
      if (delayTimer) window.clearTimeout(delayTimer);
      if (charTimer) window.clearInterval(charTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, [hasEntered, text, speedMs, startDelayMs, done]);

  const Tag = as;
  const typedText = done ? text : text.slice(0, visibleCount);
  const hiddenRemainder = done ? '' : text.slice(visibleCount);

  return (
    <Tag
      ref={containerRef as never}
      aria-label={text}
      className={className}
    >
      {/* Accessible full title for screen readers and crawlers */}
      <span className="sr-only">{text}</span>

      {/* Inline visual typing flow preserving exact typography, alignment, and height */}
      <span aria-hidden="true">
        <span>{typedText}</span>
        {showCursor && hasEntered && !done && (
          <span className="inline-block w-[2px] h-[0.86em] bg-[#C4611D] align-middle mx-[1px] rounded-full opacity-90" />
        )}
        {hiddenRemainder && (
          <span className="opacity-0 select-none pointer-events-none">
            {hiddenRemainder}
          </span>
        )}
      </span>
    </Tag>
  );
}
