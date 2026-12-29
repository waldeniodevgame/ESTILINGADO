import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT_TESTE || 4199);

export default defineConfig({
  testDir: './tests/partida',
  timeout: 180_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1280, height: 900 },
    actionTimeout: 5_000,
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node tools/gordon-server.mjs',
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
  },
});
