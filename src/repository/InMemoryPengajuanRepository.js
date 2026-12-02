/**
 * Lapisan Repository: InMemoryPengajuanRepository
 * Menyimpan dan mengambil entitas Pengajuan di memori browser/runtime tanpa database.
 */
export class InMemoryPengajuanRepository {
  constructor() {
    /** @type {Array<import('../domain/Pengajuan.js').Pengajuan>} */
    this._data = [];
  }

  /**
   * Menyimpan entitas pengajuan ke dalam daftar memori.
   * @param {import('../domain/Pengajuan.js').Pengajuan} pengajuan
   * @returns {import('../domain/Pengajuan.js').Pengajuan}
   */
  simpan(pengajuan) {
    if (!pengajuan || !pengajuan.id) {
      throw new Error('Entitas pengajuan tidak valid untuk disimpan.');
    }
    this._data.push(pengajuan);
    return pengajuan;
  }

  /**
   * Mengambil seluruh daftar pengajuan (urutan terbaru di akhir, dikembalikan sebagai salinan array).
   * @returns {Array<import('../domain/Pengajuan.js').Pengajuan>}
   */
  semua() {
    return [...this._data];
  }

  /**
   * Mencari pengajuan berdasarkan ID unik.
   * @param {string} id
   * @returns {import('../domain/Pengajuan.js').Pengajuan | undefined}
   */
  cariById(id) {
    return this._data.find((item) => item.id === id);
  }

  /**
   * Mencari daftar pengajuan berdasarkan NIM mahasiswa.
   * @param {string} nim
   * @returns {Array<import('../domain/Pengajuan.js').Pengajuan>}
   */
  cariByNim(nim) {
    const target = String(nim ?? '').trim();
    return this._data.filter((item) => item.nim === target);
  }

  /**
   * Menghitung total pengajuan yang tersimpan.
   * @returns {number}
   */
  hitungTotal() {
    return this._data.length;
  }

  /**
   * Mengosongkan penyimpanan in-memory.
   */
  hapusSemua() {
    this._data = [];
  }
}
