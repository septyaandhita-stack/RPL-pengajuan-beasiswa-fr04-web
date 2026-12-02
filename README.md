# FR-04 Kirim Pengajuan Beasiswa

Implementasi fitur **FR-04 (Kirim Pengajuan Beasiswa)** untuk tugas mata kuliah Rekayasa Perangkat Lunak (RPL), Politeknik Negeri Malang.
Dibangun dengan HTML, CSS, dan JavaScript murni: **tanpa backend, tanpa database, dan tanpa pemanggilan API eksternal**.

- Pengembang: Septya Andhita Pradhana
- Program studi: D4 Sistem Informasi Bisnis

> Nama folder memakai kata "java" mengikuti penamaan tugas, tetapi kodenya JavaScript.

## Fitur
- Form pengajuan: NIM, nama, program studi, semester, IPK, penghasilan orang tua (opsional), pilihan beasiswa, dan alasan.
- Validasi kelengkapan data dengan pesan error yang jelas.
- Pengecekan kelayakan beasiswa (pendaftaran dibuka, IPK minimal, batas penghasilan, tidak ada pengajuan ganda).
- Pengajuan yang berhasil berstatus awal **"Diproses"** dan tampil di daftar pengajuan.
- Data disimpan di memori, sehingga hilang saat halaman dimuat ulang.

## Arsitektur berlapis
```
UI (index.html, src/ui/app.js)
  -> Service (src/service/PengajuanService.js)
       -> Repository (src/repository/InMemoryPengajuanRepository.js)
       -> Domain (src/domain/Mahasiswa.js, Beasiswa.js, Pengajuan.js)
```
UI memanggil `PengajuanService` secara langsung, tanpa fetch maupun API.

## Struktur folder
```
.
├── index.html
├── src/
│   ├── domain/        Mahasiswa, Beasiswa, Pengajuan
│   ├── repository/    InMemoryPengajuanRepository
│   ├── service/       PengajuanService
│   ├── ui/            app.js
│   └── styles/        main.css
├── test/              PengajuanService.test.js
├── scripts/           lint.js, build.js
├── docs/              kontrak-fr04.md
├── .github/workflows/ ci.yml
└── package.json
```

## Cara menjalankan
Halaman memakai ES module, jadi **jangan dibuka dengan klik dua kali**. Jalankan lewat server lokal:

- **VS Code:** pasang ekstensi *Live Server*, klik kanan `index.html`, pilih *Open with Live Server*.
- **Terminal:** `npm start`, lalu buka `http://localhost:8080` (butuh Python).

## Pengujian dan build
Butuh Node.js versi 18 atau lebih baru (disarankan LTS).

| Perintah | Fungsi |
|---|---|
| `npm run lint` | Cek sintaks semua file JavaScript |
| `npm test` | Menjalankan unit test (`node:test`) |
| `npm run build` | Menyalin file statis ke folder `dist/` |

Skenario uji mencakup: pengajuan berhasil dengan status "Diproses", penghasilan 0 atau kosong tidak menghambat, data tidak lengkap, penghasilan negatif, beasiswa ditutup, IPK di bawah minimal, penghasilan melebihi batas, dan pengajuan ganda.

## CI
Workflow `.github/workflows/ci.yml` menjalankan `lint`, `test`, dan `build` pada setiap push dan pull request. File ini hanya aktif bila folder `.github` berada di akar repository.

## Dokumentasi
Ringkasan kontrak fitur ada di [`docs/kontrak-fr04.md`](docs/kontrak-fr04.md).
