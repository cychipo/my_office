#!/usr/bin/env node
import { startServer } from '../server.js';

const args = process.argv.slice(2);
const command = args[0] || 'start';
const shouldOpen = !args.includes('--no-open');
const portFlagIndex = args.indexOf('--port');
const port = portFlagIndex >= 0 ? Number(args[portFlagIndex + 1]) : Number(process.env.PORT || 3000);

if (command !== 'start') {
  console.error(`Unknown command: ${command}`);
  console.error('Usage: ai-agency start [--port 3000] [--no-open]');
  process.exit(1);
}

startServer({ port, shouldOpen }).catch((error: Error) => {
  console.error('Failed to start AI Agency OS:', error.message);
  process.exit(1);
});
