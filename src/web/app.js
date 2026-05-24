const translations = {
  en: {
    themeToggle: 'Switch to dark mode',
    themeToggleDark: 'Switch to light mode',
    eyebrow: 'Claude Control Room',
    heroTitle: 'A warm editorial console for coordinating Claude Code agents.',
    heroCopy: 'Assign work to Leader IT and watch Coder, Tester, Security, and DevOps run in isolated terminals in real time.',
    activePort: 'Active port',
    agentTree: 'Agent Tree',
    realtime: 'Realtime',
    dispatchTitle: 'Dispatch Workflow',
    promptLabel: 'Request',
    promptPlaceholder: 'Example: Fix the font issue in TermX and run tests...',
    chatButton: 'Chat with Leader',
    dispatchButton: 'Dispatch Agents',
    configKicker: 'Agency Settings',
    configTitle: 'Configure agent roles',
    addRoleButton: 'Add role',
    saveConfigButton: 'Save configuration',
    removeRole: 'Remove',
    rolePlaceholder: 'Role or department',
    configLoaded: 'Agent configuration loaded.',
    configSaved: 'Agent configuration saved.',
    configSaveFailed: 'Could not save configuration.',
    settingsKicker: 'AI Provider',
    settingsTitle: 'API settings',
    apiBaseUrlLabel: 'API base URL',
    apiKeyLabel: 'API key',
    plannerModelLabel: 'Planner model',
    saveDirectoryLabel: 'Save directory',
    chooseFolderButton: 'Choose folder',
    saveApiSettingsButton: 'Save API settings',
    apiSettingsSaved: 'API settings saved.',
    configEmpty: 'Add at least one role before saving.',
    terminalTitle: 'Live terminal',
    ready: 'AI Agency OS ready. Submit a task to dispatch agents.',
    analyzing: 'Leader IT is analyzing...',
    error: 'Error',
    planCreated: 'Plan created with {count} task(s).',
    statuses: { Idle: 'Idle', Thinking: 'Thinking', Coding: 'Coding', Reviewing: 'Reviewing', Testing: 'Testing', Running: 'Running', Done: 'Done', Failed: 'Failed' },
  },
  vi: {
    themeToggle: 'Chuyển sang chế độ tối',
    themeToggleDark: 'Chuyển sang chế độ sáng',
    eyebrow: 'Phòng điều phối Claude',
    heroTitle: 'Một console ấm, mang tinh thần editorial để điều phối Claude Code agents.',
    heroCopy: 'Giao việc cho Leader IT và theo dõi Coder, Tester, Security, DevOps chạy trong terminal riêng theo thời gian thực.',
    activePort: 'Cổng đang chạy',
    agentTree: 'Sơ đồ Agents',
    realtime: 'Thời gian thực',
    dispatchTitle: 'Điều phối Workflow',
    promptLabel: 'Yêu cầu',
    promptPlaceholder: 'VD: Fix lỗi font dự án TermX và chạy test...',
    chatButton: 'Chat với Leader',
    dispatchButton: 'Giao việc cho Agents',
    configKicker: 'Cấu hình Agency',

    configTitle: 'Cấu hình vị trí agent',
    addRoleButton: 'Thêm vị trí',
    saveConfigButton: 'Lưu cấu hình',
    removeRole: 'Xóa',
    rolePlaceholder: 'Vị trí hoặc phòng ban',
    configLoaded: 'Đã tải cấu hình agent.',
    configSaved: 'Đã lưu cấu hình agent.',
    configSaveFailed: 'Không thể lưu cấu hình.',
    settingsKicker: 'Nhà cung cấp AI',
    settingsTitle: 'Cấu hình API',
    apiBaseUrlLabel: 'API base URL',
    apiKeyLabel: 'API key',
    plannerModelLabel: 'Model lập kế hoạch',
    saveDirectoryLabel: 'Thư mục lưu file',
    chooseFolderButton: 'Chọn thư mục',
    saveApiSettingsButton: 'Lưu cấu hình API',
    apiSettingsSaved: 'Đã lưu cấu hình API.',
    configEmpty: 'Hãy thêm ít nhất một vị trí trước khi lưu.',
    terminalTitle: 'Terminal trực tiếp',
    ready: 'AI Agency OS sẵn sàng. Gửi yêu cầu để điều phối agents.',
    analyzing: 'Leader IT đang phân tích...',
    error: 'Lỗi',
    planCreated: 'Đã tạo plan với {count} task.',
    statuses: { Idle: 'Rảnh', Thinking: 'Đang nghĩ', Coding: 'Đang code', Reviewing: 'Đang review', Testing: 'Đang kiểm thử', Running: 'Đang chạy', Done: 'Xong', Failed: 'Lỗi' },
  },
  ja: {
    themeToggle: 'ダークモードに切り替え',
    themeToggleDark: 'ライトモードに切り替え',
    eyebrow: 'Claude コントロールルーム',
    heroTitle: 'Claude Code エージェントを統合管理する、温かみのあるエディトリアルコンソール。',
    heroCopy: 'Leader IT に依頼し、Coder、Tester、Security、DevOps が分離されたターミナルで動く様子をリアルタイムに確認できます。',
    activePort: '稼働ポート',
    agentTree: 'エージェントツリー',
    realtime: 'リアルタイム',
    dispatchTitle: 'ワークフロー実行',
    promptLabel: '依頼内容',
    promptPlaceholder: '例: TermX のフォント不具合を修正してテストを実行...',
    chatButton: 'Leader とチャット',
    dispatchButton: 'エージェントを実行',
    configKicker: 'エージェンシー設定',
    configTitle: 'エージェント役割を設定',
    addRoleButton: '役割を追加',
    saveConfigButton: '設定を保存',
    removeRole: '削除',
    rolePlaceholder: '役割または部署',
    configLoaded: 'エージェント設定を読み込みました。',
    configSaved: 'エージェント設定を保存しました。',
    configSaveFailed: '設定を保存できませんでした。',
    settingsKicker: 'AI プロバイダー',
    settingsTitle: 'API 設定',
    apiBaseUrlLabel: 'API base URL',
    apiKeyLabel: 'API key',
    plannerModelLabel: 'プランナーモデル',
    saveDirectoryLabel: '保存フォルダー',
    chooseFolderButton: 'フォルダーを選択',
    saveApiSettingsButton: 'API 設定を保存',
    apiSettingsSaved: 'API 設定を保存しました。',
    configEmpty: '保存前に少なくとも 1 つの役割を追加してください。',
    terminalTitle: 'ライブターミナル',
    ready: 'AI Agency OS の準備ができました。依頼を送信してください。',
    analyzing: 'Leader IT が分析しています...',
    error: 'エラー',
    planCreated: '{count} 件のタスクを含むプランを作成しました。',
    statuses: { Idle: '待機中', Thinking: '思考中', Coding: '実装中', Reviewing: 'レビュー中', Testing: 'テスト中', Running: '実行中', Done: '完了', Failed: '失敗' },
  },
};

