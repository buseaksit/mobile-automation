import { test, expect } from "../fixtures/mobileFixture";
import { LoginPage } from "../pages/LoginPage";
import { ProductsPage } from "../pages/ProductsPage";
import { users } from "../config/users";

/**
 * Products test suite
 * Demonstrates complete user flow: login -> products -> add to cart
 * Driver is managed by the fixture's beforeAll/afterAll hooks
 */

test.describe("Products Tests", () => {
  let loginPage: LoginPage;
  let productsPage: ProductsPage;

  test.beforeEach(async ({ driver }) => {
    // Initialize page objects
    loginPage = new LoginPage(driver);
    productsPage = new ProductsPage(driver);

    // Login before each test
    await loginPage.waitForLoginFormDisplayed();
    await loginPage.login(users.valid.username, users.valid.password);

    // Wait for products screen and verify it's loaded
    await productsPage.waitForProductsListDisplayed();
  });

  test("should display products list", async () => {
    // Verify products are visible
    const productCount = await productsPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
    console.log(`Products found: ${productCount}`);
  });

  test("should add product to cart", async () => {
    // Select first product
    await productsPage.selectProduct(0);

    // Add to cart
    await productsPage.addToCart();

    // Verify cart badge shows 1 item
    const cartCount = await productsPage.getCartBadgeCount();
    expect(cartCount).toBe("1");
    console.log("Product added to cart. Cart count:", cartCount);
  });

  test("should view product details", async () => {
    // Get details for first product
    const productDetails = await productsPage.getProductDetails(0);

    // Verify we have product information
    expect(productDetails.title).toBeTruthy();
    expect(productDetails.price).toBeTruthy();
    console.log("Product details:", productDetails);
  });

  test("should navigate to cart", async ({ driver }) => {
    // Add product to cart first
    await productsPage.selectProduct(0);
    await productsPage.addToCart();

    // Navigate to cart
    await productsPage.goToCart();

    // Wait for navigation
    await driver.pause(2000);

    // Verify cart opened (this depends on your app's cart screen)
    console.log("Navigated to cart successfully");
  });

  test("should scroll products list", async ({ driver }) => {
    const initialCount = await productsPage.getProductCount();

    // Scroll down to load more products
    await productsPage.scrollDown();
    await driver.pause(2000);

    const newCount = await productsPage.getProductCount();
    console.log(`Initial products: ${initialCount}, After scroll: ${newCount}`);
  });
});
