// Bagian "Projek aktif" di halaman depan: jumlah video dan cuplikan terbaru dari Google Sheet.
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
function hitung(el, akhir, teks){
  if(tenang){ el.textContent = teks(akhir); return; }
  const mulai = performance.now();
  (function maju(t){
    const p = Math.min(1, Math.max(0, (t - mulai) / 1100));
    el.textContent = teks(Math.round(akhir * (1 - Math.pow(1 - p, 3))));
    if(p < 1) requestAnimationFrame(maju);
  })(mulai);
}
document.querySelectorAll('.pj[data-klien]').forEach(pj => {
  const logo = pj.querySelector('.pj-logo img');
  if(logo){ const hapus = () => logo.remove(); if(logo.complete && !logo.naturalWidth) hapus(); else logo.onerror = hapus; }
  const mulai = () => ambilVideo(pj.dataset.klien, rows => {
    const list = rows.filter(r => r.judul && ['terupload','kosong'].includes(parseStatus(r.status)))
      .map(r => ({ judul:r.judul, id:driveId(r.drive), date:parseDate(r.tanggal) })).sort((a,b) => (b.date||0) - (a.date||0));
    const v0 = list.find(v => v.id), t = document.querySelector('[data-terbaru="' + pj.dataset.klien + '"]');
    if(v0 && t && !t.href.endsWith(v0.id)){
      t.href = pj.dataset.klien + '.html?v=' + v0.id;
      t.querySelector('img').src = 'https://drive.google.com/thumbnail?id=' + v0.id + '&sz=w1200';
      t.querySelector('strong').textContent = v0.judul;
      if(v0.date) t.querySelector('b').textContent = v0.date.getFullYear();
    }
    const bulanIni = list.filter(v => v.date && key(v.date) === key(new Date())).length;
    hitung(pj.querySelector('.pj-count'), list.length, n => n + ' video' + (bulanIni ? ', ' + bulanIni + ' di antaranya bulan ini' : ''));
    const baru = list.filter(v => v.id).slice(0,10), jalur = document.createElement('div');
    jalur.className = 'pj-jalur';
    // Deret video dipasang dua kali supaya gerakannya menyambung tanpa putus.
    [false, true].forEach(salinan => baru.forEach(v => {
      const a = document.createElement('a'), i = document.createElement('img'), t = document.createElement('span');
      a.href = pj.dataset.klien + '.html?v=' + v.id; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.draggable = false;
      if(salinan){ a.tabIndex = -1; a.setAttribute('aria-hidden','true'); a.className = 'pj-salinan'; }
      i.onerror = () => i.remove(); i.src = 'https://drive.google.com/thumbnail?id=' + v.id + '&sz=w480';
      t.textContent = v.judul; a.append(i, t); jalur.append(a);
    }));
    jalur.style.setProperty('--lama', baru.length * 4.5 + 's');
    pj.querySelector('.pj-film').replaceChildren(jalur);
  }, () => { pj.querySelector('.pj-film').hidden = true; });
  const io = new IntersectionObserver(e => { if(e.some(x => x.isIntersecting)){ io.disconnect(); mulai(); } }, { rootMargin:'600px 0px' });
  io.observe(pj);
  const rw = document.getElementById('recent-work'); if(rw) io.observe(rw);
  // Panel masuk saat digulir, dan animasinya berhenti saat tidak terlihat.
  pj.classList.add('pj-siap');
  new IntersectionObserver(e => e.forEach(x => {
    if(x.isIntersecting) pj.classList.add('pj-masuk');
    pj.classList.toggle('pj-jalan', x.isIntersecting);
  }), { threshold:.12 }).observe(pj);
});
