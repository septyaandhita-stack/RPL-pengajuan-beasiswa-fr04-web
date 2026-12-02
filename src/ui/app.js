import { Mahasiswa } from '../domain/Mahasiswa.js';
import { Beasiswa } from '../domain/Beasiswa.js';
import { InMemoryPengajuanRepository } from '../repository/InMemoryPengajuanRepository.js';
import { PengajuanService } from '../service/PengajuanService.js';

/**
 * Inisialisasi arsitektur berlapis di sisi client (tanpa API eksternal / backend).
 */
const repository = new InMemoryPengajuanRepository();
const pengajuanService = new PengajuanService(repository);

/**
 * Profil mahasiswa aktif awal.
 */
const DEFAULT_MAHASISWA = {
  nim: '230101045',
  nama: 'Nadya Putri Ramadhani',
  prodi: 'Teknik Informatika',
  semester: 5,
  ipk: 3.82,
};

/**
 * Katalog program beasiswa in-memory.
 */
const daftarBeasiswa = [
  new Beasiswa({
    id: 'bsw-prestasi',
    kode: 'BSW-01',
    nama: 'Beasiswa Prestasi Akademik Unggulan',
    penyelenggara: 'Direktorat Kemahasiswaan',
    nominal: 6000000,
    minIpk: 3.5,
    kuota: 5,
    dibuka: true,
    batasWaktu: '30 Desember 2026',
    deskripsi: 'Bantuan UKT dan tunjangan buku bagi mahasiswa berprestasi akademik tinggi.',
  }),
  new Beasiswa({
    id: 'bsw-riset',
    kode: 'BSW-02',
    nama: 'Beasiswa Riset & Inovasi Teknologi',
    penyelenggara: 'LPPM Kampus',
    nominal: 4500000,
    minIpk: 3.25,
    kuota: 3,
    dibuka: true,
    batasWaktu: '15 Januari 2027',
    deskripsi: 'Pendanaan penelitian tugas akhir dan pengembangan purwarupa perangkat lunak.',
  }),
  new Beasiswa({
    id: 'bsw-afirmasi',
    kode: 'BSW-03',
    nama: 'Beasiswa Afirmasi Pendidikan',
    penyelenggara: 'Yayasan Mitra Edukasi',
    nominal: 5000000,
    minIpk: 2.75,
    kuota: 0,
    dibuka: true,
    batasWaktu: '20 Desember 2026',
    deskripsi: 'Program bantuan biaya kuliah (saat ini kuota gelombang berjalan telah penuh).',
  }),
  new Beasiswa({
    id: 'bsw-asean',
    kode: 'BSW-04',
    nama: 'Beasiswa Pertukaran Pelajar ASEAN',
    penyelenggara: 'Kantor Urusan Internasional',
    nominal: 12000000,
    minIpk: 3.4,
    kuota: 4,
    dibuka: false,
    batasWaktu: 'Periode Ditutup',
    deskripsi: 'Program mobilitas satu semester ke universitas mitra regional ASEAN.',
  }),
];

const state = {
  mahasiswa: new Mahasiswa(DEFAULT_MAHASISWA),
  selectedBeasiswaId: daftarBeasiswa[0].id,
  searchQuery: '',
  isEditingProfile: false,
};

// Referensi DOM
const elStatTerbuka = document.getElementById('stat-program-terbuka');
const elStatKuota = document.getElementById('stat-total-kuota');
const elStatPengajuan = document.getElementById('stat-total-pengajuan');

const elInfoNim = document.getElementById('info-nim');
const elInfoNama = document.getElementById('info-nama');
const elInfoProdi = document.getElementById('info-prodi');
const elInfoSemester = document.getElementById('info-semester');
const elInfoIpk = document.getElementById('info-ipk');

const elProfilReadonly = document.getElementById('profil-readonly');
const elFormEditMahasiswa = document.getElementById('form-edit-mahasiswa');
const elBtnToggleEdit = document.getElementById('btn-toggle-edit-mahasiswa');
const elBtnBatalEdit = document.getElementById('btn-batal-edit-mahasiswa');

const elEditNim = document.getElementById('edit-nim');
const elEditNama = document.getElementById('edit-nama');
const elEditProdi = document.getElementById('edit-prodi');
const elEditSemester = document.getElementById('edit-semester');
const elEditIpk = document.getElementById('edit-ipk');

