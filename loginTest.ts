import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome';
import * as assert from 'assert';

async function runLoginTest() {
  // konfigurasi Chrome agar tidak muncul notif apapun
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
    console.log('Membuka halaman SauceDemo...');
    await driver.get('https://www.saucedemo.com/');

    console.log('Memasukkan kredensial login...');
    const usernameInput = await driver.wait(until.elementLocated(By.id('user-name')), 5000);
    await usernameInput.sendKeys('standard_user');
    await driver.findElement(By.id('password')).sendKeys('secret_sauce');

    console.log('Menekan tombol Login...');
    await driver.findElement(By.id('login-button')).click();

    // menunggu hingga URL berubah dan element inventory muncul
    await driver.wait(until.urlContains('/inventory.html'), 5000);
    const titleElement = await driver.wait(
      until.elementLocated(By.css('[data-test="title"]')),
      5000
    );

    // verifikasi hasil pengujian
    const currentUrl = await driver.getCurrentUrl();
    const pageTitle = await titleElement.getText();

    assert.strictEqual(currentUrl, 'https://www.saucedemo.com/inventory.html', 'URL tidak sesuai!');
    assert.strictEqual(pageTitle, 'Products', 'Judul halaman tidak sesuai!');

    console.log('✅ TEST PASSED: Berhasil login dan masuk ke halaman Products.');

    // jeda 3 detik untuk screenshot
    await driver.sleep(3000);

  } catch (error) {
    console.error('❌ TEST FAILED:', error);
  } finally {
    await driver.quit();
  }
}

runLoginTest();