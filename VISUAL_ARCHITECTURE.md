## 📊 Mobile Automation Framework - Visual Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PLAYWRIGHT TEST RUNNER                          │
│  (Executes tests in tests/ folder in parallel or sequentially)     │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │  test.beforeAll()       │
                    │  (Runs once before      │
                    │   all tests)            │
                    │  Initializes device     │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
    ┌─────────┐           ┌─────────┐           ┌─────────┐
    │ Test 1  │           │ Test 2  │           │ Test N  │
    └────┬────┘           └────┬────┘           └────┬────┘
         │                     │                     │
         │    ┌────────────────┴─────────────────┐   │
         └────┤ Fixture Provides: { driver }     ├───┘
              └────────────────┬─────────────────┘
                               │
                 ┌─────────────▼──────────────┐
                 │   TEST EXECUTION LAYER     │
                 │  (Each test can use):      │
                 │  • Page Objects            │
                 │  • Driver directly         │
                 │  • Helper utilities        │
                 └─────────────┬──────────────┘
                               │
                 ┌─────────────▼──────────────┐
                 │  PAGE OBJECTS (Optional)   │
                 │  • LoginPage               │
                 │  • ProductsPage           │
                 │  • [Your Page Objects]    │
                 │                           │
                 │ Encapsulates:             │
                 │  • Locators               │
                 │  • Interactions           │
                 │  • Waits                  │
                 └─────────────┬──────────────┘
                               │
                 ┌─────────────▼──────────────┐
                 │   DEVICE CONNECTOR        │
                 │  (utils/DeviceConnector)  │
                 │                          │
                 │ Manages:                 │
                 │ • Connection init        │
                 │ • Retry logic            │
                 │ • Driver instance        │
                 │ • Disconnection          │
                 └─────────────┬──────────────┘
                               │
                 ┌─────────────▼──────────────┐
                 │   WEBDRIVERIO REMOTE      │
                 │  Translates commands to    │
                 │  WebDriver protocol        │
                 │                           │
                 │ Converts:                 │
                 │ element.click()           │
                 │ →                         │
                 │ HTTP POST /click          │
                 └─────────────┬──────────────┘
                               │
            HTTP over network  │
                               │
         ┌─────────────────────▼──────────────────┐
         │     APPIUM SERVER                      │
         │  (localhost:4723)                      │
         │                                        │
         │  Receives HTTP commands                │
         │  Routes to appropriate automation      │
         │  engine (UIAutomator2)                 │
         └─────────────────────┬──────────────────┘
                               │
         ┌─────────────────────▼──────────────────┐
         │     ANDROID AUTOMATION ENGINE          │
         │  (UIAutomator2)                        │
         │                                        │
         │  • Finds elements on device            │
         │  • Executes actions (click, type)      │
         │  • Returns element data                │
         │  • Takes screenshots                   │
         └─────────────────────┬──────────────────┘
                               │
                USB/TCP        │
                               │
         ┌─────────────────────▼──────────────────┐
         │     ANDROID DEVICE / EMULATOR          │
         │                                        │
         │  • Physical device or emulator         │
         │  • Actually executes the actions       │
         │  • Returns results back up the stack   │
         └─────────────────────┬──────────────────┘
                               │
                ▲──────────────┘
                │
         Response travels back up through all layers
                │
                │
    ┌───────────▼────────────┐
    │  test.afterAll()       │
    │  (Runs once after      │
    │   all tests)           │
    │  Disconnects device    │
    └───────────────────────┘
```

---

### Code Flow for Single Test

```
YOUR TEST CODE
   ↓
