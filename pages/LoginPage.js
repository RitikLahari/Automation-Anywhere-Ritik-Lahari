const { expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;

    this.emailInput = page.getByRole('textbox', {
      name: 'Username',
      exact: true,
    });

    this.passwordInput = page.locator('input[type="password"]');

    this.loginButton = page.getByRole('button', {
      name: /log in/i,
    });
  }

  async open() {
    await this.page.goto('/');
  }

  async login(email, password) {
    await expect(this.emailInput).toBeVisible();
    await this.emailInput.fill(email);
    await expect(this.emailInput).toHaveValue(email);

    await expect(this.passwordInput).toBeVisible();
    await this.passwordInput.fill(password);

    await expect(this.loginButton).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
    await this.loginButton.click();
  }
}

module.exports = {
  LoginPage,
};