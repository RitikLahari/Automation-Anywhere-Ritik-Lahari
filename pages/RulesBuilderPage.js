const { expect } = require('@playwright/test');
const {
  performAndValidateApiResponse,
} = require('../utils/apiHelper');

class RulesBuilderPage {
  constructor(page) {
    this.page = page;

    this.frame = page
      .locator('iframe')
      .first()
      .contentFrame();

    this.addRuleButton = this.frame.getByRole('button', {
      name: 'Add rule',
      exact: true,
    });

    this.saveButton = this.frame.getByRole('button', {
      name: /^save$/i,
    });

    this.conditionCounts = new Map();
  }

  escapeRegex(value) {
    return String(value).replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&',
    );
  }

  normalizeText(value) {
    return String(value)
      .replace(/\s+/g, ' ')
      .trim();
  }

  getAllRuleCards() {
    return this.frame.locator(
      '[id^="Rule"]:visible',
    );
  }

  getRuleCard(ruleName) {
    const escapedName = this.escapeRegex(ruleName);

    return this.frame
      .locator(`#${ruleName}`)
      .or(
        this.getAllRuleCards().filter({
          hasText: new RegExp(
            `\\b${escapedName}\\b`,
            'i',
          ),
        }),
      )
      .first();
  }

  async getRuleIds() {
    const cards = this.getAllRuleCards();
    const count = await cards.count();
    const ids = [];

    for (let index = 0; index < count; index += 1) {
      const id = await cards
        .nth(index)
        .getAttribute('id');

      if (id) {
        ids.push(id);
      }
    }

    return ids;
  }

  async getRuleName(ruleCard) {
    const id = await ruleCard.getAttribute('id');

    if (id) {
      return id;
    }

    const text = this.normalizeText(
      await ruleCard.innerText(),
    );

    const match = text.match(/\bRule\s*\d+\b/i);

    if (match) {
      return match[0].replace(/\s+/g, '');
    }

    throw new Error(
      'Unable to determine generated rule name.',
    );
  }

  getDetailsButton(ruleName) {
    return this.getRuleCard(ruleName).getByRole(
      'button',
      {
        name: 'Details',
        exact: true,
      },
    );
  }

  getMoreButton(ruleName) {
    return this.getRuleCard(ruleName).getByRole(
      'button',
      {
        name: 'More',
        exact: true,
      },
    );
  }

  getAddConditionButton(ruleName) {
    return this.getRuleCard(ruleName)
      .getByRole('button', {
        name: /add condition/i,
      })
      .first();
  }

  getAddActionButton(ruleName) {
    return this.getRuleCard(ruleName)
      .getByRole('button', {
        name: /add action/i,
      })
      .first();
  }

  async getConditionArea(ruleName) {
    const addConditionButton =
      this.getAddConditionButton(ruleName);

    await expect(addConditionButton).toBeVisible({
      timeout: 30000,
    });

    const conditionArea = addConditionButton.locator(
      [
        'xpath=ancestor::div[',
        './/*[contains(@class,"rio-select-input-query")]',
        '][1]',
      ].join(''),
    );

    await expect(conditionArea).toBeVisible({
      timeout: 30000,
    });

    return conditionArea;
  }

  async getActionArea(ruleName) {
    const addActionButton =
      this.getAddActionButton(ruleName);

    await expect(addActionButton).toBeVisible({
      timeout: 30000,
    });

    const actionArea = addActionButton.locator(
      [
        'xpath=ancestor::div[',
        './/*[contains(@class,"rio-select-input-query")]',
        '][1]',
      ].join(''),
    );

    await expect(actionArea).toBeVisible({
      timeout: 30000,
    });

    return actionArea;
  }

