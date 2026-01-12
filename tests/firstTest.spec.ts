import { test, expect } from "../fixtures/mobileFixture";

/**
 * Basic device connection test
 * Demonstrates the fixture automatically providing a connected driver
 */

test("should open Swag Labs app and retrieve device info", async ({ driver }) => {
  // The driver is automatically initialized by the fixture's beforeAll hook
  // No need to manually call remote() or manage connections

  const currentActivity = await driver.getCurrentActivity();
  const currentPackage = await driver.getCurrentPackage();

  console.log("Current Activity:", currentActivity);
  console.log("Current Package:", currentPackage);

  // Assert that we're connected to the correct app
  expect(currentPackage).toContain("swaglabsmobileapp");
});