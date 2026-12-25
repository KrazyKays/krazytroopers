import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';

// Version affichée dans le jeu : hash court du commit (pas de console sur téléphone).
function shortCommit(): string {
  try {
    return execSync('git rev-parse --short=7 HEAD').toString().trim();
  } catch {
    return process.env.GITHUB_SHA?.slice(0, 7) ?? 'dev';
  }
}

// Base relative : fonctionne sur GitHub Pages quel que soit le nom du dépôt.
export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(shortCommit()) },
  build: { target: 'es2022' },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
