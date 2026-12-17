// Testes de ponta a ponta do site (Playwright, licença Apache-2.0).
// Rodam sozinhos no GitHub Actions a cada PR. No PC: npm ci && npx playwright install chromium && npm run testar
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./testes",
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:8080",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npx http-server -p 8080 -s -c-1",
    url: "http://localhost:8080/",
    reuseExistingServer: !process.env.CI,
  },
});