const elDaftarBeasiswa = document.getElementById('daftar-beasiswa');
const elSelectBeasiswa = document.getElementById('select-beasiswa');
const elRingkasanBeasiswa = document.getElementById('ringkasan-beasiswa');

const elPengajuanForm = document.getElementById('pengajuan-form');
const elInputAlasan = document.getElementById('input-alasan');
const elAlasanCounter = document.getElementById('alasan-counter');
const elInputPenghasilan = document.getElementById('input-penghasilan');
const elCheckboxLengkap = document.getElementById('checkbox-data-lengkap');
const elFeedbackBox = document.getElementById('feedback-box');
const elBtnResetForm = document.getElementById('btn-reset-form');

const elSearchPengajuan = document.getElementById('search-pengajuan');
const elBtnClearRepo = document.getElementById('btn-clear-repo');
const elTabelBody = document.getElementById('tabel-pengajuan-body');
const elEmptyState = document.getElementById('empty-state');
const elBtnFocusForm = document.getElementById('btn-focus-form');

/**
 * Format angka mata uang Rupiah tanpa pemanggilan eksternal.
 * @param {number} nominal
 * @returns {string}
 */
function formatRupiah(nominal) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal);
}

/**
 * Format timestamp ISO ke waktu lokal ringkas.
 * @param {string} isoString
 * @returns {string}
 */
