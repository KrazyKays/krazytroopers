import { defineConfig, devices } from '@playwright/test';

// Sessions cloud : seul Chromium est préinstallé, à cet emplacement (AGENTS.md §7).
const executablePath = process.env.CLAUDE_CODE_REMOTE === 'true' ? '/opt/pw-browsers/chromium' : undefined;
// Même sous-dossier que sur GitHub Pages, pour repérer un chemin absolu qui casserait en ligne.
const url = 'http://localhost:4173/krazytroopers/';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: url, launchOptions: { executablePath } },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15'], browserName: 'chromium' } },
    { name: 'pixel', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], browserName: 'chromium' } },
  ],
  // On teste le build de production.
  webServer: {
    command: 'npm run build && npx vite preview --base /krazytroopers/ --port 4173 --strictPort',
    url,
    reuseExistingServer: !process.env.CI,
  },
});
