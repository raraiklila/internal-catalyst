# ♥️ Panduan Lengkap Website: Internal Catalystku — Kak Rara

Untuk mengubah konfigurasi dan surat, edit `data.secret.js` di folder ini, lalu jalankan `KUNCI-PESAN.bat`. Script membuat ulang `data.js` dengan pesan terenkripsi. Atur Vercel agar memakai folder `internal-catalyst` sebagai root. Jangan commit `data.secret.js` atau `DAFTAR-PASSWORD.txt`; keduanya berisi data pribadi dan harus tetap lokal.

---

## ✅ Checklist Persiapan
1. [ ] Masukkan foto galeri kenangan & 52 foto profil anggota ke folder aset
2. [ ] Buat form gratis di [Formspree.io](https://formspree.io/) dan pasang link-nya di `data.secret.js`
3. [ ] Edit judul, username IG Second, foto, dan 52 surat di `data.secret.js`

---

## 🛠️ 1. Cara Edit Judul, Teks Pembuka, & IG Second Kak Rara
Di bagian paling atas `data.secret.js` (`const CONFIG`), ubah teks di dalam tanda kutip `"..."`:
```javascript
  ownerName: "Kak Rara",
  projectName: "Internal Catalystku",
  heroBadge: "♥️ Special Space • Internal Catalystku",
  heroTitle: "Terima Kasih Sudah Menjadi Bagian dari Perjalanan Ini 🌹",
  heroSubtitle: "Setiap pertemuan, rapat, canda tawa...",
  ownerSecondIg: "@second_ig_kakrara", // <-- Ganti dengan username IG second kamu
```

---

## 💌 2. Cara Menyambungkan Email dengan Formspree
1. Buka **[https://formspree.io/](https://formspree.io/)** dan daftar/login gratis.
2. Klik **"+ New Form"** -> beri nama `Internal Catalystku`.
3. Copy link **Endpoint** yang muncul (contoh: `https://formspree.io/f/xqaabbcde`).
4. Paste ke dalam `data.secret.js`:
   ```javascript
   emailProvider: "formspree",
   formspreeEndpoint: "https://formspree.io/f/xqaabbcde",
   ```

---

## 📸 3. Cara Mengganti Foto Galeri di Halaman Depan
1. Masukkan foto-foto kenangan bersama ke folder `assets/photos/` (contoh: `momen1.jpg`, `momen2.jpg`).
2. Di `data.secret.js`, ubah bagian `memories`:
   ```javascript
   memories: [
     {
       image: "assets/photos/momen1.jpg",
       caption: "Hari di mana kita ketawa bareng sampai lupa waktu ♥️",
       date: "Kenangan Bersama #1",
       rotation: "-2deg"
     },
   ]
   ```
   Video di galeri tetap dapat diputar dengan kontrolnya sendiri, termasuk audionya.

---

## 🔒 4. Cara Mengedit 52 Kartu (Nama, Divisi, Foto Bunder, Password, & Surat)
1. Masukkan 52 foto profil teman-temanmu (dan foto Kak Rara) ke folder `assets/photos/` (tips: beri nama `1.jpg`, `2.jpg` ... sampai `52.jpg` supaya mudah).
2. Di `data.secret.js` bagian `const RECIPIENTS = [ ... ]`, edit masing-masing orang dari `id: 1` sampai `id: 52`:
   ```javascript
   {
     id: 1,
     name: "Alya Putri",
     division: "BPH / Inti",
     photo: "assets/photos/1.jpg",
     password: "alya01",
     hint: "Nama panggilan huruf kecil + 01", // Kosongkan "" jika tidak ingin pakai petunjuk
     message: "Hai Alya!\n\nParagraf pertama...\n\nParagraf kedua..."
   },
   ```
   *(Gunakan `\n\n` untuk membuat paragraf baru di dalam `message`)*.

---

## 🔤 5. Cara Mengubah Jenis Font (Huruf)
Website ini memakai 3 variabel font utama yang diatur di paling atas file **`style.css`** (baris 20–22):
- **`--font-serif`**: Font untuk **Judul Besar & Nama Orang di Kartu** (Default: `'Cormorant Garamond'`)
- **`--font-sans`**: Font untuk **Isi Surat, Nama Divisi, Tombol, & Form** (Default: `'Plus Jakarta Sans'`)
- **`--font-hand`**: Font **Tulisan Tangan** untuk Caption Polaroid & Tanda Tangan Kak Rara (Default: `'Caveat'`)

### Cara Menggantinya:
1. Buka file **`style.css`** dengan Notepad / VS Code, lihat baris 20–22:
   ```css
   --font-serif: 'Cormorant Garamond', Georgia, serif;
   --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
   --font-hand: 'Caveat', cursive;
   ```
2. Jika ingin mengganti dengan font lain dari Google Fonts (misal `Poppins`, `Playfair Display`, atau `Dancing Script`), pastikan link Google Fonts di baris ke-10 pada file **`index.html`** menyertakan nama font tersebut:
   ```html
   <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Dancing+Script:wght@600;700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
   ```
3. Lalu ubah nama font di `style.css` baris 20–22 sesuai selera, simpan (`Ctrl + S`), dan refresh browser!

