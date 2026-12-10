import {useEffect, useState} from 'react';
import {Copy, KeyRound} from 'lucide-react';
import {soundEngine} from '../../utils/sound';

type TransformMode = 'sha256' | 'base64-enc' | 'base64-dec' | 'hex' | 'rot13';

export function CryptoLabWindow() {
  const [input, setInput] = useState('Cyber7F-Root-Access-Key');
  const [mode, setMode] = useState<TransformMode>('sha256');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const compute = async () => {
      try {
        if (mode === 'sha256') {
          const data = new TextEncoder().encode(input);
          const hashBuf = await crypto.subtle.digest('SHA-256', data);
          const hex = Array.from(new Uint8Array(hashBuf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
          if (active) setOutput(hex);
        } else if (mode === 'base64-enc') {
          const encoded = btoa(unescape(encodeURIComponent(input)));
          if (active) setOutput(encoded);
        } else if (mode === 'base64-dec') {
          const decoded = decodeURIComponent(escape(atob(input.trim())));
          if (active) setOutput(decoded);
        } else if (mode === 'hex') {
          const hex = Array.from(new TextEncoder().encode(input))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join(' ');
          if (active) setOutput(hex);
        } else if (mode === 'rot13') {
          const rot = input.replace(/[a-zA-Z]/g, (c) => {
            const base = c <= 'Z' ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
          });
          if (active) setOutput(rot);
        }
      } catch {
        if (active) setOutput('Invalid input format for selected cipher.');
      }
    };
    compute();
    return () => {
      active = false;
    };
  }, [input, mode]);

  // Simple entropy estimate
  const charsetSize =
    (/[a-z]/.test(input) ? 26 : 0) +
    (/[A-Z]/.test(input) ? 26 : 0) +
    (/[0-9]/.test(input) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(input) ? 32 : 0);
  const entropyBits =
    input.length > 0 && charsetSize > 0
      ? Math.round(input.length * Math.log2(charsetSize))
      : 0;

  const copyOutput = () => {
    soundEngine.playClick();
    navigator.clipboard?.writeText(output).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5 bg-[#040706] font-mono-tech text-xs cyber-scroll">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['sha256', 'SHA-256'],
            ['base64-enc', 'Base64 Encode'],
            ['base64-dec', 'Base64 Decode'],
            ['hex', 'Hex Bytes'],
            ['rot13', 'ROT13'],
          ] as [TransformMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode(id);
            }}
            className={`px-3 py-1.5 rounded border text-xs transition-colors whitespace-nowrap ${
              mode === id
                ? 'border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/20 text-[var(--c7f-primary-bright)]'
                : 'border-[var(--c7f-border)] bg-[var(--c7f-surface)] text-[var(--c7f-muted)] hover:text-[var(--c7f-text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-[11px] text-[var(--c7f-muted)] mb-1.5">
          INPUT PAYLOAD / KEY
        </label>
        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full p-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-text)] focus:outline-none focus:border-[var(--c7f-primary)] resize-none"
        />
      </div>

      <div className="p-2.5 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] flex items-center justify-between">
        <div className="flex items-center gap-2 text-[var(--c7f-muted)]">
          <KeyRound className="w-3.5 h-3.5 text-[var(--c7f-primary)]" />
          <span>ENTROPY AUDIT</span>
        </div>
        <span
          className={
            entropyBits >= 80
              ? 'text-[var(--c7f-primary-bright)] font-semibold'
              : entropyBits >= 45
                ? 'text-[var(--c7f-warning)] font-semibold'
                : 'text-[var(--c7f-danger-bright)] font-semibold'
          }
        >
          {entropyBits} bits ({entropyBits >= 80 ? 'STRONG' : entropyBits >= 45 ? 'MODERATE' : 'WEAK'})
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-[var(--c7f-muted)]">CIPHER OUTPUT</span>
          <button
            type="button"
            onClick={copyOutput}
            className="inline-flex items-center gap-1 text-[11px] text-[var(--c7f-primary-bright)] hover:underline"
          >
            <Copy className="w-3 h-3" />
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <div className="p-3 rounded border border-[var(--c7f-border)] bg-black/60 text-[var(--c7f-primary-bright)] break-all min-h-[80px] select-all">
          {output}
        </div>
      </div>
    </div>
  );
}
