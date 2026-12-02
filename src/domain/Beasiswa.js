/**
 * Entitas Domain: Beasiswa
 * Merepresentasikan program beasiswa beserta syarat kelayakan dan kuota.
 */
export class Beasiswa {
  /**
   * @param {object} params
   * @param {string} params.id - Identifier unik beasiswa
   * @param {string} [params.kode] - Kode program
   * @param {string} params.nama - Nama program beasiswa
   * @param {string} [params.penyelenggara] - Instansi penyelenggara
   * @param {number} [params.nominal] - Nominal bantuan per semester (IDR)
   * @param {number} params.minIpk - Syarat IPK minimum
   * @param {number} params.kuota - Sisa kuota penerima
   * @param {boolean} params.dibuka - Status pembukaan pendaftaran
   * @param {string} [params.batasWaktu] - Tanggal batas pendaftaran
   * @param {string} [params.deskripsi] - Ringkasan program beasiswa
   */
  constructor({
    id,
    kode = '',
    nama,
    penyelenggara = 'Direktorat Kemahasiswaan',
    nominal = 0,
    minIpk = 0,
    kuota = 0,
    dibuka = false,
    batasWaktu = '-',
    deskripsi = '',
  } = {}) {
    if (!id || typeof id !== 'string') {
      throw new Error('ID beasiswa wajib diisi.');
    }
    if (!nama || typeof nama !== 'string') {
      throw new Error('Nama beasiswa wajib diisi.');
    }

    this.id = id.trim();
    this.kode = kode ? String(kode).trim() : this.id.toUpperCase();
    this.nama = nama.trim();
    this.penyelenggara = String(penyelenggara).trim();
    this.nominal = Number.isFinite(Number(nominal)) ? Number(nominal) : 0;
    this.minIpk = Number.isFinite(Number(minIpk)) ? Number(minIpk) : 0;
    this.kuota = Number.isFinite(Number(kuota)) ? Math.max(0, Math.floor(Number(kuota))) : 0;
    this.dibuka = Boolean(dibuka);
    this.batasWaktu = String(batasWaktu).trim();
    this.deskripsi = String(deskripsi).trim();
  }

  /**
   * Memeriksa apakah program sedang dibuka dan masih memiliki kuota.
   * @returns {boolean}
   */
  isTersedia() {
    return this.dibuka && this.kuota > 0;
  }

  /**
   * Mengecek apakah mahasiswa memenuhi seluruh syarat kelayakan program.
   * @param {{ ipk: number }} mahasiswa
   * @returns {boolean}
   */
  memenuhiSyarat(mahasiswa) {
    if (!mahasiswa) return false;
    return this.dibuka && this.kuota > 0 && Number(mahasiswa.ipk) >= this.minIpk;
  }

  /**
   * Mengurangi kuota sebesar 1 saat pengajuan berhasil diterima sistem.
   */
  kurangiKuota() {
    if (this.kuota <= 0) {
      throw new Error(`Kuota program beasiswa "${this.nama}" sudah habis.`);
    }
    this.kuota -= 1;
  }
}
