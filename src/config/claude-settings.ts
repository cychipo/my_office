import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AI_API_BASE_URL, AI_PLANNER_MODEL } from './ai-api-constants.js';

export type Role = 'Leader' | 'Coder' | 'Security' | 'Tester' | 'DevOps';
export type RoleModels = Record<string, string>;

export interface ClaudeSettings {
  model?: string;
  defaultModel?: string;
  [key: string]: unknown;
}

export interface AgencyConfig {
  roleModels: RoleModels;
  aiApiBaseUrl: string;
  aiApiKey: string;
  aiPlannerModel: string;
  saveDirectory: string;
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

const DEFAULT_AGENCY_CONFIG: AgencyConfig = {
  roleModels: DEFAULT_ROLE_MODELS,
  aiApiBaseUrl: AI_API_BASE_URL,
  aiApiKey: process.env.OPENAI_API_KEY || '',
  aiPlannerModel: AI_PLANNER_MODEL,
  saveDirectory: process.cwd(),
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
  return normalizeAgencyConfig(parsed);
}

export function writeAgencyConfig(config: Partial<AgencyConfig>, { fsModule = fs, configPath = getAgencyConfigPath() }: ReadAgencyConfigOptions = {}) {
  if (!fsModule.writeFileSync || !fsModule.mkdirSync) {
    throw new Error('File system does not support writing agency config.');
  }

  const directory = path.dirname(configPath);
  const normalized = normalizeAgencyConfig(config);
  fsModule.mkdirSync(directory, { recursive: true });
  fsModule.writeFileSync(configPath, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
  return configPath;
}

function normalizeAgencyConfig(config: Partial<AgencyConfig> = {}): AgencyConfig {
  return {
    roleModels: {
      ...DEFAULT_ROLE_MODELS,
      ...(config.roleModels || {}),
    },
    aiApiBaseUrl: normalizeConfigString(config.aiApiBaseUrl, DEFAULT_AGENCY_CONFIG.aiApiBaseUrl),
    aiApiKey: normalizeConfigString(config.aiApiKey, DEFAULT_AGENCY_CONFIG.aiApiKey),
    aiPlannerModel: normalizeConfigString(config.aiPlannerModel, DEFAULT_AGENCY_CONFIG.aiPlannerModel),
    saveDirectory: normalizeConfigString(config.saveDirectory, DEFAULT_AGENCY_CONFIG.saveDirectory),
  };
}

function normalizeConfigString(value: unknown, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  return String(value).trim();
}

export function loadAgencyConfig(options: ReadClaudeSettingsOptions & ReadAgencyConfigOptions = {}) {
  const localConfig = readAgencyConfig(options);
  if (localConfig) {
    const settingsPath = options.configPath || getAgencyConfigPath();
    return {
      agencyConfigPath: settingsPath,
      claudeSettingsPath: null,
      ...localConfig,
    };
  }

  const result = readClaudeSettings(options);
  return {
    agencyConfigPath: options.configPath || getAgencyConfigPath(),
    claudeSettingsPath: result.path,
    ...normalizeAgencyConfig({ roleModels: mapRoleModels(result.settings) }),
  };
}
