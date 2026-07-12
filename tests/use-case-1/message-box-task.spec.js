const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../../pages/DashboardPage');
const { TaskBotPage } = require('../../pages/TaskBotPage');
const { uniqueName } = require('../../utils/uniqueData');
const { taskBotData } = require('../../test-data/testData');

test.describe(
  'Use Case 1 - Message Box Task Bot',
  {
    tag: ['@ui', '@usecase1', '@taskbot'],
  },
  () => {
    test('should create and save a Task Bot containing a Message Box action', async ({
      page,
    }) => {
      const taskName = uniqueName('PW_MessageBox_Task');

      const dashboardPage = new DashboardPage(page);
      const taskBotPage = new TaskBotPage(page);

      await test.step('Navigate to Automation', async () => {
        await page.goto('/#/home', {
  waitUntil: 'domcontentloaded',
  timeout: 120000,
});
        await dashboardPage.navigateToAutomation();
      });

      await test.step('Open Task Bot creation form', async () => {
        await dashboardPage.selectCreateOption('Task Bot');
        await taskBotPage.verifyCreationForm();
      });

      await test.step('Enter mandatory Task Bot information', async () => {
        await taskBotPage.enterMandatoryDetails(
          taskName,
          taskBotData.description,
        );
      });

      await test.step(
        'Create Task Bot and validate the API response',
        async () => {
          await taskBotPage.createTaskBot(
            process.env.TASK_CREATE_API_FRAGMENT,
          );
        },
      );

      await test.step(
        'Add and configure the Message Box action',
        async () => {
          await taskBotPage.addMessageBox(taskBotData.message);
        },
      );

      await test.step(
        'Save Task Bot and verify confirmation',
        async () => {
          await taskBotPage.save(
            process.env.TASK_SAVE_API_FRAGMENT,
          );
        },
      );

     await expect(
  page.getByText(taskName, { exact: true }).first(),
).toBeVisible()
    });
  },
);