import OpenAI from 'openai';
import { AI_API_BASE_URL, AI_PLANNER_MODEL } from '../config/ai-api-constants.js';
import type { RoleModels } from '../config/claude-settings.js';

export interface ProjectReference {
  keyword: string;
  path: string;
}

export interface AgentTask {
  role: string;
  model: string;
  path: string;
  instruction: string;
  priority: number;
}

export interface LeaderPlan {
  tasks: AgentTask[];
}

interface PlannerOptions {
  apiKey?: string;
  apiBaseUrl?: string;
  model?: string;
  projects?: ProjectReference[];
  roleModels?: RoleModels;
}

const DEFAULT_PROJECTS: ProjectReference[] = [
  { keyword: 'my_office', path: process.cwd() },
  { keyword: 'current', path: process.cwd() },
];

const ROLE_BY_KEYWORD = [
  { match: /security|audit|vulnerability|bao mat|bảo mật/i, role: 'Security' },
  { match: /test|spec|kiem thu|kiểm thử/i, role: 'Tester' },
  { match: /deploy|ci|docker|devops/i, role: 'DevOps' },
];

export function createFallbackPlan(prompt: string, { projects = DEFAULT_PROJECTS, roleModels = {} }: PlannerOptions = {}): LeaderPlan {
  const project = findProject(prompt, projects);
  const role = ROLE_BY_KEYWORD.find((item) => item.match.test(prompt))?.role || 'Coder';

  return {
    tasks: [normalizeTask({ role, model: roleModels[role], path: project.path, instruction: prompt, priority: 1 }, { roleModels, projects })],
  };
}

export async function createLeaderChat(prompt: string, options: PlannerOptions = {}): Promise<string> {
  const { apiKey = process.env.OPENAI_API_KEY, apiBaseUrl = AI_API_BASE_URL } = options;
  if (!apiKey) throw new Error('AI API key is required for chat mode. Configure it in Settings.');

  const client = new OpenAI({ apiKey, baseURL: apiBaseUrl });
  const response = await client.chat.completions.create({
    model: options.model || AI_PLANNER_MODEL,
    messages: [
      { role: 'system', content: 'You are Leader IT, a concise local AI Agency assistant. Answer normal chat directly. Do not create workflow plans unless asked.' },
      { role: 'user', content: prompt },
    ],
  });

  return extractPlannerContent(response);
}

export async function createLeaderPlan(prompt: string, options: PlannerOptions = {}): Promise<LeaderPlan> {
  const { apiKey = process.env.OPENAI_API_KEY, apiBaseUrl = AI_API_BASE_URL, roleModels = {}, projects = DEFAULT_PROJECTS } = options;

  if (!apiKey) {
    return createFallbackPlan(prompt, { projects, roleModels });
  }

  const client = new OpenAI({ apiKey, baseURL: apiBaseUrl });
  const response = await client.chat.completions.create({
    model: options.model || AI_PLANNER_MODEL,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: [
          'You are Leader IT, a JSON router for local Claude Code agents.',
          'Return only JSON with shape: { "tasks": [{ "role", "model", "path", "instruction", "priority" }] }.',
          `Available role models: ${JSON.stringify(roleModels)}.`,
          `Known projects: ${JSON.stringify(projects)}.`,
        ].join('\n'),
      },
      { role: 'user', content: prompt },
    ],
  });

  const content = extractPlannerContent(response);
  const parsed = parsePlannerJson(content);
  return normalizePlan(parsed, { roleModels, projects, fallbackInstruction: prompt });
}

function extractPlannerContent(response: unknown): string {
  const choices = (response as { choices?: Array<{ message?: { content?: unknown } }> }).choices;
  const content = choices?.[0]?.message?.content;
  if (typeof content === 'string' && content.trim()) return content;

  throw new Error(
    'Leader IT AI response is not OpenAI-compatible: expected choices[0].message.content. Check API base URL, model, and provider chat/completions support.',
  );
}

function parsePlannerJson(content: string): Partial<LeaderPlan> {
  try {
    return JSON.parse(content) as Partial<LeaderPlan>;
  } catch (error) {
    throw new Error(`Leader IT returned invalid JSON: ${error instanceof Error ? error.message : 'Unknown parse error'}`);
  }
}

export function normalizePlan(
  plan: Partial<LeaderPlan>,
  { roleModels = {}, projects = DEFAULT_PROJECTS, fallbackInstruction = '' }: PlannerOptions & { fallbackInstruction?: string } = {},
): LeaderPlan {
  if (!Array.isArray(plan.tasks)) throw new Error('Leader IT returned invalid plan: tasks must be an array.');
  const tasks = plan.tasks.map((task) => normalizeTask({ ...task, instruction: task.instruction || fallbackInstruction }, { roleModels, projects }));
  if (!tasks.length) throw new Error('Leader IT returned invalid plan: tasks cannot be empty.');
  return { tasks };
}

function normalizeTask(task: Partial<AgentTask>, { roleModels = {}, projects = DEFAULT_PROJECTS }: PlannerOptions): AgentTask {
  const role = String(task.role || 'Coder').trim() || 'Coder';
  const project = task.path ? { path: String(task.path) } : findProject(String(task.instruction || ''), projects);
  const instruction = String(task.instruction || '').trim();
  if (!instruction) throw new Error('Leader IT returned invalid plan: instruction is required.');

  return {
    role,
    model: String(task.model || roleModels[role] || 'sonnet').trim(),
    path: project.path,
    instruction,
    priority: Number.isFinite(Number(task.priority)) ? Number(task.priority) : 1,
  };
}

function findProject(prompt: string, projects: ProjectReference[]): ProjectReference {
  const lowerPrompt = prompt.toLowerCase();
  return projects.find((item) => lowerPrompt.includes(item.keyword.toLowerCase())) || projects[0] || { keyword: 'current', path: process.cwd() };
}