test("login works", async ({ driver }) => {
   ↓
 Create LoginPage instance
   ↓
 loginPage = new LoginPage(driver)
   ↓
 Call page object method
   ↓
 await loginPage.login("user", "pass")
   ↓
 PAGE OBJECT METHOD EXECUTES
   ↓
 await (await this.username()).setValue(user)
   ↓
 driver.$('id=test-Username')  ← Find element
   ↓
 WEBDRIVERIO PROCESSES
   ↓
 Converts to HTTP command
   ↓
 POST /session/{id}/element/{eid}/value
   ↓
 Sends to APPIUM SERVER (localhost:4723)
   ↓
 APPIUM RECEIVES HTTP REQUEST
   ↓
 Parses command
   ↓
 Routes to UIAutomator2
   ↓
 UIAUTOMATOR2 ON DEVICE
   ↓
 Finds element by ID "test-Username"
   ↓
 Sets text value
   ↓
 Returns success
   ↓
 Response travels back up through layers
   ↓
 WebdriverIO receives response
   ↓
 Promise resolves
   ↓
 Next line of test executes
   ↓
 continue with password input
   ↓
 await loginPage.password()).setValue(pass)
   ↓
 [Same flow as above for password field]
   ↓
 continue with login button
   ↓
 await loginPage.loginButton()).click()
   ↓
 [Same flow as above for click]
   ↓
 Assert results
   ↓
 Test passes ✅
```

---

### File Organization & Data Flow

```
CONFIG LAYER
┌─────────────────────────────┐
│  config/capabilities.ts     │
│  (Device configuration)     │
└────────┬────────────────────┘
         │ Read by
         ▼
┌─────────────────────────────┐
│  utils/DeviceConnector.ts   │
│  (Initializes connection)   │
└────────┬────────────────────┘
         │ Provides
         ▼
┌─────────────────────────────┐
│  fixtures/mobileFixture.ts  │
│  (Wraps for Playwright)     │
└────────┬────────────────────┘
         │ Injects
         ▼
TEST EXECUTION LAYER
┌─────────────────────────────┐
│  tests/firstTest.spec.ts    │
│  tests/login.spec.ts        │
│  tests/products.spec.ts     │
└────────┬────────────────────┘
         │ Use
         ▼
PAGE OBJECTS (Optional)
┌─────────────────────────────┐
│  pages/LoginPage.ts         │
│  pages/ProductsPage.ts      │
└────────┬────────────────────┘
         │ Delegate to
         ▼
UTILITY LAYER
┌─────────────────────────────┐
│  utils/MobileHelpers.ts     │
│  utils/DeviceConnector.ts   │
└────────┬────────────────────┘
         │ Use
         ▼
EXTERNAL
┌─────────────────────────────┐
│  WebdriverIO                │
│  Appium Server              │
│  Android Device             │
└─────────────────────────────┘
```

---

### Driver Lifecycle

```
Program Start
    ↓
test.beforeAll() Hook Executes ──┐
    ↓                             │
    ├─ Create DeviceConnector    │ INITIALIZATION
    ├─ Call connect()             │ (Once per suite)
    └─ Connect to Appium ─────────┘
    ↓
Test 1 Runs
    ├─ Fixture provides driver
    └─ Test uses driver
    ↓
Test 2 Runs
    ├─ Fixture provides SAME driver
    └─ Test uses driver
    ↓
Test 3 Runs
    ├─ Fixture provides SAME driver
    └─ Test uses driver
    ↓
All Tests Complete
    ↓
test.afterAll() Hook Executes ──┐
    ↓                            │
    ├─ Check isDriverConnected() │ CLEANUP
    └─ Call disconnect() ────────┘ (Once per suite)
    ↓
Program End
    ↓
Connection Closed
Device Session Ended
Resources Released
```

---

### Element Location & Interaction Flow

```
LOCATOR DEFINED IN PAGE OBJECT
┌──────────────────────────────────┐
│ username = () =>                 │
│   this.driver.$('id=test-Username')
└────────────┬─────────────────────┘
             │
ELEMENT FOUND
┌────────────▼─────────────────────┐
│ Locator sent to WebdriverIO      │
│ Converts to WebDriver protocol   │
│ Sends HTTP to Appium            │
│ Returns Element reference        │
└────────────┬─────────────────────┘
             │
INTERACTION METHOD CALLED
┌────────────▼─────────────────────┐
│ await (await element).setValue()  │
│ or element.click()               │
│ or element.getText()             │
└────────────┬─────────────────────┘
             │
COMMAND EXECUTION
┌────────────▼─────────────────────┐
│ WebdriverIO sends action command │
│ to Appium for the element       │
│ Appium routes to UIAutomator2   │
│ UIAutomator2 executes on device │
│ Results returned back           │
└────────────┬─────────────────────┘
             │