function formatWaktu(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Escape karakter HTML untuk mencegah XSS saat merender string ke DOM.
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getSelectedBeasiswa() {
  return daftarBeasiswa.find((item) => item.id === state.selectedBeasiswaId) || daftarBeasiswa[0];
}

function renderMetrics() {
  const programTerbuka = daftarBeasiswa.filter((b) => b.dibuka && b.kuota > 0).length;
  const totalKuota = daftarBeasiswa.reduce((sum, b) => sum + (b.dibuka ? b.kuota : 0), 0);
  const totalPengajuan = pengajuanService.daftarPengajuan().length;

  elStatTerbuka.textContent = String(programTerbuka);
  elStatKuota.textContent = String(totalKuota);
  elStatPengajuan.textContent = String(totalPengajuan);
}

function renderProfilMahasiswa() {
  const m = state.mahasiswa;
  elInfoNim.textContent = m.nim || '(Belum diisi)';
  elInfoNama.textContent = m.nama || '(Belum diisi)';
  elInfoProdi.textContent = m.prodi || '-';
  elInfoSemester.textContent = `Semester ${m.semester}`;
  elInfoIpk.textContent = Number(m.ipk).toFixed(2);

  elEditNim.value = m.nim;
  elEditNama.value = m.nama;
  elEditProdi.value = m.prodi;
  elEditSemester.value = String(m.semester);
  elEditIpk.value = Number(m.ipk).toFixed(2);

  if (state.isEditingProfile) {
    elProfilReadonly.classList.add('is-hidden');
    elFormEditMahasiswa.classList.remove('is-hidden');
    elBtnToggleEdit.textContent = 'Tutup';
  } else {
    elProfilReadonly.classList.remove('is-hidden');
    elFormEditMahasiswa.classList.add('is-hidden');
    elBtnToggleEdit.textContent = 'Ubah Data';
  }
}

function getStatusBeasiswaInfo(beasiswa) {
  if (!beasiswa.dibuka) {
    return { label: 'Ditutup', className: 'is-closed' };
  }
  if (beasiswa.kuota <= 0) {
    return { label: 'Kuota Habis', className: 'is-empty' };
  }
  return { label: 'Dibuka', className: 'is-open' };
}

function renderDaftarBeasiswa() {
  elDaftarBeasiswa.innerHTML = daftarBeasiswa
    .map((b) => {
      const selected = b.id === state.selectedBeasiswaId;
      const status = getStatusBeasiswaInfo(b);
      return `
        <button
          type="button"
          class="scholarship-item ${selected ? 'is-selected' : ''}"
          data-beasiswa-id="${escapeHtml(b.id)}"
          role="option"
          aria-selected="${selected ? 'true' : 'false'}"
        >
          <div class="scholarship-item-top">
            <span class="scholarship-name">${escapeHtml(b.nama)}</span>
            <span class="scholarship-status ${status.className}">${escapeHtml(status.label)}</span>
          </div>
          <div class="scholarship-meta tabular-nums">
            <span>${escapeHtml(b.penyelenggara)}</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Min IPK ${b.minIpk.toFixed(2)}</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Kuota ${b.kuota}</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>${escapeHtml(formatRupiah(b.nominal))}</span>
          </div>
        </button>
      `;
    })
    .join('');

  elSelectBeasiswa.innerHTML = daftarBeasiswa
    .map((b) => {
      const status = getStatusBeasiswaInfo(b);
      return `<option value="${escapeHtml(b.id)}" ${b.id === state.selectedBeasiswaId ? 'selected' : ''}>
        ${escapeHtml(b.nama)} (${status.label} · Min IPK ${b.minIpk.toFixed(2)} · Kuota ${b.kuota})
      </option>`;
    })
    .join('');

  renderRingkasanBeasiswa();
}

function renderRingkasanBeasiswa() {
  const b = getSelectedBeasiswa();
  const cek = pengajuanService.cekKelayakan(state.mahasiswa, b);
  const statusInfo = getStatusBeasiswaInfo(b);

  elRingkasanBeasiswa.innerHTML = `
    <p class="summary-title">${escapeHtml(b.nama)}</p>
    <p class="summary-meta tabular-nums">
      ${escapeHtml(b.kode)} · ${escapeHtml(b.penyelenggara)} · Batas ${escapeHtml(b.batasWaktu)} ·
      Status: ${escapeHtml(statusInfo.label)}
    </p>
    <p class="summary-eligibility ${cek.layak ? 'is-eligible' : 'is-ineligible'}">
      ${
        cek.layak
          ? `Memenuhi syarat kelayakan (IPK ${state.mahasiswa.ipk.toFixed(2)} ≥ ${b.minIpk.toFixed(2)}, sisa kuota ${b.kuota}).`
          : `Catatan kelayakan: ${escapeHtml(cek.catatan.join(' '))}`
      }
    </p>
  `;
}

function renderTabelPengajuan() {
  const semuaPengajuan = pengajuanService.daftarPengajuan();
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = semuaPengajuan.filter((item) => {
    if (!query) return true;
    return (
      item.id.toLowerCase().includes(query) ||
      item.nim.toLowerCase().includes(query) ||
      item.namaMahasiswa.toLowerCase().includes(query) ||
      item.namaBeasiswa.toLowerCase().includes(query) ||
      item.status.toLowerCase().includes(query)
    );
  });

  if (semuaPengajuan.length === 0) {
    elTabelBody.innerHTML = '';
    elEmptyState.classList.remove('is-hidden');
    return;
  }

  elEmptyState.classList.add('is-hidden');

  if (filtered.length === 0) {
    elTabelBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; color: var(--color-text-muted); padding: 28px 16px;">
          Tidak ada pengajuan yang cocok dengan pencarian "${escapeHtml(state.searchQuery)}".
        </td>
      </tr>
    `;
    return;
  }

  elTabelBody.innerHTML = filtered
    .slice()
    .reverse()
    .map((item) => {
      const penghasilanText =
        item.penghasilanOrangTua !== null && item.penghasilanOrangTua !== undefined
          ? formatRupiah(item.penghasilanOrangTua)
          : '—';
      return `
      <tr>
        <td class="mono tabular-nums">${escapeHtml(item.id)}</td>
        <td>
          <div class="cell-main">${escapeHtml(item.namaMahasiswa)}</div>
          <div class="cell-sub mono tabular-nums">NIM ${escapeHtml(item.nim)}</div>
        </td>
        <td class="num-col mono tabular-nums">${Number(item.ipk).toFixed(2)}</td>
        <td>${escapeHtml(item.namaBeasiswa)}</td>
        <td class="num-col mono tabular-nums">${escapeHtml(penghasilanText)}</td>
        <td class="cell-reason">${escapeHtml(item.alasan)}</td>
        <td class="tabular-nums">${escapeHtml(formatWaktu(item.tanggalPengajuan))}</td>
        <td>
          <span class="status-badge status-badge--diproses">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.75"></circle>
              <path d="M8 4.8V8.2L10.4 9.6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"></path>
            </svg>
            ${escapeHtml(item.status)}
          </span>
        </td>
      </tr>
    `;
    })
    .join('');
}

function tampilkanFeedback(type, title, message) {
  elFeedbackBox.classList.remove('is-hidden', 'is-success', 'is-error');
  elFeedbackBox.classList.add(type === 'success' ? 'is-success' : 'is-error');
  elFeedbackBox.setAttribute('role', type === 'success' ? 'status' : 'alert');

  const iconSvg =
    type === 'success'
      ? `<svg class="feedback-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.7"></circle>
          <path d="M6.5 10.2L8.9 12.6L13.7 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>`
      : `<svg class="feedback-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.7"></circle>
          <path d="M10 6.2V10.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path>
          <circle cx="10" cy="13.5" r="0.9" fill="currentColor"></circle>
        </svg>`;

  elFeedbackBox.innerHTML = `
    ${iconSvg}
    <div>
      <strong class="feedback-title">${escapeHtml(title)}</strong>
      <span>${escapeHtml(message)}</span>
    </div>
  `;
}

function sembunyikanFeedback() {
  elFeedbackBox.classList.add('is-hidden');
  elFeedbackBox.innerHTML = '';
}

function updateAlasanCounter() {
  const panjang = elInputAlasan.value.trim().length;
  elAlasanCounter.textContent = `${panjang} karakter`;
}

function renderAll() {
  renderMetrics();
  renderProfilMahasiswa();
  renderDaftarBeasiswa();
  renderTabelPengajuan();
  updateAlasanCounter();
}

// Event Listeners
elBtnToggleEdit.addEventListener('click', () => {
  state.isEditingProfile = !state.isEditingProfile;
  renderProfilMahasiswa();
});

elBtnBatalEdit.addEventListener('click', () => {
  state.isEditingProfile = false;
  renderProfilMahasiswa();
});

elFormEditMahasiswa.addEventListener('submit', (event) => {
  event.preventDefault();
  state.mahasiswa = new Mahasiswa({
    nim: elEditNim.value,
    nama: elEditNama.value,
    prodi: elEditProdi.value,
    semester: Number(elEditSemester.value),
    ipk: Number(elEditIpk.value),
  });
  state.isEditingProfile = false;
  sembunyikanFeedback();
  renderAll();
});

elDaftarBeasiswa.addEventListener('click', (event) => {
  const button = event.target.closest('.scholarship-item');
  if (!button) return;
  state.selectedBeasiswaId = button.dataset.beasiswaId;
  sembunyikanFeedback();
  renderDaftarBeasiswa();
});

elSelectBeasiswa.addEventListener('change', () => {
  state.selectedBeasiswaId = elSelectBeasiswa.value;
  sembunyikanFeedback();
  renderDaftarBeasiswa();
});

elInputAlasan.addEventListener('input', updateAlasanCounter);

elPengajuanForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const beasiswaDipilih = getSelectedBeasiswa();

  try {
    const pengajuan = pengajuanService.ajukanBeasiswa({
      mahasiswa: state.mahasiswa,
      beasiswa: beasiswaDipilih,
      alasan: elInputAlasan.value,
      dataLengkap: elCheckboxLengkap.checked,
      penghasilanOrangTua: elInputPenghasilan.value,
    });

    tampilkanFeedback(
      'success',
      `Pengajuan berhasil dikirim (${pengajuan.id})`,
      `Permohonan untuk "${pengajuan.namaBeasiswa}" telah tercatat dengan status "${pengajuan.status}".`
    );

    elInputAlasan.value = '';
    elInputPenghasilan.value = '';
    elCheckboxLengkap.checked = false;
    renderAll();
  } catch (error) {
    tampilkanFeedback('error', 'Pengajuan ditolak / tidak dapat diproses', error.message);
  }
});

elBtnResetForm.addEventListener('click', () => {
  elInputAlasan.value = '';
  elInputPenghasilan.value = '';
  elCheckboxLengkap.checked = false;
  sembunyikanFeedback();
  updateAlasanCounter();
});

elSearchPengajuan.addEventListener('input', () => {
  state.searchQuery = elSearchPengajuan.value;
  renderTabelPengajuan();
});

elBtnClearRepo.addEventListener('click', () => {
  repository.hapusSemua();
  sembunyikanFeedback();
  renderAll();
});

elBtnFocusForm.addEventListener('click', () => {
  elInputAlasan.focus();
  document.getElementById('form-pengajuan')?.scrollIntoView({ behavior: 'smooth' });
});

// Render awal
renderAll();
