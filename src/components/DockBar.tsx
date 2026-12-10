import {Home, Layers, Terminal, X} from 'lucide-react';
import {WindowInstance} from '../types/launcher';

interface DockBarProps {
  windows: WindowInstance[];
  topWindowId: string | null;
  onShowHomescreen: () => void;
  onFocusWindow: (instanceId: string) => void;
  onCloseWindow: (instanceId: string) => void;
  onQuickTerminal: () => void;
}

export function DockBar({
  windows,
  topWindowId,
  onShowHomescreen,
  onFocusWindow,
  onCloseWindow,
  onQuickTerminal,
}: DockBarProps) {
  return (
    <nav
      aria-label="Window switcher and launcher dock"
      className="h-12 shrink-0 px-3 sm:px-5 flex items-center gap-2 border-t border-[var(--c7f-border)] bg-[var(--c7f-surface)]/95 backdrop-blur-md z-40 overflow-x-auto cyber-scroll"
    >
      <button
        type="button"
        onClick={onShowHomescreen}
        className="h-8 px-3 inline-flex items-center gap-1.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface-elevated)] text-xs font-mono-tech text-[var(--c7f-primary-bright)] hover:border-[var(--c7f-primary)] transition-colors whitespace-nowrap shrink-0"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={onQuickTerminal}
        className="h-8 px-3 inline-flex items-center gap-1.5 rounded border border-[var(--c7f-border-danger)] bg-[var(--c7f-surface-elevated)] text-xs font-mono-tech text-[var(--c7f-danger-bright)] hover:border-[var(--c7f-danger)] transition-colors whitespace-nowrap shrink-0"
      >
        <Terminal className="w-3.5 h-3.5" />
        <span>New Shell</span>
      </button>

      <div className="h-5 w-px bg-[var(--c7f-border)] mx-1 shrink-0" />

      {windows.length === 0 ? (
        <span className="font-mono-tech text-xs text-[var(--c7f-muted)] flex items-center gap-1.5 whitespace-nowrap">
          <Layers className="w-3.5 h-3.5" />
          No active popup windows
        </span>
      ) : (
        <div className="flex items-center gap-1.5 overflow-x-auto cyber-scroll">
          {windows.map((win) => {
            const isActive = !win.minimized && win.instanceId === topWindowId;
            return (
              <div
                key={win.instanceId}
                className={`h-8 inline-flex items-center rounded border transition-colors shrink-0 ${
                  isActive
                    ? 'border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/15 text-[var(--c7f-primary-bright)]'
                    : win.minimized
                      ? 'border-[var(--c7f-border)] bg-black/40 text-[var(--c7f-muted)]'
                      : 'border-[var(--c7f-border)] bg-[var(--c7f-surface-elevated)] text-[var(--c7f-text)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onFocusWindow(win.instanceId)}
                  className="px-2.5 h-full text-xs font-mono-tech whitespace-nowrap max-w-[160px] truncate"
                >
                  {win.title}
                </button>
                <button
                  type="button"
                  onClick={() => onCloseWindow(win.instanceId)}
                  aria-label={`Close ${win.title}`}
                  className="pr-2 pl-0.5 h-full text-[var(--c7f-muted)] hover:text-[var(--c7f-danger-bright)] flex items-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </nav>
  );
}
