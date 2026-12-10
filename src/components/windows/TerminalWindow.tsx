import React, {useEffect, useRef, useState} from 'react';
import {
  AppId,
  CustomCommand,
  SciFiOverlayEvent,
  TerminalEntry,
  ThemeId,
} from '../../types/launcher';
import {LAUNCHER_APPS} from '../../data/apps';
import {soundEngine} from '../../utils/sound';

interface TerminalWindowProps {
  initialCommand?: string;
  customCommands: CustomCommand[];
  onLaunchApp: (appId: AppId, arg?: string) => void;
  onChangeTheme: (themeId: ThemeId) => void;
  onTriggerOverlay: (ev: Omit<SciFiOverlayEvent, 'id'>) => void;
}

const makeEntry = (
  type: TerminalEntry['type'],
  text: string
): TerminalEntry => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type,
  text,
  timestamp: new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }),
});

export function TerminalWindow({
  initialCommand,
  customCommands,
  onLaunchApp,
  onChangeTheme,
  onTriggerOverlay,
}: TerminalWindowProps) {
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    makeEntry(
      'system',
      'Cyber7F Tactical Android Shell [Kernel 6.6.18-c7f-root]'
    ),
    makeEntry(
      'output',
      'Type "help" for built-in utilities, "open <tool>" to launch popup windows, or run custom macros.'
    ),
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const ranInitial = useRef(false);

  const append = (type: TerminalEntry['type'], text: string) => {
    setEntries((prev) => [...prev.slice(-140), makeEntry(type, text)]);
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    soundEngine.playClick();
    append('input', `root@cyber7f:~# ${trimmed}`);
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistIdx(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Check custom user commands first
    const matchedCustom = customCommands.find(
      (c) => c.trigger.toLowerCase() === cmd
    );
    if (matchedCustom) {
      append('success', matchedCustom.output);
      if (matchedCustom.overlayTitle) {
        onTriggerOverlay({
          headline: matchedCustom.overlayTitle,
          subline: `Custom macro executed: ${matchedCustom.trigger}`,
          code: 'MACRO-EXEC-7F',
          tone: matchedCustom.overlayTone || 'granted',
        });
      }
      if (matchedCustom.launchApp) {
        onLaunchApp(matchedCustom.launchApp, args.join(' ') || undefined);
      }
      return;
    }

    switch (cmd) {
      case 'help': {
        const customList =
          customCommands.length > 0
            ? customCommands
                .map((c) => `  ${c.trigger.padEnd(14)} ${c.description}`)
                .join('\n')
            : '  (none configured — open "forge" to add custom commands)';
        append(
          'output',
          [
            'CORE COMMANDS:',
            '  help            Show available commands',
            '  whoami          Display active Cyber7F operator identity',
            '  neofetch        Print Android kernel & device specs',
            '  ls              List /data/cyber7f directory contents',
            '  scan [ip]       Launch Net Scanner or probe subnet',
            '  ping <host>     Send ICMP echo probe to target',
            '  trace <host>    Run multi-hop route trace',
            '  open <app>      Open popup window (netscan, sysmon, cryptolab, matrix, radar, cracker, forge, themes, comms, vault, onion)',
            '  theme <id>      Switch theme (matrix | crimson | ghost | amber)',
            '  grant / breach  Trigger sci-fi movie authorization overlay',
            '  clear           Clear terminal buffer',
            '',
            'CUSTOM COMMANDS (Command Forge):',
            customList,
          ].join('\n')
        );
        break;
      }
      case 'whoami':
        append(
          'success',
          'uid=0(root) gid=0(cyber7f) groups=0(root),1004(net_admin),3003(inet) · TEAM CYBER7F'
        );
        break;
      case 'neofetch':
      case 'sys':
        append(
          'success',
          [
            '   ██████╗██╗   ██╗██████╗ ███████╗██████╗ ███████╗███████╗',
            '  ██╔════╝╚██╗ ██╔╝██╔══██╗██╔════╝██╔══██╗╚════██║██╔════╝',
            '  ██║      ╚████╔╝ ██████╔╝█████╗  ██████╔╝    ██╔╝█████╗  ',
            '  ██║       ╚██╔╝  ██╔══██╗██╔══╝  ██╔══██╗   ██╔╝ ██╔══╝  ',
            '  ╚██████╗   ██║   ██████╔╝███████╗██║  ██║   ██║  ██║     ',
            '   ╚═════╝   ╚═╝   ╚═════╝ ╚══════╝╚═╝  ╚═╝   ╚═╝  ╚═╝     ',
            '  OS:      Cyber7F Android Rooted 15 (arm64-v8a)',
            '  Kernel:  6.6.18-c7f-hardened #1 SMP PREEMPT',
            '  Shell:   c7f-sh 4.2 (multi-window)',
            '  Memory:  6.4 GiB / 12.0 GiB LPDDR5X',
            '  Tunnel:  WireGuard + Onion Relay [ACTIVE]',
          ].join('\n')
        );
        break;
      case 'ls':
        append(
          'output',
          'drwxr-xr-x  payloads/\n-rw-------  cyber7f_rsa.key\n-rw-r--r--  netmap_192.168.7.db\n-rwxr-xr-x  breach_suite.sh\n-rw-------  vault_manifest.enc'
        );
        break;
      case 'pwd':
        append('output', '/data/data/com.cyber7f.launcher/files/root');
        break;
      case 'clear':
        setEntries([]);
        break;
      case 'history':
        append(
          'output',
          history.length
            ? history
                .slice()
                .reverse()
                .map((h, i) => `${String(i + 1).padStart(3)}  ${h}`)
                .join('\n')
            : '(history empty)'
        );
        break;
      case 'ping': {
        const target = args[0] || '192.168.7.1';
        append('output', `PING ${target} (56 bytes of data):`);
        [1, 2, 3].forEach((seq, idx) => {
          window.setTimeout(() => {
            const ms = (4.2 + Math.random() * 14).toFixed(1);
            append(
              'success',
              `64 bytes from ${target}: icmp_seq=${seq} ttl=64 time=${ms} ms`
            );
          }, (idx + 1) * 260);
        });
        break;
      }
      case 'trace': {
        const target = args[0] || '10.77.0.1';
        append('warning', `traceroute to ${target}, 30 hops max, 60 byte packets`);
        const hops = [
          '1  192.168.7.1 (gateway.c7f)  1.8 ms',
          '2  10.42.0.1 (relay-node-02)  9.4 ms',
          `3  ${target} (target-core)  18.7 ms`,
        ];
        hops.forEach((line, idx) => {
          window.setTimeout(() => append('output', line), (idx + 1) * 300);
        });
        break;
      }
      case 'scan': {
        const target = args[0] || '192.168.7.0/24';
        append('warning', `Launching Net Scanner targeting ${target}...`);
        onLaunchApp('netscanner', target);
        break;
      }
      case 'grant':
        onTriggerOverlay({
          headline: 'ACCESS GRANTED',
          subline: 'Team Cyber7F Root Privilege Escalation Confirmed',
          code: 'AUTH-ROOT-0x7F',
          tone: 'granted',
        });
        append('success', '[OK] Root clearance verified: ACCESS GRANTED');
        break;
      case 'breach':
      case 'hack':
        onTriggerOverlay({
          headline: 'BREACH INITIALIZED',
          subline: args[0]
            ? `Targeting node ${args[0]} via encrypted tunnel`
            : 'Deploying Cyber7F multi-vector recon payload',
          code: 'OP-BREACH-7F',
          tone: 'breach',
        });
        append('error', '[ALERT] Offensive breach animation sequence triggered');
        break;
      case 'override':
        onTriggerOverlay({
          headline: 'FIREWALL OVERRIDE',
          subline: 'Kernel packet inspection bypassed on wlan0',
          code: 'FW-BYPASS-99',
          tone: 'override',
        });
        append('warning', '[OVERRIDE] Packet filter rules bypassed');
        break;
      case 'theme': {
        const t = (args[0] || '').toLowerCase() as ThemeId;
        if (t === 'matrix' || t === 'crimson' || t === 'ghost' || t === 'amber') {
          onChangeTheme(t);
          append('success', `Theme switched to "${t}"`);
        } else {
          append(
            'error',
            'Usage: theme <matrix | crimson | ghost | amber>'
          );
        }
        break;
      }
      case 'open': {
        const query = (args[0] || '').toLowerCase();
        const found = LAUNCHER_APPS.find(
          (a) =>
            a.id === query ||
            a.cmd === query ||
            a.name.toLowerCase().includes(query)
        );
        if (found) {
          onLaunchApp(found.id, args.slice(1).join(' ') || undefined);
          append('success', `Launching ${found.name} window...`);
        } else {
          append(
            'error',
            `Unknown app "${query}". Available: ${LAUNCHER_APPS.map((a) => a.cmd).join(', ')}`
          );
        }
        break;
      }
      default: {
        // Also allow launching an app directly by its short command!
        const directApp = LAUNCHER_APPS.find((a) => a.cmd === cmd);
        if (directApp) {
          onLaunchApp(directApp.id, args.join(' ') || undefined);
          append('success', `Opened ${directApp.name}`);
        } else {
          soundEngine.playError();
          append(
            'error',
            `c7f-sh: command not found: "${cmd}". Type "help" or create it in Command Forge.`
          );
        }
      }
    }
  };

  useEffect(() => {
    if (initialCommand && !ranInitial.current) {
      ranInitial.current = true;
      executeCommand(initialCommand);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCommand]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [entries]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const lower = input.trim().toLowerCase();
      if (!lower) return;
      const allCommands = [
        'help',
        'whoami',
        'neofetch',
        'scan',
        'ping',
        'trace',
        'open',
        'theme',
        'grant',
        'breach',
        'override',
        'clear',
        ...LAUNCHER_APPS.map((a) => a.cmd),
        ...customCommands.map((c) => c.trigger),
      ];
      const hit = allCommands.find((c) => c.startsWith(lower));
      if (hit) setInput(hit);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex-1 min-h-0 flex flex-col bg-[#030605] font-mono-tech text-xs sm:text-[13px] leading-relaxed"
    >
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-1.5 cyber-scroll">
        {entries.map((entry) => {
          const colorClass =
            entry.type === 'input'
              ? 'text-[var(--c7f-primary-bright)] font-semibold'
              : entry.type === 'success'
                ? 'text-[var(--c7f-primary)]'
                : entry.type === 'error'
                  ? 'text-[var(--c7f-danger-bright)]'
                  : entry.type === 'warning'
                    ? 'text-[var(--c7f-warning)]'
                    : entry.type === 'system'
                      ? 'text-[var(--c7f-accent)]'
                      : 'text-[var(--c7f-text)]/90';

          return (
            <div key={entry.id} className={`whitespace-pre-wrap break-words ${colorClass}`}>
              <span className="text-[var(--c7f-muted)] mr-2 select-none text-[11px]">
                [{entry.timestamp}]
              </span>
              {entry.text}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Prompt Input Bar */}
      <div className="shrink-0 px-3.5 py-2.5 border-t border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex items-center gap-2">
        <span className="text-[var(--c7f-danger-bright)] font-semibold shrink-0">
          root@Cyber7F
        </span>
        <span className="text-[var(--c7f-primary)] shrink-0">:~#</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type command (help, scan, grant, open radar...)"
          aria-label="Terminal command input"
          autoFocus
          className="flex-1 min-w-0 bg-transparent text-[var(--c7f-primary-bright)] placeholder:text-[var(--c7f-muted)]/70 focus:outline-none"
        />
      </div>
    </div>
  );
}
