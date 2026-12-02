import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { Mahasiswa } from '../src/domain/Mahasiswa.js';
import { Beasiswa } from '../src/domain/Beasiswa.js';
import { STATUS_PENGAJUAN } from '../src/domain/Pengajuan.js';
import { InMemoryPengajuanRepository } from '../src/repository/InMemoryPengajuanRepository.js';
import { PengajuanService } from '../src/service/PengajuanService.js';

describe('PengajuanService - FR-04 Kirim Pengajuan Beasiswa', () => {
  let repository;
  let service;

  beforeEach(() => {
    repository = new InMemoryPengajuanRepository();
    service = new PengajuanService(repository);
  });

  it('berhasil mengirim pengajuan dengan data lengkap dan layak, berstatus awal "Diproses" serta tersimpan di repository', () => {
    const mahasiswa = new Mahasiswa({
      nim: '230101045',
      nama: 'Nadya Putri Ramadhani',
      prodi: 'Teknik Informatika',
      semester: 5,
      ipk: 3.82,
    });

    const beasiswa = new Beasiswa({
      id: 'bsw-prestasi',
      nama: 'Beasiswa Prestasi Akademik Unggulan',
      minIpk: 3.5,
      kuota: 3,
      dibuka: true,
    });

    const hasil = service.ajukanBeasiswa({
      mahasiswa,
      beasiswa,
      alasan: 'Mempertahankan IPK di atas 3.80 dan aktif menjadi asisten praktikum.',
      dataLengkap: true,
    });

    assert.equal(hasil.status, STATUS_PENGAJUAN.DIPROSES);
    assert.equal(hasil.status, 'Diproses');
    assert.equal(hasil.nim, '230101045');
    assert.equal(hasil.namaMahasiswa, 'Nadya Putri Ramadhani');
    assert.equal(hasil.beasiswaId, 'bsw-prestasi');
    assert.equal(hasil.dataLengkap, true);
    assert.equal(beasiswa.kuota, 2);

    const tersimpan = repository.semua();
    assert.equal(tersimpan.length, 1);
    assert.equal(tersimpan[0].id, hasil.id);
    assert.equal(tersimpan[0].status, 'Diproses');
  });

  it('menolak pengajuan jika data tidak lengkap atau alasan kosong dan tidak menyimpan ke repository', () => {
    const beasiswa = new Beasiswa({
      id: 'bsw-riset',
      nama: 'Beasiswa Riset & Inovasi',
      minIpk: 3.25,
      kuota: 4,
      dibuka: true,
    });

    const mahasiswaValid = new Mahasiswa({
      nim: '230101045',
      nama: 'Nadya Putri Ramadhani',
      ipk: 3.82,
    });

    // 1. Alasan kosong / hanya spasi
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaValid,
          beasiswa,
          alasan: '   ',
          dataLengkap: true,
        }),
      /Alasan pengajuan beasiswa wajib diisi/
    );

    // 2. Checkbox dataLengkap belum dicentang
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaValid,
          beasiswa,
          alasan: 'Ingin mendanai riset tugas akhir.',
          dataLengkap: false,
        }),
      /kelengkapan data/i
    );

    // 3. NIM mahasiswa kosong
    const mahasiswaTanpaNim = new Mahasiswa({
      nim: '',
      nama: 'Nadya Putri Ramadhani',
      ipk: 3.82,
    });
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaTanpaNim,
          beasiswa,
          alasan: 'Ingin mendanai riset tugas akhir.',
          dataLengkap: true,
        }),
      /NIM mahasiswa wajib diisi/
    );

    // 4. Nama mahasiswa kosong
    const mahasiswaTanpaNama = new Mahasiswa({
      nim: '230101045',
      nama: '   ',
      ipk: 3.82,
    });
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaTanpaNama,
          beasiswa,
          alasan: 'Ingin mendanai riset tugas akhir.',
          dataLengkap: true,
        }),
      /Nama mahasiswa wajib diisi/
    );

    assert.equal(repository.hitungTotal(), 0);
    assert.equal(beasiswa.kuota, 4);
  });

  it('menolak pengajuan jika beasiswa ditutup, kuota habis, atau IPK mahasiswa tidak memenuhi syarat', () => {
    const mahasiswaIpkTinggi = new Mahasiswa({
      nim: '230101045',
      nama: 'Nadya Putri Ramadhani',
      ipk: 3.8,
    });

    // 1. Beasiswa ditutup (dibuka: false)
    const beasiswaDitutup = new Beasiswa({
      id: 'bsw-asean',
      nama: 'Beasiswa Pertukaran Pelajar ASEAN',
      minIpk: 3.4,
      kuota: 4,
      dibuka: false,
    });
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaIpkTinggi,
          beasiswa: beasiswaDitutup,
          alasan: 'Memiliki sertifikat bahasa Inggris dan prestasi nasional.',
          dataLengkap: true,
        }),
      /sedang ditutup/
    );

    // 2. Kuota beasiswa habis (kuota: 0)
    const beasiswaKuotaHabis = new Beasiswa({
      id: 'bsw-afirmasi',
      nama: 'Beasiswa Afirmasi Pendidikan',
      minIpk: 2.75,
      kuota: 0,
      dibuka: true,
    });
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaIpkTinggi,
          beasiswa: beasiswaKuotaHabis,
          alasan: 'Membutuhkan bantuan biaya UKT semester berjalan.',
          dataLengkap: true,
        }),
      /Kuota.*habis/i
    );

    // 3. IPK mahasiswa di bawah minIpk
    const mahasiswaIpkKurang = new Mahasiswa({
      nim: '230101089',
      nama: 'Bagas Pratama Wijaya',
      ipk: 3.1,
    });
    const beasiswaPrestasi = new Beasiswa({
      id: 'bsw-prestasi',
      nama: 'Beasiswa Prestasi Akademik Unggulan',
      minIpk: 3.5,
      kuota: 2,
      dibuka: true,
    });
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa: mahasiswaIpkKurang,
          beasiswa: beasiswaPrestasi,
          alasan: 'Aktif berorganisasi di himpunan mahasiswa.',
          dataLengkap: true,
        }),
      /IPK mahasiswa.*belum memenuhi syarat minimum/
    );

    assert.equal(repository.hitungTotal(), 0);
    assert.equal(beasiswaPrestasi.kuota, 2);
  });

  it('mendukung input opsional penghasilanOrangTua (0/kosong tidak menghambat, nilai negatif ditolak)', () => {
    const mahasiswa = new Mahasiswa({
      nim: '230101045',
      nama: 'Nadya Putri Ramadhani',
      ipk: 3.82,
    });
    const beasiswa = new Beasiswa({
      id: 'bsw-prestasi',
      nama: 'Beasiswa Prestasi Akademik Unggulan',
      minIpk: 3.5,
      kuota: 5,
      dibuka: true,
    });

    // 1. Nilai negatif harus ditolak
    assert.throws(
      () =>
        service.ajukanBeasiswa({
          mahasiswa,
          beasiswa,
          alasan: 'Aktif sebagai asisten laboratorium dan memiliki IPK tinggi.',
          dataLengkap: true,
          penghasilanOrangTua: -500000,
        }),
      /Penghasilan orang tua.*tidak boleh negatif/i
    );
    assert.equal(repository.hitungTotal(), 0);

    // 2. Nilai 0 diperbolehkan dan tersimpan sebagai 0
    const hasilNol = service.ajukanBeasiswa({
      mahasiswa,
      beasiswa,
      alasan: 'Aktif sebagai asisten laboratorium dan memiliki IPK tinggi.',
      dataLengkap: true,
      penghasilanOrangTua: 0,
    });
    assert.equal(hasilNol.status, 'Diproses');
    assert.equal(hasilNol.penghasilanOrangTua, 0);

    // 3. Nilai positif diperbolehkan dan tersimpan sebagai angka
    const hasilPositif = service.ajukanBeasiswa({
      mahasiswa,
      beasiswa,
      alasan: 'Mengajukan dukungan dana buku semester berjalan.',
      dataLengkap: true,
      penghasilanOrangTua: 3500000,
    });
    assert.equal(hasilPositif.status, 'Diproses');
    assert.equal(hasilPositif.penghasilanOrangTua, 3500000);
    assert.equal(repository.hitungTotal(), 2);
  });
});
