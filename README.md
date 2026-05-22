# AI Agency OS

AI Agency OS is a local CLI and Web UI for orchestrating multiple Claude Code agents across software projects. It uses a Leader IT planner to turn natural-language requests into JSON tasks, then runs each task in an isolated terminal session through `node-pty`.

## Features

- Global CLI entry: `ai-agency start`
- Express backend on `http://localhost:3000`
- Web UI with agent tree status: Leader, Coder, Tester, Security, DevOps
- Natural-language task input
- JSON task planning with OpenAI SDK when `OPENAI_API_KEY` is configured
- Local fallback planner when OpenAI is not configured
- Claude Code model mapping from Claude settings
- Realtime terminal logs via Socket.io and Xterm.js
- TypeScript backend, CLI, planner, executor, and tests

## Requirements

- Node.js 20+
- npm
- Claude Code CLI installed and logged in
- Optional: `OPENAI_API_KEY` for Leader IT planning with OpenAI

## Install

For local development:

```bash
npm install
```

To test the global CLI locally:

```bash
npm link
ai-agency start
```

## Run

Start the app without opening a browser:

```bash
npm start
```

Start through the CLI:

```bash
ai-agency start
```

Use a custom port:

```bash
ai-agency start --port 3001
```

Then open:

```text
http://localhost:3000
```

## Scripts

```bash
npm run build
npm run check
npm test
npm start
```

- `build`: compiles TypeScript into `dist/` and copies Web UI assets
- `check`: runs TypeScript type-checking
- `test`: runs TypeScript tests with `tsx`
- `start`: builds and starts the local server without opening the browser

## Project Structure

```text
bin/                     CLI shim for npm global command
scripts/                 Build helper scripts
src/cli/                 TypeScript CLI entry
src/config/              Claude Code settings reader and role-model mapping
src/executor/            node-pty task execution
src/leader/              Leader IT JSON planner
src/web/                 Static Web UI assets
tests/                   TypeScript unit tests
```

## How It Works

1. User submits a natural-language request in the Web UI.
2. Backend asks Leader IT to create a JSON plan.
3. Each task includes `role`, `model`, `path`, `instruction`, and `priority`.
4. Executor starts a pseudo-terminal in the target project path.
5. Executor runs `claude`, sends `/model <model>`, then sends the task instruction.
6. Terminal output streams to the Web UI in realtime.

## Configuration

The app tries to read Claude Code settings from common locations:

- macOS/Linux: `~/.claude/settings.json`
- macOS/Linux fallback: `~/.config/claude/settings.json`
- Windows: `%APPDATA%/Claude/settings.json`

Default role mapping:

```text
Coder    -> sonnet
Security -> opus
Tester   -> haiku
DevOps   -> sonnet
```

## Development Notes

This project intentionally keeps the MVP simple. The backend and tests use TypeScript. The browser UI is static HTML/CSS/JS to avoid adding a frontend bundler before it is needed.

## Security Note

`/api/run` can spawn local Claude Code sessions. Run this app only on trusted local machines and do not expose it directly to the public internet.
