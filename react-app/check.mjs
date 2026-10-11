import { readFile } from 'fs/promises';
import { execSync } from 'child_process';
import { resolve } from 'path';

const projDir = resolve('.');
const pkgPath = resolve(projDir, 'package.json');

readFile(pkgPath, 'utf8').then(pkgText => {
  const pkg = JSON.parse(pkgText);
  const devDeps = pkg.devDependencies || {};
  const deps = pkg.dependencies || {};
  const keys = ['typescript', 'react', 'react-dom', 'react-router-dom', '@tanstack/react-query', 'zustand', 'tailwindcss', 'tailwindcss-rtl'];
  console.log('=== DEPENDENCIES ===');
  for (const k of keys) {
    console.log(`${k}:`, devDeps[k] || deps[k] || 'NOT FOUND');
  }
  console.log();
  try {
    const version = execSync('node_modules/.bin/tsc --version', { cwd: projDir }).toString().trim();
    console.log('typescript:', version);
  } catch(e) {
    console.log('typescript: NOT FOUND');
  }
}).catch(err => console.error(err));