import { Browser } from "webdriverio";

/**
 * Helper class for common mobile automation utilities
 * Contains reusable methods for mobile testing
 */
export class MobileHelpers {
  private driver: Browser;

  constructor(driver: Browser) {
    this.driver = driver;
  }

  /**
   * Wait for an element to be present and visible
   * @param locator - WebdriverIO locator string
   * @param timeoutMs - Timeout in milliseconds
   */
  async waitForElement(locator: string, timeoutMs: number = 5000): Promise<void> {
    const element = await this.driver.$(locator);
    await element.waitForDisplayed({ timeout: timeoutMs });
  }

  /**
   * Safely click an element with retry logic
   * @param locator - WebdriverIO locator string
   * @param retries - Number of retry attempts
   */
  async clickWithRetry(locator: string, retries: number = 3): Promise<void> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const element = await this.driver.$(locator);
        await element.click();
        return;
      } catch (error) {
        lastError = error as Error;
        if (attempt < retries) {
          await this.driver.pause(500);
        }
      }
    }

    throw new Error(`Failed to click element after ${retries} attempts: ${lastError?.message}`);
  }

  /**
   * Get text from multiple elements
   * @param locator - WebdriverIO locator string
   */
  async getAllText(locator: string): Promise<string[]> {
    const elements = await this.driver.$$(locator);
    const texts: string[] = [];

    for (const element of elements) {
      const text = await element.getText();
      texts.push(text);
    }

    return texts;
  }

  /**
   * Verify element attribute
   * @param locator - WebdriverIO locator string
   * @param attributeName - Attribute name to check
   * @param expectedValue - Expected value
   */
  async verifyAttribute(
    locator: string,
    attributeName: string,
    expectedValue: string
  ): Promise<boolean> {
    const element = await this.driver.$(locator);
    const attributeValue = await element.getAttribute(attributeName);
    return attributeValue === expectedValue;
  }

  /**
   * Take a screenshot
   * @param filename - Filename to save the screenshot
   */
  async takeScreenshot(filename: string): Promise<void> {
    await this.driver.saveScreenshot(`./screenshots/${filename}.png`);
  }

  /**
   * Navigate back using device back button
   */
  async goBack(): Promise<void> {
    await this.driver.back();
  }

  /**
   * Pause execution
   * @param ms - Milliseconds to pause
   */
  async pause(ms: number): Promise<void> {
    await this.driver.pause(ms);
  }
}