async getConditionDropdowns(ruleName) {
  const ruleCard = this.getRuleCard(ruleName);

  await expect(ruleCard).toBeVisible({
    timeout: 30000,
  });

  const dropdowns = ruleCard.locator(
    '.rio-select-input-query:visible',
  );

  await expect(dropdowns.first()).toBeVisible({
    timeout: 30000,
  });

  return dropdowns;
}

  async getActionDropdowns(ruleName) {
    const actionArea =
      await this.getActionArea(ruleName);

    const dropdowns = actionArea.locator(
      '.rio-select-input-query:visible',
    );

    await expect(dropdowns.first()).toBeVisible({
      timeout: 30000,
    });

    return dropdowns;
  }

  async verifyAddRuleButton() {
    await expect(this.addRuleButton).toBeVisible({
      timeout: 30000,
    });

    await expect(this.addRuleButton).toBeEnabled();
  }

  async createRule(expectedRuleName) {
    await this.verifyAddRuleButton();

    const idsBefore = await this.getRuleIds();

    await this.addRuleButton.click();

    await expect
      .poll(
        async () => {
          return (await this.getRuleIds()).length;
        },
        {
          timeout: 30000,
          intervals: [500, 1000, 2000],
          message:
            'Add Rule button did not create a rule',
        },
      )
      .toBeGreaterThan(idsBefore.length);

    const idsAfter = await this.getRuleIds();

    let generatedRuleName = idsAfter.find(
      id => !idsBefore.includes(id),
    );

    if (!generatedRuleName) {
      const expectedCard =
        this.getRuleCard(expectedRuleName);

      if (
        await expectedCard
          .isVisible()
          .catch(() => false)
      ) {
        generatedRuleName = expectedRuleName;
      } else {
        generatedRuleName =
          await this.getRuleName(
            this.getAllRuleCards().last(),
          );
      }
    }

    await expect(
      this.getRuleCard(generatedRuleName),
    ).toBeVisible({
      timeout: 30000,
    });

    this.conditionCounts.set(
      generatedRuleName,
      0,
    );

    return generatedRuleName;
  }

  async expandRule(ruleName) {
    const ruleCard = this.getRuleCard(ruleName);

    await expect(ruleCard).toBeVisible({
      timeout: 30000,
    });

    const addConditionButton =
      this.getAddConditionButton(ruleName);

    const addActionButton =
      this.getAddActionButton(ruleName);

    const alreadyExpanded =
      (await addConditionButton
        .isVisible()
        .catch(() => false)) &&
      (await addActionButton
        .isVisible()
        .catch(() => false));

    if (alreadyExpanded) {
      return;
    }

    const detailsButton =
      this.getDetailsButton(ruleName);

    await expect(detailsButton).toBeVisible({
      timeout: 30000,
    });

    await expect(detailsButton).toBeEnabled();

    await detailsButton.click();

    await expect(addConditionButton).toBeVisible({
      timeout: 30000,
    });

    await expect(addActionButton).toBeVisible({
      timeout: 30000,
    });
  }

  async verifyRuleExpanded(ruleName) {
    await this.expandRule(ruleName);

    const addConditionButton =
      this.getAddConditionButton(ruleName);

    const addActionButton =
      this.getAddActionButton(ruleName);

    await expect(addConditionButton).toBeVisible({
      timeout: 30000,
    });

    await expect(addConditionButton).toBeEnabled();

    await expect(addActionButton).toBeVisible({
      timeout: 30000,
    });

    await expect(addActionButton).toBeEnabled();
  }

  async selectDropdownOption(
    dropdown,
    optionName,
  ) {
    await expect(dropdown).toBeVisible({
      timeout: 30000,
    });

    await expect(dropdown).toBeEnabled();

    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click();

    const expectedText =
      this.normalizeText(optionName);

    const elementPattern = new RegExp(
      `^${this.escapeRegex(expectedText)}` +
        '(?:\\s*-\\s*TextBox\\d+)?$',
      'i',
    );

    const optionLocators = [
      this.frame.locator(
        '.rio-select-input-dropdown-option__control:visible',
      ),
      this.frame.locator(
        '[role="option"]:visible',
      ),
    ];

    for (const options of optionLocators) {
      const count = await options.count();

      for (
        let index = 0;
        index < count;
        index += 1
      ) {
        const option = options.nth(index);

        const optionText = this.normalizeText(
          await option
            .innerText()
            .catch(() => ''),
        );

        if (!elementPattern.test(optionText)) {
          continue;
        }

        await option.scrollIntoViewIfNeeded();

        await option.click({
          force: true,
        });

        return;
      }
    }

    const availableOptions = [];

    const rioOptions = this.frame.locator(
      '.rio-select-input-dropdown-option__control:visible',
    );

    const availableCount =
      await rioOptions.count();

    for (
      let index = 0;
      index < availableCount;
      index += 1
    ) {
      availableOptions.push(
        this.normalizeText(
          await rioOptions
            .nth(index)
            .innerText()
            .catch(() => ''),
        ),
      );
    }

    throw new Error(
      `Dropdown option "${optionName}" was not found. ` +
        `Available options: ${availableOptions.join(', ')}`,
    );
  }

