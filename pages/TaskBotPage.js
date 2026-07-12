const { expect } = require('@playwright/test');
const {
  performAndValidateApiResponse,
} = require('../utils/apiHelper');

class TaskBotPage {
  constructor(page) {
    this.page = page;

    this.nameInput = page.getByRole('textbox', {
      name: 'Name',
      exact: true,
    });

    this.descriptionInput = page.getByRole('textbox', {
      name: 'Description (optional)',
      exact: true,
    });

    this.createButton = page.getByRole('button', {
      name: 'Create & edit',
      exact: true,
    });

    this.actionsSearch = page.getByPlaceholder('Search actions');

    this.messageBoxPackage = page.getByRole('button', {
      name: /Message box/i,
    });

    this.messageBoxAction = page.getByRole('button', {
      name: 'Message box',
      exact: true,
    });

    this.messageInput = page.getByRole('textbox').nth(2);

    this.saveButton = page.getByRole('button', {
      name: 'Save',
      exact: true,
    });

    this.closeButton = page.getByRole('button', {
      name: 'Close',
      exact: true,
    });

    this.successToast = page
      .getByRole('alert')
      .or(
        page.getByText(
          /saved successfully|successfully saved|created successfully/i,
        ),
      );
  }

  async verifyCreationForm() {
    await expect(this.nameInput).toBeVisible({
      timeout: 30000,
    });

    await expect(this.descriptionInput).toBeVisible();
    await expect(this.createButton).toBeVisible();
    await expect(this.createButton).toBeEnabled();
  }

  async enterMandatoryDetails(name, description) {
    await this.nameInput.fill(name);
    await expect(this.nameInput).toHaveValue(name);

    await this.descriptionInput.fill(description);
    await expect(this.descriptionInput).toHaveValue(description);
  }

  async createTaskBot(apiFragment) {
    await expect(this.createButton).toBeVisible();
    await expect(this.createButton).toBeEnabled();

    await performAndValidateApiResponse(
      this.page,
      apiFragment,
      async () => {
        await this.createButton.click();
      },
      ['POST', 'PUT'],
    );

    await expect(this.actionsSearch).toBeVisible({
      timeout: 60000,
    });
  }

 async addMessageBox(message) {
  await expect(this.actionsSearch).toBeVisible();
  await this.actionsSearch.fill('mes');

  await expect(this.messageBoxPackage).toBeVisible({
    timeout: 30000,
  });

  await this.messageBoxPackage.click();

  await expect(this.messageBoxAction).toBeVisible({
    timeout: 30000,
  });

  await this.messageBoxAction.dblclick();

  await expect(this.messageInput).toBeVisible({
    timeout: 30000,
  });

  await this.messageInput.fill(message);

  await expect(this.messageInput).toContainText(message);
}

  async save(apiFragment) {
    await expect(this.saveButton).toBeVisible();
    await expect(this.saveButton).toBeEnabled();

    await performAndValidateApiResponse(
      this.page,
      apiFragment,
      async () => {
        await this.saveButton.click();
      },
      ['POST', 'PUT', 'PATCH'],
    );

    const toastVisible = await this.successToast
      .isVisible()
      .catch(() => false);

    if (toastVisible) {
      await expect(this.successToast).toBeVisible();
    }
  }

  async close() {
    await expect(this.closeButton).toBeVisible();
    await this.closeButton.click();
  }
}

module.exports = {
  TaskBotPage,
};