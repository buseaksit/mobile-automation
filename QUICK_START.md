# Quick Start Guide - Mobile Automation Framework

## 📋 Framework Overview

This framework enables Playwright tests to control a mobile device through Appium and WebdriverIO. The architecture follows the Page Object Model pattern with TypeScript for type safety.

---

## 🚀 Quick Start

### 1. Ensure Prerequisites Are Running

```bash
# Terminal 1: Start Appium server
appium

# Terminal 2: Check Android device connection
adb devices
```

### 2. Run Your First Test

```bash
# Run all tests
npx playwright test

# Run specific test
npx playwright test tests/firstTest.spec.ts

# Run in UI mode (recommended for debugging)
npx playwright test --ui
```

---

## 📁 File Guide

### **Core Framework Files**

| File | Purpose |
|------|---------|
| `utils/DeviceConnector.ts` | Manages Appium connection with retry logic |
| `fixtures/mobileFixture.ts` | Playwright fixture that provides `driver` to tests |
| `config/capabilities.ts` | Appium configuration for Android |
| `config/users.ts` | Test credentials |

### **Page Objects** (Organize UI interactions)

| File | Purpose |
|------|---------|
| `pages/LoginPage.ts` | Login screen methods |
| `pages/ProductsPage.ts` | Products screen methods |

### **Tests**

| File | Purpose |
|------|---------|
| `tests/firstTest.spec.ts` | Basic device connection verification |
| `tests/login.spec.ts` | Login feature tests |
| `tests/products.spec.ts` | Products and cart flow tests |

---

## 💡 How It Works

### Communication Path
```
Test Code 
  ↓
Fixture (provides driver)
  ↓
Page Objects (organize actions)
  ↓
DeviceConnector (manages connection)
  ↓
WebdriverIO Remote
  ↓
Appium Server (localhost:4723)
  ↓
Android Device
```

### Connection Initialization
```typescript
// Automatically happens in fixture's beforeAll hook
1. DeviceConnector.connect() called once
2. WebdriverIO establishes connection to Appium
3. Driver provided to all tests
4. After all tests, disconnection is called
```

---

## 📝 Writing a Test

### Basic Test Structure

```typescript
import { test, expect } from "../fixtures/mobileFixture";
import { LoginPage } from "../pages/LoginPage";

test("my test name", async ({ driver }) => {
  // driver is automatically provided by fixture
  const loginPage = new LoginPage(driver);
  
  // Use page object methods
  await loginPage.login("user", "pass");
  
  // Interact with driver directly if needed
  const activity = await driver.getCurrentActivity();
  
  // Assert
  expect(activity).toContain("ProductsActivity");
});
```

---

## 🔍 Working with Elements

### Using WebdriverIO Locators

```typescript
// Find element by ID
const element = await driver.$('id=some-id');

// Find element by XPath
const element = await driver.$('//android.widget.EditText[@...]]');

// Find element by text
const element = await driver.$('android=new UiSelector().text("Login")');

// Find multiple elements
const elements = await driver.$$('//android.widget.LinearLayout');
```

### Common Element Methods

```typescript
// Click
await element.click();

// Type text
await element.setValue("text here");

// Get text
const text = await element.getText();

// Check if visible
const isVisible = await element.isDisplayed();

// Wait for display
await element.waitForDisplayed({ timeout: 5000 });

// Get value (for input fields)
const value = await element.getValue();

// Clear value
await element.clearValue();
```

### Driver Methods

```typescript
// Pause execution
await driver.pause(2000);

// Get current activity
const activity = await driver.getCurrentActivity();

// Get app package
const pkg = await driver.getCurrentPackage();

// Press back
await driver.back();

// Take screenshot
await driver.saveScreenshot("./screenshot.png");
```

---

## 📱 Creating a New Page Object

```typescript
// pages/NewPage.ts
import { Browser } from "webdriverio";

export class NewPage {
  driver: Browser;

  constructor(driver: Browser) {
    this.driver = driver;
  }

  // Define locators as methods
  submitButton = () => this.driver.$('id=submit_button');
  titleText = () => this.driver.$('id=title');

  // Define interaction methods
  async clickSubmit(): Promise<void> {
    await (await this.submitButton()).click();
  }

  async getTitle(): Promise<string> {
    return await (await this.titleText()).getText();
  }
}
```

### Using the New Page Object

