# 📱 Mobile Automation Plan (Playwright Test + Appium + POM)

# 🔧 1. Purpose

This project automates a **native Android app** using:

- **Playwright Test** → test runner
- **Appium** → mobile automation engine
- **WebdriverIO/Appium client** → driver that interacts with the device
- **POM (Page Object Model)** → reusable screen abstractions

Playwright does _not_ control the device.  
All device actions happen through **Appium driver**.

---

# 📁 2. Project Structure

Use the following folders:

```
mobile-automation/
  pages/
  tests/
  fixtures/
  config/
  utils/
```

Purpose:

- `pages/` → mobile screen classes
- `tests/` → test cases
- `fixtures/` → shared driver setup
- `config/` → capabilities
- `utils/` → data & helpers

---

# ⚙️ 3. Capabilities Setup (High-Level)

You must define:

- platform (Android)
- automation engine (UIAutomator2)
- device name
- appPackage
- appActivity

Minimal example (concept only):

```
platformName: Android
automationName: UIAutomator2
deviceName: Android Emulator
```

---

# 🧱 4. Page Object Model (Light Code Example)

Each screen is a class storing element locators and simple actions.

Example (few lines only):

```
username = () => driver.$("id=username_field");
password = () => driver.$("id=password_field");
await this.loginButton().click();
```

Guideline:

- POM = selectors + actions
- No assertions inside POM
- No test logic in POM

---

# 🧰 5. Fixtures (Driver Provider)

Fixtures create the **driver** once per test and clean it afterward.

Minimal concept:

```
const driver = await remote({...capabilities});
await use(driver);
await driver.deleteSession();
```

Purpose:

- Keep tests short
- Reuse driver setup
- Standardize session handling

---

# 📦 6. Utils Folder

Store:

- test users
- helper timing functions
- constants

Example:

```
users.valid = { username: "...", password: "..." }
```

---

# 🧪 7. Test Execution Flow (How Every Test Works)

Each test should follow:

1. Start Appium server
2. Emulator running
3. Fixture creates driver
4. Call POM actions (tap, type, scroll)
5. Validate expected screen
6. End session

Minimal example:

```
await loginScreen.login("user", "pass");
await homeScreen.verifyLoaded();
```

---

# 🧪 8. Mobile Test Scenarios (Team-Level Quality)

## 🔵 Scenario 1 — Login (Valid Credentials)

**Goal:** Verify user can authenticate successfully.

**Steps:**

1. Launch app
2. Enter username/password
3. Tap Login
4. Verify landing screen

---

## 🔵 Scenario 2 — Add Product to Cart

**Goal:** Ensure user can add items.

**Steps:**

1. Login
2. Select an item
3. Tap “Add to cart”
4. Confirm cart badge increases

---

## 🔵 Scenario 3 — Remove Product From Cart

**Goal:** Validate cart functionality behaves correctly.

**Steps:**

1. Add an item
2. Open cart
3. Remove item
4. Confirm cart is empty

---

## 🔵 Scenario 4 — Complete Checkout

**Goal:** Validate end-to-end ordering.

**Steps:**

1. Add item
2. Open cart
3. Start checkout
4. Fill in info
5. Complete purchase
6. Validate confirmation message

---

# 🛠 9. Engineering Rules for Testers

- Do not use Playwright's `page` object (mobile ≠ web)
- All interactions must use **Appium driver**
- Keep tests short, readable, scenario-focused
- Move all selectors + logic into POM files
- Use meaningful method names: `login()`, `addToCart()`, etc.
- One test = one scenario

---

# 🎉 End of Guide

Complete the POM classes and automate all four scenarios using the structure above.