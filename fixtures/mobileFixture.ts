import { test as base, expect } from "@playwright/test";
import { Browser } from "webdriverio";
import { DeviceConnector } from "../utils/DeviceConnector";

/**
 * Custom fixture that extends Playwright's test with a mobile device driver
 * Automatically initializes the device connection in beforeAll and cleans up in afterAll
 * 
 * Usage in tests:
 *   test("my test", async ({ driver }) => {
 *     const element = await driver.$("id=some-id");
 *     await element.click();
 *   });
 */

// Create a singleton DeviceConnector instance
let deviceConnector: DeviceConnector | null = null;

// Extend Playwright test with custom fixture
export const test = base.extend<{ driver: Browser }>({
  driver: async ({}, use) => {
    // beforeAll: Initialize device connection
    if (!deviceConnector) {
      deviceConnector = new DeviceConnector();
      await deviceConnector.connect();
    }

    const driver = deviceConnector.getDriver();

    // Provide driver to the test
    await use(driver);

    // afterAll will be handled in global teardown
  },
});

/**
 * Global beforeAll hook
 * Called once before all tests run
 */
test.beforeAll(async () => {
  console.log("[Fixture] Global beforeAll: Initializing device connection");
  if (!deviceConnector) {
    deviceConnector = new DeviceConnector();
    await deviceConnector.connect();
  }
});

/**
 * Global afterAll hook
 * Called once after all tests complete
 */
test.afterAll(async () => {
  console.log("[Fixture] Global afterAll: Disconnecting from device");
  if (deviceConnector && deviceConnector.isDriverConnected()) {
    await deviceConnector.disconnect();
    deviceConnector = null;
  }
});

// Export the expect for convenience
export { expect };