async addCondition(
  ruleName,
  elementName,
  conditionType,
  value,
) {
  await this.expandRule(ruleName);

  const ruleCard = this.getRuleCard(ruleName);

  await expect(ruleCard).toBeVisible({
    timeout: 30000,
  });

  const currentCount =
    this.conditionCounts.get(ruleName) ?? 0;

  if (currentCount > 0) {
    const dropdownsBefore =
      await this.getConditionDropdowns(ruleName);

    const countBefore =
      await dropdownsBefore.count();

    const addConditionButton =
      this.getAddConditionButton(ruleName);

    await expect(addConditionButton).toBeVisible({
      timeout: 30000,
    });

    await expect(addConditionButton).toBeEnabled();

    await addConditionButton.scrollIntoViewIfNeeded();
    await addConditionButton.click();

    await expect
      .poll(
        async () => {
          const dropdowns =
            await this.getConditionDropdowns(ruleName);

          return dropdowns.count();
        },
        {
          timeout: 30000,
          intervals: [500, 1000, 2000],
          message:
            'Add Condition did not create another condition row',
        },
      )
      .toBeGreaterThanOrEqual(countBefore + 2);
  }

  const dropdowns =
    await this.getConditionDropdowns(ruleName);

  const dropdownCount = await dropdowns.count();

  const elementIndex = currentCount * 2;
  const conditionIndex = elementIndex + 1;

  if (dropdownCount <= conditionIndex) {
    throw new Error(
      `Condition ${currentCount + 1} controls were not found. ` +
        `Expected indexes ${elementIndex} and ${conditionIndex}, ` +
        `but found ${dropdownCount} dropdowns.`,
    );
  }

  const elementDropdown =
    dropdowns.nth(elementIndex);

  const conditionDropdown =
    dropdowns.nth(conditionIndex);

  await expect(elementDropdown).toBeVisible({
    timeout: 30000,
  });

  await expect(conditionDropdown).toBeVisible({
    timeout: 30000,
  });

  await this.selectDropdownOption(
    elementDropdown,
    elementName,
  );

  await this.selectDropdownOption(
    conditionDropdown,
    conditionType,
  );

  if (value !== undefined) {
    const valueInputs = ruleCard.locator(
      [
        'input:visible:not(.rio-select-input-query)',
        'textarea:visible',
      ].join(', '),
    );

    const valueInput = valueInputs.last();

    await expect(valueInput).toBeVisible({
      timeout: 30000,
    });

    await expect(valueInput).toBeEditable();

    await valueInput.fill(value);

    await expect(valueInput).toHaveValue(value);
  }

  this.conditionCounts.set(
    ruleName,
    currentCount + 1,
  );
}

  async selectConditionMode(ruleName, mode) {
    await this.expandRule(ruleName);

    const conditionArea =
      await this.getConditionArea(ruleName);

    const expectedMode =
      this.normalizeText(mode);

    const exactPattern = new RegExp(
      `^${this.escapeRegex(expectedMode)}$`,
      'i',
    );

    const candidates = conditionArea.locator(
      [
        'button:visible',
        '[role="button"]:visible',
        '[role="radio"]:visible',
        '[role="tab"]:visible',
        'label:visible',
        'span:visible',
        'div:visible',
      ].join(', '),
    );

    const count = await candidates.count();

    let modeControl = null;

    for (
      let index = 0;
      index < count;
      index += 1
    ) {
      const candidate = candidates.nth(index);

      const text = this.normalizeText(
        await candidate
          .innerText()
          .catch(() => ''),
      );

      if (
        exactPattern.test(text) &&
        (await candidate
          .isVisible()
          .catch(() => false))
      ) {
        modeControl = candidate;
        break;
      }
    }

    if (!modeControl) {
      throw new Error(
        `${mode} mode was not found. ` +
          'The second condition must exist before selecting AND/OR.',
      );
    }

    await modeControl.scrollIntoViewIfNeeded();

    await modeControl.click({
      force: true,
    });

    const ariaPressed =
      await modeControl.getAttribute('aria-pressed');

    if (ariaPressed !== null) {
      await expect(modeControl).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      return;
    }

    const ariaChecked =
      await modeControl.getAttribute('aria-checked');

    if (ariaChecked !== null) {
      await expect(modeControl).toHaveAttribute(
        'aria-checked',
        'true',
      );

      return;
    }

    await expect(modeControl).toBeVisible();
  }

