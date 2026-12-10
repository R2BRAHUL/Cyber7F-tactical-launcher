import {useEffect, useState} from 'react';
import {SciFiOverlayEvent} from '../types/launcher';

interface SciFiOverlayProps {
  event: SciFiOverlayEvent | null;
  onDismiss: () => void;
}

const HEX_CHARS = '0123456789ABCDEF#@%';

export function SciFiOverlay({event, onDismiss}: SciFiOverlayProps) {
  const [scrambled, setScrambled] = useState('');

  useEffect(() => {
    if (!event) return;
    const target = event.headline;
    let frame = 0;
    const totalFrames = 12;

    const interval = window.setInterval(() => {
      frame += 1;
      const revealedCount = Math.floor((frame / totalFrames) * target.length);
      const nextText = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < revealedCount) return ch;
          return HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
        })
        .join('');
      setScrambled(nextText);
      if (frame >= totalFrames) {
        window.clearInterval(interval);
        setScrambled(target);
      }
    }, 32);

    const timer = window.setTimeout(() => {
      onDismiss();
    }, 1150);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [event, onDismiss]);

  if (!event) return null;

  const isBreach = event.tone === 'breach';
  const isOverride = event.tone === 'override';
  const primaryColor = isBreach
    ? 'var(--c7f-danger-bright)'
    : isOverride
      ? 'var(--c7f-warning)'
      : 'var(--c7f-primary-bright)';
  const borderColor = isBreach
    ? 'var(--c7f-danger)'
    : isOverride
      ? 'var(--c7f-warning)'
      : 'var(--c7f-primary)';

  return (
    <div
      onClick={onDismiss}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm select-none cursor-pointer overflow-hidden"
    >
      {/* Sweeping horizontal scan beam */}
      <div
        className="absolute inset-x-0 h-16 opacity-35 animate-scan-sweep pointer-events-none"
        style={{
          background: `linear-gradient(to bottom, transparent, ${primaryColor}, transparent)`,
        }}
      />

      {/* Center tactical HUD frame */}
      <div
        className="relative mx-4 w-full max-w-2xl px-6 py-8 sm:px-10 sm:py-10 bg-black/85 border animate-flicker-in"
        style={{
          borderColor,
          boxShadow: `0 0 40px -10px ${borderColor}`,
        }}
      >
        {/* Corner brackets */}
        <span
          className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2"
          style={{borderColor: primaryColor}}
        />
        <span
          className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2"
          style={{borderColor: primaryColor}}
        />
        <span
          className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2"
          style={{borderColor: primaryColor}}
        />
        <span
          className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2"
          style={{borderColor: primaryColor}}
        />

        <div className="flex flex-col items-center text-center gap-4">
          {/* Animated SVG Target Reticle */}
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="w-16 h-16 animate-radar-spin">
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke={primaryColor}
                strokeWidth="1.5"
                strokeDasharray="10 6"
                opacity="0.7"
              />
              <circle
                cx="32"
                cy="32"
                r="19"
                fill="none"
                stroke={primaryColor}
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.5"
              />
            </svg>
            <div
              className="absolute w-3 h-3 rotate-45"
              style={{backgroundColor: primaryColor}}
            />
          </div>

          <div className="font-mono-tech text-xs tracking-widest text-[var(--c7f-muted)]">
            CYBER7F KERNEL AUTH · {event.code}
          </div>

          <h2
            className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-widest animate-access-slam"
            style={{
              color: primaryColor,
              textShadow: `0 0 22px ${borderColor}`,
            }}
          >
            {scrambled || event.headline}
          </h2>

          <p className="font-mono-tech text-xs sm:text-sm text-[var(--c7f-text)] max-w-md">
            {event.subline}
          </p>

          {/* Progress lock bar */}
          <div className="w-full max-w-xs h-1 bg-white/10 overflow-hidden mt-1">
            <div
              className="h-full transition-all duration-700 ease-out w-full"
              style={{backgroundColor: primaryColor}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
