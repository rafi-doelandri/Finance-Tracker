# DESIGN.md — Aplikasi Pelacak Keuangan Pribadi & Generator Laporan

## 1. Visual Theme & Atmosphere

Aplikasi ini mengusung estetika **Clean Financial Ledger** yang tenang, presisi, dan bebas distraksi visual. Antarmuka menempatkan angka arus kas sebagai fokus utama di atas permukaan putih bersih dan latar abu-abu lembut.

* **Suasana:** Profesional, ringan, dan dapat dipercaya layaknya buku kas digital modern.
* **Kepadatan Informasi:** Seimbang (*balanced density*). Jarak antar elemen cukup lega agar pengguna mudah memindai nominal Rupiah tanpa lelah mata.
* **Filosofi Dual-Surface:** Desain dibangun sejak awal untuk dua media sekaligus—interaktif di layar browser dan steril untuk dokumen cetak PDF berukuran A4.

---

## 2. Color Palette & Roles

Seluruh warna menggunakan peran semantik yang ketat. Jangan menukar warna antar peran.

| Nama Token | Nilai Hex | Peran Fungsional |
| --- | --- | --- |
| **Slate Mist** (`--color-bg-page`) | `#F8FAFC` | Latar utama halaman di belakang seluruh kartu. |
| **Pure Paper** (`--color-bg-surface`) | `#FFFFFF` | Permukaan kartu KPI, panel formulir, grafik, tabel, dan latar cetak A4. |
| **Soft Slate** (`--color-bg-subtle`) | `#F1F5F9` | Latar header tabel, badge kategori, dan area *hover* baris. |
| **Hairline Border** (`--color-border`) | `#E2E8F0` | Garis pemisah tipis `1px` pada kartu, input, dan tabel. |
| **Ink Primary** (`--color-text-primary`) | `#0F172A` | Judul halaman, nominal saldo utama, dan teks isi utama. |
| **Ink Secondary** (`--color-text-secondary`) | `#475569` | Label formulir, judul kolom tabel, dan keterangan sekunder. |
| **Ink Muted** (`--color-text-muted`) | `#94A3B8` | Teks *placeholder*, tanggal sekunder, dan pesan status kosong. |
| **Deep Teal** (`--color-brand`) | `#0F766E` | Aksi utama (tombol Simpan, Cetak PDF), fokus input, dan progres anggaran normal. |
| **Deep Teal Hover** (`--color-brand-hover`) | `#115E59` | Status *hover* dan *active* untuk tombol aksi utama. |
| **Emerald Income** (`--color-income`) | `#15803D` | Teks nominal pemasukan dan indikator arus masuk (latar lembut `#DCFCE7`). |
| **Crimson Expense** (`--color-expense`) | `#B91C1C` | Teks nominal pengeluaran, validasi error, tombol hapus, dan anggaran berlebih (latar lembut `#FEE2E2`). |
| **Amber Warning** (`--color-warning`) | `#B45309` | Peringatan batas anggaran saat mencapai 80% hingga 100% (latar lembut `#FEF3C7`). |

**Palet Grafik Kategori (Berurutan):**
Gunakan maksimal enam warna kontras untuk segmen grafik donat: `#0F766E` (Teal), `#0284C7` (Sky), `#D97706` (Amber), `#7C3AED` (Violet), `#DB2777` (Pink), dan `#64748B` (Slate untuk kategori Lainnya).

---

## 3. Typography Rules

Gunakan **Plus Jakarta Sans** sebagai keluarga huruf utama dengan cadangan `system-ui, -apple-system, sans-serif`.

