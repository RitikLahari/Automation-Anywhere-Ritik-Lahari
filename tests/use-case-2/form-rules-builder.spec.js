const { test, expect } = require('@playwright/test');

const {
  DashboardPage,
} = require('../../pages/DashboardPage');

const {
  FormBuilderPage,
} = require('../../pages/FormBuilderPage');

const {
  RulesBuilderPage,
} = require('../../pages/RulesBuilderPage');

const {
  formData,
} = require('../../test-data/testData');

const {
  uniqueName,
} = require('../../utils/uniqueData');

test.describe(
  'Use Case 2 - Form Rules Builder',
  {
    tag: ['@ui', '@usecase2', '@form', '@rules'],
  },
  () => {
    test(
      'should configure two textboxes and persist three form rules',
      async ({ page }) => {
        test.setTimeout(300000);

        const formName = uniqueName(
          'PW_Rules_Form',
        );

        let rule1Name;
        let rule2Name;
        let rule3Name;

        const dashboardPage =
          new DashboardPage(page);

        const formBuilderPage =
          new FormBuilderPage(page);

        const rulesBuilderPage =
          new RulesBuilderPage(page);

        await test.step(
          'Navigate to Automation',
          async () => {
            await page.goto('/');

            await dashboardPage.navigateToAutomation();
          },
        );

        await test.step(
          'Create a new Form',
          async () => {
            await dashboardPage.selectCreateOption(
              'Form',
            );

            await formBuilderPage.createForm(
              formName,
              process.env.FORM_CREATE_API_FRAGMENT,
            );
          },
        );

        await test.step(
          'Manually add two textboxes',
          async () => {
            console.log(
              'Drag two Text Box elements onto the canvas, then resume the test.',
            );

            await page.pause();

            await formBuilderPage.verifyTextboxCount(2);
          },
        );

        await test.step(
          'Configure the first textbox',
          async () => {
            await formBuilderPage
              .selectNextUnconfiguredTextbox();

            await formBuilderPage
              .configureSelectedTextbox(
                formData.firstTextbox,
              );

            await formBuilderPage
              .verifyConfiguredTextbox(
                formData.firstTextbox.label,
              );
          },
        );

        await test.step(
          'Configure the second textbox',
          async () => {
            await formBuilderPage
              .selectNextUnconfiguredTextbox();

            await formBuilderPage
              .configureSelectedTextbox(
                formData.secondTextbox,
              );

            await formBuilderPage
              .verifyConfiguredTextbox(
                formData.secondTextbox.label,
              );
          },
        );

        await test.step(
          'Save the form and open Rules tab',
          async () => {
            await formBuilderPage.save(
              process.env.FORM_SAVE_API_FRAGMENT,
            );

            await formBuilderPage.openRulesTab();
          },
        );

        await test.step(
          'Create Rule1 and verify expanded mode',
          async () => {
            await rulesBuilderPage
              .verifyAddRuleButton();

            rule1Name =
              await rulesBuilderPage.createRule(
                formData.rules.rule1,
              );

            await rulesBuilderPage
              .verifyRuleExpanded(rule1Name);
          },
        );

        // await test.step(
        //   'Add Is not empty condition',
        //   async () => {
        //     await rulesBuilderPage.addCondition(
        //       rule1Name,
        //       formData.firstTextbox.label,
        //       'Is not empty',
        //     );
        //   },
        // );

        // await test.step(
        //   'Add Contains condition',
        //   async () => {
        //     await rulesBuilderPage.addCondition(
        //       rule1Name,
        //       formData.firstTextbox.label,
        //       'Contains',
        //       'Ritik',
        //     );
        //   },
        // );

        // await test.step(
        //   'Select AND condition mode',
        //   async () => {
        //     await rulesBuilderPage
        //       .selectConditionMode(
        //         rule1Name,
        //         'AND',
        //       );
        //   },
        // );

        // await test.step(
        //   'Configure Set Value action',
        //   async () => {
        //     await rulesBuilderPage
        //       .addSetValueAction(
        //         rule1Name,
        //         formData.secondTextbox.label,
        //         'Valid Candidate',
        //       );
        //   },
        // );

        
     await rulesBuilderPage.addCondition(
  rule1Name,
  formData.firstTextbox.label,
  'Is not empty',
);

await rulesBuilderPage.addCondition(
  rule1Name,
  formData.firstTextbox.label,
  'Contains',
  'Ritik',
);

await rulesBuilderPage.selectConditionMode(
  rule1Name,
  'AND',
);

await rulesBuilderPage.addSetValueAction(
  rule1Name,
  formData.secondTextbox.label,
  'Valid Candidate',
);
        await test.step(
          'Create Rule2 using Add Rule Below',
          async () => {
            rule2Name =
              await rulesBuilderPage.addRuleBelow(
                rule1Name,
              );
          },
        );

        await test.step(
          'Create Rule3 using Add Rule Below',
          async () => {
            rule3Name =
              await rulesBuilderPage.addRuleBelow(
                rule2Name,
              );
          },
        );

        await test.step(
          'Verify Rule1, Rule2 and Rule3',
          async () => {
            await rulesBuilderPage.verifyRules([
              rule1Name,
              rule2Name,
              rule3Name,
            ]);
          },
        );

        await test.step(
          'Save rules',
          async () => {
            await rulesBuilderPage.save(
              process.env.FORM_SAVE_API_FRAGMENT,
            );
          },
        );

        await test.step(
          'Reload and verify rules persist',
          async () => {
            await page.reload({
              waitUntil: 'domcontentloaded',
            });

            await expect(
              formBuilderPage.textboxElement,
            ).toBeVisible({
              timeout: 60000,
            });

            await formBuilderPage.openRulesTab();

            await rulesBuilderPage.verifyRules([
              rule1Name,
              rule2Name,
              rule3Name,
            ]);

            await expect(
              page.getByText(formName, {
                exact: false,
              }),
            ).toBeVisible({
              timeout: 30000,
            });
          },
        );
      },
    );
  },
);