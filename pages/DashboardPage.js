const { expect } = require('@playwright/test');

class DashboardPage {
  constructor(page) {
    this.page = page;

    this.automationMenu = page.getByRole('link', {
  name: 'Automation',
  exact: true,
});

    this.createButton = page
  .getByRole('heading', {
    name: /Automation Create Manage/i,
  })
  .getByLabel('Create');
  }

  async navigateToAutomation() {
    await expect(this.automationMenu).toBeVisible();
    await this.automationMenu.click();

    await expect(this.createButton).toBeVisible();
    await expect(this.createButton).toBeEnabled();
  }
async selectCreateOption(optionName) {
  await expect(this.createButton).toBeVisible();
  await expect(this.createButton).toBeEnabled();
  await this.createButton.click();

  const option = this.page
    .getByText(new RegExp(`^${optionName}`, 'i'))
    .last();

  await expect(option).toBeVisible();
  await option.click();

  if (optionName === 'Task Bot') {
    await expect(
      this.page.getByText('Create Task Bot', {
        exact: true,
      }),
    ).toBeVisible({
      timeout: 30000,
    });
  }
}
 }

module.exports = {
  DashboardPage,
};