/**
 * ARCHITECTURE REFERENCE
 * 
 * This file documents the communication flow and best practices
 * for the Mobile Automation Framework
 */

// ============================================================================
// 1. TEST SETUP & TEARDOWN (Handled by Fixture Automatically)
// ============================================================================

/**
 * Lifecycle Flow:
 * 
 * 1. Playwright starts test runner
 * 2. test.beforeAll() executes ONCE:
 *    - Creates new DeviceConnector instance
 *    - Calls connector.connect()
 *    - Connects to Appium server on localhost:4723
 *    - Creates WebdriverIO driver for Android device
 * 
 * 3. For each test:
 *    - Fixture provides the driver to test
 *    - Test code uses driver directly or via page objects
 * 
 * 4. After all tests, test.afterAll() executes ONCE:
 *    - Calls connector.disconnect()
 *    - Gracefully closes driver session
 *    - Cleans up resources
 */

// ============================================================================
// 2. COMMUNICATION LAYERS (How tests talk to device)
// ============================================================================

/**
 * LAYER 1: Test Code
 * ─────────────────
 * Your test methods - describes WHAT should happen
 * 
 * Example:
 *   test("login should work", async ({ driver }) => {
 *     const loginPage = new LoginPage(driver);
 *     await loginPage.login("user", "pass");
 *     expect(result).toBe(true);
 *   });
 */

/**
 * LAYER 2: Page Objects
 * ─────────────────────
 * Encapsulates screen interactions - describes HOW to interact
 * 
 * Example:
 *   export class LoginPage {
 *     async login(user, pass) {
 *       await (await this.username()).setValue(user);
 *       await (await this.password()).setValue(pass);
 *       await (await this.loginButton()).click();
 *     }
 *   }
 * 
 * Benefits:
 * - Tests stay clean and readable
 * - If UI changes, only update page object, not all tests
 * - Reusable across multiple tests
 */

/**
 * LAYER 3: DeviceConnector
 * ────────────────────────
 * Manages device connection - handles connection lifecycle
 * 
 * Responsibilities:
 * - Initialize WebdriverIO connection
 * - Retry on connection failures
 * - Provide driver instance
 * - Graceful disconnect
 * 
 * Connection Flow:
 *   WebdriverIO.remote({
 *     path: "/",
 *     port: 4723,
 *     capabilities: androidCaps
 *   })
 */

/**
 * LAYER 4: WebdriverIO
 * ────────────────────
 * WebDriver protocol implementation
 * Translates high-level commands to low-level actions
 * 
 * Example command flow:
 *   await element.click()
 *   ↓
 *   WebdriverIO converts to JSON-Wire protocol
 *   ↓
 *   Sends HTTP POST to Appium
 *   ↓
 *   Appium parses and routes to device
 *   ↓
 *   UIAutomator2 executes click on device
 */

/**
 * LAYER 5: Appium Server
 * ──────────────────────
 * Receives commands from WebdriverIO
 * Orchestrates with Android device
 * Returns results back up the stack
 */

/**
 * LAYER 6: Android Device
 * ───────────────────────
 * Emulator or physical device
 * Actually executes the commands
 * Returns element data and results
 */

// ============================================================================
// 3. BEST PRACTICES IN THIS FRAMEWORK
// ============================================================================

/**
 * ✅ MODULARITY
 * 
 * ❌ Bad - mixing concerns:
 *   test("login", async ({ driver }) => {
 *     await driver.$('id=username').setValue('user');
 *     await driver.$('id=password').setValue('pass');
 *     await driver.$('id=login').click();
 *     // ... 20 more lines of interaction code
 *   });
 * 
 * ✅ Good - page object pattern:
 *   test("login", async ({ driver }) => {
 *     const loginPage = new LoginPage(driver);
 *     await loginPage.login('user', 'pass');
 *   });
 */

/**
 * ✅ ERROR HANDLING
 * 
 * ❌ Bad - no error recovery:
 *   const driver = await remote(config);
 *   // If this fails, test crashes
 * 
 * ✅ Good - retry logic:
 *   async connect() {
 *     for (let attempt = 1; attempt <= 3; attempt++) {
 *       try {
 *         this.driver = await remote(config);
 *         return;
 *       } catch (error) {
 *         if (attempt < 3) await delay(2000);
 *       }
 *     }
 *   }
 */

