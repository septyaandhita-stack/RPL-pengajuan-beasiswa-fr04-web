/**
 * Konstanta status resmi pengajuan beasiswa.
 */
export const STATUS_PENGAJUAN = Object.freeze({
  DIPROSES: 'Diproses',
  DITERIMA: 'Diterima',
  DITOLAK: 'Ditolak',
});

/**
 * Entitas Domain: Pengajuan
 * Merepresentasikan dokumen pengajuan beasiswa yang telah dikirim oleh mahasiswa.
 */
export class Pengajuan {
  /**
   * @param {object} params
   * @param {string} params.id - ID unik pengajuan
   * @param {string} params.nim - NIM pemohon
   * @param {string} params.namaMahasiswa - Nama lengkap pemohon
   * @param {number} params.ipk - IPK saat pengajuan dikirim
   * @param {string} params.beasiswaId - ID program beasiswa
   * @param {string} params.namaBeasiswa - Nama program beasiswa
   * @param {string} params.alasan - Alasan pengajuan beasiswa
   * @param {boolean} params.dataLengkap - Flag pernyataan kelengkapan data
   * @param {number|null} [params.penghasilanOrangTua] - Penghasilan orang tua per bulan (opsional)
   * @param {string} [params.status] - Status pengajuan (default: "Diproses")
   * @param {string} [params.tanggalPengajuan] - Timestamp ISO-8601
   */
  constructor({
    id,
    nim,
    namaMahasiswa,
    ipk,
    beasiswaId,
    namaBeasiswa,
    alasan,
    dataLengkap,
    penghasilanOrangTua = null,
    status = STATUS_PENGAJUAN.DIPROSES,
    tanggalPengajuan = new Date().toISOString(),
  } = {}) {
    if (!id) {
      throw new Error('ID pengajuan wajib diisi.');
    }
    this.id = String(id);
    this.nim = String(nim ?? '').trim();
    this.namaMahasiswa = String(namaMahasiswa ?? '').trim();
    this.ipk = Number(ipk ?? 0);
    this.beasiswaId = String(beasiswaId ?? '').trim();
    this.namaBeasiswa = String(namaBeasiswa ?? '').trim();
    this.alasan = String(alasan ?? '').trim();
    this.dataLengkap = Boolean(dataLengkap);
    this.penghasilanOrangTua =
      penghasilanOrangTua === null || penghasilanOrangTua === undefined || penghasilanOrangTua === ''
        ? null
        : Number(penghasilanOrangTua);
    this.status = status || STATUS_PENGAJUAN.DIPROSES;
    this.tanggalPengajuan = tanggalPengajuan;
  }

  /**
   * Mengembalikan representasi objek datar untuk ditampilkan atau diserialisasi.
   * @returns {object}
   */
  toJSON() {
    return {
      id: this.id,
      nim: this.nim,
      namaMahasiswa: this.namaMahasiswa,
      ipk: this.ipk,
      beasiswaId: this.beasiswaId,
      namaBeasiswa: this.namaBeasiswa,
      alasan: this.alasan,
      dataLengkap: this.dataLengkap,
      penghasilanOrangTua: this.penghasilanOrangTua,
      status: this.status,
      tanggalPengajuan: this.tanggalPengajuan,
    };
  }
}
