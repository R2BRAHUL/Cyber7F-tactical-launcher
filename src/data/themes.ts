import {LauncherTheme, ThemeId} from '../types/launcher';

export const LAUNCHER_THEMES: Record<ThemeId, LauncherTheme> = {
  matrix: {
    id: 'matrix',
    name: 'Cyber7F Matrix',
    subtitle: 'Emerald Phosphor & Crimson Alert on Obsidian',
    bg: '#050807',
    surface: '#0a110e',
    surfaceElevated: '#101a16',
    primary: '#10b981',
    primaryBright: '#34d399',
    danger: '#ef4444',
    dangerBright: '#f87171',
    accent: '#22d3ee',
    warning: '#f59e0b',
    text: '#e4f2ec',
    muted: '#6f8e82',
    border: 'rgba(16, 185, 129, 0.24)',
    borderDanger: 'rgba(239, 68, 68, 0.36)',
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Breach',
    subtitle: 'Redline Offensive Ops & Tactical Green Telemetry',
    bg: '#090405',
    surface: '#12080a',
    surfaceElevated: '#1c0c10',
    primary: '#ef4444',
    primaryBright: '#f87171',
    danger: '#10b981',
    dangerBright: '#34d399',
    accent: '#fb923c',
    warning: '#facc15',
    text: '#f5e8ea',
    muted: '#9b747a',
    border: 'rgba(239, 68, 68, 0.28)',
    borderDanger: 'rgba(16, 185, 129, 0.35)',
  },
  ghost: {
    id: 'ghost',
    name: 'Ghost Protocol',
    subtitle: 'Ice Cyan Recon & Signal Red Lockouts',
    bg: '#04070b',
    surface: '#091018',
    surfaceElevated: '#0f1926',
    primary: '#06b6d4',
    primaryBright: '#22d3ee',
    danger: '#f43f5e',
    dangerBright: '#fb7185',
    accent: '#10b981',
    warning: '#f59e0b',
    text: '#e2f1f8',
    muted: '#6c879c',
    border: 'rgba(6, 182, 212, 0.25)',
    borderDanger: 'rgba(244, 63, 94, 0.35)',
  },
  amber: {
    id: 'amber',
    name: 'Void Amber',
    subtitle: 'Tactical Gold Terminal & Crimson Override',
    bg: '#090704',
    surface: '#120f08',
    surfaceElevated: '#1c170c',
    primary: '#f59e0b',
    primaryBright: '#fbbf24',
    danger: '#ef4444',
    dangerBright: '#f87171',
    accent: '#34d399',
    warning: '#38bdf8',
    text: '#f7f0e2',
    muted: '#948367',
    border: 'rgba(245, 158, 11, 0.26)',
    borderDanger: 'rgba(239, 68, 68, 0.36)',
  },
};

export function applyThemeToDocument(theme: LauncherTheme) {
  const root = document.documentElement;
  root.style.setProperty('--c7f-bg', theme.bg);
  root.style.setProperty('--c7f-surface', theme.surface);
  root.style.setProperty('--c7f-surface-elevated', theme.surfaceElevated);
  root.style.setProperty('--c7f-primary', theme.primary);
  root.style.setProperty('--c7f-primary-bright', theme.primaryBright);
  root.style.setProperty('--c7f-danger', theme.danger);
  root.style.setProperty('--c7f-danger-bright', theme.dangerBright);
  root.style.setProperty('--c7f-accent', theme.accent);
  root.style.setProperty('--c7f-warning', theme.warning);
  root.style.setProperty('--c7f-text', theme.text);
  root.style.setProperty('--c7f-muted', theme.muted);
  root.style.setProperty('--c7f-border', theme.border);
  root.style.setProperty('--c7f-border-danger', theme.borderDanger);
}
