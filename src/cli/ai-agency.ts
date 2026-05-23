#!/usr/bin/env node
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { emitKeypressEvents } from 'node:readline';
import open from 'open';
import { startServer } from '../server.js';
import {
  getClaudeSettingsCandidates,
  mapRoleModels,
  readAgencyConfig,
  readClaudeSettings,
  writeAgencyConfig,
} from '../config/claude-settings.js';

const args = process.argv.slice(2);
const command = args[0] || 'start';
const portFlagIndex = args.indexOf('--port');
const port = portFlagIndex >= 0 ? Number(args[portFlagIndex + 1]) : Number(process.env.PORT || 5600);

if (command === 'start') {
  start().catch((error: Error) => {
    console.error('Failed to start AI Agency OS:', error.message);
    process.exit(1);
  });
} else if (command === 'config') {
  runConfig().catch((error: Error) => {
    console.error('Failed to run config flow:', error.message);
    process.exit(1);
  });
} else {
  console.error(`Unknown command: ${command}`);
  console.error('Usage: ai-agency start [--port 5600] [--no-open]');
  console.error('       ai-agency config');
  process.exit(1);
}

async function start() {
  const { server } = await startServer({ port, shouldOpen: false });
  const url = `http://localhost:${port}`;

  await showMainMenu(url, () => {
    server.close();
  });
}

async function showMainMenu(url: string, onQuit: () => void) {
  while (true) {
    const selected = await selectMenuOption('AI Agency OS', ['Open Web UI', 'Config', 'Quit']);
    if (selected === 0) {
      await open(url);
    } else if (selected === 1) {
      await runConfig();
    } else {
      console.log('Shutting down...');
      onQuit();
      process.exit(0);
    }
  }
}

async function selectMenuOption(title: string, options: string[]): Promise<number> {
  let selectedIndex = 0;
  const wasRaw = input.isRaw;

  emitKeypressEvents(input);
  if (input.isTTY) input.setRawMode(true);

  const render = () => {
    output.write('\x1Bc');
    console.log(title);
    console.log('Use Up/Down to choose, Enter to select.\n');
    options.forEach((option, index) => {
      const marker = index === selectedIndex ? '>' : ' ';
      console.log(`${marker} ${option}`);
    });
  };

  return new Promise((resolve) => {
    const onKeypress = (_text: string, key: { name?: string; ctrl?: boolean }) => {
      if (key.ctrl && key.name === 'c') {
        process.exit(130);
      }

      if (key.name === 'up') {
        selectedIndex = (selectedIndex - 1 + options.length) % options.length;
        render();
      } else if (key.name === 'down') {
        selectedIndex = (selectedIndex + 1) % options.length;
        render();
      } else if (key.name === 'return') {
        input.off('keypress', onKeypress);
        if (input.isTTY) input.setRawMode(wasRaw);
        output.write('\n');
        resolve(selectedIndex);
      }
    };

    input.on('keypress', onKeypress);
    render();
  });
}

async function runConfig(rl?: readline.Interface) {
  const existingConfig = readAgencyConfig() || loadDefaultConfig();
  const claudeSettings = readClaudeSettings({ candidates: getClaudeSettingsCandidates() });
  const prompt = rl || readline.createInterface({ input, output });

  try {
    console.log(`\nClaude settings: ${claudeSettings.path}`);
    const saved = await promptForConfig(prompt, existingConfig.roleModels);
    const configPath = writeAgencyConfig({ roleModels: saved });
    console.log(`Saved config to ${configPath}`);
  } finally {
    if (!rl) prompt.close();
  }
}

function loadDefaultConfig() {
  return { roleModels: mapRoleModels({}) };
}

async function promptForConfig(
  rl: readline.Interface,
  roleModels: Record<string, string>,
): Promise<Record<string, string>> {
  const nextRoleModels = { ...roleModels };

  while (true) {
    console.log('\nConfigured roles/departments:');
    printRoleModels(nextRoleModels);
    console.log('\n1. Edit model');
    console.log('2. Add role/department');
    console.log('3. Delete role/department');
    console.log('4. Save and return');

    const action = (await rl.question('Select config action: ')).trim();
    if (action === '1') {
      await editRoleModel(rl, nextRoleModels);
    } else if (action === '2') {
      await addRoleModel(rl, nextRoleModels);
    } else if (action === '3') {
      await deleteRoleModel(rl, nextRoleModels);
    } else if (action === '4') {
      return nextRoleModels;
    } else {
      console.log('Please choose 1, 2, 3, or 4.');
    }
  }
}

async function editRoleModel(rl: readline.Interface, roleModels: Record<string, string>) {
  const roles = Object.keys(roleModels);
  const role = await chooseRole(rl, roles, 'Select role to edit: ');
  if (!role) return;

  const current = roleModels[role] || '';
  const model = (await rl.question(`${role} model [${current}]: `)).trim();
  if (model) roleModels[role] = model;
}

async function addRoleModel(rl: readline.Interface, roleModels: Record<string, string>) {
  const role = (await rl.question('New role/department name: ')).trim();
  if (!role) return;

  const model = (await rl.question(`${role} model [sonnet]: `)).trim();
  roleModels[role] = model || 'sonnet';
}

async function deleteRoleModel(rl: readline.Interface, roleModels: Record<string, string>) {
  const role = await chooseRole(rl, Object.keys(roleModels), 'Select role to delete: ');
  if (!role) return;

  delete roleModels[role];
}

async function chooseRole(rl: readline.Interface, roles: string[], question: string) {
  roles.forEach((role, index) => console.log(`${index + 1}. ${role}`));
  const selected = Number((await rl.question(question)).trim());
  return roles[selected - 1];
}

function printRoleModels(roleModels: Record<string, string>) {
  for (const [role, model] of Object.entries(roleModels)) {
    console.log(`- ${role}: ${model}`);
  }
}
