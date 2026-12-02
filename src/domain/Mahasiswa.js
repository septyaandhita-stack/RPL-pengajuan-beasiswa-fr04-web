/**
 * Entitas Domain: Mahasiswa
 * Merepresentasikan data akademik pemohon beasiswa.
 */
export class Mahasiswa {
  /**
   * @param {object} params
   * @param {string} params.nim - Nomor Induk Mahasiswa
   * @param {string} params.nama - Nama lengkap mahasiswa
   * @param {string} [params.prodi] - Program studi
   * @param {number} [params.semester] - Semester aktif
   * @param {number} params.ipk - Indeks Prestasi Kumulatif (0.00 - 4.00)
   */
  constructor({ nim = '', nama = '', prodi = 'Teknik Informatika', semester = 5, ipk = 0 } = {}) {
    this.nim = typeof nim === 'string' ? nim.trim() : String(nim ?? '').trim();
    this.nama = typeof nama === 'string' ? nama.trim() : String(nama ?? '').trim();
    this.prodi = typeof prodi === 'string' ? prodi.trim() : 'Teknik Informatika';
    this.semester = Number.isFinite(Number(semester)) ? Number(semester) : 1;
    this.ipk = Number.isFinite(Number(ipk)) ? Number(ipk) : 0;
  }

  /**
   * Memeriksa apakah identitas dasar mahasiswa terisi.
   * @returns {boolean}
   */
  memilikiIdentitasLengkap() {
    return this.nim.length > 0 && this.nama.length > 0;
  }

  /**
   * Mengembalikan representasi objek datar.
   * @returns {object}
   */
  toJSON() {
    return {
      nim: this.nim,
      nama: this.nama,
      prodi: this.prodi,
      semester: this.semester,
      ipk: this.ipk,
    };
  }
}
