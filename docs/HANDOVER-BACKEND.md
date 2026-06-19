# Handover Frontend → Backend — M26 Racing Jogja

**Proyek:** Marketplace sparepart + Admin Panel  
**Repo / folder:** `matic-tune-jogja`  
**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS v4  
**Tanggal handover:** Juni 2026  
**Status frontend:** Siap integrasi backend (UI + API routes ada, data masih JSON file)

---

## 1. Ringkasan

Frontend sudah mencakup alur **pembeli** (browse → cart → checkout → bayar → lacak pesanan → return/refund → rating) dan **admin multi-staff** (produk, pesanan, pengembalian, laporan Excel, branding, staff).  

Semua persistensi saat ini memakai **file JSON di folder `data/`** dan upload lokal di `public/uploads/`. Tim backend mengganti layer data + integrasi eksternal tanpa perlu rebuild UI dari nol.

---

## 2. Cara menjalankan project

```bash
npm install
npm run dev          # localhost:3000
npm run build        # verifikasi production build
npm run demo         # dev server + Cloudflare tunnel (Windows)
```

**Environment** — copy `.env.example` → `.env.local`:

| Variable | Fungsi |
|----------|--------|
| `AUTH_SECRET` | Signing cookie session pembeli & admin |
| `ADMIN_SEED_EMAIL` | Email owner pertama (jika `staff.json` kosong) |
| `ADMIN_SEED_PASSWORD` | Password seed owner |
| `ADMIN_SEED_NAME` | Nama display owner |
| `PAKASIR_PROJECT_SLUG` | Opsional — payment gateway |
| `PAKASIR_API_KEY` | Opsional — tanpa ini checkout mode demo |

---

## 3. Yang sudah dibangun (Frontend)

### 3.1 Halaman pembeli (customer)

| URL | Fitur |
|-----|--------|
| `/` | Landing: hero, layanan, produk unggulan, gallery, lokasi |
| `/shop` | Katalog + filter kategori |
| `/shop/[slug]` | Detail produk, galeri, rating & ulasan |
| `/cart` | Review keranjang, edit qty |
| `/checkout` | Alamat (514 kota), ekspedisi, promo, Pakasir |
| `/gallery` | Build & dyno gallery |
| `/login` | Login / register (HP atau email) |
| `/forgot-password` | Reset password langsung (tanpa email — lihat §6) |
| `/account` | Daftar pesanan, tracking, return/refund |
| `/account/orders/[id]` | Detail pesanan (deep link) |
| `/account/profile` | Edit profil & ganti password |
| `/payment/success` | Konfirmasi bayar + cek status order |
| `/demo` | Panduan link demo untuk klien |

**Fitur tambahan:** i18n ID/EN, keranjang (localStorage), toast add-to-cart, metadata SEO dinamis dari branding CMS.

### 3.2 Panel admin

| URL | Akses | Fitur |
|-----|-------|--------|
| `/admin/login` | Public | Login admin terpisah dari pembeli |
| `/admin` | Staff + Owner | Dashboard metrik |
| `/admin/orders` | Staff + Owner | Kelola pesanan, generate resi (simulasi) |
| `/admin/orders/[id]` | Staff + Owner | Detail + update status |
| `/admin/returns` | Staff + Owner | Approve/tolak pengembalian |
| `/admin/products` | Staff + Owner | CRUD produk + upload gambar |
| `/admin/gallery` | Staff + Owner | CRUD foto gallery |
| `/admin/reports` | Staff + Owner | Metrik + export Excel (filter tanggal) |
| `/admin/settings` | Staff + Owner | Pembayaran, kurir, promo |
| `/admin/branding` | **Owner only** | Nama, tagline, about, kontak/lokasi |
| `/admin/staff` | **Owner only** | CRUD pegawai admin |

**UX admin:** sidebar mobile (hamburger), dialog konfirmasi hapus, badge **Simulasi** untuk KiriminAja/resi.

### 3.3 Autentikasi

| Role | Cookie | Middleware |
|------|--------|------------|
| Pembeli | `m26_session` | Guard di API route (tidak di middleware global) |
| Admin | `m26_admin_session` | `middleware.ts` proteksi `/admin/*` dan `/api/admin/*` |

Admin role: `owner` | `staff` — owner saja akses branding & staff.

**Akun demo (development):**

| Role | Email | Password |
|------|-------|----------|
| Owner | `owner@m26racing.id` | `M26Admin2024!` |
| Staff | `staff@m26racing.id` | `Staff2024!` |

### 3.4 Fitur bisnis yang sudah ada di UI

- Checkout + promo code (validasi server-side di API payment)
- Return/refund 3 hari setelah terima + upload bukti foto
- Rating produk (hanya pembeli yang order sudah shipped/delivered)
- Export laporan Excel 3 sheet: Ringkasan, Penjualan, Pengembalian
- Branding CMS: site name, tagline ID/EN, about, alamat, WA, Instagram, jam buka
- Multi-staff admin dengan reset password oleh owner