const socket = io();
const terminal = new Terminal({
  cursorBlink: true,
  fontFamily: 'JetBrains Mono, SFMono-Regular, Menlo, monospace',
  theme: getTerminalTheme('light'),
});

const form = document.getElementById('task-form');
const promptInput = document.getElementById('prompt');
const dispatchAgentsButton = document.getElementById('dispatch-agents');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const languageButtons = document.querySelectorAll('[data-lang]');
const roleModelsContainer = document.getElementById('role-models');
const addRoleButton = document.getElementById('add-role');
const saveConfigButton = document.getElementById('save-config');
const configMessage = document.getElementById('config-message');
const settingsToggle = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const settingsClose = document.getElementById('settings-close');
const apiSettingsForm = document.getElementById('api-settings-form');
const apiBaseUrlInput = document.getElementById('ai-api-base-url');
const apiKeyInput = document.getElementById('ai-api-key');
const plannerModelInput = document.getElementById('ai-planner-model');
const saveDirectoryInput = document.getElementById('save-directory');
const chooseDirectoryButton = document.getElementById('choose-directory');
const settingsMessage = document.getElementById('settings-message');
const savedLanguage = localStorage.getItem('ai-agency-language') || 'en';
const savedTheme = localStorage.getItem('ai-agency-theme') || 'light';
let currentLanguage = translations[savedLanguage] ? savedLanguage : 'en';
let roleModels = {};
let apiSettings = {
  aiApiBaseUrl: 'https://api.openai.com/v1',
  aiApiKey: '',
  aiPlannerModel: 'gpt-4o-mini',
  saveDirectory: '',
};

terminal.open(document.getElementById('terminal'));
applyTheme(savedTheme);
applyLanguage(currentLanguage);
terminal.writeln(t('ready'));
loadConfig();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  await sendLeaderChat();
});

dispatchAgentsButton.addEventListener('click', dispatchAgents);

themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
});

languageButtons.forEach((button) => {
  button.addEventListener('click', () => applyLanguage(button.dataset.lang));
});

addRoleButton.addEventListener('click', () => {
  const baseName = 'New Role';
  let nextName = baseName;
  let index = 2;
  while (roleModels[nextName]) nextName = `${baseName} ${index++}`;
  roleModels[nextName] = 'sonnet';
  renderRoleModels();
});

