import {useEffect, useState} from 'react';
import {
  BatteryCharging,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
  Wifi,
  Maximize2,
} from 'lucide-react';

interface StatusBarProps {
  openCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  phonePreview: boolean;
  onTogglePhonePreview: () => void;
  onOpenThemeEngine: () => void;
  themeName: string;
}

export function StatusBar({
  openCount,
  soundEnabled,
  onToggleSound,
  phonePreview,
  onTogglePhonePreview,
  onOpenThemeEngine,
  themeName,
}: StatusBarProps) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const formattedTime = clock.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <header className="h-11 shrink-0 px-3 sm:px-5 flex items-center justify-between gap-4 border-b border-[var(--c7f-border)] bg-[var(--c7f-surface)]/95 backdrop-blur-md z-40 select-none">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-display text-base sm:text-lg font-bold tracking-wider text-[var(--c7f-primary-bright)] whitespace-nowrap shrink-0">
          Cyber7F
        </span>
        <span className="hidden sm:inline font-mono-tech text-xs text-[var(--c7f-muted)] truncate">
          Android Root OS · {openCount} {openCount === 1 ? 'window' : 'windows'}
        </span>
      </div>

      {/* Right: Android Tactical Indicators & Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenThemeEngine}
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-tech text-[var(--c7f-muted)] hover:text-[var(--c7f-primary-bright)] border border-transparent hover:border-[var(--c7f-border)] rounded transition-colors whitespace-nowrap"
          title="Switch launcher theme"
        >
          {themeName}
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs font-mono-tech text-[var(--c7f-primary)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--c7f-primary)]" />
          <span>VPN</span>
          <Wifi className="w-3.5 h-3.5 text-[var(--c7f-primary-bright)]" />
          <span className="text-[var(--c7f-danger-bright)] flex items-center gap-1">
            <BatteryCharging className="w-3.5 h-3.5" />
            94%
          </span>
        </div>

        <span className="font-mono-tech text-xs sm:text-sm font-semibold text-[var(--c7f-text)] tabular-nums whitespace-nowrap">
          {formattedTime}
        </span>

        <button
          type="button"
          onClick={onTogglePhonePreview}
          aria-label={phonePreview ? 'Switch to Fullscreen OS' : 'Switch to Android Handset Frame'}
          title={phonePreview ? 'Expand Fullscreen' : 'Android Handset Mode'}
          className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--c7f-border)] text-[var(--c7f-text)] hover:text-[var(--c7f-primary-bright)] hover:border-[var(--c7f-primary)] transition-colors"
        >
          {phonePreview ? <Maximize2 className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Muted'}
          className="inline-flex items-center justify-center w-8 h-8 rounded border border-[var(--c7f-border)] text-[var(--c7f-text)] hover:text-[var(--c7f-primary-bright)] hover:border-[var(--c7f-primary)] transition-colors"
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[var(--c7f-primary-bright)]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[var(--c7f-danger-bright)]" />
          )}
        </button>
      </div>
    </header>
  );
}
