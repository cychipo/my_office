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
    dispatchButton: 'Dispatch Agents',
    ready: 'AI Agency OS ready. Submit a task to dispatch agents.',
    analyzing: 'Leader IT is analyzing...',
    error: 'Error',
    planCreated: 'Plan created with {count} task(s).',
    statuses: {
      Idle: 'Idle',
      Thinking: 'Thinking',
      Coding: 'Coding',
      Reviewing: 'Reviewing',
      Done: 'Done',
      Failed: 'Failed',
    },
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
    dispatchButton: 'Giao việc cho Agents',
    ready: 'AI Agency OS sẵn sàng. Gửi yêu cầu để điều phối agents.',
    analyzing: 'Leader IT đang phân tích...',
    error: 'Lỗi',
    planCreated: 'Đã tạo plan với {count} task.',
    statuses: {
      Idle: 'Rảnh',
      Thinking: 'Đang nghĩ',
      Coding: 'Đang code',
      Reviewing: 'Đang review',
      Done: 'Xong',
      Failed: 'Lỗi',
    },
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
    dispatchButton: 'エージェントを実行',
    ready: 'AI Agency OS の準備ができました。依頼を送信してください。',
    analyzing: 'Leader IT が分析しています...',
    error: 'エラー',
    planCreated: '{count} 件のタスクを含むプランを作成しました。',
    statuses: {
      Idle: '待機中',
      Thinking: '思考中',
      Coding: '実装中',
      Reviewing: 'レビュー中',
      Done: '完了',
      Failed: '失敗',
    },
  },
};

const socket = io();
const terminal = new Terminal({
  cursorBlink: true,
  fontFamily: 'JetBrains Mono, SFMono-Regular, Menlo, monospace',
  theme: { background: '#181715', foreground: '#faf9f5', cursor: '#cc785c' },
});

const form = document.getElementById('task-form');
const promptInput = document.getElementById('prompt');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const languageButtons = document.querySelectorAll('[data-lang]');
const savedLanguage = localStorage.getItem('ai-agency-language') || 'en';
const savedTheme = localStorage.getItem('ai-agency-theme') || 'light';
let currentLanguage = translations[savedLanguage] ? savedLanguage : 'en';

terminal.open(document.getElementById('terminal'));
applyTheme(savedTheme);
applyLanguage(currentLanguage);
terminal.writeln(t('ready'));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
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
});

themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
});

languageButtons.forEach((button) => {
  button.addEventListener('click', () => applyLanguage(button.dataset.lang));
});

socket.on('leader:status', ({ status }) => setNodeStatus('Leader', status));
socket.on('agent:update', (agent) => setNodeStatus(agent.role, agent.status));
socket.on('agent:log', ({ id, data }) => terminal.write(`\r\n[${id}] ${data}`));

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

  updateThemeToggleLabel();
}

function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  document.body.dataset.theme = nextTheme;
  localStorage.setItem('ai-agency-theme', nextTheme);
  updateThemeToggleLabel();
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