saveConfigButton.addEventListener('click', saveConfig);
settingsToggle.addEventListener('click', openSettingsModal);
settingsClose.addEventListener('click', closeSettingsModal);
settingsModal.addEventListener('click', (event) => {
  if (event.target === settingsModal) closeSettingsModal();
});
chooseDirectoryButton.addEventListener('click', chooseSaveDirectory);
apiSettingsForm.addEventListener('submit', saveApiSettings);

socket.on('leader:status', ({ status }) => setNodeStatus('Leader', status));
socket.on('agent:update', (agent) => setNodeStatus(agent.role, agent.status));
socket.on('agent:log', ({ id, data }) => terminal.write(`\r\n[${id}] ${data}`));

async function sendLeaderChat() {
  const prompt = promptInput.value.trim();
  if (!prompt) return;

  terminal.writeln(`\r\n${t('analyzing')}`);
  setNodeStatus('Leader', 'Thinking');

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const payload = await response.json();
  if (!response.ok) {
    terminal.writeln(`\r\n${t('error')}: ${payload.error}`);
    setNodeStatus('Leader', 'Failed');
    return;
  }

  writeTerminalBlock('Leader IT', payload.message);
  setNodeStatus('Leader', 'Done');
}

async function dispatchAgents() {
  const prompt = promptInput.value.trim();
  if (!prompt) return;

  terminal.writeln(`\r\n${t('analyzing')}`);
  setNodeStatus('Leader', 'Thinking');

  const response = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const payload = await response.json();
  if (!response.ok) {
    terminal.writeln(`\r\n${t('error')}: ${payload.error}`);
    setNodeStatus('Leader', 'Failed');
    return;
  }

  terminal.writeln(`\r\n${t('planCreated', { count: payload.plan.tasks.length })}`);
}

async function loadConfig() {
  try {
    const response = await fetch('/api/config');
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || t('error'));
    roleModels = payload.roleModels || {};
    apiSettings = {
      aiApiBaseUrl: payload.aiApiBaseUrl || apiSettings.aiApiBaseUrl,
      aiApiKey: payload.aiApiKey || '',
      aiPlannerModel: payload.aiPlannerModel || apiSettings.aiPlannerModel,
      saveDirectory: payload.saveDirectory || apiSettings.saveDirectory || '',
    };
    populateApiSettings();
    renderRoleModels();
    setConfigMessage(t('configLoaded'), 'success');
  } catch (error) {
    setConfigMessage(`${t('error')}: ${error.message}`, 'error');
  }
}

async function saveConfig() {
  const normalized = collectRoleModels();
  if (!Object.keys(normalized).length) {
    setConfigMessage(t('configEmpty'), 'error');
    return;
  }

  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleModels: normalized, ...apiSettings }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || t('configSaveFailed'));
    roleModels = payload.roleModels || normalized;
    renderRoleModels();
    setConfigMessage(t('configSaved'), 'success');
  } catch (error) {
    setConfigMessage(`${t('configSaveFailed')} ${error.message}`, 'error');
  }
}

function openSettingsModal() {
  populateApiSettings();
  settingsMessage.textContent = '';
  settingsModal.hidden = false;
  apiBaseUrlInput.focus();
}

function closeSettingsModal() {
  settingsModal.hidden = true;
}

function populateApiSettings() {
  apiBaseUrlInput.value = apiSettings.aiApiBaseUrl || '';
  apiKeyInput.value = apiSettings.aiApiKey || '';
  plannerModelInput.value = apiSettings.aiPlannerModel || '';
  saveDirectoryInput.value = apiSettings.saveDirectory || '';
}

async function chooseSaveDirectory() {
  chooseDirectoryButton.disabled = true;
  settingsMessage.textContent = '';

  try {
    const response = await fetch('/api/select-directory', { method: 'POST' });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || t('error'));
    saveDirectoryInput.value = payload.directory || '';
  } catch (error) {
    settingsMessage.textContent = `${t('error')}: ${error.message}`;
    settingsMessage.className = 'config-message error';
  } finally {
    chooseDirectoryButton.disabled = false;
  }
}

