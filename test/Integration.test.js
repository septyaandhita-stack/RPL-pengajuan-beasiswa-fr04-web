import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { Mahasiswa } from '../src/domain/Mahasiswa.js';
import { Beasiswa } from '../src/domain/Beasiswa.js';
import { InMemoryPengajuanRepository } from '../src/repository/InMemoryPengajuanRepository.js';
import { PengajuanService } from '../src/service/PengajuanService.js';

describe('Integration Test - PengajuanService <-> InMemoryPengajuanRepository', () => {
  let repository;
  let service;

  beforeEach(() => {
    repository = new InMemoryPengajuanRepository();
    service = new PengajuanService(repository);
  });

  it('IT-1: dua mahasiswa mengajukan ke program yang sama, data tersimpan terpisah dan kuota habis', () => {
    const program = new Beasiswa({ id: 'bsw-prestasi', nama: 'Beasiswa Prestasi', minIpk: 3.5, kuota: 2, dibuka: true });
    const mhs1 = new Mahasiswa({ nim: '254107060038', nama: 'Septya Andhita Pradhana', ipk: 3.8 });
    const mhs2 = new Mahasiswa({ nim: '254107060099', nama: 'Mahasiswa Dua', ipk: 3.6 });

    const p1 = service.ajukanBeasiswa({ mahasiswa: mhs1, beasiswa: program, alasan: 'Alasan pertama.', dataLengkap: true });
    const p2 = service.ajukanBeasiswa({ mahasiswa: mhs2, beasiswa: program, alasan: 'Alasan kedua.', dataLengkap: true });

    assert.notEqual(p1.id, p2.id);
    assert.equal(repository.hitungTotal(), 2);
    assert.equal(repository.cariByNim('254107060038')[0].id, p1.id);
    assert.equal(repository.cariByNim('254107060099')[0].id, p2.id);
    assert.equal(service.daftarPengajuan().length, 2);
    assert.equal(program.kuota, 0);
    assert.equal(program.isTersedia(), false);
  });

  it('IT-2: pengajuan terakhir diterima saat kuota 1, pengajuan berikutnya ditolak dan tidak tersimpan', () => {
    const program = new Beasiswa({ id: 'bsw-riset', nama: 'Beasiswa Riset', minIpk: 3.25, kuota: 1, dibuka: true });
    const mhs1 = new Mahasiswa({ nim: '1001', nama: 'Mahasiswa Satu', ipk: 3.7 });
    const mhs2 = new Mahasiswa({ nim: '1002', nama: 'Mahasiswa Dua', ipk: 3.9 });

    const diterima = service.ajukanBeasiswa({ mahasiswa: mhs1, beasiswa: program, alasan: 'Riset tugas akhir.', dataLengkap: true });
    assert.equal(program.kuota, 0);

    assert.throws(
      () => service.ajukanBeasiswa({ mahasiswa: mhs2, beasiswa: program, alasan: 'Riset juga.', dataLengkap: true }),
      /Kuota.*habis/i
    );

    assert.equal(repository.hitungTotal(), 1);
    assert.equal(repository.cariById(diterima.id).status, 'Diproses');
    assert.equal(repository.cariByNim('1002').length, 0);
  });
});
