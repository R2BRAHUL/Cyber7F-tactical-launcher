import {useEffect, useState} from 'react';
import {Radar, ShieldAlert, Wifi} from 'lucide-react';
import {SciFiOverlayEvent} from '../../types/launcher';
import {soundEngine} from '../../utils/sound';

interface NetNode {
  ip: string;
  hostname: string;
  os: string;
  mac: string;
  latencyMs: number;
  risk: 'LOW' | 'ELEVATED' | 'CRITICAL';
  ports: {port: number; service: string; state: string}[];
}

const DISCOVERED_POOL: NetNode[] = [
  {
    ip: '192.168.7.1',
    hostname: 'gw-core.cyber7f.lan',
    os: 'OpenWrt 23.05 Linux',
    mac: 'A4:2B:8C:11:09:F0',
    latencyMs: 1.4,
    risk: 'LOW',
    ports: [
      {port: 22, service: 'ssh (Dropbear)', state: 'open'},
      {port: 53, service: 'dnsmasq', state: 'open'},
      {port: 443, service: 'https-admin', state: 'open'},
    ],
  },
  {
    ip: '192.168.7.14',
    hostname: 'android-bridge-04',
    os: 'Android 15 (arm64)',
    mac: '7C:9E:BD:44:21:8A',
    latencyMs: 6.8,
    risk: 'ELEVATED',
    ports: [
      {port: 5555, service: 'adb-tcp', state: 'open'},
      {port: 8080, service: 'http-proxy', state: 'filtered'},
    ],
  },
  {
    ip: '192.168.7.42',
    hostname: 'vault-srv.internal',
    os: 'Debian 12 Hardened',
    mac: '00:1A:79:E3:55:19',
    latencyMs: 4.1,
    risk: 'CRITICAL',
    ports: [
      {port: 22, service: 'OpenSSH 9.6', state: 'open'},
      {port: 445, service: 'smb-enc', state: 'open'},
      {port: 5432, service: 'postgresql', state: 'open'},
      {port: 9050, service: 'tor-socks', state: 'open'},
    ],
  },
  {
    ip: '192.168.7.88',
    hostname: 'ap-beacon-east',
    os: 'Embedded RTOS',
    mac: 'D8:50:E6:71:9C:03',
    latencyMs: 11.2,
    risk: 'LOW',
    ports: [{port: 80, service: 'lighttpd', state: 'open'}],
  },
  {
    ip: '192.168.7.107',
    hostname: 'unknown-rogue-tx',
    os: 'Kali NetHunter Mobile',
    mac: 'DE:AD:7F:00:41:C2',
    latencyMs: 14.9,
    risk: 'CRITICAL',
    ports: [
      {port: 2222, service: 'ssh-alt', state: 'open'},
      {port: 4444, service: 'c2-listener', state: 'open'},
      {port: 8443, service: 'tls-tunnel', state: 'open'},
    ],
  },
];

interface NetScannerWindowProps {
  initialTarget?: string;
  onTriggerOverlay: (ev: Omit<SciFiOverlayEvent, 'id'>) => void;
}

