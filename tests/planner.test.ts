import assert from 'node:assert/strict';
import test from 'node:test';
import { createFallbackPlan, normalizePlan } from '../src/leader/planner.js';

test('fallback planner creates a coder task by default', () => {
  const plan = createFallbackPlan('Fix bug in current project', {
    roleModels: { Coder: 'sonnet' },
    projects: [{ keyword: 'current', path: '/tmp/current' }],
  });

  assert.equal(plan.tasks.length, 1);
  assert.equal(plan.tasks[0].role, 'Coder');
  assert.equal(plan.tasks[0].model, 'sonnet');
  assert.equal(plan.tasks[0].path, '/tmp/current');
});


test('normalizes planner tasks with fallback instruction, role model, and project path', () => {
  const plan = normalizePlan(
    { tasks: [{ role: 'Tester', path: '', instruction: '', priority: Number.NaN }] },
    {
      fallbackInstruction: 'Run tests for office project',
      roleModels: { Tester: 'haiku' },
      projects: [{ keyword: 'office', path: '/tmp/office' }],
    },
  );

  assert.equal(plan.tasks[0].role, 'Tester');
  assert.equal(plan.tasks[0].model, 'haiku');
  assert.equal(plan.tasks[0].path, '/tmp/office');
  assert.equal(plan.tasks[0].instruction, 'Run tests for office project');
  assert.equal(plan.tasks[0].priority, 1);
});

test('normalization rejects empty task lists', () => {
  assert.throws(() => normalizePlan({ tasks: [] }), /tasks cannot be empty/);
});
