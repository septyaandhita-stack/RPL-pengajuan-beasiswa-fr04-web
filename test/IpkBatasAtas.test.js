// TC-12 (BVA batas atas IPK 4.00). Gagal sebelum perbaikan service, lulus sesudahnya.
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { Mahasiswa } from '../src/domain/Mahasiswa.js';
import { Beasiswa } from '../src/domain/Beasiswa.js';
import { InMemoryPengajuanRepository } from '../src/repository/InMemoryPengajuanRepository.js';
import { PengajuanService } from '../src/service/PengajuanService.js';
it('TC-12: IPK di atas 4.00 ditolak dan tidak tersimpan (BVA batas atas)', () => {
  const repo = new InMemoryPengajuanRepository();
  const service = new PengajuanService(repo);
  const program = new Beasiswa({ id: 'bsw-prestasi', nama: 'Beasiswa Prestasi', minIpk: 3.5, kuota: 2, dibuka: true });
  const ok = service.ajukanBeasiswa({ mahasiswa: new Mahasiswa({ nim: '1', nama: 'A', ipk: 4.0 }), beasiswa: program, alasan: 'x', dataLengkap: true });
  assert.equal(ok.status, 'Diproses');
  assert.throws(
    () => service.ajukanBeasiswa({ mahasiswa: new Mahasiswa({ nim: '2', nama: 'B', ipk: 4.01 }), beasiswa: program, alasan: 'x', dataLengkap: true }),
    /IPK.*0\.00.*4\.00/
  );
  assert.equal(repo.hitungTotal(), 1);
  assert.equal(program.kuota, 1);
});
