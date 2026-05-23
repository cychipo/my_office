import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { AgentExecutor } from '../src/executor/agent-executor.js';
import type { AgentTask } from '../src/leader/planner.js';

class FakePty {
  readonly writes: string[] = [];
  readonly spawnOptions: Record<string, unknown>;
  private readonly dataHandlers: Array<(data: string) => void> = [];
  private readonly exitHandlers: Array<(event: { exitCode: number }) => void> = [];

  constructor(spawnOptions: Record<string, unknown>) {
    this.spawnOptions = spawnOptions;
  }

  write(data: string): void {
    this.writes.push(data);
  }

  kill(): void {
    this.exit(130);
  }

  onData(callback: (data: string) => void): void {
    this.dataHandlers.push(callback);
  }

  onExit(callback: (event: { exitCode: number }) => void): void {
    this.exitHandlers.push(callback);
  }

  emitData(data: string): void {
    this.dataHandlers.forEach((handler) => handler(data));
  }

  exit(exitCode = 0): void {
    this.exitHandlers.forEach((handler) => handler({ exitCode }));
  }
}

function createExecutor() {
  const terminals: FakePty[] = [];
  const io = new EventEmitter() as EventEmitter & { events: Array<{ event: string; payload: unknown }> };
  io.events = [];
  const originalEmit = io.emit.bind(io);
  io.emit = (event: string, payload: unknown) => {
    io.events.push({ event, payload });
    return originalEmit(event, payload);
  };

  const ptyModule = {
    spawn(_shell: string, _args: string[], options: Record<string, unknown>) {
      const terminal = new FakePty(options);
      terminals.push(terminal);
      return terminal;
    },
  };

  return {
    executor: new AgentExecutor({ io, ptyModule, shell: 'test-shell', modelDelayMs: 0, instructionDelayMs: 0 }),
    io,
    terminals,
  };
}

function task(overrides: Partial<AgentTask> = {}): AgentTask {
  return {
    role: 'Coder',
    model: 'sonnet',
    path: '/tmp',
    instruction: 'Implement feature',
    priority: 1,
    ...overrides,
  };
}

test('agent executor spawns pty in task cwd and writes claude commands in order', async () => {
  const { executor, terminals } = createExecutor();

  executor.runTask(task({ path: '/tmp', model: 'opus', instruction: 'Review code' }));
  await new Promise((resolve) => setTimeout(resolve, 5));

  assert.equal(terminals.length, 1);
  assert.equal(terminals[0].spawnOptions.cwd, '/tmp');
  assert.deepEqual(terminals[0].writes, ['claude\n', '/model opus\n', 'Review code\n']);
});

test('agent executor streams logs and emits Done only once', async () => {
  const { executor, io, terminals } = createExecutor();
  const session = executor.runTask(task());

  terminals[0].emitData('completed successfully');
  terminals[0].exit(0);
  const status = await session.done;
  const doneEvents = io.events.filter((item) => item.event === 'agent:update' && (item.payload as { status: string }).status === 'Done');
  const logEvents = io.events.filter((item) => item.event === 'agent:log');

  assert.equal(status, 'Done');
  assert.equal(doneEvents.length, 1);
  assert.equal(logEvents.length, 1);
});

test('agent executor reports Failed when pty spawn throws', async () => {
  const io = new EventEmitter() as EventEmitter & { events: Array<{ event: string; payload: unknown }> };
  io.events = [];
  const originalEmit = io.emit.bind(io);
  io.emit = (event: string, payload: unknown) => {
    io.events.push({ event, payload });
    return originalEmit(event, payload);
  };
  const executor = new AgentExecutor({
    io,
    shell: '/missing-shell',
    ptyModule: {
      spawn() {
        throw new Error('posix_spawnp failed');
      },
    },
  });

  const session = executor.runTask(task());
  const status = await session.done;
  const failedUpdate = io.events.find((item) => item.event === 'agent:update' && (item.payload as { status: string }).status === 'Failed');
  const logEvent = io.events.find((item) => item.event === 'agent:log')?.payload as { data: string } | undefined;

  assert.equal(status, 'Failed');
  assert.equal(session.status, 'Failed');
  assert.ok(failedUpdate);
  assert.match(logEvent?.data || '', /posix_spawnp failed/);
});

test('agent executor starts equal priority tasks together before later priorities', async () => {
  const { executor, terminals } = createExecutor();
  const sessions = executor.runTasksByPriority([
    task({ role: 'DevOps', priority: 2 }),
    task({ role: 'Coder', priority: 1 }),
    task({ role: 'Tester', priority: 1 }),
  ]);

  assert.equal(sessions.length, 2);
  assert.equal(terminals.length, 2);

  terminals[0].exit(0);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(terminals.length, 2);

  terminals[1].exit(0);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(terminals.length, 3);
});