```typescript
import { test } from "../fixtures/mobileFixture";
import { NewPage } from "../pages/NewPage";

test("use new page", async ({ driver }) => {
  const newPage = new NewPage(driver);
  await newPage.clickSubmit();
  const title = await newPage.getTitle();
  console.log(title);
});
```

---

## 🔧 Modifying Device Configuration

### Update App Details

Edit `config/capabilities.ts`:

```typescript
export const androidCaps = {
  platformName: "Android",
  "appium:automationName": "UIAutomator2",
  "appium:deviceName": "Android Emulator",
  "appium:appPackage": "com.your.app",           // ← Change this
  "appium:appActivity": ".YourStartActivity",    // ← Change this
  "appium:noReset": true,
};
```

### Appium Capability Options

```typescript
// Keep app state between tests
"appium:noReset": true

// Full reset app before test
"appium:fullReset": true

// Auto-grant permissions
"appium:autoGrantPermissions": true

// Auto-accept alerts
"appium:autoAcceptAlerts": true
```

---

## ⚙️ Appium Inspector - Finding Locators

### How to Get Element Locators

1. Open Appium Inspector
2. Connect to your device
3. Click element in app UI
4. Copy the `resource-id` or use XPath/text selectors

### Examples

```typescript
// From resource-id
this.driver.$('id=test-Username')

// From XPath
this.driver.$('//android.widget.EditText[@resource-id="..."]')

// From text
this.driver.$('android=new UiSelector().text("Login")')
```

---

## 🐛 Debugging Tips

### View Console Output During Tests

```bash
npx playwright test --ui
```

Then click on the test in the Playwright Inspector to see:
- Console logs
- Network activity
- Element information

### Add Debugging Breaks

```typescript
test("debug test", async ({ driver }) => {
  // Add breakpoint - execution pauses here
  await driver.pause(0);
  
  // ... your test code
});
```

### Take Screenshots

```typescript
await driver.saveScreenshot("./test-screenshot.png");
```

### Print Element Info

```typescript
const element = await driver.$('id=some-id');
console.log("Is displayed:", await element.isDisplayed());
console.log("Text:", await element.getText());
console.log("Value:", await element.getValue());
```

---

## 📊 Common Test Patterns

### Login and Navigate

```typescript
test("login and verify products", async ({ driver }) => {
  const loginPage = new LoginPage(driver);
  const productsPage = new ProductsPage(driver);
  
  // Login
  await loginPage.waitForLoginFormDisplayed();
  await loginPage.login(users.valid.username, users.valid.password);
  
  // Wait for navigation
  await driver.pause(2000);
  
  // Verify products
  await productsPage.waitForProductsListDisplayed();
  const count = await productsPage.getProductCount();
  expect(count).toBeGreaterThan(0);
});
```

### Error Handling

```typescript
test("handle errors gracefully", async () => {
  const isError = await loginPage.isErrorMessageDisplayed();
  
  if (isError) {
    const msg = await loginPage.getErrorMessage();
    console.error("Error displayed:", msg);
  }
  
  expect(isError).toBe(true);
});
```

### Element Waits

```typescript
test("wait for elements", async ({ driver }) => {
  const loginPage = new LoginPage(driver);
  
  // Built-in wait
  await loginPage.waitForLoginFormDisplayed();
  
  // Manual wait
  const element = await driver.$('id=some-id');
  await element.waitForDisplayed({ timeout: 10000 });
});
```

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Connection refused** | Ensure Appium server is running on port 4723 |
| **Device not found** | Run `adb devices` to verify connection |
| **Element not found** | Use Appium Inspector to find correct locator |
| **Test timeout** | Increase timeout in `waitForDisplayed()` or add `driver.pause()` |
| **No driver error** | Ensure fixture is imported: `import { test } from "../fixtures/mobileFixture"` |

---

## 📚 Additional Resources

- **Full Documentation**: See `FRAMEWORK_GUIDE.md` for comprehensive details
- **Appium Docs**: https://appium.io/docs/en/2.0/
- **WebdriverIO**: https://webdriver.io/docs/api/
- **Playwright**: https://playwright.dev/docs/testing

---

## 🎯 Next Steps

1. ✅ Understand the Page Object pattern
2. ✅ Create your own page objects for your app screens
3. ✅ Write tests using the page objects
4. ✅ Add utilities as needed in `utils/MobileHelpers.ts`
5. ✅ Scale your test suite with confidence

Happy testing! 🎉
