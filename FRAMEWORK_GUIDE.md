# Mobile Automation Framework - Complete Structure

## Overview

This is a complete Playwright + Appium + WebdriverIO mobile automation framework for testing Android applications. The framework follows best practices for TypeScript, modular design, and maintainability.

## Project Structure

```
mobile-automation/
├── config/
│   ├── capabilities.ts         # Appium capabilities configuration
│   └── users.ts                # Test user credentials
│
├── fixtures/
│   └── mobileFixture.ts        # Shared Playwright fixture with device setup
│
├── pages/
│   ├── LoginPage.ts            # Login screen page object
│   └── ProductsPage.ts         # Products screen page object
│
├── tests/
│   ├── firstTest.spec.ts       # Basic device connection test
│   ├── login.spec.ts           # Login feature tests
│   └── products.spec.ts        # Products feature tests
│
├── utils/
│   ├── DeviceConnector.ts      # Device connection manager
│   └── MobileHelpers.ts        # Shared utility methods
│
├── playwright.config.ts        # Playwright configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Project dependencies
```

---

## Key Components

### 1. **DeviceConnector** (`utils/DeviceConnector.ts`)

Manages all communication with the mobile device via Appium/WebdriverIO.

**Features:**
- Initializes WebdriverIO connection to Appium server
- Implements retry logic for connection failures
- Manages driver lifecycle (connection/disconnection)
- Exposes a singleton driver instance

**Usage:**
```typescript
const connector = new DeviceConnector();
await connector.connect();
const driver = connector.getDriver();
// ... use driver
await connector.disconnect();
```

**Key Methods:**
- `connect()` - Initialize device connection with 3 retry attempts
- `getDriver()` - Get the active driver instance
- `disconnect()` - Gracefully disconnect and cleanup
- `isDriverConnected()` - Check connection status

---

### 2. **Mobile Fixture** (`fixtures/mobileFixture.ts`)

Extends Playwright's test with a custom driver fixture for mobile tests.

**Features:**
- Uses Playwright's `test.extend()` API
- Global `beforeAll` hook initializes the device connection once
- Global `afterAll` hook disconnects after all tests
- Provides `driver` to all tests automatically
- Singleton pattern ensures one driver for entire test suite

**Usage in Tests:**
```typescript
test("my test", async ({ driver }) => {
  // driver is already initialized and ready
  const element = await driver.$("id=some-id");
  await element.click();
});
```

**Fixture Lifecycle:**
1. **Before all tests:** `test.beforeAll()` - Initialize DeviceConnector
2. **For each test:** Provide driver from fixture
3. **After all tests:** `test.afterAll()` - Disconnect and cleanup

---

### 3. **Page Objects**

#### LoginPage (`pages/LoginPage.ts`)

Encapsulates login screen interactions using the WebdriverIO locator syntax.

**Key Methods:**
- `login(user, pass)` - Perform login with credentials
- `waitForLoginFormDisplayed()` - Wait for login screen
- `isErrorMessageDisplayed()` - Check if error is shown
- `getErrorMessage()` - Get error message text
- `clearUsername() / clearPassword()` - Clear fields

**WebdriverIO Locator Types Used:**
```typescript
username = () => this.driver.$('id=test-Username');           // ID locator
loginButton = () => this.driver.$('id=test-LOGIN');          // ID locator
```

#### ProductsPage (`pages/ProductsPage.ts`)

Encapsulates products screen interactions.

**Key Methods:**
- `waitForProductsListDisplayed()` - Wait for products to load
- `getProductCount()` - Get number of products
- `selectProduct(index)` - Click a product by index
- `addToCart()` - Add product to cart
- `getCartBadgeCount()` - Get cart item count
- `getProductDetails(index)` - Retrieve product title and price
- `goToCart()` - Navigate to cart
- `scrollDown()` - Scroll products list

**Best Practice:**
- All locators are defined as methods returning elements
- Methods are descriptive and self-documenting
- Each method handles one action or retrieval

---

### 4. **Configuration** (`config/`)

#### androidCaps.ts

Defines Appium capabilities for connecting to an Android device.

```typescript
export const androidCaps = {
  platformName: "Android",
  "appium:automationName": "UIAutomator2",
  "appium:deviceName": "Android Emulator",
  "appium:appPackage": "com.swaglabsmobileapp",
  "appium:appActivity": ".SplashActivity",
  "appium:noReset": true,  // Keep user logged in between tests
};
```

**Key Capabilities:**
- `platformName` - Target platform (Android)
- `appium:automationName` - Automation engine (UIAutomator2 for Android)
- `appium:appPackage` - App identifier
- `appium:appActivity` - Starting activity
- `appium:noReset` - Preserve app state between tests

#### users.ts

Contains test user credentials.

```typescript
export const users = {
  valid: {
    username: "standard_user",
    password: "secret_sauce",
  },
  invalid: {
    username: "wrong",
    password: "wrong",
  },
};
```

---

### 5. **Test Examples**

#### firstTest.spec.ts - Basic Device Connection

Verifies the device is connected and the app is running.

```typescript
test("should open Swag Labs app and retrieve device info", async ({ driver }) => {
  const currentPackage = await driver.getCurrentPackage();
  expect(currentPackage).toContain("swaglabsmobileapp");
});
```

#### login.spec.ts - Login Feature Tests

Tests login functionality with valid and invalid credentials.

```typescript
test("should login with valid credentials", async ({ driver }) => {
  await loginPage.login(users.valid.username, users.valid.password);
  await driver.pause(2000);
  const currentActivity = await driver.getCurrentActivity();
  expect(currentActivity).not.toContain("LoginActivity");
});
```

#### products.spec.ts - Complete User Flow

Tests the entire user journey: login → products → add to cart.

