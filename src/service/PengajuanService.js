import { Pengajuan, STATUS_PENGAJUAN } from '../domain/Pengajuan.js';

/**
 * Lapisan Service: PengajuanService
 * Mengimplementasikan logika bisnis FR-04 (Kirim Pengajuan Beasiswa).
 */
export class PengajuanService {
  /**
   * @param {import('../repository/InMemoryPengajuanRepository.js').InMemoryPengajuanRepository} repository
   */
  constructor(repository) {
    if (!repository || typeof repository.simpan !== 'function' || typeof repository.semua !== 'function') {
      throw new Error('PengajuanService membutuhkan instance repository yang valid.');
    }
    this.repository = repository;
    this._sequence = 0;
  }

  /**
   * Memvalidasi kelengkapan data pemohon dan kelayakan beasiswa,
   * lalu membuat dan menyimpan pengajuan baru dengan status awal "Diproses".
   *
   * @param {object} params
   * @param {import('../domain/Mahasiswa.js').Mahasiswa} params.mahasiswa
   * @param {import('../domain/Beasiswa.js').Beasiswa} params.beasiswa
   * @param {string} params.alasan
   * @param {boolean} params.dataLengkap
   * @param {number|string|null} [params.penghasilanOrangTua] - Opsional; jika diisi tidak boleh negatif
   * @returns {Pengajuan}
   */
  ajukanBeasiswa({ mahasiswa, beasiswa, alasan, dataLengkap, penghasilanOrangTua } = {}) {
    if (!mahasiswa || typeof mahasiswa !== 'object') {
      throw new Error('Data pengajuan tidak lengkap: Data mahasiswa wajib tersedia.');
    }
    if (!beasiswa || typeof beasiswa !== 'object') {
      throw new Error('Data pengajuan tidak lengkap: Program beasiswa wajib dipilih.');
    }

    const nim = typeof mahasiswa.nim === 'string' ? mahasiswa.nim.trim() : String(mahasiswa.nim ?? '').trim();
    const nama = typeof mahasiswa.nama === 'string' ? mahasiswa.nama.trim() : String(mahasiswa.nama ?? '').trim();
    const alasanBersih = typeof alasan === 'string' ? alasan.trim() : '';
    const ipk = Number(mahasiswa.ipk);

    if (!nim) {
      throw new Error('Data pengajuan tidak lengkap: NIM mahasiswa wajib diisi.');
    }
    if (!nama) {
      throw new Error('Data pengajuan tidak lengkap: Nama mahasiswa wajib diisi.');
    }
    if (!alasanBersih) {
      throw new Error('Data pengajuan tidak lengkap: Alasan pengajuan beasiswa wajib diisi.');
    }
    if (dataLengkap !== true) {
      throw new Error('Data pengajuan tidak lengkap: Pernyataan kelengkapan data dan dokumen harus dicentang.');
    }

    let penghasilanTernormalisasi = null;
    const adaPenghasilan =
      penghasilanOrangTua !== undefined &&
      penghasilanOrangTua !== null &&
      String(penghasilanOrangTua).trim() !== '';
    if (adaPenghasilan) {
      const nilaiPenghasilan = Number(penghasilanOrangTua);
      if (!Number.isFinite(nilaiPenghasilan) || nilaiPenghasilan < 0) {
        throw new Error(
          'Data pengajuan tidak valid: Penghasilan orang tua harus berupa angka 0 atau lebih (tidak boleh negatif).'
        );
      }
      penghasilanTernormalisasi = nilaiPenghasilan;
    }

    if (!Number.isFinite(ipk) || ipk < 0 || ipk > 4) {
      throw new Error('Data pengajuan tidak valid: IPK mahasiswa harus berada pada rentang 0.00 sampai 4.00.');
    }

    if (!beasiswa.dibuka) {
      throw new Error(`Pengajuan ditolak: Program beasiswa "${beasiswa.nama}" sedang ditutup.`);
    }
    if (!(Number(beasiswa.kuota) > 0)) {
      throw new Error(`Pengajuan ditolak: Kuota program beasiswa "${beasiswa.nama}" sudah habis.`);
    }
    if (!Number.isFinite(ipk) || ipk < Number(beasiswa.minIpk)) {
      const ipkText = Number.isFinite(ipk) ? ipk.toFixed(2) : '0.00';
      const minIpkText = Number(beasiswa.minIpk).toFixed(2);
      throw new Error(
        `Pengajuan ditolak: IPK mahasiswa (${ipkText}) belum memenuhi syarat minimum (${minIpkText}) untuk "${beasiswa.nama}".`
      );
    }

    const idPengajuan = this._buatIdPengajuan();
    const pengajuan = new Pengajuan({
      id: idPengajuan,
      nim,
      namaMahasiswa: nama,
      ipk,
      beasiswaId: beasiswa.id,
      namaBeasiswa: beasiswa.nama,
      alasan: alasanBersih,
      dataLengkap: true,
      penghasilanOrangTua: penghasilanTernormalisasi,
      status: STATUS_PENGAJUAN.DIPROSES,
      tanggalPengajuan: new Date().toISOString(),
    });

    if (typeof beasiswa.kurangiKuota === 'function') {
      beasiswa.kurangiKuota();
    } else {
      beasiswa.kuota = Math.max(0, Number(beasiswa.kuota) - 1);
    }

    return this.repository.simpan(pengajuan);
  }

  /**
   * Mengambil seluruh riwayat pengajuan dari repository in-memory.
   * @returns {Array<Pengajuan>}
   */
  daftarPengajuan() {
    return this.repository.semua();
  }

  /**
   * Mengecek prasyarat kelayakan tanpa menyimpan pengajuan (untuk umpan balik UI).
   * @param {import('../domain/Mahasiswa.js').Mahasiswa} mahasiswa
   * @param {import('../domain/Beasiswa.js').Beasiswa} beasiswa
   * @returns {{ layak: boolean, catatan: string[] }}
   */
  cekKelayakan(mahasiswa, beasiswa) {
    const catatan = [];
    if (!beasiswa) {
      return { layak: false, catatan: ['Program beasiswa belum dipilih.'] };
    }
    if (!beasiswa.dibuka) {
      catatan.push('Pendaftaran program sedang ditutup.');
    }
    if (!(Number(beasiswa.kuota) > 0)) {
      catatan.push('Kuota penerima telah habis.');
    }
    const ipk = Number(mahasiswa?.ipk ?? 0);
    if (!Number.isFinite(ipk) || ipk < Number(beasiswa.minIpk)) {
      catatan.push(`IPK (${ipk.toFixed(2)}) di bawah syarat minimum (${Number(beasiswa.minIpk).toFixed(2)}).`);
    }
    return {
      layak: catatan.length === 0,
      catatan,
    };
  }

  /**
   * Menghasilkan ID pengajuan yang terstruktur.
   * @returns {string}
   */
  _buatIdPengajuan() {
    this._sequence += 1;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const seq = String(this._sequence).padStart(3, '0');
    return `PGJ-${y}${m}${d}-${seq}`;
  }
}