/**
 * ✅ RESOURCE MANAGEMENT
 * 
 * ❌ Bad - manual connection in each test:
 *   test("test1", async () => {
 *     const driver = await remote(config);
 *     // ... test code
 *     await driver.deleteSession();
 *   });
 *   
 *   test("test2", async () => {
 *     const driver = await remote(config);
 *     // ... test code
 *     await driver.deleteSession();
 *   });
 *   // Multiple connections, more overhead
 * 
 * ✅ Good - shared fixture:
 *   test.beforeAll(() => {
 *     connector.connect(); // Once
 *   });
 *   
 *   test("test1", async ({ driver }) => {
 *     // ... test code, driver provided
 *   });
 *   
 *   test("test2", async ({ driver }) => {
 *     // ... test code, driver provided
 *   });
 *   
 *   test.afterAll(() => {
 *     connector.disconnect(); // Once
 *   });
 */

/**
 * ✅ TYPE SAFETY
 * 
 * ❌ Bad - no typing:
 *   async login(user, pass) {
 *     // What type is user? Is pass optional?
 *   }
 * 
 * ✅ Good - explicit types:
 *   async login(user: string, pass: string): Promise<void> {
 *     // Clear what types are expected
 *   }
 */

/**
 * ✅ LOCATOR DEFINITION
 * 
 * ❌ Bad - scattered locators:
 *   test("some test", async ({ driver }) => {
 *     await driver.$('id=user').setValue('...');
 *     await driver.$('id=pass').setValue('...');
 *     await driver.$('id=login').click();
 *   });
 *   
 *   test("another test", async ({ driver }) => {
 *     await driver.$('id=user').setValue('...');
 *     // If locator changes, fix in multiple places!
 *   });
 * 
 * ✅ Good - centralized in page object:
 *   export class LoginPage {
 *     username = () => this.driver.$('id=user');
 *     password = () => this.driver.$('id=pass');
 *     loginButton = () => this.driver.$('id=login');
 *     
 *     async login(user, pass) {
 *       await (await this.username()).setValue(user);
 *       await (await this.password()).setValue(pass);
 *       await (await this.loginButton()).click();
 *     }
 *   }
 *   // If locator changes, update in ONE place!
 */

// ============================================================================
// 4. APPIUM COMMAND FLOW EXAMPLES
// ============================================================================

/**
 * EXAMPLE 1: Click Element
 * ━━━━━━━━━━━━━━━━━━━━━━━━━
 * 
 * User Code:
 *   await element.click();
 * 
 * ↓ WebdriverIO translates to:
 *   POST /session/{sessionId}/element/{elementId}/click
 *   { "using": "id", "value": "button_id" }
 * 
 * ↓ HTTP sent to Appium (localhost:4723)
 * 
 * ↓ Appium routes to UIAutomator2
 * 
 * ↓ UIAutomator2 finds element on device and clicks
 * 
 * ↓ Returns success response
 * 
 * ↑ WebdriverIO receives response
 * 
 * ↑ Click operation completes
 */

/**
 * EXAMPLE 2: Get Element Text
 * ────────────────────────────
 * 
 * User Code:
 *   const text = await element.getText();
 * 
 * ↓ WebdriverIO translates to:
 *   GET /session/{sessionId}/element/{elementId}/text
 * 
 * ↓ HTTP sent to Appium
 * 
 * ↓ Appium routes to UIAutomator2
 * 
 * ↓ UIAutomator2 retrieves element text from device
 * 
 * ↓ Returns: { "value": "Expected Text" }
 * 
 * ↑ WebdriverIO receives response
 * 
 * ↑ Returns text to user code
 */

/**
 * EXAMPLE 3: Wait for Element
 * ────────────────────────────
 * 
 * User Code:
 *   await element.waitForDisplayed({ timeout: 5000 });
 * 
 * ↓ WebdriverIO polls Appium:
 *   Loop {
 *     GET /session/{sessionId}/element/{elementId}/displayed
 *     if (displayed) return;
 *     wait 100ms
 *   } until timeout
 * 
 * ↓ Each poll:
 *   Appium → UIAutomator2 → Device
 *   Checks if element is displayed
 *   Returns boolean
 * 
 * ↑ When displayed, promise resolves
 */

// ============================================================================
// 5. DEVICE CAPABILITIES EXPLAINED
// ============================================================================

/**
 * androidCaps Configuration
 * ─────────────────────────
 * 
 * platformName: "Android"
 *   └─ Target platform
 * 
 * appium:automationName: "UIAutomator2"
 *   └─ Automation engine (native Android automation)
 *   └─ Other option: "Espresso" (for specific apps)
 * 
 * appium:deviceName: "Android Emulator"
 *   └─ Device identifier
 *   └─ Appium uses this to find device
 * 
 * appium:appPackage: "com.swaglabsmobileapp"
 *   └─ App package name
 *   └─ What app to launch
 * 
 * appium:appActivity: ".SplashActivity"
 *   └─ Starting activity/screen
 *   └─ Which screen to show first
 * 
 * appium:noReset: true
 *   └─ Don't reset app state between tests
 *   └─ Faster tests, may have leftover data
 *   └─ Set to false for clean slate each test
 */

