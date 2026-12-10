import React, {useState} from 'react';
import {Play, Plus, Trash2} from 'lucide-react';
import {AppId, CustomCommand} from '../../types/launcher';
import {LAUNCHER_APPS} from '../../data/apps';
import {soundEngine} from '../../utils/sound';

interface CommandForgeWindowProps {
  commands: CustomCommand[];
  onAddCommand: (cmd: CustomCommand) => void;
  onDeleteCommand: (id: string) => void;
  onRunCommand: (trigger: string) => void;
}

export function CommandForgeWindow({
  commands,
  onAddCommand,
  onDeleteCommand,
  onRunCommand,
}: CommandForgeWindowProps) {
  const [trigger, setTrigger] = useState('');
  const [description, setDescription] = useState('');
  const [output, setOutput] = useState('');
  const [overlayTitle, setOverlayTitle] = useState('ACCESS GRANTED');
  const [overlayTone, setOverlayTone] = useState<'granted' | 'breach' | 'override'>(
    'granted'
  );
  const [launchApp, setLaunchApp] = useState<string>('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTrigger = trigger.trim().toLowerCase().replace(/\s+/g, '-');
    if (!cleanTrigger) {
      setError('Enter a command trigger name (e.g., ghost-mode).');
      return;
    }
    if (!output.trim()) {
      setError('Enter terminal output lines for this command.');
      return;
    }

    soundEngine.playAccessGranted('granted');
    onAddCommand({
      id: `cmd-${Date.now()}`,
      trigger: cleanTrigger,
      description: description.trim() || 'Custom Cyber7F command',
      output: output.trim(),
      overlayTitle: overlayTitle.trim() || undefined,
      overlayTone,
      launchApp: (launchApp as AppId) || undefined,
      createdAt: Date.now(),
    });

    setTrigger('');
    setDescription('');
    setOutput('');
    setError('');
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 bg-[#040706] font-mono-tech text-xs overflow-hidden">
      {/* Create Form */}
      <form
        onSubmit={handleSubmit}
        className="md:col-span-6 p-3.5 border-b md:border-b-0 md:border-r border-[var(--c7f-border)] overflow-y-auto space-y-3 cyber-scroll"
      >
        <div className="text-[11px] text-[var(--c7f-primary-bright)] font-semibold">
          CREATE CUSTOM COMMAND
        </div>

        <div>
          <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
            TRIGGER NAME (NO SPACES)
          </label>
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="e.g. cyber-strike"
            className="w-full h-9 px-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-primary-bright)] focus:outline-none focus:border-[var(--c7f-primary)]"
          />
        </div>

        <div>
          <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
            DESCRIPTION
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Run full perimeter scan & lock screen"
            className="w-full h-9 px-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-text)] focus:outline-none focus:border-[var(--c7f-primary)]"
          />
        </div>

        <div>
          <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
            TERMINAL OUTPUT
          </label>
          <textarea
            rows={3}
            value={output}
            onChange={(e) => setOutput(e.target.value)}
            placeholder="[Cyber7F] Executing custom payload..."
            className="w-full p-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-text)] focus:outline-none focus:border-[var(--c7f-primary)] resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
              SCI-FI OVERLAY TEXT
            </label>
            <input
              type="text"
              value={overlayTitle}
              onChange={(e) => setOverlayTitle(e.target.value)}
              placeholder="ACCESS GRANTED"
              className="w-full h-9 px-2.5 rounded border border-[var(--c7f-border)] bg-black/50 text-[var(--c7f-text)] focus:outline-none focus:border-[var(--c7f-primary)]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
              OVERLAY TONE
            </label>
            <select
              value={overlayTone}
              onChange={(e) =>
                setOverlayTone(e.target.value as 'granted' | 'breach' | 'override')
              }
              className="w-full h-9 px-2 rounded border border-[var(--c7f-border)] bg-[#080d0b] text-[var(--c7f-text)] focus:outline-none"
            >
              <option value="granted">Green (Granted)</option>
              <option value="breach">Red (Breach)</option>
              <option value="override">Amber (Override)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-[var(--c7f-muted)] mb-1">
            AUTO-OPEN WINDOW (OPTIONAL)
          </label>
          <select
            value={launchApp}
            onChange={(e) => setLaunchApp(e.target.value)}
            className="w-full h-9 px-2 rounded border border-[var(--c7f-border)] bg-[#080d0b] text-[var(--c7f-text)] focus:outline-none"
          >
            <option value="">None (terminal output only)</option>
            {LAUNCHER_APPS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.cmd})
              </option>
            ))}
          </select>
        </div>

        {error && <div className="text-[var(--c7f-danger-bright)]">{error}</div>}

        <button
          type="submit"
          className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded border border-[var(--c7f-primary)] bg-[var(--c7f-primary)]/20 text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/30 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Save Custom Command</span>
        </button>
      </form>

      {/* Saved List */}
      <div className="md:col-span-6 p-3.5 overflow-y-auto space-y-2.5 cyber-scroll">
        <div className="text-[11px] text-[var(--c7f-muted)]">
          REGISTERED COMMANDS ({commands.length})
        </div>
        {commands.length === 0 ? (
          <div className="p-4 rounded border border-[var(--c7f-border)] text-[var(--c7f-muted)]">
            No custom commands yet. Add one on the left and run it from the homescreen or terminal.
          </div>
        ) : (
          commands.map((c) => (
            <div
              key={c.id}
              className="p-3 rounded border border-[var(--c7f-border)] bg-[var(--c7f-surface)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--c7f-primary-bright)]">
                  {c.trigger}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onRunCommand(c.trigger)}
                    title="Execute command now"
                    className="px-2 py-1 rounded border border-[var(--c7f-primary)]/50 text-[var(--c7f-primary-bright)] hover:bg-[var(--c7f-primary)]/15 inline-flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onDeleteCommand(c.id);
                    }}
                    aria-label={`Delete command ${c.trigger}`}
                    className="p-1.5 rounded text-[var(--c7f-danger-bright)] hover:bg-[var(--c7f-danger)]/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-[11px] text-[var(--c7f-muted)]">{c.description}</div>
              {c.overlayTitle && (
                <div className="text-[11px] text-[var(--c7f-danger-bright)]">
                  Animation: {c.overlayTitle}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
