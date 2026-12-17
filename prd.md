# Product Requirements Document (PRD): Villa TANGKAS

---
## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
---

### 1. Nama Projek & Problem Statement
- **Nama Aplikasi:** **Villa TANGKAS**
- **Target Domain & Repo:** `villa-tangkas.vercel.app` (Repository GitHub `Public`: `villa-tangkas`)
- **Database Cloud:** Neon PostgreSQL region **Singapore (`aws-ap-southeast-1`)**
- **Problem Statement:**  
  Tamu yang ingin menginap di Villa TANGKAS membutuhkan pengalaman landing page yang elegan, informatif, dan langsung terasa suasananya tanpa perlu login akun terlebih dahulu. Seluruh informasi penting—mulai dari foto-foto estetik tiap sudut villa (kamar, ruang keluarga, kamar mandi, area sekitar), menu sarapan & makan malam, penyewaan motor, layanan spa, jasa supir antar-jemput bandara (terpisah dari tarif kamar), permintaan tour guide, hingga paket aktivitas wisata Bali (ATV, arung jeram, snorkeling Pantai Lovina & Amed Karangasem)—harus tersaji jelas dan mudah dipahami, serta terhubung langsung ke WhatsApp villa dengan pencatatan inquiry di database.

---

### 2. Peran Pengguna
1. **Tamu / Pengunjung (Public Landing Page — Tanpa Login):**
   - Melihat profil lengkap Villa TANGKAS dan menjelajahi galeri foto per kategori ruang.
   - Memeriksa menu Breakfast & Dinner, daftar layanan Motor & Spa, serta info Supir Bandara, Tour Guide, dan Aktivitas Bali.
   - Mengisi formulir cek ketersediaan / reservasi atau klik tombol WhatsApp per layanan (data inquiry tersimpan ke Neon DB, lalu otomatis membuka WhatsApp).
2. **Pengelola / Admin Villa (`/admin`):**
   - Mengelola konten dinamis yang tersimpan di Neon PostgreSQL: Galeri Foto & Ruangan, Menu Breakfast & Dinner, Layanan Motor & Spa, Paket Aktivitas & Transport, Pengaturan Profil & Nomor WhatsApp Villa, serta melihat daftar Inquiry Reservasi tamu yang masuk.
   - Dilindungi gerbang PIN Admin sederhana (`ADMIN_PIN` di environment variable, default awal `123456` yang bisa diganti).

---

### 3. Arsitektur & Lingkungan Kerja
- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** Neon Serverless PostgreSQL (`aws-ap-southeast-1` Singapore) + Drizzle ORM
- **Arsitektur:** Full-Stack Modular Monolith di Next.js App Router:
  - Server Components (`force-dynamic`) membaca langsung data terbaru dari Neon PostgreSQL.
  - Route Handlers (`/api/...`) untuk CRUD Admin, pencarian/filter backend, dan pencatatan reservasi dengan penomoran sekuensial `VT-YYYYMM-XXX`.
  - Aset visual villa disimpan lokal di `public/images/` agar cepat, tajam, dan bebas broken link eksternal.
- **Desain Visual (Sesuai Referensi Gambar User):**
  - Estetika *Dark Organic Luxury Retreat* (`#11100E` charcoal-olive gelap, garis grid arsitektural vertikal tipis `rgba(242,236,225,0.06)`, aksen warm ivory `#EBE4D5`, tipografi editorial Serif + Sans-serif bersih).
  - *Anti-AI Look*, *Mobile-Friendly First* dengan navbar + menu mobile drawer, micro-interactions halus, dan ikon SVG minimalis.

---

