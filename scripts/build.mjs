#!/usr/bin/env node
// Bundles modular src/ files into a classic non-module game.js so index.html works over HTTP, GitHub Pages, and file://

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [
  'src/state.js',
  'src/audio.js',
  'src/sprites.js',
  'src/engine.js',
  'src/scenes/title.js',
  'src/scenes/wardrobe.js',
  'src/scenes/garage.js',
  'src/scenes/highway.js',
  'src/scenes/fairpark.js',
  'src/scenes/boss.js',
  'src/scenes/finale.js',
  'src/main.js',
];

let out = '(() => {\n"use strict";\n';
for (const rel of files) {
  let code = fs.readFileSync(path.join(root, rel), 'utf8');
  code = code.replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  code = code.replace(/^export\s+(?=(const|let|var|function|class|async\s+function)\b)/gm, '');
  out += `\n// === ${rel} ===\n${code}\n`;
}
out += '})();\n';

fs.writeFileSync(path.join(root, 'game.js'), out, 'utf8');
console.log(`Built game.js (${out.length} bytes)`);
