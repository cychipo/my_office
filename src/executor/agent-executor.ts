import os from 'node:os';
import path from 'node:path';
import pty from 'node-pty';
import type { Server as SocketServer } from 'socket.io';
import type { AgentTask } from '../leader/planner.js';

type AgentStatus = 'Idle' | 'Thinking' | 'Coding' | 'Reviewing' | 'Testing' | 'Running' | 'Done' | 'Failed';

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
}

const STATUS_BY_ROLE: Record<string, AgentStatus> = {
  Coder: 'Coding',
  Security: 'Reviewing',
  Tester: 'Testing',
  DevOps: 'Running',
};

function getShell(): string {
  if (process.platform === 'win32') return 'powershell.exe';
  return process.env.SHELL || 'bash';
}

export class AgentExecutor {
  private readonly io?: SocketServer;
  private readonly ptyModule: PtyModule;
  private readonly shell: string;
  private readonly sessions = new Map<string, { terminal: PtyProcess; task: AgentTask }>();

  constructor({ io, ptyModule = pty, shell = getShell() }: AgentExecutorOptions = {}) {
    this.io = io;
    this.ptyModule = ptyModule;
    this.shell = shell;
  }

  runTask(task: AgentTask) {
    const id = `${task.role}-${Date.now()}`;
    const cwd = path.resolve(task.path || process.cwd());
    const agentStatus = STATUS_BY_ROLE[task.role] || 'Thinking';

    this.emitAgentUpdate(id, task, agentStatus);

    const terminal = this.ptyModule.spawn(this.shell, [], {
      name: 'xterm-color',
      cols: 100,
      rows: 30,
      cwd,
      env: process.env,
    });

    this.sessions.set(id, { terminal, task });

    terminal.onData((data) => {
      this.io?.emit('agent:log', { id, data });
      if (/(done|completed|finished|hoan thanh|hoàn thành)/i.test(data)) {
        this.emitAgentUpdate(id, task, 'Done');
      }
    });

    terminal.onExit(({ exitCode }) => {
      this.sessions.delete(id);
      this.emitAgentUpdate(id, task, exitCode === 0 ? 'Done' : 'Failed');
    });

    terminal.write(`claude${os.EOL}`);
    setTimeout(() => terminal.write(`/model ${task.model}${os.EOL}`), 1000);
    setTimeout(() => terminal.write(`${task.instruction}${os.EOL}`), 2000);

    return { id, cwd, status: agentStatus };
  }

  stopTask(id: string): boolean {
    const session = this.sessions.get(id);
    if (!session) return false;
    session.terminal.kill();
    this.sessions.delete(id);
    return true;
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
