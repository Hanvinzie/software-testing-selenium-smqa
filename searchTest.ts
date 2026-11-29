import { Builder, By, Key, until, WebDriver } from 'selenium-webdriver';
import * as assert from 'assert';

async function runSearchTest() {
  const driver: WebDriver = await new Builder().forBrowser('chrome').build();

  try {
    console.log('1. Membuka halaman utama Wikipedia...');
    await driver.get('https://en.wikipedia.org/wiki/Main_Page');

    console.log('2. Mengetikkan kata kunci "Software testing" di kolom pencarian...');
    const searchInput = await driver.wait(
      until.elementLocated(By.name('search')),
      5000
    );
    await searchInput.sendKeys('Software testing', Key.RETURN);

    console.log('3. Memverifikasi halaman hasil pencarian...');
    const headingElement = await driver.wait(
      until.elementLocated(By.id('firstHeading')),
      5000
    );

    const headingText = await headingElement.getText();
    const currentUrl = await driver.getCurrentUrl();

    assert.strictEqual(headingText, 'Software testing', 'Judul artikel tidak sesuai!');
    assert.ok(currentUrl.includes('Software_testing'), 'URL artikel tidak sesuai!');

    console.log('✅ TEST PASSED: Pencarian berhasil dan menampilkan halaman "Software testing".');
    await driver.sleep(3000);

  } catch (error) {
    console.error('❌ TEST FAILED:', error);
  } finally {
    await driver.quit();
  }
}

runSearchTest();