### 3.5 Error & polish

- `not-found.tsx`, `error.tsx`, `loading.tsx` branded
- `suppressHydrationWarning` di layout (ekstensi browser e.g. Grammarly)
- README project di root

---

## 4. Struktur data (JSON → migrasi DB)

| File | Isi | Store module |
|------|-----|--------------|
| `data/products.json` | Katalog produk | `src/lib/catalog/store.ts` |
| `data/orders.json` | Semua pesanan | `src/lib/orders/store.ts` |
| `data/users.json` | Akun pembeli | `src/lib/auth/store.ts` |
| `data/staff.json` | Akun admin/staff | `src/lib/admin-auth/store.ts` |
| `data/settings.json` | Branding, promo, kurir, payment | `src/lib/settings/store.ts` |
| `data/gallery.json` | Foto build/dyno | `src/lib/catalog/store.ts` |
| `data/product-ratings.json` | Rating & komentar | `src/lib/catalog/ratings-store.ts` |

**Upload files:** `public/uploads/` (produk admin, bukti return pembeli)

**Tipe penting:** `src/lib/types/order.ts`, `src/lib/settings/types.ts`, `src/lib/auth/types.ts`, `src/lib/types/staff.ts`

---

## 5. Daftar API routes (existing)

Frontend sudah memanggil endpoint ini. Backend bisa **pertahankan path & shape response** atau dokumentasikan perubahan.

### Auth pembeli
| Method | Path | Keterangan |
|--------|------|------------|
| POST | `/api/auth/login` | Login identifier + password |
| POST | `/api/auth/register` | Daftar akun baru |
| POST | `/api/auth/logout` | Clear session |
| GET | `/api/auth/me` | User login saat ini |
| POST | `/api/auth/forgot-password` | Reset password (identifier + password baru) |

### Akun pembeli
| Method | Path | Keterangan |
|--------|------|------------|
| GET | `/api/account/orders` | List pesanan user |
| GET | `/api/account/orders/[id]` | Detail pesanan |
| PATCH | `/api/account/orders/[id]` | Konfirmasi terima / ajukan return |
| PATCH | `/api/account/profile` | Update profil / ganti password |
| POST | `/api/account/upload` | Upload bukti return |

### Toko & publik
| Method | Path | Keterangan |
|--------|------|------------|
| GET | `/api/settings/public` | Branding + promo aktif + kurir enabled |
| GET | `/api/products/[slug]/ratings` | List rating + flag `canRate` |
| POST | `/api/products/[slug]/ratings` | Submit rating (login + verified purchase) |

### Pembayaran
| Method | Path | Keterangan |
|--------|------|------------|
| POST | `/api/payment/pakasir` | Create order + redirect Pakasir |
| GET | `/api/payment/status?order_id=` | Status order setelah bayar (auth) |

### Admin auth
| Method | Path | Keterangan |
|--------|------|------------|
| POST | `/api/admin/auth/login` | Login admin |
| POST | `/api/admin/auth/logout` | Logout admin |
| GET | `/api/admin/auth/me` | Staff session |

### Admin CRUD
| Method | Path | Keterangan |
|--------|------|------------|
| GET/POST | `/api/admin/products` | List / create produk |
| GET/PUT/DELETE | `/api/admin/products/[id]` | Detail / update / delete |
| GET/PATCH | `/api/admin/orders` | List / filter pesanan |
| GET/PATCH | `/api/admin/orders/[id]` | Detail / update status / generate resi simulasi |
| GET | `/api/admin/returns` | List pengembalian |
| PATCH | `/api/admin/returns/[id]` | Approve/tolak return |
| GET/POST | `/api/admin/gallery` | Gallery CRUD |
| GET/PUT/DELETE | `/api/admin/gallery/[id]` | |
| GET/PUT | `/api/admin/settings` | Shop settings |
| GET/PUT | `/api/admin/branding` | Site branding (owner) |
| GET/POST | `/api/admin/staff` | Staff CRUD (owner) |
| PATCH/GET | `/api/admin/staff/[id]` | Update staff / reset password |
| GET | `/api/admin/metrics` | Metrik dashboard |
| GET | `/api/admin/reports/export?from=&to=` | Export Excel |
| POST | `/api/admin/upload` | Upload gambar admin |

### Static / files
| Method | Path | Keterangan |
|--------|------|------------|
| GET | `/api/uploads/returns/[filename]` | Serve bukti return |

---

## 6. Yang masih simulasi / belum production-ready