async addSetValueAction(
  ruleName,
  targetElement,
  value,
) {
  await this.expandRule(ruleName);

  const ruleCard = this.getRuleCard(ruleName);

  await expect(ruleCard).toBeVisible({
    timeout: 30000,
  });

  const dropdownsBefore = ruleCard.locator(
    '.rio-select-input-query:visible',
  );

  const countBefore =
    await dropdownsBefore.count();

  // The final dropdown before clicking Add action
  // is the existing action target-element dropdown.
  const targetDropdownIndex = countBefore - 1;

  const addActionButton = ruleCard
    .getByRole('button', {
      name: /add action/i,
    })
    .first();

  await expect(addActionButton).toBeVisible({
    timeout: 30000,
  });

  await expect(addActionButton).toBeEnabled();

  await addActionButton.scrollIntoViewIfNeeded();
  await addActionButton.click();

  await expect
    .poll(
      async () => {
        return ruleCard
          .locator(
            '.rio-select-input-query:visible',
          )
          .count();
      },
      {
        timeout: 30000,
        intervals: [500, 1000, 2000],
        message:
          'Add Action did not create the action-type dropdown',
      },
    )
    .toBeGreaterThan(countBefore);

  const dropdownsAfter = ruleCard.locator(
    '.rio-select-input-query:visible',
  );

  const targetDropdown = dropdownsAfter.nth(
    targetDropdownIndex,
  );

  const actionDropdown = dropdownsAfter.last();

  await this.selectDropdownOption(
    targetDropdown,
    targetElement,
  );

  await this.selectDropdownOption(
    actionDropdown,
    'Set value',
  );

  const valueInputs = ruleCard.locator(
    [
      'input:visible:not(.rio-select-input-query)',
      'textarea:visible',
    ].join(', '),
  );

  const valueInput = valueInputs.last();

  await expect(valueInput).toBeVisible({
    timeout: 30000,
  });

  await expect(valueInput).toBeEditable();

  await valueInput.fill(value);

  await expect(valueInput).toHaveValue(value);
}

  async addRuleBelow(existingRuleName) {
    const existingRuleCard =
      this.getRuleCard(existingRuleName);

    await expect(existingRuleCard).toBeVisible({
      timeout: 30000,
    });

    const idsBefore = await this.getRuleIds();

    const moreButton =
      this.getMoreButton(existingRuleName);

    await expect(moreButton).toBeVisible({
      timeout: 30000,
    });

    await expect(moreButton).toBeEnabled();

    await moreButton.click();

    const addRuleBelowButton = this.frame
      .getByRole('button', {
        name: /add rule below/i,
      })
      .last();

    await expect(addRuleBelowButton).toBeVisible({
      timeout: 30000,
    });

    await expect(addRuleBelowButton).toBeEnabled();

    await addRuleBelowButton.click();

    await expect
      .poll(
        async () => {
          return (await this.getRuleIds()).length;
        },
        {
          timeout: 30000,
          intervals: [500, 1000, 2000],
          message:
            `Add Rule Below did not create a rule below ${existingRuleName}`,
        },
      )
      .toBeGreaterThan(idsBefore.length);

    const idsAfter = await this.getRuleIds();

    const generatedRuleName = idsAfter.find(
      id => !idsBefore.includes(id),
    );

    if (!generatedRuleName) {
      throw new Error(
        `Could not detect the rule created below ${existingRuleName}`,
      );
    }

    await expect(
      this.getRuleCard(generatedRuleName),
    ).toBeVisible({
      timeout: 30000,
    });

    this.conditionCounts.set(
      generatedRuleName,
      0,
    );

    return generatedRuleName;
  }

  async verifyRuleCardControls(ruleName) {
    const ruleCard = this.getRuleCard(ruleName);

    await expect(ruleCard).toBeVisible({
      timeout: 30000,
    });

    await expect(
      this.getDetailsButton(ruleName),
    ).toBeVisible({
      timeout: 30000,
    });

    await expect(
      this.getMoreButton(ruleName),
    ).toBeVisible({
      timeout: 30000,
    });

    const editButton = ruleCard
      .getByRole('button', {
        name: /edit/i,
      })
      .or(
        ruleCard.locator(
          [
            '[aria-label*="edit" i]',
            '[title*="edit" i]',
            '[data-testid*="edit" i]',
            '[class*="edit" i]',
          ].join(', '),
        ),
      )
      .first();

    await expect(editButton).toBeVisible({
      timeout: 30000,
    });
  }

  async verifyRules(ruleNames) {
    await expect
      .poll(
        async () => {
          return (await this.getRuleIds()).length;
        },
        {
          timeout: 30000,
          intervals: [500, 1000, 2000],
          message:
            'Rule1, Rule2 and Rule3 were not all visible',
        },
      )
      .toBeGreaterThanOrEqual(ruleNames.length);

    for (const ruleName of ruleNames) {
      await expect(
        this.getRuleCard(ruleName),
      ).toBeVisible({
        timeout: 30000,
      });

      await this.verifyRuleCardControls(ruleName);
    }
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
}

module.exports = {
  RulesBuilderPage,
};