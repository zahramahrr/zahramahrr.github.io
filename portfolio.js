// ===== DAFTAR SERTIFIKAT =====
// Untuk menambah sertifikat baru, simpan file PDF/gambar di assets/sertifikat/,
// tambahkan objek baru di bawah (opsional properti `cover` untuk gambar sampul).
const SERTIFIKAT = [
  {
    id: 'penugasan-kemenkes',
    title: 'Sertifikat Penugasan Khusus Tenaga Kesehatan Kemenkes RI',
    issuer: 'Kementerian Kesehatan RI (SK HK.01.07/MENKES/568/2024)',
    year: '30 April 2026',
    category: 'Pengabdian',
    icon: '🏥',
    desc: 'Penugasan Khusus Berbasis Individu Periode II Tahun 2024 (Batch 47) di Puskesmas Tanjung Rejo, Kab. Way Kanan, Provinsi Lampung.',
    cover: 'assets/sertifikat/cover-penugasan-kemenkes.jpg',
    file: 'assets/sertifikat/ZAHRA MAHARANI, S. Tr. Kes..pdf',
    ready: true
  },
  {
    id: 'flebotomi-bd',
    title: 'Sertifikat Flebotomi - BD (Phlebotomy Training)',
    issuer: 'PT. Becton Dickinson Indonesia · Fenta Medica',
    year: '23 Oktober 2026',
    category: 'Pelatihan',
    icon: '💉',
    desc: 'Sertifikat kelulusan peserta pelatihan Phlebotomy Training yang diselenggarakan oleh PT. Becton Dickinson Indonesia di Fenta Medica.',
    cover: 'assets/sertifikat/cover-flebotomi-bd.jpg',
    file: 'assets/sertifikat/Sertifikat Flebotomi BD_Zahra M.pdf',
    ready: true
  }
];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const isImageFile = path => /\.(jpe?g|png|webp)$/i.test(path);
const fileNameOf = path => path.split('/').pop();
const fileExtLabel = path => (path.split('.').pop() || 'FILE').toUpperCase();

let activeFilter = 'all';
let toastTimer;

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// Header, mobile menu, scroll to top, year
$('#year').textContent = new Date().getFullYear();
const menu = $('#menuBtn');
const setMenu = open => { $('#nav').classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
$$('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 20), { passive: true });
$('#toTop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

// Animasi reveal
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
}), { threshold: .1 });
$$('.reveal').forEach(el => io.observe(el));

// Render daftar sertifikat
const grid = $('#certGrid');
function renderCertificates() {
  const term = $('#certSearch').value.trim().toLowerCase();
  const list = SERTIFIKAT.filter(c => {
    const matchCat = activeFilter === 'all' || c.category === activeFilter;
    const text = `${c.title} ${c.issuer} ${c.year} ${c.category} ${c.desc}`.toLowerCase();
    return matchCat && text.includes(term);
  });

  if (!list.length) {
    grid.innerHTML = '<div class="cert-empty">Tidak ada sertifikat yang cocok dengan pencarian Anda.</div>';
    return;
  }

  grid.replaceChildren(...list.map(c => {
    const card = document.createElement('article');
    card.className = 'cert-card';

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'cert-thumb';
    thumb.setAttribute('aria-label', `Lihat ${c.title}`);

    const typeBadge = document.createElement('span');
    typeBadge.className = 'badge-type';
    typeBadge.textContent = c.ready ? fileExtLabel(c.file) : c.category;
    thumb.append(typeBadge);

    const statusBadge = document.createElement('span');
    statusBadge.className = 'badge-status ' + (c.ready ? 'ready' : 'pending');
    statusBadge.textContent = c.ready ? 'Tersedia' : 'Segera';
    thumb.append(statusBadge);

    const coverSrc = c.cover || (c.ready && isImageFile(c.file) ? c.file : '');
    if (coverSrc) {
      thumb.classList.add('has-cover');
      const img = document.createElement('img');
      img.src = encodeURI(coverSrc);
      img.alt = c.title;
      img.loading = 'lazy';
      thumb.append(img);
    } else {
      const wrap = document.createElement('div');
      const seal = document.createElement('div');
      seal.className = 'seal';
      seal.textContent = c.icon;
      const lbl = document.createElement('div');
      lbl.className = 'label';
      lbl.textContent = c.year;
      wrap.append(seal, lbl);
      thumb.append(wrap);
    }
    thumb.onclick = () => openPreview(c);

    const body = document.createElement('div');
    body.className = 'cert-body';
    const meta = document.createElement('small');
    meta.textContent = `${c.category} · ${c.issuer}`;
    const title = document.createElement('h3');
    title.textContent = c.title;
    const desc = document.createElement('p');
    desc.textContent = c.desc;

    const actions = document.createElement('div');
    actions.className = 'cert-actions';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'btn ghost small';
    viewBtn.textContent = '👁 Lihat';
    viewBtn.onclick = () => openPreview(c);

    let dlBtn;
    if (c.ready) {
      dlBtn = document.createElement('a');
      dlBtn.className = 'btn primary small';
      dlBtn.href = encodeURI(c.file);
      dlBtn.download = fileNameOf(c.file);
      dlBtn.textContent = '⤓ Unduh';
    } else {
      dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn primary small';
      dlBtn.textContent = '⤓ Unduh';
      dlBtn.onclick = () => showToast(`File belum diunggah. Letakkan di ${c.file}`);
    }

    actions.append(viewBtn, dlBtn);
    body.append(meta, title, desc, actions);
    card.append(thumb, body);
    return card;
  }));
}

// Modal pratinjau sertifikat
const modal = $('#certModal');
function openPreview(c) {
  $('#previewTitle').textContent = c.title;
  $('#previewMeta').textContent = `${c.category} · ${c.issuer} · ${c.year}`;
  const body = $('#previewBody');
  const openLink = $('#previewOpen');
  const dlLink = $('#previewDownload');

  body.replaceChildren();

  if (c.ready) {
    const url = encodeURI(c.file);
    if (isImageFile(c.file)) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = c.title;
      body.append(img);
    } else {
      const frame = document.createElement('iframe');
      frame.src = url + '#view=FitH';
      frame.title = c.title;
      body.append(frame);
    }
    openLink.href = url;
    openLink.hidden = false;
    dlLink.href = url;
    dlLink.download = fileNameOf(c.file);
    dlLink.hidden = false;
  } else {
    const box = document.createElement('div');
    box.className = 'preview-pending';
    const icon = document.createElement('span');
    icon.textContent = '📂';
    const heading = document.createElement('h4');
    heading.textContent = 'Berkas Sertifikat Belum Diunggah';
    const info = document.createElement('p');
    info.textContent = 'Simpan file PDF atau gambar sertifikat ini di lokasi berikut, lalu ubah ready: true pada portfolio.js agar langsung dapat dilihat dan diunduh.';
    const code = document.createElement('code');
    code.textContent = c.file;
    box.append(icon, heading, info, code);
    body.append(box);
    openLink.hidden = true;
    dlLink.hidden = true;
  }

  modal.showModal();
}

const closeModal = () => modal.close();
$('#closePreview').onclick = closeModal;
$('#closePreviewBtn').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// Filter & pencarian
$$('#certFilters button').forEach(btn => {
  btn.onclick = () => {
    activeFilter = btn.dataset.f;
    $$('#certFilters button').forEach(b => b.classList.toggle('on', b === btn));
    renderCertificates();
  };
});
$('#certSearch').addEventListener('input', renderCertificates);

renderCertificates();
