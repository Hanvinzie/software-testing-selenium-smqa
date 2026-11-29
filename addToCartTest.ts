import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome';
import * as assert from 'assert';

async function runAddToCartTest() {
  const options = new chrome.Options();
  options.addArguments('--disable-notifications');
  options.setUserPreferences({
    'credentials_enable_service': false,
    'profile.password_manager_enabled': false,
    'profile.password_manager_leak_detection': false,
  });

  const driver: WebDriver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();

  try {
    console.log('1. Membuka SauceDemo dan melakukan login...');
    await driver.get('https://www.saucedemo.com/');
    await driver.wait(until.elementLocated(By.id('user-name')), 5000).sendKeys('standard_user');
    await driver.findElement(By.id('password')).sendKeys('secret_sauce');
    await driver.findElement(By.id('login-button')).click();

    // menunggu halaman katalog produk loading
    await driver.wait(until.urlContains('/inventory.html'), 5000);

    console.log('2. Menambahkan produk "Sauce Labs Backpack" ke keranjang...');
    const addToCartBtn = await driver.wait(
      until.elementLocated(By.css('[data-test="add-to-cart-sauce-labs-backpack"]')),
      5000
    );
    await addToCartBtn.click();

    // verifikasi angka pada ikon keranjang menjadi 1
    const cartBadge = await driver.wait(
      until.elementLocated(By.css('[data-test="shopping-cart-badge"]')),
      5000
    );
    const badgeCount = await cartBadge.getText();
    assert.strictEqual(badgeCount, '1', 'Jumlah item di badge keranjang harus 1!');

    console.log('3. Membuka halaman keranjang dan memverifikasi isi...');
    await driver.findElement(By.css('[data-test="shopping-cart-link"]')).click();
    await driver.wait(until.urlContains('/cart.html'), 5000);

    const itemNameElement = await driver.wait(
      until.elementLocated(By.css('[data-test="inventory-item-name"]')),
      5000
    );
    const itemName = await itemNameElement.getText();
    assert.strictEqual(itemName, 'Sauce Labs Backpack', 'Nama produk di keranjang tidak sesuai!');

    console.log('✅ TEST PASSED: Produk berhasil ditambahkan dan terverifikasi di keranjang.');
    await driver.sleep(3000);

  } catch (error) {
    console.error('❌ TEST FAILED:', error);
  } finally {
    await driver.quit();
  }
}

runAddToCartTest();