| Peran Teks | Ukuran | Ketebalan | Jarak Baris | Aturan Pemakaian |
| --- | --- | --- | --- | --- |
| **KPI Nominal** | `1.75rem` (28px) | `700` (Bold) | `1.2` | Nilai Saldo, Total Pemasukan, dan Total Pengeluaran. |
| **Judul Bagian** | `1.25rem` (20px) | `600` (SemiBold) | `1.3` | Nama aplikasi di Top Bar dan judul kartu kerja utama. |
| **Teks Standar** | `1rem` (16px) | `400` (Regular) | `1.5` | Teks isi umum dan keterangan transaksi utama. |
| **Teks Kontrol & Tabel** | `0.875rem` (14px) | `500` (Medium) | `1.4` | Tombol, label input, sel tabel, dan legenda grafik. |
| **Label Mikro & Badge** | `0.75rem` (12px) | `600` (SemiBold) | `1.2` | Header kolom tabel, pil kategori, dan pesan validasi error. |

**Aturan Wajib Angka Keuangan:**
Terapkan `font-variant-numeric: tabular-nums` dan `letter-spacing: -0.01em` pada seluruh nominal Rupiah dan angka persentase. Setiap digit wajib memiliki lebar identik agar posisi titik ribuan sejajar vertikal pada kolom tabel.

---

## 4. Component Stylings

### Kartu Ringkasan (KPI Cards) & Bilah Anggaran

* Kartu memakai permukaan Pure Paper, sudut `12px`, padding `20px`, dan garis tepi `1px` Hairline Border.
* Nominal Saldo memakai Ink Primary, Pemasukan memakai Emerald Income, dan Pengeluaran memakai Crimson Expense.
* Bilah progres batas anggaran bulanan membentang penuh dengan tinggi `10px` dan sudut bulat penuh (`999px`). Warna isian berubah otomatis: Deep Teal saat di bawah 80%, Amber Warning saat 80% hingga 100%, dan Crimson Expense saat melebihi 100%.

### Formulir Transaksi (CRUD)

* Pemilih jenis transaksi memakai *segmented toggle* dua sisi (`Pengeluaran` dan `Pemasukan`) agar pengguna berpindah mode dalam satu klik.
* Kolom nominal menampilkan prefiks statis `Rp` di sisi kiri dalam wadah input yang menyatu.
* Saat mengedit baris transaksi, munculkan banner indikator kecil di atas formulir, ubah label tombol utama menjadi `"Simpan Perubahan"`, dan tampilkan tombol sekunder `"Batal"`.
* Kesalahan validasi muncul langsung di bawah kolom terkait dengan teks Crimson Expense; dilarang memakai dialog `alert()`.

### Panel Grafik Anggaran & Legenda

* Grafik donat (Canvas atau SVG) ditempatkan di sisi kiri panel dengan total pengeluaran periode aktif berada tepat di titik tengah lingkaran.
* Daftar legenda tersusun vertikal di sisi kanan, memuat titik warna `10px`, nama kategori, nominal Rupiah, dan persentase.
* Saat periode terpilih belum memiliki pengeluaran, tampilkan lingkaran garis putus-putus warna Hairline Border disertai teks Ink Muted: *"Belum ada data pengeluaran pada periode ini."*

### Tabel Riwayat Transaksi, Filter & Umpan Balik

* Bilah filter berada tepat di atas tabel: dropdown Kategori, dropdown Jenis, dan kolom pencarian keterangan.
* Kolom Tanggal, Keterangan, dan Kategori rata kiri; kolom Nominal rata kanan; kolom Aksi rata tengah.
* Kategori tampil dalam bentuk pil (`border-radius: 999px`, latar Soft Slate).
* Tombol Hapus memicu modal konfirmasi ringan di tengah layar. Seluruh aksi sukses atau gagal menampilkan *toast* di pojok kanan bawah selama 3 detik.

### Kop & Permukaan Laporan Cetak (PDF)

* Elemen kelas `.print-only` tersembunyi di layar biasa dan tampil di bagian paling atas saat dicetak, memuat judul **Laporan Keuangan Bulanan**, periode bulan aktif, serta tanggal cetak.
* Elemen kelas `.no-print` menyembunyikan formulir input, bilah filter, tombol Ekspor/Impor JSON, tombol Cetak PDF, toast, dan kolom Aksi tabel.

---

## 5. Layout Principles & Spacing

Sistem spasi mengacu pada kelipatan dasar **4px** (`4px`, `8px`, `16px`, `24px`, `32px`). Wadah utama berpusat di tengah dengan lebar maksimum `1200px` dan padding samping `24px`.

