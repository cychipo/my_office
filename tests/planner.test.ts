import assert from 'node:assert/strict';
import test from 'node:test';
import { createFallbackPlan } from '../src/leader/planner.js';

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

test('fallback planner routes security prompts to Security role', () => {
  const plan = createFallbackPlan('Run security audit for current', {
    roleModels: { Security: 'opus' },
    projects: [{ keyword: 'current', path: '/tmp/current' }],
  });

  assert.equal(plan.tasks[0].role, 'Security');
  assert.equal(plan.tasks[0].model, 'opus');
});
