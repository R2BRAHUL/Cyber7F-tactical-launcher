import React, {useRef} from 'react';
import {Maximize2, Minimize2, Minus, X} from 'lucide-react';
import {WindowInstance} from '../types/launcher';

interface WindowFrameProps {
  win: WindowInstance;
  isTop: boolean;
  isCompactViewport: boolean;
  onFocus: (instanceId: string) => void;
  onClose: (instanceId: string) => void;
  onMinimize: (instanceId: string) => void;
  onToggleMaximize: (instanceId: string) => void;
  onMove: (instanceId: string, x: number, y: number) => void;
  children: React.ReactNode;
}

export function WindowFrame({
  win,
  isTop,
  isCompactViewport,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}: WindowFrameProps) {
  const dragState = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  if (win.minimized) return null;

  const isMax = win.maximized || isCompactViewport;

  const handlePointerDownHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    onFocus(win.instanceId);
    if (isMax) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
  };

  const handlePointerMoveHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current || isMax) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    onMove(
      win.instanceId,
      Math.max(8, dragState.current.origX + dx),
      Math.max(8, dragState.current.origY + dy)
    );
  };

  const handlePointerUpHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      dragState.current = null;
    }
  };

  const style: React.CSSProperties = isMax
    ? {
        zIndex: win.zIndex,
        top: 8,
        left: 8,
        right: 8,
        bottom: 8,
      }
    : {
        zIndex: win.zIndex,
        top: win.y,
        left: win.x,
        width: win.width,
        height: win.height,
        maxWidth: 'calc(100% - 16px)',
        maxHeight: 'calc(100% - 16px)',
      };

  return (
    <section
      onPointerDown={() => onFocus(win.instanceId)}
      style={style}
      aria-label={win.title}
      className={`absolute flex flex-col rounded-md overflow-hidden border transition-shadow duration-150 ${
        isTop
          ? 'border-[var(--c7f-primary)] shadow-[0_14px_45px_rgba(0,0,0,0.85)]'
          : 'border-[var(--c7f-border)] shadow-[0_8px_28px_rgba(0,0,0,0.65)] opacity-95'
      } bg-[var(--c7f-surface)]/95 backdrop-blur-md`}
    >
      {/* Window Titlebar */}
      <div
        onPointerDown={handlePointerDownHeader}
        onPointerMove={handlePointerMoveHeader}
        onPointerUp={handlePointerUpHeader}
        className={`h-10 shrink-0 px-3 flex items-center justify-between gap-2 border-b select-none ${
          isMax ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } ${
          isTop
            ? 'bg-[var(--c7f-surface-elevated)] border-[var(--c7f-primary)]/40'
            : 'bg-[var(--c7f-surface)] border-[var(--c7f-border)]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-xs shrink-0"
            style={{
              backgroundColor: isTop ? 'var(--c7f-primary-bright)' : 'var(--c7f-danger)',
            }}
          />
          <span className="font-mono-tech text-xs font-semibold tracking-wide truncate text-[var(--c7f-text)]">
            {win.title}
          </span>
          <span className="hidden sm:inline font-mono-tech text-[11px] text-[var(--c7f-muted)] whitespace-nowrap">
            pid:{win.zIndex + 1024}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize(win.instanceId);
            }}
            aria-label="Minimize window"
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 text-[var(--c7f-muted)] hover:text-[var(--c7f-text)] transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          {!isCompactViewport && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize(win.instanceId);
              }}
              aria-label={win.maximized ? 'Restore window' : 'Maximize window'}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/10 text-[var(--c7f-muted)] hover:text-[var(--c7f-text)] transition-colors"
            >
              {win.maximized ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose(win.instanceId);
            }}
            aria-label="Close window"
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--c7f-danger)]/20 text-[var(--c7f-danger-bright)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">{children}</div>
    </section>
  );
}
