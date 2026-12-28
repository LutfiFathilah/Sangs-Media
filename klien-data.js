// Link Google Sheet tiap klien (gid = nomor tab). Ganti di sini kalau Sheet-nya pindah.
// Sheet harus dibagikan: "Siapa saja yang memiliki link" > "Pelihat".
const SHEET = {
  'nolan': 'https://docs.google.com/spreadsheets/d/1XsfNTlU1OHc5q7vB7Of8TJxRN8qiqh5EroPGCqyMF9Q/edit#gid=1730864509',
  'roti-maros': 'https://docs.google.com/spreadsheets/d/1XsfNTlU1OHc5q7vB7Of8TJxRN8qiqh5EroPGCqyMF9Q/edit#gid=1684417384'
};

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function key(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); }
function web(u){ return /^https?:\/\//i.test(u || '') ? u : ''; }

// Terima 29/12/2026, 2026-12-29, 29 Des 2026, dan sel tanggal asli dari Google Sheet.
function parseDate(t){
  t = String(t || '').trim(); let m, y, mo, d;
  if(m = t.match(/^Date\((\d+),(\d+),(\d+)/)) [y,mo,d] = [+m[1], +m[2], +m[3]];
  else if(m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)) [y,mo,d] = [+m[1], m[2]-1, +m[3]];
  else if(m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/)) [d,mo,y] = [+m[1], m[2]-1, +m[3]];
  else if(m = t.match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})$/i)){
    const a = m[2].toLowerCase().slice(0,3).replace('aug','agu').replace('may','mei').replace('oct','okt').replace('dec','des');
    [d,mo,y] = [+m[1], BULAN.findIndex(b => b.toLowerCase().startsWith(a)), +m[3]];
  } else return null;
  if(y < 100) y += 2000;
  const r = new Date(y, mo, d);
  return r.getMonth() === mo && r.getDate() === d ? r : null;
}
function parseStatus(t){
  t = String(t || '').trim().toLowerCase();
  if(!t) return 'kosong';
  if(/upload|tayang|post/.test(t) && !/belum/.test(t)) return 'terupload';
  if(/revisi/.test(t)) return 'revisi';
  if(/menunggu|review|belum/.test(t)) return 'menunggu';
  if(/acc|setuju/.test(t)) return 'acc';
  return 'menunggu';
}
function driveId(u){
  if(!/^https:\/\/(drive|docs)\.google\.com\//.test(u || '') || /\/folders\//.test(u)) return '';
  const m = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/); return m ? m[1] : '';
}

// Ambil isi Sheet satu klien. Dipakai halaman depan dan halaman klien.
function ambilVideo(klien, selesai, gagal){
  const link = SHEET[klien] || '', m = link.match(/\/spreadsheets\/d\/([\w-]{20,})/), g = link.match(/[#&?]gid=(\d+)/);
  if(!m) return gagal();
  const cb = 'terima_' + klien.replace(/\W/g,'_'), timer = setTimeout(gagal, 15000);
  window[cb] = res => {
    clearTimeout(timer); if(!res || res.status === 'error' || !res.table) return gagal();
    const names = res.table.cols.map(c => (c.label || '').trim().toLowerCase());
    const at = w => names.findIndex(n => n.includes(w));
    const ix = { judul:at('judul'), tanggal:at('tanggal'), status:at('status'), drive:at('drive'), upload:at('postingan'), catatan:at('catatan') };
    if(ix.judul < 0 || ix.status < 0) return gagal('kolom');
    const get = (r,i) => { const c = i >= 0 && r.c[i]; if(!c || c.v == null) return ''; return String(/^Date\(/.test(c.v) ? c.v : c.f || c.v).trim(); };
    selesai(res.table.rows.map(r => Object.fromEntries(Object.entries(ix).map(([k,i]) => [k, get(r,i)]))));
  };
  const s = document.createElement('script'); s.onerror = () => { clearTimeout(timer); gagal(); };
  s.src = 'https://docs.google.com/spreadsheets/d/' + m[1] + '/gviz/tq?headers=1' + (g ? '&gid=' + g[1] : '') + '&tqx=responseHandler:' + cb + '&_=' + Date.now();
  document.head.append(s);
}
