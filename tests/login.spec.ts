import { test, expect } from "../fixtures/mobileFixture";
import { LoginPage } from "../pages/LoginPage";
import { users } from "../config/users";

/**
 * Login test suite
 * Demonstrates how to use the custom fixture with page objects
 * The driver is automatically initialized in beforeAll via the fixture
 */

test.describe("Login Tests", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ driver }) => {
    // Initialize page object with the driver from fixture
    loginPage = new LoginPage(driver);
    
    // Wait for login form to be ready
    await loginPage.waitForLoginFormDisplayed();
  });

  test("should login with valid credentials", async ({ driver }) => {
    // Log current activity for debugging
    console.log("Current Activity:", await driver.getCurrentActivity());

    // Use page object to interact with login screen
    await loginPage.login(users.valid.username, users.valid.password);

    // Wait for navigation (app should show products screen)
    await driver.pause(2000);

    const currentActivity = await driver.getCurrentActivity();
    expect(currentActivity).not.toContain("LoginActivity");
    console.log("Successfully logged in. Current Activity:", currentActivity);
  });

  test("should show error with invalid credentials", async () => {
    // Attempt login with invalid credentials
    await loginPage.login(users.invalid.username, users.invalid.password);

    // Check for error message
    const isErrorDisplayed = await loginPage.isErrorMessageDisplayed();
    expect(isErrorDisplayed).toBe(true);

    const errorMessage = await loginPage.getErrorMessage();
    console.log("Error message:", errorMessage);
    expect(errorMessage).toContain("error");
  });

  test("should clear fields", async () => {
    await loginPage.login(users.valid.username, users.valid.password);
    
    // Clear fields (resets login attempt)
    await loginPage.clearUsername();
    await loginPage.clearPassword();

    // Verify fields are empty
    const usernameValue = await (await loginPage.username()).getValue();
    expect(usernameValue).toBe("");
  });
});
