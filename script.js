// ===== GANTI DATA KONTAK DI SINI =====
const KONTAK = {
  wa: '6289501116959',                 // format 62..., tanpa + atau spasi
  ig: 'zahramahrr',                    // tanpa @
  linkedin: 'zahramaharaniii',         // bagian setelah linkedin.com/in/
  email: 'zahramhrn28@gmail.com',
  cv: 'assets/dokumen/CV-ATLM_Zahra Maharani.pdf'
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Tautan kontak
const URLS = {
  wa: `https://wa.me/${KONTAK.wa}`,
  ig: `https://instagram.com/${KONTAK.ig}`,
  linkedin: `https://www.linkedin.com/in/${KONTAK.linkedin}`,
  email: `mailto:${KONTAK.email}`,
  cv: encodeURI(KONTAK.cv)
};
const ICONS = {
  wa: ['WhatsApp', '<path d="M4 20l1.3-4A8.5 8.5 0 1 1 8 18.700z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.500-2.500-1-1 1c-1.200-.500-2.500-1.800-3-3l1-1-1-2.500z"/>'],
  ig: ['Instagram', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.010"/>'],
  linkedin: ['LinkedIn', '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6M8 7.500h.010M12 17v-6M12 13.500c0-3 5-3.500 5 0V17"/>'],
  email: ['Email', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>']
};
$('.socials').innerHTML = Object.entries(ICONS).map(([k, [n, p]]) =>
  `<a data-link="${k}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24">${p}</svg></a>`).join('');
$$('[data-link]').forEach(a => {
  const k = a.dataset.link;
  a.href = URLS[k];
  if (k === 'cv') a.setAttribute('download', '');
  else if (k !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
});
const TEKS = { wa: '+62 895-0111-6959', ig: '@' + KONTAK.ig, linkedin: 'Zahra Maharani', email: KONTAK.email };
$$('[data-text]').forEach(e => e.textContent = TEKS[e.dataset.text]);
$('#year').textContent = new Date().getFullYear();

// Foto: tampilkan ilustrasi jika foto.jpg belum ada
const photo = $('#photo');
const noPhoto = () => photo.style.display = 'none';
photo.addEventListener('error', noPhoto);
if (photo.complete && !photo.naturalWidth) noPhoto();

// Animasi masuk
const start = () => { $('#loader').classList.add('done'); document.body.classList.add('ready'); };
setTimeout(start, 1300);

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

// Efek mengetik
const roles = ['Ahli Teknologi Laboratorium Medik', 'Flebotomis & Pengendali Mutu Lab', 'Alumni Cumlaude Poltekkes Jakarta III'];
let r = 0, c = roles[0].length, del = true;
(function type() {
  c += del ? -1 : 1;
  $('#typed').textContent = roles[r].slice(0, c);
  let t = del ? 35 : 70;
  if (!del && c === roles[r].length) { del = true; t = 1800; }
  else if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
  setTimeout(type, t);
})();

// Navigasi
const sections = $$('main section'), links = $$('#nav a'), menu = $('#menuBtn');
let current = 0;
function onScroll() {
  $('#header').classList.toggle('scrolled', scrollY > 20);
  current = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) current = i; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 5) current = sections.length - 1;
  const activeId = '#' + sections[current].id;
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === activeId));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const setMenu = open => { $('#nav').classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
links.forEach(a => a.addEventListener('click', () => setMenu(false)));
$('#prev').onclick = () => sections[Math.max(current - 1, 0)].scrollIntoView();
$('#next').onclick = () => sections[Math.min(current + 1, sections.length - 1)].scrollIntoView();

// Filter & detail portofolio
function filter(f) {
  $$('.filters button').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  $$('.work').forEach(w => w.hidden = f !== 'all' && w.dataset.cat !== f);
}
$$('.filters button').forEach(b => b.onclick = () => filter(b.dataset.f));
$$('.work').forEach(w => w.onclick = () => {
  $('#modal h3').textContent = w.querySelector('h3').textContent;
  $('#modal p').textContent = w.dataset.detail;
  $('#modal').showModal();
});

// Pencarian
const index = [
  ...sections.map(s => ({ el: s, title: s.querySelector('h1,h2').textContent.trim(), type: 'Halaman', key: s.id })),
  ...$$('.card').map(el => ({ el, title: el.querySelector('h3').textContent, type: el.classList.contains('work') ? 'Portofolio' : 'Keahlian', key: el.textContent + ' ' + (el.dataset.search || '') })),
  { el: $('.contacts'), title: 'WhatsApp, Instagram, LinkedIn, Email, CV', type: 'Kontak', key: 'kontak wa ig' }
];
const box = $('#searchBox'), q = $('#q'), results = $('#results');
function search() {
  const term = q.value.trim().toLowerCase();
  const found = index.filter(i => (i.title + ' ' + i.key + ' ' + i.type).toLowerCase().includes(term));
  results.replaceChildren(...found.map(i => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
    b.textContent = i.title; s.textContent = i.type; b.append(s);
    b.onclick = () => go(i);
    li.append(b); return li;
  }));
  if (!found.length) results.innerHTML = '<li>Tidak ditemukan. Coba "darah", "riset", atau "email".</li>';
}
function go(item) {
  box.close();
  if (item.el.classList.contains('work')) filter('all');
  setTimeout(() => {
    item.el.scrollIntoView({ block: item.el.tagName === 'SECTION' ? 'start' : 'center' });
    if (item.el.tagName !== 'SECTION') {
      item.el.classList.add('found');
      setTimeout(() => item.el.classList.remove('found'), 2200);
    }
  }, 60);
}
function openSearch() { if (box.open) return; q.value = ''; search(); box.showModal(); q.focus(); }
$('#openSearch').onclick = openSearch;
q.addEventListener('input', search);
q.addEventListener('keydown', e => { if (e.key === 'Enter') results.querySelector('button')?.click(); });
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
});

// Form -> WhatsApp
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = `Halo Zahra, saya ${d.get('nama')}.\n${d.get('pesan')}`;
  window.open(`${URLS.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
