import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import open from 'open';
import { Server as SocketServer } from 'socket.io';
import { loadAgencyConfig, writeAgencyConfig } from './config/claude-settings.js';
import { AgentExecutor } from './executor/agent-executor.js';
import { createLeaderPlan } from './leader/planner.js';

interface StartServerOptions {
  port?: number;
  shouldOpen?: boolean;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const webRoot = path.join(__dirname, 'web');

export async function startServer({ port = 3000, shouldOpen = true }: StartServerOptions = {}) {
  const app = express();
  const server = http.createServer(app);
  const io = new SocketServer(server);
  const executor = new AgentExecutor({ io });

  app.use(express.json({ limit: '64kb' }));
  app.use('/vendor/xterm', express.static(path.join(projectRoot, 'node_modules', '@xterm', 'xterm')));
  app.use(express.static(webRoot));

  app.get('/api/config', (_req, res) => {
    try {
      res.json(loadAgencyConfig());
    } catch (error) {
      res.status(404).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/config', (req, res) => {
    try {
      const roleModels = req.body?.roleModels;
      if (!roleModels || typeof roleModels !== 'object' || Array.isArray(roleModels)) {
        return res.status(400).json({ error: 'roleModels object is required' });
      }

      const normalized = Object.fromEntries(
        Object.entries(roleModels)
          .map(([role, model]) => [role.trim(), String(model).trim()])
          .filter(([role, model]) => role && model),
      );

      const agencyConfigPath = writeAgencyConfig({ roleModels: normalized });
      res.json({ agencyConfigPath, roleModels: normalized });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/plan', async (req, res) => {
    try {
      const prompt = String(req.body?.prompt || '').trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });

      const config = safeLoadAgencyConfig();
      io.emit('leader:status', { status: 'Thinking' });
      const plan = await createLeaderPlan(prompt, { roleModels: config.roleModels });
      io.emit('leader:status', { status: 'Done' });
      res.json(plan);
    } catch (error) {
      io.emit('leader:status', { status: 'Failed' });
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/run', async (req, res) => {
    try {
      const prompt = String(req.body?.prompt || '').trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });

      const config = safeLoadAgencyConfig();
      const plan = await createLeaderPlan(prompt, { roleModels: config.roleModels });
      const sessions = executor.runTasksByPriority(plan.tasks);
      const responseSessions = sessions.map(({ id, cwd, status }) => ({ id, cwd, status }));

      res.json({ plan, sessions: responseSessions });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  await new Promise<void>((resolve) => server.listen(port, resolve));
  const url = `http://localhost:${port}`;
  console.log(`AI Agency OS running at ${url}`);
  if (shouldOpen) await open(url);
  return { app, server, io };
}

function safeLoadAgencyConfig() {
  try {
    return loadAgencyConfig();
  } catch {
    return { roleModels: { Coder: 'sonnet', Security: 'opus', Tester: 'haiku', DevOps: 'sonnet' } };
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
