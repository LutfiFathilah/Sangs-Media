// Bagian "Projek aktif" di halaman depan: jumlah video dan cuplikan terbaru dari Google Sheet.
document.querySelectorAll('.pj[data-klien]').forEach(pj => {
  const logo = pj.querySelector('.pj-logo img');
  if(logo){ const hapus = () => logo.remove(); if(logo.complete && !logo.naturalWidth) hapus(); else logo.onerror = hapus; }
  const mulai = () => ambilVideo(pj.dataset.klien, rows => {
    const list = rows.filter(r => r.judul && ['terupload','kosong'].includes(parseStatus(r.status)))
      .map(r => ({ judul:r.judul, id:driveId(r.drive), date:parseDate(r.tanggal) })).sort((a,b) => (b.date||0) - (a.date||0));
    const bulanIni = list.filter(v => v.date && key(v.date) === key(new Date())).length;
    pj.querySelector('.pj-count').textContent = list.length + ' video' + (bulanIni ? ', ' + bulanIni + ' di antaranya bulan ini' : '');
    const film = pj.querySelector('.pj-film');
    film.replaceChildren(...list.filter(v => v.id).slice(0,5).map(v => {
      const a = document.createElement('a'), i = document.createElement('img'), t = document.createElement('span');
      a.href = pj.dataset.klien + '.html?v=' + v.id; i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer';
      i.onerror = () => i.remove(); i.src = 'https://drive.google.com/thumbnail?id=' + v.id + '&sz=w480';
      t.textContent = v.judul; a.append(i, t); return a;
    }));
  }, () => { pj.querySelector('.pj-film').hidden = true; });
  const io = new IntersectionObserver(e => { if(e.some(x => x.isIntersecting)){ io.disconnect(); mulai(); } }, { rootMargin:'600px 0px' });
  io.observe(pj);
});
