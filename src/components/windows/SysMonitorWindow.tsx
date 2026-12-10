import {useEffect, useState} from 'react';
import {Activity, Cpu, HardDrive, RotateCw, Trash2} from 'lucide-react';
import {soundEngine} from '../../utils/sound';

interface ProcItem {
  pid: number;
  name: string;
  cpu: number;
  memMb: number;
  state: 'RUNNING' | 'SLEEP';
}

const INITIAL_PROCS: ProcItem[] = [
  {pid: 104, name: 'cyber7f-kernel-d', cpu: 6.4, memMb: 182, state: 'RUNNING'},
  {pid: 412, name: 'wireguard-tun0', cpu: 3.1, memMb: 94, state: 'RUNNING'},
  {pid: 889, name: 'netd-packet-cap', cpu: 11.8, memMb: 245, state: 'RUNNING'},
  {pid: 1120, name: 'tor-onion-relay', cpu: 4.5, memMb: 168, state: 'RUNNING'},
  {pid: 1408, name: 'zygote64-sandbox', cpu: 2.2, memMb: 410, state: 'SLEEP'},
  {pid: 1994, name: 'c7f-cipher-daemon', cpu: 8.7, memMb: 132, state: 'RUNNING'},
];

export function SysMonitorWindow() {
  const [cores, setCores] = useState<number[]>([34, 62, 48, 79, 25, 51, 68, 42]);
  const [ramGb, setRamGb] = useState(6.4);
  const [tempC, setTempC] = useState(41.2);
  const [netHistory, setNetHistory] = useState<number[]>([
    24, 38, 30, 56, 48, 72, 61, 84, 53, 66, 79, 64,
  ]);
  const [procs, setProcs] = useState<ProcItem[]>(INITIAL_PROCS);

  useEffect(() => {
    const t = window.setInterval(() => {
      setCores((prev) =>
        prev.map((val) =>
          Math.max(8, Math.min(98, Math.round(val + (Math.random() - 0.48) * 18)))
        )
      );
      setRamGb((prev) =>
        Number(Math.max(4.8, Math.min(10.8, prev + (Math.random() - 0.5) * 0.25)).toFixed(1))
      );
      setTempC((prev) =>
        Number(Math.max(36.0, Math.min(58.5, prev + (Math.random() - 0.48) * 0.8)).toFixed(1))
      );
      setNetHistory((prev) => [
        ...prev.slice(1),
        Math.max(12, Math.min(96, Math.round(45 + (Math.random() - 0.4) * 48))),
      ]);
      setProcs((prev) =>
        prev.map((p) => ({
          ...p,
          cpu: Number(
            Math.max(0.4, Math.min(24.0, p.cpu + (Math.random() - 0.5) * 2.4)).toFixed(1)
          ),
        }))
      );
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  const avgCpu = Math.round(cores.reduce((a, b) => a + b, 0) / cores.length);
  const sparkPoints = netHistory
    .map((val, idx) => `${(idx / (netHistory.length - 1)) * 220},${48 - (val / 100) * 42}`)
    .join(' ');

  const killProcess = (pid: number) => {
    soundEngine.playError();
    setProcs((prev) => prev.filter((p) => p.pid !== pid));
  };

  const resetProcesses = () => {
    soundEngine.playClick();
    setProcs(INITIAL_PROCS);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4 bg-[#040706] font-mono-tech text-xs cyber-scroll">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)]">
          <div className="text-[11px] text-[var(--c7f-muted)] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[var(--c7f-primary)]" />
            <span>CPU LOAD</span>
          </div>
          <div className="text-lg font-bold text-[var(--c7f-primary-bright)] mt-1">
            {avgCpu}%
          </div>
        </div>

        <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)]">
          <div className="text-[11px] text-[var(--c7f-muted)] flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-[var(--c7f-accent)]" />
            <span>RAM / 12GB</span>
          </div>
          <div className="text-lg font-bold text-[var(--c7f-text)] mt-1">
            {ramGb} GB
          </div>
        </div>

        <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)]">
          <div className="text-[11px] text-[var(--c7f-muted)]">SOC THERMAL</div>
          <div
            className={`text-lg font-bold mt-1 ${
              tempC > 50 ? 'text-[var(--c7f-danger-bright)]' : 'text-[var(--c7f-primary)]'
            }`}
          >
            {tempC}°C
          </div>
        </div>

        <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)]">
          <div className="text-[11px] text-[var(--c7f-muted)] flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[var(--c7f-danger-bright)]" />
            <span>TX / RX</span>
          </div>
          <div className="text-lg font-bold text-[var(--c7f-danger-bright)] mt-1">
            {netHistory[netHistory.length - 1]} KB/s
          </div>
        </div>
      </div>

      {/* 8-Core CPU Bars + Network Sparkline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)]">
          <div className="text-[11px] text-[var(--c7f-muted)] mb-2.5">
            ARM64 CORE UTILIZATION
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {cores.map((load, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--c7f-muted)]">CPU{i}</span>
                  <span
                    className={
                      load > 75
                        ? 'text-[var(--c7f-danger-bright)]'
                        : 'text-[var(--c7f-primary-bright)]'
                    }
                  >
                    {load}%
                  </span>
                </div>
                <div className="h-1.5 bg-black/60 rounded-xs overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${load}%`,
                      backgroundColor:
                        load > 75 ? 'var(--c7f-danger-bright)' : 'var(--c7f-primary)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-[var(--c7f-muted)] mb-2">
            <span>PACKET STREAM (WLAN0)</span>
            <span className="text-[var(--c7f-primary)]">ENCRYPTED</span>
          </div>
          <svg viewBox="0 0 220 52" className="w-full h-24 overflow-visible">
            <polyline
              fill="none"
              stroke="var(--c7f-primary-bright)"
              strokeWidth="2"
              points={sparkPoints}
            />
          </svg>
        </div>
      </div>

      {/* Kernel Processes */}
      <div className="rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] overflow-hidden">
        <div className="px-3 py-2 border-b border-[var(--c7f-border)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--c7f-muted)]">
            ACTIVE DAEMONS ({procs.length})
          </span>
          <button
            type="button"
            onClick={resetProcesses}
            className="inline-flex items-center gap-1 text-[11px] text-[var(--c7f-primary-bright)] hover:underline"
          >
            <RotateCw className="w-3 h-3" />
            <span>Respawn All</span>
          </button>
        </div>
        <div className="divide-y divide-[var(--c7f-border)]/40">
          {procs.map((p) => (
            <div
              key={p.pid}
              className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-white/5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[var(--c7f-muted)] w-10 shrink-0">{p.pid}</span>
                <span className="text-[var(--c7f-text)] truncate">{p.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[var(--c7f-primary)] w-12 text-right">
                  {p.cpu}%
                </span>
                <span className="text-[var(--c7f-muted)] w-14 text-right hidden sm:inline">
                  {p.memMb} MB
                </span>
                <button
                  type="button"
                  onClick={() => killProcess(p.pid)}
                  aria-label={`Kill process ${p.name}`}
                  className="p-1 text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/20 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
