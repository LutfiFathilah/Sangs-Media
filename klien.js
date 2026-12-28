// Dipakai bersama oleh semua halaman klien (nolan.html, roti-maros.html).
const $ = id => document.getElementById(id);
const LABEL = { revisi:'Revisi', menunggu:'Menunggu ACC', acc:'ACC' };
const now = new Date(), thisMonth = key(now);
let videos = [], filter = 'semua';

function monthName(k){ const [y,m] = k.split('-'); return BULAN[m-1] + ' ' + y; }
function el(tag, cls, text){ const e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }

function toVideo(r){
  const id = driveId(r.drive), local = /^foto video\/.+\.mp4$/.test(r.drive || '');
  return { judul:r.judul, date:parseDate(r.tanggal), rawDate:r.tanggal, status:parseStatus(r.status), catatan:r.catatan || '',
    id, local: local ? r.drive : '', drive:web(r.drive), post:web(r.upload),
    img: id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w480' : local ? r.drive.replace('foto video/','poster/').replace('.mp4','.jpg') : '' };
}
function fmt(v){ return v.date ? v.date.getDate() + ' ' + BULAN[v.date.getMonth()] + ' ' + v.date.getFullYear() : v.rawDate ? 'Tanggal tidak terbaca: ' + v.rawDate : 'Tanggal belum diisi'; }

function thumb(v){
  const can = v.id || v.local, link = v.drive || v.post;
  const b = el(can ? 'button' : link ? 'a' : 'div', 'thumb' + (can || link ? ' play' : ''));
  if(can){ b.type = 'button'; b.onclick = () => openVideo(v); }
  else if(link){ b.href = link; b.target = '_blank'; b.rel = 'noopener'; }
  if(can || link) b.setAttribute('aria-label', 'Putar ' + v.judul);
  if(v.img){ const i = el('img'); i.loading = 'lazy'; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = v.img; b.append(i); }
  return b;
}
function openVideo(v){
  $('dTitle').textContent = v.judul; $('player').replaceChildren(); $('dLinks').replaceChildren();
  // Bentuk video (tegak/mendatar) diambil dari gambar kecilnya.
  $('player').style.removeProperty('--ar');
  if(v.img){ const g = new Image(); g.referrerPolicy = 'no-referrer'; g.onload = () => $('player').style.setProperty('--ar', g.naturalWidth / g.naturalHeight); g.src = v.img; }
  let p;
  if(v.id){ p = el('iframe'); p.src = 'https://drive.google.com/file/d/' + v.id + '/preview'; p.allow = 'autoplay; fullscreen'; p.allowFullscreen = true; p.title = v.judul; }
  else { p = el('video'); p.src = v.local; p.controls = true; p.autoplay = true; p.playsInline = true; }
  $('player').append(p);
  [[v.post,'Lihat postingan'],[v.drive,'Buka di Drive']].forEach(([u,t]) => { if(u){ const a = el('a','',t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; $('dLinks').append(a); } });
  $('dlg').showModal();
  pasPemutar();
}
const layarHP = matchMedia('(max-width:760px),(pointer:coarse) and (max-width:1023px)');
function pasPemutar(){
  const f = $('player').querySelector('iframe'); if(!f) return;
  if(!layarHP.matches){ f.style.cssText = ''; return; }
  const w = $('player').clientWidth, h = $('player').clientHeight, k = Math.min(1, w / 800);
  if(w && h) f.style.cssText = 'width:' + w / k + 'px;height:' + h / k + 'px;transform:scale(' + k + ')';
}
new ResizeObserver(pasPemutar).observe($('player'));
$('dClose').onclick = () => $('dlg').close();
$('dlg').onclick = e => { if(e.target === $('dlg')) $('dlg').close(); };
$('dlg').onclose = () => $('player').replaceChildren();

function tampil(v){ return v.status === 'terupload' || v.status === 'kosong'; }
// Animasi. Semua dilewati kalau perangkat memilih "kurangi gerakan".
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
let bulanLama = 0;
const lihat = new IntersectionObserver(es => {
  let n = 0;
  es.forEach(e => { if(e.isIntersecting){ e.target.style.transitionDelay = n++ * 80 + 'ms'; e.target.classList.add('tampak'); lihat.unobserve(e.target); } });
}, { rootMargin:'0px 0px -6% 0px' });
function muncul(items){ if(!tenang) items.forEach(i => { i.classList.add('muncul'); lihat.observe(i); }); }
function judulHuruf(){
  const h = document.querySelector('.hero h1'), teks = h.textContent; if(tenang) return;
  let n = 0; h.setAttribute('aria-label', teks);
  h.replaceChildren(...teks.split(' ').flatMap((w,i) => {
    const s = el('span','kata'); s.setAttribute('aria-hidden','true');
    [...w].forEach(c => { const x = el('span','huruf',c); x.style.animationDelay = 250 + n++ * 38 + 'ms'; s.append(x); });
    return i ? [' ', s] : [s];
  }));
}
function heroFilm(){
  const v = videos.filter(x => tampil(x) && x.id).sort((a,b) => (b.date||0) - (a.date||0)).slice(0,12);
  if(v.length < 3) return;
  $('heroFilm').replaceChildren(...[0,1,2].map(k => {
    const kolom = el('div','kolom'), isi = v.filter((_,i) => i % 3 === k);
    [...isi, ...isi].forEach(x => { const i = el('img'); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onerror = () => { i.style.visibility = 'hidden'; }; i.src = 'https://drive.google.com/thumbnail?id=' + x.id + '&sz=w320'; kolom.append(i); });
    return kolom;
  }));
  $('heroFilm').classList.add('siap');
}
new IntersectionObserver(e => $('hero').classList.toggle('jalan', e[0].isIntersecting)).observe($('hero'));
judulHuruf();

function renderUploaded(){
  const k = $('month').value, i = $('month').selectedIndex;
  $('prev').disabled = i >= $('month').options.length - 1; $('next').disabled = i <= 0;
  const list = videos.filter(v => tampil(v) && (k === 'semua' || (v.date && key(v.date) === k))).sort((a,b) => (b.date||0) - (a.date||0));
  // Selama masih ada status kosong, judulnya netral.
  $('upTitle').textContent = list.some(v => v.status === 'kosong') ? 'Video per bulan' : 'Sudah terupload';
  $('upCount').textContent = list.length + ' video';
  if(!list.length){ $('uploaded').replaceChildren(el('p','empty','Belum ada video yang terupload di ' + (k === 'semua' ? 'daftar ini' : monthName(k)) + '.')); return; }
  const g = el('div','grid');
  list.forEach(v => { const c = el('article','card'); c.append(thumb(v), el('h3','',v.judul), el('div','meta',fmt(v))); g.append(c); });
  g.classList.add(i > bulanLama ? 'dari-kiri' : i < bulanLama ? 'dari-kanan' : 'dari-bawah'); bulanLama = i;
  $('uploaded').replaceChildren(g); muncul([...g.children]);
}
function renderProcess(){
  const all = videos.filter(v => !tampil(v)), order = Object.keys(LABEL);
  $('tabs').replaceChildren(...['semua',...order].map(s => {
    const n = s === 'semua' ? all.length : all.filter(v => v.status === s).length;
    const b = el('button','',(LABEL[s] || 'Semua') + ' ' + n); b.type = 'button'; b.setAttribute('aria-pressed', s === filter);
    b.onclick = () => { filter = s; renderProcess(); $('tabs').querySelector('[aria-pressed=true]').focus(); }; return b;
  }));
  const list = all.filter(v => filter === 'semua' || v.status === filter).sort((a,b) => order.indexOf(a.status) - order.indexOf(b.status) || (b.date||0) - (a.date||0));
  if(!list.length){ $('process').replaceChildren(el('p','empty','Tidak ada video di status ini.')); return; }
  const ul = el('ul','list');
  list.forEach(v => { const li = el('li','row'), t = el('div'); t.append(el('h3','',v.judul), el('div','meta',fmt(v))); if(v.catatan) t.append(el('p','',v.catatan)); li.append(thumb(v), t, el('span','st ' + v.status, LABEL[v.status])); ul.append(li); });
  $('process').replaceChildren(ul); muncul([...ul.children]);
}
function show(rows){
  videos = rows.filter(r => r.judul).map(toVideo);
  const months = [...new Set([thisMonth, ...videos.filter(v => tampil(v) && v.date).map(v => key(v.date))])].sort().reverse();
  $('month').replaceChildren(...months.map(k => new Option(monthName(k), k)), new Option('Semua bulan','semua'));
  $('month').value = thisMonth;
  $('loading').hidden = true; $('content').hidden = false; bulanLama = $('month').selectedIndex; renderUploaded(); renderProcess(); heroFilm();
}
$('month').onchange = renderUploaded;
$('prev').onclick = () => { $('month').selectedIndex++; renderUploaded(); };
$('next').onclick = () => { $('month').selectedIndex--; renderUploaded(); };
function note(t){ $('note').textContent = t; $('note').hidden = false; }

function gagal(kolom){
  $('loading').hidden = true;
  note(kolom ? 'Kolom "Judul" dan "Status" tidak ditemukan di baris pertama Google Sheet.' : 'Daftar video tidak bisa dibuka. Pastikan Google Sheet dibagikan ke "Siapa saja yang memiliki link", lalu muat ulang halaman ini.');
}
ambilVideo(document.body.dataset.klien, rows => {
  $('note').hidden = true; show(rows);
  const v = videos.find(x => x.id && x.id === new URLSearchParams(location.search).get('v'));
  if(v) openVideo(v);
}, gagal);