async function saveApiSettings(event) {
  event.preventDefault();
  const normalized = collectRoleModels();
  apiSettings = {
    aiApiBaseUrl: apiBaseUrlInput.value.trim(),
    aiApiKey: apiKeyInput.value.trim(),
    aiPlannerModel: plannerModelInput.value.trim(),
    saveDirectory: saveDirectoryInput.value.trim(),
  };

  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleModels: normalized, ...apiSettings }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || t('configSaveFailed'));
    roleModels = payload.roleModels || normalized;
    apiSettings = {
      aiApiBaseUrl: payload.aiApiBaseUrl || apiSettings.aiApiBaseUrl,
      aiApiKey: payload.aiApiKey || apiSettings.aiApiKey,
      aiPlannerModel: payload.aiPlannerModel || apiSettings.aiPlannerModel,
      saveDirectory: payload.saveDirectory || apiSettings.saveDirectory || '',
    };
    renderRoleModels();
    setConfigMessage(t('configSaved'), 'success');
    settingsMessage.textContent = t('apiSettingsSaved');
    settingsMessage.className = 'config-message success';
  } catch (error) {
    settingsMessage.textContent = `${t('configSaveFailed')} ${error.message}`;
    settingsMessage.className = 'config-message error';
  }
}
function collectRoleModels() {
  const nextRoleModels = {};
  roleModelsContainer.querySelectorAll('.role-row').forEach((row) => {
    const role = row.querySelector('[data-role-input]').value.trim();
    const model = row.querySelector('[data-model-input]').value.trim();
    if (role && model) nextRoleModels[role] = model;
  });
  return nextRoleModels;
}

function renderRoleModels() {
  roleModelsContainer.innerHTML = '';
  Object.entries(roleModels).forEach(([role, model]) => {
    roleModelsContainer.appendChild(createRoleRow(role, model));
  });
}

function createRoleRow(role, model) {
  const row = document.createElement('div');
  row.className = 'role-row';

  const roleInput = document.createElement('input');
  roleInput.value = role;
  roleInput.placeholder = t('rolePlaceholder');
  roleInput.dataset.roleInput = 'true';

  const modelInput = document.createElement('input');
  modelInput.value = model;
  modelInput.placeholder = 'sonnet';
  modelInput.dataset.modelInput = 'true';

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove-role';
  removeButton.textContent = t('removeRole');
  removeButton.addEventListener('click', () => row.remove());

  row.append(roleInput, modelInput, removeButton);
  return row;
}

function setConfigMessage(message, type) {
  configMessage.textContent = message;
  configMessage.className = `config-message ${type || ''}`.trim();
}

function applyLanguage(language) {
  currentLanguage = translations[language] ? language : 'en';
  localStorage.setItem('ai-agency-language', currentLanguage);
  document.documentElement.lang = currentLanguage;

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });

  languageButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.lang === currentLanguage);
  });

  document.querySelectorAll('[data-status-key]').forEach((node) => {
    node.textContent = translateStatus(node.dataset.statusKey);
  });

  if (roleModelsContainer) renderRoleModels();
  if (configMessage && configMessage.textContent) configMessage.textContent = '';
  updateThemeToggleLabel();
}

function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  document.body.dataset.theme = nextTheme;
  terminal.options.theme = getTerminalTheme(nextTheme);
  localStorage.setItem('ai-agency-theme', nextTheme);
  updateThemeToggleLabel();
}

function getTerminalTheme(theme) {
  return theme === 'dark'
    ? { background: '#1f1e1b', foreground: '#faf9f5', cursor: '#cc785c' }
    : { background: '#faf9f5', foreground: '#141413', cursor: '#cc785c' };
}

function updateThemeToggleLabel() {
  if (!themeToggle || !themeIcon) return;
  const isDark = document.body.dataset.theme === 'dark';
  themeIcon.textContent = isDark ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', isDark ? t('themeToggle') : t('themeToggleDark'));
  themeToggle.setAttribute('title', isDark ? t('themeToggle') : t('themeToggleDark'));
}

function setNodeStatus(role, status) {
  const node = document.querySelector(`[data-role="${role}"] .node-status`);
  if (!node) return;

  node.dataset.statusKey = status;
  node.textContent = translateStatus(status);
  setConnectorStatus(role, status);
}

function setConnectorStatus(role, status) {
  const line = document.querySelector(`[data-line-role="${role}"]`);
  if (!line) return;

  line.classList.toggle('active', ['Thinking', 'Coding', 'Reviewing', 'Testing', 'Running'].includes(status));
}

function writeTerminalBlock(label, message) {
  const text = String(message || '').trim();
  terminal.writeln(`\r\n${label}:`);
  if (!text) return;

  text.split(/\r?\n/).forEach((line) => {
    terminal.writeln(line.trimEnd());
  });
}

function translateStatus(status) {
  return translations[currentLanguage].statuses[status] || status;
}

function t(key, values = {}) {
  let text = translations[currentLanguage][key] || translations.en[key] || key;
  for (const [name, value] of Object.entries(values)) {
    text = text.replace(`{${name}}`, value);
  }
  return text;
}
