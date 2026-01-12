import { remote, Browser } from "webdriverio";
import { androidCaps } from "../config/capabilities";

/**
 * DeviceConnector class handles all communication with the mobile device via Appium/WebdriverIO
 * Manages connection initialization, teardown, and retries
 * 
 * Usage:
 *   const connector = new DeviceConnector();
 *   await connector.connect();
 *   const driver = connector.getDriver();
 *   await connector.disconnect();
 */
export class DeviceConnector {
  private driver: Browser | null = null;
  private isConnected: boolean = false;
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 2000; // ms

  constructor() {
    this.driver = null;
    this.isConnected = false;
  }

  /**
   * Initializes connection to Appium server with retry logic
   * Throws error if connection fails after all retries
   */
  async connect(): Promise<void> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
      try {
        console.log(`[DeviceConnector] Connection attempt ${attempt}/${this.MAX_RETRIES}`);

        this.driver = await remote({
          path: "/",
          port: 4723,
          capabilities: androidCaps,
        });

        this.isConnected = true;
        console.log("[DeviceConnector] Successfully connected to device");
        return;
      } catch (error) {
        lastError = error as Error;
        console.error(`[DeviceConnector] Attempt ${attempt} failed: ${lastError.message}`);

        if (attempt < this.MAX_RETRIES) {
          console.log(`[DeviceConnector] Retrying in ${this.RETRY_DELAY}ms...`);
          await this.delay(this.RETRY_DELAY);
        }
      }
    }

    throw new Error(
      `[DeviceConnector] Failed to connect to device after ${this.MAX_RETRIES} attempts. Last error: ${lastError?.message}`
    );
  }

  /**
   * Returns the active driver instance
   * Throws error if driver is not initialized
   */
  getDriver(): Browser {
    if (!this.driver || !this.isConnected) {
      throw new Error(
        "[DeviceConnector] Driver is not initialized. Call connect() first."
      );
    }
    return this.driver;
  }

  /**
   * Safely disconnects from the device
   * Deletes the driver session gracefully
   */
  async disconnect(): Promise<void> {
    if (this.driver && this.isConnected) {
      try {
        await this.driver.deleteSession();
        console.log("[DeviceConnector] Successfully disconnected from device");
      } catch (error) {
        console.error(
          `[DeviceConnector] Error during disconnect: ${(error as Error).message}`
        );
      } finally {
        this.driver = null;
        this.isConnected = false;
      }
    }
  }

  /**
   * Checks if driver is currently connected
   */
  isDriverConnected(): boolean {
    return this.isConnected && this.driver !== null;
  }

  /**
   * Helper method to add delay (used for retries)
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
