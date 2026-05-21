import assert from 'node:assert/strict';
import test from 'node:test';
import { getClaudeSettingsCandidates, mapRoleModels, readClaudeSettings } from '../src/config/claude-settings.js';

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
