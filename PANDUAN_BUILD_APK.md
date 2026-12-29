# CoachFit Android (`com.coachfit.app`) — Panduan Build APK

Paket ini berisi aplikasi **CoachFit** versi lengkap (PWA offline + Capacitor Android + ikon & splash screen + workflow GitHub Actions otomatis).

## Fitur Utama
1. **Hari Ini**: Ringkasan kalori (BMR/TDEE Mifflin-St Jeor otomatis), sisa kalori, makro (Protein/Karbo/Lemak), pelacak air minum, langkah harian, dan rekomendasi latihan.
2. **Latihan & Timer**: Filter program berdasarkan tujuan (*Fat Loss*, *Kekuatan*, *Endurance*), durasi (15/30/45 menit), dan alat (*Tanpa Alat*, *Dumbbell*, *Lari/Sepeda*), dilengkapi **Interval Timer** dengan bunyi Web Audio offline + getaran + log latihan manual.
3. **Makan**: Database 35+ makanan lokal Indonesia, tombol **Rekomendasi Menu** otomatis sesuai target kalori, dan input makanan custom.
4. **Coach AI Offline**: Asisten lokal 100% tanpa API key / kuota yang membaca data kalori, protein, air, dan latihanmu secara langsung.
5. **Progres & Backup**: Grafik SVG interaktif (berat badan, kalori 7 hari, durasi latihan 7 hari), riwayat sesi, serta export/import JSON (dukungan download & salin clipboard untuk Android WebView).

---

## Cara 1 (Termudah, Tanpa Android Studio): Build APK via GitHub Actions

1. Ekstrak seluruh isi ZIP ini ke satu folder (pastikan folder `.github/workflows/` ikut terunggah — di Windows/HP kadang folder bertitik `.github` tersembunyi, aktifkan *Show hidden files* saat upload atau gunakan Git).
2. Buat repository baru di GitHub (misal `coachfit-android`, boleh *Public* atau *Private*).
3. Upload seluruh file & folder di dalam ZIP ke branch `main`:
   - `package.json`
   - `capacitor.config.json`
   - `.gitignore`
   - `.github/workflows/build-apk.yml`
   - `scripts/apply-android-assets.mjs`
   - `assets/`
   - `www/`
   - `PANDUAN_BUILD_APK.md`
4. Buka tab **Actions** di repository GitHub kamu.
5. Workflow **Build CoachFit Android APK** akan berjalan otomatis (atau klik **Run workflow**). Tunggu ±3–5 menit hingga centang hijau.
6. Klik hasil run tersebut, lalu gulir ke bagian **Artifacts** → unduh **`CoachFit-APK`**.
7. Ekstrak file zip artifact → kamu akan mendapatkan **`CoachFit-debug.apk`**.
8. Kirim/buka di HP Android → izinkan *Install unknown apps* → install dan jalankan **CoachFit**.

---

## Cara 2: Build Lokal di Laptop / PC (Android Studio)

Prasyarat: Node.js 20 LTS, JDK 17, Android Studio.

```bash
npm install
npx cap add android
node scripts/apply-android-assets.mjs
npx cap sync android
npx cap open android
```

Di Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## Cara 3: Coba Langsung di Browser (Tanpa Build APK)

Buka `www/index.html` dengan server lokal (mis. `npx serve www` atau VS Code Live Server) untuk melihat seluruh tampilan, timer, kalkulator BMR/TDEE, dan Coach AI offline sebelum dikemas menjadi APK.
