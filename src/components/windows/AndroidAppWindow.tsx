import {useState} from 'react';
import {FileCode2, FolderLock, Globe, PhoneCall, Send} from 'lucide-react';
import {SciFiOverlayEvent} from '../../types/launcher';
import {soundEngine} from '../../utils/sound';

interface AndroidAppProps {
  onTriggerOverlay: (ev: Omit<SciFiOverlayEvent, 'id'>) => void;
}

export function CommsWindow({onTriggerOverlay}: AndroidAppProps) {
  const [dial, setDial] = useState('*#7F09#');
  const [messages, setMessages] = useState([
    {from: 'Cyber7F-Lead', text: 'Perimeter relay synchronized on node 04.'},
    {from: 'Ghost-Unit', text: 'Encrypted handshake verified.'},
  ]);
  const [draft, setDraft] = useState('');

  const pressKey = (k: string) => {
    soundEngine.playClick();
    setDial((d) => (d + k).slice(0, 16));
  };

  const placeCall = () => {
    soundEngine.playAccessGranted('granted');
    onTriggerOverlay({
      headline: 'ENCRYPTED LINK ACTIVE',
      subline: `Voice channel routed via SRTP · Target ${dial || 'Cyber7F-HQ'}`,
      code: 'SIP-TLS-7F',
      tone: 'granted',
    });
  };

  const sendMsg = () => {
    if (!draft.trim()) return;
    soundEngine.playClick();
    setMessages((m) => [...m, {from: 'You (Root)', text: draft.trim()}]);
    setDraft('');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#040706] font-mono-tech text-xs p-3.5 gap-3 overflow-y-auto cyber-scroll">
      <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-black/60 flex items-center justify-between gap-2">
        <span className="text-base tracking-widest text-[var(--c7f-primary-bright)]">
          {dial || 'READY'}
        </span>
        <button
          type="button"
          onClick={() => setDial('')}
          className="text-[11px] text-[var(--c7f-danger-bright)] hover:underline"
        >
          Clear
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => pressKey(k)}
            className="h-9 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] hover:border-[var(--c7f-primary)] text-sm font-semibold text-[var(--c7f-text)]"
          >
            {k}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={placeCall}
        className="h-9 rounded border border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/20 text-[var(--c7f-primary-bright)] inline-flex items-center justify-center gap-2 hover:bg-[var(--c7f-primary)]/30"
      >
        <PhoneCall className="w-3.5 h-3.5" />
        <span>Initiate Encrypted Call</span>
      </button>

      <div className="border-t border-[var(--c7f-border)] pt-2.5 space-y-2">
        <div className="text-[11px] text-[var(--c7f-muted)]">TEAM CYBER7F DISPATCH</div>
        <div className="space-y-1.5 max-h-24 overflow-y-auto cyber-scroll">
          {messages.map((m, i) => (
            <div key={i} className="text-[11px]">
              <span className="text-[var(--c7f-danger-bright)]">{m.from}: </span>
              <span className="text-[var(--c7f-text)]">{m.text}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMsg()}
            placeholder="Dispatch message..."
            className="flex-1 h-8 px-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-text)] focus:outline-none"
          />
          <button
            type="button"
            onClick={sendMsg}
            aria-label="Send dispatch message"
            className="h-8 px-3 rounded border border-[var(--c7f-primary)] text-[var(--c7f-primary-bright)]"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

const VAULT_FILES = [
  {
    name: 'cyber7f_manifest.json',
    size: '4.2 KB',
    perm: '-rw-------',
    preview: '{\n  "team": "Cyber7F",\n  "clearance": "ROOT-LEVEL-7",\n  "cipher": "AES-256-GCM",\n  "nodes": 5\n}',
  },
  {
    name: 'breach_rules.sh',
    size: '12.8 KB',
    perm: '-rwxr-xr-x',
    preview: '#!/system/bin/sh\niptables -F\necho "[Cyber7F] Stealth routing active"\nwg-quick up c7f0',
  },
  {
    name: 'rsa_master.pub',
    size: '1.9 KB',
    perm: '-rw-r--r--',
    preview: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICyber7FRootTerminalKey root@cyber7f',
  },
];

export function RootVaultWindow() {
  const [selected, setSelected] = useState(VAULT_FILES[0]);

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-12 bg-[#040706] font-mono-tech text-xs overflow-hidden">
      <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-[var(--c7f-border)] p-2.5 space-y-1 overflow-y-auto cyber-scroll">
        <div className="px-2 py-1 text-[11px] text-[var(--c7f-muted)] flex items-center gap-1.5">
          <FolderLock className="w-3.5 h-3.5 text-[var(--c7f-primary)]" />
          <span>/data/cyber7f</span>
        </div>
        {VAULT_FILES.map((file) => (
          <button
            key={file.name}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelected(file);
            }}
            className={`w-full text-left px-2.5 py-2 rounded flex items-center gap-2 transition-colors ${
              selected.name === file.name
                ? 'bg-[var(--c7f-primary)]/15 text-[var(--c7f-primary-bright)]'
                : 'hover:bg-white/5 text-[var(--c7f-text)]'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 shrink-0" />
            <div className="min-w-0">
              <div className="truncate">{file.name}</div>
              <div className="text-[10px] text-[var(--c7f-muted)]">
                {file.perm} · {file.size}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="sm:col-span-7 p-3.5 overflow-y-auto cyber-scroll">
        <div className="text-[11px] text-[var(--c7f-muted)] mb-2">
          DECRYPTED PREVIEW · {selected.name}
        </div>
        <pre className="p-3 rounded border border-[var(--c7f-border)] bg-black/60 text-[var(--c7f-primary-bright)] whitespace-pre-wrap break-words">
          {selected.preview}
        </pre>
      </div>
    </div>
  );
}

const CIRCUITS = [
  ['Frankfurt DE (185.220.101.4)', 'Zurich CH (193.138.218.74)', 'Reykjavik IS (82.221.105.6)'],
  ['Amsterdam NL (145.249.104.2)', 'Vienna AT (178.165.41.19)', 'Helsinki FI (95.216.144.8)'],
  ['Singapore SG (103.253.145.11)', 'Tokyo JP (45.76.210.88)', 'Seoul KR (118.42.99.13)'],
];

export function StealthWebWindow({onTriggerOverlay}: AndroidAppProps) {
  const [circuitIdx, setCircuitIdx] = useState(0);
  const [url, setUrl] = useState('c7f://onion.vault.internal/status');

  const rotateCircuit = () => {
    soundEngine.playAccessGranted('breach');
    setCircuitIdx((idx) => (idx + 1) % CIRCUITS.length);
    onTriggerOverlay({
      headline: 'IDENTITY ROTATED',
      subline: 'New 3-hop encrypted Onion circuit established',
      code: 'TOR-CIRCUIT-NEW',
      tone: 'breach',
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col p-3.5 gap-3 bg-[#040706] font-mono-tech text-xs overflow-y-auto cyber-scroll">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-9 px-2.5 rounded border border-[var(--c7f-border)] bg-black/50 flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-[var(--c7f-primary)] shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-transparent text-[var(--c7f-primary-bright)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={rotateCircuit}
          className="h-9 px-3 rounded border border-[var(--c7f-danger)] bg-[var(--c7f-danger)]/15 text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/25 whitespace-nowrap"
        >
          New Circuit
        </button>
      </div>

      <div className="p-3 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] space-y-2">
        <div className="text-[11px] text-[var(--c7f-muted)]">
          ACTIVE 3-HOP ONION ROUTE
        </div>
        {CIRCUITS[circuitIdx].map((hop, i) => (
          <div
            key={hop}
            className="px-2.5 py-2 rounded bg-black/50 border border-[var(--c7f-border)]/60 flex items-center justify-between"
          >
            <span className="text-[var(--c7f-primary)]">HOP 0{i + 1}</span>
            <span className="text-[var(--c7f-text)] truncate ml-2">{hop}</span>
          </div>
        ))}
      </div>

      <div className="p-3 rounded border border-[var(--c7f-border)] bg-black/60 text-[11px] text-[var(--c7f-primary)]">
        DNS Leak Protection: ACTIVE · WebRTC: BLOCKED · Exit Node Encrypted
      </div>
    </div>
  );
}
