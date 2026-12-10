import React, {useEffect, useState} from 'react';
import {
  Activity,
  Binary,
  Command,
  Cpu,
  FolderLock,
  Globe,
  KeyRound,
  Palette,
  PhoneCall,
  Radar,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import {LAUNCHER_APPS} from '../data/apps';
import {
  AppId,
  CustomCommand,
  LauncherAppDef,
  SciFiOverlayEvent,
  ThemeId,
} from '../types/launcher';
import {soundEngine} from '../utils/sound';

interface HomescreenProps {
  customCommands: CustomCommand[];
  onLaunchApp: (appId: AppId, arg?: string) => void;
  onExecuteDirectCommand: (rawCmd: string) => string[];
  onTriggerOverlay: (ev: Omit<SciFiOverlayEvent, 'id'>) => void;
  onChangeTheme: (id: ThemeId) => void;
}

const APP_ICONS: Record<AppId, React.ComponentType<{className?: string}>> = {
  terminal: Terminal,
  netscanner: Radar,
  sysmonitor: Activity,
  cryptolab: KeyRound,
  matrixcore: Binary,
  radartrace: Shield,
  keycracker: Cpu,
  commandforge: Command,
  themeengine: Palette,
  comms: PhoneCall,
  vault: FolderLock,
  stealthweb: Globe,
};

export function Homescreen({
  customCommands,
  onLaunchApp,
  onExecuteDirectCommand,
  onTriggerOverlay,
}: HomescreenProps) {
  const [filter, setFilter] = useState<
    'all' | LauncherAppDef['category']
  >('all');
  const [cmdInput, setCmdInput] = useState('');
  const [quickLogs, setQuickLogs] = useState<string[]>([
    '[Cyber7F] Android Root Launcher initialized · All modules nominal.',
  ]);
  const [liveCpu, setLiveCpu] = useState(38);

  useEffect(() => {
    const t = window.setInterval(() => {
      setLiveCpu((c) =>
        Math.max(14, Math.min(89, Math.round(c + (Math.random() - 0.5) * 14)))
      );
    }, 1800);
    return () => window.clearInterval(t);
  }, []);

  const filteredApps =
    filter === 'all'
      ? LAUNCHER_APPS
      : LAUNCHER_APPS.filter((a) => a.category === filter);

  const handleDirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    soundEngine.playClick();
    const lines = onExecuteDirectCommand(trimmed);
    setQuickLogs((prev) => [...prev.slice(-6), `> ${trimmed}`, ...lines]);
    setCmdInput('');
  };

  return (
    <div className="h-full w-full overflow-y-auto cyber-scroll p-3.5 sm:p-6 flex flex-col gap-5">
      {/* Top Cyber7F Terminal Hero Strip */}
      <section className="p-4 sm:p-5 rounded-md border border-[var(--c7f-border)] bg-[var(--c7f-surface)]/85 backdrop-blur-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs text-[var(--c7f-danger-bright)] tracking-wider">
            TEAM CYBER7F · ANDROID ROOT SHELL
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[var(--c7f-primary-bright)]">
            Cyber7F Tactical Launcher
          </h1>
          <div className="font-mono-tech text-xs text-[var(--c7f-muted)] flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>TUN0: 10.77.0.7</span>
            <span aria-hidden="true">·</span>
            <span>CPU: {liveCpu}%</span>
            <span aria-hidden="true">·</span>
            <span>KERNEL: 6.6.18-C7F</span>
          </div>
        </div>

        {/* Instant Sci-Fi Movie Animation Triggers */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onTriggerOverlay({
                headline: 'ACCESS GRANTED',
                subline: 'Team Cyber7F Root Authorization Verified',
                code: 'AUTH-0x7F',
                tone: 'granted',
              })
            }
            className="h-9 px-3.5 rounded border border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/15 text-xs font-mono-tech text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/25 transition-colors whitespace-nowrap"
          >
            Access Granted FX
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerOverlay({
                headline: 'BREACH INITIALIZED',
                subline: 'Cyber7F Offensive Recon Sequence Active',
                code: 'BREACH-09',
                tone: 'breach',
              })
            }
            className="h-9 px-3.5 rounded border border-[var(--c7f-danger)] bg-[var(--c7f-danger)]/15 text-xs font-mono-tech text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/25 transition-colors whitespace-nowrap"
          >
            Breach FX
          </button>
        </div>
      </section>

      {/* Direct Homescreen Command Execution Bar */}
      <section className="rounded-md border border-[var(--c7f-border)] bg-black/75 overflow-hidden">
        <form
          onSubmit={handleDirectSubmit}
          className="px-3.5 py-2.5 flex items-center gap-2 border-b border-[var(--c7f-border)]/60"
        >
          <span className="font-mono-tech text-xs sm:text-sm font-semibold text-[var(--c7f-danger-bright)] shrink-0">
            Cyber7F:~$
          </span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            placeholder="Execute directly from homescreen (help, scan, matrix, radar, grant, theme crimson...)"
            aria-label="Homescreen direct command input"
            className="flex-1 min-w-0 bg-transparent font-mono-tech text-xs sm:text-sm text-[var(--c7f-primary-bright)] placeholder:text-[var(--c7f-muted)]/75 focus:outline-none"
          />
          <button
            type="submit"
            className="h-8 px-3.5 rounded border border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/20 font-mono-tech text-xs text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/30 transition-colors whitespace-nowrap shrink-0"
          >
            Run
          </button>
        </form>

        {/* Compact Homescreen Terminal Output Feed */}
        <div className="px-3.5 py-2.5 max-h-28 overflow-y-auto cyber-scroll font-mono-tech text-[11px] sm:text-xs space-y-1">
          {quickLogs.map((line, i) => (
            <div
              key={i}
              className={
                line.startsWith('>')
                  ? 'text-[var(--c7f-danger-bright)]'
                  : line.includes('[ERR]')
                    ? 'text-[var(--c7f-danger)]'
                    : 'text-[var(--c7f-primary)]'
              }
            >
              {line}
            </div>
          ))}
        </div>
      </section>

      {/* Custom Command Quick Triggers */}
      {customCommands.length > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tech text-xs text-[var(--c7f-muted)] mr-1">
            MACROS:
          </span>
          {customCommands.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                const out = onExecuteDirectCommand(cmd.trigger);
                setQuickLogs((prev) => [
                  ...prev.slice(-5),
                  `> ${cmd.trigger}`,
                  ...out,
                ]);
              }}
              className="h-8 px-3 inline-flex items-center gap-1.5 rounded border border-[var(--c7f-border-danger)] bg-[var(--c7f-surface)] font-mono-tech text-xs text-[var(--c7f-danger-bright)] hover:border-[var(--c7f-danger)] hover:bg-[var(--c7f-danger)]/10 transition-colors whitespace-nowrap"
            >
              <Zap className="w-3 h-3" />
              <span>{cmd.trigger}</span>
            </button>
          ))}
        </section>
      )}

      {/* App Drawer Category Filter */}
      <section className="space-y-3 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm sm:text-base font-semibold tracking-wide text-[var(--c7f-text)]">
            Modules & Android Apps
          </h2>

          <div className="flex items-center gap-1 p-1 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] overflow-x-auto">
            {(
              [
                ['all', 'All'],
                ['core', 'Core'],
                ['recon', 'Security'],
                ['animation', 'Animations'],
                ['system', 'System'],
                ['android', 'Android'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(key);
                }}
                className={`px-2.5 py-1 rounded text-xs font-mono-tech transition-colors whitespace-nowrap ${
                  filter === key
                    ? 'bg-[var(--c7f-primary)]/20 text-[var(--c7f-primary-bright)]'
                    : 'text-[var(--c7f-muted)] hover:text-[var(--c7f-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* App Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {filteredApps.map((app) => {
            const Icon = APP_ICONS[app.id];
            const isDangerAccent =
              app.category === 'recon' || app.category === 'animation';
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onLaunchApp(app.id)}
                className="group p-3.5 rounded-md border border-[var(--c7f-border)] bg-[var(--c7f-surface)]/90 hover:border-[var(--c7f-primary)] hover:bg-[var(--c7f-surface-elevated)] text-left transition-all flex flex-col justify-between gap-3 min-h-[116px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center border ${
                      isDangerAccent
                        ? 'border-[var(--c7f-border-danger)] bg-[var(--c7f-danger)]/10 text-[var(--c7f-danger-bright)]'
                        : 'border-[var(--c7f-border)] bg-[var(--c7f-primary)]/10 text-[var(--c7f-primary-bright)]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tech text-[11px] text-[var(--c7f-muted)] group-hover:text-[var(--c7f-primary)]">
                    /{app.cmd}
                  </span>
                </div>

                <div>
                  <div className="font-display text-sm font-semibold text-[var(--c7f-text)] group-hover:text-[var(--c7f-primary-bright)] truncate">
                    {app.name}
                  </div>
                  <div className="text-[11px] text-[var(--c7f-muted)] line-clamp-2 mt-0.5 leading-snug">
                    {app.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
