# POS App - Aplikasi Kasir Desktop

## Progres Pengembangan

### ✅ Fitur yang Sudah Selesai

1. **Kasir (POS)**
   - Grid produk dengan search dan filter kategori
   - Keranjang belanja dengan tombol + / - quantity
   - Input pembayaran dengan quick buttons
   - Kembalian dihitung otomatis

2. **Manajemen Produk**
   - Tambah / Edit / Hapus produk
   - SKU produk
   - Kategori (dapat ditambah sendiri)
   - Harga dan stok
   - Status: Tersedia / Low Stock / Habis

3. **Riwayat Transaksi**
   - No. Transaksi, tanggal, items
   - Detail total, pembayaran, kembalian
   - Nama kasir yang melayani

4. **Dashboard**
   - Penjualan hari ini
   - Total produk
   - Stok menipis
   - Ringkasan 7 hari terakhir

5. **Pengaturan Toko (Admin)**
   - Nama toko
   - Alamat
   - No. telepon
   - Tagline
   - URL Logo

6. **Diskon & Promo (Admin)**
   - Diskon persen (%)
   - Diskon fixed (Rp)
   - Minimum purchase
   - Aktif / Nonaktif

7. **Multi-user**
   - Admin: akses penuh (Pengaturan, Diskon, Pengguna)
   - Kasir: hanya Kasir, Produk, Transaksi, Dashboard

8. **Cetak Struk**
   - Info toko kustom (nama, logo, alamat)
   - Detail items, subtotal, diskon, total
   - Pembayaran dan kembalian

9. **Fitur Lainnya**
   - Keyboard shortcuts (F1-F4, Ctrl+F, Escape)
   - Data tersimpan di localStorage browser
   - Tampilan responsive

### 📋 Teknologi yang Digunakan

- **Frontend**: React 17 + TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- ** Penyimpanan**: localStorage browser

### 🚀 Cara Menjalankan

```bash
# Install dependencies
cd pos-app
npm install

# Development mode
npm run dev

# Production mode
npm run build
npm start
```

### 🔐 Default Login

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Kasir | kasir | kasir123 |

### 📝 Catatan

- Aplikasi ini berjalan sebagai web app (browser-based)
- Untuk制成 desktop app (.exe/.dmg), perlu upgrade Node.js ke versi 20+ dan install Electron
- Data tersimpan di localStorage - aman untuk penggunaan single-user

### 🔄 Cara Update ke GitHub

```bash
cd pos-app
git init
git add .
git commit -m "Initial commit: POS App v1.0.0"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git push -u origin main
```

### 📦 Structure

```
pos-app/
├── src/
│   ├── App.tsx       # Main application
│   ├── main.tsx      # Entry point
│   └── index.css    # Global styles
├── public/          # Static assets
├── package.json     # Dependencies
├── vite.config.ts   # Vite config
├── tailwind.config.js
└── tsconfig.json
```

---

**Versi**: 1.0.0  
**Tanggal**: 23 Maret 2026  
**Status**: ✅ Ready to Use
