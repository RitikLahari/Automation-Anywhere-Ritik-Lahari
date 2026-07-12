const { expect } = require('@playwright/test');
const {
  performAndValidateApiResponse,
} = require('../utils/apiHelper');

class FormBuilderPage {
  constructor(page) {
    this.page = page;

    this.formNameInput = page.getByRole('textbox', {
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

    this.frame = page
      .locator('iframe')
      .first()
      .contentFrame();

    this.textboxElement = this.frame.getByRole('button', {
      name: /Text Box/i,
    });

    this.unconfiguredTextboxes = this.frame.getByRole(
      'textbox',
      {
        name: 'TextBox',
        exact: true,
      },
    );

    this.labelInput = this.frame.getByRole('textbox', {
      name: 'Element label',
      exact: true,
    });

    this.defaultValueInput = this.frame.getByRole(
      'textbox',
      {
        name: 'Default value',
        exact: true,
      },
    );

    this.minLengthInput = this.frame.getByRole(
      'textbox',
      {
        name: 'Min',
        exact: true,
      },
    );

    this.maxLengthInput = this.frame.getByRole(
      'textbox',
      {
        name: 'Max',
        exact: true,
      },
    );

    this.hintInput = this.frame.getByRole('textbox', {
      name: 'Hint below field',
      exact: true,
    });

    this.tooltipInput = this.frame.locator(
      'textarea[name="toolTip"]',
    );

    this.rulesTab = this.frame
      .getByRole('tab')
      .filter({
        hasText: /form rules/i,
      })
      .or(this.frame.getByRole('tab').last());

    this.saveButton = this.frame.getByRole('button', {
      name: /^save$/i,
    });
  }

  async verifyCreationForm() {
    await expect(this.formNameInput).toBeVisible({
      timeout: 30000,
    });

    await expect(this.descriptionInput).toBeVisible({
      timeout: 30000,
    });

    await expect(this.createButton).toBeVisible({
      timeout: 30000,
    });

    await expect(this.createButton).toBeEnabled();
  }

  async createForm(name, apiFragment) {
    await this.verifyCreationForm();

    await this.formNameInput.fill(name);

    await expect(this.formNameInput).toHaveValue(name);

    await performAndValidateApiResponse(
      this.page,
      apiFragment,
      async () => {
        await this.createButton.click();
      },
      ['POST', 'PUT'],
    );

    await expect(this.textboxElement).toBeVisible({
      timeout: 60000,
    });
  }

  async verifyTextboxCount(expectedCount) {
    await expect
      .poll(
        async () => {
          return await this.unconfiguredTextboxes.count();
        },
        {
          timeout: 120000,
          intervals: [500, 1000, 2000],
          message:
            `Expected ${expectedCount} manually added textboxes`,
        },
      )
      .toBe(expectedCount);
  }

  async selectNextUnconfiguredTextbox() {
    const textbox =
      this.unconfiguredTextboxes.first();

    await expect(textbox).toBeVisible({
      timeout: 60000,
    });

    await textbox.scrollIntoViewIfNeeded();

    await textbox.click();

    await expect(this.labelInput).toBeVisible({
      timeout: 30000,
    });
  }

  async configureSelectedTextbox(data) {
    await expect(this.labelInput).toBeVisible({
      timeout: 30000,
    });

    await this.labelInput.fill(data.label);

    await expect(this.labelInput).toHaveValue(
      data.label,
    );

    await this.defaultValueInput.fill(
      data.defaultValue,
    );

    await expect(
      this.defaultValueInput,
    ).toHaveValue(data.defaultValue);

    await this.minLengthInput.fill(data.minLength);

    await expect(this.minLengthInput).toHaveValue(
      data.minLength,
    );

    await this.maxLengthInput.fill(data.maxLength);

    await expect(this.maxLengthInput).toHaveValue(
      data.maxLength,
    );

    await this.hintInput.scrollIntoViewIfNeeded();

    await expect(this.hintInput).toBeVisible({
      timeout: 30000,
    });

    await this.hintInput.fill(data.hint);

    await expect(this.hintInput).toHaveValue(
      data.hint,
    );

    await this.tooltipInput.scrollIntoViewIfNeeded();

    await expect(this.tooltipInput).toBeVisible({
      timeout: 30000,
    });

    await this.tooltipInput.fill(data.tooltip);

    await expect(this.tooltipInput).toHaveValue(
      data.tooltip,
    );
  }

  async verifyConfiguredTextbox(label) {
    const textbox = this.frame.getByRole('textbox', {
      name: label,
      exact: true,
    });

    await expect(textbox).toBeVisible({
      timeout: 30000,
    });
  }

  async save(apiFragment) {
    await expect(this.saveButton).toBeVisible({
      timeout: 30000,
    });

    await expect(this.saveButton).toBeEnabled();

    await performAndValidateApiResponse(
      this.page,
      apiFragment,
      async () => {
        await this.saveButton.click();
      },
      ['POST', 'PUT', 'PATCH'],
    );
  }

  async openRulesTab() {
    await expect(this.rulesTab).toBeVisible({
      timeout: 60000,
    });

    await this.rulesTab.click();

    await expect(
      this.frame.getByRole('button', {
        name: /add rule/i,
      }),
    ).toBeVisible({
      timeout: 30000,
    });
  }
}

module.exports = {
  FormBuilderPage,
};