Halaman tersusun dalam empat zona vertikal berurutan:

1. **Top Bar:** Judul aplikasi di kiri; pemilih periode bulan, Ekspor JSON, Impor JSON, dan Cetak PDF di kanan.
2. **KPI Strip:** Grid 3 kolom sama lebar untuk kartu Saldo, Pemasukan, dan Pengeluaran, diikuti bilah progres anggaran bulanan di bawahnya.
3. **Workspace Split:** Grid 2 kolom asimetris (`4fr` di kiri untuk Formulir Transaksi, `6fr` di kanan untuk Grafik Anggaran dan Legenda).
4. **Transaction Ledger:** Kartu lebar penuh berisi bilah filter dan tabel riwayat transaksi.

---

## 6. Depth, Borders & Elevation

Aplikasi menerapkan pendekatan **Flat-First with Hairline Borders** agar tampilan bersih dan mudah bertransisi ke kertas cetak.

* **Level 0 (Canvas):** Latar halaman Slate Mist tanpa bayangan.
* **Level 1 (Cards & Panels):** Permukaan Pure Paper, border `1px solid #E2E8F0`, radius `12px`, dan bayangan sangat halus `0 1px 3px rgba(15, 23, 42, 0.06)`.
* **Level 2 (Interactive Controls):** Input, dropdown, dan tombol memakai radius `6px`. Fokus keyboard memakai `outline: 2px solid #0F766E` dengan `outline-offset: 2px`.
* **Level 3 (Overlays):** Modal konfirmasi dan *toast* memakai bayangan elevasi lembut `0 10px 25px rgba(15, 23, 42, 0.12)` dengan latar backdrop transparan untuk modal.
* **Print Surface:** Seluruh `box-shadow` dihapus total dan diganti garis tepi `1px solid #CBD5E1`.

---

## 7. Responsive Behavior & Print Rules

| Breakpoint | Perilaku Tata Letak |
| --- | --- |
| **Desktop (minimal 1024px)** | Top Bar satu baris, KPI 3 kolom sejajar, Workspace `4fr / 6fr`, tabel 6 kolom penuh. |
| **Tablet (768px hingga 1023px)** | Top Bar dua baris rapat, KPI 3 kolom dengan ukuran angka `1.35rem`, Workspace menumpuk 1 kolom. |
| **Mobile (maksimal 767px)** | Seluruh zona menumpuk 1 kolom penuh. Tabel riwayat berubah menjadi daftar kartu transaksi vertikal tanpa gulir horizontal. |
| **Print (`@media print`)** | Ukuran kertas `@page { size: A4 portrait; margin: 15mm; }`, aktifkan `print-color-adjust: exact`, terapkan `break-inside: avoid` pada kartu KPI, grafik, dan baris `tr`, serta ulangi `thead` pada halaman lanjutan. |

---

## 8. Do's & Don'ts

**Do (Wajib Dilakukan):**

* Gunakan bilangan bulat (Rupiah) untuk semua perhitungan agar terhindar dari galat desimal JavaScript.
* Sanitasi teks keterangan atau gunakan `textContent` saat merender tabel agar bebas dari celah XSS.
* Pertahankan rasio kontras teks minimal 4.5:1 (WCAG AA) pada seluruh elemen.
* Batasi durasi transisi mikro (hover tombol, lebar bilah progres) pada `150ms–200ms ease`.

**Don't (Dilarang Dilakukan):**

* Jangan memakai `window.alert()`, `window.confirm()`, atau `window.prompt()` untuk interaksi pengguna.
* Jangan menaruh bayangan tebal (*heavy drop shadow*), gradasi mencolok, atau warna neon pada elemen keuangan.
* Jangan biarkan tombol aksi, formulir input, atau kolom Aksi tabel ikut tercetak ke dalam berkas PDF.
* Jangan mengimpor framework CSS eksternal (seperti Bootstrap atau Tailwind) jika target tugas mewajibkan CSS3 murni.