### 4. Alur Kerja Aplikasi (User Flow)
1. **Landing Page (`/`):**
   - **Navbar:** Menu navigasi kiri (`Beranda`, `Galeri Villa`, `Kuliner`, `Layanan`, `Aktivitas`), logo SVG emblem `VILLA TANGKAS` di tengah, tombol pill `Hubungi Kami` di kanan.
   - **Hero Section:** Tagline vertikal, judul editorial serif besar, deskripsi singkat, dua tombol CTA (`Pesan Sekarang` & `Lihat Galeri Villa`), serta **Bar Pencarian / Cek Ketersediaan Mengambang** di bagian bawah hero (`Tanggal Check-in`, `Tanggal Check-out`, `Jumlah Tamu`, `Layanan`, tombol `Cek & Pesan`).
   - **Tentang & Spesifikasi Villa:** Ringkasan fasilitas utama (kamar, kapasitas tamu, kolam renang, Wi-Fi, area taman/sekitar).
   - **Galeri Foto Villa Estetik:** Filter tab (`Semua`, `Kamar Tidur`, `Living Room`, `Bathroom`, `Area Sekitar`) dengan modal lightbox untuk memperbesar foto + deskripsi ruangan.
   - **Menu Breakfast & Dinner:** Tab interaktif untuk melihat daftar menu sarapan (termasuk/pilihan paket) dan makan malam beserta deskripsi & label kategori.
   - **Sewa Motor & Spa:** Kartu katalog unit motor (harga harian, fasilitas helm/jas hujan) dan paket spa (durasi, harga, deskripsi perawatan).
   - **Antar-Jemput Bandara & Tour Guide:** Seksi informatif dengan catatan jelas bahwa tarif antar-jemput bandara di luar harga kamar & tour guide tersedia atas permintaan — tombol aksi langsung membuka WhatsApp dengan template pesan terisi otomatis.
   - **Aktivitas Wisata Bali:** Kartu **Mobil ATV**, **Arung Jeram (Rafting)**, **Snorkeling Pantai Lovina**, dan **Snorkeling Amed Karangasem** — harga ditanyakan langsung via tombol **Tanya Harga via WA**.
   - **Modal/Form Reservasi Cepat:** Tamu mengisi data singkat -> backend membuat kode unik `VT-YYYYMM-XXX` & menyimpan ke tabel `bookings` -> sistem mengarahkan ke `https://wa.me/<nomor>?text=...` berisi detail lengkap permintaan tamu.
2. **Halaman Admin (`/admin`):**
   - Login PIN sederhana -> dashboard ringkas dengan tab: `Reservasi Masuk`, `Galeri Villa`, `Menu Kuliner`, `Motor & Spa`, `Transport & Aktivitas`, dan `Pengaturan Villa (WA, Nama, Deskripsi)`.
   - Pencarian, filter, dan pagination dijalankan di backend (`/api/bookings`, dll).

---

### 5. Desain Basis Data (Neon PostgreSQL Singapore via Drizzle ORM)

1. **`villaSettings`** (Pengaturan profil villa & kontak WA)
   - `id` (serial PK), `villaName` (text), `tagline` (text), `heroTitle` (text), `heroSubtitle` (text), `aboutDescription` (text), `address` (text), `whatsappNumber` (text), `baseRatePerNight` (integer), `maxGuests` (integer), `bedroomsCount` (integer), `bathroomsCount` (integer), `updatedAt` (timestamp)
2. **`villaPhotos`** (Galeri foto ruangan & sekitar villa)
   - `id` (serial PK), `title` (text), `category` (text: `kamar`, `living_room`, `bathroom`, `sekitar`), `description` (text), `imageUrl` (text), `sortOrder` (integer), `isFeatured` (boolean), `createdAt` (timestamp)
3. **`diningMenus`** (Menu Breakfast & Dinner)
   - `id` (serial PK), `name` (text), `mealType` (text: `breakfast`, `dinner`), `category` (text: `Balinese`, `Continental`, `Vegetarian`, `Dessert`), `description` (text), `priceNote` (text), `imageUrl` (text), `isAvailable` (boolean), `createdAt` (timestamp)
4. **`villaServices`** (Sewa Motor, Spa, Supir Bandara, Tour Guide, Aktivitas Bali)
   - `id` (serial PK), `name` (text), `serviceGroup` (text: `motor`, `spa`, `transport_guide`, `activity`), `subtitle` (text), `description` (text), `priceText` (text — mis. `"Rp 100.000 / hari"` atau `"Hubungi WhatsApp"`), `priceContactWaOnly` (boolean), `durationOrUnit` (text), `locationNote` (text), `imageUrl` (text), `isActive` (boolean), `createdAt` (timestamp)
5. **`bookings`** (Log reservasi & inquiry tamu sebelum/saat lanjut ke WA)
   - `id` (serial PK), `bookingCode` (text unique — format `VT-YYYYMM-XXX`), `guestName` (text), `guestPhone` (text), `checkIn` (text), `checkOut` (text), `guestsCount` (integer), `inquiryType` (text), `selectedAddons` (text), `notes` (text), `status` (text: `pending_wa`, `confirmed`, `completed`, `cancelled`), `createdAt` (timestamp)

---

### 6. Aturan Validasi & Logika Khusus
- **Tanpa Login Tamu:** Landing page sepenuhnya terbuka tanpa autentikasi.
- **Harga Transparan vs Kontak WA:**
  - Harga sewa motor dan spa ditampilkan jelas per unit/sesi.
  - Harga antar-jemput bandara ditegaskan **di luar harga kamar villa** (kontak WA).
  - Harga Tour Guide dan Aktivitas (Mobil ATV, Arung Jeram, Snorkeling Lovina, Snorkeling Amed Karangasem) diarahkan langsung ke WhatsApp (`priceContactWaOnly = true`).
