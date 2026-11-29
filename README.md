# Software Testing Selenium SMQA

Kumpulan skrip automation testing menggunakan **Selenium WebDriver (TypeScript)** dan **load testing** menggunakan **k6** sebagai bagian dari tugas mata kuliah Software Measurement & Quality Assurance (SMQA).

## Daftar Isi

- [Tech Stack](#tech-stack)
- [Struktur Proyek](#struktur-proyek)
- [Prasyarat](#prasyarat)
- [Instalasi](#instalasi)
- [Menjalankan Test](#menjalankan-test)
- [Skenario Pengujian](#skenario-pengujian)
- [Load Testing](#load-testing)
- [Catatan](#catatan)

## Tech Stack

| Komponen | Keterangan |
| --- | --- |
| [Selenium WebDriver](https://www.selenium.dev/) | Automation browser untuk E2E testing |
| TypeScript | Bahasa utama untuk skrip UI testing |
| [tsx](https://github.com/privatenumber/tsx) | Menjalankan file `.ts` langsung tanpa build |
| [k6](https://k6.io/) | Load / performance testing |
| Node.js `assert` | Assertion hasil pengujian |
| Google Chrome | Browser yang digunakan WebDriver |

## Struktur Proyek

```
.
├── loginTest.ts        # E2E test: login SauceDemo
├── searchTest.ts       # E2E test: pencarian di Wikipedia
├── addToCartTest.ts    # E2E test: tambah produk ke keranjang SauceDemo
├── loadTest.js         # Load test dengan k6 (10 VU / 15 detik)
├── package.json
├── tsconfig.json
└── README.md
```

## Prasyarat

- **Node.js** versi 18+ (disarankan versi LTS terbaru)
- **Google Chrome** terpasang di komputer
- **ChromeDriver** — Selenium 4 sudah dilengkapi Selenium Manager sehingga driver biasanya terunduh otomatis
- **k6** (khusus load testing)
  ```bash
  # macOS
  brew install k6
  ```

## Instalasi

```bash
git clone https://github.com/Hanvinzie/software-testing-selenium-smqa.git
cd software-testing-selenium-smqa
npm install
```

## Menjalankan Test

Semua skrip E2E dijalankan dengan `tsx`:

```bash
# Login test
npx tsx loginTest.ts

# Search test (Wikipedia)
npx tsx searchTest.ts

# Add to cart test
npx tsx addToCartTest.ts
```

Setiap skrip akan menampilkan log langkah pengujian di terminal, lalu menutup browser secara otomatis. Jika seluruh assertion terpenuhi, output akan menampilkan:

```
✅ TEST PASSED: ...
```

Jika ada langkah yang gagal, akan tampil:

```
❌ TEST FAILED: ...
```

## Skenario Pengujian

### 1. Login Test — `loginTest.ts`

Menguji proses autentikasi pada [SauceDemo](https://www.saucedemo.com/).

| Langkah | Aksi | Ekspektasi |
| --- | --- | --- |
| 1 | Buka `https://www.saucedemo.com/` | Halaman login tampil |
| 2 | Isi username `standard_user` dan password `secret_sauce` | Input terisi |
| 3 | Klik tombol `login-button` | Redirect ke `/inventory.html` |
| 4 | Verifikasi URL dan judul halaman | URL berakhir `/inventory.html` dan judul halaman `Products` |

Chrome dijalankan dengan opsi `--disable-notifications` serta preferensi untuk mematikan password manager dan deteksi kebocoran password.

### 2. Search Test — `searchTest.ts`

Menguji fitur pencarian pada [Wikipedia](https://en.wikipedia.org/wiki/Main_Page).

| Langkah | Aksi | Ekspektasi |
| --- | --- | --- |
| 1 | Buka halaman utama Wikipedia | Halaman utama tampil |
| 2 | Ketik `Software testing` pada kolom `search` lalu tekan Enter | Halaman hasil pencarian tampil |
| 3 | Verifikasi judul artikel dan URL | Judul `Software testing`, URL memuat `Software_testing` |

### 3. Add to Cart Test — `addToCartTest.ts`

Menguji alur login → tambah produk → verifikasi keranjang pada SauceDemo.

| Langkah | Aksi | Ekspektasi |
| --- | --- | --- |
| 1 | Login dengan `standard_user` / `secret_sauce` | Masuk ke `/inventory.html` |
| 2 | Klik tombol tambah untuk produk **Sauce Labs Backpack** | Badge keranjang bernilai `1` |
| 3 | Buka halaman keranjang | URL `/cart.html` dan produk **Sauce Labs Backpack** ada di keranjang |

### Implementasi Teknis

- Menggunakan `driver.wait(until.elementLocated(...), 5000)` untuk menunggu elemen muncul (menghindari *flaky test* akibat timing).
- Locator memakai `By.id`, `By.name`, `By.css` dengan atribut `data-test` milik SauceDemo.
- Verifikasi hasil menggunakan `assert.strictEqual` dan `assert.ok` dari modul `assert` bawaan Node.js.
- `driver.quit()` dipanggil di blok `finally` agar browser selalu tertutup meskipun test gagal.
- Jeda `driver.sleep(3000)` di akhir test agar hasil dapat dilihat/di-screenshot sebelum browser ditutup.

## Load Testing

`loadTest.js` mensimulasikan **10 virtual users selama 15 detik** dengan jeda 1 detik per iterasi per user, mengirim `GET` ke `https://test.k6.io`.

```bash
k6 run loadTest.js
```

Threshold/check yang diverifikasi:

| Check | Kriteria |
| --- | --- |
| `status is 200` | Response HTTP berstatus 200 |
| `response time < 500ms` | Waktu respons di bawah 500 ms |

## Catatan

- Test E2E membutuhkan koneksi internet karena mengakses situs publik.
- SauceDemo dan Wikipedia adalah situs publik yang dapat berubah sewaktu-waktu; jika locator berubah, sesuaikan selector pada skrip terkait.
- Untuk laporan hasil, tangkap layar terminal setelah muncul `✅ TEST PASSED`.
- Skrip ini berjalan secara *headful* (browser terlihat). Untuk mode tanpa tampilan, tambahkan argumen `--headless=new` pada `chrome.Options`.
