# Presentasi Demo ke Client — M26 Racing Jogja

## Cara memulai (1 perintah)

Buka PowerShell di folder project, lalu:

```powershell
cd "C:\Users\TUF A15\Projects\matic-tune-jogja"
npm run demo
```

Script akan:
1. Menjalankan server Next.js di **semua interface** (`0.0.0.0:3000`)
2. Membuka **Cloudflare Tunnel** → link HTTPS publik (client bisa buka dari HP/data seluler)
3. Menyimpan link & kredensial ke **`DEMO-LINK.txt`**

**Kirim 2 link ini ke client:**

| Peran | Link |
|-------|------|
| **Pembeli** | `https://....trycloudflare.com/` (homepage) |
| **Admin** | `https://....trycloudflare.com/admin/login` |

Link lengkap muncul di terminal dan `DEMO-LINK.txt` setelah script jalan.

---

## Yang bisa dicoba client

| Peran | Link | Cara |
|-------|------|------|
| **Pembeli** | `/` | Homepage → menu akun → Login/Daftar |
| **Owner** | `/admin/login` | `owner@m26racing.id` / `M26Admin2024!` |
| **Staff** | `/admin/login` | `staff@m26racing.id` / `Staff2024!` |
| **Tambah pegawai** | `/admin/staff` | Login owner → menu Pegawai |

### Kredensial admin demo

| Peran | Email | Password |
|-------|-------|----------|
| Owner | `owner@m26racing.id` | `M26Admin2024!` |
| Staff | `staff@m26racing.id` | `Staff2024!` |

Pembeli **tidak** pakai akun di atas — buat akun baru via Daftar.

---

## Alternatif tanpa tunnel (WiFi sama)

Jika client di WiFi yang sama dengan laptop:

```
http://192.168.100.6:3000/demo
```

(IP bisa berbeda — cek `ipconfig` atau lihat output script)

Atau manual:

```powershell
npm run dev:demo
```

---

## Checklist sebelum kirim link

- [ ] Laptop tidak sleep / layar tetap hidup
- [ ] Terminal `npm run demo` masih jalan
- [ ] Buka `/demo` sendiri dulu — halaman panduan tampil
- [ ] Tes daftar pembeli baru
- [ ] Tes login owner → Pegawai → tambah staff
- [ ] Tes login staff → pastikan menu Pegawai tidak muncul

---

## Menghentikan demo

Tutup terminal atau `Ctrl+C`.  
File `DEMO-LINK.txt` dan `.demo-tunnel.log` boleh dihapus setelah presentasi.

---

## Catatan untuk client

- Pembayaran & resi masih **simulasi**
- Data demo bisa direset tim dev
- Environment demo — bukan production
