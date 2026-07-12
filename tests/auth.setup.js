const { test: setup, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const authFile = 'playwright/.auth/user.json';

setup('authenticate Automation Anywhere user', async ({ page }) => {
  const email = process.env.AA_EMAIL;
  const password = process.env.AA_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'AA_EMAIL and AA_PASSWORD must be defined in the .env file',
    );
  }

  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.login(email, password);

  const automationMenu = page.getByRole('link', {
  name: 'Automation',
  exact: true,
});

  await expect(automationMenu).toBeVisible({
    timeout: 60000,
  });

 await page.context().storageState({
  path: authFile,
});
});