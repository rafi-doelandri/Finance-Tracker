# Pelacak Keuangan Pribadi

Aplikasi web pencatat pemasukan dan pengeluaran harian yang berjalan penuh di sisi klien. Proyek ini dibuat sebagai tugas akhir mata kuliah Pemrograman Web menggunakan HTML5, CSS3 murni, dan Vanilla JavaScript (ES Modules) tanpa backend maupun pustaka pihak ketiga.

Seluruh transaksi tersimpan di `localStorage` browser pengguna. Pengguna dapat memantau ringkasan saldo, melihat porsi pengeluaran per kategori pada grafik donat SVG, menetapkan batas anggaran bulanan, mencadangkan data ke JSON, dan mencetak laporan bulanan ke PDF berukuran A4.

## Fitur yang Tersedia

### Pencatatan Transaksi (FR-01)
Pengguna dapat menambah, mengubah, dan menghapus transaksi dengan tanggal, jenis (`expense` atau `income`), kategori, nominal bilangan bulat Rupiah, dan keterangan maksimal 120 karakter. Formulir menolak input kosong, nominal kurang dari atau sama dengan 0, desimal, dan kategori yang tidak sesuai jenis transaksi. Pesan kesalahan tampil langsung di bawah kolom terkait tanpa memakai `alert()` atau `confirm()`.

Kategori pengeluaran mencakup Makanan, Transportasi, Tagihan & Utilitas, Belanja, Pendidikan, Kesehatan, Hiburan, dan Lainnya. Kategori pemasukan mencakup Gaji, Uang Saku, Freelance, Beasiswa, Investasi, dan Lainnya.

### Ringkasan Saldo dan Filter (FR-02)
Tiga kartu ringkasan menampilkan total saldo, total pemasukan, dan total pengeluaran untuk periode aktif. Pengguna dapat mengganti bulan pada pemilih periode di bagian atas atau beralih ke tampilan Semua Periode. Di atas tabel riwayat tersedia filter jenis, kategori, dan pencarian keterangan secara langsung.

Jika transaksi baru disimpan pada bulan yang berbeda dari periode aktif, tampilan otomatis berpindah ke bulan transaksi tersebut agar data baru langsung terlihat.

### Grafik Distribusi Pengeluaran (FR-03)
Grafik donat SVG memecah pengeluaran periode aktif berdasarkan kategori dan menampilkan total pengeluaran di tengah lingkaran. Grafik memakai maksimal enam segmen warna: lima kategori pengeluaran terbesar mengambil warna `#0F766E`, `#0284C7`, `#D97706`, `#7C3AED`, dan `#DB2777`, sedangkan kategori keenam dan seterusnya digabung ke `Lainnya` dengan warna `#64748B`. Saat periode aktif belum memiliki pengeluaran, panel menampilkan lingkaran garis putus-putus dan petunjuk singkat.

### Penyimpanan Lokal dan Cadangan JSON (FR-04)
Setiap penambahan, perubahan, dan penghapusan transaksi langsung disimpan ke `localStorage` pada kunci `finance_tracker_transactions`. Tombol Ekspor JSON mengunduh berkas `pelacak-keuangan-YYYY-MM-DD.json`. Tombol Impor JSON memvalidasi format JSON, struktur array, keunikan `id`, format tanggal `YYYY-MM-DD`, kesesuaian kategori, dan nominal bilangan bulat sebelum mengganti data. Jika daftar transaksi saat ini tidak kosong, aplikasi menampilkan modal konfirmasi terlebih dahulu agar data tidak tertimpa tanpa sengaja.

### Generator Laporan PDF (FR-05)
Tombol Cetak PDF memicu `window.print()` dengan aturan `@page { size: A4 portrait; margin: 15mm; }` dan `@media print`. Saat dicetak, kop laporan berjudul Laporan Keuangan Bulanan tampil di bagian atas bersama periode aktif dan waktu cetak. Formulir input, bilah filter, tombol Top Bar, footer, modal, toast, dan kolom Aksi tabel disembunyikan dari dokumen cetak. Breakpoint responsif dibatasi ke `@media screen` agar lebar kertas A4 portrait tetap menampilkan kartu ringkasan tiga kolom dan tabel lima kolom utuh.

### Batas Anggaran Bulanan (FR-06)
Kartu batas anggaran berada di bawah kartu ringkasan dan tersimpan pada kunci `localStorage` terpisah (`finance_tracker_monthly_budget`). Bilah progres berubah warna dan label status sesuai persentase pemakaian bulan aktif:

| Pemakaian | Status | Warna Bilah |
| --- | --- | --- |
| Di bawah 80% | Dalam Batas | `#0F766E` |
| 80% sampai 100% | Mendekati Batas | `#B45309` |
| Di atas 100% | Melebihi Batas | `#B91C1C` |

Saat filter Semua Periode dipilih, kartu batas anggaran tetap membandingkan pengeluaran bulan berjalan agar batas bulanan tidak tercampur dengan total lintas bulan. Jika batas belum ditetapkan, kartu ini tidak ikut dicetak pada laporan PDF.