- **Auto-Code Sekuensial Anti-Tabrakan:** Setiap inquiry reservasi baru menghasilkan kode `VT-YYYYMM-XXX` menggunakan query `MAX` di database backend.
- **Backend Search, Filter & Pagination:** Endpoint API mendukung query parameter `q`, `category`/`status`, `page`, dan `limit`.
- **Anti-Dummy Frontend:** Seluruh konten di landing page dibaca dari database Neon PostgreSQL (di-seed otomatis dengan data awal Villa TANGKAS yang realistis dan lengkap saat inisialisasi).

---

### 7. Rencana Antarmuka
- **Halaman Utama (`/`):** Landing page dark luxury editorial sesuai layout referensi gambar, responsif di HP dan desktop, lengkap dengan modal detail galeri & modal form reservasi ke WA.
- **Halaman Admin (`/admin`):** Manajemen konten dan daftar reservasi masuk dengan desain dark editorial konsisten, kartu metrik grid 2–3 kolom, tabel responsif, dan notifikasi toast kustom (tanpa `alert()`/`confirm()`).

---

### 8. Kriteria Pengujian
1. Landing page terbuka tanpa login dan menampilkan seluruh elemen visual sesuai layout dark editorial pada referensi gambar.
2. Galeri foto dapat difilter (`Kamar Tidur`, `Living Room`, `Bathroom`, `Area Sekitar`) dan diperbesar.
3. Menu Breakfast dan Dinner tampil terpisah dalam tab yang rapi dan terbaca dari Neon DB.
4. Layanan Sewa Motor & Spa tampil jelas beserta detailnya.
5. Layanan Supir Bandara (dengan keterangan di luar harga kamar), Tour Guide, dan 4 Aktivitas Bali (ATV, Arung Jeram, Snorkeling Lovina, Snorkeling Amed Karangasem) memiliki tombol langsung ke WhatsApp.
6. Pengisian form booking menyimpan data ke tabel `bookings` Neon Singapore dengan kode `VT-YYYYMM-XXX` dan membuka link WhatsApp dengan isi pesan terformat.
7. `/admin` dapat login dengan PIN dan mengubah data villa/menu/layanan serta melihat inquiry tamu yang baru masuk.

---
## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
---

- **Status Proyek:** Aplikasi selesai dibangun, lolos `eslint` dan `next build`, siap push ke GitHub (`villa-tangkas`) & deploy Vercel (`villa-tangkas.vercel.app`).
- **Arsitektur & Lingkungan Aktif:** Next.js 16.5.3 (App Router + Cache Components + `<Suspense>` + `connection()`), Tailwind CSS v4, Drizzle ORM, Neon PostgreSQL Singapore (`aws-ap-southeast-1`, project ID `flat-dew-18450544`).
- **Skema Aktif:** `villa_settings`, `villa_photos` (dengan kolom `facilities` untuk daftar isi/fasilitas ruangan), `dining_menus`, `villa_services`, `bookings` (auto-seed & non-destructive backfill di `src/db/seed.ts`).
- **Logika Bisnis Berlaku:**
  - Landing page publik tanpa login WA, dengan **galeri carousel horizontal** per kategori ruang + preview fasilitas di bawah foto, serta **pop-up carousel multi-foto** lengkap dengan daftar fasilitas ruangan (mis. Smart TV, AC, Sofa, Wi-Fi untuk *Living Room*) saat ruangan diklik.
  - Tab Breakfast & Dinner, sewa motor & spa in-villa, supir bandara (tarif terpisah di luar kamar), tour guide on request, serta aktivitas ATV, arung jeram, snorkeling Pantai Lovina & Amed Karangasem.
  - Form reservasi mencatat inquiry ke Neon PostgreSQL dengan kode unik sekuensial `VT-YYYYMM-XXX` lalu mengarahkan ke WhatsApp (`wa.me`).
  - Panel Admin (`/admin`) dilindungi `ADMIN_PIN` (default `123456`) untuk mengelola seluruh data termasuk fasilitas tiap foto ruangan dan inquiry tamu.
- **Log Pembaruan Resmi:**
  - Rilis awal Villa TANGKAS live di Vercel & Neon Singapore.
  - Revisi Galeri Carousel & Pop-Up Detail Fasilitas Ruangan diterapkan (`villa_photos.facilities`, multi-foto per area, carousel horizontal, pop-up carousel modal dengan daftar isi ruangan, dan editor fasilitas di `/admin`).