RESPONSE RECEIVED
┌────────────▼─────────────────────┐
│ Promise resolves with result     │
│ Test continues                   │
└──────────────────────────────────┘
```

---

### Supported Locator Types

```
ELEMENT LOCATOR STRATEGIES
│
├─ ID Selector (Fastest ⚡)
│  └─ driver.$('id=test-Username')
│
├─ XPath (Powerful 🔍)
│  └─ driver.$('//android.widget.EditText[@resource-id="..."]')
│
├─ Text Selector (Readable 📖)
│  └─ driver.$('android=new UiSelector().text("LOGIN")')
│
├─ Accessibility ID (Best 🏆)
│  └─ driver.$('~myAccessibilityId')
│
└─ Multiple Elements (Lists 📋)
   └─ driver.$$('//android.widget.LinearLayout')
```

---

### Test Execution Modes

```
Sequential Execution
┌─────────────────────────────────┐
│ Test 1 ───┐                    │
│           └─ Completes         │
│ Test 2 ───┐                    │
│           └─ Completes         │
│ Test 3 ───┐                    │
│           └─ Completes         │
│                                 │
│ Uses ONE driver instance        │
│ Faster (shares connection)      │
│ Default in this framework       │
└─────────────────────────────────┘

Parallel Execution (if enabled)
┌─────────────────────────────────┐
│ Test 1 ─┐                       │
│ Test 2 ─┼─ All run together    │
│ Test 3 ─┘                       │
│                                 │
│ Each uses separate driver       │
│ Faster overall                  │
│ Requires multiple devices/ports │
└─────────────────────────────────┘
```

---

### Configuration Hierarchy

```
Appium Capabilities
┌─────────────────────────────┐
│ config/capabilities.ts      │
│                             │
│ platformName                │
│ automationName              │
│ deviceName                  │
│ appPackage                  │
│ appActivity                 │
│ noReset/fullReset          │
│ permissions                 │
│ ... more options           │
└────────┬────────────────────┘
         │
         ▼
Passed to DeviceConnector
         │
         ▼
Passed to WebdriverIO.remote()
         │
         ▼
Sent to Appium Server
         │
         ▼
Applied to Device Session
```

---

### Error Handling & Retry Flow

```
Test Calls Method
         ↓
Method Attempts Action
         ↓
    ┌────?────┐
    │ Success?│
    └────┬────┘
        /│\
       / │ \
    YES  │  NO (Error)
     │   │   │
     ▼   │   ▼
   Next  │  Retry Counter
   Line  │   (Attempt 1/3)
         │   │
         │   ▼
         │  Pause 500ms
         │   │
         │   ▼
         │  Try Again
         │   │
         │  ┌────?────┐
         │  │ Success?│
         │  └────┬────┘
         │      /│\
         │     / │ \
         │  YES  │  NO
         │   │   │   │
         │   ▼   ▼   ▼
         │  Next Retry 2/3
         │  Line ...etc...
         │       │
         │  ┌────?────┐
         │  │ Success?│
         │  └────┬────┘
         │      /│\
         │     / │ \
         │  YES  │  NO (Final)
         │   │   │   │
         │   ▼   ▼   ▼
         │  Next Throw Error
         │  Line
         │
         Merge paths continue
             ↓
        Test Continues or Fails
```

---

### Key Metrics

```
Connection Attempts:     3 retries
Retry Delay:            2000ms (2 seconds)
Default Element Wait:    5000ms (5 seconds)
Test Timeout:           Playwright default
Device Port:            4723 (Appium)
Platform:               Android
Automation Engine:      UIAutomator2
```

---

### Component Dependencies

```
TS Config (tsconfig.json)
    ↑
    │
    ├─ All .ts files compiled to JS
    │
    ├─ Type checking enabled
    │
    └─ Target ES2020, Module ESM


Playwright Config (playwright.config.ts)
    ↑
    │
    ├─ Test directory: ./tests
    │
    ├─ Report: HTML
    │
    └─ Retry: 0 (on dev)


package.json
    ↑
    │
    ├─ Dependencies:
    │  ├─ @playwright/test (^1.x)
    │  ├─ webdriverio (^8.x)
    │  └─ typescript (^5.x)
    │
    └─ Scripts:
       └─ test: playwright test
```

---

This visual guide helps you understand how all components work together! 🎯
