import {useCallback, useEffect, useMemo, useState} from 'react';
import {DEFAULT_CUSTOM_COMMANDS, LAUNCHER_APPS} from './data/apps';
import {applyThemeToDocument, LAUNCHER_THEMES} from './data/themes';
import {
  AppId,
  CustomCommand,
  SciFiOverlayEvent,
  ThemeId,
  WindowInstance,
} from './types/launcher';
import {soundEngine} from './utils/sound';
import {StatusBar} from './components/StatusBar';
import {DockBar} from './components/DockBar';
import {Homescreen} from './components/Homescreen';
import {WindowFrame} from './components/WindowFrame';
import {SciFiOverlay} from './components/SciFiOverlay';
import {TerminalWindow} from './components/windows/TerminalWindow';
import {NetScannerWindow} from './components/windows/NetScannerWindow';
import {SysMonitorWindow} from './components/windows/SysMonitorWindow';
import {CryptoLabWindow} from './components/windows/CryptoLabWindow';
import {
  KeyCrackerWindow,
  MatrixCoreWindow,
  RadarTraceWindow,
} from './components/windows/HackAnimWindow';
import {CommandForgeWindow} from './components/windows/CommandForgeWindow';
import {ThemeEngineWindow} from './components/windows/ThemeEngineWindow';
import {
  CommsWindow,
  RootVaultWindow,
  StealthWebWindow,
} from './components/windows/AndroidAppWindow';

