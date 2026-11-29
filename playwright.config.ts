import { defineConfig, devices } from '@playwright/test'

const testPort = process.env.PLAYWRIGHT_TEST_PORT || '3100'
const testBaseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL || `http://localhost:${testPort}`

export default defineConfig({
  testDir: './src/test/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: testBaseUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Desktop Chrome',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `npm run start -- --port ${testPort}`,
    url: testBaseUrl,
    reuseExistingServer: !process.env.CI,
    env: {
      PORT: testPort,
      HOSTNAME: '127.0.0.1',
    },
    timeout: 120000,
  },
})
