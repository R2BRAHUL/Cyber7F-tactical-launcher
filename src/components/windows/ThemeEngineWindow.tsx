import {Check} from 'lucide-react';
import {LAUNCHER_THEMES} from '../../data/themes';
import {ThemeId} from '../../types/launcher';
import {soundEngine} from '../../utils/sound';

interface ThemeEngineWindowProps {
  activeThemeId: ThemeId;
  scanlinesEnabled: boolean;
  animationsEnabled: boolean;
  soundEnabled: boolean;
  onSelectTheme: (id: ThemeId) => void;
  onToggleScanlines: () => void;
  onToggleAnimations: () => void;
  onToggleSound: () => void;
}

export function ThemeEngineWindow({
  activeThemeId,
  scanlinesEnabled,
  animationsEnabled,
  soundEnabled,
  onSelectTheme,
  onToggleScanlines,
  onToggleAnimations,
  onToggleSound,
}: ThemeEngineWindowProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 bg-[#040706] font-mono-tech text-xs cyber-scroll">
      <div>
        <div className="text-[11px] text-[var(--c7f-muted)] mb-2.5">
          TACTICAL DISPLAY THEMES
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {Object.values(LAUNCHER_THEMES).map((theme) => {
            const active = theme.id === activeThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTheme(theme.id);
                }}
                className={`p-3 rounded border text-left transition-colors ${
                  active
                    ? 'border-[var(--c7f-primary)] bg-[var(--c7f-surface-elevated)]'
                    : 'border-[var(--c7f-border)] bg-[var(--c7f-surface)] hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[var(--c7f-text)]">
                    {theme.name}
                  </span>
                  {active && <Check className="w-4 h-4 text-[var(--c7f-primary-bright)]" />}
                </div>
                <div className="text-[11px] text-[var(--c7f-muted)] mt-1">
                  {theme.subtitle}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <span
                    className="w-5 h-5 rounded-xs border border-white/15"
                    style={{backgroundColor: theme.bg}}
                  />
                  <span
                    className="w-5 h-5 rounded-xs border border-white/15"
                    style={{backgroundColor: theme.primaryBright}}
                  />
                  <span
                    className="w-5 h-5 rounded-xs border border-white/15"
                    style={{backgroundColor: theme.dangerBright}}
                  />
                  <span
                    className="w-5 h-5 rounded-xs border border-white/15"
                    style={{backgroundColor: theme.accent}}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--c7f-border)] pt-3 space-y-2">
        <div className="text-[11px] text-[var(--c7f-muted)] mb-1">
          LAUNCHER VISUAL & AUDIO EFFECTS
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onToggleScanlines();
          }}
          className="w-full px-3 py-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex items-center justify-between"
        >
          <span>CRT Scanline Overlay</span>
          <span
            className={
              scanlinesEnabled
                ? 'text-[var(--c7f-primary-bright)]'
                : 'text-[var(--c7f-danger-bright)]'
            }
          >
            {scanlinesEnabled ? 'ENABLED' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onToggleAnimations();
          }}
          className="w-full px-3 py-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex items-center justify-between"
        >
          <span>Sci-Fi App Launch Overlay (Access Granted)</span>
          <span
            className={
              animationsEnabled
                ? 'text-[var(--c7f-primary-bright)]'
                : 'text-[var(--c7f-danger-bright)]'
            }
          >
            {animationsEnabled ? 'ENABLED' : 'OFF'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="w-full px-3 py-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex items-center justify-between"
        >
          <span>Synthesized Tactical Audio</span>
          <span
            className={
              soundEnabled
                ? 'text-[var(--c7f-primary-bright)]'
                : 'text-[var(--c7f-danger-bright)]'
            }
          >
            {soundEnabled ? 'ENABLED' : 'MUTED'}
          </span>
        </button>
      </div>
    </div>
  );
}
