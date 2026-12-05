import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Mahasiswa } from '../src/domain/Mahasiswa.js';
import { Beasiswa } from '../src/domain/Beasiswa.js';
import { InMemoryPengajuanRepository } from '../src/repository/InMemoryPengajuanRepository.js';

describe('Unit Test - Domain & Repository (FR-04)', () => {
  it('UT-1: memilikiIdentitasLengkap mengembalikan false jika NIM atau nama kosong/spasi', () => {
    const mhsKosong = new Mahasiswa({ nim: '  ', nama: 'Septya Andhita Pradhana', ipk: 3.6 });
    const mhsValid = new Mahasiswa({ nim: '254107060038', nama: 'Septya Andhita Pradhana', ipk: 3.6 });

    assert.equal(mhsKosong.memilikiIdentitasLengkap(), false);
    assert.equal(mhsValid.memilikiIdentitasLengkap(), true);
  });

  it('UT-2: memenuhiSyarat bernilai true pada IPK == minIpk dan false saat IPK < minIpk', () => {
    const program = new Beasiswa({ id: 'b1', nama: 'Beasiswa Prestasi', minIpk: 3.5, kuota: 2, dibuka: true });
    const batasPas = new Mahasiswa({ nim: '1', nama: 'A', ipk: 3.5 });
    const kurangDikit = new Mahasiswa({ nim: '2', nama: 'B', ipk: 3.49 });

    assert.equal(program.memenuhiSyarat(batasPas), true);
    assert.equal(program.memenuhiSyarat(kurangDikit), false);
  });

  it('UT-3: isTersedia bernilai false jika program ditutup meskipun kuota > 0', () => {
    const programTutup = new Beasiswa({ id: 'b2', nama: 'Beasiswa ASEAN', minIpk: 3.2, kuota: 4, dibuka: false });
    assert.equal(programTutup.isTersedia(), false);
  });

  it('UT-4: kurangiKuota mengurangi sisa kuota hingga 0 lalu melempar error jika kuota 0', () => {
    const program = new Beasiswa({ id: 'b3', nama: 'Beasiswa Riset', minIpk: 3.0, kuota: 1, dibuka: true });
    program.kurangiKuota();
    assert.equal(program.kuota, 0);
    assert.equal(program.isTersedia(), false);

    assert.throws(() => program.kurangiKuota(), /sudah habis/i);
  });

  it('UT-5: simpan, hitungTotal, dan cariByNim bekerja pada repository in-memory', () => {
    const repo = new InMemoryPengajuanRepository();
    repo.simpan({ id: 'PGJ-01', nim: '254107060038', status: 'Diproses' });
    repo.simpan({ id: 'PGJ-02', nim: '254107060099', status: 'Diproses' });

    assert.equal(repo.hitungTotal(), 2);
    assert.equal(repo.cariByNim('254107060038').length, 1);
    assert.equal(repo.cariById('PGJ-02')?.id, 'PGJ-02');
  });
});