## Persyaratan

Sebelum menjalankan proyek, pastikan lingkungan Anda memenuhi kebutuhan berikut:

- Browser web dengan dukungan ES Modules, CSS Grid, `localStorage`, dan `@media print` (Chrome, Edge, atau Firefox).
- Salah satu penyedia server HTTP lokal untuk memuat berkas ES Modules: Python 3 (`python -m http.server`), Node.js (`npx serve`), atau ekstensi Live Server di VS Code.
- Node.js (opsional), hanya diperlukan jika Anda ingin menjalankan skrip unit test di folder `tests/` yang memakai modul bawaan `node:assert/strict` dan `node:fs`.
- Koneksi internet (opsional), hanya untuk memuat huruf Plus Jakarta Sans dari Google Fonts. Tanpa koneksi internet, tampilan memakai huruf cadangan sistem (`system-ui`).

Proyek ini tidak membutuhkan `npm install`, proses build, maupun server database.

## Cara Menjalankan di Lokal

Aplikasi ini memuat skrip menggunakan `<script type="module">`, sehingga harus dibuka lewat server HTTP lokal, bukan langsung dari `file://`.

Pilih salah satu perintah berikut dari folder akar proyek:

```bash
# Menggunakan Python 3
python -m http.server 4173
```

```bash
# Atau menggunakan Node.js (npx)
npx serve -l 4173 .
```

Setelah server berjalan, buka `http://localhost:4173` di browser (Chrome, Edge, atau Firefox). Anda juga dapat memakai ekstensi Live Server di VS Code dengan membuka `index.html`.

## Struktur Proyek

```text
finnace-tracker/
├── index.html            Halaman utama semantik HTML5 dan kerangka cetak
├── css/
│   └── styles.css        Token desain, tata letak responsif, dan @media print A4
├── js/
│   ├── app.js            Entry point ES Module dan penghubung event DOM
│   ├── store.js          Operasi CRUD, persistensi localStorage, ekspor JSON
│   ├── ui.js             Render tabel aman XSS (textContent), form, modal, toast
│   ├── chart.js          Renderer grafik donat SVG dan daftar legenda
│   └── utils.js          Parser bilangan bulat Rupiah, validasi, filter, agregasi
├── tests/
│   ├── fr01.test.mjs     Uji parser Rupiah, validasi formulir, dan CRUD
│   ├── fr02.test.mjs     Uji kalkulasi saldo dan filter multi-kriteria
│   ├── fr03.test.mjs     Uji pemecahan kategori grafik dan performa 500 baris
│   ├── fr04.test.mjs     Uji validasi JSON, localStorage, dan round-trip cadangan
│   ├── fr05.test.mjs     Uji format waktu cetak dan aturan @media print
│   └── fr06.test.mjs     Uji batas progres 80%/100% dan persistensi anggaran
├── PRD.md                Spesifikasi kebutuhan produk
├── DESIGN.md             Panduan warna, tipografi, dan tata letak
└── AGENTS.md             Aturan pengerjaan proyek
```

## Skema Penyimpanan Data

Daftar transaksi disimpan sebagai array JSON di bawah kunci `finance_tracker_transactions`:

```json
[
  {
    "id": "trx_1733230001_1",
    "date": "2026-12-03",
    "type": "expense",
    "category": "Makanan",
    "amount": 35000,
    "note": "Makan siang kantin"
  }
]
```

Batas anggaran bulanan disimpan sebagai angka bulat string di bawah kunci `finance_tracker_monthly_budget` (misalnya `"1500000"`). Seluruh nominal dihitung memakai bilangan bulat JavaScript (`Number.isSafeInteger`) agar terhindar dari galat pembulatan desimal. Keterangan transaksi dirender memakai `textContent` sehingga teks bermuatan tag HTML atau skrip tampil apa adanya tanpa dieksekusi.

## Pengujian

Seluruh pengujian logika menggunakan modul `node:assert/strict` bawaan Node.js tanpa instalasi dependensi. Jalankan dari folder akar proyek:

```powershell
node tests/fr01.test.mjs
node tests/fr02.test.mjs
node tests/fr03.test.mjs
node tests/fr04.test.mjs
node tests/fr05.test.mjs
node tests/fr06.test.mjs
```

## Batasan

1. Data hanya tersimpan di browser dan perangkat yang sedang digunakan. Tidak ada server backend, akun pengguna, atau sinkronisasi otomatis antar perangkat.
2. Tidak ada koneksi ke API bank, dompet digital, maupun konversi mata uang asing.
3. Berkas Ekspor JSON mengikuti skema array transaksi pada `PRD.md`, sehingga hanya mencadangkan riwayat transaksi dan tidak menyertakan nilai batas anggaran bulanan.
4. Pratinjau cetak A4 bergantung pada dukungan `@page` dan opsi grafis latar browser pengguna (Chrome, Edge, atau Firefox).
