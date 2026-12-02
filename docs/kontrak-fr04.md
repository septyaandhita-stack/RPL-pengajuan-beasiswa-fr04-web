# Kontrak Fitur FR-04 — Kirim Pengajuan Beasiswa (Tanpa API / In-Memory)

Dokumen ini merangkum kontrak fungsional dan arsitektural untuk fitur **FR-04: Kirim Pengajuan Beasiswa** yang berjalan sepenuhnya di sisi client menggunakan HTML, CSS, dan JavaScript ES Modules murni tanpa backend, database, maupun pemanggilan API eksternal.

---

## 1. Tujuan Fitur

Memungkinkan mahasiswa mengajukan program beasiswa tertentu dengan memvalidasi kelengkapan data pemohon dan kelayakan terhadap syarat program beasiswa sebelum menyimpannya ke repositori in-memory dengan status awal **`"Diproses"`**.

---

## 2. Arsitektur Berlapis (Layered Architecture)

| Lapisan | Berkas | Tanggung Jawab |
| :--- | :--- | :--- |
| **Domain** | `src/domain/Mahasiswa.js` | Entitas pemohon (`nim`, `nama`, `prodi`, `semester`, `ipk`). |
| **Domain** | `src/domain/Beasiswa.js` | Entitas program beasiswa (`id`, `kode`, `nama`, `penyelenggara`, `nominal`, `minIpk`, `kuota`, `dibuka`, `batasWaktu`, `deskripsi`) serta aturan domain kelayakan. |
| **Domain** | `src/domain/Pengajuan.js` | Entitas hasil pengajuan (`id`, `nim`, `namaMahasiswa`, `ipk`, `beasiswaId`, `namaBeasiswa`, `alasan`, `dataLengkap`, `penghasilanOrangTua`, `status`, `tanggalPengajuan`) dan konstanta `STATUS_PENGAJUAN`. |
| **Repository** | `src/repository/InMemoryPengajuanRepository.js` | Penyimpanan sementara di memori (`simpan`, `semua`, `cariById`, `cariByNim`, `hitungTotal`, `hapusSemua`). |
| **Service** | `src/service/PengajuanService.js` | Orkestrasi bisnis `ajukanBeasiswa(...)`, validasi kelengkapan data, pengecekan kelayakan beasiswa, pembuatan entitas `Pengajuan`, pengurangan kuota, dan penyimpanan ke repository. |
| **UI** | `index.html`, `src/ui/style.css`, `src/ui/app.js` | Antarmuka pengguna yang terhubung langsung ke instance `PengajuanService` (tanpa `fetch` atau HTTP API). |

---

## 3. Kontrak Method Utama: `PengajuanService.ajukanBeasiswa(input)`

### Input Parameter

```js
{
  mahasiswa: Mahasiswa,               // Objek dengan nim, nama, ipk (serta prodi, semester)
  beasiswa: Beasiswa,                 // Objek program beasiswa yang dipilih
  alasan: string,                     // Alasan pengajuan beasiswa (non-kosong)
  dataLengkap: boolean,               // Flag pernyataan kelengkapan data/dokumen (harus true)
  penghasilanOrangTua?: number | null // Opsional (SRS Jobsheet 11): pendukung data, >= 0 jika diisi
}
```

### Aturan Validasi & Kelayakan (Berurutan)

1. **Validasi Objek Masukan**
   - `mahasiswa` dan `beasiswa` wajib tersedia.
2. **Validasi Kelengkapan Data Pemohon**
   - `mahasiswa.nim` tidak boleh kosong setelah `.trim()`.
   - `mahasiswa.nama` tidak boleh kosong setelah `.trim()`.
   - `alasan` harus bertipe string dan tidak boleh kosong setelah `.trim()`.
   - `dataLengkap` harus bernilai boolean `true`.
   - `penghasilanOrangTua` bersifat opsional: jika dikosongkan atau bernilai `0` tidak menghambat pengajuan umum; namun jika diisi, nilainya harus berupa angka valid `>= 0` (tidak boleh negatif).
   - Jika salah satu tidak terpenuhi, service melempar `Error` deskriptif (`Data pengajuan tidak lengkap: ...` atau `Data pengajuan tidak valid: ...`).
3. **Pengecekan Kelayakan Program Beasiswa**
   - `beasiswa.dibuka` harus bernilai `true`.
   - `beasiswa.kuota` harus lebih besar dari `0` (`kuota > 0`).
   - `mahasiswa.ipk` harus lebih besar atau sama dengan `beasiswa.minIpk` (`ipk >= minIpk`).
   - Jika salah satu syarat gagal, service melempar `Error` deskriptif dengan awalan `Pengajuan ditolak: ...`.

### Output Sukses

- Mengembalikan instance `Pengajuan` baru dengan:
  - `status`: **`"Diproses"`**
  - `id`: ID unik pengajuan (contoh: `PGJ-20261201-001`)
  - `tanggalPengajuan`: Timestamp ISO-8601
- Kuota beasiswa berkurang `1` (`beasiswa.kuota - 1`).
- Entitas `Pengajuan` tersimpan pada `InMemoryPengajuanRepository` dan langsung tersedia melalui `daftarPengajuan()`.

---

## 4. Kontrak Pengujian (`test/PengajuanService.test.js`)

Pengujian unit menggunakan `node:test` dan `node:assert/strict` memverifikasi minimal tiga skenario wajib:

1. **Pengajuan Berhasil**: Data lengkap dan memenuhi syarat (`dibuka: true`, `kuota > 0`, `ipk >= minIpk`) menghasilkan objek `Pengajuan` berstatus `"Diproses"`, mengurangi kuota, dan tersimpan di repository.
2. **Penolakan Data Tidak Lengkap**: Menolak pengajuan jika `nim` kosong, `nama` kosong, `alasan` kosong/spasi, atau `dataLengkap` bernilai `false`, tanpa menyimpan data ke repository.
3. **Penolakan Beasiswa Ditutup / Tidak Layak**: Menolak pengajuan jika `dibuka: false`, `kuota <= 0`, atau `ipk < minIpk`, tanpa menyimpan data ke repository.
