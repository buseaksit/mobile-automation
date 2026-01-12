import { Browser } from "webdriverio";

/**
 * ProductsPage represents the products screen of the Swag Labs mobile app
 * Contains locators and interaction methods for the products list
 */
export class ProductsPage {
  driver: Browser;

  constructor(driver: Browser) {
    this.driver = driver;
  }

  // Locators using WebdriverIO syntax
  productsList = () => this.driver.$('id=products_list');
  productItem = (index: number) => this.driver.$(`id=product_item_${index}`);
  productTitle = () => this.driver.$('id=product_title');
  productPrice = () => this.driver.$('id=product_price');
  addToCartButton = () => this.driver.$('id=add_to_cart');
  cartBadge = () => this.driver.$('id=cart_badge');
  cartButton = () => this.driver.$('id=cart_button');
  backButton = () => this.driver.$('id=back_button');

  /**
   * Wait for products list to be displayed
   * @param timeoutMs - Optional timeout in milliseconds (default 5000)
   */
  async waitForProductsListDisplayed(timeoutMs: number = 5000): Promise<void> {
    await (await this.productsList()).waitForDisplayed({
      timeout: timeoutMs,
    });
  }

  /**
   * Get the number of products displayed
   */
  async getProductCount(): Promise<number> {
    const productList = await this.productsList();
    const products = await productList.$$('//android.widget.FrameLayout[@resource-id="com.swaglabsmobileapp:id/product_item"]');
    return products.length;
  }

  /**
   * Click on a specific product by index
   * @param index - Product index (0-based)
   */
  async selectProduct(index: number): Promise<void> {
    const product = await this.productItem(index);
    await product.click();
  }

  /**
   * Add currently viewed product to cart
   */
  async addToCart(): Promise<void> {
    const button = await this.addToCartButton();
    await button.click();
  }

  /**
   * Check if cart badge is visible and get its count
   */
  async getCartBadgeCount(): Promise<string> {
    const badge = await this.cartBadge();
    const isDisplayed = await badge.isDisplayed().catch(() => false);
    
    if (isDisplayed) {
      return await badge.getText();
    }
    return "0";
  }

  /**
   * Navigate to cart
   */
  async goToCart(): Promise<void> {
    const button = await this.cartButton();
    await button.click();
  }

  /**
   * Navigate back to previous screen
   */
  async goBack(): Promise<void> {
    const button = await this.backButton();
    await button.click();
  }

  /**
   * Scroll down in products list to load more items
   */
  async scrollDown(): Promise<void> {
    // Use touchAction for swipe/scroll in WebdriverIO
    await this.driver.touchAction([
      { action: 'press', x: 200, y: 300 },
      { action: 'moveTo', x: 200, y: 100 },
      { action: 'release' },
    ]);
  }

  /**
   * Get product details (title and price) for a product at index
   */
  async getProductDetails(index: number): Promise<{ title: string; price: string }> {
    await this.selectProduct(index);
    const title = await (await this.productTitle()).getText();
    const price = await (await this.productPrice()).getText();
    return { title, price };
  }
}