// ============================================================================
// 6. WEBDRIVER ELEMENT LOCATOR STRATEGIES
// ============================================================================

/**
 * ✅ ID Selector (RECOMMENDED - fastest)
 * ──────────────────────────────────────
 * driver.$('id=test-Username')
 * 
 * - Fast and reliable
 * - Use when resource-id available
 * - Example: android.view.View with id="username"
 */

/**
 * ✅ XPath (POWERFUL - but slower)
 * ──────────────────────────────────
 * driver.$('//android.widget.EditText[@resource-id="test-Username"]')
 * driver.$('//android.widget.EditText[@text="Username"]')
 * 
 * - Very flexible
 * - Can find complex element hierarchies
 * - Slower than ID, use as fallback
 */

/**
 * ✅ Text Selector (READABLE - good for buttons)
 * ───────────────────────────────────────────────
 * driver.$('android=new UiSelector().text("LOGIN")')
 * 
 * - Good for elements with visible text
 * - Human-readable
 * - Reliable if text is unique
 */

/**
 * ✅ Accessibility ID (BEST PRACTICE)
 * ───────────────────────────────────
 * driver.$('~myAccessibilityId')
 * 
 * - Fast and stable
 * - Doesn't break if UI changes
 * - Requires app to set accessibility IDs
 */

// ============================================================================
// 7. COMMON TEST PATTERNS
// ============================================================================

/**
 * PATTERN 1: Setup → Action → Assert
 */
//   test("user can login", async ({ driver }) => {
//     // Setup
//     const loginPage = new LoginPage(driver);
//     await loginPage.waitForLoginFormDisplayed();
//     
//     // Action
//     await loginPage.login("user", "pass");
//     
//     // Assert
//     expect(await driver.getCurrentActivity()).not.toContain("LoginActivity");
//   });

/**
 * PATTERN 2: Multiple Pages (User Journey)
 */
//   test("end-to-end flow", async ({ driver }) => {
//     const loginPage = new LoginPage(driver);
//     const productsPage = new ProductsPage(driver);
//     const cartPage = new CartPage(driver);
//     
//     // Login
//     await loginPage.login("user", "pass");
//     
//     // Browse products
//     await productsPage.waitForProductsListDisplayed();
//     const count = await productsPage.getProductCount();
//     expect(count).toBeGreaterThan(0);
//     
//     // Add to cart
//     await productsPage.selectProduct(0);
//     await productsPage.addToCart();
//     
//     // Verify cart
//     await cartPage.goToCart();
//     const cartItems = await cartPage.getCartItemCount();
//     expect(cartItems).toBe(1);
//   });

/**
 * PATTERN 3: Error Handling
 */
//   test("invalid login shows error", async ({ driver }) => {
//     const loginPage = new LoginPage(driver);
//     await loginPage.login("invalid", "invalid");
//     
//     const isError = await loginPage.isErrorMessageDisplayed();
//     expect(isError).toBe(true);
//   });

/**
 * PATTERN 4: Conditional Logic
 */
//   test("handle optional elements", async ({ driver }) => {
//     const page = new HomePage(driver);
//     
//     if (await page.isPromoBannerDisplayed()) {
//       await page.closePromoBanner();
//     }
//     
//     await page.proceedToCheckout();
//   });

// ============================================================================
// 8. TROUBLESHOOTING GUIDE
// ============================================================================

/**
 * PROBLEM: "Connection refused on port 4723"
 * 
 * CAUSE: Appium server not running
 * SOLUTION: Start Appium in terminal: appium
 */

/**
 * PROBLEM: "Element not found [id=...]"
 * 
 * CAUSE: Wrong locator or element not loaded
 * SOLUTION:
 *   1. Use Appium Inspector to find correct locator
 *   2. Add wait before accessing element
 *   3. Check if locator syntax is correct
 */

/**
 * PROBLEM: "Timeout waiting for element"
 * 
 * CAUSE: Element takes too long to appear
 * SOLUTION:
 *   1. Increase timeout: waitForDisplayed({ timeout: 10000 })
 *   2. Add pause before interaction: await driver.pause(2000)
 *   3. Check device performance
 */

/**
 * PROBLEM: "Property 'X' does not exist on type 'LoginPage'"
 * 
 * CAUSE: TypeScript compilation error
 * SOLUTION:
 *   1. Verify method is defined in page object
 *   2. Check method name spelling
 *   3. Import Browser from webdriverio for typing
 */

// ============================================================================
// This framework provides a solid foundation for scalable mobile automation!
// ============================================================================
