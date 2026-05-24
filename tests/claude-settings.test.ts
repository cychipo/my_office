import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAgencyConfigPath,
  getClaudeSettingsCandidates,
  mapRoleModels,
  readAgencyConfig,
  readClaudeSettings,
  writeAgencyConfig,
} from '../src/config/claude-settings.js';

test('maps default role models and leader model from settings', () => {
  const models = mapRoleModels({ model: 'opus' });

  assert.equal(models.Coder, 'sonnet');
  assert.equal(models.Security, 'opus');
  assert.equal(models.Tester, 'haiku');
  assert.equal(models.Leader, 'opus');
});

test('reads first existing settings candidate', () => {
  const fsModule = {
    existsSync: (filePath) => filePath === '/tmp/settings.json',
    readFileSync: () => '{"model":"sonnet"}',
  };

  const result = readClaudeSettings({ fsModule, candidates: ['/missing.json', '/tmp/settings.json'] });
  assert.equal(result.path, '/tmp/settings.json');
  assert.equal(result.settings.model, 'sonnet');
});


test('includes home claude path in candidates', () => {
  const candidates = getClaudeSettingsCandidates('darwin', '/Users/example');
  assert.ok(candidates.includes('/Users/example/.claude/settings.json'));
});

test('uses local agency config when present', () => {
  const fsModule = {
    existsSync: (filePath) => filePath === '/tmp/agency.json',
    readFileSync: () => '{"roleModels":{"Leader":"opus","Coder":"haiku"},"aiApiBaseUrl":"https://ai.example/v1","aiApiKey":"secret","aiPlannerModel":"custom-planner","saveDirectory":"/tmp/output"}',
  };

  const result = readAgencyConfig({ fsModule, configPath: '/tmp/agency.json' });
  assert.equal(result?.roleModels.Leader, 'opus');
  assert.equal(result?.roleModels.Coder, 'haiku');
  assert.equal(result?.roleModels.Security, 'opus');
  assert.equal(result?.aiApiBaseUrl, 'https://ai.example/v1');
  assert.equal(result?.aiApiKey, 'secret');
  assert.equal(result?.aiPlannerModel, 'custom-planner');
  assert.equal(result?.saveDirectory, '/tmp/output');
});

test('writes agency config to user config directory', () => {
  const calls: string[] = [];
  const fsModule = {
    existsSync: () => false,
    readFileSync: () => '',
    mkdirSync: (filePath) => calls.push(`mkdir:${filePath}`),
    writeFileSync: (filePath, data) => calls.push(`write:${filePath}:${data.includes('Leader')}`),
  };

  const configPath = writeAgencyConfig(
    { roleModels: { Leader: 'sonnet', Coder: 'sonnet', Tester: 'haiku', Security: 'opus', DevOps: 'sonnet' } },
    { fsModule, configPath: '/tmp/ai-agency/config.json' },
  );

  assert.equal(configPath, '/tmp/ai-agency/config.json');
  assert.deepEqual(calls, ['mkdir:/tmp/ai-agency', 'write:/tmp/ai-agency/config.json:true']);
});

test('writes agency API settings to local config', () => {
  let written = '';
  const fsModule = {
    existsSync: () => false,
    readFileSync: () => '',
    mkdirSync: () => undefined,
    writeFileSync: (_filePath, data) => {
      written = data;
    },
  };

  writeAgencyConfig(
    {
      roleModels: { Leader: 'sonnet' },
      aiApiBaseUrl: 'https://ai.example/v1',
      aiApiKey: 'secret-key',
      aiPlannerModel: 'custom-model',
      saveDirectory: '/tmp/output',
    },
    { fsModule, configPath: '/tmp/ai-agency/config.json' },
  );

  const parsed = JSON.parse(written);
  assert.equal(parsed.aiApiBaseUrl, 'https://ai.example/v1');
  assert.equal(parsed.aiApiKey, 'secret-key');
  assert.equal(parsed.aiPlannerModel, 'custom-model');
  assert.equal(parsed.saveDirectory, '/tmp/output');
});

test('returns default config path under home directory', () => {
  assert.equal(getAgencyConfigPath('/Users/example'), '/Users/example/.config/ai-agency-os/config.json');
});