const STORAGE_KEYS = {
  theme: 'cyber7f_theme_v1',
  commands: 'cyber7f_custom_commands_v1',
  scanlines: 'cyber7f_scanlines_v1',
  animations: 'cyber7f_animations_v1',
  sound: 'cyber7f_sound_v1',
};

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) as ThemeId | null;
    return saved && LAUNCHER_THEMES[saved] ? saved : 'matrix';
  });

  const [customCommands, setCustomCommands] = useState<CustomCommand[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.commands);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to defaults
    }
    return DEFAULT_CUSTOM_COMMANDS;
  });

  const [scanlinesEnabled, setScanlinesEnabled] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.scanlines) !== 'false';
  });

  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.animations) !== 'false';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.sound) !== 'false';
  });

  const [phonePreview, setPhonePreview] = useState(false);
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [zCounter, setZCounter] = useState(10);
  const [overlay, setOverlay] = useState<SciFiOverlayEvent | null>(null);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    applyThemeToDocument(LAUNCHER_THEMES[themeId]);
    localStorage.setItem(STORAGE_KEYS.theme, themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.commands, JSON.stringify(customCommands));
  }, [customCommands]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.scanlines, String(scanlinesEnabled));
  }, [scanlinesEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.animations, String(animationsEnabled));
  }, [animationsEnabled]);

  useEffect(() => {
    soundEngine.enabled = soundEnabled;
    localStorage.setItem(STORAGE_KEYS.sound, String(soundEnabled));
  }, [soundEnabled]);

  const isCompactViewport = phonePreview || viewportWidth < 720;

  const triggerOverlay = useCallback(
    (ev: Omit<SciFiOverlayEvent, 'id'>, force = false) => {
      if (!animationsEnabled && !force) return;
      soundEngine.playAccessGranted(ev.tone);
      setOverlay({
        ...ev,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      });
    },
    [animationsEnabled]
  );

  const launchApp = useCallback(
    (appId: AppId, initialArg?: string) => {
      const def = LAUNCHER_APPS.find((a) => a.id === appId);
      if (!def) return;

      triggerOverlay({
        headline: def.accessPhrase,
        subline: `Mounting ${def.name} (${def.cmd}) · Team Cyber7F`,
        code: `${def.cmd.toUpperCase()}-PID`,
        tone: def.accessTone,
      });

      setZCounter((prevZ) => {
        const nextZ = prevZ + 1;
        setWindows((prevWins) => {
          const offset = (prevWins.length % 6) * 28;
          const newWin: WindowInstance = {
            instanceId: `${appId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            appId,
            title: def.name,
            x: 32 + offset,
            y: 24 + offset,
            width: def.defaultWidth,
            height: def.defaultHeight,
            zIndex: nextZ,
            minimized: false,
            maximized: false,
            initialArg,
          };
          return [...prevWins, newWin];
        });
        return nextZ;
      });
    },
    [triggerOverlay]
  );

  const focusWindow = useCallback((instanceId: string) => {
    setZCounter((prevZ) => {
      const nextZ = prevZ + 1;
      setWindows((prevWins) => {
        const target = prevWins.find((w) => w.instanceId === instanceId);
        if (!target) return prevWins;
        if (target.zIndex === prevZ && !target.minimized) return prevWins;
        soundEngine.playFocus();
        return prevWins.map((w) =>
          w.instanceId === instanceId
            ? {...w, zIndex: nextZ, minimized: false}
            : w
        );
      });
      return nextZ;
    });
  }, []);

  const closeWindow = useCallback((instanceId: string) => {
    soundEngine.playClick();
    setWindows((prev) => prev.filter((w) => w.instanceId !== instanceId));
  }, []);

  const minimizeWindow = useCallback((instanceId: string) => {
    soundEngine.playClick();
    setWindows((prev) =>
      prev.map((w) =>
        w.instanceId === instanceId ? {...w, minimized: true} : w
      )
    );
  }, []);

  const toggleMaximizeWindow = useCallback((instanceId: string) => {
    soundEngine.playClick();
    setWindows((prev) =>
      prev.map((w) =>
        w.instanceId === instanceId ? {...w, maximized: !w.maximized} : w
      )
    );
  }, []);

  const moveWindow = useCallback((instanceId: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.instanceId === instanceId ? {...w, x, y} : w))
    );
  }, []);

  const showHomescreen = useCallback(() => {
    soundEngine.playClick();
    setWindows((prev) => prev.map((w) => ({...w, minimized: true})));
  }, []);

  const topWindowId = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized);
    if (visible.length === 0) return null;
    return visible.reduce((a, b) => (b.zIndex > a.zIndex ? b : a)).instanceId;
  }, [windows]);

  const executeDirectCommand = useCallback(
    (raw: string): string[] => {
      const parts = raw.trim().split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);

      const customHit = customCommands.find(
        (c) => c.trigger.toLowerCase() === cmd
      );
      if (customHit) {
        if (customHit.overlayTitle) {
          triggerOverlay(
            {
              headline: customHit.overlayTitle,
              subline: `Macro: ${customHit.trigger}`,
              code: 'MACRO-7F',
              tone: customHit.overlayTone || 'granted',
            },
            true
          );
        }
        if (customHit.launchApp) {
          launchApp(customHit.launchApp, args.join(' ') || undefined);
        }
        return customHit.output.split('\n');
      }

      if (cmd === 'grant') {
        triggerOverlay(
          {
            headline: 'ACCESS GRANTED',
            subline: 'Team Cyber7F Root Privilege Verified',
            code: 'AUTH-ROOT-0x7F',
            tone: 'granted',
          },
          true
        );
        return ['[OK] ACCESS GRANTED overlay executed.'];
      }
      if (cmd === 'breach' || cmd === 'hack') {
        triggerOverlay(
          {
            headline: 'BREACH INITIALIZED',
            subline: args[0] ? `Target locked: ${args[0]}` : 'Cyber7F Offensive Ops',
            code: 'BREACH-0x7F',
            tone: 'breach',
          },
          true
        );
        return ['[OK] BREACH INITIALIZED sequence launched.'];
      }
      if (cmd === 'override') {
        triggerOverlay(
          {
            headline: 'FIREWALL OVERRIDE',
            subline: 'Packet filter bypassed on wlan0',
            code: 'FW-BYPASS',
            tone: 'override',
          },
          true
        );
        return ['[OK] FIREWALL OVERRIDE triggered.'];
      }
      if (cmd === 'theme') {
        const target = (args[0] || '').toLowerCase() as ThemeId;
        if (LAUNCHER_THEMES[target]) {
          setThemeId(target);
          return [`[OK] Active theme switched to ${LAUNCHER_THEMES[target].name}.`];
        }
        return ['[ERR] Usage: theme <matrix|crimson|ghost|amber>'];
      }
      if (cmd === 'open') {
        const q = (args[0] || '').toLowerCase();
        const found = LAUNCHER_APPS.find(
          (a) => a.id === q || a.cmd === q || a.name.toLowerCase().includes(q)
        );
        if (found) {
          launchApp(found.id, args.slice(1).join(' ') || undefined);
          return [`[OK] Launching ${found.name}...`];
        }
        return [`[ERR] Unknown module "${q}".`];
      }

      const directApp = LAUNCHER_APPS.find((a) => a.cmd === cmd || a.id === cmd);
      if (directApp) {
        launchApp(directApp.id, args.join(' ') || undefined);
        return [`[OK] Opened ${directApp.name}.`];
      }

      if (cmd === 'help') {
        return [
          'Quick commands: open <app>, scan, matrix, radar, cracker, sysmon, forge, themes, grant, breach, theme <matrix|crimson|ghost|amber>',
          'Or open Root Terminal for full interactive shell.',
        ];
      }

      // Otherwise open terminal and run the command inside it
      launchApp('terminal', raw);
      return [`[SHELL] Forwarded "${raw}" to Root Terminal window.`];
    },
    [customCommands, launchApp, triggerOverlay]
  );

  const renderWindowContent = (win: WindowInstance) => {
    switch (win.appId) {
      case 'terminal':
        return (
          <TerminalWindow
            initialCommand={win.initialArg}
            customCommands={customCommands}
            onLaunchApp={launchApp}
            onChangeTheme={setThemeId}
            onTriggerOverlay={(ev) => triggerOverlay(ev, true)}
          />
        );
      case 'netscanner':
        return (
          <NetScannerWindow
            initialTarget={win.initialArg}
            onTriggerOverlay={(ev) => triggerOverlay(ev, true)}
          />
        );
      case 'sysmonitor':
        return <SysMonitorWindow />;
      case 'cryptolab':
        return <CryptoLabWindow />;
      case 'matrixcore':
        return <MatrixCoreWindow />;
      case 'radartrace':
        return <RadarTraceWindow />;
      case 'keycracker':
        return (
          <KeyCrackerWindow onTriggerOverlay={(ev) => triggerOverlay(ev, true)} />
        );
      case 'commandforge':
        return (
          <CommandForgeWindow
            commands={customCommands}
            onAddCommand={(c) => setCustomCommands((prev) => [c, ...prev])}
            onDeleteCommand={(id) =>
              setCustomCommands((prev) => prev.filter((x) => x.id !== id))
            }
            onRunCommand={(trigger) => executeDirectCommand(trigger)}
          />
        );
      case 'themeengine':
        return (
          <ThemeEngineWindow
            activeThemeId={themeId}
            scanlinesEnabled={scanlinesEnabled}
            animationsEnabled={animationsEnabled}
            soundEnabled={soundEnabled}
            onSelectTheme={setThemeId}
            onToggleScanlines={() => setScanlinesEnabled((s) => !s)}
            onToggleAnimations={() => setAnimationsEnabled((a) => !a)}
            onToggleSound={() => setSoundEnabled((s) => !s)}
          />
        );
      case 'comms':
        return (
          <CommsWindow onTriggerOverlay={(ev) => triggerOverlay(ev, true)} />
        );
      case 'vault':
        return <RootVaultWindow />;
      case 'stealthweb':
        return (
          <StealthWebWindow
            onTriggerOverlay={(ev) => triggerOverlay(ev, true)}
          />
        );
    }
  };

  const launcherShell = (
    <div className="relative flex flex-col w-full h-full bg-[var(--c7f-bg)] cyber-grid-bg text-[var(--c7f-text)] overflow-hidden">
      <StatusBar
        openCount={windows.length}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        phonePreview={phonePreview}
        onTogglePhonePreview={() => setPhonePreview((p) => !p)}
        onOpenThemeEngine={() => launchApp('themeengine')}
        themeName={LAUNCHER_THEMES[themeId].name}
      />

      {/* Main Workspace Canvas (Homescreen + Stacked Floating Windows) */}
      <main className="relative flex-1 min-h-0 overflow-hidden">
        <Homescreen
          customCommands={customCommands}
          onLaunchApp={launchApp}
          onExecuteDirectCommand={executeDirectCommand}
          onTriggerOverlay={(ev) => triggerOverlay(ev, true)}
          onChangeTheme={setThemeId}
        />

        {windows.map((win) => (
          <WindowFrame
            key={win.instanceId}
            win={win}
            isTop={win.instanceId === topWindowId}
            isCompactViewport={isCompactViewport}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximizeWindow}
            onMove={moveWindow}
          >
            {renderWindowContent(win)}
          </WindowFrame>
        ))}
      </main>

      <DockBar
        windows={windows}
        topWindowId={topWindowId}
        onShowHomescreen={showHomescreen}
        onFocusWindow={focusWindow}
        onCloseWindow={closeWindow}
        onQuickTerminal={() => launchApp('terminal')}
      />

      {scanlinesEnabled && <div className="absolute inset-0 scanlines z-50" />}
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden bg-black flex items-center justify-center">
      {phonePreview && viewportWidth >= 1024 ? (
        <div className="w-[410px] h-[840px] max-h-[94vh] rounded-[34px] border-4 border-[var(--c7f-primary)]/40 shadow-[0_0_60px_rgba(0,0,0,0.95)] overflow-hidden relative">
          {launcherShell}
        </div>
      ) : (
        launcherShell
      )}

      <SciFiOverlay event={overlay} onDismiss={() => setOverlay(null)} />
    </div>
  );
}