| Area | Kondisi sekarang | Target backend |
|------|------------------|----------------|
| Database | JSON files | PostgreSQL / MySQL / dll |
| Pakasir webhook | **Belum ada route** | `POST /api/payment/pakasir/webhook` → update `paymentStatus: paid` |
| Ongkir | Zona mock (`src/lib/data/shipping.ts`) | API JNE/J&T/GoSend/Grab real-time |
| Resi & tracking | `generateMockShipmentMeta()` | KiriminAja API |
| WhatsApp notif | Link `wa.me` + label simulasi | WA Business API / provider |
| Stok produk | Tidak berkurang saat order/bayar | Decrement atomik + validasi checkout |
| Upload file | Lokal `public/uploads/` | S3 / R2 / CDN |
| Reset password | Form langsung tanpa verifikasi | Email/SMS token sekali pakai |
| Email | Tidak ada | Konfirmasi order, reset password, status kirim |
| Aset gambar | `public/images/` (tim aset) | CDN / storage |

---

## 7. To-Do List Tim Backend

### P0 — Wajib sebelum go-live

- [ ] **Migrasi JSON → database** — semua 7 entity di §4 + relasi (user↔order, order↔items, product↔ratings)
- [ ] **Webhook Pakasir** — auto-update order `paid`, trigger notifikasi
- [ ] **Validasi stok** — cek & kurangi stok saat checkout / payment confirmed
- [ ] **Ongkir real** — ganti mock shipping rates; pertahankan UI `ShippingSelector`
- [ ] **Upload cloud storage** — produk, gallery, bukti return
- [ ] **Reset password aman** — token email/SMS, halaman `/reset-password?token=`
- [ ] **Dokumentasi API contract** — request/response schema per endpoint §5
- [ ] **Deploy production** — env vars, HTTPS, domain, cookie secure

### P1 — Penting setelah MVP

- [ ] **KiriminAja integrasi** — create resi, tracking number, webhook status
- [ ] **WhatsApp notifikasi** — order paid, shipped, return approved/rejected
- [ ] **Email transaksional** — order confirmation, shipping update
- [ ] **Seed/migrasi data** — produk, settings, staff dari JSON existing
- [ ] **Rate limiting & security** — auth brute-force, file upload validation
- [ ] **Backup & audit log** — perubahan order/status oleh admin

### P2 — Enhancement

- [ ] OTP verifikasi HP saat register
- [ ] Rating: verifikasi via order ID + prevent spam
- [ ] Laporan: filter metrik dashboard ikut rentang tanggal export
- [ ] Notifikasi in-app (selain WA/email)
- [ ] Monitoring & error tracking (Sentry, dll)

---

## 8. File & folder penting untuk backend

```
matic-tune-jogja/
├── data/                    # JSON stores (ganti dengan DB)
├── public/images/           # Aset gambar (tim aset)
├── public/uploads/          # Upload user/admin
├── src/app/api/             # Semua API routes
├── src/lib/
│   ├── auth/                # Session pembeli, user store
│   ├── admin-auth/          # Session admin, staff store, middleware edge verify
│   ├── catalog/             # Produk, gallery, ratings
│   ├── orders/              # Order store, lifecycle, metrics, returns
│   ├── settings/            # Branding, promo, shop settings
│   ├── reports/             # Excel export (xlsx)
│   ├── data/shipping.ts     # Mock ongkir — ganti integrasi
│   └── types/               # TypeScript interfaces
├── middleware.ts            # Proteksi admin routes
├── .env.example
└── docs/HANDOVER-BACKEND.md # File ini
```

---

## 9. Order lifecycle (referensi)

```
pending_payment → paid → processing → ready_to_ship → shipped → delivered
                              ↓
                         cancelled
```

**Payment status:** `pending` | `paid` | `failed`  
**Return flow:** pembeli ajukan → admin review → approve refund / exchange / reject  
**Auto-complete:** order shipped + 3 hari tanpa return → auto completed (lihat `src/lib/orders/lifecycle.ts`)

---

## 10. Catatan integrasi frontend

1. **Jangan ubah path API** tanpa koordinasi — frontend sudah hardcode fetch paths.
2. **Pertahankan shape JSON response** — lihat tipe di `src/lib/types/` dan response di masing-masing `route.ts`.
3. **Cookie names** jangan diganti: `m26_session`, `m26_admin_session`.
4. **Simulasi labels** — setelah integrasi real, hapus badge Simulasi di admin (opsional, frontend bisa adjust).
5. **Build verified:** `npm run build` sukses per Juni 2026.

---

## 11. Kontak handover

| | |
|---|---|
| Frontend | [Isi nama & kontak Anda] |
| Backend | [Isi nama tim backend] |
| Repo / akses | [Link Git / zip / drive] |

---

*Dokumen ini melengkapi README.md di root project. Untuk ringkasan WhatsApp, lihat `docs/HANDOVER-WHATSAPP.txt`. Untuk template email, lihat `docs/HANDOVER-EMAIL.txt`.*
