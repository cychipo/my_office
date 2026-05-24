import express from 'express';
import { execFile } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import open from 'open';
import { Server as SocketServer } from 'socket.io';
import { AI_API_BASE_URL, AI_PLANNER_MODEL } from './config/ai-api-constants.js';
import { loadAgencyConfig, writeAgencyConfig } from './config/claude-settings.js';
import { AgentExecutor } from './executor/agent-executor.js';
import { createLeaderChat, createLeaderPlan } from './leader/planner.js';

interface StartServerOptions {
  port?: number;
  shouldOpen?: boolean;
}

const execFileAsync = promisify(execFile);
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
      const currentConfig = safeLoadAgencyConfig();
      const nextConfig = {
        roleModels: normalized,
        aiApiBaseUrl: getOptionalString(req.body, 'aiApiBaseUrl', currentConfig.aiApiBaseUrl),
        aiApiKey: getOptionalString(req.body, 'aiApiKey', currentConfig.aiApiKey),
        aiPlannerModel: getOptionalString(req.body, 'aiPlannerModel', currentConfig.aiPlannerModel),
        saveDirectory: getOptionalString(req.body, 'saveDirectory', currentConfig.saveDirectory),
      };

      const agencyConfigPath = writeAgencyConfig(nextConfig);
      res.json({ agencyConfigPath, ...nextConfig });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/select-directory', async (_req, res) => {
    try {
      const directory = await selectDirectory();
      if (!directory) return res.status(400).json({ error: 'No directory selected' });
      res.json({ directory });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const prompt = String(req.body?.prompt || '').trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });

      const config = safeLoadAgencyConfig();
      io.emit('leader:status', { status: 'Thinking' });
      const message = await createLeaderChat(prompt, {
        apiKey: config.aiApiKey,
        apiBaseUrl: config.aiApiBaseUrl,
        model: config.aiPlannerModel,
      });
      io.emit('leader:status', { status: 'Done' });
      res.json({ message });
    } catch (error) {
      console.error('Leader IT chat failed:', getErrorMessage(error));
      io.emit('leader:status', { status: 'Failed' });
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/plan', async (req, res) => {
    try {
      const prompt = String(req.body?.prompt || '').trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });

      const config = safeLoadAgencyConfig();
      io.emit('leader:status', { status: 'Thinking' });
      const plan = await createLeaderPlan(prompt, {
        apiKey: config.aiApiKey,
        apiBaseUrl: config.aiApiBaseUrl,
        model: config.aiPlannerModel,
        roleModels: config.roleModels,
      });
      io.emit('leader:status', { status: 'Done' });
      res.json(plan);
    } catch (error) {
      console.error('Leader IT plan failed:', getErrorMessage(error));
      io.emit('leader:status', { status: 'Failed' });
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/run', async (req, res) => {
    try {
      const prompt = String(req.body?.prompt || '').trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });

      const config = safeLoadAgencyConfig();
      const plan = await createLeaderPlan(prompt, {
        apiKey: config.aiApiKey,
        apiBaseUrl: config.aiApiBaseUrl,
        model: config.aiPlannerModel,
        roleModels: config.roleModels,
      });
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
    return {
      roleModels: { Coder: 'sonnet', Security: 'opus', Tester: 'haiku', DevOps: 'sonnet' },
      aiApiBaseUrl: AI_API_BASE_URL,
      aiApiKey: process.env.OPENAI_API_KEY || '',
      aiPlannerModel: AI_PLANNER_MODEL,
      saveDirectory: process.cwd(),
    };
  }
}

async function selectDirectory(): Promise<string> {
  if (process.platform === 'darwin') return selectDirectoryMacos();
  if (process.platform === 'win32') return selectDirectoryWindows();
  return selectDirectoryLinux();
}

async function selectDirectoryMacos(): Promise<string> {
  const script = 'POSIX path of (choose folder with prompt "Choose AI Agency save folder")';
  const { stdout } = await execFileAsync('osascript', ['-e', script]);
  return stdout.trim();
}

async function selectDirectoryWindows(): Promise<string> {
  const script = [
    'Add-Type -AssemblyName System.Windows.Forms',
    '$dialog = New-Object System.Windows.Forms.FolderBrowserDialog',
    '$dialog.Description = "Choose AI Agency save folder"',
    'if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { $dialog.SelectedPath }',
  ].join('; ');
  const { stdout } = await execFileAsync('powershell.exe', ['-NoProfile', '-STA', '-Command', script]);
  return stdout.trim();
}

async function selectDirectoryLinux(): Promise<string> {
  if (await commandExists('zenity')) {
    const { stdout } = await execFileAsync('zenity', ['--file-selection', '--directory', '--title=Choose AI Agency save folder']);
    return stdout.trim();
  }

  if (await commandExists('kdialog')) {
    const { stdout } = await execFileAsync('kdialog', ['--getexistingdirectory', process.cwd(), 'Choose AI Agency save folder']);
    return stdout.trim();
  }

  throw new Error('Native folder picker requires zenity or kdialog on Linux.');
}

async function commandExists(command: string): Promise<boolean> {
  try {
    await execFileAsync('which', [command]);
    return true;
  } catch {
    return false;
  }
}

function getOptionalString(source: unknown, key: string, fallback: string): string {
  if (!source || typeof source !== 'object' || !(key in source)) return fallback;
  return String((source as Record<string, unknown>)[key] || '').trim();
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
