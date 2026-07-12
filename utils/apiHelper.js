const { expect } = require('@playwright/test');

async function performAndValidateApiResponse(
  page,
  apiFragment,
  action,
  allowedMethods = ['POST', 'PUT', 'PATCH'],
) {
  if (!apiFragment) {
    await action();
    return null;
  }

  const responsePromise = page.waitForResponse((response) => {
    const requestMethod = response.request().method();

    return (
      response.url().includes(apiFragment) &&
      allowedMethods.includes(requestMethod)
    );
  });

  await action();

  const response = await responsePromise;
  const status = response.status();

  expect(status).toBeGreaterThanOrEqual(200);
  expect(status).toBeLessThan(300);

  return response;
}

module.exports = {
  performAndValidateApiResponse,
};