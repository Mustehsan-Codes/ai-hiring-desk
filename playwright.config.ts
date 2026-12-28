import { defineConfig, devices } from '@playwright/test';

const port = 3107;

// Runs against a production build made with NEXT_PUBLIC_FORMSUBMIT_ID=e2e-form, as the CI job and the README do.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, actionTimeout: 8000, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: devices['Pixel 7'] },
  ],
  webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: !process.env.CI },
});
