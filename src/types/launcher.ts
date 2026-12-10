export type AppId =
  | 'terminal'
  | 'netscanner'
  | 'sysmonitor'
  | 'cryptolab'
  | 'matrixcore'
  | 'radartrace'
  | 'keycracker'
  | 'commandforge'
  | 'themeengine'
  | 'comms'
  | 'vault'
  | 'stealthweb';

export type ThemeId = 'matrix' | 'crimson' | 'ghost' | 'amber';

export interface LauncherTheme {
  id: ThemeId;
  name: string;
  subtitle: string;
  bg: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryBright: string;
  danger: string;
  dangerBright: string;
  accent: string;
  warning: string;
  text: string;
  muted: string;
  border: string;
  borderDanger: string;
}

export interface LauncherAppDef {
  id: AppId;
  name: string;
  cmd: string;
  category: 'core' | 'recon' | 'animation' | 'system' | 'android';
  description: string;
  accessPhrase: string;
  accessTone: 'granted' | 'breach' | 'override';
  defaultWidth: number;
  defaultHeight: number;
}

export interface WindowInstance {
  instanceId: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  initialArg?: string;
}

export interface CustomCommand {
  id: string;
  trigger: string;
  description: string;
  output: string;
  overlayTitle?: string;
  overlayTone?: 'granted' | 'breach' | 'override';
  launchApp?: AppId;
  createdAt: number;
}

export interface TerminalEntry {
  id: string;
  type: 'input' | 'output' | 'success' | 'error' | 'warning' | 'system';
  text: string;
  timestamp: string;
}

export interface SciFiOverlayEvent {
  id: string;
  headline: string;
  subline: string;
  code: string;
  tone: 'granted' | 'breach' | 'override';
}
