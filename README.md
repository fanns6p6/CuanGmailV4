# CuanGmail

Platform setoran Gmail profesional — "Ubah Gmail Jadi Cuan Nyata". Full-stack: backend Express (JWT auth, wrapper API eksternal) + frontend HTML/Tailwind (SPA-style multi-page, dark neon indigo/purple, glassmorphism).

## Struktur Folder

```
CuanGmail/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── routes/        (auth.js, user.js, admin.js)
│   ├── controllers/    (authController.js, userController.js, adminController.js)
│   ├── middleware/     (auth.js, admin.js)
│   ├── services/       (apiService.js)
│   └── data/           (store.js - database in-memory)
├── public/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard/       (index, setor, riwayat, saldo, profil)
│   ├── admin/           (index, setoran, users)
│   └── js/app.js        (helper fetch, toast, auth guard)
├── .gitignore
└── README.md
```

## 1. Instalasi

Pastikan Node.js versi 18 ke atas sudah terpasang.

```bash
cd CuanGmail/backend
npm install
```

## 2. Konfigurasi

File `.env` sudah disiapkan dengan API key eksternal. Untuk production, **wajib ganti** nilai `JWT_SECRET` menjadi string acak yang kuat.

```
PORT=3000
JWT_SECRET=ganti_dengan_string_acak_yang_kuat
JWT_EXPIRES=7d
EXTERNAL_API_BASE_URL=https://setorangmail.web.id
EXTERNAL_API_KEY=sgp_7db3af368a99254fa91b33f6bd14662200bdcae442d44dd9
ROOM_DEFAULT_PASSWORD=SGSG1122
```

## 3. Menjalankan

```bash
npm start
```

Server berjalan di `http://localhost:3000` dan otomatis menyajikan frontend dari folder `public/`.

Untuk development dengan auto-reload:

```bash
npm run dev
```

## 4. Akun Default

Saat server pertama kali dijalankan, akun admin default otomatis dibuat:

- **Email:** admin@cuangmail.id
- **Password:** admin123

⚠️ **Segera ganti password admin** setelah login pertama kali (lewat halaman profil atau langsung edit di `data/store.js`).

## 5. Alur Penggunaan

1. Buka `http://localhost:3000` → Landing page
2. Klik **Daftar Gratis** untuk membuat akun user baru
3. Login → masuk ke Dashboard
4. **Generate Email** di beranda dashboard (1-50 email)
5. Ke halaman **Setor Email** → pilih room, tempel daftar email, isi tujuan pencairan
6. Sistem otomatis polling status setoran setiap 3 detik (maksimal 30x percobaan)
7. Cek **Riwayat** untuk melihat status semua setoran dan payment report
8. Cek **Saldo** untuk melihat saldo dan mengajukan penarikan
9. Admin login dengan akun admin untuk mengakses **Admin Panel** (`/admin/index.html`) — memonitor setoran, mengatur rate per email, dan mengelola user

## 6. Catatan Penting

- Database menggunakan **in-memory array** (simulasi) — semua data akan hilang saat server di-restart. Untuk production, ganti `backend/data/store.js` dengan koneksi database sungguhan (MongoDB, MySQL, PostgreSQL, dll).
- Rate per email: 1-25 email = Rp 3.800, 26-50 email = Rp 4.200, 51+ email = Rp 4.200 (bisa diubah lewat Admin Panel).
- Password room default: `SGSG1122` (ditampilkan sebagai alert info di dashboard user).
- Semua endpoint `/api/user/*` dan `/api/admin/*` dilindungi JWT (header `Authorization: Bearer <token>`), token kedaluwarsa dalam 7 hari.
- Endpoint `/api/admin/*` tambahan dilindungi middleware role admin.

## 7. Cara Deploy ke Hosting

### Opsi A — VPS (Ubuntu) dengan PM2

```bash
# Di server
git clone <repo-anda> CuanGmail
cd CuanGmail/backend
npm install --production
npm install -g pm2
pm2 start server.js --name cuangmail
pm2 save
pm2 startup
```

Gunakan Nginx sebagai reverse proxy ke port 3000, lalu pasang SSL dengan Certbot.

### Opsi B — Platform PaaS (Railway / Render / Heroku-like)

1. Push seluruh folder `CuanGmail` ke repository Git
2. Set **Root Directory** ke `backend`
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `npm start`
5. Tambahkan environment variables sesuai isi `.env` di dashboard platform
6. Deploy — platform otomatis menyajikan frontend dari folder `public/` melalui Express static

### Opsi C — Panel Pterodactyl (Node.js Egg)

1. Upload seluruh folder `CuanGmail` ke volume server
2. Set **Startup Directory** ke `backend`
3. Set **Startup Command**: `node server.js`
4. Isi environment variables di tab **Startup** sesuai `.env`
5. Start server dari panel

---

Dibuat khusus untuk VANNZ STORE.
