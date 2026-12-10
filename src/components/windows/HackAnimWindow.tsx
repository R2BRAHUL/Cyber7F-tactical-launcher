import {useEffect, useRef, useState} from 'react';
import {Play, RotateCcw, ShieldCheck} from 'lucide-react';
import {SciFiOverlayEvent} from '../../types/launcher';
import {soundEngine} from '../../utils/sound';

export function MatrixCoreWindow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();

    const glyphs = 'CYBER7F01ABCDEF#$%&*+<>';
    const fontSize = 14;
    let columns = Math.max(10, Math.floor(canvas.width / fontSize));
    let drops = Array.from({length: columns}, () => Math.random() * 20);

    const observer = new ResizeObserver(() => {
      resize();
      columns = Math.max(10, Math.floor(canvas.width / fontSize));
      drops = Array.from({length: columns}, (_, i) => drops[i] ?? Math.random() * 20);
    });
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const interval = window.setInterval(() => {
      if (paused) return;
      const styles = getComputedStyle(document.documentElement);
      const primary = styles.getPropertyValue('--c7f-primary-bright').trim() || '#34d399';
      const danger = styles.getPropertyValue('--c7f-danger-bright').trim() || '#f87171';

      ctx.fillStyle = 'rgba(3, 6, 5, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        ctx.fillStyle = i % 9 === 0 ? danger : primary;
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.97) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
    }, 52);

    return () => {
      window.clearInterval(interval);
      observer.disconnect();
    };
  }, [paused]);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#030605] relative">
      <div className="flex-1 min-h-0 relative overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-2 rounded border border-[var(--c7f-border)] bg-black/75 backdrop-blur-sm font-mono-tech text-xs">
          <span className="text-[var(--c7f-primary-bright)] truncate">
            NEURAL STREAM · CYBER7F CIPHER RAIN
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPaused((p) => !p);
            }}
            className="px-2.5 py-1 rounded border border-[var(--c7f-border)] text-[var(--c7f-text)] hover:border-[var(--c7f-primary)] whitespace-nowrap"
          >
            {paused ? 'Resume' : 'Freeze'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RadarTraceWindow() {
  const [pulseCount, setPulseCount] = useState(1);
  const [coords, setCoords] = useState({lat: '23.8103° N', lon: '90.4125° E'});

  const rePing = () => {
    soundEngine.playAccessGranted('breach');
    setPulseCount((c) => c + 1);
    const lat = (20 + Math.random() * 35).toFixed(4);
    const lon = (40 + Math.random() * 80).toFixed(4);
    setCoords({lat: `${lat}° N`, lon: `${lon}° E`});
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between p-4 bg-[#030605] font-mono-tech text-xs">
      <div className="flex items-center justify-between text-[11px] text-[var(--c7f-muted)]">
        <span>SIGNAL TRIANGULATION</span>
        <span className="text-[var(--c7f-danger-bright)]">SWEEP #{pulseCount}</span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center py-2">
        <div className="relative w-52 h-52 sm:w-60 sm:h-60">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="var(--c7f-primary)"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <circle
              cx="100"
              cy="100"
              r="60"
              fill="none"
              stroke="var(--c7f-primary)"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <circle
              cx="100"
              cy="100"
              r="30"
              fill="none"
              stroke="var(--c7f-primary)"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <line
              x1="10"
              y1="100"
              x2="190"
              y2="100"
              stroke="var(--c7f-primary)"
              strokeOpacity="0.2"
            />
            <line
              x1="100"
              y1="10"
              x2="100"
              y2="190"
              stroke="var(--c7f-primary)"
              strokeOpacity="0.2"
            />
            {/* Target Blips */}
            <circle cx="142" cy="64" r="4" fill="var(--c7f-danger-bright)" />
            <circle cx="66" cy="132" r="3.5" fill="var(--c7f-primary-bright)" />
            <circle cx="128" cy="144" r="3" fill="var(--c7f-warning)" />
          </svg>

          {/* Sweeping Arm */}
          <div className="absolute inset-0 animate-radar-spin pointer-events-none">
            <div
              className="w-1/2 h-0.5 absolute top-1/2 left-1/2 origin-left"
              style={{
                background:
                  'linear-gradient(to right, var(--c7f-primary-bright), transparent)',
              }}
            />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[var(--c7f-border)] flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] text-[var(--c7f-muted)]">LOCKED VECTOR</div>
          <div className="text-[var(--c7f-primary-bright)]">
            {coords.lat} · {coords.lon}
          </div>
        </div>
        <button
          type="button"
          onClick={rePing}
          className="h-8 px-3 rounded border border-[var(--c7f-danger)] bg-[var(--c7f-danger)]/15 text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/25 transition-colors whitespace-nowrap"
        >
          Re-Triangulate
        </button>
      </div>
    </div>
  );
}

interface KeyCrackerWindowProps {
  onTriggerOverlay: (ev: Omit<SciFiOverlayEvent, 'id'>) => void;
}

const TARGET_KEY = '7F-9A4C-E81B-ROOT';

export function KeyCrackerWindow({onTriggerOverlay}: KeyCrackerWindowProps) {
  const [running, setRunning] = useState(true);
  const [lockedCount, setLockedCount] = useState(0);
  const [displayKey, setDisplayKey] = useState('00-0000-0000-0000');

  useEffect(() => {
    if (!running) return;
    const chars = '0123456789ABCDEF';
    let ticks = 0;

    const timer = window.setInterval(() => {
      ticks += 1;
      const nextLocked = Math.min(TARGET_KEY.length, Math.floor(ticks / 3));
      setLockedCount(nextLocked);

      const nextStr = TARGET_KEY.split('')
        .map((ch, idx) => {
          if (ch === '-') return '-';
          if (idx < nextLocked) return ch;
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');
      setDisplayKey(nextStr);

      if (nextLocked >= TARGET_KEY.length) {
        window.clearInterval(timer);
        setRunning(false);
        soundEngine.playAccessGranted('override');
        onTriggerOverlay({
          headline: 'KEY DECRYPTED',
          subline: `Root token recovered: ${TARGET_KEY}`,
          code: 'RSA-4096-CRACK',
          tone: 'override',
        });
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [running, onTriggerOverlay]);

  const restart = () => {
    soundEngine.playClick();
    setLockedCount(0);
    setRunning(true);
  };

  const progress = Math.round((lockedCount / TARGET_KEY.length) * 100);

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between p-4 bg-[#030605] font-mono-tech text-xs">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[var(--c7f-muted)]">CIPHER SOLVER · RSA-4096</span>
        <span
          className={
            running
              ? 'text-[var(--c7f-danger-bright)]'
              : 'text-[var(--c7f-primary-bright)]'
          }
        >
          {running ? `CRACKING ${progress}%` : 'SOLVED'}
        </span>
      </div>

      <div className="my-auto py-4 flex flex-col items-center gap-4 text-center">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full animate-radar-spin">
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="var(--c7f-danger)"
              strokeWidth="2"
              strokeDasharray="18 8"
            />
            <circle
              cx="50"
              cy="50"
              r="32"
              fill="none"
              stroke="var(--c7f-primary)"
              strokeWidth="1.5"
              strokeDasharray="8 6"
            />
          </svg>
          <ShieldCheck
            className={`w-7 h-7 absolute ${
              running ? 'text-[var(--c7f-danger-bright)]' : 'text-[var(--c7f-primary-bright)]'
            }`}
          />
        </div>

        <div className="px-4 py-2.5 rounded border border-[var(--c7f-border)] bg-black/70 text-base sm:text-lg tracking-widest font-bold text-[var(--c7f-primary-bright)]">
          {displayKey}
        </div>

        <div className="w-full max-w-xs h-1.5 bg-white/10 rounded-xs overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              backgroundColor: running
                ? 'var(--c7f-danger-bright)'
                : 'var(--c7f-primary-bright)',
            }}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={restart}
          className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded border border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/15 text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/25 transition-colors"
        >
          {running ? <Play className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
          <span>{running ? 'Running...' : 'Re-Run Cracker'}</span>
        </button>
      </div>
    </div>
  );
}