```typescript
test("should add product to cart", async () => {
  await productsPage.selectProduct(0);
  await productsPage.addToCart();
  const cartCount = await productsPage.getCartBadgeCount();
  expect(cartCount).toBe("1");
});
```

---

## WebdriverIO Locator Syntax

The framework uses WebdriverIO's locator syntax for finding elements:

### Common Locator Types

```typescript
// ID selector
this.driver.$('id=test-Username')

// XPath selector
this.driver.$('//android.widget.EditText[@resource-id="..."]')

// Text selector
this.driver.$('android=new UiSelector().text("Login")')

// Accessibility ID
this.driver.$('~accessibility_id')

// Multiple elements
this.driver.$$('//android.view.ViewGroup')
```

### WebdriverIO Methods

```typescript
// Element actions
await element.click()
await element.setValue("text")
await element.getText()
await element.isDisplayed()
await element.isEnabled()
await element.getValue()
await element.clearValue()

// Wait conditions
await element.waitForDisplayed({ timeout: 5000 })
await element.waitForEnabled({ timeout: 5000 })

// Driver actions
await driver.pause(1000)           // Wait
await driver.getCurrentActivity()  // Get current activity
await driver.getCurrentPackage()   // Get current package
await driver.back()                // Press back
```

---

## Communication Flow

### How Tests Communicate with the Device

```
┌─────────────────────────────────────────────────────────┐
│                   Playwright Test                        │
│              (test code in test files)                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              Mobile Fixture                              │
│    (provides driver via test.extend())                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                   Page Objects                           │
│    (LoginPage, ProductsPage - organize interactions)    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              DeviceConnector                             │
│    (manages WebdriverIO driver connection)              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              WebdriverIO Remote                          │
│    (sends commands to Appium server)                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│           Appium Server (localhost:4723)                 │
│    (orchestrates with Android device)                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│        Android Device / Emulator                         │
│    (executes commands on actual/virtual device)         │
└─────────────────────────────────────────────────────────┘
```

---

## Best Practices Implemented

### 1. **Modularity & Separation of Concerns**
- Page Objects separate UI interactions from test logic
- DeviceConnector handles all device communication
- Fixtures manage setup/teardown
- Configs contain all environment-specific settings

### 2. **TypeScript Strong Typing**
- All classes use proper type annotations
- Browser type imported from WebdriverIO
- Method parameters and return types are explicit

### 3. **Error Handling & Resilience**
- DeviceConnector implements retry logic
- Try-catch blocks for graceful failures
- Detailed error messages for debugging

### 4. **Resource Management**
- Global beforeAll/afterAll hooks ensure clean lifecycle
- Driver connection is initialized once per test suite
- Graceful disconnection after tests complete

### 5. **Code Documentation**
- JSDoc comments on all classes and methods
- Inline comments explaining complex logic
- Clear method names describing what they do

### 6. **Scalability**
- Easy to add new page objects
- Simple to extend with additional helper utilities
- Environment-based configurations supported

---

## Running the Tests

### Prerequisites
1. Appium server running on localhost:4723
2. Android emulator or device connected
3. Swag Labs mobile app installed

### Start Appium Server
```bash
appium
```

### Run All Tests
```bash
npx playwright test
```

### Run Specific Test File
```bash
npx playwright test tests/login.spec.ts
```

### Run Tests in UI Mode
```bash
npx playwright test --ui
```

### Run Tests in Debug Mode
```bash
npx playwright test --debug
```

---

## Key Advantages of This Architecture

✅ **Clean Code** - Separation of concerns makes code maintainable
✅ **Reusability** - Page objects can be used across multiple tests
✅ **Reliability** - Retry logic and proper teardown prevent flaky tests
✅ **Scalability** - Easy to add new tests and page objects
✅ **Debugging** - Comprehensive logging and error messages
✅ **Type Safety** - TypeScript prevents runtime errors
✅ **Best Practices** - Follows industry-standard patterns
✅ **Documentation** - Well-commented and self-documenting code

---

## Extending the Framework

### Adding a New Page Object

```typescript
// pages/CartPage.ts
import { Browser } from "webdriverio";

export class CartPage {
  driver: Browser;

  constructor(driver: Browser) {
    this.driver = driver;
  }

  cartItems = () => this.driver.$('id=cart_item_list');
  checkoutButton = () => this.driver.$('id=checkout_button');

  async getCartItemCount(): Promise<number> {
    const items = await (await this.cartItems()).$$('//android.widget.LinearLayout');
    return items.length;
  }

  async proceedToCheckout(): Promise<void> {
    await (await this.checkoutButton()).click();
  }
}
```

### Adding New Tests

```typescript
// tests/cart.spec.ts
import { test, expect } from "../fixtures/mobileFixture";
import { CartPage } from "../pages/CartPage";

test("should display cart items", async ({ driver }) => {
  const cartPage = new CartPage(driver);
  const count = await cartPage.getCartItemCount();
  expect(count).toBeGreaterThan(0);
});
```

---

## Troubleshooting

### Connection Issues
- Ensure Appium server is running on port 4723
- Verify emulator/device is connected: `adb devices`
- Check app package and activity in capabilities

### Element Not Found
- Verify locator syntax using Appium Inspector
- Check element visibility with `isDisplayed()`
- Use appropriate waits: `waitForDisplayed()`

### Test Timeouts
- Increase timeout in `waitForDisplayed()` calls
- Add `driver.pause()` for slower devices
- Check device performance and logs

---

## Resources

- [Appium Documentation](https://appium.io/docs/en/2.0/)
- [WebdriverIO API](https://webdriver.io/docs/api/)
- [Playwright Testing](https://playwright.dev/docs/testing)
- [Android UIAutomator](https://developer.android.com/training/testing/ui-testing/uiautomator-testing)
