# VANZ — Katalog UMKM Akun Game

**Pemilik/mahasiswa:** Fikran Azmal  
**NIM:** 241011700677  
**Mata kuliah:** Cloud Computing

Project ini disiapkan mengikuti ruang lingkup tugas individu **Deploy Aplikasi Web di PaaS Vercel**: satu halaman katalog produk, formulir tambah produk, daftar produk yang dibaca dari PostgreSQL, dan endpoint pemeriksaan database `/health`.

> Catatan akademik: desain VANZ dan katalog akun Free Fire, Mobile Legends, serta PUBG Mobile mengikuti tema yang dipilih mahasiswa. Dokumen tugas memberi contoh UMKM seperti toko kue/kedai kopi dan tidak secara eksplisit mengesahkan jual-beli akun game sebagai kategori UMKM. Konfirmasikan kelayakan tema ini kepada dosen.

## Fitur aplikasi

- Satu halaman katalog VANZ dengan tema cream, ivory, dan gold.
- Kategori produk: Free Fire, Mobile Legends, PUBG Mobile.
- Jenis listing: jual akun atau rental akun.
- Form tambah produk yang menyimpan data ke PostgreSQL.
- Daftar produk yang dibaca langsung dari PostgreSQL, bukan data demo lokal.
- Pencarian nama/deskripsi, filter game, jenis listing, dan pengurutan harga.
- Detail produk, status ketersediaan, serta kalkulasi biaya rental berdasarkan durasi.
- Tombol WhatsApp untuk menghubungi admin; pesan pembelian dimulai dengan `Assalamu'alaikum bang, mau bli akun`.
- Endpoint `/health` yang memeriksa koneksi PostgreSQL dan menampilkan nama serta NIM.
- Responsive untuk desktop dan ponsel.

Tidak dibuat login, pembayaran otomatis, dashboard pembeli/penjual, maupun super admin karena tidak diminta dalam instruksi tugas.

## Teknologi

- Next.js App Router
- TypeScript dan React
- Neon Serverless Postgres (`@neondatabase/serverless`)
- Vercel Marketplace (integrasi Neon)

## Menjalankan secara lokal

1. Install Node.js 20 atau lebih baru.
2. Ekstrak ZIP dan buka folder project di VS Code.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env.local`.
5. Isi `DATABASE_URL` dengan connection string Neon Postgres. Jangan pernah menaruh password database di source code atau mengunggah `.env.local` ke GitHub.
6. Isi `NEXT_PUBLIC_ADMIN_WHATSAPP` dengan nomor WhatsApp admin format internasional tanpa tanda `+`, spasi, atau strip (contoh format: `628xxxxxxxxxx`).
7. (Tabel dibuat otomatis, tidak perlu SQL manual. `database/schema.sql` hanya opsional untuk data contoh.)
8. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.
9. Uji `http://localhost:3000/health`. Status `healthy` dan `database: connected` menandakan koneksi berhasil.

## Deployment sesuai tugas dosen

### A. Hubungkan GitHub dan Vercel

1. Buat repository GitHub baru dan push seluruh isi folder project ke branch `main`.
2. Masuk Vercel, pilih **Add New → Project**, lalu import repository GitHub tersebut.
3. Deploy project. Pastikan domain produksi `*.vercel.app` dapat dibuka.
4. Setiap push ke `main` harus memicu Production Deployment otomatis.

### B. Tambahkan PostgreSQL dari Marketplace

1. Buka project di dashboard Vercel.
2. Buka **Storage / Marketplace**, lalu tambahkan integrasi **Neon Postgres**.
3. Hubungkan database ke project dan aktifkan untuk Production, Preview, dan Development jika tersedia.
4. Pastikan environment variable `DATABASE_URL` tersedia di Vercel. Integrasi Neon dapat menyediakan variabel ini otomatis.
5. Jika variabel tidak tersedia otomatis, tambahkan `DATABASE_URL` dari pooled connection string Neon melalui **Settings → Environment Variables**.
6. Jangan menulis kredensial di file kode dan jangan mengunggah `.env.local` ke GitHub.
7. Tidak perlu menjalankan SQL: tabel dibuat otomatis saat aplikasi pertama dibuka. `database/schema.sql` opsional untuk data contoh.
8. Redeploy jika environment variable baru ditambahkan.

### C. Uji Preview Deployment

1. Buat branch baru, misalnya `fitur-preview`.
2. Lakukan satu perubahan kecil (contoh: teks deskripsi) dan push branch tersebut ke GitHub.
3. Pastikan Vercel membuat Preview Deployment dengan URL sendiri.
4. Buka URL preview dan uji katalog serta `/health`.
5. Setelah diuji, gabungkan branch ke `main` melalui pull request/merge.
6. Pastikan Production Deployment baru muncul dan perubahan terlihat pada domain produksi.

### D. Pemeriksaan akhir

- [ ] Domain produksi `*.vercel.app` dapat diakses.
- [ ] GitHub terhubung ke Vercel dan push ke `main` memicu deploy otomatis.
- [ ] Preview dari branch terpisah berhasil dibuat dan dapat dibuka.
- [ ] Neon Postgres dari Vercel Marketplace terhubung.
- [ ] Form tambah produk menyimpan data ke database.
- [ ] Produk yang tersimpan tetap tampil setelah refresh dan redeploy.
- [ ] `https://DOMAIN-ANDA.vercel.app/health` menampilkan `healthy` dan `connected`.
- [ ] `DATABASE_URL` hanya tersimpan di Environment Variables, bukan di GitHub.
- [ ] Nama dan NIM tampil pada halaman aplikasi dan respons `/health`.

## Struktur folder penting

```text
app/
  api/products/route.ts   # GET daftar produk dan POST tambah produk
  health/route.ts         # Pemeriksaan koneksi database di /health
  page.tsx                # Halaman utama
components/
  Marketplace.tsx         # Katalog dan formulir
 database/
  schema.sql              # Tabel products dan data contoh
lib/
  db.ts                   # Koneksi Neon Postgres
public/images/            # Logo dan gambar game
```

## Catatan penggunaan AI

Kode awal dan penyempurnaan project dibantu AI. Mahasiswa tetap perlu memahami konfigurasi GitHub, Vercel, Neon Postgres, environment variable, query tambah/tampil produk, dan endpoint `/health`, serta menyebutkan bantuan AI dalam laporan sesuai instruksi dosen.

## Batasan yang perlu diketahui

- Project ZIP tidak dapat membuat akun GitHub/Vercel/Neon atau melakukan deployment atas nama mahasiswa. Langkah koneksi dan deployment harus dilakukan menggunakan akun milik mahasiswa.
- Nomor WhatsApp admin perlu diisi sendiri.
- Data contoh hanya masuk jika `database/schema.sql` dijalankan (opsional); tabel kosong tetap berfungsi.
- Karena form tambah produk tidak memakai login (sesuai ruang lingkup tugas), gunakan untuk demonstrasi tugas; jangan dipakai sebagai marketplace publik komersial tanpa proteksi dan validasi tambahan.
