const socket = io();
const terminal = new Terminal({
  cursorBlink: true,
  fontFamily: 'SFMono-Regular, Menlo, monospace',
  theme: { background: '#14110f', foreground: '#fffaf0' },
});

terminal.open(document.getElementById('terminal'));
terminal.writeln('AI Agency OS ready. Submit a task to dispatch agents.');

const form = document.getElementById('task-form');
const promptInput = document.getElementById('prompt');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;

  terminal.writeln('\r\nLeader IT is analyzing...');
  setNodeStatus('Leader', 'Thinking');

  const response = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const payload = await response.json();
  if (!response.ok) {
    terminal.writeln(`\r\nError: ${payload.error}`);
    setNodeStatus('Leader', 'Failed');
    return;
  }

  terminal.writeln(`\r\nPlan created with ${payload.plan.tasks.length} task(s).`);
});

socket.on('leader:status', ({ status }) => setNodeStatus('Leader', status));
socket.on('agent:update', (agent) => setNodeStatus(agent.role, agent.status));
socket.on('agent:log', ({ id, data }) => terminal.write(`\r\n[${id}] ${data}`));

function setNodeStatus(role, status) {
  const node = document.querySelector(`[data-role="${role}"] span`);
  if (node) node.textContent = status;
}
