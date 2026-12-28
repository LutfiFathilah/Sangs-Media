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
  let p;
  if(v.id){ p = el('iframe'); p.src = 'https://drive.google.com/file/d/' + v.id + '/preview'; p.allow = 'autoplay; fullscreen'; p.allowFullscreen = true; p.title = v.judul; }
  else { p = el('video'); p.src = v.local; p.controls = true; p.autoplay = true; p.playsInline = true; }
  $('player').append(p);
  [[v.post,'Lihat postingan'],[v.drive,'Buka di Drive']].forEach(([u,t]) => { if(u){ const a = el('a','',t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; $('dLinks').append(a); } });
  $('dlg').showModal();
}
$('dClose').onclick = () => $('dlg').close();
$('dlg').onclick = e => { if(e.target === $('dlg')) $('dlg').close(); };
$('dlg').onclose = () => $('player').replaceChildren();

function tampil(v){ return v.status === 'terupload' || v.status === 'kosong'; }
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
  $('uploaded').replaceChildren(g);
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
  $('process').replaceChildren(ul);
}
function show(rows){
  videos = rows.filter(r => r.judul).map(toVideo);
  const months = [...new Set([thisMonth, ...videos.filter(v => tampil(v) && v.date).map(v => key(v.date))])].sort().reverse();
  $('month').replaceChildren(...months.map(k => new Option(monthName(k), k)), new Option('Semua bulan','semua'));
  $('month').value = thisMonth;
  $('loading').hidden = true; $('content').hidden = false; renderUploaded(); renderProcess();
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
