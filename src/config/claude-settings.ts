import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export type Role = 'Leader' | 'Coder' | 'Security' | 'Tester' | 'DevOps';
export type RoleModels = Record<string, string>;

export interface ClaudeSettings {
  model?: string;
  defaultModel?: string;
  [key: string]: unknown;
}

interface SettingsFileSystem {
  existsSync(filePath: string): boolean;
  readFileSync(filePath: string, encoding: BufferEncoding): string;
}

interface ReadClaudeSettingsOptions {
  fsModule?: SettingsFileSystem;
  candidates?: string[];
}

const DEFAULT_ROLE_MODELS: RoleModels = {
  Coder: 'sonnet',
  Security: 'opus',
  Tester: 'haiku',
  DevOps: 'sonnet',
};

export function getClaudeSettingsCandidates(platform = process.platform, homeDir = os.homedir()): string[] {
  const candidates: string[] = [];

  if (platform === 'win32') {
    const appData = process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
    candidates.push(path.join(appData, 'Claude', 'settings.json'));
  }

  candidates.push(path.join(homeDir, '.claude', 'settings.json'));
  candidates.push(path.join(homeDir, '.config', 'claude', 'settings.json'));
  return candidates;
}

export function readClaudeSettings({ fsModule = fs, candidates = getClaudeSettingsCandidates() }: ReadClaudeSettingsOptions = {}) {
  for (const filePath of candidates) {
    if (!fsModule.existsSync(filePath)) continue;
    const raw = fsModule.readFileSync(filePath, 'utf8');
    return { path: filePath, settings: JSON.parse(raw) as ClaudeSettings };
  }

  throw new Error('Claude Code settings.json not found. Please install and login to claude first.');
}

export function mapRoleModels(settings: ClaudeSettings = {}): RoleModels {
  const configuredModel = settings.model || settings.defaultModel;
  return {
    ...DEFAULT_ROLE_MODELS,
    Leader: configuredModel || 'sonnet',
  };
}

export function loadAgencyConfig(options: ReadClaudeSettingsOptions = {}) {
  const result = readClaudeSettings(options);
  return {
    claudeSettingsPath: result.path,
    roleModels: mapRoleModels(result.settings),
  };
}
