import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pty from 'node-pty';
import type { Server as SocketServer } from 'socket.io';
import type { AgentTask } from '../leader/planner.js';

type AgentStatus = 'Idle' | 'Thinking' | 'Coding' | 'Reviewing' | 'Testing' | 'Running' | 'Done' | 'Failed' | 'Queued';

interface PtyProcess {
  write(data: string): void;
  kill(): void;
  onData(callback: (data: string) => void): void;
  onExit(callback: (event: { exitCode: number }) => void): void;
}

interface PtyModule {
  spawn(shell: string, args: string[], options: Record<string, unknown>): PtyProcess;
}

interface AgentExecutorOptions {
  io?: SocketServer;
  ptyModule?: PtyModule;
  shell?: string;
  modelDelayMs?: number;
  instructionDelayMs?: number;
}

export interface AgentSession {
  id: string;
  cwd: string;
  status: AgentStatus;
  done: Promise<AgentStatus>;
}

const STATUS_BY_ROLE: Record<string, AgentStatus> = {
  Coder: 'Coding',
  Security: 'Reviewing',
  Tester: 'Testing',
  DevOps: 'Running',
};

function getShell(): string {
  if (process.platform === 'win32') return 'powershell.exe';
  const shell = process.env.SHELL;
  if (shell && fs.existsSync(shell)) return shell;
  if (fs.existsSync('/bin/zsh')) return '/bin/zsh';
  if (fs.existsSync('/bin/bash')) return '/bin/bash';
  return 'sh';
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

function spawnFallbackShell(shell: string, cwd: string): PtyProcess {
  const child = spawn(shell, [], {
    cwd,
    env: process.env,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const dataHandlers: Array<(data: string) => void> = [];
  const exitHandlers: Array<(event: { exitCode: number }) => void> = [];

  child.stdout?.on('data', (data: Buffer) => dataHandlers.forEach((handler) => handler(data.toString())));
  child.stderr?.on('data', (data: Buffer) => dataHandlers.forEach((handler) => handler(data.toString())));
  child.on('exit', (exitCode) => exitHandlers.forEach((handler) => handler({ exitCode: exitCode ?? 1 })));
  child.on('error', (error) => dataHandlers.forEach((handler) => handler(`Fallback shell failed: ${getErrorMessage(error)}${os.EOL}`)));

  return {
    write(data: string) {
      child.stdin?.write(data);
    },
    kill() {
      child.kill();
    },
    onData(callback: (data: string) => void) {
      dataHandlers.push(callback);
    },
    onExit(callback: (event: { exitCode: number }) => void) {
      exitHandlers.push(callback);
    },
  };
}

export class AgentExecutor {
  private readonly io?: SocketServer;
  private readonly ptyModule: PtyModule;
  private readonly shell: string;
  private readonly modelDelayMs: number;
  private readonly instructionDelayMs: number;
  private readonly sessions = new Map<string, { terminal: PtyProcess; task: AgentTask }>();
  private sequence = 0;

  constructor({ io, ptyModule = pty, shell = getShell(), modelDelayMs = 1000, instructionDelayMs = 2000 }: AgentExecutorOptions = {}) {
    this.io = io;
    this.ptyModule = ptyModule;
    this.shell = shell;
    this.modelDelayMs = modelDelayMs;
    this.instructionDelayMs = instructionDelayMs;
  }

  runTask(task: AgentTask): AgentSession {
    const id = `${task.role}-${Date.now()}-${this.sequence++}`;
    const cwd = path.resolve(task.path || process.cwd());
    const agentStatus = STATUS_BY_ROLE[task.role] || 'Thinking';
    let settled = false;
    let resolveDone: (status: AgentStatus) => void = () => undefined;
    const done = new Promise<AgentStatus>((resolve) => {
      resolveDone = resolve;
    });

    const finish = (status: AgentStatus) => {
      if (settled) return;
      settled = true;
      this.emitAgentUpdate(id, task, status);
      resolveDone(status);
    };

    this.emitAgentUpdate(id, task, agentStatus);

    if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) {
      this.io?.emit('agent:log', { id, data: `Failed to start agent terminal: cwd does not exist: ${cwd}${os.EOL}` });
      finish('Failed');
      return { id, cwd, status: 'Failed', done };
    }

    let terminal: PtyProcess;
    try {
      terminal = this.ptyModule.spawn(this.shell, [], {
        name: 'xterm-color',
        cols: 100,
        rows: 30,
        cwd,
        env: process.env,
      });
    } catch (error) {
      this.io?.emit('agent:log', { id, data: `node-pty failed (${getErrorMessage(error)}). Falling back to child_process shell.${os.EOL}` });
      terminal = spawnFallbackShell(this.shell, cwd);
    }

    this.sessions.set(id, { terminal, task });

    terminal.onData((data) => {
      this.io?.emit('agent:log', { id, data });
      if (/(done|completed|finished|hoan thanh|hoàn thành)/i.test(data)) {
        finish('Done');
      }
    });

    terminal.onExit(({ exitCode }) => {
      this.sessions.delete(id);
      finish(exitCode === 0 ? 'Done' : 'Failed');
    });

    terminal.write(`claude${os.EOL}`);
    setTimeout(() => terminal.write(`/model ${task.model}${os.EOL}`), this.modelDelayMs);
    setTimeout(() => terminal.write(`${task.instruction}${os.EOL}`), this.instructionDelayMs);

    return { id, cwd, status: agentStatus, done };
  }

  runTasksByPriority(tasks: AgentTask[]): AgentSession[] {
    const queued = [...tasks].sort((a, b) => Number(a.priority || 0) - Number(b.priority || 0));
    const started: AgentSession[] = [];
    void this.runPriorityGroups(queued, started);
    return started;
  }

  stopTask(id: string): boolean {
    const session = this.sessions.get(id);
    if (!session) return false;
    session.terminal.kill();
    this.sessions.delete(id);
    return true;
  }

  private async runPriorityGroups(tasks: AgentTask[], started: AgentSession[]): Promise<void> {
    const [next] = tasks;
    if (!next) return;

    const priority = Number(next.priority || 0);
    const currentGroup = tasks.filter((task) => Number(task.priority || 0) === priority);
    const remaining = tasks.filter((task) => Number(task.priority || 0) !== priority);
    const sessions = currentGroup.map((task) => this.runTask(task));
    started.push(...sessions);
    await Promise.all(sessions.map((session) => session.done));
    await this.runPriorityGroups(remaining, started);
  }

  private emitAgentUpdate(id: string, task: AgentTask, status: AgentStatus): void {
    this.io?.emit('agent:update', {
      id,
      role: task.role,
      model: task.model,
      path: task.path,
      status,
    });
  }
}