export function NetScannerWindow({
  initialTarget,
  onTriggerOverlay,
}: NetScannerWindowProps) {
  const [target, setTarget] = useState(initialTarget || '192.168.7.0/24');
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(100);
  const [nodes, setNodes] = useState<NetNode[]>(DISCOVERED_POOL);
  const [selectedIp, setSelectedIp] = useState<string>(DISCOVERED_POOL[2].ip);
  const [probeLog, setProbeLog] = useState<string>(
    'Ready. Select a host to inspect open ports or run a deep probe.'
  );

  const runScan = () => {
    soundEngine.playClick();
    setScanning(true);
    setProgress(0);
    setNodes([]);
    setProbeLog(`SYN sweep initiated across ${target}...`);
  };

  useEffect(() => {
    if (!scanning) return;
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      const pct = Math.min(100, step * 10);
      setProgress(pct);
      const count = Math.ceil((pct / 100) * DISCOVERED_POOL.length);
      setNodes(DISCOVERED_POOL.slice(0, count));

      if (pct >= 100) {
        window.clearInterval(timer);
        setScanning(false);
        setSelectedIp(DISCOVERED_POOL[0].ip);
        setProbeLog(
          `Sweep complete: ${DISCOVERED_POOL.length} live hosts discovered on ${target}.`
        );
        soundEngine.playAccessGranted('granted');
      }
    }, 180);

    return () => window.clearInterval(timer);
  }, [scanning, target]);

  const activeNode = nodes.find((n) => n.ip === selectedIp) || nodes[0];

  const handleDeepProbe = (node: NetNode) => {
    soundEngine.playAccessGranted('breach');
    setProbeLog(
      `[PROBE] ${node.ip} (${node.hostname}) · ${node.ports.length} active ports fingerprinted · Latency ${node.latencyMs}ms`
    );
    onTriggerOverlay({
      headline: 'TARGET LOCKED',
      subline: `Fingerprinted ${node.ip} · ${node.os}`,
      code: 'NET-PROBE-7F',
      tone: 'breach',
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#040706] font-mono-tech text-xs">
      {/* Scanner Controls */}
      <div className="shrink-0 p-3 border-b border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] px-2.5 h-9 rounded border border-[var(--c7f-border)] bg-black/50">
          <Wifi className="w-3.5 h-3.5 text-[var(--c7f-primary)] shrink-0" />
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            aria-label="Target IP or CIDR range"
            className="w-full bg-transparent text-[var(--c7f-primary-bright)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={runScan}
          disabled={scanning}
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded bg-[var(--c7f-primary)]/20 border border-[var(--c7f-primary)] text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/30 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          <Radar className="w-3.5 h-3.5" />
          <span>{scanning ? `Scanning ${progress}%` : 'Start Scan'}</span>
        </button>
      </div>

      {/* Progress Line */}
      <div className="h-1 w-full bg-black/60 shrink-0">
        <div
          className="h-full bg-[var(--c7f-primary-bright)] transition-all duration-150"
          style={{width: `${progress}%`}}
        />
      </div>

      {/* Host List & Detail Split */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left: Discovered Hosts */}
        <div className="md:col-span-7 border-b md:border-b-0 md:border-r border-[var(--c7f-border)] overflow-y-auto cyber-scroll">
          <div className="px-3 py-2 text-[11px] text-[var(--c7f-muted)] border-b border-[var(--c7f-border)] flex justify-between">
            <span>HOST / IP</span>
            <span>RISK · LATENCY</span>
          </div>
          {nodes.length === 0 ? (
            <div className="p-4 text-[var(--c7f-muted)]">Probing subnet...</div>
          ) : (
            nodes.map((node) => {
              const selected = activeNode?.ip === node.ip;
              const riskColor =
                node.risk === 'CRITICAL'
                  ? 'text-[var(--c7f-danger-bright)]'
                  : node.risk === 'ELEVATED'
                    ? 'text-[var(--c7f-warning)]'
                    : 'text-[var(--c7f-primary)]';
              return (
                <button
                  key={node.ip}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedIp(node.ip);
                  }}
                  className={`w-full text-left px-3 py-2.5 border-b border-[var(--c7f-border)]/50 flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-[var(--c7f-primary)]/12 text-[var(--c7f-primary-bright)]'
                      : 'hover:bg-white/5 text-[var(--c7f-text)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{node.ip}</div>
                    <div className="text-[11px] text-[var(--c7f-muted)] truncate">
                      {node.hostname}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-[11px] font-semibold ${riskColor}`}>
                      {node.risk}
                    </div>
                    <div className="text-[11px] text-[var(--c7f-muted)]">
                      {node.latencyMs} ms
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Port Inspector */}
        <div className="md:col-span-5 p-3 overflow-y-auto cyber-scroll flex flex-col justify-between gap-3">
          {activeNode ? (
            <>
              <div className="space-y-3">
                <div>
                  <div className="text-[11px] text-[var(--c7f-muted)]">SELECTED NODE</div>
                  <div className="text-sm font-semibold text-[var(--c7f-primary-bright)] mt-0.5">
                    {activeNode.ip}
                  </div>
                  <div className="text-[11px] text-[var(--c7f-text)] mt-1">
                    OS: {activeNode.os}
                  </div>
                  <div className="text-[11px] text-[var(--c7f-muted)]">
                    MAC: {activeNode.mac}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-[var(--c7f-muted)] mb-1.5">
                    OPEN PORTS ({activeNode.ports.length})
                  </div>
                  <div className="space-y-1">
                    {activeNode.ports.map((p) => (
                      <div
                        key={p.port}
                        className="px-2.5 py-1.5 rounded bg-black/45 border border-[var(--c7f-border)] flex items-center justify-between"
                      >
                        <span className="text-[var(--c7f-primary)]">
                          {p.port}/tcp
                        </span>
                        <span className="text-[var(--c7f-text)] truncate mx-2">
                          {p.service}
                        </span>
                        <span className="text-[var(--c7f-danger-bright)] text-[11px]">
                          {p.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDeepProbe(activeNode)}
                className="w-full h-9 px-3 inline-flex items-center justify-center gap-1.5 rounded border border-[var(--c7f-danger)] bg-[var(--c7f-danger)]/15 text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/25 transition-colors whitespace-nowrap"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Deep Probe Target</span>
              </button>
            </>
          ) : (
            <div className="text-[var(--c7f-muted)]">No host selected.</div>
          )}
        </div>
      </div>

      {/* Footer Log */}
      <div className="shrink-0 px-3 py-2 border-t border-[var(--c7f-border)] bg-[var(--c7f-surface)] text-[11px] text-[var(--c7f-primary)] truncate">
        {probeLog}
      </div>
    </div>
  );
}
