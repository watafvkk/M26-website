# M26 Racing Jogja — Marketplace & Admin

Landing page, toko sparepart racing, checkout, akun pembeli, dan panel admin multi-staff untuk bengkel tune-up matic di Sleman, Yogyakarta.

## Quick Start

```bash
npm install
npm run dev
```

- **Website:** [http://localhost:3000](http://localhost:3000)
- **Admin:** [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Demo tunnel:** `npm run demo`

## Halaman Utama

| URL | Deskripsi |
|-----|-----------|
| `/` | Landing: hero, layanan, produk unggulan, gallery, lokasi |
| `/shop` | Katalog sparepart + filter |
| `/shop/[slug]` | Detail produk + rating |
| `/cart` | Keranjang belanja |
| `/checkout` | Alamat, ekspedisi, promo, pembayaran Pakasir |
| `/gallery` | Build & dyno gallery |
| `/login` | Login / daftar pembeli |
| `/forgot-password` | Reset password pembeli |
| `/account` | Pesanan saya |
| `/account/orders/[id]` | Detail pesanan |
| `/account/profile` | Edit profil & password |
| `/payment/success` | Konfirmasi setelah checkout |
| `/demo` | Panduan demo untuk klien |

## Admin Panel

| URL | Akses |
|-----|-------|
| `/admin` | Dashboard + metrik |
| `/admin/orders` | Kelola pesanan |
| `/admin/returns` | Pengembalian & refund |
| `/admin/products` | CRUD produk |
| `/admin/gallery` | CRUD foto gallery |
| `/admin/reports` | Metrik + export Excel (filter tanggal) |
| `/admin/settings` | Pembayaran, kurir, promo |
| `/admin/branding` | Branding + kontak/lokasi (owner) |
| `/admin/staff` | Kelola pegawai (owner) |

## Environment

Copy `.env.example` → `.env.local`:

```env
AUTH_SECRET=string-acak-panjang
ADMIN_SEED_EMAIL=owner@m26racing.id
ADMIN_SEED_PASSWORD=password-owner-awal
PAKASIR_PROJECT_SLUG=...   # opsional
PAKASIR_API_KEY=...        # opsional
```

Tanpa kredensial Pakasir, checkout berjalan **mode demo**.

## Data (Development)

Semua data disimpan di folder `data/*.json`. **Tim backend** akan migrasi ke database.

| File | Isi |
|------|-----|
| `products.json` | Katalog produk |
| `orders.json` | Pesanan |
| `users.json` | Akun pembeli |
| `staff.json` | Akun admin/staff |
| `settings.json` | Branding, promo, kurir, pembayaran |
| `gallery.json` | Foto build/dyno |
| `product-ratings.json` | Rating produk |

## Aset Gambar

Foto produk, hero, dan gallery disimpan di `public/images/` (dikelola tim backend/aset).

## Tech Stack

- Next.js 16 · React 19 · TypeScript · Tailwind CSS v4

## Catatan Integrasi (Backend)

Masih simulasi / perlu integrasi sungguhan:

- Webhook Pakasir → update status `paid`
- Ongkir real-time (JNE, J&T, GoSend, Grab)
- KiriminAja API (resi & tracking)
- WhatsApp notifikasi (saat ini link `wa.me`)
- Penyimpanan file upload ke cloud storage
- Validasi stok saat checkout

Frontend sudah menyiapkan UI dan endpoint untuk alur di atas; backend mengganti implementasi di belakang API yang sama.
