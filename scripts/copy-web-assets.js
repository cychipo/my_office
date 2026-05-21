import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('src/web');
const target = path.resolve('dist/web');

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });
fs.cpSync(source, target, { recursive: true });
