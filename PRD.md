# Product Requirements Document (PRD): Aplikasi Pelacak Keuangan Pribadi & Generator Laporan

| Atribut | Detail |
| --- | --- |
| **Versi Dokumen** | 1.0 (MVP) |
| **Konteks** | Tugas Akhir Mata Kuliah Pemrograman Web |
| **Tech Stack** | HTML5, CSS3, Vanilla JavaScript (ES Modules) |
| **Arsitektur** | 100% Client-Side (Tanpa Backend) |

---

## 1. Ringkasan Produk & Tujuan

Aplikasi ini membantu pengguna mencatat pemasukan dan pengeluaran harian, memantau distribusi anggaran secara visual, serta mencetak laporan keuangan bulanan ke format PDF langsung dari browser.

**Tujuan utama proyek:**

* Menyediakan alat pencatatan keuangan yang cepat, privat, dan dapat digunakan langsung tanpa proses registrasi akun.
* Mendemonstrasikan penguasaan fundamental pengembangan web frontend: pengelolaan formulir, manipulasi DOM, penyimpanan lokal, visualisasi grafik, dan tata letak cetak dokumen.

## 2. Target Pengguna

* **Pengguna Utama:** Mahasiswa atau individu yang membutuhkan pencatat arus kas ringan dan rekap laporan bulanan secara lokal.
* **Penilai Akademik:** Dosen penguji yang mengevaluasi fungsionalitas CRUD sisi klien, kualitas kode modular, desain antarmuka responsif, dan kerapian hasil cetak laporan.

## 3. Kebutuhan Fungsional (Functional Requirements)

| ID | Fitur | Deskripsi & Kriteria Penerimaan | Prioritas |
| --- | --- | --- | --- |
| **FR-01** | **Manajemen Transaksi (CRUD)** | Pengguna dapat menambah, mengubah, dan menghapus transaksi dengan isian tanggal, jenis (pemasukan/pengeluaran), kategori, nominal, dan keterangan. Sistem menolak input kosong atau nominal kurang dari sama dengan 0. | Tinggi (MVP) |
| **FR-02** | **Ringkasan Saldo & Filter** | Dasbor menampilkan kartu total saldo, total pemasukan, dan total pengeluaran secara otomatis. Pengguna dapat menyaring daftar transaksi berdasarkan bulan, jenis, dan kategori. | Tinggi (MVP) |
| **FR-03** | **Visualisasi Grafik Anggaran** | Aplikasi menampilkan grafik donat atau batang (Canvas/SVG) yang memecah persentase pengeluaran per kategori. Grafik diperbarui otomatis setiap kali data atau filter bulan berubah. | Tinggi (MVP) |
| **FR-04** | **Penyimpanan & Cadangan Data** | Seluruh transaksi tersimpan otomatis di `localStorage`. Tersedia tombol **Ekspor JSON** untuk mengunduh cadangan data dan **Impor JSON** untuk memulihkan data dengan validasi struktur berkas. | Tinggi (MVP) |
| **FR-05** | **Generator Laporan PDF** | Tombol **Cetak / Simpan PDF** memicu dialog cetak browser (`window.print()`) dengan aturan `@media print`. Dokumen cetak hanya memuat kop laporan, periode bulan, ringkasan saldo, grafik, dan tabel transaksi. | Tinggi (MVP) |
| **FR-06** | **Batas Anggaran Bulanan** | Pengguna dapat menetapkan batas maksimum pengeluaran bulanan. Indikator progres berubah warna saat pengeluaran mencapai 80% atau melebihi batas. | Sedang (Opsional) |

## 4. Kebutuhan Non-Fungsional (Non-Functional Requirements)

* **Kinerja:** Pembaruan tabel, kartu saldo, dan grafik selesai dalam waktu kurang dari 100 milidetik untuk kapasitas hingga 500 baris transaksi.
* **Responsivitas:** Antarmuka menyesuaikan layar desktop (minimal lebar 1024px) dan perangkat seluler (minimal lebar 360px) menggunakan CSS Grid dan Flexbox.
* **Akurasi Angka:** Seluruh perhitungan nominal memakai bilangan bulat (Rupiah) agar bebas dari galat pembulatan desimal (*floating-point*) JavaScript.
* **Keamanan Input:** Teks keterangan transaksi ditampilkan menggunakan `textContent` atau fungsi sanitasi untuk mencegah eksekusi skrip berbahaya (XSS).
* **Kerapian Cetak:** Tata letak cetak sesuai ukuran kertas A4 dengan margin rapi tanpa memotong baris tabel secara acak pada browser Chrome, Edge, dan Firefox.

## 5. Model Data (Skema `localStorage`)

Seluruh transaksi disimpan sebagai array objek JSON di bawah kunci `finance_tracker_transactions`:

```json
[
  {
    "id": "trx_1733230001",
    "date": "2026-12-03",
    "type": "expense",
    "category": "Makanan",
    "amount": 35000,
    "note": "Makan siang kantin"
  }
]

```

## 6. Alur Pengguna Utama (Core User Flow)

1. Pengguna membuka aplikasi; sistem memuat data tersimpan dari `localStorage` dan menampilkan ringkasan bulan berjalan.
2. Pengguna mengisi formulir transaksi baru dan menekan tombol simpan.
3. Sistem memvalidasi input, menyimpan data, lalu langsung memperbarui daftar tabel, kartu saldo, dan grafik persentase.
4. Pengguna memilih filter bulan tertentu untuk meninjau pengeluaran periode tersebut.
5. Pengguna menekan tombol **Cetak PDF** untuk menyimpan laporan bulanan atau tombol **Ekspor JSON** untuk mencadangkan data lokal.

## 7. Batasan Ruang Lingkup (Out of Scope)

* Tidak ada server backend, basis data jarak jauh, maupun sistem login/registrasi pengguna.
* Tidak ada sinkronisasi data otomatis antar perangkat atau browser yang berbeda.
* Tidak ada integrasi API perbankan, *e-wallet*, atau konversi mata uang asing otomatis.

## 8. Kriteria Keberhasilan (Definition of Done)

* Semua fitur prioritas Tinggi (FR-01 sampai FR-05) berjalan normal tanpa pesan galat di konsol browser.
* Data transaksi tetap tersedia setelah pengguna memuat ulang (*refresh*) halaman browser.
* Berkas hasil ekspor JSON dapat diimpor kembali tanpa merusak format data.
* Pratinjau cetak PDF menampilkan laporan bersih bebas dari formulir input dan tombol aksi.
