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

export interface AgencyConfig {
  roleModels: RoleModels;
}

interface SettingsFileSystem {
  existsSync(filePath: string): boolean;
  readFileSync(filePath: string, encoding: BufferEncoding): string;
  writeFileSync?(filePath: string, data: string, encoding: BufferEncoding): void;
  mkdirSync?(filePath: string, options?: { recursive?: boolean }): void;
}

interface ReadClaudeSettingsOptions {
  fsModule?: SettingsFileSystem;
  candidates?: string[];
}

interface ReadAgencyConfigOptions {
  fsModule?: SettingsFileSystem;
  configPath?: string;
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

export function getAgencyConfigPath(homeDir = os.homedir()): string {
  return path.join(homeDir, '.config', 'ai-agency-os', 'config.json');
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

export function readAgencyConfig({ fsModule = fs, configPath = getAgencyConfigPath() }: ReadAgencyConfigOptions = {}): AgencyConfig | null {
  if (!fsModule.existsSync(configPath)) return null;
  const raw = fsModule.readFileSync(configPath, 'utf8');
  const parsed = JSON.parse(raw) as Partial<AgencyConfig>;
  return {
    roleModels: {
      ...DEFAULT_ROLE_MODELS,
      ...(parsed.roleModels || {}),
    },
  };
}

export function writeAgencyConfig(config: AgencyConfig, { fsModule = fs, configPath = getAgencyConfigPath() }: ReadAgencyConfigOptions = {}) {
  if (!fsModule.writeFileSync || !fsModule.mkdirSync) {
    throw new Error('File system does not support writing agency config.');
  }

  const directory = path.dirname(configPath);
  fsModule.mkdirSync(directory, { recursive: true });
  fsModule.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  return configPath;
}

export function loadAgencyConfig(options: ReadClaudeSettingsOptions & ReadAgencyConfigOptions = {}) {
  const localConfig = readAgencyConfig(options);
  if (localConfig) {
    const settingsPath = options.configPath || getAgencyConfigPath();
    return {
      agencyConfigPath: settingsPath,
      claudeSettingsPath: null,
      roleModels: localConfig.roleModels,
    };
  }

  const result = readClaudeSettings(options);
  return {
    agencyConfigPath: options.configPath || getAgencyConfigPath(),
    claudeSettingsPath: result.path,
    roleModels: mapRoleModels(result.settings),
  };
}
