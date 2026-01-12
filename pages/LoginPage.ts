import { Browser } from "webdriverio";

/**
 * LoginPage represents the login screen of the Swag Labs mobile app
 * Contains locators and interaction methods for authentication
 */
export class LoginPage {
  driver: Browser; // Declaration that this class will have driver variable and it will be 
  // assigned with a value in the constructor. (TypeScript requires explicit declaration.)
  
  constructor(driver: Browser) {
    this.driver = driver;
  }

  // Locators using WebdriverIO syntax
  username = () => this.driver.$('id=test-Username');
  password = () => this.driver.$('id=test-Password');
  loginButton = () => this.driver.$('id=test-LOGIN');
  errorMessage = () => this.driver.$('id=error_message');

  /**
   * Perform login with credentials
   * @param user - Username
   * @param pass - Password
   */
  async login(user: string, pass: string): Promise<void> {
    await (await this.username()).setValue(user);
    await (await this.password()).setValue(pass);
    await (await this.loginButton()).click();
  }

  /**
   * Wait for login form to be displayed
   * @param timeoutMs - Optional timeout in milliseconds (default 5000)
   */
  async waitForLoginFormDisplayed(timeoutMs: number = 5000): Promise<void> {
    await (await this.loginButton()).waitForDisplayed({
      timeout: timeoutMs,
    });
  }

  /**
   * Check if error message is displayed after failed login
   */
  async isErrorMessageDisplayed(): Promise<boolean> {
    try {
      const error = await this.errorMessage();
      return await error.isDisplayed();
    } catch {
      return false;
    }
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    const error = await this.errorMessage();
    return await error.getText();
  }

  /**
   * Clear username field
   */
  async clearUsername(): Promise<void> {
    const usernameField = await this.username();
    await usernameField.clearValue();
  }

  /**
   * Clear password field
   */
  async clearPassword(): Promise<void> {
    const passwordField = await this.password();
    await passwordField.clearValue();
  }
}

// There are different types of variables. 
// One is types for the value => numbers, text(string) ....
// for the scope they have. (in TypeScript we must explicitly declare them.)
// this means variable belong to a class object which means,
// we could create an object out of the class and then use the variable. 
// In TS we explicitly declare the class variable before the constructor. 