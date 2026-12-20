/* KOMPAS MR v2.2.0 — frontend SPA (GitHub Pages). Sumber: src/*.js, dirakit tools/build.js. */
'use strict';
/* ===== 01_core.js ===== */
/* =====================================================================
 * KOMPAS MR v2 — Frontend SPA statis (GitHub Pages) + REST API Apps Script.
 * Pola (gas-scale-turbo2): seluruh data cakupan dimuat sekali (apiBootstrap)
 * → navigasi antar menu 0 panggilan; login + bootstrap = 1 panggilan; F5 tanpa
 * menunggu (snapshot sesi); tulis + sinkron = 1 panggilan (_sesudah); sinkron
 * latar hanya bila versi data berubah; baca pada tik yang sama digabung (batch).
 * ===================================================================== */
'use strict';
const CFG = window.CONFIG || {};
const INFO = window.APP_INFO || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = v => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const attr = esc;
const nl2br = v => esc(v).replace(/\n/g, '<br>');
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const fmtDate = (s, withTime) => {
  if (!s) return '–';
  const d = new Date(String(s).length === 10 ? s + 'T00:00:00' : s);
  if (isNaN(d)) return esc(s);
  const o = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jayapura' };
  if (withTime) Object.assign(o, { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleString('id-ID', o);
};
const fmtPeriode = p => p ? BULAN[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4) : '–';
const fmtNum = (n, d = 0) => (n === '' || n === null || n === undefined || isNaN(Number(n))) ? '–' : Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
const ago = s => {
  if (!s) return '';
  const m = Math.round((Date.now() - new Date(s)) / 60000);
  if (m < 1) return 'baru saja'; if (m < 60) return m + ' menit lalu';
  const h = Math.round(m / 60); if (h < 24) return h + ' jam lalu';
  const d = Math.round(h / 24); return d < 31 ? d + ' hari lalu' : fmtDate(s);
};
const todayWIT = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jayapura' }).format(new Date());
const debounce = (fn, ms = 300) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const uid = () => 'tmp-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
const by = (k, dir = 1) => (a, b) => { const x = typeof k === 'function' ? k(a) : a[k], y = typeof k === 'function' ? k(b) : b[k]; return (x > y ? 1 : x < y ? -1 : 0) * dir; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('kompasmr:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kompasmr:' + k, JSON.stringify(v)); } catch (e) { } }
};

/* ---------- Ikon SVG (gaya garis seragam) ---------- */
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  chart: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M8 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  swap: '<path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6L6 18M6 6l12 12"/>',
  left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>', dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  ul: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  power: '<path d="M18.4 6.6a9 9 0 1 1-12.8 0M12 2v10"/>', eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', ok: '<circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', sort: '<path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>',
  emblem: '<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6z"/><path d="M8 12h8M12 8v8"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  sparkle: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  up: '<path d="M18 15l-6-6-6 6"/>', chevron: '<path d="M9 6l6 6-6 6"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.1M6.6 6.6A17.4 17.4 0 002 12s3.6 7 10 7a9.9 9.9 0 005.4-1.6"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.info}</svg>`;

/* ---------- Toast, progres, modal ---------- */
function toast(msg, type = 'info', title) {
  const el = document.createElement('div');
  el.className = 'toast ' + (type === 'success' ? 'ok' : type === 'error' ? 'bad' : type === 'warn' ? 'warn' : '');
  el.innerHTML = ic(type === 'success' ? 'ok' : type === 'error' ? 'alert' : 'info') + `<div>${title ? `<b>${esc(title)}</b>` : ''}${esc(msg)}</div>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, type === 'error' ? 7000 : 3600);
}
let _busy = 0;
let _miniT = 0;
const prog = on => {
  _busy += on ? 1 : -1; if (_busy < 0) _busy = 0; const p = $('#prog'), m = $('#bc-mini');
  if (_busy) { p.classList.add('on'); if (m && m.hidden && !_miniT) _miniT = setTimeout(() => { _miniT = 0; if (_busy) m.hidden = false; }, 350); }   // logo BC berputar hanya bila menunggu > 350 ms
  else { p.style.width = '100%'; setTimeout(() => { p.classList.remove('on'); p.style.width = ''; }, 250); clearTimeout(_miniT); _miniT = 0; if (m) m.hidden = true; }
};
/** Indikator muat ringan: logo Bea Cukai berputar (dipakai semua tempat yang menunggu data). */
const bcMuat = (teks = 'Memuat data…', kecil) => `<div class="bc-load${kecil ? ' kecil' : ''}" role="status"><img class="bc-spin" src="./img/logo-bc.png" alt="" width="44" height="44"><span>${esc(teks)}</span></div>`;
const Modal = {
  stack: [],
  open({ title, body, foot = '', size = '', drawer = false, onClose }) {
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap' + (drawer ? ' drawer-wrap' : '');
    wrap.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true" aria-label="${attr(title)}"><div class="modal-h"><h2>${esc(title)}</h2><button class="btn icon ghost" data-close aria-label="Tutup">${ic('x')}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div>`;
    const prevFocus = document.activeElement;
    const close = () => { wrap.remove(); Modal.stack = Modal.stack.filter(x => x !== m); onClose && onClose(); prevFocus && prevFocus.focus && prevFocus.focus(); };
    const m = { el: wrap, close, body: $('.modal-b', wrap) };
    wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
    $$('[data-close]', wrap).forEach(b => b.onclick = close);
    wrap.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = $$('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', wrap).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
    });
    $('#modals').appendChild(wrap); Modal.stack.push(m);
    setTimeout(() => { const f = $('input:not([type=hidden]):not([readonly]),select,textarea', $('.modal-b', wrap)) || $('[data-close]', wrap); f && f.focus(); }, 30);
    return m;
  },
  closeAll() { Modal.stack.slice().forEach(m => m.close()); }
};
function confirmBox({ title, message, ok = 'Lanjutkan', danger = false, input = null }) {
  return new Promise(resolve => {
    const body = `<p>${message}</p>` + (input ? `<div class="field"><label class="lbl" for="cf-in">${esc(input.label)}${input.required ? ' <span class="req">*</span>' : ''}</label><textarea id="cf-in" class="in" maxlength="3000" ${input.required ? 'required' : ''}></textarea><div class="err" id="cf-err" hidden></div></div>` : '');
    let done = false;
    const m = Modal.open({ title, body, foot: `<button class="btn" data-close>Batal</button><button class="btn ${danger ? 'danger' : 'pri'}" id="cf-ok">${esc(ok)}</button>`, onClose: () => { if (!done) resolve(null); } });
    $('#cf-ok', m.el).onclick = () => {
      const v = input ? $('#cf-in', m.el).value.trim() : true;
      if (input && input.required && !v) { const e = $('#cf-err', m.el); e.textContent = input.label + ' wajib diisi.'; e.hidden = false; $('#cf-in', m.el).setAttribute('aria-invalid', 'true'); return; }
      done = true; m.close(); resolve(v);
    };
  });
}

/* ---------- Klien REST API (fetch POST text/plain → tanpa preflight CORS) ---------- */
const S = { token: null, ready: false, ui: store.get('ui', {}), activity: Date.now(), lastSync: null, pending: 0, dv: '' };
const PUBLIK = { apiKira: 1, apiCaptcha: 1, apiLogin: 1, apiForgot: 1, apiResetPassword: 1 };
/** Aksi baca: boleh diulang otomatis saat jaringan gagal & digabung dalam satu batch. */
const BACA = new Set(['apiKira', 'apiEmailInfo', 'apiCaptcha', 'apiBootstrap', 'apiSync', 'apiImpact', 'apiCheckLevels', 'apiAudit', 'apiEmailQueue', 'apiSystemInfo', 'apiDownload',
  'apiDataInfo', 'apiDataPindai', 'apiDataLog', 'apiDataEkspor', 'apiNotifInfo', 'apiNotifAntrean', 'apiBlastList', 'apiCrmList', 'apiCrmInteraksi',
  'apiDokTemplateList', 'apiDokList', 'apiDokUnduh', 'ai.list', 'ai.katalog', 'apiCsInfo', 'apiCsPengetahuan', 'apiCsLog']);
const BATCHABLE = new Set(['apiEmailInfo', 'apiImpact', 'apiCheckLevels', 'apiSystemInfo', 'apiEmailQueue', 'apiDataInfo', 'apiDataLog', 'apiNotifInfo', 'apiNotifAntrean',
  'apiBlastList', 'apiCrmList', 'apiDokTemplateList', 'apiDokList', 'ai.list', 'ai.katalog', 'apiCsInfo', 'apiCsPengetahuan', 'apiCsLog']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
/** Batas waktu per aksi (aksi berat di server butuh lebih lama dari 60 detik). */
const BATAS_MS = { apiDataImpor: 340000, apiDataPindai: 300000, apiDataEkspor: 120000, apiDokTerbit: 200000, apiDokTemplateSimpan: 120000, apiDokTemplatePindai: 120000,
  apiExportPptx: 200000, apiRenderPdf: 120000, apiCsTanya: 90000, apiAiJelaskan: 90000, apiAiPemantauan: 90000, 'ai.model': 90000, 'ai.uji': 90000, apiNotifProses: 90000, apiKiraSimpan: 60000, apiEmailKuras: 60000, apiEmailUji: 60000, apiCrmCekWa: 90000, apiBackupNow: 120000 };
const Net = {
  lastMs: 0, putus: false,
  async kirim(body, { bg = false, coba = 0, batasMs = 60000 } = {}) {
    if (!CFG.GAS_API_URL || /XXXX|GANTI/.test(CFG.GAS_API_URL)) throw Object.assign(new Error('Konfigurasi belum lengkap: isi GAS_API_URL di js/config.js.'), { kode: 'CONFIG' });
    const ctrl = window.AbortController ? new AbortController() : null, t = setTimeout(() => ctrl && ctrl.abort(), batasMs);
    const baca = body.action === 'batch' || BACA.has(body.action);
    try {
      const r = await fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined });
      clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const txt = await r.text(); let res;
      try { res = JSON.parse(txt); } catch (e) { throw Object.assign(new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'), { fatal: true }); }
      Net.putus = false;
      if (!res.success && res.kodeError === 'SERVER_BUSY' && coba < 2) { await sleep(700 * (coba + 1)); return Net.kirim(body, { bg, coba: coba + 1, batasMs }); }
      return res;
    } catch (err) {
      clearTimeout(t);
      if (err.fatal || err.kode === 'CONFIG') throw err;
      if (baca && coba < 2) { await sleep(600 * (coba + 1)); return Net.kirim(body, { bg, coba: coba + 1, batasMs }); }
      Net.putus = true;                                         // TULIS tidak pernah diulang otomatis
      throw new Error(err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Koneksi terputus. Periksa jaringan lalu coba lagi.');
    }
  },
  hangatkan(lingkup) {
    try { const k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000 || !CFG.GAS_API_URL) return;
      sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(() => { }); } catch (e) { }
  }
};
function terimaRespons(res, fn) {
  if (res.serverTime) S.serverTime = res.serverTime;
  if (res.ms != null) Net.lastMs = res.ms;
  if (res.tokenBaru && S.token) { S.token = res.tokenBaru; Sesi.simpanToken(); }
  if (res.nq > 0) kurasNotif();
  if (res.nqe > 0) kurasEmail();
  if (!res.success) {
    if (res.kodeError === 'SESI' && S.token && fn !== 'apiLogin') sessionEnded(res.message);
    throw Object.assign(new Error(res.message || 'Terjadi kesalahan.'), { kode: res.kodeError, percobaan: res.percobaan });
  }
  return res.data;
}
/* Penggabung baca: semua baca pada tik yang sama → 1 permintaan "batch" (maks. 10). */
let _antre = null;
function antreBaca(fn, args) {
  return new Promise((ok, gagal) => {
    if (!_antre) { _antre = []; setTimeout(kirimAntre, 0); }
    _antre.push({ fn, args, ok, gagal });
  });
}
async function kirimAntre() {
  const q = _antre; _antre = null;
  while (q && q.length) {
    const p = q.splice(0, 10);
    if (p.length === 1) { const j = p[0]; apiLangsung(j.fn, j.args).then(j.ok, j.gagal); continue; }
    prog(true); S.pending++;
    Net.kirim({ action: 'batch', token: S.token, calls: p.map(j => ({ action: j.fn, args: j.args })) })
      .then(res => { const arr = terimaRespons(res, 'batch'); p.forEach((j, i) => { try { j.ok(terimaRespons(arr[i] || {}, j.fn)); } catch (e) { j.gagal(e); } }); },
        e => p.forEach(j => j.gagal(e)))
      .finally(() => { prog(false); S.pending--; });
  }
}
async function apiLangsung(fn, args, o = {}) {
  const passive = !!o.bg;
  if (!passive) { prog(true); S.pending++; }
  const body = { action: fn, token: PUBLIK[fn] ? undefined : S.token, args };
  if (passive) body._bg = 1;
  if (o.sesudah) body._sesudah = o.sesudah;
  try {
    const res = await Net.kirim(body, { bg: passive, batasMs: o.batasMs || BATAS_MS[fn] || 60000 });
    const data = terimaRespons(res, fn);
    if (o.lengkap) return res;
    return data;
  } finally { if (!passive) { prog(false); S.pending--; } }
}
/** api(fn, ...args) — antarmuka v1 tetap sama. Tulis otomatis membawa sinkron (_sesudah) agar 1 panggilan. */
function api(fn, ...args) {
  if (BATCHABLE.has(fn)) return antreBaca(fn, args);
  if (fn === 'apiSync') return apiLangsung(fn, args, { bg: true });
  if (!BACA.has(fn) && !PUBLIK[fn] && S.ready && fn !== 'apiLogout') {
    return apiLangsung(fn, args, { lengkap: true, sesudah: [['apiSync', [S.lastSync, S.dv]]] }).then(res => {
      const s = res.sesudah && res.sesudah[0];
      if (s && s.success) { try { applySync(s.data, false); } catch (e) { console.warn(e); } }
      return res.data;
    });
  }
  return apiLangsung(fn, args);
}
/** Tulis + baca ulang dalam SATU panggilan: server menjalankan aksi tulis, lalu apiSync & daftar baca
 *  di eksekusi yang sama (_sesudah). Hasil baca langsung mengisi cache Q → layar terbarui tanpa panggilan ke-2. */
async function apiTulis(fn, args, baca = []) {
  const res = await apiLangsung(fn, args, { lengkap: true, sesudah: [['apiSync', [S.lastSync, S.dv]]].concat(baca) });
  const ss = res.sesudah || [];
  if (ss[0] && ss[0].success) { try { applySync(ss[0].data, false); } catch (e) { console.warn(e); } }
  baca.forEach((b, i) => { const r = ss[i + 1]; QCbuang(b[0]); if (r && r.success) QC[b[0] + '|' + JSON.stringify(b[1] || [])] = { d: r.data, t: Date.now() }; });
  return res.data;
}
/** Baca dengan cache SWR 30 detik per sesi (halaman administrasi yang memanggil server). */
const QC = {}, QI = {};
function QCbuangSemua() { Object.keys(QC).forEach(k => delete QC[k]); }
function Q(fn, ...args) {
  const k = fn + '|' + JSON.stringify(args), e = QC[k];
  if (e && Date.now() - e.t < 30000 && !e.basi) return Promise.resolve(e.d);
  const p = QI[k] || (QI[k] = api(fn, ...args).then(d => { delete QI[k]; QC[k] = { d, t: Date.now() }; return d; }, er => { delete QI[k]; throw er; }));   // dedupe: permintaan identik menumpang
  if (e) { p.catch(() => { }); return Promise.resolve(e.d); }
  return p;
}
const QCbuang = (awal) => Object.keys(QC).forEach(k => { if (!awal || k.startsWith(awal)) delete QC[k]; });
const kurasNotif = debounce(() => { apiLangsung('apiNotifKuras', [], { bg: true }).catch(() => { }); }, 800);
const kurasEmail = debounce(() => { apiLangsung('apiEmailKuras', [], { bg: true }).catch(() => { }); }, 1200);
/** Mengunci tombol selama proses (cegah klik ganda) dan menampilkan galat sebagai toast. */
async function act(btn, fn, okMsg) {
  if (btn && btn.dataset.busy) return;
  let html;
  if (btn) { btn.dataset.busy = '1'; btn.setAttribute('aria-disabled', 'true'); btn.disabled = true; html = btn.innerHTML; btn.innerHTML = '<span class="loader" style="width:16px;height:16px;border-width:2px;margin:0"></span>' + btn.textContent.trim(); }
  try { const r = await fn(); if (okMsg) toast(okMsg, 'success'); return r; }
  catch (e) { toast(e.message, 'error', e.kode === 'KONFLIK' ? 'Konflik data' : 'Gagal'); throw e; }
  finally { if (btn && btn.isConnected) { delete btn.dataset.busy; btn.disabled = false; btn.removeAttribute('aria-disabled'); btn.innerHTML = html; } }
}
const quiet = p => p.catch(() => null);

/* ---------- Form helper ---------- */
const F = {
  text: (name, label, v = '', o = {}) => F.wrap(name, label, `<input class="in" id="f-${name}" name="${name}" type="${o.type || 'text'}" value="${attr(v)}" ${o.req ? 'required' : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.ro ? 'readonly' : ''} ${o.ph ? `placeholder="${attr(o.ph)}"` : ''} ${o.attrs || ''}>`, o),
  area: (name, label, v = '', o = {}) => F.wrap(name, label, `<textarea class="in" id="f-${name}" name="${name}" ${o.req ? 'required' : ''} maxlength="${o.max || 5000}" ${o.ro ? 'readonly' : ''} rows="${o.rows || 3}">${esc(v)}</textarea>`, o),
  sel: (name, label, opts, v = '', o = {}) => F.wrap(name, label, `<select class="in" id="f-${name}" name="${name}" ${o.req ? 'required' : ''} ${o.ro ? 'disabled' : ''} ${o.attrs || ''}>${o.blank === false ? '' : `<option value="">${esc(o.blank || '— Pilih —')}</option>`}${opts.map(x => `<option value="${attr(x[0])}" ${String(x[0]) === String(v) ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>`, o),
  wrap: (name, label, ctl, o) => `<div class="field ${o.cls || ''}" ${o.hide ? 'hidden' : ''} data-f="${name}"><label class="lbl" for="f-${name}">${esc(label)}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>${ctl}${o.hint ? `<div class="hint">${o.hint}</div>` : ''}<div class="err" hidden></div></div>`,
  read(root) { const o = {}; $$('[name]', root).forEach(el => { if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else if (!(el.name in o)) o[el.name] = ''; } else if (el.type === 'checkbox') o[el.name] = el.checked ? 'YA' : 'TIDAK'; else o[el.name] = el.value; }); return o; },
  check(root) {
    let first = null;
    $$('.field', root).forEach(f => { const e = $('.err', f); if (e) { e.hidden = true; } $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid')); });
    $$('[required]', root).forEach(el => {
      if (el.closest('[hidden]') || el.disabled) return;
      const empty = el.type === 'radio' ? !$$(`[name="${el.name}"]`, root).some(x => x.checked) : !String(el.value).trim();
      if (empty) { const f = el.closest('.field'); if (f) { const e = $('.err', f); e.textContent = ($('label', f) ? $('label', f).textContent.replace('*', '').trim() : 'Isian') + ' wajib diisi.'; e.hidden = false; } el.setAttribute('aria-invalid', 'true'); first = first || el; }
    });
    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
    return true;
  },
  fail(root, name, msg) { const f = $(`[data-f="${name}"]`, root); if (!f) return toast(msg, 'error'); const e = $('.err', f); e.textContent = msg; e.hidden = false; const c = $('[name]', f); c && (c.setAttribute('aria-invalid', 'true'), c.focus()); }
};

/* ===== 02_state.js ===== */
/* =====================================================================
 * STATE, INDEKS & TURUNAN (semua perhitungan lokal → navigasi instan)
 * ===================================================================== */
const TABLES = ['piagam', 'sasaran', 'iku', 'risiko', 'mitigasi', 'realisasi', 'iru', 'data_iru', 'pemantauan', 'led', 'berkas', 'pengajuan', 'riwayat', 'delegasi_ppb'];
const ROLE = INFO.roles || {};
const STAGE_LABEL = { PPB: 'PPB', ADMIN: 'Administrator', KOORD: 'Koordinator', FINAL: 'Persetujuan Akhir' };
const STATUS_INFO = {
  DRAF: ['Draf', 'p-grey'], MENUNGGU_PPB: ['Menunggu PPB', 'p-gold'], MENUNGGU_ADMIN: ['Menunggu Administrator', 'p-gold'], MENUNGGU_KOORDINATOR: ['Menunggu Koordinator', 'p-gold'],
  MENUNGGU_PERSETUJUAN: ['Menunggu Persetujuan', 'p-gold'], DISETUJUI: ['Disetujui', 'p-ok'], DIKEMBALIKAN: ['Dikembalikan', 'p-warn'], DITOLAK: ['Ditolak', 'p-bad'],
  BERLAKU: ['Berlaku', 'p-ok'], DIGANTIKAN: ['Digantikan', 'p-grey'], AMAN: ['Aman', 'p-ok'], WASPADA: ['Waspada', 'p-warn'], AWAS: ['Awas', 'p-bad'],
  BELUM_MULAI: ['Belum Mulai', 'p-grey'], DALAM_PROSES: ['Dalam Proses', 'p-blue'], SELESAI: ['Selesai', 'p-ok'], TERTUNDA: ['Tertunda', 'p-warn'], DIBATALKAN: ['Dibatalkan', 'p-bad'],
  '…': ['Memproses…', 'p-blue'], AKTIF: ['Aktif', 'p-ok'], NONAKTIF: ['Nonaktif', 'p-grey'], YA: ['Aktif', 'p-ok'], TIDAK: ['Nonaktif', 'p-grey']
};
const pill = (s, label) => { const i = STATUS_INFO[s] || [s || '–', 'p-grey']; return `<span class="pill ${i[1]}">${esc(label || i[0])}</span>`; };
const D = {}; // indeks: D.risiko[id] dst.

/* ---------- Identitas asisten virtual (KIRA) ---------- */
const KIRA = Object.assign({ nama: 'KIRA', kepanjangan: 'Kompas Intelligent Risk Assistant', logo: '', avatar: '', versi: '', t: 0 }, store.get('kira', {}));
const kiraLogo = () => KIRA.logo || './img/kira.webp', kiraAvatar = () => KIRA.avatar || './img/kira-avatar.webp';
function kiraTerapkan() {
  $$('img[data-kira-logo]').forEach(i => { i.src = kiraLogo(); i.alt = KIRA.nama + ' — ' + KIRA.kepanjangan; });
  $$('img[data-kira-avatar]').forEach(i => { i.src = kiraAvatar(); i.alt = KIRA.nama; });
  $$('[data-kira-nama]').forEach(e => { e.textContent = KIRA.nama; });
  $$('[data-kira-kep]').forEach(e => { e.textContent = KIRA.kepanjangan; });
}
/** Ambil gambar asisten bila versinya berubah (bootstrap membawa versi; halaman masuk menyegarkan tiap 6 jam). */
async function kiraSegarkan(versi, paksa) {
  if (!paksa && versi !== undefined && versi === KIRA.versi && KIRA.t) return;
  try { const k = await apiLangsung('apiKira', [], { bg: true }); Object.assign(KIRA, k, { t: Date.now() }); store.set('kira', KIRA); kiraTerapkan(); } catch (e) { }
}
function applyBoot(b) {
  S.me = b.me; S.role = b.role; S.tingkat = b.tingkat; S.perms = b.perms; S.deleg = b.deleg || []; S.anak = b.anak || [];
  S.settings = b.settings; S.aturanIru = b.aturanIru; S.refs = b.refs; S.org = b.org; S.data = b.data; S.permMatrix = b.permMatrix;
  S.pref = Object.assign({ widgets: null, theme: null }, b.pref || {});
  S.fitur = b.fitur || {}; S.kontak = b.kontak || {}; S.dv = b.dv || '';
  S.berkasKurang = b.berkasKurang || [];
  S.peran = b.peran || [{ role: b.role, unit: (b.me || {}).id_unit_kerja || '', utama: true }]; S.peranUtama = b.peranUtama || b.role;
  if (b.settings) { KIRA.nama = b.settings.cs_nama || KIRA.nama; KIRA.kepanjangan = b.settings.cs_kepanjangan || KIRA.kepanjangan; setTimeout(() => kiraSegarkan(b.settings.cs_logo_versi || ''), 1500); }
  if (b.izin) INFO.izin = b.izin; if (b.roles) Object.assign(ROLE, b.roles);
  S.lastSync = b.serverTime || S.serverTime;
  reindex();
}
function reindex() {
  TABLES.forEach(t => { D[t] = {}; (S.data[t] || []).forEach(r => { D[t][r.id] = r; }); });
  D.upr = {}; S.org.upr.forEach(r => D.upr[r.id] = r);
  D.unit = {}; S.org.unit_kerja.forEach(r => D.unit[r.id] = r);
  D.user = {}; S.org.pengguna.forEach(r => D.user[r.id] = r);
  D.pemilik = {}; S.org.pemilik.forEach(r => D.pemilik[r.id] = r);
  D.ref = {}; Object.keys(S.refs).forEach(k => S.refs[k].forEach(r => D.ref[r.id] = r));
  // relasi anak
  D.mitBy = group(S.data.mitigasi, 'id_risiko'); D.iruBy = group(S.data.iru, 'id_risiko'); D.pmBy = group(S.data.pemantauan, 'id_risiko');
  D.realBy = group(S.data.realisasi, 'id_mitigasi'); D.diBy = group(S.data.data_iru, 'id_iru'); D.pjBy = group(S.data.pengajuan, 'id_objek');
  D.rwBy = group(S.data.riwayat, 'id_pengajuan'); D.ledBy = group(S.data.led, 'id_risiko'); D.berkasBy = group(S.data.berkas, 'id_ref');
}
const group = (arr, k) => { const o = {}; (arr || []).forEach(r => { (o[r[k]] = o[r[k]] || []).push(r); }); return o; };
/** Menggabungkan baris (hasil simpan / sinkron) ke state lokal tanpa memuat ulang. */
function merge(table, rows) {
  if (!rows) return;
  rows = Array.isArray(rows) ? rows : [rows];
  const arr = S.data[table] || (S.org[table] = S.org[table] || []);   // tabel organisasi (pengguna, upr, unit_kerja, peran_pengguna) ada di S.org
  rows.forEach(r => {
    if (!r || !r.id) return;
    const i = arr.findIndex(x => x.id === r.id || (r._tmp && x.id === r._tmp));
    if (i >= 0) arr[i] = r; else arr.push(r);
  });
}
const has = p => !!(S.perms && S.perms[p]);
const isSA = () => S.role === 'SUPER_ADMIN';
const isUnitRole = () => S.role === 'PPB' || S.role === 'OPERATOR';
const myUpr = () => D.upr[S.me.id_upr];
const canEditScope = (upr, unit) => isSA() || (upr === S.me.id_upr && (!isUnitRole() || unit === S.me.id_unit_kerja || S.deleg.includes(unit)));
const canManageUpr = upr => isSA() || (upr === S.me.id_upr && !isUnitRole());
const unitName = id => D.unit[id] ? D.unit[id].kode : '–';
const unitFull = id => D.unit[id] ? D.unit[id].nama : '–';
const uprName = id => D.upr[id] ? D.upr[id].nama : '–';
const userName = id => id === 'SISTEM' ? 'Sistem' : (D.user[id] ? D.user[id].nama : '–');
const refName = id => D.ref[id] ? (D.ref[id].nama || D.ref[id].kode) : '–';

/* ---------- Perhitungan domain ---------- */
const levelOf = s => levelRisiko(S.refs.level, s);
const lvlIdx = s => { const l = levelOf(s); return l ? Number(l.urutan) : 0; };
const lvlBadge = s => (s === '' || s === null || s === undefined) ? '<span class="muted">–</span>' : `<span class="lvl l${lvlIdx(s)}" title="${attr(levelOf(s) ? levelOf(s).nama : '')}">${esc(s)}</span>`;
const lvlText = s => levelOf(s) ? levelOf(s).nama : '–';
const skor = (lk, ld) => skorMatriks(S.refs.matriks, lk, ld);
const aturanFor = per => { let p = S.aturanIru[0] ? S.aturanIru[0].aturan : { amanInklusif: true, batasInklusif: true }; S.aturanIru.forEach(r => { if (r.berlaku_mulai <= per) p = r.aturan; }); return p; };
/** Versi resmi (disetujui). Jika sedang direvisi, pakai snapshot. */
function official(r) {
  if (!r) return null;
  if (r.status_persetujuan === 'DISETUJUI') return r;
  if (r.data_disetujui) { try { return Object.assign({}, JSON.parse(r.data_disetujui), { _revisi: true }); } catch (e) { return null; } }
  return null;
}
const view = (r, withProcess) => withProcess ? r : official(r);
const aktif = r => r && r.status_aktif !== 'TIDAK';
/** Pemantauan terakhir s.d. periode (resmi bila withProcess=false). */
function lastPm(rid, upTo, withProcess) {
  const list = (D.pmBy[rid] || []).map(p => view(p, withProcess)).filter(p => p && (!upTo || p.periode <= upTo));
  return list.sort(by('periode', -1))[0] || null;
}
function curScore(r, upTo, wp) { const p = lastPm(r.id, upTo, wp); return p && p.skor !== '' ? { lk: p.lk, ld: p.ld, skor: p.skor, periode: p.periode } : { lk: r.lk, ld: r.ld, skor: r.skor, periode: null }; }
function lastIru(iru, upTo) { const l = (D.diBy[iru.id] || []).filter(d => !upTo || d.periode <= upTo).sort(by('periode', -1)); return l[0] || null; }
function riskIruStatus(r, upTo) {
  const st = (D.iruBy[r.id] || []).filter(aktif).map(i => lastIru(i, upTo)).filter(Boolean).map(d => d.status);
  if (!st.length) return (D.iruBy[r.id] || []).some(aktif) ? 'NA' : '';
  return st.includes('AWAS') ? 'AWAS' : st.includes('WASPADA') ? 'WASPADA' : st.includes('AMAN') ? 'AMAN' : 'NA';
}
const needsMit = r => r.jenis === 'KINERJA' && Number(r.skor) >= 12;
const iruIncomplete = r => needsMit(r) && !(D.iruBy[r.id] || []).some(aktif);
/** Syarat IRU & Manual IRU sebelum pemantauan (aturan sama dengan server, lihat Shared.gs). */
const iruCek = r => cekIruPemantauan(official(r) || r, D.iruBy[r.id] || [], (S.settings || {}).iru_wajib_pemantauan || 'WAJIB');
const iruBolehTambah = r => r.jenis === 'KINERJA' && (Number(r.skor) >= 12 || r.iru_opsional === 'YA' || (S.settings || {}).iru_wajib_pemantauan === 'SEMUA');
function prioSort(list) {
  const urut = id => D.ref[id] ? Number(D.ref[id].urutan) || 99 : 99;
  return list.slice().sort((a, b) =>
    (Number(b.skor) || 0) - (Number(a.skor) || 0) || urut(a.id_area) - urut(b.id_area) || urut(a.id_kategori) - urut(b.id_kategori) ||
    ((a.prioritas_manual === '' ? 999 : Number(a.prioritas_manual)) - (b.prioritas_manual === '' ? 999 : Number(b.prioritas_manual))) || String(a.nomor).localeCompare(String(b.nomor), 'id', { numeric: true }));
}
const nomorCmp = (a, b) => String(a.nomor).localeCompare(String(b.nomor), 'id', { numeric: true });

/* ---------- Konteks: tahun & piagam aktif ---------- */
function piagamList(upr) { return S.data.piagam.filter(p => aktif(p) && (!upr || p.id_upr === upr)).sort(by(p => p.tahun + '-' + String(p.adendum_ke).padStart(3, '0'), -1)); }
function defaultPiagam() {
  const y = String(new Date().getFullYear());
  const mine = piagamList(S.me.id_upr || null);
  const pick = l => l.find(p => p.status === 'BERLAKU' && String(p.tahun) === y) || l.find(p => String(p.tahun) === y && p.status === 'DRAF') || l.find(p => p.status === 'BERLAKU') || l[0];
  return pick(mine) || pick(piagamList()) || null;
}
function ctxPiagam() {
  if (S.ui.piagam && D.piagam[S.ui.piagam] && aktif(D.piagam[S.ui.piagam])) return D.piagam[S.ui.piagam];
  const p = defaultPiagam(); S.ui.piagam = p ? p.id : ''; return p;
}
/** Risiko aktif dalam piagam konteks (versi kerja, bukan snapshot). */
function ctxRisks() { const p = ctxPiagam(); return p ? S.data.risiko.filter(r => r.id_piagam === p.id && aktif(r)) : []; }
function periodNow() { const t = todayWIT(); const d = new Date(t + 'T00:00:00Z'); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); }
function periodsOf(year) { return Array.from({ length: 12 }, (_, i) => year + '-' + String(i + 1).padStart(2, '0')); }

/* ---------- Pengajuan: tahap yang dapat ditindak pengguna ---------- */
const STAGE_STATUS = { PPB: 'MENUNGGU_PPB', ADMIN: 'MENUNGGU_ADMIN', KOORD: 'MENUNGGU_KOORDINATOR', FINAL: 'MENUNGGU_PERSETUJUAN' };
function pjStage(pj) { try { const r = JSON.parse(pj.rute || '[]'); const s = r[Number(pj.tahap)]; return s && pj.status === STAGE_STATUS[s] ? s : null; } catch (e) { return null; } }
function canAct(pj) {
  const st = pjStage(pj); if (!st || pj.pengaju === S.me.id || pj.id_upr !== S.me.id_upr) return null;
  if (st === 'PPB') return (S.role === 'PPB' && S.me.id_unit_kerja === pj.id_unit_kerja) ? 'ASLI' : (S.deleg.includes(pj.id_unit_kerja) ? 'PLH' : null);
  if (st === 'ADMIN') return S.role === 'ADMINISTRATOR' ? 'ASLI' : null;
  if (st === 'KOORD') return S.role === 'KOORDINATOR' ? 'ASLI' : null;
  if (st === 'FINAL') return S.role === (S.tingkat === 2 ? 'MANAJER' : 'SUB_MANAJER') ? 'ASLI' : null;
  return null;
}
const myQueue = () => S.data.pengajuan.filter(pj => canAct(pj));
const activePj = id => (D.pjBy[id] || []).slice().sort(by('dibuat_pada', -1))[0];

/* ---------- Sinkronisasi latar (adaptif, hanya saat tab terlihat) ---------- */
/** Menerapkan hasil apiSync (dari polling atau dari _sesudah sebuah penulisan). */
function applySync(r, render = true) {
  if (r.dv) S.dv = r.dv;
  if (r.sama) return 0;
  let changed = 0;
  if (r.penuh && r.data) { TABLES.forEach(t => { S.data[t] = r.data[t] || []; }); changed = 1; }
  else TABLES.forEach(t => { const rows = (r.data && r.data[t]) || []; if (rows.length) { merge(t, rows); changed += rows.length; } });
  if (r.org) S.org = r.org; if (r.refs) S.refs = r.refs; if (r.settings) S.settings = r.settings; if (r.aturanIru) S.aturanIru = r.aturanIru;
  if (r.fitur) S.fitur = r.fitur;
  S.lastSync = S.serverTime;
  reindex(); Sesi.simpanSnapshot();
  if (render) {
    renderNavBadges(); renderActivity();
    if (changed && !Modal.stack.length && !$('#view [data-dirty="1"]')) { const pos = window.scrollY; rerender(); window.scrollTo(0, pos); }
  }
  return changed;
}
async function syncNow() {
  if (!S.token || !S.ready || document.hidden || S.pending) return;
  try { applySync(await api('apiSync', S.lastSync, S.dv)); } catch (e) { /* sinkron pasif: abaikan */ }
}

/* ===== 03_shell.js ===== */
/* =====================================================================
 * BOOT, AUTENTIKASI, KERANGKA & ROUTER (tanpa reload, tanpa URL)
 * ===================================================================== */
const LOGO_FALLBACK = { kemenkeu: ic('emblem', 'lg'), bc: ic('shield', 'lg') };
const logoHtml = k => INFO.logo && INFO.logo[k] ? `<img src="${attr(INFO.logo[k])}" alt="Logo ${k === 'bc' ? 'Bea Cukai' : 'Kementerian Keuangan'}">` : `<span title="Logo ${k === 'bc' ? 'Bea Cukai' : 'Kementerian Keuangan'}">${LOGO_FALLBACK[k]}</span>`;

function setTheme(t) {
  t = ['biru', 'terang', 'gelap'].includes(t) ? t : 'biru';
  document.documentElement.setAttribute('data-theme', t);
  store.set('theme', t);
  const s = $('#theme-sel'); if (s) s.value = t;
}
setTheme(store.get('theme', 'biru'));

/* ---------- Sesi di sessionStorage (per tab; hilang saat tab ditutup) ---------- */
const Sesi = {
  K: 'kompasmr:sesi',
  simpanToken() { try { const o = JSON.parse(sessionStorage.getItem(this.K) || '{}'); o.token = S.token; sessionStorage.setItem(this.K, JSON.stringify(o)); } catch (e) { } },
  simpanSnapshot: debounce(() => {
    if (!S.token || !S.ready) return;
    try {
      sessionStorage.setItem(Sesi.K, JSON.stringify({ token: S.token, t: Date.now(), route: [R.cur, R.params], boot: { me: S.me, role: S.role, tingkat: S.tingkat, perms: S.perms, deleg: S.deleg, anak: S.anak,
        settings: S.settings, aturanIru: S.aturanIru, refs: S.refs, org: S.org, data: S.data, permMatrix: S.permMatrix, pref: S.pref, fitur: S.fitur, kontak: S.kontak, dv: S.dv,
        izin: INFO.izin, serverTime: S.lastSync } }));
    } catch (e) { /* kuota penuh: F5 akan memuat ulang dari server */ }
  }, 1200),
  muat() { try { return JSON.parse(sessionStorage.getItem(this.K) || 'null'); } catch (e) { return null; } },
  hapus() { try { sessionStorage.removeItem(this.K); } catch (e) { } QCbuang(); }
};

document.addEventListener('DOMContentLoaded', () => {
  $('#splash').hidden = true;
  ['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { S.activity = Date.now(); }, { passive: true }));
  setInterval(() => { if (S.token && Date.now() - S.activity > (Number(S.settings && S.settings.idle_jam) || 3) * 3600000) sessionEnded('Sesi berakhir karena tidak aktif selama ' + ((S.settings && S.settings.idle_jam) || 3) + ' jam.'); }, 60000);
  jadwalSinkron();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__pasang = e; });
  const lama = Sesi.muat();
  if (lama && lama.token && lama.boot && lama.boot.me) {            // F5: tampil seketika dari snapshot, segarkan di latar
    S.token = lama.token; S.serverTime = lama.boot.serverTime;
    applyBoot(lama.boot); mulaiShell(lama.route);
    syncNow();
  } else showLogin();
});
/* Polling adaptif: 60 dtk saat aktif, 180 dtk saat diam > 2 menit, hanya bila tab terlihat. */
function jadwalSinkron() { const jeda = Date.now() - S.activity > 120000 ? 180000 : 60000; setTimeout(() => { syncNow(); jadwalSinkron(); }, jeda); }

/* ---------- Layar masuk ---------- */
function authFrame(inner) {
  $('#app').hidden = true; const a = $('#auth'); a.hidden = false;
  a.innerHTML = `<div class="auth"><section class="auth-hero"><div><div class="logos"><span class="logo-box">${logoHtml('kemenkeu')}</span><span class="logo-box">${logoHtml('bc')}</span></div>
    <h1>KOMPAS MR</h1><p class="sub">Kolaborasi Monitoring Pengendalian dan Aksi Strategis Manajemen Risiko — ${esc(INFO.nama ? 'Kanwil DJBC Maluku dan satuan kerja di bawahnya' : '')}</p></div>
    <figure class="kira-hero"><img data-kira-logo src="${attr(kiraLogo())}" alt="${attr(KIRA.nama + ' — ' + KIRA.kepanjangan)}" width="560" height="560" decoding="async">
      <figcaption><b data-kira-nama>${esc(KIRA.nama)}</b><span data-kira-kep>${esc(KIRA.kepanjangan)}</span><small>Asisten virtual KOMPAS MR — siap membantu setelah Anda masuk.</small></figcaption></figure>
    <p class="slogan">${esc(INFO.slogan || '')}</p></section><main class="auth-main"><div class="auth-card">${inner}</div></main></div>`;
  if (!KIRA.t || Date.now() - KIRA.t > 6 * 3600e3) kiraSegarkan(undefined, true);
}
async function loadCaptcha(box) {
  box.innerHTML = '<span class="small muted">Memuat…</span>';
  try { const c = await api('apiCaptcha'); box.innerHTML = c.svg; box.dataset.id = c.id; } catch (e) { box.innerHTML = '<span class="small">Gagal memuat captcha</span>'; }
}
const capBlock = () => `<div class="field" data-f="capCode"><label class="lbl" for="f-capCode">Kode captcha <span class="req">*</span></label><div class="cap-row"><div class="cap-img" id="cap"></div><button type="button" class="btn icon" id="cap-re" aria-label="Muat ulang captcha">${ic('refresh')}</button></div>
  <input class="in" id="f-capCode" name="capCode" required autocomplete="off" autocapitalize="characters" maxlength="5" style="margin-top:8px;letter-spacing:.2em;text-transform:uppercase" aria-describedby="cap-h"><div class="hint" id="cap-h">Ketik 5 karakter pada gambar (tidak membedakan huruf besar/kecil).</div><div class="err" hidden></div></div>`;
function showLogin(msg, type = 'a-bad') {
  S.token = null;
  Net.hangatkan('login');
  authFrame(`<h2>Masuk</h2><p class="muted small">Gunakan email dinas dan kata sandi yang diberikan Super Admin.</p>
    <div id="lg-msg">${msg ? `<div class="alert ${type}" role="alert">${ic(type === 'a-bad' ? 'alert' : 'info')}<div>${esc(msg)}</div></div>` : ''}</div>
    <form id="lg" novalidate>${F.text('email', 'Email dinas', store.get('lastEmail', ''), { req: true, type: 'email', attrs: 'autocomplete="username" inputmode="email"' })}
    <div class="field" data-f="password"><label class="lbl" for="f-password">Kata sandi <span class="req">*</span></label><div class="row" style="flex-wrap:nowrap"><input class="in" id="f-password" name="password" type="password" required autocomplete="current-password"><button type="button" class="btn icon" id="pw-eye" aria-label="Tampilkan kata sandi" aria-pressed="false">${ic('eye')}</button></div><div class="err" hidden></div></div>
    ${capBlock()}<button class="btn pri" style="width:100%;margin-top:4px" id="lg-btn">${ic('out')} Masuk</button>
    <div class="row" style="justify-content:space-between;margin-top:14px"><button type="button" class="btn ghost sm" id="lg-forgot">Lupa kata sandi?</button><span class="small muted">Akun dibuat oleh Super Admin</span></div></form>`);
  const cap = $('#cap'); loadCaptcha(cap); $('#cap-re').onclick = () => loadCaptcha(cap);
  $('#pw-eye').onclick = e => { const i = $('#f-password'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', String(on)); };
  $('#lg-forgot').onclick = () => showForgot();
  $('#lg').onsubmit = async e => {
    e.preventDefault(); const f = e.target; if (!F.check(f)) return;
    const v = F.read(f);
    try {
      const res = await act($('#lg-btn'), () => apiLangsung('apiLogin', [{ email: v.email, password: v.password, capId: cap.dataset.id, capCode: v.capCode }], { lengkap: true, sesudah: [['apiBootstrap', []]] }));
      store.set('lastEmail', v.email.trim().toLowerCase());
      S.token = res.data.token; Sesi.simpanToken();
      if (res.data.wajibGanti) return showChangePw(v.password);
      const b = res.sesudah && res.sesudah[0];
      await startApp(b && b.success ? b.data : null);
    } catch (err) { $('#f-password').value = ''; $('#f-capCode').value = ''; loadCaptcha(cap); $('#lg-msg').innerHTML = `<div class="alert a-bad" role="alert">${ic('alert')}<div>${esc(err.message)}</div></div>`; }
  };
  setTimeout(() => (store.get('lastEmail', '') ? $('#f-password') : $('#f-email')).focus(), 50);
}
function showForgot() {
  authFrame(`<button class="crumb" id="bk">${ic('left', 'sm')} Kembali ke halaman masuk</button><h2>Lupa kata sandi</h2>
    <p class="muted small">Kami akan mengirim kode 8 karakter ke email dinas Anda. Kode berlaku 30 menit.</p><div id="fg-msg"></div>
    <form id="fg" novalidate>${F.text('email', 'Email dinas', store.get('lastEmail', ''), { req: true, type: 'email' })}${capBlock()}<button class="btn pri" style="width:100%" id="fg-btn">${ic('send')} Kirim kode</button></form>
    <button class="btn ghost sm" style="margin-top:12px" id="fg-have">Saya sudah punya kode</button>`);
  const cap = $('#cap'); loadCaptcha(cap); $('#cap-re').onclick = () => loadCaptcha(cap);
  $('#bk').onclick = () => showLogin(); $('#fg-have').onclick = () => showReset($('#f-email').value);
  $('#fg').onsubmit = async e => {
    e.preventDefault(); if (!F.check(e.target)) return; const v = F.read(e.target);
    try { await act($('#fg-btn'), () => api('apiForgot', { email: v.email, capId: cap.dataset.id, capCode: v.capCode })); showReset(v.email, 'Jika email terdaftar dan aktif, kode telah dikirim. Periksa kotak masuk dan folder spam.'); }
    catch (err) { loadCaptcha(cap); $('#fg-msg').innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(err.message)}</div></div>`; }
  };
}
function pwFields() {
  return `${F.text('baru', 'Kata sandi baru', '', { req: true, type: 'password', hint: 'Minimal 10 karakter, mengandung huruf dan angka.', attrs: 'autocomplete="new-password" minlength="10"' })}
    ${F.text('ulang', 'Ulangi kata sandi baru', '', { req: true, type: 'password', attrs: 'autocomplete="new-password"' })}`;
}
function pwValid(f) {
  const v = F.read(f);
  if (v.baru.length < 10 || !/[A-Za-z]/.test(v.baru) || !/\d/.test(v.baru)) { F.fail(f, 'baru', 'Minimal 10 karakter dan mengandung huruf serta angka.'); return null; }
  if (v.baru !== v.ulang) { F.fail(f, 'ulang', 'Kata sandi tidak sama.'); return null; }
  return v;
}
function showReset(email, info) {
  authFrame(`<button class="crumb" id="bk">${ic('left', 'sm')} Kembali ke halaman masuk</button><h2>Atur ulang kata sandi</h2>${info ? `<div class="alert a-info">${ic('info')}<div>${esc(info)}</div></div>` : ''}<div id="rs-msg"></div>
    <form id="rs" novalidate>${F.text('email', 'Email dinas', email || '', { req: true, type: 'email' })}${F.text('code', 'Kode dari email', '', { req: true, attrs: 'autocomplete="one-time-code" maxlength="8" style="letter-spacing:.2em;text-transform:uppercase"' })}${pwFields()}
    <button class="btn pri" style="width:100%" id="rs-btn">Simpan kata sandi</button></form>`);
  $('#bk').onclick = () => showLogin();
  $('#rs').onsubmit = async e => {
    e.preventDefault(); const f = e.target; if (!F.check(f)) return; const v = pwValid(f); if (!v) return;
    try { await act($('#rs-btn'), () => api('apiResetPassword', { email: v.email, code: v.code, password: v.baru })); showLogin('Kata sandi berhasil diatur ulang. Silakan masuk.', 'a-ok'); }
    catch (err) { $('#rs-msg').innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(err.message)}</div></div>`; }
  };
}
function showChangePw(oldPw) {
  authFrame(`<h2>Ganti kata sandi awal</h2><div class="alert a-warn">${ic('lock')}<div>Demi keamanan, kata sandi sementara wajib diganti sebelum memakai aplikasi.</div></div><div id="cp-msg"></div>
    <form id="cp" novalidate>${pwFields()}<button class="btn pri" style="width:100%" id="cp-btn">Simpan & lanjutkan</button></form>`);
  $('#cp').onsubmit = async e => {
    e.preventDefault(); const f = e.target; if (!F.check(f)) return; const v = pwValid(f); if (!v) return;
    try { const res = await act($('#cp-btn'), () => apiLangsung('apiChangePassword', [{ lama: oldPw, baru: v.baru }], { lengkap: true, sesudah: [['apiBootstrap', []]] })); const b = res.sesudah && res.sesudah[0]; await startApp(b && b.success ? b.data : null); }
    catch (err) { $('#cp-msg').innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(err.message)}</div></div>`; }
  };
}
function sessionEnded(msg) {
  if (!S.token) return;
  S.token = null; S.ready = false; Modal.closeAll(); Sesi.hapus(); csTutup();
  showLogin(msg || 'Sesi berakhir. Silakan masuk kembali.', 'a-info');
}
async function logout() {
  const t = S.token; S.token = null; S.ready = false; Modal.closeAll(); Sesi.hapus(); csTutup();
  showLogin('Anda telah keluar.', 'a-info');
  if (t) Net.kirim({ action: 'apiLogout', token: t, args: [] }).catch(() => { });
}

/* ---------- Mulai aplikasi ---------- */
async function startApp(boot) {
  let b = boot;
  if (!b) {
    $('#auth').innerHTML = `<div style="min-height:100vh;display:grid;place-items:center"><div class="splash-box"><img class="bc-spin besar" src="./img/logo-bc.png" alt="" width="64" height="64">Menyiapkan data Anda…</div></div>`;
    b = await api('apiBootstrap');
  }
  applyBoot(b);
  mulaiShell();
}
function mulaiShell(route) {
  if (S.pref.theme) setTheme(S.pref.theme);
  S.ready = true; S.activity = Date.now();
  $('#auth').hidden = true; $('#auth').innerHTML = ''; $('#app').hidden = false;
  buildShell();
  R.hist = [];
  if (route && route[0] && VIEWS[route[0]]) go(route[0], route[1] || {}, true);
  else go(has('dashboard.lihat') ? 'dashboard' : 'risiko', {}, true);
  Sesi.simpanSnapshot();
  csPasang();
  prefetchSenggang();
}

/* ---------- Kerangka ---------- */
const MENU = [
  ['Utama', [['dashboard', 'Dashboard', 'grid', () => has('dashboard.lihat')], ['persetujuan', 'Persetujuan Saya', 'check', () => true]]],
  ['Manajemen Risiko', [['piagam', 'Piagam Risiko', 'file', () => true], ['risiko', 'Daftar Risiko', 'list', () => has('risiko.lihat')],
    ['mitigasi', 'Mitigasi', 'shield', () => has('mitigasi.lihat')], ['iru', 'IRU & Manual IRU', 'gauge', () => has('iru.lihat') || has('manual.lihat')],
    ['pemantauan', 'Pemantauan', 'refresh', () => has('risiko.lihat')], ['led', 'LED', 'flag', () => true], ['laporan', 'Laporan', 'chart', () => has('laporan.lihat')],
    ['dokumen', 'Dokumen & Template', 'qr', () => has('dokumen.buat') || has('dokumen.template')]]],
  ['Administrasi', [['master', 'Master Data', 'db', () => has('master.lihat')], ['upr', 'Unit Pemilik Risiko', 'building', () => isSA()],
    ['pengguna', 'Pengguna', 'users', () => isSA()], ['role', 'Role & Permission', 'key', () => isSA()], ['delegasi', 'PPB Pengganti', 'swap', () => isSA()],
    ['pengaturan', 'Pengaturan', 'cog', () => isSA()], ['audit', 'Audit Log', 'clock', () => isSA() && has('audit.lihat')]]],
  ['Integrasi & Layanan', [['kelola', 'Kelola Data', 'layers', () => isSA()], ['notif', 'Notifikasi WA & CRM', 'send', () => isSA() || has('crm.kelola')],
    ['ai', 'Penyedia AI', 'sparkle', () => isSA()], ['csadmin', 'Pengetahuan CS', 'chat', () => isSA()]]]
];
function buildShell() {
  $('#lg1').innerHTML = logoHtml('kemenkeu'); $('#lg2').innerHTML = logoHtml('bc');
  $('#side-slogan').textContent = INFO.slogan || '';
  $('#side-foot').innerHTML = `${esc(myUpr() ? myUpr().nama : 'Seluruh unit')}<br>Versi ${esc(INFO.versi || '')}`;
  const buka = new Set(store.get('navbuka', []));
  $('#nav').innerHTML = MENU.map(([sec, items], gi) => {
    const vis = items.filter(i => i[3]()); if (!vis.length) return '';
    const on = buka.has(sec);
    return `<div class="nav-grp${on ? ' buka' : ''}" data-grp="${attr(sec)}"><button class="nav-sec" type="button" aria-expanded="${on}" aria-controls="ng-${gi}"><span>${esc(sec)}</span>${vis.some(i => i[0] === 'persetujuan') ? '<b class="badge" id="grp-badge" hidden></b>' : ''}${ic('chevron', 'sm')}</button>
      <div class="nav-items" id="ng-${gi}">` + vis.map(i => `<button class="nav-a" data-nav="${i[0]}" title="${attr(i[1])}">${ic(i[2])}<span>${esc(i[1])}</span>${i[0] === 'persetujuan' ? '<b class="badge" id="nav-badge" hidden></b>' : ''}</button>`).join('') + '</div></div>';
  }).join('');
  $$('#nav .nav-sec').forEach(h => h.onclick = () => navGrup(h.closest('.nav-grp'), !h.closest('.nav-grp').classList.contains('buka')));
  $('#nav').onclick = e => { const b = e.target.closest('[data-nav]'); if (!b) return; document.body.classList.remove('side-open'); $$('.backdrop').forEach(x => x.remove()); go(b.dataset.nav); };
  $('#btn-side').innerHTML = ic('menu');
  $('#btn-side').onclick = () => {
    if (matchMedia('(max-width:860px)').matches) { document.body.classList.toggle('side-open'); backdrop(document.body.classList.contains('side-open'), () => document.body.classList.remove('side-open')); return; }
    const b = document.body; if (b.classList.contains('hide-side')) b.classList.remove('hide-side', 'mini'); else if (b.classList.contains('mini')) { b.classList.remove('mini'); b.classList.add('hide-side'); } else b.classList.add('mini');
    store.set('side', b.classList.contains('hide-side') ? 'hide' : b.classList.contains('mini') ? 'mini' : '');
  };
  const sd = store.get('side', ''); document.body.classList.toggle('mini', sd === 'mini'); document.body.classList.toggle('hide-side', sd === 'hide');
  $('#btn-act').innerHTML = ic('bell') + '<span class="dot" id="bell-dot" hidden></span>';
  $('#btn-act').onclick = () => {
    if (matchMedia('(max-width:1280px)').matches) { document.body.classList.toggle('act-open'); document.body.classList.remove('no-act'); backdrop(document.body.classList.contains('act-open'), () => document.body.classList.remove('act-open')); }
    else { document.body.classList.toggle('no-act'); store.set('act', !document.body.classList.contains('no-act')); }
  };
  document.body.classList.toggle('no-act', !store.get('act', true));
  $('#theme-sel').value = document.documentElement.getAttribute('data-theme');
  $('#theme-sel').onchange = e => { setTheme(e.target.value); S.pref.theme = e.target.value; quiet(api('apiSavePref', S.pref)); };
  $('#btn-prof').innerHTML = `<span class="avatar">${esc((S.me.nama || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span><span class="hide-m" style="text-align:left"><b>${esc(S.me.nama)}</b><small>${esc(ROLE[S.role] || S.role)}</small></span>${ic('down', 'sm')}`;
  $('#btn-prof').onclick = profileMenu;
  const bp = $('#btn-peran'); if (bp) bp.remove();
  if ((S.peran || []).length > 1) {
    $('#btn-prof').insertAdjacentHTML('beforebegin', `<button class="btn peran-btn" id="btn-peran" aria-haspopup="dialog" title="Ganti peran aktif">${ic('swap', 'sm')}<span class="hide-m">Sebagai</span> <b>${esc(ROLE[S.role] || S.role)}</b>${ic('down', 'sm')}</button>`);
    $('#btn-peran').onclick = pilihPeran;
  }
  renderNavBadges(); renderActivity();
}
function backdrop(on, close) {
  $$('.backdrop').forEach(b => b.remove()); if (!on) return;
  const b = document.createElement('div'); b.className = 'backdrop'; b.onclick = () => { close(); b.remove(); }; document.body.appendChild(b);
}
/** Ganti peran aktif (multi-peran): token baru + bootstrap ulang dalam SATU panggilan. */
function pilihPeran() {
  const m = Modal.open({ title: 'Bertindak sebagai', body: `<p class="small muted" style="margin-top:0">Menu, data, dan antrean persetujuan mengikuti peran yang dipilih. Semua tindakan tercatat atas nama Anda dengan peran tersebut.</p>
    <div class="peran-list">${S.peran.map(p => `<label class="peran-it${p.role === S.role ? ' on' : ''}"><input type="radio" name="peran" value="${attr(p.role)}" ${p.role === S.role ? 'checked' : ''}><span><b>${esc(ROLE[p.role] || p.role)}</b>${p.utama ? ' <span class="pill p-grey">utama</span>' : ''}<small>${esc((p.role === 'PPB' || p.role === 'OPERATOR') && p.unit ? unitFull(p.unit) : (myUpr() ? myUpr().nama : ''))}</small></span></label>`).join('')}</div>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="pr-ok">${ic('swap', 'sm')} Ganti peran</button>` });
  $('#pr-ok', m.el).onclick = async e => {
    const role = ($('input[name="peran"]:checked', m.el) || {}).value; if (!role || role === S.role) return m.close();
    const res = await act(e.currentTarget, () => apiLangsung('apiGantiPeran', [role], { lengkap: true, sesudah: [['apiBootstrap', []]] })).catch(() => null);
    if (!res) return;
    const b = res.sesudah && res.sesudah[0]; m.close();
    const rute = [R.cur, R.params];
    S.token = res.data.token; Sesi.simpanToken();
    QCbuangSemua && QCbuangSemua();
    applyBoot(b && b.success ? b.data : await api('apiBootstrap'));
    mulaiShell(VIEWS[rute[0]] && rute[0] !== 'review' ? rute : null);
    toast(res.message || ('Anda sekarang bertindak sebagai ' + (ROLE[role] || role) + '.'), 'success');
  };
}
function profileMenu() {
  const m = Modal.open({ title: 'Profil', body: `<dl class="kv"><dt>Nama</dt><dd>${esc(S.me.nama)}</dd><dt>Email</dt><dd>${esc(S.me.email)}</dd><dt>Peran</dt><dd>${esc(ROLE[S.role])}${(S.peran || []).length > 1 ? `<div class="small muted">Peran Anda: ${S.peran.map(p => esc(ROLE[p.role] || p.role)).join(', ')}</div>` : ''}</dd>
    <dt>Unit</dt><dd>${esc(myUpr() ? myUpr().nama : 'Seluruh unit')}${S.me.id_unit_kerja ? ' — ' + esc(unitFull(S.me.id_unit_kerja)) : ''}</dd>
    ${S.deleg.length ? `<dt>Plh./Plt. PPB</dt><dd>${S.deleg.map(unitFull).map(esc).join(', ')}</dd>` : ''}</dl>
    <div class="field" style="margin-top:16px"><label class="lbl" for="pf-theme">Tema tampilan</label><select class="in" id="pf-theme"><option value="biru">Biru Tua</option><option value="terang">Terang</option><option value="gelap">Gelap</option></select></div>
    <div class="card" style="margin-top:14px;padding:14px"><h3 style="margin:0 0 6px;font-size:15px">${ic('phone', 'sm')} Notifikasi WhatsApp</h3>
      <p class="small muted" style="margin:0 0 8px">Isi nomor WA agar menerima pemberitahuan pengajuan, IRU Awas, dan pengingat tenggat${S.fitur && S.fitur.wa ? '' : ' (aktif setelah Super Admin menyalakan notifikasi WA)'}.</p>
      ${F.text('no_wa', 'Nomor WhatsApp', (S.kontak && S.kontak.no_wa) || '', { ph: '081234567890', attrs: 'inputmode="tel" autocomplete="tel"' })}
      <label class="row small" style="gap:8px;margin-top:6px"><input type="checkbox" id="pf-opt" ${S.kontak && S.kontak.opt_out === 'YA' ? 'checked' : ''} style="width:18px;height:18px"> Jangan kirimi saya pesan siaran (blast)</label>
      <button class="btn sm" id="pf-wa-ok" style="margin-top:8px">${ic('check', 'sm')} Simpan nomor</button></div>
    ${window.__pasang ? `<button class="btn" id="pf-install" style="margin-top:12px;width:100%">${ic('dl')} Pasang KOMPAS MR di perangkat ini</button>` : ''}`,
    foot: `<button class="btn" id="pf-pw">${ic('lock')} Ganti kata sandi</button><button class="btn danger" id="pf-out">${ic('out')} Keluar</button>` });
  $('#pf-wa-ok', m.el).onclick = async e => {
    const no = $('#f-no_wa', m.el).value.trim();
    const r = await act(e.currentTarget, () => api('apiKontakSaya', { no_wa: no, opt_out: $('#pf-opt', m.el).checked ? 'YA' : '' }), 'Nomor WhatsApp tersimpan.').catch(() => null);
    if (r) { S.kontak = r; Sesi.simpanSnapshot(); }
  };
  const pi = $('#pf-install', m.el); if (pi) pi.onclick = async () => { const ev = window.__pasang; window.__pasang = null; ev.prompt(); await ev.userChoice; m.close(); };
  $('#pf-theme', m.el).value = document.documentElement.getAttribute('data-theme');
  $('#pf-theme', m.el).onchange = e => { setTheme(e.target.value); S.pref.theme = e.target.value; quiet(api('apiSavePref', S.pref)); };
  $('#pf-out', m.el).onclick = () => { m.close(); logout(); };
  $('#pf-pw', m.el).onclick = () => { m.close(); changePwModal(); };
}
function changePwModal() {
  const m = Modal.open({ title: 'Ganti kata sandi', body: `<form id="cpw" novalidate>${F.text('lama', 'Kata sandi lama', '', { req: true, type: 'password', attrs: 'autocomplete="current-password"' })}${pwFields()}</form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="cpw-ok">Simpan</button>` });
  $('#cpw-ok', m.el).onclick = async e => { const f = $('#cpw', m.el); if (!F.check(f)) return; const v = pwValid(f); if (!v) return; await act(e.currentTarget, () => api('apiChangePassword', { lama: v.lama, baru: v.baru }), 'Kata sandi diganti.'); m.close(); };
}
/** Buka/tutup satu kelompok menu (disimpan per perangkat). */
function navGrup(g, buka) {
  if (!g) return;
  g.classList.toggle('buka', buka); $('.nav-sec', g).setAttribute('aria-expanded', String(buka));
  const set = new Set(store.get('navbuka', [])); buka ? set.add(g.dataset.grp) : set.delete(g.dataset.grp); store.set('navbuka', [...set]);
}
function renderNavBadges() {
  const n = myQueue().length;
  const b = $('#nav-badge'); if (b) { b.hidden = !n; b.textContent = n; }
  const gb = $('#grp-badge'); if (gb) { gb.hidden = !n || (gb.closest('.nav-grp') || {}).classList.contains('buka'); gb.textContent = n; }
  const d = $('#bell-dot'); if (d) { d.hidden = !n; d.textContent = n; }
}
function renderActivity() {
  const el = $('#act'); if (!el || !S.ready) return;
  const q = myQueue().slice(0, 6);
  const recent = S.data.riwayat.slice().sort(by('waktu', -1)).slice(0, 8);
  const pmDue = tenggatPeriode(periodNow(), S.settings.tenggat_hari);
  const mitDue = S.data.mitigasi.filter(m => aktif(m) && m.jadwal_selesai >= todayWIT() && D.risiko[m.id_risiko] && aktif(D.risiko[m.id_risiko])).sort(by('jadwal_selesai')).slice(0, 3);
  const days = d => Math.round((new Date(d + 'T00:00:00') - new Date(todayWIT() + 'T00:00:00')) / 86400000);
  el.innerHTML = `<div class="row" style="margin-bottom:6px"><h2 style="margin-right:auto">Aktivitas</h2><button class="btn icon ghost sm" aria-label="Tutup panel" onclick="document.body.classList.add('no-act');document.body.classList.remove('act-open');$$('.backdrop').forEach(b=>b.remove())">${ic('x', 'sm')}</button></div>
    <h3 class="small muted" style="margin:10px 0 2px">MENUNGGU TINDAKAN ANDA</h3>
    ${q.length ? q.map(p => `<div class="act-item" data-pj="${p.id}" role="button" tabindex="0"><b>${esc(p.label)}</b><small>${esc(STATUS_INFO[p.status] ? STATUS_INFO[p.status][0] : p.status)} · ${ago(p.diubah_pada)}</small></div>`).join('') : '<p class="small muted">Tidak ada.</p>'}
    <h3 class="small muted" style="margin:14px 0 2px">TENGGAT</h3>
    <div class="act-item" data-go="pemantauan"><b>${fmtDate(pmDue)}</b> · Pemantauan ${esc(fmtPeriode(periodNow()))}<small>${days(pmDue) >= 0 ? days(pmDue) + ' hari lagi' : 'Terlewat ' + -days(pmDue) + ' hari'}</small></div>
    ${mitDue.map(m => `<div class="act-item" data-risk="${m.id_risiko}"><b>${fmtDate(m.jadwal_selesai)}</b> · Mitigasi ${esc(D.risiko[m.id_risiko].nomor)}<small>${days(m.jadwal_selesai)} hari lagi</small></div>`).join('')}
    <h3 class="small muted" style="margin:14px 0 2px">TERBARU</h3>
    ${recent.length ? recent.map(h => { const p = D.pengajuan[h.id_pengajuan]; return `<div class="act-item" data-pj="${h.id_pengajuan}"><b>${esc(AKSI_LABEL[h.aksi] || h.aksi)}</b> — ${esc(p ? p.label : '')}<small>${esc(userName(h.pelaku))} · ${ago(h.waktu)}</small></div>`; }).join('') : '<p class="small muted">Belum ada aktivitas.</p>'}`;
  el.onclick = e => { const a = e.target.closest('[data-pj],[data-go],[data-risk]'); if (!a) return; document.body.classList.remove('act-open'); $$('.backdrop').forEach(b => b.remove()); if (a.dataset.pj) go('review', { id: a.dataset.pj }); else if (a.dataset.risk) go('risikoDetail', { id: a.dataset.risk }); else go(a.dataset.go); };
}
const AKSI_LABEL = { AJUKAN: 'Diajukan', SETUJUI: 'Disetujui PPB', VALIDASI: 'Divalidasi', TERUSKAN: 'Diteruskan', SETUJUI_FINAL: 'Disetujui final', KEMBALIKAN: 'Dikembalikan', TOLAK: 'Ditolak' };

/* ---------- Router SPA ---------- */
const R = { cur: 'dashboard', params: {}, hist: [] };
const VIEWS = {}; // diisi modul halaman: VIEWS.nama = {title, render(params) -> html, after(params)}
const NAV_OF = { review: 'persetujuan', piagamDetail: 'piagam', risikoDetail: 'risiko', risikoForm: 'risiko', insidentilForm: 'risiko', pemantauanForm: 'pemantauan' };
function go(name, params = {}, noHist) {
  const v = VIEWS[name]; if (!v) return toast('Halaman tidak ditemukan.', 'error');
  const dirty = $('#view [data-dirty="1"]');
  if (dirty && !window.__leaveOk) { confirmBox({ title: 'Tinggalkan halaman?', message: 'Perubahan yang belum disimpan akan hilang.', ok: 'Tinggalkan', danger: true }).then(ok => { if (ok) { window.__leaveOk = true; go(name, params, noHist); window.__leaveOk = false; } }); return; }
  if (!noHist && R.cur) R.hist.push([R.cur, R.params]);
  if (R.hist.length > 30) R.hist.shift();
  R.cur = name; R.params = params;
  render(); Sesi.simpanSnapshot();
  window.scrollTo(0, 0); $('#view').focus({ preventScroll: true });
}
function back(fallback = 'dashboard') { const p = R.hist.pop(); if (p) { R.cur = p[0]; R.params = p[1]; render(); } else go(fallback, {}, true); }
function render() {
  const v = VIEWS[R.cur];
  const nav = NAV_OF[R.cur] || R.cur;
  $$('.nav-a').forEach(a => { if (a.dataset.nav === nav) { a.setAttribute('aria-current', 'page'); const g = a.closest('.nav-grp'); if (g && !g.classList.contains('buka')) { navGrup(g, true); renderNavBadges(); } } else a.removeAttribute('aria-current'); });
  const t = typeof v.title === 'function' ? v.title(R.params) : v.title;
  $('#page-title').textContent = t; document.title = t + ' · KOMPAS MR';
  renderCtx(v.ctx);
  try { $('#view').innerHTML = v.render(R.params); v.after && v.after(R.params); }
  catch (e) { console.error(e); $('#view').innerHTML = `<div class="card"><div class="alert a-bad">${ic('alert')}<div>Halaman gagal ditampilkan: ${esc(e.message)}</div></div></div>`; }
}
const rerender = () => { if (S.ready) render(); };
/** Pemilih konteks piagam pada bilah atas (halaman yang bergantung piagam). */
function renderCtx(on) {
  const el = $('#ctx-sel');
  if (!on) { el.innerHTML = ''; return; }
  const list = piagamList(); const cur = ctxPiagam();
  el.innerHTML = list.length ? `<label class="sr-only" for="ctx-pg">Piagam aktif</label><select id="ctx-pg" title="Piagam aktif">${list.map(p => `<option value="${p.id}" ${cur && cur.id === p.id ? 'selected' : ''}>${esc(p.tahun + ' · ' + p.nomor + (D.upr[p.id_upr] && D.upr[p.id_upr].id !== S.me.id_upr ? ' · ' + D.upr[p.id_upr].kode : '') + (p.status !== 'BERLAKU' ? ' (' + STATUS_INFO[p.status][0] + ')' : ''))}</option>`).join('')}</select>` : '';
  const s = $('#ctx-pg'); if (s) s.onchange = e => { S.ui.piagam = e.target.value; store.set('ui', S.ui); render(); };
}
const pageHead = (title, sub, actions = '', crumb = '') => `<div class="page-h"><div class="t">${crumb ? `<button class="crumb" onclick="back()">${ic('left', 'sm')} ${esc(crumb)}</button>` : ''}<h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`;
const emptyState = (msg, icon = 'info', action = '') => `<div class="empty">${ic(icon)}<p>${msg}</p>${action}</div>`;

/* ===== 04_components.js ===== */
/* =====================================================================
 * KOMPONEN: tabel (cari/filter/urut/halaman/ekspor), grafik SVG ringan,
 * matriks risiko, unduh/pratinjau berkas, unggah, optimistic UI.
 * ===================================================================== */
const TBL = { reg: {}, st: store.get('tbl', {}) };
/** Membuat tabel interaktif. Semua operasi di klien (debounce 300 ms). */
function table(id, o) {
  TBL.reg[id] = o;
  const st = TBL.st[id] = Object.assign({ q: '', f: {}, sort: o.sort || null, dir: o.dir || 1, page: 1 }, TBL.st[id] || {});
  const filt = (o.filters || []).map(fl => `<label class="sr-only" for="${id}-f-${fl.k}">${esc(fl.l)}</label><select class="in" id="${id}-f-${fl.k}" data-tf="${fl.k}"><option value="">${esc(fl.l)}: Semua</option>${fl.opts.map(x => `<option value="${attr(x[0])}" ${String(st.f[fl.k] || '') === String(x[0]) ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>`).join('');
  return `<div class="tblx" id="${id}"><div class="tbar">${o.noSearch ? '' : `<div class="search">${ic('search', 'sm')}<label class="sr-only" for="${id}-q">Cari</label><input class="in" id="${id}-q" type="search" placeholder="${attr(o.ph || 'Cari…')}" value="${attr(st.q)}"></div>`}${filt}
    <span class="spacer"></span>${o.tools || ''}${o.exportName ? `<button class="btn sm" data-x="xlsx">${ic('dl', 'sm')} Excel</button><button class="btn sm" data-x="pdf">${ic('dl', 'sm')} PDF</button>` : ''}</div>
    <div class="twrap"><table class="t ${o.cards === false ? '' : 'cards'} ${o.cls || ''}"><thead>${theadHtml(o, st)}</thead><tbody></tbody></table></div>
    <div class="tfoot"><span class="tcount"></span><span class="row tpager"></span></div></div>`;
}
/** Kepala tabel; kolom ber-`g` dikelompokkan di baris atas (mis. Q1 → Jan Feb Mar). */
function theadHtml(o, st) {
  const th = c => `<th class="${c.cls || ''}" scope="col"${c.g ? ' data-g="1"' : ''}>${c.sort === false ? esc(c.l) : `<button data-s="${c.k}">${esc(c.l)} ${st.sort === c.k ? (st.dir > 0 ? '▲' : '▼') : ''}</button>`}</th>`;
  if (!o.cols.some(c => c.g)) return `<tr>${o.cols.map(th).join('')}</tr>`;
  let atas = '', i = 0;
  while (i < o.cols.length) {
    const c = o.cols[i];
    if (!c.g) { atas += th(c).replace('<th ', '<th rowspan="2" '); i++; continue; }
    let n = 0; while (i + n < o.cols.length && o.cols[i + n].g === c.g) n++;
    atas += `<th colspan="${n}" scope="colgroup" class="grp-h">${esc(c.g)}</th>`; i += n;
  }
  return `<tr>${atas}</tr><tr>${o.cols.filter(c => c.g).map(th).join('')}</tr>`;
}
function tableRows(id) {
  const o = TBL.reg[id], st = TBL.st[id];
  let rows = typeof o.rows === 'function' ? o.rows() : o.rows;
  Object.keys(st.f).forEach(k => { const v = st.f[k]; const fl = (o.filters || []).find(x => x.k === k); if (v !== '' && v !== undefined && fl) rows = rows.filter(r => String(fl.get ? fl.get(r) : r[k]) === String(v)); });
  if (st.q) { const q = st.q.toLowerCase(); rows = rows.filter(r => (o.search ? o.search(r) : o.cols.map(c => c.t ? c.t(r) : r[c.k]).join(' ')).toLowerCase().includes(q)); }
  if (st.sort) { const c = o.cols.find(x => x.k === st.sort); if (c) { const g = c.s || c.t || (r => r[c.k]); rows = rows.slice().sort((a, b) => { const x = g(a), y = g(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'id', { numeric: true })) * st.dir; }); } }
  return rows;
}
function tableMount(id) {
  const el = document.getElementById(id); if (!el) return;
  const o = TBL.reg[id], st = TBL.st[id], size = o.pageSize || 25;
  const draw = () => {
    const rows = tableRows(id);
    const pages = Math.max(1, Math.ceil(rows.length / size)); if (st.page > pages) st.page = pages;
    const slice = rows.slice((st.page - 1) * size, st.page * size);
    $('tbody', el).innerHTML = slice.length ? slice.map(r => `<tr class="${o.onRow ? 'click' : ''}" data-id="${attr(r.id)}" ${o.onRow ? 'tabindex="0"' : ''}>${o.cols.map(c => `<td class="${c.cls || ''}" data-l="${attr(c.g ? c.g + ' · ' + c.l : c.l)}">${c.v ? c.v(r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${o.cols.length}" class="full">${emptyState(o.empty || 'Tidak ada data yang cocok.', 'search')}</td></tr>`;
    $('.tcount', el).textContent = `${rows.length} data` + (rows.length > size ? ` · halaman ${st.page} dari ${pages}` : '');
    $('.tpager', el).innerHTML = pages > 1 ? `<button class="btn sm" data-p="-1" ${st.page <= 1 ? 'disabled' : ''} aria-label="Halaman sebelumnya">${ic('left', 'sm')}</button><button class="btn sm" data-p="1" ${st.page >= pages ? 'disabled' : ''} aria-label="Halaman berikutnya">${ic('right', 'sm')}</button>` : '';
    store.set('tbl', Object.fromEntries(Object.entries(TBL.st).map(([k, v]) => [k, Object.assign({}, v, { q: '' })])));
  };
  const q = $(`#${id}-q`); if (q) q.oninput = debounce(e => { st.q = e.target.value; st.page = 1; draw(); }, 300);
  $$('[data-tf]', el).forEach(s => s.onchange = e => { st.f[e.target.dataset.tf] = e.target.value; st.page = 1; draw(); });
  $$('[data-s]', el).forEach(b => b.onclick = () => { const k = b.dataset.s; if (st.sort === k) st.dir *= -1; else { st.sort = k; st.dir = 1; } $$('[data-s]', el).forEach(x => x.textContent = x.textContent.replace(/ [▲▼]$/, '')); b.textContent += st.dir > 0 ? ' ▲' : ' ▼'; draw(); });
  $('.tpager', el).onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; st.page += Number(b.dataset.p); draw(); };
  if (o.onRow) {
    $('tbody', el).onclick = e => { if (e.target.closest('button,a,input,select,label')) return; const tr = e.target.closest('tr[data-id]'); if (tr) o.onRow(tr.dataset.id); };
    $('tbody', el).onkeydown = e => { if (e.key === 'Enter' && e.target.matches('tr[data-id]')) o.onRow(e.target.dataset.id); };
  }
  $$('[data-x]', el).forEach(b => b.onclick = () => exportTable(id, b.dataset.x, b));
  draw();
}
/** Ekspor seluruh hasil filter (bukan hanya halaman tampil). */
async function exportTable(id, kind, btn) {
  const o = TBL.reg[id], rows = tableRows(id);
  const cols = o.cols.filter(c => c.x !== false);
  const head = cols.map(c => c.g ? c.g + ' ' + c.l : c.l), body = rows.map(r => cols.map(c => { const v = c.t ? c.t(r) : r[c.k]; return v === undefined || v === null ? '' : v; }));
  const name = (o.exportName || 'data') + '_' + todayWIT();
  if (kind === 'xlsx') {
    await act(btn, async () => {
      downloadBlob(xlsxBlob(head, body, 'Data'), name + '.xlsx');
      quiet(api('apiLogExport', o.exportName, name + '.xlsx'));
    });
  } else {
    const html = docShell(o.exportName.replace(/_/g, ' '), `<h1 class="ttl">${esc(o.exportName.replace(/_/g, ' '))}</h1><p class="small">Dicetak ${fmtDate(new Date().toISOString(), true)} · ${rows.length} data</p><table class="grid"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`, 'landscape');
    await act(btn, async () => { const r = await api('apiRenderPdf', html, name, o.exportName); downloadB64(r.b64, r.nama, r.mime); });
  }
}
/* ---------- Penulis XLSX mandiri (ZIP tanpa kompresi + SpreadsheetML), tanpa pustaka CDN ---------- */
const _crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
const crc32 = a => { let c = 0xFFFFFFFF; for (let i = 0; i < a.length; i++) c = _crcT[(c ^ a[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const u16 = n => [n & 255, (n >>> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  files.forEach(f => {
    const nm = enc.encode(f.name), d = typeof f.data === 'string' ? enc.encode(f.data) : f.data, c = crc32(d);
    const h = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0), u32(c), u32(d.length), u32(d.length), u16(nm.length), u16(0));
    parts.push(new Uint8Array(h), nm, d);
    central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0), u32(c), u32(d.length), u32(d.length), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nm);
    off += h.length + nm.length + d.length;
  });
  const cdLen = central.reduce((a, x) => a + x.length, 0);
  const end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdLen), u32(off), u16(0)));
  return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
}
function xlsxBlob(head, rows, sheetName = 'Data') {
  const x = v => String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const cell = (v, r, c, st) => { const ref = col(c) + r; return (typeof v === 'number' && isFinite(v)) ? `<c r="${ref}"${st}><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${x(v)}</t></is></c>`; };
  const data = [head].concat(rows).map((r, i) => `<row r="${i + 1}">${r.map((v, j) => cell(v, i + 1, j, i === 0 ? ' s="1"' : '')).join('')}</row>`).join('');
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${Math.max(1, head.length)}" width="24" customWidth="1"/></cols><sheetData>${data}</sheetData></worksheet>`;
  const files = [
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(sheetName).slice(0, 31)}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B2A5B"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs></styleSheet>' },
    { name: 'xl/worksheets/sheet1.xml', data: sheet }
  ];
  return new Blob([zipStore(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const _scripts = {};
function loadScript(src, globalName) {
  if (window[globalName]) return Promise.resolve();
  if (_scripts[src]) return _scripts[src];
  return (_scripts[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete _scripts[src]; rej(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); setTimeout(() => rej(new Error('timeout')), 15000); }));
}
function b64ToBlob(b64, mime) { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); }
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
const downloadB64 = (b64, name, mime) => downloadBlob(b64ToBlob(b64, mime), name);
const downloadText = (txt, name, mime) => downloadBlob(new Blob([txt], { type: mime + ';charset=utf-8' }), name);
/** Pratinjau berkas dalam modal (tanpa tab baru) dengan tombol Unduh. */
async function previewFile(idBerkas, btn) {
  const r = await act(btn, () => api('apiDownload', idBerkas));
  const blob = b64ToBlob(r.b64, r.mime), url = URL.createObjectURL(blob);
  const body = r.mime === 'application/pdf' ? `<iframe class="doc-frame" src="${url}" title="${attr(r.nama)}"></iframe>` : `<img src="${url}" alt="${attr(r.nama)}" style="max-width:100%;display:block;margin:auto;border-radius:10px">`;
  const m = Modal.open({ title: r.nama, body, size: 'xl', foot: `<button class="btn" data-close>Tutup</button><button class="btn pri" id="pv-dl">${ic('dl')} Unduh</button>`, onClose: () => URL.revokeObjectURL(url) });
  $('#pv-dl', m.el).onclick = () => downloadBlob(blob, r.nama);
}
/** Membaca berkas sebagai base64 lalu mengunggah. */
function pickAndUpload({ jenis, id_ref, accept, onDone, btn }) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept;
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const max = (Number(S.settings.ukuran_mb) || 10) * 1048576;
    if (f.size > max) return toast('Ukuran berkas melebihi ' + S.settings.ukuran_mb + ' MB.', 'error');
    const rd = new FileReader();
    rd.onload = () => act(btn, async () => { const r = await api('apiUpload', { jenis, id_ref, mime: f.type, nama: f.name }, String(rd.result).split(',')[1]); onDone && onDone(r); }, 'Berkas terunggah.');
    rd.readAsDataURL(f);
  };
  inp.click();
}
/** Optimistic UI: perbarui state lokal seketika, sinkron ke server di latar; kembalikan bila gagal. */
async function optimistic({ table, local, call, after, okMsg }) {
  const arr = S.data[table];
  const prev = local.id && D[table][local.id] ? Object.assign({}, D[table][local.id]) : null;
  const tmpId = local.id || uid();
  const row = Object.assign({}, prev || {}, local, { id: tmpId, _pending: true });
  merge(table, row); reindex(); rerender();
  try {
    const res = await call();
    const i = arr.findIndex(x => x.id === tmpId); if (i >= 0) arr.splice(i, 1);
    after ? after(res) : merge(table, res);
    reindex(); rerender(); renderNavBadges(); renderActivity();
    if (okMsg) toast(okMsg, 'success');
    return res;
  } catch (e) {
    const i = arr.findIndex(x => x.id === tmpId); if (i >= 0) { if (prev) arr[i] = prev; else arr.splice(i, 1); }
    reindex(); rerender(); toast(e.message, 'error', 'Gagal disimpan — perubahan dibatalkan');
    throw e;
  }
}

/* ---------- Grafik ringan (SVG/CSS, tanpa pustaka → muat instan) ---------- */
function bars(items, o = {}) {
  const max = Math.max(1, ...items.map(i => (i.a || 0) + (i.b || 0) + (i.c || 0)));
  const w = o.warna || {}, gaya = (k, i) => { const c = (k === 'a' && i.warna) || w[k]; return c ? `;background:${c}` : ''; };
  return `<div class="bars">${items.map(i => `<div class="bar"><span class="nowrap" title="${attr(i.title || i.l)}">${esc(i.l)}</span><div class="track" role="img" aria-label="${attr(i.l + ': ' + (o.aria ? o.aria(i) : i.a))}"><b style="width:${(i.a || 0) / max * 100}%${gaya('a', i)}"></b><u style="width:${(i.b || 0) / max * 100}%${gaya('b', i)}"></u><s style="width:${(i.c || 0) / max * 100}%${gaya('c', i)}"></s></div><span class="small num">${o.fmt ? o.fmt(i) : i.a}</span></div>`).join('')}</div>`;
}
function donut(parts, center, sub) {
  const tot = parts.reduce((a, p) => a + p.v, 0); let acc = 0;
  const bg = tot ? `conic-gradient(${parts.map(p => { const a = acc; acc += p.v / tot * 100; return `${p.c} ${a}% ${acc}%`; }).join(',')})` : 'var(--line)';
  return `<div class="ring" style="background:${bg}" role="img" aria-label="${attr(parts.map(p => p.l + ' ' + p.v).join(', '))}"><div><span><b style="font-size:24px">${esc(center)}</b><br><small class="muted">${esc(sub)}</small></span></div></div>
    ${parts.map(p => `<div class="kv-row"><span><i class="lg" style="background:${p.c};margin-left:0"></i>${esc(p.l)}</span><b>${p.v}</b></div>`).join('')}`;
}
/** Grafik garis: series [{name, pts:[{x,y}], color, dash}] dengan label sumbu x. */
function lineChart(xs, series, o = {}) {
  const W = 560, H = o.h || 220, L = 34, B = 26, T = 18, Rr = 12;
  const ys = series.flatMap(s => s.flat !== undefined ? [Number(s.flat)] : s.pts.filter(p => p.y !== null && p.y !== '' && p.y !== undefined).map(p => Number(p.y)));
  const min = o.min ?? Math.min(0, ...ys), max = o.max ?? Math.max(1, ...ys);
  const X = i => L + (xs.length <= 1 ? (W - L - Rr) / 2 : i * (W - L - Rr) / (xs.length - 1));
  const Y = v => T + (H - T - B) * (1 - (v - min) / ((max - min) || 1));
  const grid = [min, (min + max) / 2, max].map(v => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${fmtNum(v, 1)}</text>`).join('');
  const lines = series.map(s => {
    if (s.flat !== undefined) return `<line x1="${L}" x2="${W - Rr}" y1="${Y(s.flat)}" y2="${Y(s.flat)}" stroke="${s.color}" stroke-width="2" stroke-dasharray="6 5"/><text x="${L + 6}" y="${Y(s.flat) - 5}" text-anchor="start">${esc(s.name)} ${s.flat}</text>`;
    const pts = s.pts.map((p, i) => p.y === null || p.y === '' || p.y === undefined ? null : [X(i), Y(Number(p.y)), p.y]).filter(Boolean);
    return `<polyline fill="none" stroke="${s.color}" stroke-width="2.5" points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${s.color}"/><text x="${p[0]}" y="${p[1] - 8}" text-anchor="middle">${fmtNum(p[2], 1)}</text>`).join('');
  }).join('');
  const xl = xs.map((x, i) => (xs.length > 8 && i % 2) ? '' : `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${esc(x)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${attr(o.aria || 'Grafik garis')}">${grid}${lines}${xl}</svg>`;
}

/* ---------- Matriks risiko 5×5 ---------- */
const KEM = () => S.refs.kemungkinan.slice().sort(by('nilai')), DAM = () => S.refs.dampak.slice().sort(by('nilai'));
/** items: [{id, nomor, lk, ld, arah}]. */
function heatmap(items, o = {}) {
  let h = '';
  const kem = KEM(), dam = DAM();
  for (let k = 5; k >= 1; k--) {
    const kl = kem.find(x => Number(x.nilai) === k);
    h += `<div class="lab"><b>${k}</b><span>&nbsp;${esc(kl ? kl.nama.replace(' Terjadi', '') : '')}</span></div>`;
    for (let d = 1; d <= 5; d++) {
      const s = skor(k, d), here = items.filter(r => Number(r.lk) === k && Number(r.ld) === d);
      h += `<div class="cell ${here.length ? 'has' : ''}" style="background:${S.refs.level.find(l => s >= l.skor_min && s <= l.skor_maks)?.warna || '#ccc'};color:${s >= 20 ? '#fff' : '#111'}" data-cell="${k}-${d}" aria-label="Kemungkinan ${k}, dampak ${d}, besaran ${s}, ${here.length} risiko">
        ${here.slice(0, o.max || 8).map(r => `<button class="sym ${r.arah === 'UPSIDE' ? 'circle' : 'star'}" data-r="${r.id}" aria-label="Risiko ${attr(r.nomor)} (${r.arah === 'UPSIDE' ? 'upside' : 'downside'})" title="${attr(r.nomor + ' — ' + (r.pernyataan || ''))}">${esc(r.nomor)}</button>`).join('')}${here.length > (o.max || 8) ? `<span class="small b">+${here.length - (o.max || 8)}</span>` : ''}<span class="score">${s}</span></div>`;
    }
  }
  h += '<div class="lab"></div>' + dam.map(x => `<div class="lab"><b>${x.nilai}</b><span>&nbsp;${esc(x.nama)}</span></div>`).join('');
  const lg = S.refs.level.slice().sort(by('urutan')).map(l => `<span><i style="background:${l.warna}"></i>${esc(l.nama)} (${l.skor_min}–${l.skor_maks})</span>`).join('');
  return `<div class="mx" role="group" aria-label="Matriks analisis risiko: baris kemungkinan 5 ke 1, kolom dampak 1 ke 5">${h}</div><div class="legend">${lg}<span>★ Downside</span><span>● Upside</span></div>`;
}

/* ===== 05_dashboard.js ===== */
/* =====================================================================
 * DASHBOARD, PERSETUJUAN SAYA, TINJAU PENGAJUAN
 * ===================================================================== */
const WIDGETS = [['sapaan', 'Sapaan & tugas'], ['kpi', 'Ringkasan angka'], ['insight', 'Analisis otomatis'], ['matriks', 'Matriks risiko 5×5'], ['iru', 'Status IRU'],
  ['tren', 'Tren besaran bulanan'], ['mitigasi', 'Mitigasi per unit kerja'], ['kinerja', 'Kinerja vs insidentil'], ['perunit', 'Risiko per unit & pemilik'], ['belum', 'Belum mengisi pemantauan']];
const wOn = k => { const w = S.pref.widgets; return !w || w[k] !== false; };
function dashData() {
  const f = S.ui.dash || (S.ui.dash = { unit: '', jenis: '', arah: '', periode: '', proses: false });
  const pg = ctxPiagam();
  const per = f.periode || (pg ? (String(pg.tahun) === periodNow().slice(0, 4) ? periodNow() : pg.tahun + '-12') : periodNow());
  let rs = ctxRisks().map(r => view(r, f.proses)).filter(Boolean);
  if (f.unit) rs = rs.filter(r => r.id_unit_kerja === f.unit);
  if (f.jenis) rs = rs.filter(r => r.jenis === f.jenis);
  if (f.arah) rs = rs.filter(r => r.arah === f.arah);
  rs.forEach(r => { r._cur = r.jenis === 'KINERJA' ? curScore(r, per, f.proses) : null; });
  return { f, pg, per, rs };
}
VIEWS.dashboard = {
  title: 'Dashboard', ctx: true,
  render() {
    const { f, pg, per, rs } = dashData();
    if (!pg) return pageHead('Dashboard', '') + `<div class="card">${emptyState('Belum ada Piagam Risiko dalam cakupan Anda.', 'file', has('piagam.kelola') ? `<button class="btn pri" onclick="go('piagam')">${ic('plus')} Buat Piagam</button>` : '')}</div>`;
    const kin = rs.filter(r => r.jenis === 'KINERJA'), ins = rs.filter(r => r.jenis === 'INSIDENTIL');
    const hot = kin.filter(r => Number(r._cur.skor) >= 16);
    const units = S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr && aktif(u));
    const q = myQueue();
    const dueDate = tenggatPeriode(per, S.settings.tenggat_hari);
    const W = [];
    if ((S.berkasKurang || []).length) W.push(`<div class="alert a-bad c12" role="alert">${ic('alert')}<div><b>Server belum lengkap diperbarui.</b> Berkas Apps Script berikut masih versi lama atau belum ada: <b>${S.berkasKurang.map(esc).join(', ')}</b>. Ganti isinya dengan berkas dari zip versi ${esc(APP_INFO.versi)}, simpan, lalu <b>Deploy → Kelola deployment → Versi baru</b>.</div></div>`);
    const opts = `<div class="card c12 no-print" style="padding:12px"><div class="row">
      <label class="sr-only" for="d-unit">Unit kerja</label><select class="in" id="d-unit" style="width:auto"><option value="">Semua unit kerja</option>${units.map(u => `<option value="${u.id}" ${f.unit === u.id ? 'selected' : ''}>${esc(u.kode)} — ${esc(u.nama)}</option>`).join('')}</select>
      <label class="sr-only" for="d-jenis">Jenis</label><select class="in" id="d-jenis" style="width:auto"><option value="">Semua jenis</option><option value="KINERJA" ${f.jenis === 'KINERJA' ? 'selected' : ''}>Kinerja</option><option value="INSIDENTIL" ${f.jenis === 'INSIDENTIL' ? 'selected' : ''}>Insidentil</option></select>
      <label class="sr-only" for="d-arah">Arah</label><select class="in" id="d-arah" style="width:auto"><option value="">Semua arah</option><option value="DOWNSIDE" ${f.arah === 'DOWNSIDE' ? 'selected' : ''}>Downside</option><option value="UPSIDE" ${f.arah === 'UPSIDE' ? 'selected' : ''}>Upside</option></select>
      <label class="sr-only" for="d-per">Periode</label><select class="in" id="d-per" style="width:auto">${periodsOf(pg.tahun).map(p => `<option value="${p}" ${p === per ? 'selected' : ''}>s.d. ${fmtPeriode(p)}</option>`).join('')}</select>
      <label class="chk"><input type="checkbox" id="d-proc" ${f.proses ? 'checked' : ''}> Sertakan data dalam proses</label><span class="spacer"></span>
      <button class="btn sm" id="d-pick">${ic('sliders', 'sm')} Atur tampilan</button></div>
      ${f.proses ? `<div class="hint">Menampilkan data yang belum disetujui. Angka resmi hanya memakai data disetujui.</div>` : ''}</div>`;
    if (wOn('sapaan')) W.push(`<section class="card hello c12"><h2>Selamat bekerja, ${esc(S.me.nama)}</h2><p class="small" style="margin:4px 0 0">${esc(ROLE[S.role])} · ${esc(uprName(pg.id_upr))} · <b>${q.length}</b> pengajuan menunggu tindakan Anda · Tenggat pemantauan ${esc(fmtPeriode(per))}: <b>${fmtDate(dueDate)}</b> (WIT)</p>
      ${pg.status === 'DRAF' ? `<p class="small" style="margin:6px 0 0">${ic('alert', 'sm')} Piagam ${esc(pg.nomor)} masih <b>draf</b>${(D.berkasBy[pg.id] || []).length ? '' : ' — piagam bertanda tangan belum diunggah'}.</p>` : ''}</section>`);
    if (wOn('kpi')) W.push([['Total risiko', rs.length, 'sesuai filter', ''], ['Risiko kinerja', kin.length, 'proses bisnis', 'KINERJA'], ['Risiko insidentil', ins.length, 'tanpa besaran', 'INSIDENTIL']]
      .map(k => `<section class="card kpi c3" role="button" tabindex="0" data-kpi="${k[3]}"><span>${k[0]}</span><div class="num">${k[1]}</div><small>${k[2]}</small></section>`).join('') +
      `<section class="card kpi hot c3" role="button" tabindex="0" data-kpi="HOT"><span>Perlu perhatian</span><div class="num">${hot.length}</div><small>tinggi dan sangat tinggi</small></section>`);
    if (wOn('insight')) W.push(`<section class="card c12"><div class="card-h"><h2>${ic('info')} Analisis otomatis</h2><span class="small muted">s.d. ${esc(fmtPeriode(per))}</span>${aiBoleh() ? `<button class="btn sm ai-btn" id="d-ai" style="margin-left:auto">${ic('sparkle', 'sm')} Jelaskan dengan AI</button>` : ''}</div><div class="insight"><ul style="margin:0;padding-left:18px">${insights(rs, kin, hot, per).map(x => `<li>${x}</li>`).join('')}</ul></div></section>`);
    if (wOn('matriks')) W.push(`<section class="card c8"><div class="card-h"><h2>Matriks Analisis Risiko</h2><span class="small muted">Posisi ${f.proses ? 'terkini' : 'resmi'} s.d. ${esc(fmtPeriode(per))} · baris = kemungkinan, kolom = dampak</span></div>
      ${heatmap(kin.map(r => ({ id: r.id, nomor: r.nomor, arah: r.arah, pernyataan: r.pernyataan, lk: r._cur.lk, ld: r._cur.ld })))}<p class="small muted" style="margin-top:8px">Ketuk simbol untuk rincian. Risiko insidentil tidak memiliki besaran sehingga tidak tampil di matriks.</p></section>`);
    if (wOn('iru')) {
      const st = kin.map(r => riskIruStatus(r, per)).filter(Boolean);
      const parts = [['Aman', 'AMAN', '#16A34A'], ['Waspada', 'WASPADA', '#FDE047'], ['Awas', 'AWAS', '#DC2626'], ['Belum ada data', 'NA', '#94A3B8']].map(x => ({ l: x[0], v: st.filter(s => s === x[1]).length, c: x[2] }));
      W.push(`<section class="card c4"><div class="card-h"><h2>Status IRU</h2></div>${donut(parts, st.length, 'risiko ber-IRU')}<p class="small muted" style="margin-top:8px">Status terburuk dari IRU tiap risiko, nilai terakhir s.d. periode.</p></section>`);
    }
    if (wOn('tren')) {
      const sel = S.ui.trenRisk && rs.find(r => r.id === S.ui.trenRisk) ? S.ui.trenRisk : (prioSort(kin)[0] || {}).id;
      const r = rs.find(x => x.id === sel);
      let chart = emptyState('Belum ada risiko kinerja.', 'chart');
      if (r) {
        const ps = periodsOf(pg.tahun).filter(p => p <= per);
        const pts = ps.map(p => { const x = (D.pmBy[r.id] || []).map(y => view(y, f.proses)).find(y => y && y.periode === p); return { y: x ? x.skor : null }; });
        chart = lineChart(ps.map(p => BULAN[Number(p.slice(5)) - 1].slice(0, 3)), [{ name: 'Besaran awal', flat: Number(r.skor), color: '#94A3B8' }, { name: 'Residual harapan', flat: Number(r.skor_target), color: '#F2BF1A' }, { name: 'Aktual', pts, color: 'var(--accent)' }], { min: 0, max: 25, aria: 'Tren besaran risiko ' + r.nomor });
      }
      W.push(`<section class="card c7"><div class="card-h"><h2>Tren besaran risiko</h2><label class="sr-only" for="d-tr">Pilih risiko</label><select class="in" id="d-tr" style="width:auto;max-width:280px">${prioSort(kin).map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.nomor)} — ${esc(String(x.pernyataan).slice(0, 50))}</option>`).join('')}</select></div>${chart}
        <div class="legend"><span><i style="background:var(--accent)"></i>Aktual bulanan</span><span><i style="background:#94A3B8"></i>Besaran awal</span><span><i style="background:#F2BF1A"></i>Residual harapan</span></div></section>`);
    }
    if (wOn('mitigasi')) {
      const items = units.map(u => {
        const ms = rs.filter(r => r.id_unit_kerja === u.id).flatMap(r => (D.mitBy[r.id] || []).filter(aktif));
        const st = ms.map(m => { const x = (D.realBy[m.id] || []).filter(y => y.periode <= per).sort(by('periode', -1))[0]; return x ? x.status : 'BELUM_MULAI'; });
        return { l: u.kode, title: u.nama, a: st.filter(s => s === 'SELESAI').length, b: st.filter(s => s === 'DALAM_PROSES').length, c: st.filter(s => !['SELESAI', 'DALAM_PROSES'].includes(s)).length };
      }).filter(i => i.a + i.b + i.c);
      W.push(`<section class="card c5"><div class="card-h"><h2>Mitigasi per unit kerja</h2></div><div class="lg-row"><span><i class="lg-dot" style="background:var(--c-selesai)"></i>Selesai</span><span><i class="lg-dot" style="background:var(--c-proses)"></i>Dalam proses</span><span><i class="lg-dot" style="background:var(--c-rencana)"></i>Rencana/lainnya</span></div>
        ${items.length ? bars(items, { warna: { a: 'var(--c-selesai)', b: 'var(--c-proses)', c: 'var(--c-rencana)' }, fmt: i => `${i.a}/${i.b}/${i.c}`, aria: i => `${i.a} selesai, ${i.b} dalam proses, ${i.c} rencana atau lainnya` }) : emptyState('Belum ada rencana mitigasi.', 'shield')}</section>`);
    }
    if (wOn('kinerja')) W.push(`<section class="card c4"><div class="card-h"><h2>Kinerja vs insidentil</h2></div><div class="lg-row"><span><i class="lg-dot" style="background:var(--c-kinerja)"></i>Kinerja</span><span><i class="lg-dot" style="background:var(--c-insidentil)"></i>Insidentil</span></div>${bars([{ l: 'Kinerja', a: kin.length, warna: 'var(--c-kinerja)' }, { l: 'Insidentil', a: ins.length, warna: 'var(--c-insidentil)' }])}
      <div class="kv-row"><span>Downside</span><b>${rs.filter(r => r.arah === 'DOWNSIDE').length}</b></div><div class="kv-row"><span>Upside</span><b>${rs.filter(r => r.arah === 'UPSIDE').length}</b></div></section>`);
    if (wOn('perunit')) {
      const byUnit = units.map(u => ({ l: u.kode, title: u.nama, a: rs.filter(r => r.id_unit_kerja === u.id).length })).filter(i => i.a);
      const year = String(pg.tahun);
      const uprs = S.org.upr.filter(u => S.data.piagam.some(p => p.id_upr === u.id && String(p.tahun) === year && aktif(p)));
      const byUpr = uprs.map(u => { const p = S.data.piagam.filter(x => x.id_upr === u.id && String(x.tahun) === year && aktif(x)).sort((a, b) => (b.status === 'BERLAKU') - (a.status === 'BERLAKU') || b.adendum_ke - a.adendum_ke)[0]; return { l: u.kode, title: u.nama + (Number(u.tingkat) === 2 ? ' (eselon II)' : ' (eselon III)'), a: S.data.risiko.filter(r => r.id_piagam === p.id && aktif(r) && official(r)).length }; });
      W.push(`<section class="card c4"><div class="card-h"><h2>Risiko per unit & pemilik</h2></div><h3 class="small muted">Unit kerja (${esc(D.upr[pg.id_upr] ? D.upr[pg.id_upr].kode : '')})</h3>${byUnit.length ? bars(byUnit) : '<p class="small muted">–</p>'}
        ${byUpr.length > 1 ? `<h3 class="small muted" style="margin-top:12px">Pemilik risiko eselon II & III (${year}, resmi)</h3>${bars(byUpr)}` : ''}</section>`);
    }
    if (wOn('belum')) {
      const miss = {};
      ctxRisks().filter(r => official(r)).forEach(r => { const p = (D.pmBy[r.id] || []).find(x => x.periode === per); if (!p || ['DRAF', 'DIKEMBALIKAN'].includes(p.status_persetujuan)) miss[r.id_unit_kerja] = (miss[r.id_unit_kerja] || 0) + 1; });
      const late = todayWIT() > dueDate;
      W.push(`<section class="card c4"><div class="card-h"><h2>Belum mengisi pemantauan</h2><span class="small muted">${esc(fmtPeriode(per))}</span></div>
        ${Object.keys(miss).length ? Object.entries(miss).sort((a, b) => b[1] - a[1]).map(([u, n]) => `<div class="kv-row"><span>${esc(unitFull(u))} ${late ? pill('DITOLAK', 'Terlambat') : ''}</span><b>${n} risiko</b></div>`).join('') : `<p class="small">${ic('ok', 'sm')} Semua risiko sudah diajukan.</p>`}
        <button class="btn sm" style="margin-top:10px" onclick="go('pemantauan')">Buka pemantauan</button></section>`);
    }
    return pageHead('Dashboard', `${esc(uprName(pg.id_upr))} · Piagam ${esc(pg.nomor)} (${esc(pg.tahun)}) ${pill(pg.status)}`) + `<div class="g">${opts}${W.join('')}</div>`;
  },
  after() {
    const ai = $('#d-ai'); if (ai) ai.onclick = () => aiJelaskan('dashboard', (ctxPiagam() || {}).id, 'Ringkasan eksekutif piagam ' + ((ctxPiagam() || {}).nomor || ''));
    const f = S.ui.dash, upd = () => { store.set('ui', S.ui); rerender(); };
    [['#d-unit', 'unit'], ['#d-jenis', 'jenis'], ['#d-arah', 'arah'], ['#d-per', 'periode']].forEach(([s, k]) => { const el = $(s); if (el) el.onchange = e => { f[k] = e.target.value; upd(); }; });
    const pc = $('#d-proc'); if (pc) pc.onchange = e => { f.proses = e.target.checked; upd(); };
    const tr = $('#d-tr'); if (tr) tr.onchange = e => { S.ui.trenRisk = e.target.value; upd(); };
    const pk = $('#d-pick'); if (pk) pk.onclick = widgetPicker;
    $$('[data-kpi]').forEach(k => { const h = () => { const v = k.dataset.kpi; TBL.st.rk = Object.assign({}, TBL.st.rk || {}, { f: { jenis: v === 'HOT' ? 'KINERJA' : v, lvl: v === 'HOT' ? 'HOT' : '' }, page: 1 }); go('risiko'); }; k.onclick = h; k.onkeydown = e => e.key === 'Enter' && h(); });
    $$('.mx [data-r]').forEach(b => b.onclick = e => { e.stopPropagation(); riskPopover(b.dataset.r); });
  }
};
function insights(rs, kin, hot, per) {
  const out = [];
  if (!rs.length) return ['Belum ada risiko pada filter ini.'];
  const top = prioSort(kin.map(r => Object.assign({}, r, { skor: r._cur.skor })))[0];
  out.push(`Terdapat <b>${rs.length}</b> risiko (${kin.length} kinerja, ${rs.length - kin.length} insidentil); <b>${hot.length}</b> berlevel tinggi atau sangat tinggi.`);
  if (top) out.push(`Prioritas teratas: risiko <b>${esc(top.nomor)}</b> dengan besaran ${top._cur.skor} (${esc(lvlText(top._cur.skor))}).`);
  const down = kin.filter(r => r._cur.periode && Number(r._cur.skor) < Number(r.skor)).length, up = kin.filter(r => r._cur.periode && Number(r._cur.skor) > Number(r.skor)).length;
  if (down || up) out.push(`${down} risiko turun dan ${up} risiko naik dibanding besaran awal.`);
  const reach = kin.filter(r => r._cur.periode && (r.arah === 'UPSIDE' ? Number(r._cur.skor) >= Number(r.skor_target) : Number(r._cur.skor) <= Number(r.skor_target))).length;
  out.push(`${reach} dari ${kin.length} risiko kinerja sudah mencapai residual harapan.`);
  const aw = kin.filter(r => riskIruStatus(r, per) === 'AWAS');
  if (aw.length) out.push(`<b>${aw.length}</b> risiko memiliki IRU berstatus <b>Awas</b>: ${aw.slice(0, 5).map(r => esc(r.nomor)).join(', ')}.`);
  const inc = kin.filter(iruIncomplete);
  if (inc.length) out.push(`${inc.length} risiko utama belum memiliki IRU.`);
  const over = kin.flatMap(r => (D.mitBy[r.id] || []).filter(aktif)).filter(m => m.jadwal_selesai < todayWIT() && !(D.realBy[m.id] || []).some(x => x.status === 'SELESAI'));
  if (over.length) out.push(`${over.length} rencana mitigasi melewati jadwal selesai tetapi belum berstatus selesai.`);
  return out;
}
function widgetPicker() {
  const w = S.pref.widgets || {};
  const m = Modal.open({ title: 'Atur tampilan dashboard', body: `<p class="small muted">Centang informasi yang ingin ditampilkan. Pilihan disimpan untuk akun Anda.</p>${WIDGETS.map(([k, l]) => `<label class="chk" style="display:flex"><input type="checkbox" data-w="${k}" ${w[k] === false ? '' : 'checked'}> ${esc(l)}</label>`).join('')}`,
    foot: `<button class="btn" id="w-reset">Kembalikan ke bawaan</button><button class="btn pri" id="w-ok">Terapkan</button>` });
  $('#w-reset', m.el).onclick = () => { S.pref.widgets = null; m.close(); rerender(); quiet(api('apiSavePref', S.pref)); };
  $('#w-ok', m.el).onclick = () => { const o = {}; $$('[data-w]', m.el).forEach(c => o[c.dataset.w] = c.checked); S.pref.widgets = o; m.close(); rerender(); quiet(api('apiSavePref', S.pref)); };
}
function riskPopover(id) {
  const r = D.risiko[id]; if (!r) return;
  const per = dashData().per, cur = curScore(r, per, S.ui.dash && S.ui.dash.proses);
  const mits = (D.mitBy[id] || []).filter(aktif), irus = (D.iruBy[id] || []).filter(aktif);
  const m = Modal.open({ title: 'Risiko ' + r.nomor, body: `<p class="b">${esc(r.pernyataan)}</p><dl class="kv"><dt>Unit kerja</dt><dd>${esc(unitFull(r.id_unit_kerja))}</dd><dt>Arah</dt><dd>${r.arah === 'UPSIDE' ? '● Upside' : '★ Downside'}</dd>
    <dt>Besaran</dt><dd>Awal ${lvlBadge(r.skor)} → Terkini ${lvlBadge(cur.skor)} ${cur.periode ? '<span class="small muted">(' + fmtPeriode(cur.periode) + ')</span>' : ''} → Target ${lvlBadge(r.skor_target)}</dd>
    <dt>Mitigasi</dt><dd>${mits.length ? mits.map(x => '• ' + esc(x.rencana_aksi)).join('<br>') : '–'}</dd><dt>IRU</dt><dd>${irus.length ? irus.map(i => { const d = lastIru(i, per); return esc(i.kode + ' ' + i.nama) + ' ' + (d ? pill(d.status || 'NA', d.status ? undefined : 'N/A') : '<span class="muted small">belum ada data</span>'); }).join('<br>') : '–'}</dd></dl>`,
    foot: `<button class="btn" data-close>Tutup</button><button class="btn pri" id="rp-go">Lihat detail</button>` });
  $('#rp-go', m.el).onclick = () => { m.close(); go('risikoDetail', { id }); };
}

/* ---------- Persetujuan Saya ---------- */
VIEWS.persetujuan = {
  title: 'Persetujuan Saya',
  render() {
    const tab = S.ui.pjTab || 'tunggu';
    const lists = { tunggu: myQueue(), saya: S.data.pengajuan.filter(p => p.pengaju === S.me.id), semua: S.data.pengajuan };
    const rows = () => (S.ui.pjTab === 'saya' ? lists.saya : S.ui.pjTab === 'semua' ? lists.semua : lists.tunggu).slice().sort(by('diubah_pada', -1));
    return pageHead('Persetujuan Saya', 'Pengajuan risiko, Manual IRU, dan pemantauan bulanan.') + `<div class="card"><div class="tabs" role="tablist">${[['tunggu', 'Menunggu tindakan saya'], ['saya', 'Pengajuan saya'], ['semua', 'Riwayat (cakupan saya)']].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${l}<span class="cnt">${lists[k].length}</span></button>`).join('')}</div>` +
      table('pj', { rows, exportName: 'Persetujuan', onRow: id => go('review', { id }), ph: 'Cari pengajuan…', sort: 'diubah_pada', dir: -1,
        filters: [{ k: 'jenis_objek', l: 'Jenis', opts: [['risiko', 'Risiko'], ['iru', 'Manual IRU'], ['pemantauan', 'Pemantauan']] }, { k: 'status', l: 'Status', opts: Object.keys(STAGE_STATUS).map(k => [STAGE_STATUS[k], STATUS_INFO[STAGE_STATUS[k]][0]]).concat([['DISETUJUI', 'Disetujui'], ['DIKEMBALIKAN', 'Dikembalikan'], ['DITOLAK', 'Ditolak']]) }],
        cols: [{ k: 'jenis_objek', l: 'Jenis', v: r => esc({ risiko: 'Risiko', iru: 'Manual IRU', pemantauan: 'Pemantauan' }[r.jenis_objek]) },
          { k: 'label', l: 'Objek', cls: 'full', v: r => `<span class="clamp">${esc(r.label)}</span>` }, { k: 'id_unit_kerja', l: 'Unit', v: r => esc(unitName(r.id_unit_kerja)), t: r => unitName(r.id_unit_kerja) },
          { k: 'pengaju', l: 'Pengaju', v: r => esc(userName(r.pengaju)), t: r => userName(r.pengaju) }, { k: 'status', l: 'Status', v: r => pill(r.status), t: r => (STATUS_INFO[r.status] || [r.status])[0] },
          { k: 'diubah_pada', l: 'Diperbarui', v: r => `<span class="nowrap">${ago(r.diubah_pada)}</span>`, t: r => r.diubah_pada },
          { k: 'aksi', l: '', sort: false, x: false, v: r => canAct(r) ? `<button class="btn sm pri" onclick="go('review',{id:'${r.id}'})">Tinjau</button>` : '' }] }) + '</div>';
  },
  after() { $$('[data-tab]').forEach(b => b.onclick = () => { S.ui.pjTab = b.dataset.tab; rerender(); }); tableMount('pj'); }
};

/* ---------- Tinjau pengajuan ---------- */
const FIELD_LABEL = { pernyataan: 'Pernyataan/kejadian risiko', id_sasaran: 'Sasaran strategis', id_unit_kerja: 'Unit kerja', arah: 'Arah risiko', terkait_iku: 'Terkait IKU', id_iku: 'IKU', id_kategori: 'Kategori', id_area: 'Area dampak',
  id_pemilik: 'Pemilik proses bisnis', pengendalian: 'Pengendalian berjalan', penyebab: 'Penyebab', dampak: 'Dampak', lk: 'Kemungkinan awal', ld: 'Dampak awal', skor: 'Besaran awal', ket_lk: 'Penjelasan kemungkinan', ket_ld: 'Penjelasan dampak',
  lk_target: 'Kemungkinan target', ld_target: 'Dampak target', skor_target: 'Residual harapan', periode_penetapan: 'Periode penetapan', gejala: 'Gejala', analisis_kemungkinan: 'Analisis kemungkinan', analisis_dampak: 'Analisis dampak',
  akar_masalah: 'Akar masalah', rekomendasi: 'Rekomendasi mitigasi', nama_rencana_aksi: 'Nama rencana aksi', target_selesai: 'Target penyelesaian', id_unit_pj: 'Unit penanggung jawab',
  kode: 'Kode', nama: 'Nama IRU', deskripsi: 'Deskripsi', formula: 'Formula', satuan: 'Satuan', konsolidasi: 'Konsolidasi periode', polarisasi: 'Polarisasi', batas_bawah: 'Batas bawah', batas_aman_bawah: 'Batas aman (bawah)',
  batas_aman_atas: 'Batas aman (atas)', batas_atas: 'Batas atas', periode_pelaporan: 'Periode pelaporan', unit_penyedia: 'Unit penyedia data', sumber_data: 'Sumber data',
  periode: 'Periode', ket_perubahan: 'Penjelasan perubahan', tren: 'Tren bulan berikutnya', dasar_tren: 'Dasar tren', proyeksi: 'Keterangan tren', rencana: 'Rencana periode berikutnya', progres: 'Progres (%)', kesesuaian: 'Kesesuaian jadwal & output', kendala: 'Kendala' };
const FIELDS_OF = {
  risiko: r => r.jenis === 'KINERJA' ? ['pernyataan', 'id_sasaran', 'id_unit_kerja', 'arah', 'terkait_iku', 'id_iku', 'id_kategori', 'id_area', 'id_pemilik', 'pengendalian', 'penyebab', 'dampak', 'lk', 'ld', 'skor', 'ket_lk', 'ket_ld', 'lk_target', 'ld_target', 'skor_target']
    : ['pernyataan', 'id_sasaran', 'periode_penetapan', 'gejala', 'analisis_kemungkinan', 'analisis_dampak', 'akar_masalah', 'rekomendasi', 'nama_rencana_aksi', 'target_selesai', 'id_unit_pj'],
  iru: () => ['kode', 'nama', 'deskripsi', 'formula', 'satuan', 'konsolidasi', 'polarisasi', 'batas_bawah', 'batas_aman_bawah', 'batas_aman_atas', 'batas_atas', 'periode_pelaporan', 'id_unit_pj', 'unit_penyedia', 'sumber_data'],
  pemantauan: p => D.risiko[p.id_risiko] && D.risiko[p.id_risiko].jenis === 'KINERJA' ? ['periode', 'lk', 'ld', 'skor', 'ket_perubahan', 'tren', 'dasar_tren', 'proyeksi', 'rencana', 'kendala'] : ['periode', 'progres', 'kesesuaian', 'kendala', 'rencana', 'ket_perubahan']
};
function fieldVal(k, v) {
  if (v === '' || v === null || v === undefined) return '<span class="muted">–</span>';
  if (/^id_(sasaran)$/.test(k)) return esc(D.sasaran[v] ? D.sasaran[v].nomor + '. ' + D.sasaran[v].nama : v);
  if (k === 'id_iku') return esc(D.iku[v] ? D.iku[v].kode + ' ' + D.iku[v].nama : v);
  if (k === 'id_unit_kerja' || k === 'id_unit_pj') return esc(unitFull(v));
  if (k === 'id_pemilik') return esc(D.pemilik[v] ? D.pemilik[v].nama : v);
  if (k === 'id_kategori' || k === 'id_area') return esc(refName(v));
  if (k === 'skor' || k === 'skor_target') return lvlBadge(v) + ' ' + esc(lvlText(v));
  if (k === 'periode') return esc(fmtPeriode(v));
  if (k === 'target_selesai') return fmtDate(v);
  return nl2br(v);
}
function objectKv(jenis, o, snap) {
  return `<dl class="kv">${FIELDS_OF[jenis](o).map(k => { const ch = snap && String(snap[k] ?? '') !== String(o[k] ?? ''); return `<dt>${esc(FIELD_LABEL[k] || k)}</dt><dd>${ch ? `<span class="diff" title="Berubah dari versi disetujui">${fieldVal(k, o[k])}</span><div class="small muted">Sebelumnya: ${fieldVal(k, snap[k])}</div>` : fieldVal(k, o[k])}</dd>`; }).join('')}</dl>`;
}
VIEWS.review = {
  title: 'Tinjau Pengajuan',
  render({ id }) {
    const pj = D.pengajuan[id];
    if (!pj) return pageHead('Tinjau Pengajuan', '', '', 'Kembali') + `<div class="card">${emptyState('Pengajuan tidak ditemukan atau di luar cakupan Anda.')}</div>`;
    const o = D[pj.jenis_objek][pj.id_objek];
    let snap = null; try { snap = o && o.data_disetujui && o.status_persetujuan !== 'DISETUJUI' ? JSON.parse(o.data_disetujui) : null; } catch (e) { }
    const rute = JSON.parse(pj.rute || '[]'), st = pjStage(pj), kap = canAct(pj);
    const hist = (D.rwBy[pj.id] || []).slice().sort(by('waktu'));
    let extra = '';
    if (pj.jenis_objek === 'pemantauan' && o) {
      const mits = (D.mitBy[o.id_risiko] || []).filter(aktif), irus = (D.iruBy[o.id_risiko] || []).filter(aktif);
      extra = `<h3 style="margin:18px 0 8px">Realisasi mitigasi</h3>${mits.length ? `<div class="twrap"><table class="t"><thead><tr><th>Rencana aksi</th><th>Status</th><th class="num">Progres</th><th>Output</th></tr></thead><tbody>${mits.map(m => { const x = (D.realBy[m.id] || []).find(y => y.periode === o.periode); return `<tr><td>${esc(m.rencana_aksi)}</td><td>${x ? pill(x.status) : '–'}</td><td class="num">${x ? x.progres + '%' : '–'}</td><td>${x ? esc(x.realisasi_output) : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted small">–</p>'}
        <h3 style="margin:18px 0 8px">Nilai IRU</h3>${irus.length ? irus.map(i => { const d = (D.diBy[i.id] || []).find(y => y.periode === o.periode); return `<div class="kv-row"><span>${esc(i.kode + ' ' + i.nama)}</span><span>${d ? esc(d.nilai) + ' ' + esc(i.satuan) + ' ' + (d.status ? pill(d.status) : pill('', 'N/A')) : '–'}</span></div>`; }).join('') : '<p class="muted small">–</p>'}`;
    }
    const risk = pj.jenis_objek === 'risiko' ? o : o && D.risiko[o.id_risiko];
    return pageHead(pj.label, `${pill(pj.status)} · Diajukan ${esc(userName(pj.pengaju))} (${esc(ROLE[pj.peran_pengaju] || '')}) · ${fmtDate(pj.dibuat_pada, true)}`, risk ? `<button class="btn" onclick="go('risikoDetail',{id:'${risk.id}'})">${ic('eye')} Buka risiko</button>` : '', 'Kembali') +
      `<div class="g"><section class="card c7">${snap ? `<div class="alert a-info">${ic('info')}<div>Revisi atas data yang sudah disetujui. Bagian yang berubah ditandai; versi lama tetap berlaku sampai revisi disetujui.</div></div>` : ''}
      ${o ? objectKv(pj.jenis_objek, o, snap) : emptyState('Objek tidak tersedia.')}${extra}
      ${pj.jenis_objek === 'pemantauan' && o && ['PPB', 'ADMINISTRATOR', 'KOORDINATOR', 'SUB_MANAJER', 'MANAJER', 'SUPER_ADMIN'].includes(S.role) && !(S.fitur && S.fitur.pemantauanAi === false) ? `<div class="rv-ai"><div class="row" style="gap:10px"><img data-kira-avatar src="${attr(kiraAvatar())}" alt="" class="ai-pm-av"><div style="margin-right:auto"><b>Analisis ${esc(KIRA.nama)} untuk pemeriksa</b><div class="small muted">Anomali, tren & nilai IRU sebelumnya, perbandingan tahun lalu, LED, dan pertanyaan klarifikasi.</div></div><button class="btn sm pri" id="rv-ai">${ic('sparkle', 'sm')} Analisis AI</button></div><div id="rv-ai-out" aria-live="polite"></div></div>` : ''}</section>
      <section class="card c5"><h2 style="margin-bottom:10px">Alur persetujuan</h2><div class="route">${rute.map((s, i) => `<span class="${i < Number(pj.tahap) || pj.status === 'DISETUJUI' ? 'done' : (i === Number(pj.tahap) && st ? 'cur' : '')}">${esc(STAGE_LABEL[s])}</span>`).join('<span aria-hidden="true">›</span>') || '<span class="done">Langsung disetujui</span>'}</div>
        <h3 style="margin:16px 0 8px">Riwayat</h3><ul class="timeline">${hist.map((h, i) => `<li class="${i === hist.length - 1 ? 'cur' : ''}"><b>${esc(AKSI_LABEL[h.aksi] || h.aksi)}</b> · ${esc(userName(h.pelaku))}${h.kapasitas === 'PLH' ? ' <span class="pill p-gold">Plh./Plt.</span>' : ''}<br><span class="small muted">${fmtDate(h.waktu, true)}</span>${h.catatan ? `<div class="small" style="margin-top:4px;white-space:pre-wrap">“${esc(h.catatan)}”</div>` : ''}</li>`).join('')}</ul>
        ${kap ? `<div class="alert a-warn" style="margin-top:12px">${ic('info')}<div>Anda bertindak pada tahap <b>${esc(STAGE_LABEL[st])}</b>${kap === 'PLH' ? ' sebagai <b>Plh./Plt. PPB</b>' : ''}.</div></div>
          <div class="row"><button class="btn pri" id="rv-ok">${ic('check')} ${{ PPB: 'Setujui', ADMIN: 'Validasi', KOORD: 'Teruskan', FINAL: 'Setujui Final' }[st]}</button><button class="btn" id="rv-back">${ic('undo')} Kembalikan</button>${['PPB', 'FINAL'].includes(st) ? `<button class="btn danger" id="rv-no">${ic('x')} Tolak</button>` : ''}</div>`
        : `<p class="small muted" style="margin-top:12px">${pj._pending ? 'Menyimpan tindakan Anda…' : st ? 'Menunggu tindakan ' + esc(STAGE_LABEL[st]) + '.' : 'Pengajuan selesai diproses.'}</p>`}</section></div>`;
  },
  after({ id }) {
    const doAct = async (aksi, btn) => {
      let note = '';
      if (aksi !== 'SETUJUI') { note = await confirmBox({ title: aksi === 'TOLAK' ? 'Tolak pengajuan' : 'Kembalikan untuk perbaikan', message: aksi === 'TOLAK' ? 'Penolakan mengakhiri pengajuan ini.' : 'Pengaju dapat memperbaiki lalu mengajukan ulang dari tahap awal.', ok: aksi === 'TOLAK' ? 'Tolak' : 'Kembalikan', danger: aksi === 'TOLAK', input: { label: aksi === 'TOLAK' ? 'Alasan penolakan' : 'Catatan perbaikan', required: true } }); if (!note) return; }
      const pj = D.pengajuan[id];
      // Optimistic: perbarui status secara lokal; server memvalidasi & mengembalikan data final.
      await optimistic({ table: 'pengajuan', local: { id, status: '…', _pending: true }, call: () => api('apiAction', id, aksi, note),
        after: r => { merge('pengajuan', r.pengajuan); merge(pj.jenis_objek, r.objek); merge('riwayat', r.riwayat); }, okMsg: aksi === 'SETUJUI' ? 'Tindakan tercatat.' : (aksi === 'TOLAK' ? 'Pengajuan ditolak.' : 'Pengajuan dikembalikan.') }).catch(() => { });
    };
    const b1 = $('#rv-ok'), b2 = $('#rv-back'), b3 = $('#rv-no');
    const ra = $('#rv-ai'); if (ra) ra.onclick = e => { const pj = D.pengajuan[id], o = D.pemantauan[pj.id_objek]; mintaAiPemantauan(e.currentTarget, 'tinjau', o.id_risiko, o.periode, null); };
    if (b1) b1.onclick = e => doAct('SETUJUI', e.currentTarget); if (b2) b2.onclick = e => doAct('KEMBALIKAN', e.currentTarget); if (b3) b3.onclick = e => doAct('TOLAK', e.currentTarget);
  }
};
/** Ajukan objek (risiko/iru/pemantauan) ke alur persetujuan. */
async function submitObj(jenis, id, btn) {
  const ok = await confirmBox({ title: 'Ajukan untuk persetujuan', message: `Rute: <b>${rutePersetujuan(S.role, S.tingkat).map(s => STAGE_LABEL[s]).join(' → ') || 'langsung disetujui (' + esc(ROLE[S.role]) + ')'}</b>. Selama diproses, data terkunci.`, ok: 'Ajukan' });
  if (!ok) return;
  const r = await act(btn, () => api('apiSubmit', jenis, id));
  merge(jenis, r.objek); merge('pengajuan', r.pengajuan); merge('riwayat', r.riwayat); reindex(); rerender(); renderNavBadges(); renderActivity();
  toast(r.pengajuan.status === 'DISETUJUI' ? 'Langsung disetujui.' : 'Pengajuan dikirim ke ' + STAGE_LABEL[JSON.parse(r.pengajuan.rute)[0]] + '.', 'success');
}

/* ===== 06_risk.js ===== */
/* =====================================================================
 * PIAGAM, DAFTAR RISIKO, FORMULIR RISIKO, MITIGASI & IRU
 * ===================================================================== */
async function saveEnt(entity, rec, btn, msg) {
  const r = await act(btn, () => api('apiSave', entity, rec), msg || 'Tersimpan.');
  merge(entity, r);
  return r;
}
const _mergeRaw = merge;
merge = function (table, rows) {
  if (!table) return;
  if (S.data[table]) return _mergeRaw(table, rows);
  const map = { upr: 'upr', unit_kerja: 'unit_kerja', ref_pemilik_risiko: 'pemilik', pengguna: 'pengguna' };
  if (map[table]) { const arr = S.org[map[table]]; (Array.isArray(rows) ? rows : [rows]).forEach(r => { const i = arr.findIndex(x => x.id === r.id); if (i >= 0) arr[i] = r; else arr.push(r); }); return; }
  const refMap = { ref_kategori: 'kategori', ref_area_dampak: 'area', ref_kemungkinan: 'kemungkinan', ref_dampak: 'dampak', ref_kriteria_dampak: 'kriteria', ref_level_risiko: 'level', ref_matriks: 'matriks', ref_status_mitigasi: 'status_mitigasi', ref_status_iru: 'status_iru', ref_polarisasi: 'polarisasi' };
  if (refMap[table]) { const arr = S.refs[refMap[table]]; (Array.isArray(rows) ? rows : [rows]).forEach(r => { const i = arr.findIndex(x => x.id === r.id); if (i >= 0) arr[i] = r; else arr.push(r); }); }
};
async function setActive(entity, id, aktifkan, btn, label) {
  let alasan = '';
  if (!aktifkan) {
    let extra = '';
    if (entity === 'sasaran' || entity === 'risiko') { const im = await quiet(api('apiImpact', entity, id)); if (im) extra = `<br><br>Data terdampak: <b>${entity === 'sasaran' ? im.risiko + ' risiko, ' : ''}${im.mitigasi} mitigasi, ${im.iru} IRU</b>. Riwayat tetap tersimpan; tidak ada penghapusan permanen.`; }
    alasan = await confirmBox({ title: 'Nonaktifkan ' + label, message: 'Data akan dinonaktifkan beserta turunannya.' + extra, ok: 'Nonaktifkan', danger: true, input: { label: 'Alasan', required: true } });
    if (!alasan) return;
  } else if (!await confirmBox({ title: 'Aktifkan ' + label, message: 'Data dan turunan yang ikut dinonaktifkan oleh tindakan sebelumnya akan dipulihkan.', ok: 'Aktifkan' })) return;
  const r = await act(btn, () => api('apiSetActive', entity, id, aktifkan, alasan));
  Object.keys(r.changed).forEach(t => merge(t, r.changed[t])); reindex(); rerender(); toast(r ? (aktifkan ? 'Diaktifkan' : 'Dinonaktifkan') + ` (${r.count} data).` : '', 'success');
}

/* ---------- Piagam ---------- */
VIEWS.piagam = {
  title: 'Piagam Risiko',
  render() {
    const rows = () => S.data.piagam.slice();
    const noSigned = S.data.piagam.filter(p => aktif(p) && p.status === 'DRAF' && !(D.berkasBy[p.id] || []).length && canEditScope(p.id_upr, S.me.id_unit_kerja));
    const jan = todayWIT().slice(5) <= '01-31' && !S.data.piagam.some(p => String(p.tahun) === todayWIT().slice(0, 4) && p.status === 'BERLAKU' && p.id_upr === S.me.id_upr);
    return pageHead('Piagam Risiko', 'Wadah tahunan sasaran, IKU, risiko, mitigasi, dan IRU.', has('piagam.kelola') && !isUnitRole() ? `<button class="btn pri" id="pg-new">${ic('plus')} Buat Piagam</button>` : '') +
      (noSigned.length ? `<div class="alert a-warn">${ic('alert')}<div>Piagam bertanda tangan belum diunggah: ${noSigned.map(p => `<b>${esc(p.nomor)}</b>`).join(', ')}.</div></div>` : '') +
      (jan ? `<div class="alert a-info">${ic('clock')}<div>Piagam awal tahun ditetapkan paling lambat 31 Januari.</div></div>` : '') +
      `<div class="card">${table('pg', { rows, onRow: id => go('piagamDetail', { id }), exportName: 'Piagam_Risiko', sort: 'tahun', dir: -1,
        filters: [{ k: 'tahun', l: 'Tahun', opts: [...new Set(S.data.piagam.map(p => p.tahun))].sort().reverse().map(y => [y, y]) }, { k: 'id_upr', l: 'Unit', opts: S.org.upr.filter(u => S.data.piagam.some(p => p.id_upr === u.id)).map(u => [u.id, u.kode]) }, { k: 'status', l: 'Status', opts: [['DRAF', 'Draf'], ['BERLAKU', 'Berlaku'], ['DIGANTIKAN', 'Digantikan']] }],
        cols: [{ k: 'nomor', l: 'Nomor', v: r => `<b>${esc(r.nomor)}</b>${r._pending ? ' <span class="small muted">menyimpan…</span>' : ''}` }, { k: 'tahun', l: 'Tahun' }, { k: 'id_upr', l: 'Unit', v: r => esc(uprName(r.id_upr)), t: r => uprName(r.id_upr) },
          { k: 'adendum_ke', l: 'Adendum', v: r => Number(r.adendum_ke) ? 'Ke-' + r.adendum_ke : '–' }, { k: 'status', l: 'Status', v: r => pill(r.status) + (aktif(r) ? '' : ' ' + pill('TIDAK')), t: r => STATUS_INFO[r.status][0] },
          { k: 'berkas', l: 'Bertanda tangan', sort: false, v: r => (D.berkasBy[r.id] || []).length ? pill('SELESAI', 'Terunggah') : pill('TERTUNDA', 'Belum'), t: r => (D.berkasBy[r.id] || []).length ? 'Terunggah' : 'Belum' },
          { k: 'n', l: 'Risiko', cls: 'num', v: r => S.data.risiko.filter(x => x.id_piagam === r.id && aktif(x)).length, t: r => S.data.risiko.filter(x => x.id_piagam === r.id && aktif(x)).length }] })}</div>`;
  },
  after() { tableMount('pg'); const b = $('#pg-new'); if (b) b.onclick = () => piagamForm(); }
};
function piagamForm(p) {
  const uprs = isSA() ? S.org.upr.filter(aktif) : S.org.upr.filter(u => u.id === S.me.id_upr);
  const m = Modal.open({ title: p ? 'Ubah Piagam' : 'Buat Piagam Risiko', size: 'wide', body: `<form novalidate id="pgf"><div class="grid2">${F.sel('id_upr', 'Unit pemilik risiko', uprs.map(u => [u.id, u.nama]), p ? p.id_upr : (uprs[0] || {}).id, { req: true, ro: !!p })}
    ${F.text('tahun', 'Tahun', p ? p.tahun : todayWIT().slice(0, 4), { req: true, type: 'number', attrs: 'min="2020" max="2100"', ro: p && p.status !== 'DRAF' })}
    ${F.text('nomor', 'Nomor piagam', p ? p.nomor : '', { req: true, ph: 'mis. 32/BC/2026', ro: p && p.status !== 'DRAF' })}${F.text('tanggal', 'Tanggal', p ? p.tanggal : '', { type: 'date' })}
    ${F.text('tempat', 'Tempat penandatanganan', p ? p.tempat : (D.upr[S.me.id_upr] || {}).kota || '')}</div>
    <h3 style="margin:6px 0 10px">Penanda tangan (pimpinan UPR)</h3><div class="grid3">${F.text('penanda_nama', 'Nama', p ? p.penanda_nama : '')}${F.text('penanda_jabatan', 'Jabatan', p ? p.penanda_jabatan : '')}${F.text('penanda_nip', 'NIP', p ? p.penanda_nip : '')}</div>
    <h3 style="margin:6px 0 10px">Atasan (Pernyataan Komitmen)</h3><div class="grid3">${F.text('atasan_nama', 'Nama', p ? p.atasan_nama : '')}${F.text('atasan_jabatan', 'Jabatan', p ? p.atasan_jabatan : '')}${F.text('atasan_nip', 'NIP', p ? p.atasan_nip : '')}</div></form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="pgf-ok">Simpan</button>` });
  $('#pgf-ok', m.el).onclick = async e => {
    const f = $('#pgf', m.el); if (!F.check(f)) return;
    const v = Object.assign(p ? { id: p.id, versi: p.versi } : {}, F.read(f)); if (p) v.id_upr = p.id_upr;
    const r = await saveEnt('piagam', v, e.currentTarget, 'Piagam tersimpan.').catch(() => null); if (!r) return;
    reindex(); m.close(); if (!p) { S.ui.piagam = r.id; go('piagamDetail', { id: r.id }); } else rerender();
  };
}
VIEWS.piagamDetail = {
  title: p => 'Detail Piagam',
  render({ id, tab }) {
    const p = D.piagam[id]; if (!p) return pageHead('Piagam', '', '', 'Kembali') + `<div class="card">${emptyState('Piagam tidak ditemukan.')}</div>`;
    tab = tab || S.ui.pgTab || 'ringkas';
    const can = canManageUpr(p.id_upr) && has('piagam.kelola');
    const sas = S.data.sasaran.filter(s => s.id_piagam === id).sort(by(s => Number(s.nomor)));
    const ikus = S.data.iku.filter(s => s.id_piagam === id);
    const rs = S.data.risiko.filter(r => r.id_piagam === id && aktif(r));
    const files = (D.berkasBy[id] || []).filter(b => b.jenis === 'PIAGAM').sort(by('versi_berkas', -1));
    const chain = []; let cur = p; while (cur) { chain.unshift(cur); cur = cur.id_asal ? D.piagam[cur.id_asal] : null; }
    S.data.piagam.filter(x => x.id_asal === id).forEach(x => chain.push(x));
    const T = [['ringkas', 'Ringkasan'], ['konteks', 'Konteks'], ['sasaran', 'Sasaran Strategis', sas.filter(aktif).length], ['iku', 'IKU', ikus.filter(aktif).length], ['risiko', 'Risiko', rs.length], ['berkas', 'Berkas', files.length], ['adendum', 'Riwayat Adendum', chain.length]];
    let body = '';
    if (tab === 'ringkas') body = `<dl class="kv"><dt>Unit pemilik risiko</dt><dd>${esc(uprName(p.id_upr))}</dd><dt>Tahun</dt><dd>${esc(p.tahun)}</dd><dt>Nomor</dt><dd>${esc(p.nomor)}${Number(p.adendum_ke) ? ' (adendum ke-' + p.adendum_ke + ')' : ''}</dd>
        <dt>Status</dt><dd>${pill(p.status)}</dd><dt>Tempat, tanggal</dt><dd>${esc(p.tempat || '–')}, ${fmtDate(p.tanggal)}</dd><dt>Penanda tangan</dt><dd>${esc(p.penanda_nama || '–')} — ${esc(p.penanda_jabatan || '')}</dd><dt>Atasan</dt><dd>${esc(p.atasan_nama || '–')} — ${esc(p.atasan_jabatan || '')}</dd>
        <dt>Isi</dt><dd>${sas.filter(aktif).length} sasaran · ${rs.filter(r => r.jenis === 'KINERJA').length} risiko kinerja · ${rs.filter(r => r.jenis === 'INSIDENTIL').length} risiko insidentil</dd></dl>
        ${p.status !== 'DRAF' ? `<div class="alert a-info" style="margin-top:14px">${ic('lock')}<div>Piagam sudah berlaku. Sasaran, kejadian risiko, besaran awal, dan residual harapan terkunci; perubahan dilakukan melalui <b>adendum</b>. Risiko insidentil tetap dapat ditambahkan.</div></div>` : `<div class="alert a-warn" style="margin-top:14px">${ic('info')}<div>Setelah seluruh isi disetujui, cetak draf, tandatangani manual, lalu unggah PDF bertanda tangan agar piagam <b>berlaku</b>.</div></div>`}`;
    if (tab === 'konteks') body = `<form id="ctxf" novalidate>${F.area('konteks', 'Konteks manajemen risiko', p.konteks, { rows: 10, ro: !can, hint: 'Ruang lingkup, periode, sasaran, pemangku kepentingan, dan struktur UPR (dokumen pendukung sesuai KMK).' })}${can ? `<button type="button" class="btn pri" id="ctx-ok">Simpan konteks</button>` : ''}</form>`;
    if (tab === 'sasaran') body = `${can ? `<div class="row" style="margin-bottom:10px"><button class="btn pri sm" id="s-new" ${p.status !== 'DRAF' ? 'disabled title="Melalui adendum"' : ''}>${ic('plus', 'sm')} Tambah sasaran</button></div>` : ''}
      <div class="twrap"><table class="t cards"><thead><tr><th>No.</th><th>Kode</th><th>Sasaran strategis</th><th class="num">Risiko</th><th>Status</th><th></th></tr></thead><tbody>${sas.map(s => `<tr><td data-l="No.">${esc(s.nomor)}</td><td data-l="Kode">${esc(s.kode)}</td><td data-l="Sasaran" class="full">${esc(s.nama)}</td><td class="num" data-l="Risiko">${rs.filter(r => r.id_sasaran === s.id).length}</td><td data-l="Status">${pill(s.status_aktif)}</td>
        <td data-l="">${can ? `<button class="btn sm" data-es="${s.id}">${ic('edit', 'sm')} Ubah</button> <button class="btn sm ${aktif(s) ? 'danger' : ''}" data-as="${s.id}">${aktif(s) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="6">${emptyState('Belum ada sasaran strategis.')}</td></tr>`}</tbody></table></div>`;
    if (tab === 'iku') body = `${can ? `<div class="row" style="margin-bottom:10px"><button class="btn pri sm" id="k-new">${ic('plus', 'sm')} Tambah IKU/proses bisnis</button></div>` : ''}
      <div class="twrap"><table class="t cards"><thead><tr><th>Kode</th><th>Nama IKU/proses bisnis</th><th>Sasaran</th><th>Status</th><th></th></tr></thead><tbody>${ikus.map(k => `<tr><td data-l="Kode">${esc(k.kode)}</td><td data-l="Nama" class="full">${esc(k.nama)}</td><td data-l="Sasaran">${esc(D.sasaran[k.id_sasaran] ? D.sasaran[k.id_sasaran].nomor + '. ' + D.sasaran[k.id_sasaran].nama : '–')}</td><td data-l="Status">${pill(k.status_aktif)}</td>
        <td>${can ? `<button class="btn sm" data-ek="${k.id}">${ic('edit', 'sm')} Ubah</button> <button class="btn sm" data-ak="${k.id}">${aktif(k) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5">${emptyState('Belum ada IKU.')}</td></tr>`}</tbody></table></div>`;
    if (tab === 'risiko') body = `<p class="small muted">${rs.length} risiko aktif.</p><div class="row"><button class="btn" onclick="S.ui.piagam='${id}';go('risiko')">${ic('list')} Buka Daftar Risiko piagam ini</button></div>`;
    if (tab === 'berkas') body = `<div class="row" style="margin-bottom:12px">${has('piagam.unggah') && canEditScope(p.id_upr, S.me.id_unit_kerja || '') || (has('piagam.unggah') && p.id_upr === S.me.id_upr) ? `<button class="btn pri" id="pg-up">${ic('ul')} Unggah PDF bertanda tangan</button>` : ''}<span class="small muted">PDF, maksimal ${esc(S.settings.ukuran_mb)} MB. Unggahan pengganti disimpan sebagai versi baru.</span></div>
      ${files.length ? files.map(b => `<div class="kv-row"><span>${ic('file', 'sm')} ${esc(b.nama_file)} <span class="small muted">versi ${b.versi_berkas} · ${fmtNum(b.ukuran / 1024)} KB · ${esc(userName(b.dibuat_oleh))} · ${fmtDate(b.dibuat_pada, true)}</span></span><button class="btn sm" data-pv="${b.id}">${ic('eye', 'sm')} Lihat</button></div>`).join('') : emptyState('Piagam bertanda tangan belum diunggah.', 'ul')}`;
    if (tab === 'adendum') body = `<ul class="timeline">${chain.map(x => `<li class="${x.id === id ? 'cur' : ''}"><b>${esc(x.nomor)}</b> ${pill(x.status)} ${x.id !== id ? `<button class="btn sm ghost" onclick="go('piagamDetail',{id:'${x.id}'})">Buka</button>` : '<span class="small muted">(sedang dilihat)</span>'}<br><span class="small muted">${Number(x.adendum_ke) ? 'Adendum ke-' + x.adendum_ke : 'Piagam awal'} · ${fmtDate(x.dibuat_pada)}</span></li>`).join('')}</ul>`;
    const acts = `${can ? `<button class="btn" id="pg-edit">${ic('edit')} Ubah</button>` : ''}<button class="btn" onclick="S.ui.lap={jenis:'piagam',piagam:'${id}'};go('laporan')">${ic('print')} Cetak draf</button>${can && p.status === 'BERLAKU' ? `<button class="btn gold" id="pg-ad">${ic('copy')} Buat adendum</button>` : ''}`;
    return pageHead('Piagam ' + p.nomor, `${esc(uprName(p.id_upr))} · Tahun ${esc(p.tahun)} ${pill(p.status)}`, acts, 'Piagam Risiko') +
      (p.status === 'DRAF' && !files.length ? `<div class="alert a-warn">${ic('alert')}<div>Piagam bertanda tangan belum diunggah.</div></div>` : '') +
      `<div class="card"><div class="tabs" role="tablist">${T.map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-t="${t[0]}">${esc(t[1])}${t[2] !== undefined ? `<span class="cnt">${t[2]}</span>` : ''}</button>`).join('')}</div>${body}</div>`;
  },
  after({ id }) {
    const p = D.piagam[id]; if (!p) return;
    $$('[data-t]').forEach(b => b.onclick = () => { S.ui.pgTab = b.dataset.t; R.params = { id, tab: b.dataset.t }; rerender(); });
    const e = $('#pg-edit'); if (e) e.onclick = () => piagamForm(p);
    const ad = $('#pg-ad'); if (ad) ad.onclick = async ev => {
      const nomor = await confirmBox({ title: 'Buat adendum', message: 'Seluruh isi piagam disalin ke piagam baru bernomor adendum. Piagam lama tetap berlaku sampai adendum bertanda tangan diunggah.', ok: 'Buat adendum', input: { label: 'Nomor adendum (format KMK: Nomor urut-A' + ((Number(p.adendum_ke) || 0) + 1) + '/Kode UPR di atas/Tahun)', required: true } });
      if (!nomor) return;
      const r = await act(ev.currentTarget, () => api('apiCreateAddendum', id, { nomor }), 'Adendum dibuat.');
      Object.keys(r).forEach(t => merge(t, r[t])); reindex(); S.ui.piagam = r.piagam[0].id; go('piagamDetail', { id: r.piagam[0].id });
    };
    const c = $('#ctx-ok'); if (c) c.onclick = async ev => { const v = F.read($('#ctxf')); await saveEnt('piagam', Object.assign({}, p, { konteks: v.konteks }), ev.currentTarget, 'Konteks tersimpan.'); reindex(); };
    const sn = $('#s-new'); if (sn) sn.onclick = () => sasaranForm(p);
    $$('[data-es]').forEach(b => b.onclick = () => sasaranForm(p, D.sasaran[b.dataset.es]));
    $$('[data-as]').forEach(b => b.onclick = () => setActive('sasaran', b.dataset.as, !aktif(D.sasaran[b.dataset.as]), b, 'sasaran'));
    const kn = $('#k-new'); if (kn) kn.onclick = () => ikuForm(p);
    $$('[data-ek]').forEach(b => b.onclick = () => ikuForm(p, D.iku[b.dataset.ek]));
    $$('[data-ak]').forEach(b => b.onclick = () => setActive('iku', b.dataset.ak, !aktif(D.iku[b.dataset.ak]), b, 'IKU'));
    const up = $('#pg-up'); if (up) up.onclick = ev => pickAndUpload({ jenis: 'PIAGAM', id_ref: id, accept: 'application/pdf', btn: ev.currentTarget, onDone: r => { merge('berkas', r.berkas); merge('piagam', r.piagam); reindex(); rerender(); } });
    $$('[data-pv]').forEach(b => b.onclick = () => previewFile(b.dataset.pv, b));
  }
};
function sasaranForm(p, s) {
  const next = Math.max(0, ...S.data.sasaran.filter(x => x.id_piagam === p.id).map(x => Number(x.nomor))) + 1;
  const m = Modal.open({ title: s ? 'Ubah sasaran strategis' : 'Tambah sasaran strategis', body: `<form id="sf" novalidate><div class="grid2">${F.text('nomor', 'Nomor sasaran', s ? s.nomor : next, { req: true, type: 'number', attrs: 'min="1"' })}${F.text('kode', 'Kode sasaran', s ? s.kode : 'SS' + next)}</div>${F.area('nama', 'Nama sasaran', s ? s.nama : '', { req: true })}</form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="sf-ok">Simpan</button>` });
  $('#sf-ok', m.el).onclick = async e => { const f = $('#sf', m.el); if (!F.check(f)) return; const r = await saveEnt('sasaran', Object.assign(s ? { id: s.id, versi: s.versi } : {}, F.read(f), { id_piagam: p.id }), e.currentTarget).catch(() => null); if (r) { reindex(); m.close(); rerender(); } };
}
function ikuForm(p, k) {
  const sas = S.data.sasaran.filter(x => x.id_piagam === p.id && aktif(x)).sort(by(s => Number(s.nomor)));
  const m = Modal.open({ title: k ? 'Ubah IKU' : 'Tambah IKU/proses bisnis', body: `<form id="kf" novalidate>${F.sel('id_sasaran', 'Sasaran strategis terkait', sas.map(s => [s.id, s.nomor + '. ' + s.nama]), k ? k.id_sasaran : '', { req: true })}${F.text('kode', 'Kode IKU/proses bisnis', k ? k.kode : '', { req: true })}${F.area('nama', 'Nama IKU/proses bisnis', k ? k.nama : '', { req: true })}</form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="kf-ok">Simpan</button>` });
  $('#kf-ok', m.el).onclick = async e => { const f = $('#kf', m.el); if (!F.check(f)) return; const r = await saveEnt('iku', Object.assign(k ? { id: k.id, versi: k.versi } : {}, F.read(f), { id_piagam: p.id }), e.currentTarget).catch(() => null); if (r) { reindex(); m.close(); rerender(); } };
}

/* ---------- Daftar Risiko ---------- */
VIEWS.risiko = {
  title: 'Daftar Risiko', ctx: true,
  render() {
    const pg = ctxPiagam();
    if (!pg) return pageHead('Daftar Risiko') + `<div class="card">${emptyState('Belum ada piagam. Buat Piagam Risiko terlebih dahulu.', 'file', `<button class="btn pri" onclick="go('piagam')">Ke Piagam Risiko</button>`)}</div>`;
    const canAdd = has('risiko.tambah') && (canManageUpr(pg.id_upr) || (pg.id_upr === S.me.id_upr && isUnitRole()));
    const sasBerisiko = new Set((S.org && S.org.sasaran_berisiko) || []);       // dari server: seluruh unit kerja UPR (Operator/PPB hanya melihat risiko bidangnya)
    const sasNo = S.data.sasaran.filter(s => s.id_piagam === pg.id && aktif(s) && !sasBerisiko.has(s.id) && !S.data.risiko.some(r => r.id_sasaran === s.id && r.jenis === 'KINERJA' && aktif(r)));
    const rows = () => { const all = S.data.risiko.filter(r => r.id_piagam === pg.id); const pr = prioSort(all.filter(r => r.jenis === 'KINERJA' && aktif(r))); pr.forEach((r, i) => r._prio = i + 1); return all; };
    const lvls = S.refs.level.slice().sort(by('urutan')), bulanOn = store.get('rk-bulan', true);
    return pageHead('Daftar Risiko', `Piagam ${esc(pg.nomor)} · ${esc(uprName(pg.id_upr))} ${pill(pg.status)}`,
      canAdd ? `<button class="btn pri" id="rk-k" ${pg.status !== 'DRAF' ? 'title="Piagam berlaku: tambah risiko kinerja melalui adendum" disabled' : ''}>${ic('plus')} Risiko Kinerja</button><button class="btn" id="rk-i">${ic('plus')} Risiko Insidentil</button>` : '') +
      (sasNo.length ? `<div class="alert a-warn">${ic('alert')}<div>Sasaran yang belum memiliki risiko kinerja di seluruh unit kerja ${esc((D.upr[pg.id_upr] || {}).nama || 'UPR ini')}: ${sasNo.map(s => esc(s.nomor + '. ' + s.nama)).join('; ')}.</div></div>` : '') +
      `<div class="card">${table('rk', { rows, onRow: id => go('risikoDetail', { id }), exportName: 'Daftar_Risiko', sort: '_prio', ph: 'Cari nomor, pernyataan…',
        tools: `<button class="btn sm" id="rk-bln" aria-pressed="${bulanOn}" title="Tampilkan/sembunyikan besaran risiko Januari–Desember">${ic(bulanOn ? 'eyeoff' : 'eye', 'sm')} ${bulanOn ? 'Sembunyikan' : 'Tampilkan'} besaran bulanan</button>`,
        filters: [{ k: 'jenis', l: 'Jenis', opts: [['KINERJA', 'Kinerja'], ['INSIDENTIL', 'Insidentil']] }, { k: 'arah', l: 'Arah', opts: [['DOWNSIDE', 'Downside'], ['UPSIDE', 'Upside']] },
          { k: 'id_unit_kerja', l: 'Unit', opts: S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr).map(u => [u.id, u.kode]) },
          { k: 'lvl', l: 'Level', opts: lvls.map(l => [l.kode, l.nama]).concat([['HOT', 'Tinggi & sangat tinggi']]), get: r => { const l = levelOf(r.skor); return Number(r.skor) >= 16 && (TBL.st.rk.f.lvl === 'HOT') ? 'HOT' : (l ? l.kode : ''); } },
          { k: 'status_persetujuan', l: 'Persetujuan', opts: ['DRAF', 'MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN', 'DISETUJUI', 'DIKEMBALIKAN', 'DITOLAK'].map(s => [s, STATUS_INFO[s][0]]) },
          { k: 'status_aktif', l: 'Aktif', opts: [['YA', 'Aktif'], ['TIDAK', 'Nonaktif']] }],
        cols: [{ k: '_prio', l: 'Prio.', cls: 'num', v: r => r._prio && aktif(r) ? r._prio : '–', s: r => r._prio || 999, t: r => r._prio || '' },
          { k: 'nomor', l: 'No.', v: r => `<b>${esc(r.nomor)}</b>`, s: r => r.nomor.split('.').map(n => n.padStart(3, '0')).join('.') },
          { k: 'pernyataan', l: 'Kejadian risiko', cls: 'full', v: r => `<span class="clamp">${esc(r.pernyataan)}</span><div class="small muted">${esc(D.sasaran[r.id_sasaran] ? 'Sasaran ' + D.sasaran[r.id_sasaran].nomor : '')}${iruIncomplete(r) && aktif(r) ? ' · ' + pill('TERTUNDA', 'IRU belum lengkap') : ''}${!aktif(r) ? ' · ' + pill('TIDAK') : ''}</div>`, t: r => r.pernyataan },
          { k: 'jenis', l: 'Jenis', v: r => esc(r.jenis === 'KINERJA' ? 'Kinerja' : 'Insidentil') + `<div class="small muted">${r.arah === 'UPSIDE' ? '● Upside' : '★ Downside'}</div>`, t: r => r.jenis },
          { k: 'id_unit_kerja', l: 'Unit', v: r => esc(unitName(r.id_unit_kerja)), t: r => unitName(r.id_unit_kerja) },
          { k: 'skor', l: 'Awal', v: r => lvlBadge(r.skor), s: r => Number(r.skor) || 0, t: r => r.skor },
          { k: 'cur', l: 'Terkini', v: r => r.jenis === 'KINERJA' ? lvlBadge(curScore(r, null, false).skor) : '–', s: r => Number(curScore(r, null, false).skor) || 0, t: r => r.jenis === 'KINERJA' ? curScore(r, null, false).skor : '' },
          { k: 'skor_target', l: 'Target', v: r => lvlBadge(r.skor_target), s: r => Number(r.skor_target) || 0, t: r => r.skor_target },
          ...(bulanOn ? kolomBulanan(pg.tahun) : []),
          { k: 'mit', l: 'Penanganan', v: r => { const n = (D.mitBy[r.id] || []).filter(aktif).length; return r.jenis !== 'KINERJA' ? `<span class="small">Rencana aksi</span>${n ? `<div class="small muted">${n} rencana aksi</div>` : ''}` : (needsMit(r) ? pill('DALAM_PROSES', 'Dimitigasi') + `<div class="small ${n ? 'muted' : ''}" ${n ? '' : 'style="color:var(--bad)"'}>${n ? n + ' mitigasi' : 'belum ada mitigasi'}</div>` : pill('', 'Dipantau') + (n ? `<div class="small muted">${n} mitigasi</div>` : '')); }, t: r => r.jenis !== 'KINERJA' ? 'Rencana aksi' : needsMit(r) ? 'Dimitigasi' : 'Dipantau' },
          { k: 'status_persetujuan', l: 'Status', v: r => pill(r.status_persetujuan) + (r.data_disetujui && r.status_persetujuan !== 'DISETUJUI' ? '<div class="small muted">revisi</div>' : ''), t: r => (STATUS_INFO[r.status_persetujuan] || [''])[0] }], cls: bulanOn ? 'lebar' : '' })}</div>`;
  },
  after() { tableMount('rk'); const bl = $('#rk-bln'); if (bl) bl.onclick = () => { store.set('rk-bulan', !store.get('rk-bulan', true)); rerender(); }; const k = $('#rk-k'); if (k) k.onclick = () => go('risikoForm', {}); const i = $('#rk-i'); if (i) i.onclick = () => go('insidentilForm', {}); }
};

/** Kolom besaran risiko Jan–Des (dikelompokkan Q1–Q4) dari pemantauan bulanan tahun piagam. */
const BULAN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function besaranBulan(r, per) {
  if (r.jenis !== 'KINERJA') return null;
  const ps = (D.pmBy[r.id] || []).filter(p => p.periode === per);
  const resmi = ps.map(p => official(p)).find(p => p && p.skor !== '');
  if (resmi) return { skor: resmi.skor, proses: false };
  const proses = ps.find(p => p.skor !== '' && p.status_persetujuan !== 'DITOLAK');
  return proses ? { skor: proses.skor, proses: true } : null;
}
function stripBulanan(r, tahun) {
  if (r.jenis !== 'KINERJA') return '<span class="muted">–</span>';
  return '<div class="bln-strip">' + [0, 1, 2, 3].map(q => `<div><i>Q${q + 1}</i>${[0, 1, 2].map(j => { const m = q * 3 + j, x = besaranBulan(r, tahun + '-' + String(m + 1).padStart(2, '0')); return `<span class="lvl-mini ${x ? 'l' + lvlIdx(x.skor) + (x.proses ? ' proses' : '') : 'kosong'}" title="${BULAN3[m]}">${x ? esc(x.skor) : '·'}</span>`; }).join('')}</div>`).join('') + '</div>';
}
function kolomBulanan(tahun) {
  return [{ k: 'blnhp', l: 'Besaran bulanan', cls: 'full bln-hp', sort: false, x: false, v: r => stripBulanan(r, tahun) }].concat(BULAN3.map((b, i) => {
    const per = tahun + '-' + String(i + 1).padStart(2, '0');
    return { k: 'b' + per, l: b, g: 'Q' + (Math.floor(i / 3) + 1), cls: 'num bln', sort: false,
      v: r => { const x = besaranBulan(r, per); return !x ? '<span class="muted">–</span>' : x.proses ? `<span class="lvl-mini l${lvlIdx(x.skor)} proses" title="Menunggu persetujuan">${esc(x.skor)}</span>` : `<span class="lvl-mini l${lvlIdx(x.skor)}" title="${attr(lvlText(x.skor))}">${esc(x.skor)}</span>`; },
      t: r => { const x = besaranBulan(r, per); return x ? Number(x.skor) : ''; } };
  }));
}

/* ---------- Detail risiko ---------- */
VIEWS.risikoDetail = {
  title: 'Detail Risiko',
  render({ id, tab }) {
    const r = D.risiko[id]; if (!r) return pageHead('Detail Risiko', '', '', 'Kembali') + `<div class="card">${emptyState('Risiko tidak ditemukan atau di luar cakupan Anda.')}</div>`;
    tab = tab || 'profil';
    const sc = { upr: r.id_upr, unit: r.id_unit_kerja }, canEd = canEditScope(sc.upr, sc.unit);
    const locked = ['MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN'].includes(r.status_persetujuan);
    const mits = (D.mitBy[id] || []), irus = (D.iruBy[id] || []), pms = (D.pmBy[id] || []).slice().sort(by('periode')), leds = (D.ledBy[id] || []);
    const pjs = (D.pjBy[id] || []).slice().sort(by('dibuat_pada', -1));
    const pg = D.piagam[r.id_piagam] || {};
    const T = [['profil', 'Profil'], ['mitigasi', r.jenis === 'KINERJA' ? 'Mitigasi' : 'Rencana Aksi', mits.filter(aktif).length], ['iru', 'IRU', irus.filter(aktif).length], ['pemantauan', 'Pemantauan', pms.length], ['led', 'LED Terkait', leds.length], ['riwayat', 'Riwayat Persetujuan', pjs.length]].filter(t => r.jenis === 'KINERJA' || t[0] !== 'iru');
    let body = '';
    if (tab === 'profil') body = objectKv('risiko', r, null) + (r.prioritas_manual !== '' ? `<p class="small" style="margin-top:10px">Urutan prioritas manual: <b>${esc(r.prioritas_manual)}</b> — ${esc(r.alasan_prioritas)}</p>` : '') + (!aktif(r) ? `<div class="alert a-warn" style="margin-top:12px">${ic('power')}<div>Risiko nonaktif. Alasan: ${esc(r.alasan_nonaktif || '–')}</div></div>` : '');
    if (tab === 'mitigasi') {
      body = `${canEd && has('mitigasi.tambah') && !locked ? `<button class="btn pri sm" id="m-new" style="margin-bottom:10px">${ic('plus', 'sm')} Tambah rencana mitigasi</button>` : ''}
        ${r.jenis === 'INSIDENTIL' ? `<dl class="kv" style="margin-bottom:12px"><dt>Rencana aksi utama</dt><dd>${esc(r.nama_rencana_aksi)}</dd><dt>Target penyelesaian</dt><dd>${fmtDate(r.target_selesai)}</dd><dt>Penanggung jawab</dt><dd>${esc(unitFull(r.id_unit_pj))}</dd></dl>` : ''}
        ${needsMit(r) && !mits.some(aktif) ? `<div class="alert a-warn">${ic('alert')}<div>Besaran ≥ 12: wajib minimal satu rencana mitigasi sebelum diajukan.</div></div>` : ''}
        <p class="small muted">Mitigasi bukan pengendalian/SOP yang sudah berjalan dan bukan kegiatan rutin (KMK 105).</p>
        ${mits.map(m => { const x = (D.realBy[m.id] || []).slice().sort(by('periode', -1))[0]; return `<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="row"><b style="margin-right:auto">${esc(m.rencana_aksi)}</b>${x ? pill(x.status) + ` <span class="small">${x.progres}%</span>` : pill('BELUM_MULAI')}${!aktif(m) ? pill('TIDAK') : ''}
          ${canEd && has('mitigasi.ubah') && !locked ? `<button class="btn sm" data-em="${m.id}">${ic('edit', 'sm')} Ubah</button><button class="btn sm" data-am="${m.id}">${aktif(m) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}</div>
          <dl class="kv small" style="margin-top:8px"><dt>Output / target</dt><dd>${esc(m.output)} — ${esc(m.target_output)}</dd><dt>Jadwal</dt><dd>${fmtDate(m.jadwal_mulai)} s.d. ${fmtDate(m.jadwal_selesai)}</dd><dt>Penanggung jawab</dt><dd>${esc(m.penanggung_jawab)}${m.unit_pendukung ? ' · didukung ' + esc(m.unit_pendukung) : ''}</dd><dt>Kendala potensial</dt><dd>${esc(m.kendala || '–')}</dd><dt>Sumber daya</dt><dd>${esc(m.sumber_daya || '–')}</dd></dl></div>`; }).join('') || (r.jenis === 'KINERJA' ? emptyState('Belum ada rencana mitigasi.', 'shield') : '')}`;
    }
    if (tab === 'iru') {
      const allow = iruBolehTambah(r), cekI = iruCek(r);
      body = `${canEd && has('manual.tambah') && allow ? `<button class="btn pri sm" id="i-new" style="margin-bottom:10px">${ic('plus', 'sm')} Tambah IRU & Manual IRU</button>` : ''}
        ${!allow ? `<div class="alert a-info">${ic('info')}<div>Besaran ≤ 11: risiko cukup <b>dipantau</b>; IRU tidak wajib.${Number(r.ld) >= 3 && canEd ? ` Dampak ≥ 3 — Anda dapat menandai risiko ini perlu IRU. <button class="btn sm" id="i-opt">Tandai perlu IRU</button>` : ''}</div></div>` : ''}
        ${cekI.wajib && !cekI.siap ? `<div class="alert a-warn" id="iru-wajib">${ic('alert')}<div><b>Wajib sebelum pemantauan.</b> ${esc(cekI.pesan)}</div></div>` : iruIncomplete(r) ? `<div class="alert a-warn">${ic('alert')}<div>IRU belum lengkap. IRU dapat disusulkan.</div></div>` : ''}
        ${cekI.wajib && cekI.siap && cekI.belumDisetujui ? `<div class="alert a-info">${ic('info')}<div>IRU & Manual IRU sudah diisi. Ajukan agar disetujui supaya nilai aktual IRU dapat dicatat pada pemantauan.</div></div>` : ''}
        ${irus.map(i => iruCard(i, canEd)).join('') || emptyState('Belum ada IRU.', 'gauge')}`;
    }
    if (tab === 'pemantauan') {
      const ps = periodsOf(r.tahun);
      body = `${r.jenis === 'KINERJA' ? lineChart(ps.map(p => BULAN[Number(p.slice(5)) - 1].slice(0, 3)), [{ name: 'Awal', flat: Number(r.skor), color: '#94A3B8' }, { name: 'Residual harapan', flat: Number(r.skor_target), color: '#F2BF1A' }, { name: 'Aktual', pts: ps.map(p => { const x = pms.find(y => y.periode === p); return { y: x ? x.skor : null }; }), color: 'var(--accent)' }], { min: 0, max: 25, aria: 'Tren besaran' }) : ''}
        <div class="twrap" style="margin-top:12px"><table class="t cards"><thead><tr><th>Periode</th>${r.jenis === 'KINERJA' ? '<th>K × D</th><th>Besaran</th><th>Tren</th>' : '<th>Progres</th><th>Kesesuaian</th>'}<th>Keterangan</th><th>Status</th><th></th></tr></thead><tbody>
        ${pms.map(p => `<tr><td data-l="Periode">${esc(fmtPeriode(p.periode))}${p.terlambat === 'YA' ? ' ' + pill('TERTUNDA', 'Terlambat') : ''}</td>${r.jenis === 'KINERJA' ? `<td data-l="K × D">${p.lk} × ${p.ld}</td><td data-l="Besaran">${lvlBadge(p.skor)}</td><td data-l="Tren">${esc({ NAIK: '↑ Naik', TETAP: '→ Tetap', TURUN: '↓ Turun' }[p.tren] || '–')}</td>` : `<td data-l="Progres">${esc(p.progres)}%</td><td data-l="Kesesuaian" class="full">${esc(p.kesesuaian)}</td>`}
          <td data-l="Keterangan" class="full"><span class="clamp">${esc(p.ket_perubahan || p.kendala)}</span></td><td data-l="Status">${pill(p.status_persetujuan)}</td><td><button class="btn sm" onclick="go('pemantauanForm',{id:'${id}',periode:'${p.periode}'})">Buka</button></td></tr>`).join('') || `<tr><td colspan="7">${emptyState('Belum ada pemantauan.')}</td></tr>`}</tbody></table></div>`;
    }
    if (tab === 'led') body = leds.map(l => `<div class="kv-row"><span><b>${fmtDate(l.waktu, true)}</b> · ${esc(l.lokasi)}<br><span class="small">${esc(l.kejadian)}</span></span>${l.luar_biasa === 'YA' ? pill('AWAS', 'Luar biasa') : ''}</div>`).join('') || emptyState('Tidak ada LED terkait.', 'flag');
    if (tab === 'riwayat') body = pjs.map(pj => `<div class="kv-row"><span>${pill(pj.status)} ${esc(fmtDate(pj.dibuat_pada, true))} · ${esc(userName(pj.pengaju))}</span><button class="btn sm" onclick="go('review',{id:'${pj.id}'})">Lihat</button></div>`).join('') || emptyState('Belum pernah diajukan.');
    const pjAct = activePj(id);
    const acts = [
      canEd && has('risiko.ubah') && !locked && aktif(r) && r.status_persetujuan !== 'DITOLAK' ? `<button class="btn" id="r-edit">${ic('edit')} Ubah</button>` : '',
      canEd && has('pengajuan.ajukan') && aktif(r) && ['DRAF', 'DIKEMBALIKAN'].includes(r.status_persetujuan) ? `<button class="btn pri" id="r-sub">${ic('send')} Ajukan</button>` : '',
      locked && pjAct ? `<button class="btn" onclick="go('review',{id:'${pjAct.id}'})">${ic('eye')} Lihat pengajuan</button>` : '',
      has('risiko.nonaktif') && canManageUpr(r.id_upr) && !locked ? `<button class="btn ${aktif(r) ? 'danger' : ''}" id="r-act">${ic('power')} ${aktif(r) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : '',
      r.jenis === 'KINERJA' && has('risiko.ubah') && canManageUpr(r.id_upr) && aktif(r) ? `<button class="btn" id="r-prio">${ic('sort')} Prioritas</button>` : '',
      aktif(r) && official(r) && has('pemantauan.isi') && canEd ? `<button class="btn" onclick="go('pemantauanForm',{id:'${id}'})">${ic('refresh')} Pemantauan</button>` : ''].join('');
    const aiAct = aiBoleh() ? `<button class="btn ai-btn" id="rk-ai">${ic('sparkle')} Jelaskan dengan AI</button>` : '';
    return pageHead('Risiko ' + r.nomor, `${esc(r.jenis === 'KINERJA' ? 'Risiko kinerja' : 'Risiko insidentil')} · ${r.arah === 'UPSIDE' ? '● Upside' : '★ Downside'} · ${esc(unitFull(r.id_unit_kerja))} · Piagam ${esc(pg.nomor || '')} ${pill(r.status_persetujuan)}`, aiAct + acts, 'Kembali') +
      `<div class="card" style="margin-bottom:16px"><p class="b" style="font-size:16px;margin:0">${esc(r.pernyataan)}</p>${r.jenis === 'KINERJA' ? `<div class="row" style="margin-top:10px">Awal ${lvlBadge(r.skor)} <span aria-hidden="true">→</span> Terkini ${lvlBadge(curScore(r, null, true).skor)} <span aria-hidden="true">→</span> Residual harapan ${lvlBadge(r.skor_target)} <span class="small muted">${needsMit(r) ? 'Risiko utama: dimitigasi & ber-IRU' : 'Dipantau'}</span></div>` : ''}
      ${r.status_persetujuan === 'DIKEMBALIKAN' && pjAct ? `<div class="alert a-warn" style="margin-top:12px">${ic('undo')}<div><b>Dikembalikan:</b> ${esc(((D.rwBy[pjAct.id] || []).slice().sort(by('waktu', -1))[0] || {}).catatan || '')}</div></div>` : ''}
      ${locked ? `<div class="alert a-info" style="margin-top:12px">${ic('lock')}<div>Dalam proses persetujuan — data terkunci.</div></div>` : ''}</div>
      <div class="card"><div class="tabs" role="tablist">${T.map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-t="${t[0]}">${esc(t[1])}${t[2] !== undefined ? `<span class="cnt">${t[2]}</span>` : ''}</button>`).join('')}</div>${body}</div>`;
  },
  after({ id }) {
    const ai = $('#rk-ai'); if (ai) ai.onclick = () => aiJelaskan('risiko', id, 'Penjelasan risiko ' + ((D.risiko[id] || {}).nomor || ''));
    const r = D.risiko[id]; if (!r) return;
    $$('[data-t]').forEach(b => b.onclick = () => { R.params = { id, tab: b.dataset.t }; rerender(); });
    const e = $('#r-edit'); if (e) e.onclick = () => go(r.jenis === 'KINERJA' ? 'risikoForm' : 'insidentilForm', { id });
    const s = $('#r-sub'); if (s) s.onclick = ev => submitObj('risiko', id, ev.currentTarget).catch(() => { });
    const a = $('#r-act'); if (a) a.onclick = ev => setActive('risiko', id, !aktif(r), ev.currentTarget, 'risiko ' + r.nomor);
    const p = $('#r-prio'); if (p) p.onclick = () => prioForm(r);
    const mn = $('#m-new'); if (mn) mn.onclick = () => mitForm(r);
    $$('[data-em]').forEach(b => b.onclick = () => mitForm(r, D.mitigasi[b.dataset.em]));
    $$('[data-am]').forEach(b => b.onclick = () => setActive('mitigasi', b.dataset.am, !aktif(D.mitigasi[b.dataset.am]), b, 'mitigasi'));
    const inw = $('#i-new'); if (inw) inw.onclick = () => iruForm(r);
    if (R.params && R.params.isiIru && (R.params.tab === 'iru')) {             // diarahkan dari pemantauan: langsung buka formulir IRU & Manual IRU
      const p = R.params; delete p.isiIru;
      const kurang = iruCek(r).kurang;
      if (kurang && has('manual.ubah') && $('[data-ei="' + kurang.id + '"]')) setTimeout(() => iruForm(r, D.iru[kurang.id]), 250);
      else if (inw) setTimeout(() => iruForm(r), 250);
      else { const w = $('#iru-wajib'); if (w) w.scrollIntoView({ block: 'center' }); }
    }
    $$('[data-ei]').forEach(b => b.onclick = () => iruForm(r, D.iru[b.dataset.ei]));
    $$('[data-si]').forEach(b => b.onclick = ev => submitObj('iru', b.dataset.si, ev.currentTarget).catch(() => { }));
    $$('[data-ai]').forEach(b => b.onclick = () => setActive('iru', b.dataset.ai, !aktif(D.iru[b.dataset.ai]), b, 'IRU'));
    const io = $('#i-opt'); if (io) io.onclick = async ev => { await saveEnt('risiko', Object.assign({}, r, { iru_opsional: 'YA' }), ev.currentTarget, 'Ditandai perlu IRU.').catch(() => { }); reindex(); rerender(); };
  }
};
function iruCard(i, canEd) {
  const d = lastIru(i), locked = ['MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN'].includes(i.status_persetujuan);
  const th = i.polarisasi === 'MINIMIZE' ? `Aman ≤ ${i.batas_aman_atas} · Atas ${i.batas_atas}` : i.polarisasi === 'MAXIMIZE' ? `Aman ≥ ${i.batas_aman_bawah} · Bawah ${i.batas_bawah}` : `Bawah ${i.batas_bawah} · Aman ${i.batas_aman_bawah}–${i.batas_aman_atas} · Atas ${i.batas_atas}`;
  return `<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="row"><b style="margin-right:auto">${esc(i.kode)} — ${esc(i.nama)}</b>${pill(i.status_persetujuan)}${!aktif(i) ? pill('TIDAK') : ''}
    ${canEd && aktif(i) && !locked && i.status_persetujuan !== 'DITOLAK' && has('manual.ubah') ? `<button class="btn sm" data-ei="${i.id}">${ic('edit', 'sm')} Ubah</button>` : ''}
    ${canEd && aktif(i) && ['DRAF', 'DIKEMBALIKAN'].includes(i.status_persetujuan) && has('manual.ajukan') ? `<button class="btn sm pri" data-si="${i.id}">${ic('send', 'sm')} Ajukan</button>` : ''}
    ${has('manual.hapus') && canManageUpr(D.risiko[i.id_risiko].id_upr) && !locked ? `<button class="btn sm" data-ai="${i.id}">${aktif(i) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}</div>
    <dl class="kv small" style="margin-top:8px"><dt>Polarisasi</dt><dd>${esc(i.polarisasi)} — ${esc(th)} ${esc(i.satuan)}</dd><dt>Formula</dt><dd>${esc(i.formula)}</dd><dt>Periode</dt><dd>${esc(i.periode_pelaporan)} · konsolidasi ${esc(i.konsolidasi === 'TLKV' ? 'Take Last Known Value' : 'Tidak ada')}</dd>
    <dt>Nilai terakhir</dt><dd>${d ? `${esc(d.nilai)} ${esc(i.satuan)} (${fmtPeriode(d.periode)}) ${d.status ? pill(d.status) : pill('', 'N/A')}` : '<span class="muted">Belum ada data</span>'}</dd>
    <dt>Penanggung jawab / penyedia</dt><dd>${esc(unitFull(i.id_unit_pj))} / ${esc(i.unit_penyedia || '–')} · Sumber: ${esc(i.sumber_data || '–')}</dd></dl></div>`;
}
function prioForm(r) {
  const m = Modal.open({ title: 'Urutan prioritas manual — ' + r.nomor, body: `<p class="small muted">Prioritas otomatis: besaran → area dampak → kategori. Urutan manual dipakai sebagai penentu terakhir (pertimbangan pimpinan UPR).</p><form id="pf" novalidate>${F.text('nilai', 'Urutan manual (kosongkan untuk menghapus)', r.prioritas_manual, { type: 'number', attrs: 'min="1"' })}${F.area('alasan', 'Alasan', r.alasan_prioritas)}</form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="pf-ok">Simpan</button>` });
  $('#pf-ok', m.el).onclick = async e => { const v = F.read($('#pf', m.el)); if (v.nilai !== '' && !v.alasan.trim()) return F.fail($('#pf', m.el), 'alasan', 'Alasan wajib diisi.'); const x = await act(e.currentTarget, () => api('apiPriority', r.id, v.nilai, v.alasan), 'Prioritas tersimpan.').catch(() => null); if (x) { merge('risiko', x); reindex(); m.close(); rerender(); } };
}
function mitForm(r, mt) {
  const m = Modal.open({ title: (mt ? 'Ubah' : 'Tambah') + ' rencana mitigasi — ' + r.nomor, drawer: true, body: `<form id="mf" novalidate>
    <div class="alert a-info">${ic('info')}<div>Mitigasi bukan pengendalian/SOP yang sudah berjalan dan bukan kegiatan rutin.</div></div>
    ${F.area('rencana_aksi', 'Rencana aksi', mt ? mt.rencana_aksi : '', { req: true })}<div class="grid2">${F.text('output', 'Output', mt ? mt.output : '', { req: true })}${F.text('target_output', 'Target output', mt ? mt.target_output : '', { req: true })}</div>
    ${F.area('kendala', 'Kendala yang berpotensi menghambat', mt ? mt.kendala : '', { rows: 2 })}${F.area('sumber_daya', 'Sumber daya yang dibutuhkan (termasuk rencana kontingensi bila relevan)', mt ? mt.sumber_daya : '', { rows: 2 })}
    <div class="grid2">${F.text('penanggung_jawab', 'Penanggung jawab', mt ? mt.penanggung_jawab : 'Kepala ' + unitFull(r.id_unit_kerja), { req: true })}${F.text('unit_pendukung', 'Unit pendukung', mt ? mt.unit_pendukung : '')}
    ${F.text('jadwal_mulai', 'Jadwal mulai', mt ? mt.jadwal_mulai : '', { req: true, type: 'date' })}${F.text('jadwal_selesai', 'Jadwal selesai', mt ? mt.jadwal_selesai : '', { req: true, type: 'date' })}</div></form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="mf-ok">Simpan</button>` });
  $('#mf-ok', m.el).onclick = async e => {
    const f = $('#mf', m.el); if (!F.check(f)) return; const v = F.read(f);
    if (v.jadwal_selesai < v.jadwal_mulai) return F.fail(f, 'jadwal_selesai', 'Jadwal selesai tidak boleh sebelum jadwal mulai.');
    m.close();
    await optimistic({ table: 'mitigasi', local: Object.assign({}, mt || {}, v, { id_risiko: r.id, status_aktif: 'YA' }), call: () => api('apiSave', 'mitigasi', Object.assign(mt ? { id: mt.id, versi: mt.versi } : {}, v, { id_risiko: r.id })), okMsg: 'Rencana mitigasi tersimpan.' }).catch(() => { });
  };
}
function iruForm(r, i) {
  const sas = D.sasaran[r.id_sasaran] || {};
  const m = Modal.open({ title: (i ? 'Ubah' : 'Tambah') + ' IRU & Manual IRU — risiko ' + r.nomor, size: 'wide', body: `<form id="if" novalidate>
    ${F.text('sas', 'Sasaran organisasi/strategis', sas.nomor ? sas.nomor + '. ' + sas.nama : '', { ro: true })}
    <div class="grid2">${F.text('nama', 'Nama IRU', i ? i.nama : '', { req: true })}${F.text('satuan', 'Satuan pengukuran', i ? i.satuan : '', { req: true, ph: 'persentase, orang, kali, Rp, USD…' })}</div>
    ${F.area('deskripsi', 'Deskripsi IRU', i ? i.deskripsi : '', { rows: 2 })}${F.area('formula', 'Formula', i ? i.formula : '', { req: true, rows: 2 })}
    <div class="grid3">${F.sel('konsolidasi', 'Jenis konsolidasi periode', [['TIDAK_ADA', 'Tidak ada'], ['TLKV', 'Take Last Known Value (TLKV)']], i ? i.konsolidasi : 'TIDAK_ADA', { blank: false })}
    ${F.sel('periode_pelaporan', 'Periode pelaporan', [['BULANAN', 'Bulanan'], ['TRIWULANAN', 'Triwulanan'], ['SEMESTERAN', 'Semesteran']], i ? i.periode_pelaporan : 'BULANAN', { blank: false })}
    ${F.sel('polarisasi', 'Polarisasi', S.refs.polarisasi.filter(aktif).map(p => [p.kode, p.kode + ' — ' + p.deskripsi]), i ? i.polarisasi : '', { req: true })}</div>
    <div class="grid2" id="thr"></div><div id="thr-prev" class="small"></div>
    <div class="grid3">${F.sel('id_unit_pj', 'Unit penanggung jawab', S.org.unit_kerja.filter(u => u.id_upr === r.id_upr && aktif(u)).map(u => [u.id, u.nama]), i ? i.id_unit_pj : r.id_unit_kerja, { blank: false })}
    ${F.text('unit_penyedia', 'Unit penyedia data', i ? i.unit_penyedia : '')}${F.text('sumber_data', 'Sumber data', i ? i.sumber_data : '')}</div></form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="if-ok">Simpan draf</button>` });
  const f = $('#if', m.el);
  const thr = () => {
    const p = $('[name=polarisasi]', f).value, v = i || {};
    const defs = { MINIMIZE: [['batas_aman_atas', 'Batas aman (nilai ≤ batas ini aman)'], ['batas_atas', 'Batas atas (melewati → Awas)']], MAXIMIZE: [['batas_aman_bawah', 'Batas aman (nilai ≥ batas ini aman)'], ['batas_bawah', 'Batas bawah (di bawahnya → Awas)']],
      STABILIZE: [['batas_bawah', 'Batas bawah'], ['batas_aman_bawah', 'Batas aman bawah'], ['batas_aman_atas', 'Batas aman atas'], ['batas_atas', 'Batas atas']] }[p] || [];
    const keep = {}; $$('#thr input', f).forEach(x => keep[x.name] = x.value);
    $('#thr', f).innerHTML = defs.map(d => F.text(d[0], d[1], keep[d[0]] ?? v[d[0]] ?? '', { req: true, type: 'number', attrs: 'step="any"' })).join('');
    $$('#thr input', f).forEach(x => x.oninput = prev); prev();
  };
  const prev = () => {
    const o = F.read(f); const msg = validasiBatasIru(o);
    $('#thr-prev', f).innerHTML = !o.polarisasi ? '' : msg ? `<span class="err">${esc(msg)}</span>` : `<div class="alert a-info" style="margin:0 0 12px">${ic('info')}<div>Pita status (aturan berlaku): ${esc(iruBand(o))}</div></div>`;
  };
  $('[name=polarisasi]', f).onchange = thr; thr();
  $('#if-ok', m.el).onclick = async e => {
    if (!F.check(f)) return; const v = F.read(f); const msg = validasiBatasIru(v); if (msg) return toast(msg, 'error'); delete v.sas;
    const x = await saveEnt('iru', Object.assign(i ? { id: i.id, versi: i.versi } : {}, v, { id_risiko: r.id }), e.currentTarget, 'IRU tersimpan sebagai draf. Ajukan agar disetujui.').catch(() => null);
    if (x) { reindex(); m.close(); R.params = { id: r.id, tab: 'iru' }; rerender(); }
  };
}
function iruBand(o) {
  const a = aturanFor(periodNow()), aI = a.amanInklusif !== false, bI = a.batasInklusif !== false;
  if (o.polarisasi === 'MINIMIZE') return `Aman: x ${aI ? '≤' : '<'} ${o.batas_aman_atas} · Waspada: di antaranya · Awas: x ${bI ? '>' : '≥'} ${o.batas_atas}`;
  if (o.polarisasi === 'MAXIMIZE') return `Aman: x ${aI ? '≥' : '>'} ${o.batas_aman_bawah} · Waspada: di antaranya · Awas: x ${bI ? '<' : '≤'} ${o.batas_bawah}`;
  return `Aman: ${o.batas_aman_bawah} ${aI ? '≤' : '<'} x ${aI ? '≤' : '<'} ${o.batas_aman_atas} · Waspada: di luar rentang aman · Awas: x ${bI ? '<' : '≤'} ${o.batas_bawah} atau x ${bI ? '>' : '≥'} ${o.batas_atas}`;
}

/* ===== 07_forms.js ===== */
/* =====================================================================
 * FORMULIR RISIKO (stepper), INSIDENTIL, PEMANTAUAN, MITIGASI, IRU, LED
 * ===================================================================== */
function lvlPick(name, label, val, list, req = true) {
  return `<div class="field" data-f="${name}"><span class="lbl" id="lb-${name}">${esc(label)}${req ? ' <span class="req">*</span>' : ''}</span><div class="lvl-pick" role="radiogroup" aria-labelledby="lb-${name}">
    ${list.map(x => `<label><input type="radio" name="${name}" value="${x.nilai}" ${Number(val) === Number(x.nilai) ? 'checked' : ''} ${req ? 'required' : ''}><span><b>${x.nilai}</b><br>${esc(x.nama)}</span></label>`).join('')}</div>${list.some(x => x.deskripsi) ? `<details class="hint"><summary>Lihat kriteria</summary>${list.map(x => `<div><b>${x.nilai}. ${esc(x.nama)}</b> — ${esc(x.deskripsi || '')}</div>`).join('')}</details>` : ''}<div class="err" hidden></div></div>`;
}
const STEPS = ['Konteks', 'Identifikasi', 'Analisis', 'Target', 'Mitigasi', 'IRU', 'Periksa & Ajukan'];
VIEWS.risikoForm = {
  title: p => p.id ? 'Ubah Risiko Kinerja' : 'Tambah Risiko Kinerja', ctx: false,
  render({ id, step }) {
    const r = id ? D.risiko[id] : null;
    const pg = r ? D.piagam[r.id_piagam] : ctxPiagam();
    if (!pg) return pageHead('Risiko Kinerja', '', '', 'Kembali') + `<div class="card">${emptyState('Pilih atau buat piagam terlebih dahulu.')}</div>`;
    const W = S.ui.rf && S.ui.rf.key === (id || 'new:' + pg.id) ? S.ui.rf : (S.ui.rf = { key: id || 'new:' + pg.id, v: Object.assign({ id_piagam: pg.id, arah: 'DOWNSIDE', terkait_iku: 'TIDAK' }, r || {}), step: 0 });
    const v = W.v; step = W.step;
    const lockedPg = pg.status !== 'DRAF';
    const sas = S.data.sasaran.filter(s => s.id_piagam === pg.id && aktif(s)).sort(by(s => Number(s.nomor)));
    const units = S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr && aktif(u) && (!isUnitRole() || u.id === S.me.id_unit_kerja || S.deleg.includes(u.id)));
    const pem = S.org.pemilik.filter(p => p.id_upr === pg.id_upr && aktif(p));
    const ikus = S.data.iku.filter(k => k.id_piagam === pg.id && aktif(k) && (!v.id_sasaran || k.id_sasaran === v.id_sasaran));
    const ro = k => lockedPg && r && ['pernyataan', 'id_sasaran', 'lk', 'ld', 'lk_target', 'ld_target'].includes(k);
    const s1 = skor(v.lk, v.ld), s2 = skor(v.lk_target, v.ld_target);
    let body = '';
    if (step === 0) body = `${F.sel('id_sasaran', 'Sasaran strategis', sas.map(s => [s.id, s.nomor + '. ' + s.nama]), v.id_sasaran, { req: true, ro: ro('id_sasaran'), hint: sas.length ? '' : '<b>Belum ada sasaran.</b> Tambahkan di Piagam Risiko → Sasaran Strategis.' })}
      <div class="grid2">${F.text('tahun', 'Tahun', pg.tahun, { ro: true })}${F.sel('id_unit_kerja', 'Unit kerja', units.map(u => [u.id, u.kode + ' — ' + u.nama]), v.id_unit_kerja || (isUnitRole() ? S.me.id_unit_kerja : ''), { req: true, hint: units.length ? '' : 'Unit kerja belum ada di Master Data.' })}
      ${F.sel('id_pemilik', 'Pemilik proses bisnis', pem.map(p => [p.id, p.nama]), v.id_pemilik, { req: true, hint: pem.length ? '' : 'Isi Pemilik Risiko di Master Data terlebih dahulu.' })}
      ${F.sel('terkait_iku', 'Terkait IKU?', [['YA', 'Ya'], ['TIDAK', 'Tidak']], v.terkait_iku, { blank: false })}</div>
      ${F.sel('id_iku', 'IKU/proses bisnis', ikus.map(k => [k.id, k.kode + ' — ' + k.nama]), v.id_iku, { req: true, hide: v.terkait_iku !== 'YA', hint: ikus.length ? '' : 'Belum ada IKU untuk sasaran ini; tambahkan di Piagam → IKU.' })}`;
    if (step === 1) body = `${F.area('pernyataan', 'Pernyataan/kejadian risiko', v.pernyataan, { req: true, ro: ro('pernyataan'), rows: 3 })}
      <div class="field" data-f="arah"><span class="lbl">Arah risiko <span class="req">*</span></span><div class="seg" role="radiogroup">${[['DOWNSIDE', '★ Downside (ancaman)'], ['UPSIDE', '● Upside (peluang)']].map(a => `<button type="button" role="radio" aria-pressed="${v.arah === a[0]}" aria-checked="${v.arah === a[0]}" data-arah="${a[0]}">${a[1]}</button>`).join('')}</div><input type="hidden" name="arah" value="${attr(v.arah)}"></div>
      <div class="grid2">${F.sel('id_kategori', 'Kategori risiko', S.refs.kategori.filter(aktif).sort(by(x => Number(x.urutan))).map(k => [k.id, k.nama]), v.id_kategori, { req: true })}${F.sel('id_area', 'Area dampak', S.refs.area.filter(aktif).sort(by(x => Number(x.urutan))).map(k => [k.id, k.nama]), v.id_area, { req: true })}</div>
      ${F.area('pengendalian', 'Sistem pengendalian yang sudah dilaksanakan', v.pengendalian, { rows: 2 })}${F.area('penyebab', 'Penyebab', v.penyebab, { req: true, rows: 3 })}${F.area('dampak', 'Dampak', v.dampak, { req: true, rows: 3 })}`;
    if (step === 2) body = `${lvlPick('lk', 'Level kemungkinan (awal/baseline)', v.lk, KEM())}${F.area('ket_lk', 'Penjelasan level kemungkinan', v.ket_lk, { rows: 2 })}
      ${lvlPick('ld', 'Level dampak (awal/baseline)', v.ld, DAM().map(x => Object.assign({}, x, { deskripsi: x.deskripsi || kriteria(v.id_area, x.nilai, v.arah) })))}${F.area('ket_ld', 'Penjelasan level dampak', v.ket_ld, { rows: 2 })}
      <div class="score-box" aria-live="polite">Besaran awal <span class="big" id="sk1">${s1 ? lvlBadge(s1) : '–'}</span><span>${esc(s1 ? lvlText(s1) : 'Pilih kemungkinan dan dampak')}</span><span class="small muted">${s1 ? (s1 >= 12 ? 'Risiko utama: wajib mitigasi & IRU' : 'Cukup dipantau') : ''}</span></div>`;
    if (step === 3) body = `${lvlPick('lk_target', 'Level kemungkinan target (kondisi yang diharapkan)', v.lk_target, KEM())}${lvlPick('ld_target', 'Level dampak target', v.ld_target, DAM())}
      <div class="score-box" aria-live="polite">Residual harapan <span class="big">${s2 ? lvlBadge(s2) : '–'}</span><span>${esc(s2 ? lvlText(s2) : '')}</span></div>
      ${s1 && s2 && v.arah === 'DOWNSIDE' && s2 > s1 ? `<div class="alert a-bad" style="margin-top:12px">${ic('alert')}<div>Untuk risiko downside, residual harapan tidak boleh lebih tinggi dari besaran awal (${s1}).</div></div>` : ''}
      ${v.arah === 'UPSIDE' ? `<p class="hint" style="margin-top:10px">Untuk risiko upside (peluang), residual harapan boleh lebih tinggi dari besaran awal.</p>` : ''}`;
    if (step === 4 || step === 5) {
      if (!v.id) body = `<div class="alert a-info">${ic('info')}<div>Simpan draf terlebih dahulu (tombol <b>Simpan Draf</b>) untuk menambah ${step === 4 ? 'rencana mitigasi' : 'IRU'}.</div></div>`;
      else { const rr = D.risiko[v.id]; R.params = { id: v.id }; body = step === 4 ? `${(D.mitBy[v.id] || []).filter(aktif).map(m => `<div class="kv-row"><span>${esc(m.rencana_aksi)}<br><span class="small muted">${fmtDate(m.jadwal_mulai)} – ${fmtDate(m.jadwal_selesai)} · ${esc(m.penanggung_jawab)}</span></span></div>`).join('') || `<p class="muted">Belum ada rencana mitigasi.</p>`}<button type="button" class="btn" id="st-mit" style="margin-top:10px">${ic('plus')} Tambah rencana mitigasi</button>${needsMit(rr) ? `<p class="hint">Besaran ≥ 12: wajib minimal satu rencana mitigasi.</p>` : `<p class="hint">Besaran ≤ 11: mitigasi tidak wajib.</p>`}`
        : `${(D.iruBy[v.id] || []).filter(aktif).map(i => `<div class="kv-row"><span>${esc(i.kode + ' ' + i.nama)}</span>${pill(i.status_persetujuan)}</div>`).join('') || `<p class="muted">Belum ada IRU.</p>`}${Number(rr.skor) >= 12 || rr.iru_opsional === 'YA' ? `<button type="button" class="btn" id="st-iru" style="margin-top:10px">${ic('plus')} Tambah IRU & Manual IRU</button><p class="hint">IRU dapat disusulkan; selama belum ada, risiko ditandai "IRU belum lengkap".</p>` : `<p class="hint">Besaran ≤ 11: IRU tidak wajib.</p>`}`; }
    }
    if (step === 6) {
      const rr = v.id ? D.risiko[v.id] : null;
      body = rr ? objectKv('risiko', rr, null) + `<div class="row" style="margin-top:14px">${['DRAF', 'DIKEMBALIKAN'].includes(rr.status_persetujuan) && has('pengajuan.ajukan') ? `<button type="button" class="btn pri" id="st-sub">${ic('send')} Ajukan untuk persetujuan</button>` : pill(rr.status_persetujuan)}<button type="button" class="btn" onclick="go('risikoDetail',{id:'${rr.id}'},true)">Buka detail</button></div>`
        : `<div class="alert a-info">${ic('info')}<div>Simpan draf terlebih dahulu.</div></div>`;
    }
    return pageHead(r ? 'Ubah Risiko ' + r.nomor : 'Tambah Risiko Kinerja', `Piagam ${esc(pg.nomor)} · ${esc(uprName(pg.id_upr))}${lockedPg && r ? ' · ' + pill('BERLAKU', 'Piagam berlaku: sebagian isian terkunci') : ''}`, '', 'Kembali') +
      `<nav class="stepper" aria-label="Langkah">${STEPS.map((s, i) => `<button type="button" data-step="${i}" ${i === step ? 'aria-current="step"' : ''} class="${i < step ? 'done' : ''}"><span class="n">${i + 1}</span>${esc(s)}</button>`).join('')}</nav>
      <div class="card"><form id="rf" novalidate data-dirty="${W.dirty ? 1 : 0}">${body}</form>
      <div class="sticky-bar"><button type="button" class="btn" id="rf-cancel">Batal</button>${step > 0 ? `<button type="button" class="btn" id="rf-prev">${ic('left', 'sm')} Sebelumnya</button>` : ''}
      ${step < 6 ? `<button type="button" class="btn" id="rf-save">Simpan Draf</button><button type="button" class="btn pri" id="rf-next">Berikutnya ${ic('right', 'sm')}</button>` : ''}</div></div>`;
  },
  after() {
    const W = S.ui.rf, f = $('#rf'); if (!f) return;
    const pull = () => { Object.assign(W.v, F.read(f)); };
    f.oninput = f.onchange = e => {
      pull(); W.dirty = true; f.dataset.dirty = '1';
      if (['lk', 'ld', 'lk_target', 'ld_target', 'terkait_iku', 'id_sasaran', 'id_area'].includes(e.target.name)) { const y = window.scrollY; rerender(); window.scrollTo(0, y); }
    };
    $$('[data-arah]', f).forEach(b => b.onclick = () => { W.v.arah = b.dataset.arah; W.dirty = true; rerender(); });
    const toStep = n => { pull(); W.step = n; rerender(); window.scrollTo(0, 0); };
    $$('[data-step]').forEach(b => b.onclick = () => toStep(Number(b.dataset.step)));
    const pv = $('#rf-prev'); if (pv) pv.onclick = () => toStep(W.step - 1);
    const nx = $('#rf-next'); if (nx) nx.onclick = async () => { if (!F.check(f)) return; pull(); if (W.step === 3 && !W.v.id) { const ok = await saveRisk(nx); if (!ok) return; } toStep(W.step + 1); };
    $('#rf-cancel').onclick = () => { W.dirty = false; f.dataset.dirty = '0'; back('risiko'); };
    const sv = $('#rf-save'); if (sv) sv.onclick = () => { if (F.check(f)) { pull(); saveRisk(sv); } };
    const sm = $('#st-mit'); if (sm) sm.onclick = () => mitForm(D.risiko[W.v.id]);
    const si = $('#st-iru'); if (si) si.onclick = () => iruForm(D.risiko[W.v.id]);
    const ss = $('#st-sub'); if (ss) ss.onclick = e => submitObj('risiko', W.v.id, e.currentTarget).catch(() => { });
  }
};
function kriteria(area, level, arah) { const k = S.refs.kriteria.find(x => x.id_area === area && Number(x.level) === Number(level) && (!x.arah || x.arah === arah) && aktif(x)); return k ? k.deskripsi : ''; }
async function saveRisk(btn) {
  const W = S.ui.rf, v = W.v;
  const need = [['id_sasaran', 0], ['id_unit_kerja', 0], ['id_pemilik', 0], ['pernyataan', 1], ['id_kategori', 1], ['id_area', 1], ['penyebab', 1], ['dampak', 1], ['lk', 2], ['ld', 2], ['lk_target', 3], ['ld_target', 3]];
  const miss = need.find(([k]) => !String(v[k] || '').trim());
  if (miss) { W.step = miss[1]; rerender(); toast('Lengkapi isian pada langkah "' + STEPS[miss[1]] + '".', 'warn'); setTimeout(() => F.check($('#rf')), 50); return false; }
  const rec = {}; ['id', 'versi', 'id_piagam', 'id_sasaran', 'id_unit_kerja', 'arah', 'pernyataan', 'terkait_iku', 'id_iku', 'id_kategori', 'id_area', 'id_pemilik', 'pengendalian', 'penyebab', 'dampak', 'lk', 'ld', 'ket_lk', 'ket_ld', 'lk_target', 'ld_target', 'iru_opsional'].forEach(k => { if (v[k] !== undefined) rec[k] = v[k]; });
  rec.jenis = 'KINERJA';
  const r = await act(btn, () => api('apiSave', 'risiko', rec), v.id ? 'Perubahan tersimpan.' : 'Draf risiko tersimpan.').catch(() => null);
  if (!r) return false;
  merge('risiko', r); reindex(); Object.assign(W.v, r); W.key = r.id; W.dirty = false; R.params = Object.assign({}, R.params, { id: r.id });
  rerender(); return true;
}
VIEWS.insidentilForm = {
  title: p => p.id ? 'Ubah Risiko Insidentil' : 'Tambah Risiko Insidentil',
  render({ id }) {
    const r = id ? D.risiko[id] : null, pg = r ? D.piagam[r.id_piagam] : ctxPiagam();
    if (!pg) return pageHead('Risiko Insidentil', '', '', 'Kembali') + `<div class="card">${emptyState('Pilih atau buat piagam terlebih dahulu.')}</div>`;
    const v = r || {};
    const sas = S.data.sasaran.filter(s => s.id_piagam === pg.id && aktif(s)).sort(by(s => Number(s.nomor)));
    const units = S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr && aktif(u) && (!isUnitRole() || u.id === S.me.id_unit_kerja || S.deleg.includes(u.id)));
    return pageHead(r ? 'Ubah Risiko Insidentil ' + r.nomor : 'Tambah Risiko Insidentil', `Piagam ${esc(pg.nomor)} · Risiko yang muncul di tengah periode. Tidak memiliki level kemungkinan/dampak.`, '', 'Kembali') +
      `<div class="card"><form id="inf" novalidate data-dirty="0"><div class="grid2">${F.text('periode_penetapan', 'Periode penetapan', v.periode_penetapan || todayWIT().slice(0, 7), { req: true, type: 'month' })}${F.sel('id_sasaran', 'Sasaran strategis yang berkaitan', sas.map(s => [s.id, s.nomor + '. ' + s.nama]), v.id_sasaran, { req: true })}</div>
      ${F.area('pernyataan', 'Kejadian risiko', v.pernyataan, { req: true })}${F.area('gejala', 'Gejala (symptoms)', v.gejala, { req: true })}
      <div class="grid2">${F.area('analisis_kemungkinan', 'Penjelasan analisis kemungkinan', v.analisis_kemungkinan, { req: true })}${F.area('analisis_dampak', 'Penjelasan analisis dampak', v.analisis_dampak, { req: true })}</div>
      ${F.area('akar_masalah', 'Akar masalah', v.akar_masalah, { req: true })}${F.area('rekomendasi', 'Rekomendasi mitigasi', v.rekomendasi, { req: true })}
      <div class="grid3">${F.text('nama_rencana_aksi', 'Nama rencana aksi', v.nama_rencana_aksi, { req: true })}${F.text('target_selesai', 'Target penyelesaian', v.target_selesai, { req: true, type: 'date' })}${F.sel('id_unit_pj', 'Penanggung jawab (unit kerja)', units.map(u => [u.id, u.kode + ' — ' + u.nama]), v.id_unit_pj || (isUnitRole() ? S.me.id_unit_kerja : ''), { req: true })}</div></form>
      <div class="sticky-bar"><button class="btn" id="in-cancel">Batal</button><button class="btn" id="in-save">Simpan Draf</button>${has('pengajuan.ajukan') ? `<button class="btn pri" id="in-sub">${ic('send')} Simpan & Ajukan</button>` : ''}</div></div>`;
  },
  after({ id }) {
    const f = $('#inf'); if (!f) return; f.oninput = () => f.dataset.dirty = '1';
    $('#in-cancel').onclick = () => { f.dataset.dirty = '0'; back('risiko'); };
    const save = async (btn, submit) => {
      if (!F.check(f)) return; const r0 = id ? D.risiko[id] : null;
      const rec = Object.assign(r0 ? { id, versi: r0.versi } : {}, F.read(f), { jenis: 'INSIDENTIL', id_piagam: r0 ? r0.id_piagam : ctxPiagam().id });
      const r = await act(btn, () => api('apiSave', 'risiko', rec), 'Risiko insidentil tersimpan.').catch(() => null); if (!r) return;
      merge('risiko', r); reindex(); f.dataset.dirty = '0';
      if (submit) await submitObj('risiko', r.id, btn).catch(() => { });
      go('risikoDetail', { id: r.id }, true);
    };
    $('#in-save').onclick = e => save(e.currentTarget, false);
    const sb = $('#in-sub'); if (sb) sb.onclick = e => save(e.currentTarget, true);
  }
};

/* ---------- Pemantauan ---------- */
VIEWS.pemantauan = {
  title: 'Pemantauan Risiko', ctx: true,
  render() {
    const pg = ctxPiagam(); if (!pg) return pageHead('Pemantauan') + `<div class="card">${emptyState('Belum ada piagam.')}</div>`;
    const per = S.ui.pmPer && S.ui.pmPer.slice(0, 4) === String(pg.tahun) ? S.ui.pmPer : (String(pg.tahun) === periodNow().slice(0, 4) ? periodNow() : pg.tahun + '-12');
    S.ui.pmPer = per;
    const due = tenggatPeriode(per, S.settings.tenggat_hari), late = todayWIT() > due;
    const rs = ctxRisks().filter(r => official(r));
    const stOf = r => { const p = (D.pmBy[r.id] || []).find(x => x.periode === per); if (!p) return late ? 'TERLAMBAT' : 'BELUM'; if (['MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN'].includes(p.status_persetujuan)) return 'DIPROSES'; return p.status_persetujuan; };
    const ST = { BELUM: ['Belum Diisi', 'p-grey'], TERLAMBAT: ['Terlambat', 'p-bad'], DRAF: ['Draf', 'p-grey'], DIPROSES: ['Diproses', 'p-gold'], DISETUJUI: ['Disetujui', 'p-ok'], DIKEMBALIKAN: ['Dikembalikan', 'p-warn'], DITOLAK: ['Ditolak', 'p-bad'] };
    const cnt = k => rs.filter(r => stOf(r) === k).length;
    return pageHead('Pemantauan Risiko', `Pemantauan bulanan risiko yang sudah disetujui · Piagam ${esc(pg.nomor)}`, `<label class="sr-only" for="pm-per">Periode</label><select class="in" id="pm-per" style="width:auto">${periodsOf(pg.tahun).map(p => `<option value="${p}" ${p === per ? 'selected' : ''}>${fmtPeriode(p)}</option>`).join('')}</select>`) +
      `<div class="alert ${late ? 'a-warn' : 'a-info'}">${ic('clock')}<div>Tenggat pengisian ${esc(fmtPeriode(per))}: <b>${fmtDate(due)} (WIT)</b>${late ? ' — sudah lewat; isian tetap diterima dan ditandai terlambat.' : ''}</div></div>
      <div class="g" style="margin-bottom:16px">${[['Belum diisi', cnt('BELUM') + cnt('TERLAMBAT')], ['Draf/dikembalikan', cnt('DRAF') + cnt('DIKEMBALIKAN')], ['Diproses', cnt('DIPROSES')], ['Disetujui', cnt('DISETUJUI')]].map(k => `<div class="card kpi c3" style="cursor:default"><span>${k[0]}</span><div class="num">${k[1]}</div><small>dari ${rs.length} risiko</small></div>`).join('')}</div>
      <div class="card">${table('pm', { rows: () => prioSort(rs.filter(r => r.jenis === 'KINERJA')).concat(rs.filter(r => r.jenis !== 'KINERJA').sort(nomorCmp)), exportName: 'Pemantauan_' + per, onRow: id => go('pemantauanForm', { id, periode: per }),
        filters: [{ k: 'id_unit_kerja', l: 'Unit', opts: S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr).map(u => [u.id, u.kode]) }, { k: 'st', l: 'Status periode', opts: Object.keys(ST).map(k => [k, ST[k][0]]), get: stOf }],
        cols: [{ k: 'nomor', l: 'No.', v: r => `<b>${esc(r.nomor)}</b>` }, { k: 'pernyataan', l: 'Kejadian risiko', cls: 'full', v: r => `<span class="clamp">${esc(r.pernyataan)}</span>` },
          { k: 'id_unit_kerja', l: 'Unit', v: r => esc(unitName(r.id_unit_kerja)), t: r => unitName(r.id_unit_kerja) },
          { k: 'cur', l: 'Besaran periode', v: r => { const p = (D.pmBy[r.id] || []).find(x => x.periode === per); return r.jenis === 'KINERJA' ? (p ? lvlBadge(p.skor) : '–') : (p ? esc(p.progres) + '%' : '–'); }, sort: false, t: r => { const p = (D.pmBy[r.id] || []).find(x => x.periode === per); return p ? (p.skor || p.progres) : ''; } },
          { k: 'iru', l: 'IRU', sort: false, v: r => { const s = riskIruStatus(r, per); return s && s !== 'NA' ? pill(s) : (s === 'NA' ? '<span class="small muted">N/A</span>' : '–'); }, t: r => riskIruStatus(r, per) },
          { k: 'st', l: 'Status', v: r => { const s = ST[stOf(r)]; return `<span class="pill ${s[1]}">${s[0]}</span>`; }, t: r => ST[stOf(r)][0], s: stOf },
          { k: 'a', l: '', sort: false, x: false, v: r => canEditScope(r.id_upr, r.id_unit_kerja) && has('pemantauan.isi') ? `<button class="btn sm pri" onclick="go('pemantauanForm',{id:'${r.id}',periode:'${per}'})">Isi</button>` : '' }] })}</div>`;
  },
  after() { tableMount('pm'); const s = $('#pm-per'); if (s) s.onchange = e => { S.ui.pmPer = e.target.value; rerender(); }; }
};
VIEWS.pemantauanForm = {
  title: 'Isi Pemantauan',
  render({ id, periode }) {
    const r = D.risiko[id]; if (!r) return pageHead('Pemantauan', '', '', 'Kembali') + `<div class="card">${emptyState('Risiko tidak ditemukan.')}</div>`;
    const per = periode || S.ui.pmPer || periodNow();
    const p = (D.pmBy[id] || []).find(x => x.periode === per) || {};
    const prev = (D.pmBy[id] || []).filter(x => x.periode < per).sort(by('periode', -1))[0];
    const locked = ['MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN'].includes(p.status_persetujuan);
    const canEd = canEditScope(r.id_upr, r.id_unit_kerja) && has('pemantauan.isi') && !locked && aktif(r);
    const mits = (D.mitBy[id] || []).filter(aktif), irus = (D.iruBy[id] || []).filter(i => aktif(i) && official(i));
    const leds = (D.ledBy[id] || []).filter(l => String(l.waktu).slice(0, 7) <= per && String(l.waktu).slice(0, 4) === per.slice(0, 4));
    const kin = r.jenis === 'KINERJA';
    const seed = S.ui.pmCopy === id + per && prev ? prev : p;
    const lk = seed.lk || '', ld = seed.ld || '', sk = skor(lk, ld);
    const due = tenggatPeriode(per, S.settings.tenggat_hari);
    const dis = canEd ? '' : 'disabled';
    const rule = aturanFor(per);
    const pjA = activePj(p.id);
    const cekI = iruCek(r);
    if (canEd && cekI.wajib && !cekI.siap) return pageHead('Pemantauan ' + fmtPeriode(per), `Risiko ${esc(r.nomor)} — ${esc(r.pernyataan)}`, '', 'Kembali') +
      `<div class="card iru-gerbang" role="alert"><div class="alert a-warn" style="margin:0">${ic('gauge')}<div><b>IRU & Manual IRU belum diisi</b><br>${esc(cekI.pesan)}</div></div>
        <div class="row" style="margin-top:14px"><button class="btn pri" id="pm-ke-iru">${ic('gauge')} Isi IRU & Manual IRU sekarang</button><button class="btn" onclick="back('pemantauan')">Kembali</button></div></div>`;
    const aiOn = S.fitur && S.fitur.pemantauanAi !== false;
    return pageHead('Pemantauan ' + fmtPeriode(per), `Risiko ${esc(r.nomor)} — ${esc(r.pernyataan)}`, p.id ? pill(p.status_persetujuan) : pill('', 'Belum diisi'), 'Kembali') +
      (p.status_persetujuan === 'DIKEMBALIKAN' && pjA ? `<div class="alert a-warn">${ic('undo')}<div><b>Dikembalikan:</b> ${esc(((D.rwBy[pjA.id] || []).slice().sort(by('waktu', -1))[0] || {}).catatan || '')}</div></div>` : '') +
      (locked ? `<div class="alert a-info">${ic('lock')}<div>Pemantauan periode ini sedang diproses dan terkunci.</div></div>` : '') +
      (todayWIT() > due ? `<div class="alert a-warn">${ic('clock')}<div>Melewati tenggat ${fmtDate(due)}; isian ditandai terlambat.</div></div>` : '') +
      (canEd && cekI.wajib && cekI.belumDisetujui ? `<div class="alert a-info">${ic('info')}<div>IRU & Manual IRU sudah diisi tetapi belum disetujui; nilai aktual IRU dapat dicatat setelah IRU disetujui.</div></div>` : '') +
      `<div class="g"><section class="card c8"><form id="pmf" novalidate data-dirty="0">
      ${kin ? `<h2 style="margin-bottom:12px">Besaran risiko periode ini</h2>${lvlPick('lk', 'Level kemungkinan', lk, KEM()).replace(/<input /g, `<input ${dis} `)}${lvlPick('ld', 'Level dampak', ld, DAM()).replace(/<input /g, `<input ${dis} `)}
        <div class="score-box" aria-live="polite" id="pm-score">Besaran ${sk ? lvlBadge(sk) : '–'} <span>${esc(sk ? lvlText(sk) : '')}</span>${sk && Number(sk) >= 12 && Number(r.skor) < 12 ? `<span class="pill p-bad">Naik ke ≥ 12: lengkapi mitigasi & IRU</span>` : ''}</div>
        <div style="height:12px"></div>${F.area('ket_perubahan', 'Penjelasan perubahan besaran risiko', seed.ket_perubahan, { req: true, ro: !canEd })}`
        : `<h2 style="margin-bottom:12px">Progres rencana aksi</h2><div class="grid2">${F.text('progres', 'Progres (%)', seed.progres, { req: true, type: 'number', attrs: 'min="0" max="100" ' + dis })}</div>${F.area('kesesuaian', 'Kesesuaian pelaksanaan dengan timeline dan output yang diharapkan', seed.kesesuaian, { req: true, ro: !canEd })}`}
      ${mits.length ? `<h2 style="margin:18px 0 10px">Realisasi mitigasi</h2>${mits.map(m => { const x = (D.realBy[m.id] || []).find(y => y.periode === per) || (S.ui.pmCopy === id + per ? (D.realBy[m.id] || []).filter(y => y.periode < per).sort(by('periode', -1))[0] : null) || {}; return `<div class="card" style="box-shadow:none;border:1px solid var(--line)" data-mit="${m.id}"><b>${esc(m.rencana_aksi)}</b><div class="small muted">Target ${esc(m.target_output)} · ${fmtDate(m.jadwal_selesai)}</div>
        <div class="grid3" style="margin-top:10px">${F.sel('st_' + m.id, 'Status', S.refs.status_mitigasi.filter(aktif).sort(by(x => Number(x.urutan))).map(s => [s.kode, s.nama]), x.status || 'BELUM_MULAI', { blank: false, ro: !canEd })}${F.text('pg_' + m.id, 'Progres (%)', x.progres || 0, { type: 'number', attrs: 'min="0" max="100" ' + dis })}${F.sel('sj_' + m.id, 'Sesuai jadwal?', [['YA', 'Ya'], ['TIDAK', 'Tidak']], x.sesuai_jadwal, { ro: !canEd })}</div>
        <div class="grid2">${F.text('ro_' + m.id, 'Realisasi output (mis. nomor Nota Dinas/laporan)', x.realisasi_output, { ro: !canEd })}${F.text('kd_' + m.id, 'Kendala', x.kendala, { ro: !canEd })}</div>
        <div class="row">${x.id_berkas ? `<button type="button" class="btn sm" data-pv="${x.id_berkas}">${ic('eye', 'sm')} Lihat bukti</button>` : ''}${canEd ? `<button type="button" class="btn sm" data-up="${m.id}">${ic('ul', 'sm')} Unggah bukti (opsional)</button>` : ''}<input type="hidden" name="bk_${m.id}" value="${attr(x.id_berkas || '')}"></div></div>`; }).join('')}` : ''}
      ${irus.length ? `<h2 style="margin:18px 0 10px">Nilai aktual IRU</h2>${irus.map(i => { const d = (D.diBy[i.id] || []).find(y => y.periode === per) || {}; const tl = i.konsolidasi === 'TLKV' && !d.id ? lastIru(i, per) : null; return `<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="row"><b style="margin-right:auto">${esc(i.kode + ' ' + i.nama)}</b><span id="ist_${i.id}">${d.status ? pill(d.status) : ''}</span></div><div class="small muted">${esc(iruBand(i))} ${esc(i.satuan)}${tl ? ' · Nilai terakhir (TLKV): ' + esc(tl.nilai) + ' (' + fmtPeriode(tl.periode) + ')' : ''}</div>
        <div class="grid2" style="margin-top:8px">${F.text('iv_' + i.id, 'Nilai (' + i.satuan + ') — kosongkan atau "N/A" bila tidak ada data', d.nilai ?? '', { attrs: dis + ' inputmode="decimal" data-iru="' + i.id + '"' })}${F.text('ik_' + i.id, 'Keterangan', d.keterangan, { ro: !canEd })}</div></div>`; }).join('')}<p class="hint">Status IRU menjadi bahan pertimbangan; level kemungkinan tidak diubah otomatis.</p>` : ''}
      ${kin ? `<h2 style="margin:18px 0 10px">Tren & rencana bulan berikutnya</h2><div class="grid2">${F.sel('tren', 'Tren risiko bulan berikutnya', [['NAIK', '↑ Naik'], ['TETAP', '→ Tetap'], ['TURUN', '↓ Turun']], seed.tren, { req: true, ro: !canEd })}${F.sel('dasar_tren', 'Dasar tren', [['IRU', 'Status IRU'], ['BEBAS', 'Keterangan pemilik risiko']], seed.dasar_tren || (irus.length ? 'IRU' : 'BEBAS'), { req: true, ro: !canEd })}</div>${F.area('proyeksi', 'Keterangan tren', seed.proyeksi, { ro: !canEd, rows: 2 })}` : ''}
      ${F.area('rencana', 'Rencana periode berikutnya', seed.rencana, { ro: !canEd, rows: 2 })}${kin ? F.area('kendala', 'Kendala', seed.kendala, { ro: !canEd, rows: 2 }) : F.area('kendala', 'Kendala (jika ada)', seed.kendala, { ro: !canEd, rows: 2 })}
      </form>${canEd ? `<div class="sticky-bar">${prev && !p.id ? `<button class="btn" id="pm-copy">${ic('copy')} Salin periode sebelumnya</button>` : ''}<span class="spacer"></span><button class="btn" id="pm-save">Simpan Draf</button>${has('pengajuan.ajukan') ? `<button class="btn pri" id="pm-sub">${ic('send')} Simpan & Ajukan</button>` : ''}</div>` : ''}</section>
      <aside class="card c4">${canEd && aiOn ? `<div class="ai-pm" id="pm-ai"><div class="row" style="gap:10px"><img data-kira-avatar src="${attr(kiraAvatar())}" alt="" class="ai-pm-av"><div style="margin-right:auto"><b>Masukan ${esc(KIRA.nama)}</b><div class="small muted">Saran besaran dari IRU, riwayat tahun ini & tahun lalu, rencana aksi, dan LED.</div></div></div><button type="button" class="btn sm pri" id="pm-ai-btn" style="margin-top:10px;width:100%">${ic('sparkle', 'sm')} Minta masukan AI</button><div id="pm-ai-out" aria-live="polite"></div></div>` : ''}<h2 style="margin-bottom:10px">Referensi</h2>${kin ? `<div class="kv-row"><span>Besaran awal</span>${lvlBadge(r.skor)}</div><div class="kv-row"><span>Residual harapan</span>${lvlBadge(r.skor_target)}</div>` : ''}
        <div class="kv-row"><span>Periode sebelumnya</span><span>${prev ? (kin ? lvlBadge(prev.skor) : esc(prev.progres) + '%') + ' <span class="small muted">' + fmtPeriode(prev.periode) + '</span>' : '–'}</span></div>
        ${prev && prev.ket_perubahan ? `<p class="small" style="margin-top:8px">${esc(prev.ket_perubahan)}</p>` : ''}
        <h3 class="small muted" style="margin:14px 0 6px">LED TAHUN BERJALAN (TERKAIT)</h3>${leds.map(l => `<div class="small" style="margin-bottom:6px">• ${fmtDate(l.waktu)} — ${esc(l.kejadian)}</div>`).join('') || '<p class="small muted">Tidak ada.</p>'}
        <p class="small muted" style="margin-top:10px">Aturan IRU periode ini: batas aman ${rule.amanInklusif !== false ? 'termasuk Aman' : 'termasuk Waspada'}; batas luar ${rule.batasInklusif !== false ? 'termasuk Waspada' : 'termasuk Awas'}.</p></aside></div>`;
  },
  after({ id, periode }) {
    const keIru = $('#pm-ke-iru');
    if (keIru) { keIru.onclick = () => go('risikoDetail', { id, tab: 'iru', isiIru: 1 }); arahkanKeIru(id); return; }
    const f = $('#pmf'); if (!f) return; const r = D.risiko[id], per = periode || S.ui.pmPer || periodNow();
    const aib = $('#pm-ai-btn'); if (aib) aib.onclick = e => mintaAiPemantauan(e.currentTarget, 'isi', id, per, f);
    f.oninput = e => {
      f.dataset.dirty = '1';
      if (e.target.name === 'lk' || e.target.name === 'ld') { const v = F.read(f), s = skor(v.lk, v.ld); $('#pm-score').innerHTML = `Besaran ${s ? lvlBadge(s) : '–'} <span>${esc(s ? lvlText(s) : '')}</span>${s >= 12 && Number(r.skor) < 12 ? '<span class="pill p-bad">Naik ke ≥ 12: lengkapi mitigasi & IRU</span>' : ''}`; }
      if (e.target.dataset.iru) { const i = D.iru[e.target.dataset.iru], st = statusIru(i, e.target.value, aturanFor(per)); $('#ist_' + i.id).innerHTML = st ? pill(st) : (e.target.value ? pill('', 'N/A') : ''); }
    };
    f.onchange = f.oninput;
    $$('[data-pv]', f).forEach(b => b.onclick = () => previewFile(b.dataset.pv, b));
    $$('[data-up]', f).forEach(b => b.onclick = () => pickAndUpload({ jenis: 'BUKTI', id_ref: id, accept: 'application/pdf,image/jpeg,image/png', btn: b, onDone: x => { merge('berkas', x.berkas); reindex(); $(`[name="bk_${b.dataset.up}"]`, f).value = x.berkas.id; b.insertAdjacentHTML('beforebegin', `<span class="pill p-ok">${esc(x.berkas.nama_file)}</span>`); } }));
    const cp = $('#pm-copy'); if (cp) cp.onclick = () => { S.ui.pmCopy = id + per; rerender(); toast('Data periode sebelumnya disalin. Periksa kembali sebelum mengajukan.', 'warn'); };
    const save = async (btn, submit) => {
      if (!F.check(f)) return; const v = F.read(f);
      const payload = { id_risiko: id, periode: per, lk: v.lk, ld: v.ld, ket_perubahan: v.ket_perubahan, tren: v.tren, dasar_tren: v.dasar_tren, proyeksi: v.proyeksi, rencana: v.rencana, kendala: v.kendala, progres: v.progres, kesesuaian: v.kesesuaian,
        realisasi: (D.mitBy[id] || []).filter(aktif).map(m => ({ id_mitigasi: m.id, status: v['st_' + m.id], progres: v['pg_' + m.id], sesuai_jadwal: v['sj_' + m.id], realisasi_output: v['ro_' + m.id], kendala: v['kd_' + m.id], id_berkas: v['bk_' + m.id] })).filter(x => x.status !== undefined),
        data_iru: (D.iruBy[id] || []).filter(i => aktif(i) && official(i)).map(i => ({ id_iru: i.id, nilai: v['iv_' + i.id], keterangan: v['ik_' + i.id] })).filter(x => x.nilai !== undefined) };
      const res = await act(btn, () => api('apiSavePemantauan', payload), submit ? null : 'Pemantauan tersimpan.').catch(er => { if (er && er.kode === 'IRU_BELUM') arahkanKeIru(id, er.message); return null; }); if (!res) return;
      merge('pemantauan', res.pemantauan); merge('realisasi', res.realisasi); merge('data_iru', res.data_iru); reindex(); f.dataset.dirty = '0'; S.ui.pmCopy = null;
      if (res.data_iru.some(d => d.status === 'AWAS')) toast('Ada IRU berstatus Awas. Notifikasi email diantrekan ke PPB, Administrator, dan Manajer/Sub Manajer.', 'warn');
      if (submit) await submitObj('pemantauan', res.pemantauan.id, btn).catch(() => { });
      rerender();
    };
    const sv = $('#pm-save'); if (sv) sv.onclick = e => save(e.currentTarget, false);
    const sb = $('#pm-sub'); if (sb) sb.onclick = e => save(e.currentTarget, true);
  }
};

/** Notifikasi wajib IRU & Manual IRU, lalu arahkan ke tab IRU risiko (formulir langsung terbuka). */
function arahkanKeIru(id, pesan) {
  const r = D.risiko[id]; if (!r) return;
  let pergi = false;
  const ke = () => { if (pergi) return; pergi = true; go('risikoDetail', { id, tab: 'iru', isiIru: 1 }); };
  const m = Modal.open({ onClose: ke, title: 'Isi IRU & Manual IRU terlebih dahulu', body: `<div class="alert a-warn" role="alert" style="margin:0">${ic('gauge')}<div>${esc(pesan || iruCek(r).pesan)}</div></div>
    <p class="small muted" style="margin:12px 0 0">Setelah IRU & Manual IRU tersimpan (dan disetujui untuk pencatatan nilai aktual), kembali ke menu Pemantauan untuk mengisi pemantauan risiko ${esc(r.nomor)}.</p>`,
    foot: `<button class="btn pri" id="ki-ok">${ic('gauge')} Isi IRU & Manual IRU</button>` });
  $('#ki-ok', m.el).onclick = () => m.close();                    // menutup jendela = diarahkan ke formulir IRU
}
/* ---------- Masukan AI pemantauan (isi & tinjau) ---------- */
const TINGKAT_AI = { tinggi: ['AWAS', 'Tinggi'], sedang: ['WASPADA', 'Sedang'], rendah: ['DRAF', 'Rendah'] };
function drafPemantauan(f, id) {
  if (!f) return null; const v = F.read(f);
  return { lk: v.lk, ld: v.ld, ket_perubahan: v.ket_perubahan, tren: v.tren, progres: v.progres,
    iru: (D.iruBy[id] || []).filter(i => aktif(i) && official(i)).map(i => ({ id_iru: i.id, nilai: v['iv_' + i.id] })).filter(x => x.nilai !== undefined && x.nilai !== ''),
    realisasi: (D.mitBy[id] || []).filter(aktif).map(m => ({ id_mitigasi: m.id, status: v['st_' + m.id], progres: v['pg_' + m.id] })).filter(x => x.status !== undefined) };
}
async function mintaAiPemantauan(btn, mode, id, per, f, segar) {
  const out = $(mode === 'isi' ? '#pm-ai-out' : '#rv-ai-out'); if (!out) return;
  out.innerHTML = `<div class="ai-pm-load">${skel(3)}</div>`;
  let r;
  try { r = await act(btn, () => apiLangsung('apiAiPemantauan', [{ id_risiko: id, periode: per, mode, draf: drafPemantauan(f, id), segar: !!segar }])); }
  catch (e) { out.innerHTML = `<div class="alert a-bad" style="margin-top:10px">${ic('alert')}<div>${esc(e.message || 'Masukan AI gagal.')}</div></div>`; return; }
  const ai = r.ai, kin = (D.risiko[id] || {}).jenis === 'KINERJA';
  const anom = (ai && ai.anomali && ai.anomali.length ? ai.anomali : []).concat((r.temuan || []).filter(t => !(ai && ai.anomali || []).some(a => a.pesan === t.pesan)));
  const daftarAnom = anom.length ? `<ul class="ai-anom">${anom.map(a => `<li><span class="pill ${STATUS_INFO[TINGKAT_AI[a.tingkat] ? TINGKAT_AI[a.tingkat][0] : 'DRAF'][1]}">${TINGKAT_AI[a.tingkat] ? TINGKAT_AI[a.tingkat][1] : 'Info'}</span> ${esc(a.pesan)}</li>`).join('')}</ul>` : '<p class="small muted">Tidak ada anomali yang terdeteksi.</p>';
  const saran = ai && ai.saran ? ai.saran : (kin && r.saranAturan ? Object.assign({ level: lvlText(r.saranAturan.skor) }, r.saranAturan) : null);
  const iruRiw = (r.ringkas.iru || []).map(i => `<div class="small" style="margin-top:4px"><b>${esc(i.kode)}</b> ${i.riwayat.map(h => `${esc(fmtPeriode(h.periode).replace(/ \d{4}$/, ''))}: ${esc(h.nilai)}${h.status ? ' ' + pill(h.status) : ''}`).join(' · ') || '<span class="muted">belum ada riwayat</span>'}${i.nilai !== '' ? ` → <b>${esc(i.nilai)}</b> ${i.status ? pill(i.status) : ''}` : ''}</div>`).join('');
  out.innerHTML = `<div class="ai-pm-hasil">
    ${saran && kin ? `<div class="ai-saran"><div class="small muted">${ai && ai.saran ? 'Saran besaran' : 'Perkiraan aturan sederhana'}</div><div class="row" style="gap:8px;margin:4px 0">${lvlBadge(saran.skor)} <b>${esc(saran.level || lvlText(saran.skor))}</b><span class="small muted">K${esc(saran.lk)} × D${esc(saran.ld)}</span></div><p class="small" style="margin:0">${esc(saran.alasan || '')}</p>
      ${mode === 'isi' && f ? `<button type="button" class="btn sm" id="ai-terap" style="margin-top:8px">${ic('check', 'sm')} Pakai saran ini</button>` : ''}</div>` : ''}
    ${ai && ai.tren ? `<div class="small" style="margin-top:8px"><b>Tren bulan berikutnya:</b> ${esc({ NAIK: '↑ Naik', TETAP: '→ Tetap', TURUN: '↓ Turun' }[ai.tren])}${ai.alasanTren ? ' — ' + esc(ai.alasanTren) : ''}</div>` : ''}
    <h3 class="ai-h">${ic('alert', 'sm')} Anomali & pemeriksaan</h3>${daftarAnom}
    ${(r.ringkas.iru || []).length ? `<h3 class="ai-h">${ic('gauge', 'sm')} Tren & nilai IRU sebelumnya</h3>${ai && ai.trenIru ? `<p class="small" style="margin:0 0 4px">${esc(ai.trenIru)}</p>` : ''}${iruRiw}` : ''}
    <div class="small muted" style="margin-top:8px">Periode sebelumnya: ${r.ringkas.sebelum ? (r.ringkas.sebelum.skor !== '' ? lvlBadge(r.ringkas.sebelum.skor) : esc(r.ringkas.sebelum.progres) + '%') + ' (' + esc(fmtPeriode(r.ringkas.sebelum.periode)) + ')' : '–'} · Tahun lalu: ${r.ringkas.tahunLalu ? lvlBadge(r.ringkas.tahunLalu.skor) : '–'} · LED periode ini: ${r.ringkas.led}</div>
    ${ai && ai.catatan && ai.catatan.length ? `<h3 class="ai-h">${ic('edit', 'sm')} Catatan</h3><ul class="ai-anom">${ai.catatan.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${mode === 'tinjau' && ai && ai.pertanyaan && ai.pertanyaan.length ? `<h3 class="ai-h">${ic('chat', 'sm')} Pertanyaan klarifikasi</h3><ul class="ai-anom">${ai.pertanyaan.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${ai && ai.ringkasan ? `<p class="small" style="margin:8px 0 0">${esc(ai.ringkasan)}</p>` : ''}
    <p class="small muted ai-kaki">${ai ? `Oleh ${esc(ai.penyedia)} · ${esc(ai.model)}${r.cached ? ' · tersimpan' : ''}. ` : esc(r.aiGalat || '') + ' '}Masukan bersifat saran; keputusan tetap pada pengisi/pemeriksa. <button type="button" class="btn ghost sm" id="ai-ulang">${ic('refresh', 'sm')} Analisis ulang</button></p></div>`;
  const t = $('#ai-terap', out);
  if (t && f && saran) t.onclick = () => {
    ['lk', 'ld'].forEach(k => { const x = $(`input[name="${k}"][value="${saran[k]}"]`, f); if (x && !x.disabled) { x.checked = true; x.dispatchEvent(new Event('input', { bubbles: true })); } });
    if (ai && ai.tren) { const s = $('[name="tren"]', f); if (s && !s.disabled) { s.value = ai.tren; s.dispatchEvent(new Event('change', { bubbles: true })); } }
    const k = $('[name="ket_perubahan"]', f); if (k && !k.value.trim() && saran.alasan) k.value = saran.alasan;
    toast('Saran diterapkan. Periksa dan sesuaikan penjelasan sebelum menyimpan.', 'success');
  };
  $('#ai-ulang', out).onclick = e => mintaAiPemantauan(e.currentTarget, mode, id, per, f, true);
}

/* ---------- Mitigasi (lintas risiko) ---------- */
VIEWS.mitigasi = {
  title: 'Mitigasi', ctx: true,
  render() {
    const pg = ctxPiagam(); if (!pg) return pageHead('Mitigasi') + `<div class="card">${emptyState('Belum ada piagam.')}</div>`;
    const rows = () => S.data.mitigasi.filter(m => D.risiko[m.id_risiko] && D.risiko[m.id_risiko].id_piagam === pg.id);
    const last = m => (D.realBy[m.id] || []).slice().sort(by('periode', -1))[0] || {};
    return pageHead('Mitigasi', `Rencana dan realisasi mitigasi · Piagam ${esc(pg.nomor)}. Realisasi diisi melalui pemantauan bulanan.`) + `<div class="card">${table('mt', { rows, exportName: 'Mitigasi', sort: 'jadwal_selesai',
      onRow: id => { const m = D.mitigasi[id]; const r = D.risiko[m.id_risiko]; if (canEditScope(r.id_upr, r.id_unit_kerja) && has('mitigasi.ubah')) mitForm(r, m); else go('risikoDetail', { id: r.id, tab: 'mitigasi' }); },
      filters: [{ k: 'unit', l: 'Unit', opts: S.org.unit_kerja.filter(u => u.id_upr === pg.id_upr).map(u => [u.id, u.kode]), get: m => D.risiko[m.id_risiko].id_unit_kerja }, { k: 'st', l: 'Status', opts: S.refs.status_mitigasi.map(s => [s.kode, s.nama]), get: m => last(m).status || 'BELUM_MULAI' }, { k: 'status_aktif', l: 'Aktif', opts: [['YA', 'Aktif'], ['TIDAK', 'Nonaktif']] }],
      cols: [{ k: 'nr', l: 'Risiko', v: m => `<b>${esc(D.risiko[m.id_risiko].nomor)}</b>`, t: m => D.risiko[m.id_risiko].nomor }, { k: 'rencana_aksi', l: 'Rencana aksi', cls: 'full', v: m => `<span class="clamp">${esc(m.rencana_aksi)}</span>${m._pending ? '<div class="small muted">menyimpan…</div>' : ''}${!aktif(m) ? ' ' + pill('TIDAK') : ''}` },
        { k: 'output', l: 'Output / target', v: m => `${esc(m.output)}<div class="small muted">${esc(m.target_output)}</div>`, t: m => m.output + ' / ' + m.target_output }, { k: 'penanggung_jawab', l: 'Penanggung jawab' },
        { k: 'jadwal_selesai', l: 'Jadwal', v: m => `<span class="nowrap">${fmtDate(m.jadwal_mulai)} –<br>${fmtDate(m.jadwal_selesai)}</span>${m.jadwal_selesai < todayWIT() && last(m).status !== 'SELESAI' && aktif(m) ? '<div>' + pill('DITOLAK', 'Lewat jadwal') + '</div>' : ''}`, t: m => m.jadwal_mulai + ' s.d. ' + m.jadwal_selesai },
        { k: 'pg', l: 'Progres', cls: 'num', v: m => (last(m).progres || 0) + '%', s: m => Number(last(m).progres) || 0, t: m => (last(m).progres || 0) + '%' }, { k: 'st', l: 'Status', v: m => pill(last(m).status || 'BELUM_MULAI'), t: m => (STATUS_INFO[last(m).status || 'BELUM_MULAI'] || [''])[0] }] })}</div>`;
  },
  after() { tableMount('mt'); }
};

/* ---------- IRU (lintas risiko) ---------- */
VIEWS.iru = {
  title: 'IRU & Manual IRU', ctx: true,
  render() {
    const pg = ctxPiagam(); if (!pg) return pageHead('IRU') + `<div class="card">${emptyState('Belum ada piagam.')}</div>`;
    const rows = () => S.data.iru.filter(i => D.risiko[i.id_risiko] && D.risiko[i.id_risiko].id_piagam === pg.id);
    const inc = ctxRisks().filter(iruIncomplete);
    return pageHead('IRU & Manual IRU', 'Indikator Risiko Utama sebagai sinyal awal. Status: Aman, Waspada, Awas.') +
      (inc.length ? `<div class="alert a-warn">${ic('alert')}<div>${inc.length} risiko utama belum memiliki IRU: ${inc.map(r => `<a href="javascript:void(0)" onclick="go('risikoDetail',{id:'${r.id}',tab:'iru'})">${esc(r.nomor)}</a>`).join(', ')}.</div></div>` : '') +
      `<div class="card">${table('ir', { rows, exportName: 'IRU', sort: 'kode', onRow: id => go('risikoDetail', { id: D.iru[id].id_risiko, tab: 'iru' }),
        filters: [{ k: 'polarisasi', l: 'Polarisasi', opts: [['MINIMIZE', 'Minimize'], ['MAXIMIZE', 'Maximize'], ['STABILIZE', 'Stabilize']] }, { k: 'st', l: 'Status terakhir', opts: [['AMAN', 'Aman'], ['WASPADA', 'Waspada'], ['AWAS', 'Awas'], ['NA', 'Belum ada data']], get: i => (lastIru(i) || {}).status || 'NA' },
          { k: 'status_persetujuan', l: 'Persetujuan', opts: ['DRAF', 'MENUNGGU_PPB', 'MENUNGGU_ADMIN', 'MENUNGGU_KOORDINATOR', 'MENUNGGU_PERSETUJUAN', 'DISETUJUI', 'DIKEMBALIKAN', 'DITOLAK'].map(s => [s, STATUS_INFO[s][0]]) }],
        cols: [{ k: 'kode', l: 'Kode', v: i => `<b>${esc(i.kode)}</b>`, s: i => i.kode.replace(/\d+/g, n => n.padStart(3, '0')) }, { k: 'nama', l: 'Nama IRU', v: i => `<span class="clamp">${esc(i.nama)}</span>${!aktif(i) ? ' ' + pill('TIDAK') : ''}` },
          { k: 'polarisasi', l: 'Polarisasi' }, { k: 'batas', l: 'Ambang', sort: false, v: i => `<span class="small">${esc(iruBand(i))}</span>`, t: i => iruBand(i) }, { k: 'periode_pelaporan', l: 'Periode' },
          { k: 'last', l: 'Nilai terakhir', v: i => { const d = lastIru(i); return d ? `${esc(d.nilai)} ${esc(i.satuan)}<div class="small muted">${fmtPeriode(d.periode)}</div>` : '–'; }, t: i => { const d = lastIru(i); return d ? d.nilai + ' (' + d.periode + ')' : ''; } },
          { k: 'st', l: 'Status', v: i => { const d = lastIru(i); return d && d.status ? pill(d.status) : '<span class="small muted">N/A</span>'; }, t: i => (lastIru(i) || {}).status || 'N/A' },
          { k: 'status_persetujuan', l: 'Persetujuan', v: i => pill(i.status_persetujuan), t: i => (STATUS_INFO[i.status_persetujuan] || [''])[0] }] })}</div>`;
  },
  after() { tableMount('ir'); }
};

/* ---------- LED ---------- */
VIEWS.led = {
  title: 'Loss Event Database (LED)',
  render() {
    const rows = () => S.data.led.slice();
    const can = has('led.kelola');
    const q = r => 'Q' + Math.ceil(Number(String(r.waktu).slice(5, 7)) / 3);
    return pageHead('Loss Event Database (LED)', 'Catatan kejadian kerugian/risiko tahun berjalan, teridentifikasi dalam profil risiko maupun tidak.', can ? `<button class="btn pri" id="led-new">${ic('plus')} Catat Kejadian</button>` : '') +
      `<div class="card">${table('ld', { rows, exportName: 'Rekap_LED', sort: 'waktu', dir: -1, onRow: id => ledForm(D.led[id]),
        filters: [{ k: 'th', l: 'Tahun', opts: [...new Set(S.data.led.map(l => String(l.waktu).slice(0, 4)))].sort().reverse().map(y => [y, y]), get: r => String(r.waktu).slice(0, 4) }, { k: 'tw', l: 'Triwulan', opts: [['Q1', 'Triwulan I'], ['Q2', 'Triwulan II'], ['Q3', 'Triwulan III'], ['Q4', 'Triwulan IV']], get: q },
          { k: 'id_upr', l: 'UPR', opts: S.org.upr.filter(u => S.data.led.some(l => l.id_upr === u.id)).map(u => [u.id, u.kode]) }, { k: 'id_unit_kerja', l: 'Unit', opts: S.org.unit_kerja.filter(u => S.data.led.some(l => l.id_unit_kerja === u.id)).map(u => [u.id, u.kode]) },
          { k: 'tk', l: 'Keterkaitan', opts: [['YA', 'Terkait risiko'], ['TIDAK', 'Tidak terkait']], get: r => r.id_risiko ? 'YA' : 'TIDAK' }, { k: 'status_aktif', l: 'Aktif', opts: [['YA', 'Aktif'], ['TIDAK', 'Nonaktif']] }],
        cols: [{ k: 'waktu', l: 'Waktu', v: r => `<span class="nowrap">${fmtDate(r.waktu, String(r.waktu).length > 10)}</span>${r.luar_biasa === 'YA' ? '<div>' + pill('AWAS', 'Luar biasa') + '</div>' : ''}${r._pending ? '<div class="small muted">menyimpan…</div>' : ''}`, t: r => r.waktu },
          { k: 'lokasi', l: 'Lokasi' }, { k: 'kejadian', l: 'Kejadian', cls: 'full', v: r => `<span class="clamp">${esc(r.kejadian)}</span>${r.id_risiko && D.risiko[r.id_risiko] ? `<div class="small muted">Risiko ${esc(D.risiko[r.id_risiko].nomor)}</div>` : ''}${!aktif(r) ? pill('TIDAK') : ''}` },
          { k: 'penyebab', l: 'Penyebab', v: r => `<span class="clamp">${esc(r.penyebab)}</span>` }, { k: 'dampak', l: 'Dampak', v: r => `<span class="clamp">${esc(r.dampak)}</span>` },
          { k: 'mitigasi', l: 'Mitigasi', v: r => `<span class="clamp">${esc(r.mitigasi)}</span>` }, { k: 'kondisi_setelah', l: 'Kondisi setelah mitigasi', v: r => `<span class="clamp">${esc(r.kondisi_setelah)}</span>` },
          { k: 'id_unit_kerja', l: 'Unit', v: r => esc(unitName(r.id_unit_kerja)), t: r => unitName(r.id_unit_kerja) }] })}</div>`;
  },
  after() { tableMount('ld'); const b = $('#led-new'); if (b) b.onclick = () => ledForm(); }
};
function ledForm(l) {
  const can = has('led.kelola') && (!l || canEditScope(l.id_upr, l.id_unit_kerja));
  const upr = l ? l.id_upr : (S.me.id_upr || (S.org.upr[0] || {}).id);
  const units = S.org.unit_kerja.filter(u => u.id_upr === upr && aktif(u) && (!isUnitRole() || u.id === S.me.id_unit_kerja));
  const risks = S.data.risiko.filter(r => r.id_upr === upr && aktif(r)).sort(nomorCmp);
  const m = Modal.open({ title: l ? 'Kejadian risiko' : 'Catat kejadian', drawer: true, body: `<form id="lf" novalidate>
    ${isSA() && !l ? F.sel('id_upr', 'Unit pemilik risiko', S.org.upr.map(u => [u.id, u.nama]), upr, { req: true }) : ''}
    <div class="grid2">${F.text('waktu', 'Waktu kejadian', l ? String(l.waktu).slice(0, 16) : '', { req: true, type: 'datetime-local', ro: !can })}${F.text('lokasi', 'Lokasi', l ? l.lokasi : '', { req: true, ro: !can })}</div>
    ${F.sel('id_unit_kerja', 'Unit kerja', units.map(u => [u.id, u.kode + ' — ' + u.nama]), l ? l.id_unit_kerja : (isUnitRole() ? S.me.id_unit_kerja : ''), { req: true, ro: !can })}
    ${F.area('kejadian', 'Kejadian (penjelasan singkat)', l ? l.kejadian : '', { req: true, ro: !can, rows: 2 })}${F.area('penyebab', 'Penyebab', l ? l.penyebab : '', { req: true, ro: !can, rows: 2 })}${F.area('dampak', 'Dampak', l ? l.dampak : '', { req: true, ro: !can, rows: 2 })}
    ${F.area('mitigasi', 'Mitigasi yang dilakukan', l ? l.mitigasi : '', { ro: !can, rows: 2 })}${F.area('kondisi_setelah', 'Kondisi setelah mitigasi', l ? l.kondisi_setelah : '', { ro: !can, rows: 2 })}
    ${F.sel('id_risiko', 'Risiko terkait (opsional)', risks.map(r => [r.id, r.nomor + ' — ' + String(r.pernyataan).slice(0, 70)]), l ? l.id_risiko : '', { blank: 'Tidak terkait profil risiko', ro: !can })}
    <label class="chk"><input type="checkbox" name="luar_biasa" ${l && l.luar_biasa === 'YA' ? 'checked' : ''} ${can ? '' : 'disabled'}> Kejadian luar biasa (wajib dilaporkan paling lambat satu hari setelah kejadian)</label></form>`,
    foot: can ? `${l ? `<button class="btn ${aktif(l) ? 'danger' : ''}" id="lf-act">${aktif(l) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}<span class="spacer"></span><button class="btn" data-close>Batal</button><button class="btn pri" id="lf-ok">Simpan</button>` : `<button class="btn" data-close>Tutup</button>` });
  const f = $('#lf', m.el);
  const ok = $('#lf-ok', m.el); if (ok) ok.onclick = async () => {
    if (!F.check(f)) return; const v = F.read(f); v.id_upr = v.id_upr || upr;
    m.close();
    await optimistic({ table: 'led', local: Object.assign({}, l || {}, v, { status_aktif: l ? l.status_aktif : 'YA' }), call: () => api('apiSave', 'led', Object.assign(l ? { id: l.id, versi: l.versi } : {}, v)), okMsg: 'Kejadian tersimpan.' }).catch(() => { });
  };
  const a = $('#lf-act', m.el); if (a) a.onclick = () => { m.close(); setActive('led', l.id, !aktif(l), null, 'kejadian'); };
}

/* ===== 08_reports.js ===== */
/* =====================================================================
 * LAPORAN & DOKUMEN DRAF (cetak, Word, PDF, PPTX)
 * ===================================================================== */
function docShell(title, body, orient = 'portrait', size = 'A4') {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
  @page{size:${size} ${orient};margin:18mm 16mm}
  body{font-family:"Bookman Old Style","Times New Roman",serif;font-size:11.5pt;color:#111;line-height:1.45;margin:0}
  .ttl{text-align:center;font-size:15pt;margin:0 0 4px;font-weight:bold}.c{text-align:center}.small{font-size:9.5pt;color:#333}
  table.grid{width:100%;border-collapse:collapse;font-size:10pt;page-break-inside:auto}
  table.grid th{background:#0B2A5B;color:#fff;border:1px solid #0B2A5B;padding:6px;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  table.grid td{border:1px solid #555;padding:5px 6px;vertical-align:top}
  table.grid thead{display:table-header-group}table.grid tr{page-break-inside:avoid}
  .frame{border:6px double #0B2A5B;padding:26px 34px;min-height:240mm;box-sizing:border-box}
  .sig{width:100%;margin-top:28px}.sig td{vertical-align:top;text-align:center;width:50%;padding:0 10px}
  .sp{height:70px}.lv{display:inline-block;min-width:26px;padding:1px 6px;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .page{page-break-after:always}.page:last-child{page-break-after:auto}
  .kop{display:flex;align-items:center;gap:14px;border-bottom:3px double #000;padding-bottom:8px;margin-bottom:14px}.kop .t{flex:1;text-align:center;line-height:1.3}
  .meta td{padding:1px 6px 1px 0;vertical-align:top}.logo{width:70px;height:70px;object-fit:contain}
  .mxd{border-collapse:collapse;margin:8px auto}.mxd td{width:60px;height:44px;border:1px solid #fff;text-align:center;font-size:9pt;vertical-align:middle;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  h2{font-size:12.5pt;margin:14px 0 6px}
  </style></head><body>${body}</body></html>`;
}
const docLogo = k => INFO.logo && INFO.logo[k] ? `<img class="logo" src="${attr(INFO.logo[k])}" alt="">` : `<div class="logo" style="border:1px dashed #999;display:inline-grid;place-items:center;font-size:8pt;color:#666">Logo ${k === 'bc' ? 'BC' : 'Kemenkeu'}</div>`;
const lvDoc = s => { const l = levelOf(s); return s === '' || s === null || s === undefined ? '–' : `<span class="lv" style="background:${l ? l.warna : '#ddd'};color:${Number(s) >= 20 ? '#fff' : '#111'}">${s}</span>`; };
const LAP_DEF = {
  piagam: { l: 'Piagam Manajemen Risiko', d: 'Lembar piagam dengan bingkai, tiga butir pernyataan, satu penanda tangan.', size: 'F4' },
  komitmen: { l: 'Pernyataan Komitmen', d: 'Dua logo, lima butir komitmen, dua penanda tangan.', size: 'F4' },
  daftar: { l: 'Daftar Risiko', d: 'Sasaran, kejadian risiko, besaran awal, residual harapan.', size: 'F4' },
  profil: { l: 'Profil dan Peta Risiko', d: 'Identifikasi, analisis, evaluasi, prioritas, dan peta risiko.', size: 'A4', orient: 'landscape' },
  nota: { l: 'Laporan Pemantauan — Nota Dinas', d: 'Nota dinas pengantar laporan pemantauan.', size: 'A4' },
  lampiran: { l: 'Lampiran Laporan Pemantauan', d: 'Peta aktual, ikhtisar perubahan besaran, penjelasan per risiko.', size: 'A4', orient: 'landscape', pptx: true },
  led: { l: 'Rekap LED', d: 'Rekap kejadian s.d. triwulan, delapan kolom.', size: 'A4', orient: 'landscape' }
};
const DEF_TEXT = {
  piagam: 'Menetapkan profil risiko sebagaimana tercantum dalam Daftar Risiko terlampir sebagai bagian yang tidak terpisahkan dari Piagam Manajemen Risiko ini.\nMelaksanakan pengelolaan risiko secara konsisten, meliputi identifikasi, analisis, evaluasi, penanganan, pemantauan, dan pelaporan risiko.\nMelakukan pemantauan dan reviu atas pelaksanaan manajemen risiko secara berkala serta melaporkannya sesuai ketentuan.',
  komitmen: 'Menerapkan manajemen risiko secara terintegrasi dalam proses pengambilan keputusan dan pelaksanaan tugas.\nMenetapkan dan melaksanakan rencana penanganan risiko sesuai jadwal.\nMemantau risiko dan indikator risiko utama secara berkala.\nMenyampaikan laporan pemantauan risiko secara tepat waktu.\nMembangun budaya sadar risiko di lingkungan unit kerja.'
};
VIEWS.laporan = {
  title: 'Laporan', ctx: true,
  render() {
    const L = S.ui.lap || (S.ui.lap = { jenis: 'daftar' });
    const pg = L.piagam && D.piagam[L.piagam] ? D.piagam[L.piagam] : ctxPiagam();
    if (!pg) return pageHead('Laporan') + `<div class="card">${emptyState('Belum ada piagam.')}</div>`;
    const def = LAP_DEF[L.jenis];
    const yr = String(pg.tahun);
    const txt = store.get('lapText', {});
    const params = {
      piagam: () => F.area('teks', 'Tiga butir pernyataan (satu butir per baris)', txt.piagam || DEF_TEXT.piagam, { rows: 6, hint: 'Sesuaikan dengan redaksi resmi contoh Piagam unit Anda.' }),
      komitmen: () => F.area('teks', 'Lima butir komitmen (satu butir per baris)', txt.komitmen || DEF_TEXT.komitmen, { rows: 7, hint: 'Sesuaikan dengan redaksi resmi contoh Pernyataan Komitmen.' }),
      nota: () => `<div class="grid2">${F.sel('mode', 'Periode laporan', [['BULAN', 'Bulanan'], ['TW', 'Sampai dengan triwulan']], L.mode || 'TW', { blank: false })}${L.mode === 'BULAN' ? F.sel('periode', 'Bulan', periodsOf(yr).map(p => [p, fmtPeriode(p)]), L.periode || periodNow(), { blank: false }) : F.sel('tw', 'Triwulan', [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV']], L.tw || Math.max(1, Math.ceil(Number(periodNow().slice(5)) / 3)), { blank: false })}
        ${F.text('nomor', 'Nomor nota dinas (boleh kosong)', L.nomor || '')}${F.text('yth', 'Yth.', L.yth || '')}${F.text('dari', 'Dari', L.dari || pg.penanda_jabatan || '')}${F.text('sifat', 'Sifat', L.sifat || 'Biasa')}${F.text('hal', 'Hal', L.hal || '')}${F.text('tanggal', 'Tanggal', L.tanggal || todayWIT(), { type: 'date' })}</div>${F.area('dasar', 'Dasar', L.dasar || 'Keputusan Menteri Keuangan Nomor 105/KMK.01/2022 tentang Pedoman Pelaksanaan Manajemen Risiko di Lingkungan Kementerian Keuangan.', { rows: 2 })}${F.area('tembusan', 'Tembusan (satu per baris)', L.tembusan || '', { rows: 2 })}`,
      lampiran: () => `<div class="grid2">${F.sel('mode', 'Periode laporan', [['BULAN', 'Bulanan'], ['TW', 'Sampai dengan triwulan']], L.mode || 'TW', { blank: false })}${L.mode === 'BULAN' ? F.sel('periode', 'Bulan', periodsOf(yr).map(p => [p, fmtPeriode(p)]), L.periode || periodNow(), { blank: false }) : F.sel('tw', 'Triwulan', [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV']], L.tw || Math.max(1, Math.ceil(Number(periodNow().slice(5)) / 3)), { blank: false })}</div>`,
      led: () => F.sel('tw', 'Sampai dengan triwulan', [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV']], L.tw || Math.max(1, Math.ceil(Number(periodNow().slice(5)) / 3)), { blank: false }),
      daftar: () => '', profil: () => ''
    };
    return pageHead('Laporan', 'Semua dokumen berupa draf dengan area tanda tangan kosong; tanda tangan dilakukan manual.') +
      `<div class="g"><section class="c4"><div class="stack">${Object.keys(LAP_DEF).map(k => `<button class="card" style="width:100%;text-align:left;border:${L.jenis === k ? '2px solid var(--navy)' : '1px solid transparent'};cursor:pointer;font:inherit;color:inherit" data-lap="${k}" aria-pressed="${L.jenis === k}"><b>${esc(LAP_DEF[k].l)}</b><div class="small muted">${esc(LAP_DEF[k].d)}</div></button>`).join('')}</div></section>
      <section class="card c8"><h2>${esc(def.l)}</h2><p class="small muted">Piagam: <b>${esc(pg.nomor)}</b> (${esc(pg.tahun)}) · ${esc(uprName(pg.id_upr))} — ubah melalui pemilih piagam di bilah atas.</p><form id="lpf" novalidate>${params[L.jenis]()}<label class="chk"><input type="checkbox" name="draf" ${L.draf === 'YA' || pg.status === 'DRAF' ? 'checked' : ''} ${pg.status === 'DRAF' ? 'disabled' : ''}> Sertakan data yang belum disetujui${pg.status === 'DRAF' ? ' (otomatis untuk piagam draf)' : ''}</label></form>
      <div class="row" style="margin-top:6px"><button class="btn pri" id="lp-prev">${ic('eye')} Pratinjau</button><button class="btn" id="lp-print">${ic('print')} Cetak</button>${has('laporan.ekspor') ? `<button class="btn" id="lp-doc">${ic('dl')} Word</button><button class="btn" id="lp-pdf">${ic('dl')} PDF</button>${def.pptx ? `<button class="btn" id="lp-ppt">${ic('dl')} PPTX</button>` : ''}` : ''}</div>
      <p class="hint" style="margin-top:10px">Ukuran kertas: ${esc(def.size)}${def.orient ? ' mendatar' : ''}. Word diunduh sebagai dokumen .doc yang dapat dibuka dan disunting di Microsoft Word.${def.pptx ? ' PPTX: satu risiko per slide.' : ''}</p></section></div>`;
  },
  after() {
    const L = S.ui.lap;
    $$('[data-lap]').forEach(b => b.onclick = () => { L.jenis = b.dataset.lap; rerender(); });
    const f = $('#lpf');
    if (f) f.onchange = e => { Object.assign(L, F.read(f)); if (e.target.name === 'teks') { const t = store.get('lapText', {}); t[L.jenis] = e.target.value; store.set('lapText', t); } if (e.target.name === 'mode') rerender(); };
    const build = () => { Object.assign(L, F.read(f)); if (L.teks !== undefined) { const t = store.get('lapText', {}); t[L.jenis] = L.teks; store.set('lapText', t); } return buildDoc(L); };
    $('#lp-prev').onclick = () => { const d = build(); docPreview(d); };
    $('#lp-print').onclick = () => printDoc(build().html);
    const w = $('#lp-doc'); if (w) w.onclick = () => { const d = build(); downloadText(wordHtml(d.html), d.name + '.doc', 'application/msword'); quiet(api('apiLogExport', 'laporan', d.name + '.doc')); };
    const p = $('#lp-pdf'); if (p) p.onclick = async e => { const d = build(); const r = await act(e.currentTarget, () => api('apiRenderPdf', d.html, d.name, 'laporan')).catch(() => null); if (r) downloadB64(r.b64, r.nama, r.mime); };
    const pp = $('#lp-ppt'); if (pp) pp.onclick = async e => { const d = build(); const r = await act(e.currentTarget, () => api('apiExportPptx', { nama: d.name, slides: d.slides })).catch(() => null); if (r) downloadB64(r.b64, r.nama, r.mime); };
  }
};
function docPreview(d) {
  const m = Modal.open({ title: 'Pratinjau — ' + d.title, size: 'xl', body: `<iframe class="doc-frame" title="Pratinjau dokumen" id="dp-frame"></iframe>`, foot: `<button class="btn" data-close>Tutup</button><button class="btn pri" id="dp-print">${ic('print')} Cetak</button>` });
  $('#dp-frame', m.el).srcdoc = d.html;
  $('#dp-print', m.el).onclick = () => { const fr = $('#dp-frame', m.el); fr.contentWindow.focus(); fr.contentWindow.print(); };
}
function printDoc(html) {
  const fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(fr);
  fr.onload = () => { setTimeout(() => { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(() => fr.remove(), 2000); }, 200); };
  fr.srcdoc = html;
}
const wordHtml = html => html.replace('<html lang="id">', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" lang="id">');
function reportPeriod(L, yr) {
  if (L.mode === 'BULAN') return { upTo: L.periode || periodNow(), label: fmtPeriode(L.periode || periodNow()) };
  const tw = Number(L.tw || 1); return { upTo: yr + '-' + String(tw * 3).padStart(2, '0'), label: 's.d. Triwulan ' + ['I', 'II', 'III', 'IV'][tw - 1] + ' Tahun ' + yr, tw };
}
function buildDoc(L) {
  const pg = L.piagam && D.piagam[L.piagam] ? D.piagam[L.piagam] : ctxPiagam(), upr = D.upr[pg.id_upr] || {}, yr = String(pg.tahun);
  const useDraft = L.draf === 'YA' || pg.status === 'DRAF';
  const rs = S.data.risiko.filter(r => r.id_piagam === pg.id && aktif(r)).map(r => official(r) || (useDraft ? r : null)).filter(Boolean);
  const kin = prioSort(rs.filter(r => r.jenis === 'KINERJA')), ins = rs.filter(r => r.jenis === 'INSIDENTIL').sort(nomorCmp);
  const sas = S.data.sasaran.filter(s => s.id_piagam === pg.id && aktif(s)).sort(by(s => Number(s.nomor)));
  const tempatTgl = `${esc(pg.tempat || upr.kota || '')}, ${pg.tanggal ? fmtDate(pg.tanggal).replace(/(\d+) (\w+) (\d+)/, '$1 $2 $3') : '……………… ' + yr}`;
  const sigBlock = (jab, nama, nip) => `<div>${esc(jab || 'Jabatan')}</div><div class="sp"></div><div><b>${esc(nama || '……………………………')}</b></div>${nip ? `<div>NIP ${esc(nip)}</div>` : ''}`;
  const name = (LAP_DEF[L.jenis].l + '_' + (upr.kode || '') + '_' + yr).replace(/\s+/g, '_');
  let html = '', slides = null, title = LAP_DEF[L.jenis].l;
  const items = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (L.jenis === 'piagam') {
    html = docShell(title, `<div class="frame"><div class="c">${docLogo('kemenkeu')}</div><p class="ttl" style="margin-top:14px">PIAGAM MANAJEMEN RISIKO</p><p class="c b"><b>${esc(String(upr.nama || '').toUpperCase())}</b></p><p class="c"><b>TAHUN ${esc(yr)}</b></p><p class="c">Nomor: ${esc(pg.nomor)}</p>
      <p style="margin-top:22px">Dalam rangka penerapan manajemen risiko di lingkungan ${esc(upr.nama || '')}, dengan ini kami:</p><ol>${items(L.teks || DEF_TEXT.piagam).slice(0, 3).map(x => `<li style="margin-bottom:8px">${esc(x)}</li>`).join('')}</ol>
      <table class="sig"><tr><td></td><td>${tempatTgl}<br>${sigBlock(pg.penanda_jabatan, pg.penanda_nama, pg.penanda_nip)}</td></tr></table></div>`, 'portrait', 'Legal');
  }
  if (L.jenis === 'komitmen') {
    html = docShell(title, `<table style="width:100%"><tr><td style="width:80px">${docLogo('kemenkeu')}</td><td class="c"><p class="ttl">PERNYATAAN KOMITMEN</p><p class="c"><b>PENERAPAN MANAJEMEN RISIKO</b><br>${esc(upr.nama || '')}<br>TAHUN ${esc(yr)}</p></td><td style="width:80px;text-align:right">${docLogo('bc')}</td></tr></table>
      <p style="margin-top:18px">Kami yang bertanda tangan di bawah ini menyatakan berkomitmen untuk:</p><ol>${items(L.teks || DEF_TEXT.komitmen).slice(0, 5).map(x => `<li style="margin-bottom:8px">${esc(x)}</li>`).join('')}</ol>
      <p class="c" style="margin-top:18px">${tempatTgl}</p><table class="sig"><tr><td>${sigBlock(pg.atasan_jabatan, pg.atasan_nama, pg.atasan_nip)}</td><td>${sigBlock(pg.penanda_jabatan, pg.penanda_nama, pg.penanda_nip)}</td></tr></table>`, 'portrait', 'Legal');
  }
  if (L.jenis === 'daftar') {
    const rows = [];
    sas.forEach((s, i) => { const rr = rs.filter(r => r.id_sasaran === s.id && r.jenis === 'KINERJA').sort(nomorCmp); rr.forEach((r, j) => rows.push(`<tr>${j === 0 ? `<td rowspan="${rr.length}" class="c">${i + 1}</td><td rowspan="${rr.length}">${esc(s.nama)}</td>` : ''}<td><b>${esc(r.nomor)}</b> ${esc(r.pernyataan)}</td><td class="c">${lvDoc(r.skor)}</td><td class="c">${lvDoc(r.skor_target)}</td></tr>`)); });
    html = docShell(title, `<p class="ttl">DAFTAR RISIKO</p><p class="c">${esc(upr.nama || '')} — Tahun ${esc(yr)}<br><span class="small">Lampiran Piagam Manajemen Risiko Nomor ${esc(pg.nomor)}</span></p>
      <table class="grid"><thead><tr><th style="width:5%">No.</th><th style="width:27%">Sasaran Organisasi</th><th>Kejadian Risiko</th><th style="width:12%">Besaran Risiko Awal Periode</th><th style="width:11%">Residual Harapan</th></tr></thead><tbody>${rows.join('') || '<tr><td colspan="5" class="c">Belum ada risiko disetujui.</td></tr>'}</tbody></table>
      <table class="sig"><tr><td></td><td>${tempatTgl}<br>${sigBlock(pg.penanda_jabatan, pg.penanda_nama, pg.penanda_nip)}</td></tr></table>`, 'portrait', 'Legal');
  }
  if (L.jenis === 'profil') {
    html = docShell(title, `<p class="ttl">PROFIL DAN PETA RISIKO</p><p class="c">${esc(upr.nama || '')} — Tahun ${esc(yr)} · Piagam ${esc(pg.nomor)}</p>
      <table class="grid"><thead><tr><th>Prio.</th><th>No.</th><th>Sasaran</th><th>Kejadian risiko</th><th>Kategori</th><th>Area dampak</th><th>Penyebab</th><th>Dampak</th><th>Pengendalian berjalan</th><th>K</th><th>D</th><th>Besaran</th><th>Level</th><th>Target</th><th>Penanganan</th></tr></thead><tbody>
      ${kin.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.nomor)}</td><td>${esc((D.sasaran[r.id_sasaran] || {}).nama || '')}</td><td>${esc(r.pernyataan)}</td><td>${esc(refName(r.id_kategori))}</td><td>${esc(refName(r.id_area))}</td><td>${esc(r.penyebab)}</td><td>${esc(r.dampak)}</td><td>${esc(r.pengendalian)}</td><td class="c">${r.lk}</td><td class="c">${r.ld}</td><td class="c">${lvDoc(r.skor)}</td><td>${esc(lvlText(r.skor))}</td><td class="c">${lvDoc(r.skor_target)}</td><td>${Number(r.skor) >= 12 ? 'Mitigasi & IRU' : 'Dipantau'}</td></tr>`).join('')}</tbody></table>
      ${ins.length ? `<h2>Risiko insidentil</h2><table class="grid"><thead><tr><th>No.</th><th>Kejadian</th><th>Gejala</th><th>Akar masalah</th><th>Rencana aksi</th><th>Target</th><th>PJ</th></tr></thead><tbody>${ins.map(r => `<tr><td>${esc(r.nomor)}</td><td>${esc(r.pernyataan)}</td><td>${esc(r.gejala)}</td><td>${esc(r.akar_masalah)}</td><td>${esc(r.nama_rencana_aksi)}</td><td>${fmtDate(r.target_selesai)}</td><td>${esc(unitFull(r.id_unit_pj))}</td></tr>`).join('')}</tbody></table>` : ''}
      <h2>Peta risiko (posisi awal)</h2>${docMatrix(kin.map(r => ({ nomor: r.nomor, lk: r.lk, ld: r.ld, arah: r.arah })))}`, 'landscape');
  }
  if (L.jenis === 'nota' || L.jenis === 'lampiran') {
    const P = reportPeriod(L, yr);
    const cur = r => curScore(r, P.upTo, false);
    const missing = kin.filter(r => !(D.pmBy[r.id] || []).some(p => p.periode === P.upTo && p.status_persetujuan === 'DISETUJUI'));
    if (L.jenis === 'nota') {
      const tem = items(L.tembusan);
      html = docShell('Nota Dinas', `<div class="kop">${docLogo('kemenkeu')}<div class="t"><b>KEMENTERIAN KEUANGAN REPUBLIK INDONESIA<br>DIREKTORAT JENDERAL BEA DAN CUKAI<br>${esc(String(upr.nama || '').toUpperCase())}</b><br><span class="small">${esc(upr.alamat_kop || '')}</span></div></div>
        <p class="c"><b>NOTA DINAS</b><br>Nomor ${esc(L.nomor || '……………………………')}</p>
        <table class="meta"><tr><td>Yth.</td><td>:</td><td>${esc(L.yth || '')}</td></tr><tr><td>Dari</td><td>:</td><td>${esc(L.dari || '')}</td></tr><tr><td>Sifat</td><td>:</td><td>${esc(L.sifat || '')}</td></tr><tr><td>Lampiran</td><td>:</td><td>Satu berkas</td></tr><tr><td>Hal</td><td>:</td><td>${esc(L.hal || 'Laporan Pemantauan Risiko ' + P.label)}</td></tr><tr><td>Tanggal</td><td>:</td><td>${fmtDate(L.tanggal || todayWIT())}</td></tr></table><hr>
        <ol><li>Dasar: ${esc(L.dasar || '')}</li><li>Bersama ini kami sampaikan Laporan Pemantauan Risiko ${esc(upr.nama || '')} ${esc(P.label)}, dengan ringkasan sebagai berikut:<ol type="a">
        <li>Jumlah risiko kinerja ${kin.length} dan risiko insidentil ${ins.length};</li><li>${kin.filter(r => Number(cur(r).skor) < Number(r.skor)).length} risiko mengalami penurunan besaran dibandingkan awal periode;</li>
        <li>${kin.filter(r => r.arah === 'UPSIDE' ? Number(cur(r).skor) >= Number(r.skor_target) : Number(cur(r).skor) <= Number(r.skor_target)).length} risiko telah mencapai residual harapan;</li>
        <li>${kin.filter(r => riskIruStatus(r, P.upTo) === 'AWAS').length} risiko memiliki IRU berstatus Awas.</li></ol></li>
        <li>Rincian laporan sebagaimana terlampir.</li><li>Demikian disampaikan, atas perhatiannya diucapkan terima kasih.</li></ol>
        <table class="sig"><tr><td></td><td>${sigBlock(L.dari || pg.penanda_jabatan, pg.penanda_nama, pg.penanda_nip)}</td></tr></table>${tem.length ? `<p class="small">Tembusan:<br>${tem.map((t, i) => (i + 1) + '. ' + esc(t)).join('<br>')}</p>` : ''}
        ${missing.length ? `<p class="small" style="color:#a00">Catatan draf: ${missing.length} risiko belum memiliki pemantauan disetujui untuk ${esc(fmtPeriode(P.upTo))}; angka memakai periode disetujui terakhir.</p>` : ''}`);
    } else {
      const qEnd = q => yr + '-' + String(q * 3).padStart(2, '0');
      const qs = [1, 2, 3, 4].filter(q => qEnd(q) <= P.upTo || (P.tw && q <= P.tw));
      const top = kin.slice(0, 5);
      const pages = [];
      pages.push(`<div class="page"><p class="ttl">LAMPIRAN LAPORAN PEMANTAUAN RISIKO</p><p class="c">${esc(upr.nama || '')} — ${esc(P.label)}</p><h2>A. Peta risiko aktual</h2>${docMatrix(kin.map(r => ({ nomor: r.nomor, lk: cur(r).lk, ld: cur(r).ld, arah: r.arah })))}
        <h2>Risiko prioritas teratas</h2><table class="grid"><thead><tr><th>Prio.</th><th>No.</th><th>Kejadian risiko</th><th>Awal</th><th>Aktual</th><th>Residual harapan</th><th>Status IRU</th></tr></thead><tbody>${top.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${esc(r.nomor)}</td><td>${esc(r.pernyataan)}</td><td class="c">${lvDoc(r.skor)}</td><td class="c">${lvDoc(cur(r).skor)}</td><td class="c">${lvDoc(r.skor_target)}</td><td class="c">${esc((STATUS_INFO[riskIruStatus(r, P.upTo)] || ['–'])[0])}</td></tr>`).join('')}</tbody></table>
        ${missing.length ? `<p class="small" style="color:#a00">Peringatan: ${missing.length} risiko belum memiliki data pemantauan disetujui pada ${esc(fmtPeriode(P.upTo))}; nilai memakai periode disetujui terakhir.</p>` : ''}</div>`);
      pages.push(`<div class="page"><h2>B. Ikhtisar perubahan besaran risiko per sasaran</h2><table class="grid"><thead><tr><th>Prio.</th><th>No.</th><th>Kejadian risiko</th><th>Awal</th>${qs.map(q => `<th>TW ${['I', 'II', 'III', 'IV'][q - 1]}</th>`).join('')}</tr></thead><tbody>
        ${sas.map(s => { const rr = kin.filter(r => r.id_sasaran === s.id); return rr.length ? `<tr><td colspan="${4 + qs.length}"><b>Sasaran ${esc(s.nomor)}. ${esc(s.nama)}</b></td></tr>` + rr.map(r => `<tr><td class="c">${kin.indexOf(r) + 1}</td><td>${esc(r.nomor)}</td><td>${esc(r.pernyataan)}</td><td class="c">${lvDoc(r.skor)}</td>${qs.map(q => { const p = lastPm(r.id, qEnd(q), false); return `<td class="c">${p && p.periode > qEnd(q - 1 || 0) ? lvDoc(p.skor) : (p ? lvDoc(p.skor) : '–')}</td>`; }).join('')}</tr>`).join('') : ''; }).join('')}</tbody></table></div>`);
      slides = [];
      kin.concat(ins).forEach(r => {
        const pms = periodsOf(yr).filter(p => p <= P.upTo).map(p => (D.pmBy[r.id] || []).map(x => official(x)).find(x => x && x.periode === p)).filter(Boolean);
        const lastP = pms[pms.length - 1] || {};
        const mitDone = (D.mitBy[r.id] || []).filter(aktif).map(m => { const x = (D.realBy[m.id] || []).filter(y => y.periode <= P.upTo).sort(by('periode', -1))[0]; return { m, x }; });
        const irus = (D.iruBy[r.id] || []).filter(aktif);
        const sasr = D.sasaran[r.id_sasaran] || {};
        pages.push(`<div class="page"><table class="grid"><tr><td style="width:60px" class="c"><b style="font-size:14pt">${esc(r.nomor)}</b></td><td><b>Sasaran:</b> ${esc(sasr.nama || '')}<br><b>Risiko:</b> ${esc(r.pernyataan)}</td><td style="width:140px" class="c">${esc(upr.nama || '')}</td></tr></table>
          <h2>Penjelasan besaran/level risiko ${esc(P.label)}</h2>${r.jenis === 'KINERJA' ? `<p>Besaran awal ${lvDoc(r.skor)} (${esc(lvlText(r.skor))}); besaran aktual ${lvDoc(cur(r).skor)} (${esc(lvlText(cur(r).skor))}); residual harapan ${lvDoc(r.skor_target)}.</p><p>${esc(lastP.ket_perubahan || '')}</p><p><b>Tren risiko:</b> ${esc({ NAIK: 'naik', TETAP: 'tetap', TURUN: 'turun' }[lastP.tren] || '–')}. ${esc(lastP.proyeksi || '')}</p>
            <table class="grid"><thead><tr><th>Bulan</th>${pms.map(p => `<th>${BULAN[Number(p.periode.slice(5)) - 1].slice(0, 3)}</th>`).join('')}</tr></thead><tbody><tr><td>Besaran</td>${pms.map(p => `<td class="c">${lvDoc(p.skor)}</td>`).join('')}</tr></tbody></table>` : `<p>Progres rencana aksi: ${esc(lastP.progres || 0)}%. ${esc(lastP.kesesuaian || '')}</p>`}
          ${irus.length ? `<h2>Indikator risiko utama</h2><table class="grid"><thead><tr><th>Kode</th><th>IRU</th><th>Ambang</th><th>Nilai terakhir</th><th>Status</th></tr></thead><tbody>${irus.map(i => { const d = lastIru(i, P.upTo); return `<tr><td>${esc(i.kode)}</td><td>${esc(i.nama)}</td><td>${esc(iruBand(i))}</td><td>${d ? esc(d.nilai + ' ' + i.satuan) + ' (' + fmtPeriode(d.periode) + ')' : '–'}</td><td class="c">${d && d.status ? esc(STATUS_INFO[d.status][0]) : 'N/A'}</td></tr>`; }).join('')}</tbody></table>` : ''}
          <h2>Mitigasi yang telah dilaksanakan</h2>${mitDone.filter(o => o.x).length ? `<ol>${mitDone.filter(o => o.x).map(o => `<li>${esc(o.m.rencana_aksi)} — ${esc(STATUS_INFO[o.x.status] ? STATUS_INFO[o.x.status][0] : '')} ${o.x.progres}%${o.x.realisasi_output ? '; ' + esc(o.x.realisasi_output) : ''}</li>`).join('')}</ol>` : '<p>–</p>'}
          <table class="grid"><thead><tr><th>Rencana mitigasi</th><th style="width:22%">Penanggung jawab</th><th style="width:22%">Waktu pelaksanaan</th></tr></thead><tbody>${(r.jenis === 'INSIDENTIL' ? [{ rencana_aksi: r.nama_rencana_aksi, penanggung_jawab: unitFull(r.id_unit_pj), jadwal_mulai: '', jadwal_selesai: r.target_selesai }] : mitDone.map(o => o.m)).map(m => `<tr><td>${esc(m.rencana_aksi)}</td><td>${esc(m.penanggung_jawab)}</td><td>${m.jadwal_mulai ? fmtDate(m.jadwal_mulai) + ' – ' : ''}${fmtDate(m.jadwal_selesai)}</td></tr>`).join('')}</tbody></table></div>`);
        const clip = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) + '…' : s; };
        const kiri = (r.jenis === 'KINERJA' ? `Besaran awal ${r.skor} · Aktual ${cur(r).skor} · Residual harapan ${r.skor_target}\n${clip(lastP.ket_perubahan, 600)}\n\nTren: ${{ NAIK: 'naik', TETAP: 'tetap', TURUN: 'turun' }[lastP.tren] || '–'}. ${clip(lastP.proyeksi, 300)}\nBesaran bulanan: ${pms.map(p => BULAN[Number(p.periode.slice(5)) - 1].slice(0, 3) + ' ' + p.skor).join(' · ')}` : `Progres ${lastP.progres || 0}%. ${clip(lastP.kesesuaian, 500)}`);
        const kanan = `IRU:\n${irus.map(i => { const d = lastIru(i, P.upTo); return '• ' + i.kode + ' ' + clip(i.nama, 60) + ': ' + (d ? d.nilai + ' ' + i.satuan + ' (' + (d.status || 'N/A') + ')' : 'N/A'); }).join('\n') || '–'}\n\nMitigasi terlaksana:\n${mitDone.filter(o => o.x).map(o => '• ' + clip(o.m.rencana_aksi, 90) + ' — ' + o.x.progres + '%').join('\n') || '–'}\n\nRencana: ${clip(lastP.rencana, 300)}`;
        slides.push({ judul: r.nomor + ' — ' + clip(r.pernyataan, 120), sub: 'Sasaran: ' + clip(sasr.nama, 140) + ' · ' + (upr.nama || '') + ' · ' + P.label, kiri, kanan, kaki: 'KOMPAS MR · draf' });
        if (String(lastP.ket_perubahan || '').length > 600) slides.push({ judul: r.nomor + ' (lanjutan)', sub: '', kiri: String(lastP.ket_perubahan).slice(600, 2400), kanan: '', kaki: 'KOMPAS MR · draf' });
      });
      html = docShell(title, pages.join(''), 'landscape');
    }
  }
  if (L.jenis === 'led') {
    const tw = Number(L.tw || 4), end = yr + '-' + String(tw * 3).padStart(2, '0') + '-31';
    const leds = S.data.led.filter(l => aktif(l) && l.id_upr === pg.id_upr && String(l.waktu).slice(0, 4) === yr && String(l.waktu).slice(0, 10) <= end).sort(by('waktu'));
    html = docShell(title, `<p class="ttl">LOSS EVENT DATABASE (LED)</p><p class="c">${esc(upr.nama || '')}<br>Sampai dengan Triwulan ${['I', 'II', 'III', 'IV'][tw - 1]} Tahun ${esc(yr)}</p>
      <table class="grid"><thead><tr><th>No.</th><th>Waktu</th><th>Lokasi</th><th>Kejadian</th><th>Penyebab</th><th>Dampak</th><th>Mitigasi</th><th>Kondisi setelah mitigasi</th></tr></thead><tbody>${leds.map((l, i) => `<tr><td class="c">${i + 1}</td><td>${fmtDate(l.waktu, String(l.waktu).length > 10)}</td><td>${esc(l.lokasi)}</td><td>${esc(l.kejadian)}</td><td>${esc(l.penyebab)}</td><td>${esc(l.dampak)}</td><td>${esc(l.mitigasi)}</td><td>${esc(l.kondisi_setelah)}</td></tr>`).join('') || '<tr><td colspan="8" class="c">Tidak ada kejadian.</td></tr>'}</tbody></table>`, 'landscape');
  }
  return { html, name, title, slides };
}
function docMatrix(items) {
  let h = '<table class="mxd">';
  for (let k = 5; k >= 1; k--) { h += `<tr><td style="color:#111;background:#fff;width:24px"><b>${k}</b></td>`; for (let d = 1; d <= 5; d++) { const s = skor(k, d), l = levelOf(s), here = items.filter(r => Number(r.lk) === k && Number(r.ld) === d); h += `<td style="background:${l ? l.warna : '#ccc'};color:${s >= 20 ? '#fff' : '#111'}">${here.map(r => (r.arah === 'UPSIDE' ? '●' : '★') + esc(r.nomor)).join(' ') || '<span style="opacity:.6">' + s + '</span>'}</td>`; } h += '</tr>'; }
  return h + `<tr><td style="background:#fff"></td>${[1, 2, 3, 4, 5].map(d => `<td style="background:#fff;color:#111"><b>${d}</b></td>`).join('')}</tr></table><p class="c small">Baris: level kemungkinan · Kolom: level dampak · ★ downside · ● upside</p>`;
}

/* ===== 09_admin.js ===== */
/* =====================================================================
 * ADMINISTRASI: Master Data, UPR, Pengguna, Role & Permission,
 * PPB Pengganti, Pengaturan, Audit Log
 * ===================================================================== */
const MASTER = {
  sasaran: { l: 'Sasaran strategis', piagam: true }, iku: { l: 'IKU / proses bisnis', piagam: true },
  unit_kerja: { l: 'Unit kerja', upr: true, f: [['kode', 'Kode unit', 1], ['nama', 'Nama unit', 1]], c: [['kode', 'Kode'], ['nama', 'Nama unit']] },
  ref_pemilik_risiko: { l: 'Pemilik risiko', upr: true, f: [['nama', 'Nama/jabatan pemilik risiko', 1], ['id_unit_kerja', 'Unit kerja', 1, 'unit']], c: [['nama', 'Nama/jabatan'], ['id_unit_kerja', 'Unit kerja', r => unitFull(r.id_unit_kerja)]] },
  ref_kategori: { l: 'Kategori risiko', ref: 'kategori', f: [['kode', 'Kode', 1], ['nama', 'Nama kategori', 1], ['urutan', 'Urutan prioritas', 1, 'num']], c: [['kode', 'Kode'], ['nama', 'Nama'], ['urutan', 'Urutan prioritas']] },
  ref_area_dampak: { l: 'Area dampak', ref: 'area', f: [['kode', 'Kode', 1], ['nama', 'Nama area dampak', 1], ['urutan', 'Urutan prioritas', 1, 'num']], c: [['kode', 'Kode'], ['nama', 'Nama'], ['urutan', 'Urutan prioritas']] },
  ref_kemungkinan: { l: 'Level kemungkinan', ref: 'kemungkinan', f: [['nilai', 'Nilai (1–5)', 1, 'num'], ['nama', 'Nama level', 1], ['deskripsi', 'Deskripsi/kriteria', 0, 'area']], c: [['nilai', 'Nilai'], ['nama', 'Nama'], ['deskripsi', 'Deskripsi']] },
  ref_dampak: { l: 'Level dampak', ref: 'dampak', f: [['nilai', 'Nilai (1–5)', 1, 'num'], ['nama', 'Nama level', 1], ['deskripsi', 'Deskripsi/kriteria', 0, 'area']], c: [['nilai', 'Nilai'], ['nama', 'Nama'], ['deskripsi', 'Deskripsi']] },
  ref_kriteria_dampak: { l: 'Kriteria dampak per area', ref: 'kriteria', f: [['id_area', 'Area dampak', 1, 'area_sel'], ['arah', 'Arah', 0, 'arah'], ['level', 'Level (1–5)', 1, 'num'], ['deskripsi', 'Deskripsi', 1, 'area']], c: [['id_area', 'Area', r => refName(r.id_area)], ['arah', 'Arah'], ['level', 'Level'], ['deskripsi', 'Deskripsi']] },
  ref_level_risiko: { l: 'Level risiko', ref: 'level', f: [['kode', 'Kode level', 1], ['nama', 'Nama level', 1], ['skor_min', 'Skor minimum', 1, 'num'], ['skor_maks', 'Skor maksimum', 1, 'num'], ['urutan', 'Urutan (1–5)', 1, 'num'], ['warna', 'Warna (hex)', 1]], c: [['kode', 'Kode'], ['nama', 'Nama', r => `<span class="lvl" style="background:${attr(r.warna)};color:${Number(r.urutan) >= 5 ? '#fff' : '#111'}">${esc(r.nama)}</span>`], ['skor_min', 'Min'], ['skor_maks', 'Maks'], ['urutan', 'Urutan']] },
  ref_matriks: { l: 'Matriks risiko 5×5', ref: 'matriks', matrix: true },
  ref_status_mitigasi: { l: 'Status mitigasi', ref: 'status_mitigasi', f: [['kode', 'Kode', 1], ['nama', 'Nama status', 1], ['urutan', 'Urutan', 1, 'num']], c: [['kode', 'Kode'], ['nama', 'Nama'], ['urutan', 'Urutan']] },
  ref_status_iru: { l: 'Status IRU', ref: 'status_iru', f: [['kode', 'Kode', 1], ['nama', 'Nama status', 1], ['urutan', 'Urutan', 1, 'num'], ['warna', 'Warna (hex)', 1]], c: [['kode', 'Kode'], ['nama', 'Nama'], ['urutan', 'Urutan'], ['warna', 'Warna', r => `<span class="lvl" style="background:${attr(r.warna)}">${esc(r.warna)}</span>`]] },
  ref_polarisasi: { l: 'Polarisasi IRU', ref: 'polarisasi', f: [['kode', 'Kode', 1], ['deskripsi', 'Deskripsi', 1, 'area']], c: [['kode', 'Kode'], ['deskripsi', 'Deskripsi']] }
};
const canGlobalRef = () => isSA() || (S.role === 'ADMINISTRATOR' && S.tingkat === 2);
VIEWS.master = {
  title: 'Master Data', ctx: true,
  render() {
    const k = S.ui.mk || 'unit_kerja', M = MASTER[k];
    const nav = `<div class="stack">${Object.keys(MASTER).map(x => `<button class="nav-a" style="color:var(--text)" data-mk="${x}" ${x === k ? 'aria-current="page"' : ''}>${esc(MASTER[x].l)}</button>`).join('')}</div>`;
    let body = '';
    const upr = S.ui.mUpr && D.upr[S.ui.mUpr] ? S.ui.mUpr : (S.me.id_upr || (S.org.upr[0] || {}).id);
    if (M.piagam) {
      const pg = ctxPiagam();
      body = pg ? `<p class="small muted">Data terikat piagam <b>${esc(pg.nomor)}</b> (${esc(pg.tahun)}). Pilih piagam lain di bilah atas.</p><button class="btn pri" onclick="S.ui.pgTab='${k}';go('piagamDetail',{id:'${pg.id}',tab:'${k}'})">${ic('edit')} Kelola ${esc(M.l)} di Piagam</button>
        <div class="twrap" style="margin-top:12px"><table class="t"><thead><tr><th>${k === 'sasaran' ? 'No.' : 'Kode'}</th><th>Nama</th><th>Status</th></tr></thead><tbody>${S.data[k].filter(x => x.id_piagam === pg.id).sort(by(x => k === 'sasaran' ? Number(x.nomor) : x.kode)).map(x => `<tr><td>${esc(k === 'sasaran' ? x.nomor : x.kode)}</td><td>${esc(x.nama)}</td><td>${pill(x.status_aktif)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('Belum ada piagam.');
    } else if (M.matrix) {
      const can = canGlobalRef() && has('master.kelola');
      body = `<p class="small muted">Besaran risiko diambil dari tabel ini (bukan perkalian). ${can ? 'Ubah nilai lalu simpan. Besaran risiko yang sudah tersimpan tidak dihitung ulang otomatis.' : 'Hanya Super Admin atau Administrator Kanwil yang dapat mengubah.'}</p>
        <div class="twrap"><table class="t" style="max-width:640px"><thead><tr><th>Kemungkinan \\ Dampak</th>${[1, 2, 3, 4, 5].map(d => `<th class="num">${d}</th>`).join('')}</tr></thead><tbody>${[5, 4, 3, 2, 1].map(kk => `<tr><td><b>${kk}</b> ${esc((KEM().find(x => Number(x.nilai) === kk) || {}).nama || '')}</td>${[1, 2, 3, 4, 5].map(d => `<td class="num"><input class="in" style="width:64px;min-height:36px;text-align:center;background:${(levelOf(skor(kk, d)) || {}).warna || ''};color:${skor(kk, d) >= 20 ? '#fff' : '#111'}" type="number" min="1" max="25" data-mx="${kk}-${d}" value="${skor(kk, d) ?? ''}" aria-label="Skor kemungkinan ${kk} dampak ${d}" ${can ? '' : 'disabled'}></td>`).join('')}</tr>`).join('')}</tbody></table></div>
        ${can ? `<button class="btn pri" id="mx-save" style="margin-top:12px">Simpan matriks</button>` : ''}`;
    } else {
      const isUpr = M.upr, can = has('master.kelola') && (isUpr ? canManageUpr(upr) : canGlobalRef());
      const rows = () => (isUpr ? (k === 'unit_kerja' ? S.org.unit_kerja : S.org.pemilik).filter(x => x.id_upr === upr) : S.refs[M.ref]).slice();
      body = (isUpr ? `<div class="row" style="margin-bottom:10px"><label class="lbl" for="m-upr" style="margin:0">Unit pemilik risiko</label><select class="in" id="m-upr" style="width:auto">${S.org.upr.filter(u => isSA() || u.id === S.me.id_upr || S.anak.includes(u.id)).map(u => `<option value="${u.id}" ${u.id === upr ? 'selected' : ''}>${esc(u.nama)}</option>`).join('')}</select></div>` : '') +
        (k === 'ref_level_risiko' ? `<div id="lv-check"></div>` : '') +
        (!can ? `<div class="alert a-info">${ic('lock')}<div>${isUpr ? 'Hanya pengelola unit ini yang dapat mengubah.' : 'Data acuan bersama hanya diubah Super Admin atau Administrator Kanwil.'}</div></div>` : '') +
        table('ms_' + k, { rows, exportName: 'Master_' + M.l.replace(/\W+/g, '_'), onRow: can ? id => masterForm(k, rows().find(x => x.id === id), upr) : null, tools: can ? `<button class="btn pri sm" id="m-new">${ic('plus', 'sm')} Tambah</button>` : '',
          cols: M.c.map(c => ({ k: c[0], l: c[1], v: c[2] ? c[2] : r => esc(r[c[0]]), t: c[2] ? r => String(c[2](r)).replace(/<[^>]+>/g, '') : undefined })).concat([{ k: 'status_aktif', l: 'Status', v: r => pill(r.status_aktif) },
            { k: 'a', l: '', sort: false, x: false, v: r => can ? `<button class="btn sm" data-mt="${r.id}">${aktif(r) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : '' }]) });
    }
    return pageHead('Master Data', 'Data acuan untuk seluruh formulir. Data yang sudah dipakai tidak dihapus, hanya dinonaktifkan.') + `<div class="g"><section class="card c3" style="padding:10px">${nav}</section><section class="card" style="grid-column:span 9">${`<h2 style="margin-bottom:12px">${esc(M.l)}</h2>`}${body}</section></div>`;
  },
  after() {
    const k = S.ui.mk || 'unit_kerja', M = MASTER[k];
    $$('[data-mk]').forEach(b => b.onclick = () => { S.ui.mk = b.dataset.mk; rerender(); });
    const su = $('#m-upr'); if (su) su.onchange = e => { S.ui.mUpr = e.target.value; rerender(); };
    if ($('#ms_' + k)) tableMount('ms_' + k);
    const upr = S.ui.mUpr && D.upr[S.ui.mUpr] ? S.ui.mUpr : (S.me.id_upr || (S.org.upr[0] || {}).id);
    const n = $('#m-new'); if (n) n.onclick = () => masterForm(k, null, upr);
    $$('[data-mt]').forEach(b => b.onclick = async e => { e.stopPropagation(); const arr = M.upr ? (k === 'unit_kerja' ? S.org.unit_kerja : S.org.pemilik) : S.refs[M.ref]; const r = arr.find(x => x.id === b.dataset.mt); const res = await act(b, () => api('apiSetActive', k, r.id, !aktif(r), 'Diubah melalui Master Data')).catch(() => null); if (res) { r.status_aktif = aktif(r) ? 'TIDAK' : 'YA'; reindex(); rerender(); toast('Status diperbarui.', 'success'); } });
    const ms = $('#mx-save'); if (ms) ms.onclick = async e => {
      const cells = $$('[data-mx]').map(i => { const [lk, ld] = i.dataset.mx.split('-'); return { lk: Number(lk), ld: Number(ld), skor: Number(i.value) }; });
      if (cells.some(c => !(c.skor >= 1 && c.skor <= 25))) return toast('Semua sel harus berisi angka 1–25.', 'error');
      const r = await act(e.currentTarget, () => api('apiSaveMatriks', cells), 'Matriks tersimpan.').catch(() => null); if (r) { S.refs.matriks = r; reindex(); rerender(); }
    };
    const lc = $('#lv-check'); if (lc) api('apiCheckLevels').then(r => { lc.innerHTML = r.valid ? `<div class="alert a-ok">${ic('ok')}<div>Rentang level lengkap 1–25 tanpa celah atau tumpang tindih.</div></div>` : `<div class="alert a-bad">${ic('alert')}<div>${r.pesan.map(esc).join('<br>')}</div></div>`; }).catch(() => { });
  }
};
function masterForm(k, r, upr) {
  const M = MASTER[k];
  const fld = M.f.map(([n, l, req, t]) => {
    if (t === 'area') return F.area(n, l, r ? r[n] : '', { req: !!req, rows: 3 });
    if (t === 'unit') return F.sel(n, l, S.org.unit_kerja.filter(u => u.id_upr === upr && aktif(u)).map(u => [u.id, u.nama]), r ? r[n] : '', { req: !!req });
    if (t === 'area_sel') return F.sel(n, l, S.refs.area.filter(aktif).map(a => [a.id, a.nama]), r ? r[n] : '', { req: !!req });
    if (t === 'arah') return F.sel(n, l, [['DOWNSIDE', 'Downside'], ['UPSIDE', 'Upside']], r ? r[n] : '', { blank: 'Semua arah' });
    return F.text(n, l, r ? r[n] : '', { req: !!req, type: t === 'num' ? 'number' : 'text' });
  }).join('');
  const m = Modal.open({ title: (r ? 'Ubah ' : 'Tambah ') + M.l.toLowerCase(), body: `<form id="msf" novalidate>${fld}</form>`, foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="msf-ok">Simpan</button>` });
  $('#msf-ok', m.el).onclick = async e => {
    const f = $('#msf', m.el); if (!F.check(f)) return;
    const v = Object.assign(r ? { id: r.id, versi: r.versi } : {}, F.read(f), M.upr ? { id_upr: upr } : {});
    const x = await act(e.currentTarget, () => api('apiSave', k, v), 'Tersimpan.').catch(() => null); if (!x) return;
    merge(k, x); reindex(); m.close(); rerender();
  };
}

/* ---------- Unit Pemilik Risiko (dengan wizard awal) ---------- */
VIEWS.upr = {
  title: 'Unit Pemilik Risiko',
  render() {
    const none = !S.org.upr.length;
    return pageHead('Unit Pemilik Risiko', 'Kanwil (eselon II) dan satker (eselon III).', `<button class="btn pri" id="u-new">${ic('plus')} Tambah unit</button>`) +
      (none ? `<div class="card hello" style="margin-bottom:16px"><h2>Penyiapan awal</h2><p class="small">Belum ada unit pemilik risiko. Langkah: (1) tambah unit dan pilih tingkat eselon, (2) tambah unit kerja/bidang di Master Data, (3) buat pengguna sesuai peran wajib.</p><button class="btn gold" id="u-wiz">${ic('right')} Mulai penyiapan</button></div>` : '') +
      `<div class="card">${table('up', { rows: () => S.org.upr.slice(), exportName: 'Unit_Pemilik_Risiko', onRow: id => uprForm(D.upr[id]), sort: 'tingkat',
        cols: [{ k: 'kode', l: 'Kode' }, { k: 'nama', l: 'Nama unit', v: r => `<b>${esc(r.nama)}</b>` }, { k: 'tingkat', l: 'Tingkat', v: r => 'Eselon ' + (Number(r.tingkat) === 2 ? 'II' : 'III') }, { k: 'id_induk', l: 'Induk', v: r => esc(r.id_induk ? uprName(r.id_induk) : '–'), t: r => r.id_induk ? uprName(r.id_induk) : '' }, { k: 'kota', l: 'Kota' },
          { k: 'peran', l: 'Kelengkapan peran', sort: false, v: r => { const miss = requiredRoles(r).filter(x => !S.org.pengguna.some(u => u.id_upr === r.id && u.role === x && u.status === 'AKTIF')); return miss.length ? pill('TERTUNDA', 'Kurang: ' + miss.map(x => ROLE[x]).join(', ')) : pill('SELESAI', 'Lengkap'); }, t: r => '' },
          { k: 'status_aktif', l: 'Status', v: r => pill(r.status_aktif) }] })}</div>`;
  },
  after() { tableMount('up'); $('#u-new').onclick = () => uprForm(); const w = $('#u-wiz'); if (w) w.onclick = () => uprForm(null, true); }
};
const requiredRoles = u => Number(u.tingkat) === 2 ? ['MANAJER', 'KOORDINATOR', 'ADMINISTRATOR'] : ['SUB_MANAJER', 'ADMINISTRATOR'];
function uprForm(u, wizard) {
  const m = Modal.open({ title: u ? 'Ubah unit pemilik risiko' : 'Tambah unit pemilik risiko', body: `<form id="uf" novalidate><div class="grid2">${F.text('tahun_awal', 'Tahun', u ? u.tahun_awal : todayWIT().slice(0, 4), { req: true, type: 'number' })}${F.sel('tingkat', 'Tingkat unit', [[2, 'Eselon II (Kanwil)'], [3, 'Eselon III (Satker)']], u ? u.tingkat : 2, { req: true, blank: false })}</div>
    ${F.text('nama', 'Nama unit pemilik risiko', u ? u.nama : '', { req: true, ph: 'mis. Kanwil DJBC Maluku / KPPBC Ambon' })}<div class="grid2">${F.text('kode', 'Kode unit', u ? u.kode : '', { req: true })}${F.text('kota', 'Kota', u ? u.kota : '')}</div>
    ${F.sel('id_induk', 'Unit induk (untuk eselon III)', S.org.upr.filter(x => Number(x.tingkat) === 2 && (!u || x.id !== u.id)).map(x => [x.id, x.nama]), u ? u.id_induk : '', { blank: '— Tidak ada —' })}${F.area('alamat_kop', 'Alamat kop surat', u ? u.alamat_kop : '', { rows: 2 })}</form>`,
    foot: `${u ? `<button class="btn ${aktif(u) ? 'danger' : ''}" id="uf-act">${aktif(u) ? 'Nonaktifkan' : 'Aktifkan'}</button><span class="spacer"></span>` : ''}<button class="btn" data-close>Batal</button><button class="btn pri" id="uf-ok">Simpan</button>` });
  $('#uf-ok', m.el).onclick = async e => {
    const f = $('#uf', m.el); if (!F.check(f)) return; const v = Object.assign(u ? { id: u.id, versi: u.versi } : {}, F.read(f));
    if (Number(v.tingkat) === 3 && !v.id_induk) return F.fail(f, 'id_induk', 'Pilih unit induk eselon II.');
    const x = await act(e.currentTarget, () => api('apiSave', 'upr', v), 'Unit tersimpan.').catch(() => null); if (!x) return;
    merge('upr', x); reindex(); m.close(); rerender();
    if (wizard || !u) { await confirmBox({ title: 'Langkah berikutnya', message: `Tambahkan unit kerja/bidang di <b>Master Data → Unit kerja</b>, lalu buat pengguna: <b>${requiredRoles(x).map(r => ROLE[r]).join(', ')}</b>, serta PPB dan Operator Risiko per bidang.`, ok: 'Ke Master Data' }) && (S.ui.mk = 'unit_kerja', S.ui.mUpr = x.id, go('master')); }
  };
  const a = $('#uf-act', m.el); if (a) a.onclick = async e => { const r = await act(e.currentTarget, () => api('apiSetActive', 'upr', u.id, !aktif(u), 'Diubah Super Admin')).catch(() => null); if (r) { u.status_aktif = aktif(u) ? 'TIDAK' : 'YA'; m.close(); rerender(); } };
}

/* ---------- Pengguna ---------- */
VIEWS.pengguna = {
  title: 'Pengguna',
  render() {
    return pageHead('Pengguna', 'Akun dibuat oleh Super Admin; tidak ada pendaftaran mandiri.', `<button class="btn" id="usr-imp">${ic('ul')} Impor dari spreadsheet</button><button class="btn pri" id="usr-new">${ic('plus')} Tambah pengguna</button>`) +
      `<div class="card">${table('us', { rows: () => S.org.pengguna.slice(), exportName: 'Pengguna', sort: 'nama', onRow: id => userForm(D.user[id]),
        filters: [{ k: 'role', l: 'Peran', opts: Object.keys(ROLE).map(k => [k, ROLE[k]]) }, { k: 'id_upr', l: 'Unit', opts: S.org.upr.map(u => [u.id, u.kode]) }, { k: 'status', l: 'Status', opts: [['AKTIF', 'Aktif'], ['NONAKTIF', 'Nonaktif']] }],
        cols: [{ k: 'nama', l: 'Nama', v: r => `<b>${esc(r.nama)}</b><div class="small muted">${esc(r.email)}</div>`, t: r => r.nama }, { k: 'nip', l: 'NIP' }, { k: 'email', l: 'Email', cls: 'hide-m', x: true },
          { k: 'role', l: 'Peran', v: r => esc(ROLE[r.role] || r.role) + (peranTambahanUser(r.id).length ? `<div class="small muted">+ ${peranTambahanUser(r.id).map(p => esc(ROLE[p.role] || p.role)).join(', ')}</div>` : ''), t: r => [ROLE[r.role]].concat(peranTambahanUser(r.id).map(p => ROLE[p.role])).join(' + ') }, { k: 'id_upr', l: 'Unit', v: r => esc(r.id_upr ? D.upr[r.id_upr] ? D.upr[r.id_upr].kode : '' : 'Semua'), t: r => uprName(r.id_upr) },
          { k: 'id_unit_kerja', l: 'Bidang', v: r => esc(r.id_unit_kerja ? unitName(r.id_unit_kerja) : '–'), t: r => unitName(r.id_unit_kerja) }, { k: 'status', l: 'Status', v: r => pill(r.status) + (r.login_dibuat ? '' : ' ' + pill('TERTUNDA', 'Belum ada login')) },
          { k: 'terakhir_login', l: 'Login terakhir', v: r => r.terakhir_login ? ago(r.terakhir_login) : '–' }] })}</div>`;
  },
  after() { tableMount('us'); $('#usr-new').onclick = () => userForm(); $('#usr-imp').onclick = importUsers; }
};
/* ---------- Multi-peran (diatur Super Admin) ---------- */
const peranTambahanUser = uid => (S.org.peran_pengguna || []).filter(r => r.id_pengguna === uid && aktif(r));
const PERAN_TINGKAT = t => t === 2 ? ['MANAJER', 'KOORDINATOR', 'ADMINISTRATOR', 'PPB', 'OPERATOR'] : ['SUB_MANAJER', 'ADMINISTRATOR', 'PPB', 'OPERATOR'];
function gambarPeranTambahan(box, up, utama, u) {
  if (!box) return;
  if (!up || !utama || utama === 'SUPER_ADMIN') { box.innerHTML = ''; return; }
  const t = Number(up.tingkat), ada = {}, unitAda = {};
  $$('input[data-pr]', box).forEach(i => { ada[i.dataset.pr] = i.checked; const s = $('select[data-pu="' + i.dataset.pr + '"]', box); if (s) unitAda[i.dataset.pr] = s.value; });
  const awal = !box.dataset.siap && u ? peranTambahanUser(u.id) : null;
  if (awal) awal.forEach(p => { ada[p.role] = true; unitAda[p.role] = p.id_unit_kerja || ''; });
  box.dataset.siap = '1';
  const units = S.org.unit_kerja.filter(x => x.id_upr === up.id && aktif(x));
  const roles = PERAN_TINGKAT(t).filter(r => r !== utama);
  box.innerHTML = `<fieldset class="peran-tambah"><legend>Peran tambahan <span class="small muted">(opsional · ${t === 2 ? 'Kanwil eselon II' : 'satker eselon III'})</span></legend>
    <p class="small muted" style="margin:0 0 8px">Pengguna dapat memegang lebih dari satu peran, mis. ${t === 2 ? 'Koordinator' : 'Administrator'} sekaligus PPB. Peran dipilih lewat tombol <b>Sebagai</b> di bilah atas; persetujuan mengikuti peran aktif.</p>
    <div class="peran-grid">${roles.map(r => `<label class="peran-cek"><input type="checkbox" data-pr="${r}" ${ada[r] ? 'checked' : ''}> ${esc(ROLE[r])}</label>
      ${['PPB', 'OPERATOR'].includes(r) ? `<select class="in" data-pu="${r}" aria-label="Bidang untuk ${attr(ROLE[r])}" ${ada[r] ? '' : 'hidden'}><option value="">— Pilih bidang —</option>${units.map(x => `<option value="${x.id}" ${x.id === (unitAda[r] || (u && u.id_unit_kerja)) ? 'selected' : ''}>${esc(x.kode + ' — ' + x.nama)}</option>`).join('')}</select>` : '<span></span>'}`).join('')}</div></fieldset>`;
  $$('input[data-pr]', box).forEach(i => i.onchange = () => { const s = $('select[data-pu="' + i.dataset.pr + '"]', box); if (s) s.hidden = !i.checked; });
}
function bacaPeranTambahan(box) {
  if (!box || !box.firstChild) return [];
  const out = [];
  for (const i of $$('input[data-pr]:checked', box)) {
    const s = $('select[data-pu="' + i.dataset.pr + '"]', box);
    if (s && !s.value) { toast('Pilih bidang untuk peran tambahan ' + ROLE[i.dataset.pr] + '.', 'error'); s.focus(); return null; }
    out.push({ role: i.dataset.pr, id_unit_kerja: s ? s.value : '' });
  }
  return out;
}
function userForm(u) {
  const m = Modal.open({ title: u ? 'Detail pengguna' : 'Tambah pengguna', size: 'wide', body: `<form id="usf" novalidate><div class="grid2">${F.text('nama', 'Nama', u ? u.nama : '', { req: true })}${F.text('nip', 'NIP (18 digit)', u ? u.nip : '', { req: true, attrs: 'inputmode="numeric" maxlength="18"' })}
    ${F.text('email', 'Email dinas', u ? u.email : '', { req: true, type: 'email' })}${F.text('kantor_asal', 'Kantor asal', u ? u.kantor_asal : '')}
    ${F.sel('id_upr', 'Unit pemilik risiko', S.org.upr.filter(aktif).map(x => [x.id, x.nama]), u ? u.id_upr : '', { req: true, blank: '— Pilih (kosong untuk Super Admin) —' })}${F.sel('role', 'Peran', [], u ? u.role : '', { req: true })}
    ${F.sel('id_unit_kerja', 'Bidang/unit kerja (wajib untuk PPB & Operator)', [], u ? u.id_unit_kerja : '')}${F.sel('status', 'Status', [['AKTIF', 'Aktif'], ['NONAKTIF', 'Tidak aktif']], u ? u.status : 'AKTIF', { req: true, blank: false })}</div></form>
    <div id="us-peran"></div>
    ${u ? `<h3 style="margin:8px 0">Akun login</h3><dl class="kv small"><dt>Login dibuat</dt><dd>${u.login_dibuat ? fmtDate(u.login_dibuat, true) : 'Belum'}</dd><dt>Login terakhir</dt><dd>${u.terakhir_login ? fmtDate(u.terakhir_login, true) : '–'}</dd></dl>` : ''}`,
    foot: `${u ? `<button class="btn" id="us-acc">${ic('key')} ${u.login_dibuat ? 'Reset kata sandi' : 'Buat akun login'}</button><span class="spacer"></span>` : ''}<button class="btn" data-close>Batal</button><button class="btn pri" id="us-ok">Simpan</button>` });
  const f = $('#usf', m.el);
  const sync = () => {
    const up = D.upr[$('[name=id_upr]', f).value], t = up ? Number(up.tingkat) : 0;
    const roles = !up ? ['SUPER_ADMIN'] : t === 2 ? ['MANAJER', 'KOORDINATOR', 'ADMINISTRATOR', 'PPB', 'OPERATOR'] : ['SUB_MANAJER', 'ADMINISTRATOR', 'PPB', 'OPERATOR'];
    const rs = $('[name=role]', f), cur = rs.value || (u ? u.role : '');
    rs.innerHTML = '<option value="">— Pilih —</option>' + roles.map(r => `<option value="${r}" ${r === cur ? 'selected' : ''}>${esc(ROLE[r])}</option>`).join('');
    const us = $('[name=id_unit_kerja]', f), cu = us.value || (u ? u.id_unit_kerja : '');
    us.innerHTML = '<option value="">— Tidak ada —</option>' + S.org.unit_kerja.filter(x => up && x.id_upr === up.id && aktif(x)).map(x => `<option value="${x.id}" ${x.id === cu ? 'selected' : ''}>${esc(x.kode + ' — ' + x.nama)}</option>`).join('');
    $('[data-f=id_unit_kerja]', f).hidden = !['PPB', 'OPERATOR'].includes(rs.value);
    gambarPeranTambahan($('#us-peran', m.el), up, rs.value, u);
  };
  $('[name=id_upr]', f).onchange = sync; $('[name=role]', f).onchange = sync; sync();
  $('#us-ok', m.el).onclick = async e => {
    if (!F.check(f)) return; const v = Object.assign(u ? { id: u.id, versi: u.versi } : {}, F.read(f));
    if (!/^\d{18}$/.test(v.nip.replace(/\s/g, ''))) return F.fail(f, 'nip', 'NIP harus 18 digit angka.');
    if (['PPB', 'OPERATOR'].includes(v.role) && !v.id_unit_kerja) return F.fail(f, 'id_unit_kerja', 'Bidang wajib untuk PPB dan Operator.');
    const peran = bacaPeranTambahan($('#us-peran', m.el));
    if (peran === null) return;
    const x = await act(e.currentTarget, () => api('apiSave', 'pengguna', v), 'Pengguna tersimpan.').catch(() => null); if (!x) return;
    merge('pengguna', x);
    const lama = peranTambahanUser(x.id).map(p => p.role + ':' + (p.id_unit_kerja || '')).sort().join(','), baru = peran.map(p => p.role + ':' + (p.id_unit_kerja || '')).sort().join(',');
    if (x.role !== 'SUPER_ADMIN' && lama !== baru) {
      const rp = await api('apiSimpanPeran', { id_pengguna: x.id, peran }).catch(er => { toast(er.message || 'Peran tambahan gagal disimpan.', 'error'); return null; });
      if (rp) { S.org.peran_pengguna = (S.org.peran_pengguna || []).filter(r => r.id_pengguna !== x.id).concat(rp.filter(aktif)); toast('Peran tambahan tersimpan. Berlaku saat pengguna membuka/memuat ulang aplikasi.', 'success'); }
    }
    reindex(); m.close(); rerender();
    if (!u && await confirmBox({ title: 'Buat akun login?', message: 'Buat kata sandi sementara untuk ' + esc(x.nama) + ' sekarang?', ok: 'Buat akun' })) accountAction(x, 'BUAT');
  };
  const acc = $('#us-acc', m.el); if (acc) acc.onclick = async () => { if (u.login_dibuat && !await confirmBox({ title: 'Reset kata sandi', message: 'Kata sandi lama tidak berlaku dan seluruh sesi pengguna diakhiri.', ok: 'Reset', danger: true })) return; m.close(); accountAction(u, u.login_dibuat ? 'RESET' : 'BUAT'); };
}
async function accountAction(u, aksi) {
  const r = await act(null, () => api('apiUserAccount', u.id, aksi)).catch(() => null); if (!r) return;
  merge('pengguna', r.pengguna); reindex(); rerender();
  const m = Modal.open({ title: 'Kata sandi sementara', body: `<div class="alert a-warn">${ic('lock')}<div>Sampaikan secara aman kepada <b>${esc(u.nama)}</b> (${esc(u.email)}). Kata sandi ini hanya ditampilkan sekali dan wajib diganti saat masuk pertama.</div></div><p style="font-size:22px;font-family:monospace;text-align:center;letter-spacing:.06em;background:var(--surface-2);padding:14px;border-radius:12px" id="tmp-pw">${esc(r.sandi)}</p>`,
    foot: `<button class="btn" id="tp-copy">${ic('copy')} Salin</button><button class="btn pri" data-close>Selesai</button>` });
  $('#tp-copy', m.el).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(r.sandi) : Promise.reject()).then(() => toast('Disalin.', 'success')).catch(() => { const rg = document.createRange(); rg.selectNodeContents($('#tmp-pw', m.el)); getSelection().removeAllRanges(); getSelection().addRange(rg); toast('Tekan Ctrl+C untuk menyalin.', 'info'); }); };
}
function importUsers() {
  const m = Modal.open({ title: 'Impor pengguna dari spreadsheet', size: 'wide', body: `<p class="small">Salin baris dari Excel/Google Sheets (termasuk baris judul) lalu tempel di bawah. Kolom wajib: <code>nama, nip, email, kode_upr, role</code>; opsional: <code>kantor_asal, kode_unit</code> (wajib untuk PPB/OPERATOR). Peran: MANAJER, SUB_MANAJER, KOORDINATOR, ADMINISTRATOR, PPB, OPERATOR.</p>
    <textarea class="in" id="imp-t" rows="8" placeholder="nama&#9;nip&#9;email&#9;kode_upr&#9;kode_unit&#9;role"></textarea><div id="imp-r" style="margin-top:12px"></div>`,
    foot: `<button class="btn" data-close>Tutup</button><button class="btn" id="imp-chk">Periksa</button><button class="btn pri" id="imp-ok" disabled>Simpan yang valid</button>` });
  let rows = [];
  const parse = () => { const lines = $('#imp-t', m.el).value.trim().split(/\r?\n/).filter(Boolean); if (lines.length < 2) return []; const sep = lines[0].includes('\t') ? '\t' : (lines[0].includes(';') ? ';' : ','); const h = lines[0].split(sep).map(x => x.trim().toLowerCase()); return lines.slice(1).map(l => { const c = l.split(sep); const o = {}; h.forEach((k, i) => o[k] = (c[i] || '').trim()); return o; }); };
  const run = async (simpan, btn) => {
    rows = parse(); if (!rows.length) return toast('Tempel minimal satu baris data beserta judul kolom.', 'warn');
    const r = await act(btn, () => api('apiImportUsers', rows, simpan)).catch(() => null); if (!r) return;
    $('#imp-r', m.el).innerHTML = `<p><b>${r.valid}</b> dari ${r.hasil.length} baris valid.${simpan ? ' ' + r.tersimpan.length + ' pengguna tersimpan (buat akun login dari daftar pengguna).' : ''}</p><div class="twrap" style="max-height:240px"><table class="t"><thead><tr><th>Baris</th><th>Email</th><th>Hasil</th></tr></thead><tbody>${r.hasil.map(x => `<tr><td>${x.baris}</td><td>${esc(x.email)}</td><td>${x.ok ? pill('SELESAI', 'Valid') : `<span class="err">${esc(x.pesan)}</span>`}</td></tr>`).join('')}</tbody></table></div>`;
    $('#imp-ok', m.el).disabled = !r.valid || simpan;
    if (simpan) { merge('pengguna', r.tersimpan); reindex(); rerender(); }
  };
  $('#imp-chk', m.el).onclick = e => run(false, e.currentTarget);
  $('#imp-ok', m.el).onclick = e => run(true, e.currentTarget);
}

/* ---------- Role & Permission ---------- */
VIEWS.role = {
  title: 'Role & Permission',
  render() {
    const M = S.permMatrix || {}, roles = Object.keys(ROLE);
    return pageHead('Role & Permission', 'Atur izin per peran. Aturan bertanda gembok dikunci sistem.', `<button class="btn pri" id="rp-save">Simpan perubahan</button>`) +
      `<div class="card"><div class="alert a-info">${ic('lock')}<div>Dikunci sistem: <b>cakupan data</b> (PPB/Operator hanya bidangnya; Kanwil hanya melihat data KPPBC), <b>persetujuan akhir</b> hanya oleh Manajer/Sub Manajer Risiko, <b>tahap persetujuan</b> mengikuti peran, dan <b>Audit Log</b> hanya-baca.</div></div>
      <div class="twrap"><table class="t perm"><thead><tr><th>Izin</th>${roles.map(r => `<th class="num" scope="col">${esc(ROLE[r])}</th>`).join('')}</tr></thead><tbody>${(INFO.izin || []).map(([k, l]) => `<tr><td>${esc(l)}<div class="small muted">${esc(k)}</div></td>${roles.map(r => `<td><input type="checkbox" class="chk" style="width:20px;height:20px;accent-color:var(--navy)" data-p="${r}|${k}" ${M[r] && M[r][k] ? 'checked' : ''} aria-label="${attr(ROLE[r] + ': ' + l)}" ${r === 'SUPER_ADMIN' && ['pengguna.kelola', 'audit.lihat'].includes(k) ? 'disabled' : ''}></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  },
  after() {
    $('#rp-save').onclick = async e => {
      const m = {}; Object.keys(ROLE).forEach(r => m[r] = {});
      $$('[data-p]').forEach(c => { const [r, k] = c.dataset.p.split('|'); m[r][k] = c.checked; });
      const ok = await confirmBox({ title: 'Simpan hak akses', message: 'Perubahan berlaku pada permintaan berikutnya setiap pengguna dan tercatat di Audit Log.', ok: 'Simpan' }); if (!ok) return;
      const r = await act(e.currentTarget, () => api('apiSavePermissions', m), 'Hak akses tersimpan.').catch(() => null); if (r) { S.permMatrix = r; S.perms = r[S.role]; buildShell(); rerender(); }
    };
  }
};

/* ---------- PPB Pengganti ---------- */
VIEWS.delegasi = {
  title: 'PPB Pengganti (Plh./Plt.)',
  render() {
    const t = todayWIT(); const st = d => !aktif(d) ? 'DICABUT' : d.selesai < t ? 'BERAKHIR' : d.mulai > t ? 'TERJADWAL' : 'AKTIF';
    const L = { DICABUT: ['Dicabut', 'p-grey'], BERAKHIR: ['Berakhir', 'p-grey'], TERJADWAL: ['Terjadwal', 'p-blue'], AKTIF: ['Aktif', 'p-ok'] };
    return pageHead('PPB Pengganti (Plh./Plt.)', 'Hak persetujuan tahap PPB berlaku otomatis hanya dalam periode penunjukan. Pengguna tidak dapat menyetujui pengajuannya sendiri.', `<button class="btn pri" id="dg-new">${ic('plus')} Tunjuk pengganti</button>`) +
      `<div class="card">${table('dg', { rows: () => S.data.delegasi_ppb.slice(), exportName: 'PPB_Pengganti', sort: 'mulai', dir: -1,
        cols: [{ k: 'id_unit_kerja', l: 'Bidang', v: r => esc(unitFull(r.id_unit_kerja)) + `<div class="small muted">${esc(uprName(r.id_upr))}</div>`, t: r => unitFull(r.id_unit_kerja) }, { k: 'id_pengganti', l: 'Pengganti', v: r => esc(userName(r.id_pengganti)), t: r => userName(r.id_pengganti) },
          { k: 'mulai', l: 'Periode', v: r => `${fmtDate(r.mulai)} – ${fmtDate(r.selesai)}`, t: r => r.mulai + ' s.d. ' + r.selesai }, { k: 'dasar', l: 'Dasar penunjukan' }, { k: 'st', l: 'Status', v: r => { const s = L[st(r)]; return `<span class="pill ${s[1]}">${s[0]}</span>`; }, t: r => L[st(r)][0] },
          { k: 'a', l: '', sort: false, x: false, v: r => aktif(r) && st(r) !== 'BERAKHIR' ? `<button class="btn sm danger" data-cb="${r.id}">Cabut</button>` : '' }] })}</div>`;
  },
  after() {
    tableMount('dg');
    $('#dg-new').onclick = () => {
      const units = S.org.unit_kerja.filter(aktif);
      const m = Modal.open({ title: 'Tunjuk PPB pengganti', body: `<form id="dgf" novalidate>${F.sel('id_unit_kerja', 'Bidang', units.map(u => [u.id, (D.upr[u.id_upr] || {}).kode + ' · ' + u.nama]), '', { req: true })}${F.sel('id_pengganti', 'Pengguna pengganti', S.org.pengguna.filter(u => u.status === 'AKTIF' && u.role !== 'SUPER_ADMIN').map(u => [u.id, u.nama + ' — ' + ROLE[u.role]]), '', { req: true })}
        <div class="grid2">${F.text('mulai', 'Mulai', todayWIT(), { req: true, type: 'date' })}${F.text('selesai', 'Selesai', '', { req: true, type: 'date' })}</div>${F.text('dasar', 'Dasar penunjukan (mis. nomor ND/SP)', '', { req: true })}</form>`,
        foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="dg-ok">Simpan</button>` });
      const f = $('#dgf', m.el);
      $('[name=id_unit_kerja]', f).onchange = e => { const up = (D.unit[e.target.value] || {}).id_upr; $('[name=id_pengganti]', f).innerHTML = '<option value="">— Pilih —</option>' + S.org.pengguna.filter(u => u.status === 'AKTIF' && u.id_upr === up).map(u => `<option value="${u.id}">${esc(u.nama + ' — ' + ROLE[u.role])}</option>`).join(''); };
      $('#dg-ok', m.el).onclick = async e => { if (!F.check(f)) return; const v = F.read(f); if (v.selesai < v.mulai) return F.fail(f, 'selesai', 'Tidak boleh sebelum tanggal mulai.'); const x = await act(e.currentTarget, () => api('apiSave', 'delegasi_ppb', v), 'Penunjukan tersimpan dan tercatat di Audit Log.').catch(() => null); if (x) { merge('delegasi_ppb', x); reindex(); m.close(); rerender(); } };
    };
    $$('[data-cb]').forEach(b => b.onclick = async () => { if (!await confirmBox({ title: 'Cabut penunjukan', message: 'Hak persetujuan pengganti segera berakhir.', ok: 'Cabut', danger: true })) return; const r = await act(b, () => api('apiSetActive', 'delegasi_ppb', b.dataset.cb, false, 'Dicabut Super Admin')).catch(() => null); if (r) { D.delegasi_ppb[b.dataset.cb].status_aktif = 'TIDAK'; rerender(); } });
  }
};

/* ---------- Pengaturan ---------- */
VIEWS.pengaturan = {
  title: 'Pengaturan',
  render() {
    const s = S.settings;
    return pageHead('Pengaturan Sistem', 'Hanya Super Admin. Semua perubahan tercatat di Audit Log.') + `<div class="g">
      <section class="card c6"><h2 style="margin-bottom:12px">Tenggat, sesi & unggahan</h2><form id="stf" novalidate><div class="grid2">
        ${F.text('tenggat_hari', 'Tenggat pemantauan (tanggal bulan berikutnya)', s.tenggat_hari, { req: true, type: 'number', attrs: 'min="1" max="28"' })}${F.text('idle_jam', 'Batas tidak aktif (jam)', s.idle_jam, { req: true, type: 'number', attrs: 'min="1" max="12"' })}
        ${F.text('pengingat_pemantauan', 'Pengingat pemantauan (H-…)', s.pengingat_pemantauan, { req: true, hint: 'mis. 3,1,0' })}${F.text('pengingat_mitigasi', 'Pengingat mitigasi (H-…)', s.pengingat_mitigasi, { req: true, hint: 'mis. 7,1' })}
        ${F.text('ukuran_mb', 'Batas ukuran unggahan (MB)', s.ukuran_mb, { req: true, type: 'number', attrs: 'min="1" max="25"' })}${F.text('cadangan_hari', 'Masa simpan cadangan harian (hari)', s.cadangan_hari, { req: true, type: 'number' })}
        ${F.text('kuota_cadangan_email', 'Kuota email cadangan prioritas tinggi', s.kuota_cadangan_email, { req: true, type: 'number', hint: 'Disisakan untuk reset sandi & IRU Awas.' })}${F.text('nama_instansi', 'Nama instansi', s.nama_instansi, { req: true })}</div>
        ${F.sel('iru_wajib_pemantauan', 'Syarat IRU & Manual IRU sebelum mengisi pemantauan', [['WAJIB', 'Risiko utama saja (besaran ≥ 12 atau ditandai perlu IRU)'], ['SEMUA', 'Semua risiko kinerja'], ['TIDAK', 'Tidak diwajibkan']], s.iru_wajib_pemantauan || 'WAJIB', { blank: false, hint: 'Bila belum ada IRU & Manual IRU, pengisi diberi notifikasi dan diarahkan ke formulir IRU.' })}
        ${F.text('app_url', 'Alamat aplikasi (GitHub Pages)', s.app_url || '', { ph: 'https://akun.github.io/kompas-mr', hint: 'Dipakai untuk tautan di email/WhatsApp dan QR verifikasi dokumen. <button type="button" class="btn ghost sm" id="st-url">Pakai alamat yang sedang dibuka</button>' })}
        <button type="button" class="btn pri" id="st-ok">Simpan pengaturan</button></form></section>
      <section class="card c6"><h2 style="margin-bottom:6px">Aturan status IRU</h2><p class="small muted">Untuk penyesuaian regulasi: pilih ke mana nilai yang tepat berada di garis batas. Versi baru berlaku mulai periode yang dipilih; status periode lama tidak dihitung ulang.</p>
        <form id="irf" novalidate>${F.text('berlaku_mulai', 'Berlaku mulai periode', todayWIT().slice(0, 7), { req: true, type: 'month' })}
        <label class="chk" style="display:flex"><input type="checkbox" name="amanInklusif" checked> Nilai tepat di batas aman berstatus <b>Aman</b> (jika tidak dicentang: Waspada)</label>
        <label class="chk" style="display:flex"><input type="checkbox" name="batasInklusif" checked> Nilai tepat di batas atas/bawah berstatus <b>Waspada</b> (jika tidak dicentang: Awas)</label>
        <button type="button" class="btn" id="ir-ok" style="margin-top:8px">Simpan versi aturan</button></form>
        <h3 class="small muted" style="margin:14px 0 6px">VERSI</h3>${S.aturanIru.slice().reverse().map(r => `<div class="kv-row"><span>Mulai ${esc(r.berlaku_mulai === '2000-01' ? 'awal' : fmtPeriode(r.berlaku_mulai))}</span><span class="small">Aman ${r.aturan.amanInklusif !== false ? '≤/≥ batas' : '< / > batas'} · Batas luar → ${r.aturan.batasInklusif !== false ? 'Waspada' : 'Awas'}</span></div>`).join('')}</section>
      <section class="card c6"><h2 style="margin-bottom:6px">Cadangan data</h2><div id="sys-info" class="small muted">Memuat…</div><button class="btn" id="bk-now" style="margin-top:10px">${ic('copy')} Cadangkan sekarang</button></section>
      <section class="card c6"><div class="card-h"><h2>Antrean email</h2><button class="btn sm" id="eq-load">${ic('refresh', 'sm')} Muat</button></div><div id="eq" class="small muted">Klik Muat untuk melihat antrean dan sisa kuota harian.</div></section></div>`;
  },
  after() {
    const su = $('#st-url'); if (su) su.onclick = () => { $('#f-app_url').value = location.origin + location.pathname.replace(/\/(index\.html)?$/, ''); };
    $('#st-ok').onclick = async e => { const f = $('#stf'); if (!F.check(f)) return; const r = await act(e.currentTarget, () => api('apiSaveSettings', F.read(f)), 'Pengaturan tersimpan.').catch(() => null); if (r) { S.settings = r; rerender(); } };
    $('#ir-ok').onclick = async e => { const v = F.read($('#irf')); const r = await act(e.currentTarget, () => api('apiSaveIruRules', { berlaku_mulai: v.berlaku_mulai, amanInklusif: v.amanInklusif === 'YA', batasInklusif: v.batasInklusif === 'YA' }), 'Versi aturan tersimpan.').catch(() => null); if (r) { S.aturanIru = r; rerender(); } };
    api('apiSystemInfo').then(r => { const el = $('#sys-info'); if (el) el.innerHTML = `Cadangan terakhir: <b>${r.lastBackup ? fmtDate(r.lastBackup, true) : 'belum ada'}</b><br>Sisa kuota email hari ini: <b>${r.kuotaEmail ?? '–'}</b> · Antre: <b>${r.antre}</b>`; }).catch(() => { });
    $('#bk-now').onclick = async e => { await act(e.currentTarget, () => api('apiBackupNow'), 'Cadangan dibuat di folder Cadangan.').catch(() => { }); };
    $('#eq-load').onclick = async e => { const r = await act(e.currentTarget, () => api('apiEmailQueue')).catch(() => null); if (!r) return; $('#eq').innerHTML = `<p>Sisa kuota hari ini: <b>${r.kuota ?? '–'}</b></p><div class="twrap" style="max-height:300px"><table class="t"><thead><tr><th>Penerima</th><th>Subjek</th><th>Status</th><th>Waktu</th></tr></thead><tbody>${r.rows.map(x => `<tr><td>${esc(x.penerima)}</td><td>${esc(x.subjek)}</td><td>${pill(x.status === 'TERKIRIM' ? 'SELESAI' : x.status === 'GAGAL' ? 'DITOLAK' : 'TERTUNDA', x.status)}</td><td class="nowrap">${fmtDate(x.dibuat_pada, true)}</td></tr>`).join('') || '<tr><td colspan="4">Kosong.</td></tr>'}</tbody></table></div>`; };
  }
};

/* ---------- Audit Log ---------- */
VIEWS.audit = {
  title: 'Audit Log',
  render() {
    const f = S.ui.audit || (S.ui.audit = { dari: '', sampai: '', pelaku: '', modul: '' });
    return pageHead('Audit Log', 'Catatan hanya-baca atas login, perubahan data, persetujuan, delegasi, pengaturan, unggah, unduh, dan ekspor.') +
      `<div class="card"><form id="auf" class="row" style="margin-bottom:12px" novalidate><div style="min-width:150px">${F.text('dari', 'Dari', f.dari, { type: 'date' })}</div><div style="min-width:150px">${F.text('sampai', 'Sampai', f.sampai, { type: 'date' })}</div>
        <div style="min-width:200px">${F.sel('pelaku', 'Pengguna', S.org.pengguna.map(u => [u.id, u.nama]), f.pelaku, { blank: 'Semua' })}</div><div style="min-width:160px">${F.sel('modul', 'Modul', ['auth', 'risiko', 'mitigasi', 'iru', 'pemantauan', 'piagam', 'led', 'pengguna', 'hak_akses', 'pengaturan', 'laporan', 'berkas', 'bukti', 'delegasi_ppb'].map(x => [x, x]), f.modul, { blank: 'Semua' })}</div>
        <button type="button" class="btn pri" id="au-go" style="align-self:center">${ic('search')} Tampilkan</button></form><div id="au-res">${emptyState('Pilih filter lalu klik Tampilkan.', 'clock')}</div></div>`;
  },
  after() {
    const load = async btn => {
      const v = F.read($('#auf')); S.ui.audit = v;
      const r = await act(btn, () => api('apiAudit', v)).catch(() => null); if (!r) return;
      S.auditRows = r.rows;
      $('#au-res').innerHTML = `<p class="small muted">${r.total} catatan${r.total > r.rows.length ? ' (ditampilkan ' + r.rows.length + ' terbaru)' : ''}.</p>` + table('au', { rows: () => S.auditRows, exportName: 'Audit_Log', sort: 'waktu', dir: -1, onRow: id => { const x = S.auditRows.find(y => y.id === id); Modal.open({ title: 'Detail log', size: 'wide', drawer: true, body: `<dl class="kv"><dt>Waktu</dt><dd>${fmtDate(x.waktu, true)}</dd><dt>Pelaku</dt><dd>${esc(x.nama_pelaku || userName(x.pelaku))}</dd><dt>Aksi</dt><dd>${esc(x.aksi)}</dd><dt>Modul</dt><dd>${esc(x.modul)}</dd><dt>Objek</dt><dd>${esc(x.objek)}</dd><dt>Kapasitas</dt><dd>${esc(x.kapasitas || 'Asli')}</dd></dl><h3 style="margin:12px 0 6px">Sebelum</h3><pre class="small" style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:10px">${esc(pretty(x.sebelum))}</pre><h3 style="margin:12px 0 6px">Sesudah</h3><pre class="small" style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:10px">${esc(pretty(x.sesudah))}</pre>` }); },
        cols: [{ k: 'waktu', l: 'Waktu', v: r => `<span class="nowrap">${fmtDate(r.waktu, true)}</span>` }, { k: 'nama_pelaku', l: 'Pengguna', v: r => esc(r.nama_pelaku || userName(r.pelaku)) }, { k: 'aksi', l: 'Aksi' }, { k: 'modul', l: 'Modul' }, { k: 'kapasitas', l: 'Kapasitas', v: r => esc(r.kapasitas || 'Asli') }, { k: 'objek', l: 'Objek', v: r => `<span class="small muted">${esc(String(r.objek).slice(0, 12))}</span>` }] });
      tableMount('au');
    };
    $('#au-go').onclick = e => load(e.currentTarget);
  }
};
const pretty = s => { if (!s) return '–'; try { return JSON.stringify(JSON.parse(s), null, 2); } catch (e) { return s; } };

/* ===== 10_kelola.js ===== */
/* =====================================================================
 * KELOLA DATA (Super Admin): impor dari aplikasi lama lewat link spreadsheet,
 * pindai (simulasi) → impor bertahap → impor ulang (delta), pepper sandi lama,
 * cadangan, unduh .xlsx, bersihkan cache, riwayat migrasi.
 * ===================================================================== */
const skel = (n = 3) => bcMuat('Memuat data…', n <= 2);              // pemuatan data: logo BC berputar (ringan, tanpa kedip)
/** Isi wadah secara asinkron; abaikan bila pengguna sudah pindah halaman. */
async function isiAsync(sel, fn) {
  const rute = R.cur, el = $(sel); if (!el) return;
  try { const html = await fn(); if (R.cur === rute && $(sel)) $(sel).innerHTML = html; }
  catch (e) { if ($(sel)) $(sel).innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(e.message)}</div></div>`; }
}
const NAMA_TABEL = { pengaturan: 'Pengaturan', upr: 'Unit pemilik risiko', unit_kerja: 'Unit kerja', pengguna: 'Pengguna', kredensial: 'Kredensial (sandi)', sesi: 'Sesi login',
  token_reset: 'Token reset sandi', hak_akses: 'Hak akses', delegasi_ppb: 'PPB pengganti', piagam: 'Piagam', sasaran: 'Sasaran', iku: 'IKU', risiko: 'Risiko', mitigasi: 'Mitigasi',
  realisasi: 'Realisasi mitigasi', iru: 'IRU', data_iru: 'Data IRU', pemantauan: 'Pemantauan', led: 'LED', berkas: 'Berkas', pengajuan: 'Pengajuan', riwayat: 'Riwayat persetujuan',
  antrean_email: 'Antrean email', audit_log: 'Audit log', aturan_iru: 'Aturan IRU' };
const namaTabel = t => NAMA_TABEL[t] || t.replace(/^ref_/, 'Acuan: ').replace(/_/g, ' ');

VIEWS.kelola = {
  title: 'Kelola Data',
  render() {
    return pageHead('Kelola Data', 'Impor data dari KOMPAS MR versi lama, cadangan, dan pemeliharaan database.') +
      `<div class="g">
      <section class="card c12"><div class="card-h"><h2>${ic('link')} Impor dari aplikasi lama</h2></div>
        <p class="small muted" style="margin-top:0">Tempel link spreadsheet database KOMPAS MR lama (milik atau dibagikan ke akun Google aplikasi ini). Spreadsheet lama <b>hanya dibaca</b>, tidak pernah diubah. Impor aman diulang: jalankan lagi sesaat sebelum beralih agar data terbaru ikut (delta).</p>
        <div class="row" style="flex-wrap:nowrap;gap:8px"><label class="sr-only" for="kd-src">Link spreadsheet lama</label><input class="in" id="kd-src" placeholder="https://docs.google.com/spreadsheets/d/…/edit" style="flex:1">
          <button class="btn" id="kd-scan">${ic('search')} Pindai</button></div>
        <div id="kd-hasil" style="margin-top:14px"></div></section>
      <section class="card c6"><div class="card-h"><h2>${ic('key')} Kata sandi pengguna lama</h2></div>
        <p class="small muted" style="margin-top:0">Agar pengguna hasil impor bisa masuk dengan kata sandi lamanya: buka proyek Apps Script <b>lama</b> → ⚙ Setelan proyek → <b>Properti skrip</b> → salin nilai <code>PEPPER</code>, lalu tempel di sini. Tanpa ini, minta pengguna memakai “Lupa kata sandi”.</p>
        <div id="kd-pep">${skel(1)}</div></section>
      <section class="card c6"><div class="card-h"><h2>${ic('db')} Database aplikasi ini</h2></div><div id="kd-info">${skel(3)}</div></section>
      <section class="card c12"><div class="card-h"><h2>${ic('clock')} Riwayat migrasi</h2></div><div id="kd-log">${skel(2)}</div></section></div>`;
  },
  after() {
    const muatInfo = () => isiAsync('#kd-info', async () => {
      const d = await Q('apiDataInfo');
      $('#kd-src') && !$('#kd-src').value && d.sumberTerakhir && ($('#kd-src').value = 'https://docs.google.com/spreadsheets/d/' + d.sumberTerakhir + '/edit');
      $('#kd-pep').innerHTML = `<div class="row small" style="margin-bottom:8px">${d.pepperLama.ada ? pill('SELESAI', 'Tersimpan ' + esc(d.pepperLama.samar)) : pill('TERTUNDA', 'Belum diisi')}</div>
        <div class="row" style="flex-wrap:nowrap;gap:8px"><input class="in" id="kd-pv" type="password" autocomplete="off" placeholder="Tempel nilai PEPPER lama" style="flex:1"><button class="btn pri" id="kd-ps">Simpan</button>${d.pepperLama.ada ? `<button class="btn" id="kd-pd" title="Hapus">${ic('trash')}</button>` : ''}</div>`;
      $('#kd-ps').onclick = async e => { const v = $('#kd-pv').value.trim(); if (!v) return toast('Tempel nilai PEPPER dulu.', 'warn'); await act(e.currentTarget, () => apiTulis('apiDataPepper', [v], [['apiDataInfo', []]]), 'Pepper lama tersimpan.'); muatInfo(); };
      const pd = $('#kd-pd'); if (pd) pd.onclick = async e => { if (await confirmBox({ title: 'Hapus pepper lama?', message: 'Pengguna yang belum mengganti sandi tidak bisa masuk dengan sandi lamanya.', danger: true, ok: 'Hapus' })) { await act(e.currentTarget, () => apiTulis('apiDataPepper', ['__HAPUS__'], [['apiDataInfo', []]])); muatInfo(); } };
      const isi = d.tabelV1.concat(d.tabelBaru).map(t => `<div class="kv-row"><span>${esc(namaTabel(t))}${d.tabelBaru.includes(t) ? ' <span class="pill p-blue">v2</span>' : ''}</span><b>${fmtNum(d.jumlah[t] || 0)}</b></div>`).join('');
      return `<div class="row" style="gap:8px;margin-bottom:10px"><a class="btn sm" href="${attr(d.spreadsheet.url)}" target="_blank" rel="noopener">${ic('link', 'sm')} Buka spreadsheet</a>${d.folder ? `<a class="btn sm" href="${attr(d.folder)}" target="_blank" rel="noopener">${ic('file', 'sm')} Folder Drive</a>` : ''}
        <button class="btn sm" id="kd-xlsx">${ic('dl', 'sm')} Unduh .xlsx</button><button class="btn sm" id="kd-bak">${ic('ul', 'sm')} Cadangkan sekarang</button><button class="btn sm" id="kd-cache">${ic('refresh', 'sm')} Bersihkan cache</button></div>
        <p class="small muted">Cadangan terakhir: ${d.cadanganTerakhir ? fmtDate(d.cadanganTerakhir, true) : 'belum ada'} · Versi server ${esc(d.versi)}</p><div class="scroll-y" style="max-height:320px">${isi}</div>`;
    }).then(() => {
      const x = $('#kd-xlsx'); if (x) x.onclick = e => act(e.currentTarget, async () => { const r = await api('apiDataEkspor'); downloadB64(r.b64, r.nama, r.mime); });
      const b = $('#kd-bak'); if (b) b.onclick = e => act(e.currentTarget, () => apiTulis('apiBackupNow', [], [['apiDataInfo', []]]), 'Cadangan dibuat di folder Drive.').then(() => muatInfo(), () => { });
      const c = $('#kd-cache'); if (c) c.onclick = e => act(e.currentTarget, () => api('apiDataBersihkanCache'), 'Cache dibersihkan.');
    });
    const muatLog = () => isiAsync('#kd-log', async () => {
      const rows = await Q('apiDataLog');
      if (!rows.length) return emptyState('Belum ada pindai/impor.', 'clock');
      return `<div class="twrap"><table class="t"><thead><tr><th>Waktu</th><th>Mode</th><th>Sumber</th><th>Ringkasan</th></tr></thead><tbody>${rows.map(r => { let x = {}; try { x = JSON.parse(r.ringkasan); } catch (e) { }
        return `<tr><td>${fmtDate(r.waktu, true)}</td><td>${pill(r.mode === 'PINDAI' ? 'DALAM_PROSES' : 'SELESAI', r.mode)}</td><td class="small">${esc(r.sumber)}</td><td class="small">${fmtNum(x.baru)} baru · ${fmtNum(x.ubah)} diperbarui · ${fmtNum(x.sama)} sama · ${fmtNum(x.lewati)} dilewati</td></tr>`; }).join('')}</tbody></table></div>`;
    });
    muatInfo(); muatLog();
    $('#kd-scan').onclick = async e => {
      const src = $('#kd-src').value.trim(); if (!src) return toast('Tempel link spreadsheet lama.', 'warn');
      const d = await act(e.currentTarget, () => api('apiDataPindai', src)).catch(() => null); if (!d) return;
      S.ui.mig = { src, tabel: d.tabel.filter(t => !t.bawaanLewati && (t.baru || t.ubah)).map(t => t.tabel) };
      const tot = d.tabel.filter(t => !t.bawaanLewati).reduce((o, t) => (o.baru += t.baru, o.ubah += t.ubah, o.sama += t.sama, o), { baru: 0, ubah: 0, sama: 0 });
      $('#kd-hasil').innerHTML = `<div class="alert a-info">${ic('info')}<div><b>Hasil pindai ${esc(d.sumber.nama)}</b> (simulasi, belum ada yang ditulis): ${fmtNum(tot.baru)} baris baru, ${fmtNum(tot.ubah)} akan diperbarui, ${fmtNum(tot.sama)} sudah sama. Sesi login & token reset lama tidak perlu dipindah.</div></div>
        ${d.peringatan.map(p => `<div class="alert a-warn">${ic('alert')}<div>${esc(p)}</div></div>`).join('')}
        <div class="twrap"><table class="t"><thead><tr><th style="width:34px"></th><th>Tabel</th><th class="num">Di sumber</th><th class="num">Baru</th><th class="num">Diperbarui</th><th class="num">Sama</th><th class="num">Dilewati</th><th>Catatan</th></tr></thead><tbody>
        ${d.tabel.map(t => `<tr><td><input type="checkbox" class="kd-t" value="${t.tabel}" ${S.ui.mig.tabel.includes(t.tabel) ? 'checked' : ''} aria-label="Impor ${attr(namaTabel(t.tabel))}" style="width:18px;height:18px"></td><td><b>${esc(namaTabel(t.tabel))}</b>${t.bawaanLewati ? '<div class="small muted">tidak diperlukan</div>' : ''}</td>
          <td class="num">${fmtNum(t.sumber)}</td><td class="num">${t.baru ? `<b>${fmtNum(t.baru)}</b>` : 0}</td><td class="num">${fmtNum(t.ubah)}</td><td class="num">${fmtNum(t.sama)}</td><td class="num">${fmtNum(t.lewati)}</td><td class="small">${t.catatan.map(esc).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
        <div class="row" style="margin-top:12px"><span class="small muted" style="margin-right:auto">Sebelum impor pertama, pastikan Pepper sandi lama sudah diisi.</span><button class="btn pri" id="kd-imp">${ic('ul')} Impor tabel terpilih</button></div>
        <div id="kd-prog"></div>`;
      $('#kd-imp').onclick = e2 => imporBertahap(src, $$('.kd-t').filter(x => x.checked).map(x => x.value), e2.currentTarget, () => { QCbuang('apiData'); muatInfo(); muatLog(); });
    };
  }
};
async function imporBertahap(src, tabel, btn, selesai) {
  if (!tabel.length) return toast('Pilih minimal satu tabel.', 'warn');
  const ok = await confirmBox({ title: 'Impor data', message: `Impor <b>${tabel.length}</b> tabel dari spreadsheet lama? Data yang lebih baru di aplikasi ini tidak ditimpa. Proses bisa beberapa menit.`, ok: 'Impor' });
  if (!ok) return;
  let sisa = tabel, total = { baru: 0, ubah: 0 }, putaran = 0, masukUlang = false;
  btn.disabled = true;
  try {
    while (sisa.length && putaran++ < 20) {
      $('#kd-prog').innerHTML = `<div class="alert a-info" style="margin-top:10px"><span class="loader" style="width:18px;height:18px;border-width:2px;margin:0"></span><div>Mengimpor… sisa ${sisa.length} tabel (${esc(sisa.slice(0, 4).map(namaTabel).join(', '))}${sisa.length > 4 ? ', …' : ''})</div></div>`;
      const r = await api('apiDataImpor', { sumber: src, tabel: sisa });
      r.hasil.forEach(h => { total.baru += h.baru; total.ubah += h.ubah; });
      sisa = r.sisa; masukUlang = masukUlang || r.masukUlang;
    }
    $('#kd-prog').innerHTML = `<div class="alert a-ok" style="margin-top:10px">${ic('ok')}<div><b>Impor selesai.</b> ${fmtNum(total.baru)} baris baru dan ${fmtNum(total.ubah)} diperbarui. ${masukUlang ? 'Akun Super Admin diselaraskan dengan akun lama — Anda akan diminta masuk ulang (kata sandi baru tetap berlaku).' : ''}</div></div>`;
    toast('Impor selesai.', 'success');
    selesai && selesai();
    if (masukUlang) setTimeout(() => sessionEnded('Data lama berhasil diimpor. Silakan masuk kembali.'), 2500); else syncNow();   // sinkron penuh otomatis (DATA_RESET)
  } catch (e) { $('#kd-prog').innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(e.message)} — Anda dapat menjalankan impor lagi; baris yang sudah masuk tidak akan digandakan.</div></div>`; }
  finally { btn.disabled = false; }
}

/* ===== 11_notif.js ===== */
/* =====================================================================
 * NOTIFIKASI WA (Fonnte) & CRM KONTAK — skill gas-notifikasi-wa-crm.
 * Tab: Pengaturan · Kontak · Blast · Antrean. Token Fonnte hanya tampil tersamar.
 * ===================================================================== */
const STATUS_WA = { TERDAFTAR: ['WA aktif', 'p-ok'], TIDAK_TERDAFTAR: ['Bukan WA', 'p-bad'], '': ['Belum dicek', 'p-grey'] };
const pillWa = s => { const x = STATUS_WA[s || ''] || STATUS_WA['']; return `<span class="pill ${x[1]}">${x[0]}</span>`; };
VIEWS.notif = {
  title: 'Notifikasi WA & CRM',
  render() {
    const tab = S.ui.nTab || (isSA() ? 'atur' : 'kontak');
    const T = [['atur', 'Pengaturan', isSA()], ['kontak', 'Kontak (CRM)', true], ['blast', 'Blast WA', true], ['antre', 'Antrean', isSA()]].filter(t => t[2]);
    return pageHead('Notifikasi WhatsApp & CRM Kontak', 'Pesan diantrekan lalu dikirim bertahap lewat Fonnte; transaksi tidak pernah menunggu pengiriman.') +
      `<div class="card"><div class="tabs" role="tablist">${T.map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-nt="${t[0]}">${esc(t[1])}</button>`).join('')}</div><div id="nt-isi">${skel(4)}</div></div>`;
  },
  after() {
    $$('[data-nt]').forEach(b => b.onclick = () => { S.ui.nTab = b.dataset.nt; rerender(); });
    const tab = S.ui.nTab || (isSA() ? 'atur' : 'kontak');
    ({ atur: notifAtur, kontak: notifKontak, blast: notifBlast, antre: notifAntre })[tab]();
  }
};
function notifAtur() {
  isiAsync('#nt-isi', async () => {
    const [d, em] = await Promise.all([Q('apiNotifInfo'), Q('apiEmailInfo').catch(() => null)]);
    return `<div class="grid2" style="align-items:start">
      <div><h3 class="h3">Token Fonnte</h3>
        <p class="small muted">Ambil token di <a href="https://md.fonnte.com/new/device.php" target="_blank" rel="noopener">fonnte.com → Device</a>. Token disimpan di Script Properties dan tidak pernah dikirim ke browser.</p>
        <div class="row small" style="margin-bottom:8px">${d.token.ada ? pill('SELESAI', 'Tersimpan ' + esc(d.token.samar)) : pill('TERTUNDA', 'Belum diisi')}</div>
        <div class="row" style="flex-wrap:nowrap;gap:8px"><input class="in" id="nt-tok" type="password" autocomplete="off" placeholder="Tempel token Fonnte" style="flex:1"><button class="btn pri" id="nt-tok-ok">Simpan</button>${d.token.ada ? `<button class="btn" id="nt-tok-del" aria-label="Hapus token">${ic('trash')}</button>` : ''}</div>
        <h3 class="h3" style="margin-top:18px">Uji kirim</h3>
        <div class="row" style="flex-wrap:nowrap;gap:8px"><input class="in" id="nt-uji" placeholder="08…" inputmode="tel" style="flex:1"><button class="btn" id="nt-uji-ok">${ic('send')} Kirim pesan uji</button></div>
        <h3 class="h3" style="margin-top:18px">Ringkasan</h3>
        <div class="kv-row"><span>Kontak ber-nomor WA</span><b>${fmtNum(d.kontakWa)}</b></div>
        <div class="kv-row"><span>Antrean menunggu</span><b>${fmtNum(d.antrean.ANTRE + (d.antrean.KIRIM || 0))}</b></div>
        <div class="kv-row"><span>Terkirim / gagal</span><b>${fmtNum(d.antrean.TERKIRIM)} / ${fmtNum(d.antrean.GAGAL)}</b></div>
        <div class="kv-row"><span>Sisa kuota email hari ini</span><b>${d.kuotaEmail === null ? '–' : fmtNum(d.kuotaEmail)}</b></div>
        <h3 class="h3" style="margin-top:18px">Email</h3>
        ${em ? `<div class="kv-row"><span>Antrean email menunggu / terkirim / gagal</span><b>${fmtNum(em.status.ANTRE || 0)} / ${fmtNum(em.status.TERKIRIM || 0)} / ${fmtNum(em.status.GAGAL || 0)}</b></div>
          ${em.galatTerakhir ? `<div class="small" style="color:var(--bad);margin:4px 0">Galat terakhir: ${esc(em.galatTerakhir)}</div>` : ''}
          ${!em.pemicuEmail ? `<div class="alert a-warn">${ic('alert')}<div>Pemicu <code>processEmailQueue</code> belum terpasang. Jalankan <code>setupAppEnvironment</code> sekali lagi dari editor Apps Script.</div></div>` : ''}` : ''}
        <div class="row" style="flex-wrap:nowrap;gap:8px;margin-top:8px"><input class="in" id="nt-em" type="email" placeholder="${attr(S.me.email || 'email@contoh.go.id')}" style="flex:1"><button class="btn" id="nt-em-ok">${ic('send')} Kirim email uji</button></div>
        <p class="small muted">Email kini dikirim segera setelah tindakan (tanpa menunggu pemicu 10 menit). Pemicu tetap berjalan sebagai cadangan.</p></div>
      <form id="nt-f" novalidate><h3 class="h3">Saklar & jeda</h3>
        <label class="chk" style="display:flex;margin-bottom:8px"><input type="checkbox" name="waAktif" ${d.waAktif ? 'checked' : ''}> Kirim notifikasi WhatsApp</label>
        <label class="chk" style="display:flex;margin-bottom:12px"><input type="checkbox" name="emailAktif" ${d.emailAktif ? 'checked' : ''}> Kirim notifikasi email (kode reset sandi selalu terkirim)</label>
        <div class="grid2">${F.sel('batch', 'Ukuran batch blast', [[10, '10 pesan'], [20, '20 pesan'], [50, '50 pesan']], d.batch, { blank: false })}${F.text('jeda', 'Jeda antarbatch (detik, 2–30)', d.jeda, { type: 'number', attrs: 'min="2" max="30"' })}</div>
        <h3 class="h3" style="margin-top:8px">Matriks kejadian</h3>
        <p class="small muted">Pilih kanal per kejadian dan sesuaikan isi pesan. Variabel: <code>{nama}</code> <code>{label}</code> <code>{tahap}</code> <code>{status}</code> <code>{catatan}</code> <code>{nomor}</code> <code>{risiko}</code> <code>{periode}</code> <code>{daftar}</code> <code>{tanggal}</code> <code>{kode}</code> <code>{link}</code>.</p>
        ${d.matriks.map(m => `<div class="card" style="box-shadow:none;border:1px solid var(--line);padding:12px;margin-bottom:10px" data-ev="${m.kode}"><div class="row"><b style="margin-right:auto">${esc(m.label)}</b>
          <label class="chk"><input type="checkbox" data-k="wa" ${m.wa ? 'checked' : ''}> WA</label><label class="chk"><input type="checkbox" data-k="email" ${m.email ? 'checked' : ''}> Email</label></div>
          <textarea class="in" data-k="pesan" rows="3" style="margin-top:8px" aria-label="Templat pesan ${attr(m.label)}">${esc(m.pesan)}</textarea>
          <button type="button" class="btn ghost sm" data-def>${ic('undo', 'sm')} Kembalikan bawaan</button><span class="sr-only" data-bawaan>${esc(m.bawaan)}</span></div>`).join('')}
        <button type="button" class="btn pri" id="nt-simpan">${ic('check')} Simpan pengaturan</button></form></div>`;
  }).then(() => {
    const b = $('#nt-tok-ok'); if (!b) return;
    b.onclick = async e => { const v = $('#nt-tok').value.trim(); if (!v) return toast('Tempel token dulu.', 'warn'); await act(e.currentTarget, () => apiTulis('apiNotifToken', [v], [['apiNotifInfo', []]]), 'Token tersimpan.'); notifAtur(); };
    const del = $('#nt-tok-del'); if (del) del.onclick = async e => { if (await confirmBox({ title: 'Hapus token Fonnte?', message: 'Notifikasi WA berhenti terkirim.', danger: true, ok: 'Hapus' })) { await act(e.currentTarget, () => apiTulis('apiNotifToken', ['__HAPUS__'], [['apiNotifInfo', []]])); notifAtur(); } };
    $('#nt-uji-ok').onclick = e => act(e.currentTarget, () => api('apiNotifUji', { no: $('#nt-uji').value.trim() }), 'Pesan uji terkirim.');
    $('#nt-em-ok').onclick = async e => { const r = await act(e.currentTarget, () => apiTulis('apiEmailUji', [{ ke: $('#nt-em').value.trim() }], [['apiEmailInfo', []]])).catch(() => null); if (r) { toast('Email uji terkirim ke ' + r.ke + '.', 'success'); notifAtur(); } };
    $$('[data-def]').forEach(x => x.onclick = () => { const c = x.closest('[data-ev]'); $('[data-k="pesan"]', c).value = $('[data-bawaan]', c).textContent; });
    $('#nt-simpan').onclick = async e => {
      const f = $('#nt-f'), v = F.read(f);
      const matriks = $$('[data-ev]', f).map(c => ({ kode: c.dataset.ev, wa: $('[data-k="wa"]', c).checked, email: $('[data-k="email"]', c).checked, pesan: $('[data-k="pesan"]', c).value }));
      await act(e.currentTarget, () => apiTulis('apiNotifSimpan', [{ waAktif: v.waAktif === 'YA', emailAktif: v.emailAktif === 'YA', batch: Number(v.batch), jeda: Number(v.jeda), matriks }], [['apiNotifInfo', []]]), 'Pengaturan notifikasi tersimpan.');
    };
  });
}
let _crm = [];
function notifKontak() {
  isiAsync('#nt-isi', async () => {
    _crm = await Q('apiCrmList');
    return `<div class="alert a-info">${ic('info')}<div>Kontak tersinkron otomatis dari menu Pengguna. Setiap pengguna dapat mengisi nomor WA sendiri di <b>Profil</b>. Kontak <b>opt-out</b> tidak menerima blast, tetapi tetap menerima notifikasi transaksi.</div></div>` +
      table('crm', { rows: () => _crm, exportName: 'CRM_Kontak', sort: 'nama', onRow: id => crmForm(_crm.find(k => k.id === id)),
        tools: `<button class="btn sm" id="crm-sync">${ic('refresh', 'sm')} Sinkron pengguna</button><button class="btn sm" id="crm-cek">${ic('phone', 'sm')} Cek nomor WA</button><button class="btn sm pri" id="crm-new">${ic('plus', 'sm')} Kontak manual</button>`,
        filters: [{ k: 'segmen', l: 'Segmen', opts: Array.from(new Set(_crm.map(k => k.segmen))).filter(Boolean).map(x => [x, x]) }, { k: 'id_upr', l: 'Unit', opts: S.org.upr.map(u => [u.id, u.kode]) },
          { k: 'status_wa', l: 'Status WA', opts: [['TERDAFTAR', 'WA aktif'], ['TIDAK_TERDAFTAR', 'Bukan WA'], ['', 'Belum dicek']] }, { k: 'opt_out', l: 'Opt-out', opts: [['YA', 'Opt-out'], ['', 'Menerima']] }],
        cols: [{ k: 'nama', l: 'Nama', v: r => `<b>${esc(r.nama)}</b><div class="small muted">${esc(r.email || '')}</div>` }, { k: 'segmen', l: 'Segmen' },
          { k: 'id_upr', l: 'Unit', v: r => esc(D.upr[r.id_upr] ? D.upr[r.id_upr].kode : '–'), t: r => uprName(r.id_upr) },
          { k: 'no_wa', l: 'Nomor WA', v: r => r.no_wa ? esc(r.no_wa) + (r.ganda ? ' ' + pill('TERTUNDA', 'Ganda') : '') : '<span class="muted">–</span>' },
          { k: 'status_wa', l: 'Status WA', v: r => pillWa(r.status_wa) }, { k: 'tag', l: 'Tag' }, { k: 'opt_out', l: 'Opt-out', v: r => r.opt_out === 'YA' ? pill('TIDAK', 'Opt-out') : '' },
          { k: 'jumlah_pesan', l: 'Pesan', cls: 'num' }, { k: 'terakhir_dihubungi', l: 'Terakhir dihubungi', v: r => r.terakhir_dihubungi ? ago(r.terakhir_dihubungi) : '–' }] });
  }).then(() => {
    if (!$('#crm')) return;
    tableMount('crm');
    $('#crm-sync').onclick = async e => { await act(e.currentTarget, () => apiTulis('apiCrmSync', [], [['apiCrmList', []]]), 'Sinkron kontak selesai.'); notifKontak(); };
    $('#crm-cek').onclick = async e => { const r = await act(e.currentTarget, () => apiTulis('apiCrmCekWa', [[]], [['apiCrmList', []]])).catch(() => null); if (r) { toast(r.terdaftar + ' terdaftar, ' + r.tidak + ' tidak terdaftar.', 'success'); notifKontak(); } };
    $('#crm-new').onclick = () => crmForm(null);
  });
}
function crmForm(k) {
  const user = k && k.id_pengguna;
  const m = Modal.open({ title: k ? 'Kontak: ' + k.nama : 'Kontak manual', size: 'wide', body: `<form id="crf" novalidate><div class="grid2">
    ${F.text('nama', 'Nama', k ? k.nama : '', { req: true, ro: user })}${F.text('email', 'Email', k ? k.email : '', { type: 'email', ro: user })}
    ${F.text('no_wa', 'Nomor WhatsApp', k ? k.no_wa : '', { ph: '081234567890', attrs: 'inputmode="tel"' })}${F.text('tag', 'Tag (pisahkan koma)', k ? k.tag : '', { ph: 'mis. pimpinan, operator-kc' })}</div>
    ${F.area('catatan', 'Catatan', k ? k.catatan : '', { rows: 2 })}
    <label class="chk"><input type="checkbox" name="opt_out" ${k && k.opt_out === 'YA' ? 'checked' : ''}> Opt-out (tidak menerima blast)</label>
    ${user ? `<p class="small muted">Nama dan email mengikuti data Pengguna.</p>` : ''}</form>
    ${k ? `<h3 class="h3" style="margin-top:16px">Riwayat interaksi</h3><div id="cr-int">${skel(2)}</div>
      <div class="row" style="gap:8px;margin-top:8px;flex-wrap:nowrap">${F.sel('kanal', 'Kanal', [['TELEPON', 'Telepon'], ['TATAP_MUKA', 'Tatap muka'], ['WA', 'WhatsApp'], ['EMAIL', 'Email'], ['LAINNYA', 'Lainnya']], 'TELEPON', { blank: false })}
      <div class="field" style="flex:1"><label class="lbl" for="cr-r">Catat interaksi</label><input class="in" id="cr-r" placeholder="Ringkasan percakapan"></div><button class="btn" id="cr-add" style="align-self:end">${ic('plus')} Catat</button></div>` : ''}`,
    foot: `<button class="btn" data-close>Tutup</button><button class="btn pri" id="crf-ok">Simpan</button>` });
  $('#crf-ok', m.el).onclick = async e => {
    const f = $('#crf', m.el); if (!F.check(f)) return; const v = F.read(f);
    const r = await act(e.currentTarget, () => apiTulis('apiCrmSimpan', [Object.assign({ id: k ? k.id : '' }, v, { opt_out: v.opt_out === 'YA' ? 'YA' : '' })], [['apiCrmList', []]]), 'Kontak tersimpan.').catch(() => null);
    if (r) { m.close(); notifKontak(); }
  };
  if (k) {
    const muat = async () => { const rows = await Q('apiCrmInteraksi', k.id); const el = $('#cr-int', m.el); if (el) el.innerHTML = rows.length ? `<ul class="timeline">${rows.map(x => `<li><b>${esc(x.kanal)}</b> · ${esc(x.arah === 'MASUK' ? 'masuk' : 'keluar')} · <span class="small muted">${fmtDate(x.waktu, true)} · ${esc(userName(x.oleh))}</span><div class="small" style="white-space:pre-wrap">${esc(x.ringkasan)}</div></li>`).join('')}</ul>` : '<p class="small muted">Belum ada interaksi.</p>'; };
    muat().catch(() => { });
    $('#cr-add', m.el).onclick = async e => { const t = $('#cr-r', m.el).value.trim(); if (!t) return; await act(e.currentTarget, () => apiTulis('apiCrmCatat', [{ id_kontak: k.id, kanal: $('#f-kanal', m.el).value, ringkasan: t }], [['apiCrmInteraksi', [k.id]]])); $('#cr-r', m.el).value = ''; muat(); };
  }
}
function notifBlast() {
  isiAsync('#nt-isi', async () => {
    const list = await Q('apiBlastList');
    const roleOpts = Object.keys(ROLE).filter(r => r !== 'SUPER_ADMIN');
    return `<div class="grid2" style="align-items:start"><form id="bl-f" novalidate><h3 class="h3">Blast baru</h3>
      ${F.text('judul', 'Judul blast', '', { req: true, ph: 'mis. Pengingat pemantauan November' })}
      ${F.area('pesan', 'Isi pesan', 'Yth. {nama},\n', { req: true, rows: 5, hint: 'Variabel: {nama}, {institusi}, {link}. Maks. 2.000 karakter.' })}
      <div class="field"><span class="lbl">Sasaran peran</span><div class="row" style="gap:10px;flex-wrap:wrap">${roleOpts.map(r => `<label class="chk"><input type="checkbox" class="bl-role" value="${r}"> ${esc(ROLE[r])}</label>`).join('')}</div><div class="hint">Kosongkan untuk semua peran.</div></div>
      <div class="field"><span class="lbl">Unit pemilik risiko</span><div class="row" style="gap:10px;flex-wrap:wrap">${S.org.upr.filter(aktif).map(u => `<label class="chk"><input type="checkbox" class="bl-upr" value="${u.id}"> ${esc(u.kode)}</label>`).join('')}</div></div>
      ${F.text('tag', 'Tag kontak (opsional)', '', { ph: 'mis. pimpinan' })}
      <div class="alert a-warn">${ic('alert')}<div>Pesan dikirim bertahap per batch dengan jeda acak agar nomor pengirim aman. Kontak opt-out dan nomor yang bukan WhatsApp dilewati.</div></div>
      <button type="button" class="btn pri" id="bl-ok">${ic('send')} Jadwalkan blast</button></form>
      <div><h3 class="h3">Riwayat blast</h3>${list.length ? list.map(b => `<div class="card" style="box-shadow:none;border:1px solid var(--line);padding:12px;margin-bottom:8px"><div class="row"><b style="margin-right:auto">${esc(b.judul)}</b>${pill(b.status === 'SELESAI' ? 'SELESAI' : b.status === 'BERJALAN' ? 'DALAM_PROSES' : 'TIDAK', b.status)}</div>
        <div class="small muted">${fmtDate(b.dibuat_pada, true)} · ${esc(userName(b.dibuat_oleh))}</div>
        <div class="pbar" style="margin-top:8px" aria-label="Progres"><i style="width:${Math.round((Number(b.terkirim) + Number(b.gagal)) / Math.max(1, Number(b.total)) * 100)}%"></i></div>
        <div class="small" style="margin-top:4px">${fmtNum(b.terkirim)} terkirim · ${fmtNum(b.gagal)} gagal · dari ${fmtNum(b.total)}</div>
        ${b.status === 'BERJALAN' ? `<button class="btn sm danger" data-stop="${b.id}" style="margin-top:6px">${ic('stop', 'sm')} Hentikan</button>` : ''}</div>`).join('') : emptyState('Belum ada blast.', 'send')}</div></div>`;
  }).then(() => {
    const ok = $('#bl-ok'); if (!ok) return;
    ok.onclick = async e => {
      const f = $('#bl-f'); if (!F.check(f)) return; const v = F.read(f);
      const sasaran = { role: $$('.bl-role').filter(x => x.checked).map(x => x.value), upr: $$('.bl-upr').filter(x => x.checked).map(x => x.value), tag: v.tag };
      if (!await confirmBox({ title: 'Jadwalkan blast?', message: 'Pesan akan dikirim ke semua kontak yang memenuhi sasaran.', ok: 'Jadwalkan' })) return;
      const r = await act(e.currentTarget, () => apiTulis('apiBlastBuat', [{ judul: v.judul, pesan: v.pesan, sasaran }], [['apiBlastList', []]])).catch(() => null);
      if (r) { toast('Blast dijadwalkan ke ' + r.total + ' kontak.', 'success'); notifBlast(); }
    };
    $$('[data-stop]').forEach(b => b.onclick = async e => { await act(e.currentTarget, () => apiTulis('apiBlastHenti', [b.dataset.stop], [['apiBlastList', []]]), 'Blast dihentikan.'); notifBlast(); });
  });
}
function notifAntre() {
  isiAsync('#nt-isi', async () => {
    const rows = await Q('apiNotifAntrean');
    return `<div class="row" style="margin-bottom:10px"><span class="small muted" style="margin-right:auto">300 pesan terakhir. Pemicu tiap menit mengirim antrean otomatis.</span><button class="btn sm pri" id="aq-run">${ic('send', 'sm')} Kirim sekarang</button></div>` +
      table('aq', { rows: () => rows, sort: 'dibuat_pada', dir: -1, cols: [{ k: 'dibuat_pada', l: 'Waktu', v: r => fmtDate(r.dibuat_pada, true) }, { k: 'nama', l: 'Penerima', v: r => `<b>${esc(r.nama)}</b><div class="small muted">${esc(r.tujuan)}</div>` },
        { k: 'event', l: 'Kejadian' }, { k: 'pesan', l: 'Pesan', v: r => `<span class="small">${esc(r.pesan)}</span>` },
        { k: 'status', l: 'Status', v: r => pill(r.status === 'TERKIRIM' ? 'SELESAI' : r.status === 'GAGAL' ? 'DITOLAK' : r.status === 'BATAL' ? 'TIDAK' : 'DALAM_PROSES', r.status) + (r.respon && r.status !== 'TERKIRIM' ? `<div class="small muted">${esc(r.respon)}</div>` : '') }] });
  }).then(() => { if (!$('#aq')) return; tableMount('aq'); $('#aq-run').onclick = async e => { await act(e.currentTarget, () => apiTulis('apiNotifProses', [], [['apiNotifAntrean', []]])).then(r => r && toast(r.terkirim + ' terkirim, ' + r.gagal + ' gagal.', 'success'), () => { }); notifAntre(); }; });
}

/* ===== 12_dokumen.js ===== */
/* =====================================================================
 * DOKUMEN & TEMPLATE — skill gas-doc-engine (varian Template + QR, tanpa TTE).
 * Tab: Terbitkan · Dokumen terbit · Template (pengelola).
 * ===================================================================== */
let _dokT = null;
VIEWS.dokumen = {
  title: 'Dokumen & Template',
  render() {
    const kelola = has('dokumen.template'), tab = S.ui.dTab || (has('dokumen.buat') ? 'buat' : 'template');
    const T = [['buat', 'Terbitkan dokumen', has('dokumen.buat')], ['daftar', 'Dokumen terbit', true], ['template', 'Template', kelola]].filter(t => t[2]);
    return pageHead('Dokumen & Template', 'Isi otomatis template Google Dokumen/Slide dari data aplikasi, lalu terbitkan PDF ber-QR verifikasi. Tanda tangan tetap manual.') +
      `<div class="card"><div class="tabs" role="tablist">${T.map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-dt="${t[0]}">${esc(t[1])}</button>`).join('')}</div><div id="dk-isi">${skel(4)}</div></div>`;
  },
  after() {
    $$('[data-dt]').forEach(b => b.onclick = () => { S.ui.dTab = b.dataset.dt; rerender(); });
    const tab = S.ui.dTab || (has('dokumen.buat') ? 'buat' : 'template');
    ({ buat: dokBuat, daftar: dokDaftar, template: dokTemplate })[tab]();
  }
};
function opsiRef(konteks) {
  if (konteks === 'PIAGAM') return piagamList().map(p => [p.id, p.tahun + ' · ' + p.nomor + ' · ' + uprName(p.id_upr)]);
  if (konteks === 'RISIKO') { const pg = ctxPiagam(); return (pg ? S.data.risiko.filter(r => r.id_piagam === pg.id && aktif(r)).sort(nomorCmp) : []).map(r => [r.id, r.nomor + ' — ' + String(r.pernyataan).slice(0, 80)]); }
  return [];
}
function dokBuat() {
  isiAsync('#dk-isi', async () => {
    _dokT = await Q('apiDokTemplateList');
    const aktifT = _dokT.template.filter(t => t.status_aktif !== 'TIDAK');
    if (!aktifT.length) return emptyState('Belum ada template aktif.' + (has('dokumen.template') ? ' Tambahkan di tab Template.' : ' Hubungi Administrator.'), 'qr');
    const pilih = S.ui.dTpl && aktifT.some(t => t.id === S.ui.dTpl) ? S.ui.dTpl : aktifT[0].id;
    return `<div class="grid2" style="align-items:start"><div>${F.sel('tpl', 'Template', aktifT.map(t => [t.id, t.nama + ' (' + _dokT.konteks[t.konteks].label + ')']), pilih, { blank: false })}<div id="dk-form"></div></div>
      <div id="dk-hasil">${_dokT.verifikasiUrl ? '' : `<div class="alert a-warn">${ic('alert')}<div>Alamat halaman verifikasi belum diatur. Super Admin: isi <b>Pengaturan → Alamat aplikasi (GitHub Pages)</b> agar QR membuka halaman verifikasi.</div></div>`}
        <div class="alert a-info">${ic('info')}<div>Data otomatis diambil dari versi <b>disetujui</b>. Kode verifikasi, tanggal, dan QR diisi server. Setelah terbit, unduh PDF untuk ditandatangani manual.</div></div></div></div>`;
  }).then(() => {
    const sel = $('#f-tpl'); if (!sel) return;
    const gambar = () => {
      const t = _dokT.template.find(x => x.id === sel.value); S.ui.dTpl = t.id;
      const b = t.bidang || { bidang: [], blok: [] }, manual = (b.bidang || []).filter(x => x.sumber === 'MANUAL');
      const ref = t.konteks === 'PIAGAM' || t.konteks === 'RISIKO' ? F.sel('ref', t.konteks === 'PIAGAM' ? 'Piagam' : 'Risiko (piagam aktif di bilah atas)', opsiRef(t.konteks), t.konteks === 'PIAGAM' ? (ctxPiagam() || {}).id : '', { req: true })
        : t.konteks === 'LED' ? F.text('tahun', 'Tahun LED', (ctxPiagam() || {}).tahun || todayWIT().slice(0, 4), { req: true, type: 'number' }) : '';
      $('#dk-form').innerHTML = `<form id="dkf" novalidate>${t.keterangan ? `<p class="small muted">${esc(t.keterangan)}</p>` : ''}${ref}
        ${F.text('judul', 'Judul dokumen (opsional)', '', { ph: 'Kosongkan untuk judul otomatis' })}
        ${manual.map(x => x.tipe === 'textarea' ? F.area('i_' + x.kunci, x.label, '', { req: x.wajib, rows: 3 }) : F.text('i_' + x.kunci, x.label, '', { req: x.wajib, type: x.tipe === 'date' ? 'date' : x.tipe === 'number' ? 'number' : 'text' })).join('')}
        <p class="small muted">Terisi otomatis: ${(b.bidang || []).filter(x => x.sumber !== 'MANUAL').map(x => `<code>${esc(x.kunci)}</code>`).join(' ') || '–'}${(b.blok || []).length ? ' · Tabel berulang: ' + b.blok.map(x => `<code>#${esc(x.nama)}</code>`).join(' ') : ''}</p>
        <button type="button" class="btn pri" id="dk-go">${ic('qr')} Terbitkan dokumen</button></form>`;
      $('#dk-go').onclick = async e => {
        const f = $('#dkf'); if (!F.check(f)) return; const v = F.read(f), isian = {};
        Object.keys(v).filter(k => k.startsWith('i_')).forEach(k => { isian[k.slice(2)] = v[k]; });
        const r = await act(e.currentTarget, () => apiTulis('apiDokTerbit', [{ id_template: t.id, id_ref: v.ref || '', tahun: v.tahun || '', judul: v.judul, isian }], [['apiDokList', []]])).catch(() => null);
        if (!r) return;
        $('#dk-hasil').innerHTML = dokKartu(r, true); ikatDok($('#dk-hasil'));
        toast('Dokumen diterbitkan.', 'success');
      };
    };
    sel.onchange = gambar; gambar();
  });
}
function urlVerif(kode) { const base = (S.settings && (S.settings.verifikasi_url || (S.settings.app_url ? S.settings.app_url.replace(/\/+$/, '') + '/verifikasi.html' : ''))) || new URL('verifikasi.html', location.href).href; return base + '?k=' + kode; }
function dokKartu(d, baru) {
  return `<div class="card" style="box-shadow:none;border:1px solid var(--line)${baru ? ';border-color:var(--accent)' : ''}" data-dok="${d.id}"><div class="row"><b style="margin-right:auto">${esc(d.judul)}</b>${pill(d.status === 'TERBIT' ? 'SELESAI' : 'DITOLAK', d.status === 'TERBIT' ? 'Terbit' : 'Ditarik')}</div>
    <div class="small muted">${d.nomor ? 'Nomor ' + esc(d.nomor) + ' · ' : ''}${fmtDate(d.terbit_pada, true)} · ${esc(d.kode_template)} · oleh ${esc(userName(d.dibuat_oleh))}</div>
    <div class="small" style="margin-top:6px">Kode verifikasi <code>${esc(d.kode_verifikasi)}</code></div>
    ${d.status === 'DITARIK' ? `<div class="small" style="color:var(--bad)">Ditarik: ${esc(d.alasan_tarik)}</div>` : ''}
    <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm pri" data-unduh="pdf">${ic('dl', 'sm')} PDF</button>${d.file_docx ? `<button class="btn sm" data-unduh="office">${ic('dl', 'sm')} Word/PPT</button>` : ''}
      <button class="btn sm" data-salin="${attr(urlVerif(d.kode_verifikasi))}">${ic('copy', 'sm')} Tautan verifikasi</button>
      ${d.status === 'TERBIT' && (isSA() || d.dibuat_oleh === S.me.id || has('dokumen.template')) ? `<button class="btn sm danger" data-tarik>${ic('undo', 'sm')} Tarik</button>` : ''}</div></div>`;
}
function ikatDok(root) {
  $$('[data-dok]', root).forEach(c => {
    const id = c.dataset.dok;
    $$('[data-unduh]', c).forEach(b => b.onclick = e => act(e.currentTarget, async () => { const r = await api('apiDokUnduh', id, b.dataset.unduh); downloadB64(r.b64, r.nama, r.mime); }));
    const s = $('[data-salin]', c); if (s) s.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(s.dataset.salin).then(() => toast('Tautan verifikasi disalin.', 'success'), () => toast(s.dataset.salin, 'info')); };
    const t = $('[data-tarik]', c); if (t) t.onclick = async e => {
      const alasan = await confirmBox({ title: 'Tarik dokumen', message: 'Halaman verifikasi QR akan menampilkan status DITARIK.', danger: true, ok: 'Tarik', input: { label: 'Alasan penarikan', required: true } });
      if (!alasan) return; await act(e.currentTarget, () => apiTulis('apiDokTarik', [id, alasan], [['apiDokList', []]]), 'Dokumen ditarik.'); if (S.ui.dTab === 'daftar') dokDaftar();
    };
  });
}
function dokDaftar() {
  isiAsync('#dk-isi', async () => {
    const rows = await Q('apiDokList');
    if (!rows.length) return emptyState('Belum ada dokumen yang diterbitkan.', 'qr');
    return `<div class="grid2">${rows.map(d => dokKartu(d)).join('')}</div>`;
  }).then(() => ikatDok($('#dk-isi')));
}
function dokTemplate() {
  isiAsync('#dk-isi', async () => {
    _dokT = await Q('apiDokTemplateList');
    const K = _dokT.konteks;
    return `<div class="row" style="margin-bottom:12px"><p class="small muted" style="margin:0 auto 0 0">Desain template di Google Dokumen/Slide milik akun aplikasi (atau dibagikan kepadanya) dengan penanda <code>{{…}}</code>, lalu daftarkan tautannya.</p><button class="btn pri" id="tp-new">${ic('plus')} Daftarkan template</button></div>
      ${_dokT.template.length ? `<div class="twrap"><table class="t"><thead><tr><th>Template</th><th>Konteks</th><th>Penanda</th><th>Keluaran</th><th>Status</th><th></th></tr></thead><tbody>${_dokT.template.map(t => `<tr>
        <td><b>${esc(t.nama)}</b><div class="small muted">${esc(t.kode)} · ${t.engine === 'slides' ? 'Google Slide' : 'Google Dokumen'} · v${esc(t.versi_template)}</div></td><td>${esc((K[t.konteks] || {}).label || t.konteks)}</td>
        <td class="small">${(t.bidang.bidang || []).length} isian · ${(t.bidang.blok || []).length} blok</td><td class="small">${t.keluaran === 'PDF' ? 'PDF' : 'PDF + Word/PPT'}${t.pakai_qr === 'YA' ? ' · QR' : ''}</td><td>${pill(t.status_aktif)}</td>
        <td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-ed="${t.id}">${ic('edit', 'sm')}</button><button class="btn sm" data-scan="${t.id}" title="Pindai ulang">${ic('refresh', 'sm')}</button><button class="btn sm" data-on="${t.id}">${t.status_aktif === 'TIDAK' ? 'Aktifkan' : 'Nonaktifkan'}</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyState('Belum ada template.', 'qr')}
      <details class="card" style="box-shadow:none;border:1px dashed var(--line);margin-top:14px"><summary class="b">Daftar penanda yang dikenali</summary>
        <p class="small"><b>Sistem (semua template):</b> ${Object.keys(_dokT.sistem).map(k => `<code>{{${k}}}</code>`).join(' ')}</p>
        ${Object.keys(K).map(k => `<p class="small"><b>${esc(K[k].label)}:</b> ${Object.keys(K[k].otomatis).map(x => `<code>{{${x}}}</code>`).join(' ') || '–'}${Object.keys(K[k].blok).map(b => `<br>Tabel berulang <code>{{#${b}}}</code> … <code>{{/${b}}}</code> di satu baris tabel, kolom: ${K[k].blok[b].map(x => `<code>{{${x}}}</code>`).join(' ')}`).join('')}</p>`).join('')}
        <p class="small"><b>Pengubah:</b> <code>{{NAMA|kapital}}</code> <code>|kecil</code> <code>|judul</code> <code>|rupiah</code> <code>|ribuan</code> <code>|terbilang</code> <code>|tanggal</code> <code>|bawaan:teks</code>. Penanda lain (mis. <code>{{NOMOR}}</code>, <code>{{PERIHAL}}</code>) menjadi isian manual.</p></details>`;
  }).then(() => {
    const n = $('#tp-new'); if (!n) return;
    n.onclick = () => tplForm(null);
    $$('[data-ed]').forEach(b => b.onclick = () => tplForm(_dokT.template.find(t => t.id === b.dataset.ed)));
    $$('[data-scan]').forEach(b => b.onclick = async e => { await act(e.currentTarget, () => apiTulis('apiDokTemplatePindai', [b.dataset.scan], [['apiDokTemplateList', []]]), 'Template dipindai ulang.').catch(() => { }); dokTemplate(); });
    $$('[data-on]').forEach(b => b.onclick = async e => { const t = _dokT.template.find(x => x.id === b.dataset.on); await act(e.currentTarget, () => apiTulis('apiDokTemplateAktif', [t.id, t.status_aktif === 'TIDAK'], [['apiDokTemplateList', []]])).catch(() => { }); dokTemplate(); });
  });
}
function tplForm(t) {
  const K = _dokT.konteks;
  const m = Modal.open({ title: t ? 'Ubah template' : 'Daftarkan template', size: 'wide', body: `<form id="tpf" novalidate>
    ${F.text('link', 'Tautan Google Dokumen / Slide', t ? 'https://docs.google.com/' + (t.engine === 'slides' ? 'presentation' : 'document') + '/d/' + t.file_id + '/edit' : '', { req: true, ph: 'https://docs.google.com/document/d/…/edit' })}
    <div class="grid2">${F.text('nama', 'Nama template', t ? t.nama : '', { req: true, ph: 'mis. Nota Dinas Laporan Pemantauan' })}${F.text('kode', 'Kode (opsional)', t ? t.kode : '', { ph: 'ND-PEMANTAUAN' })}
    ${F.sel('konteks', 'Sumber data otomatis', Object.keys(K).map(k => [k, K[k].label]), t ? t.konteks : 'UMUM', { blank: false })}${F.sel('keluaran', 'Keluaran', [['PDF+OFFICE', 'PDF + Word/PowerPoint'], ['PDF', 'PDF saja']], t ? t.keluaran : 'PDF+OFFICE', { blank: false })}</div>
    ${F.sel('pakai_qr', 'QR verifikasi', [['YA', 'Ya — sisipkan di penanda {{QR}}'], ['TIDAK', 'Tidak']], t ? t.pakai_qr : 'YA', { blank: false })}
    ${F.area('keterangan', 'Keterangan untuk pembuat dokumen', t ? t.keterangan : '', { rows: 2 })}
    <div class="alert a-info">${ic('info')}<div>Master template tidak pernah diubah; setiap terbit memakai salinan. Gaya huruf hasil mengikuti gaya penanda di template.</div></div></form>`,
    foot: `<button class="btn" data-close>Batal</button><button class="btn pri" id="tpf-ok">${ic('search')} Pindai & simpan</button>` });
  $('#tpf-ok', m.el).onclick = async e => {
    const f = $('#tpf', m.el); if (!F.check(f)) return;
    const r = await act(e.currentTarget, () => apiTulis('apiDokTemplateSimpan', [Object.assign({ id: t ? t.id : '' }, F.read(f))], [['apiDokTemplateList', []]])).catch(() => null);
    if (!r) return;
    m.close();
    const b = r.bidang;
    Modal.open({ title: 'Hasil pindai: ' + r.nama, body: `<p class="small">${(b.bidang || []).length} penanda dan ${(b.blok || []).length} blok terdeteksi.</p>
      <div class="twrap"><table class="t"><thead><tr><th>Penanda</th><th>Label</th><th>Sumber</th><th>Jenis isian</th></tr></thead><tbody>${(b.bidang || []).map(x => `<tr><td><code>{{${esc(x.kunci)}${x.pengubah ? '|' + esc(x.pengubah) : ''}}}</code></td><td>${esc(x.label)}</td><td>${pill(x.sumber === 'MANUAL' ? 'TERTUNDA' : 'SELESAI', x.sumber === 'MANUAL' ? 'Isian manual' : x.sumber === 'SISTEM' ? 'Sistem' : 'Otomatis')}</td><td class="small">${esc(x.tipe)}${x.wajib ? ' · wajib' : ''}</td></tr>`).join('')}
      ${(b.blok || []).map(x => `<tr><td><code>{{#${esc(x.nama)}}}</code></td><td>Tabel berulang</td><td>${pill(x.dikenal ? 'SELESAI' : 'DITOLAK', x.dikenal ? 'Dikenali' : 'Tidak dikenal')}</td><td class="small">${esc((x.dipakai && x.dipakai.length ? x.dipakai : x.kolom).join(', '))}${x.tidakDikenal && x.tidakDikenal.length ? `<div style="color:var(--bad)">Tidak dikenal: ${esc(x.tidakDikenal.join(', '))}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>`,
      foot: '<button class="btn pri" data-close>Selesai</button>' });
    dokTemplate();
  };
}

/* ===== 13_ai.js ===== */
/* =====================================================================
 * AI: penjelasan otomatis (dashboard & risiko), menu Penyedia AI (komponen
 * AiSetup dari skill setup-ai-api), Pengetahuan CS, dan widget Customer Service AI.
 * ===================================================================== */
const aiBoleh = () => !!(S.fitur && S.fitur.jelaskan && has('ai.jelaskan'));

/** Markdown ringan → HTML aman (teks di-escape dulu). */
function mdLite(t) {
  const baris = esc(String(t || '').trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>').split(/\n/);
  let html = '', daftar = null;
  const tutup = () => { if (daftar) { html += `</${daftar}>`; daftar = null; } };
  baris.forEach(b => {
    const s = b.trim(), no = /^(\d+)[.)]\s+(.*)$/.exec(s), bul = /^[-•*]\s+(.*)$/.exec(s), jdl = /^#{1,4}\s+(.*)$/.exec(s);
    if (no) { if (daftar !== 'ol') { tutup(); html += '<ol>'; daftar = 'ol'; } html += `<li>${no[2]}</li>`; }
    else if (bul) { if (daftar !== 'ul') { tutup(); html += '<ul>'; daftar = 'ul'; } html += `<li>${bul[1]}</li>`; }
    else if (!s) tutup();
    else { tutup(); html += jdl ? `<p><b>${jdl[1]}</b></p>` : `<p>${s}</p>`; }
  });
  tutup(); return html;
}
function aiJelaskan(jenis, id, judul) {
  if (!id) return toast('Pilih piagam/risiko terlebih dahulu.', 'warn');
  const m = Modal.open({ title: judul || 'Penjelasan AI', size: 'wide', drawer: true, body: `<div id="aij">${skel(5)}<p class="small muted">AI sedang menyusun penjelasan dari data yang sudah disetujui…</p></div>`,
    foot: `<span class="small muted" style="margin-right:auto">Hasil AI adalah bantuan analisis — periksa kembali dengan data aslinya.</span><button class="btn" id="aij-salin" disabled>${ic('copy', 'sm')} Salin</button><button class="btn" id="aij-ulang" disabled>${ic('refresh', 'sm')} Buat ulang</button><button class="btn pri" data-close>Tutup</button>` });
  let teks = '';
  const muat = async segar => {
    const el = $('#aij', m.el); if (!el) return;
    if (segar) el.innerHTML = skel(5);
    $('#aij-ulang', m.el).disabled = true;
    try {
      const r = await apiLangsung('apiAiJelaskan', [{ jenis, id, segar: !!segar }]);
      teks = r.teks;
      if (!$('#aij', m.el)) return;
      $('#aij', m.el).innerHTML = `<div class="ai-out">${mdLite(r.teks)}</div><p class="small muted" style="margin-top:14px">${ic('sparkle', 'sm')} ${esc(r.penyedia)} · ${esc(r.model)} · ${fmtDate(r.dibuat, true)}${r.cached ? ' · dari cache (data belum berubah)' : ''}</p>`;
      $('#aij-salin', m.el).disabled = false;
    } catch (e) {
      const el2 = $('#aij', m.el); if (!el2) return;
      el2.innerHTML = `<div class="alert a-bad">${ic('alert')}<div>${esc(e.message)}${(e.percobaan || []).length ? `<ul class="small" style="margin:6px 0 0;padding-left:18px">${e.percobaan.map(p => `<li>${esc(p.penyedia)} · ${esc(p.model)}: ${esc(p.ok ? 'berhasil' : p.pesan)}</li>`).join('')}</ul>` : ''}</div></div>`;
    } finally { const u = $('#aij-ulang', m.el); if (u) u.disabled = false; }
  };
  $('#aij-ulang', m.el).onclick = () => muat(true);
  $('#aij-salin', m.el).onclick = () => navigator.clipboard && navigator.clipboard.writeText(teks).then(() => toast('Penjelasan disalin.', 'success'), () => { });
  muat(false);
}

/* ---------- Menu Penyedia AI (Super Admin) ---------- */
const aiApi = async (aksi, data) => {
  try {
    if (BATCHABLE.has(aksi)) return { success: true, data: await api(aksi, data || {}), message: '' };   // ai.list + ai.katalog → 1 batch
    return await apiLangsung(aksi, [data || {}], { lengkap: true });
  }
  catch (e) { return { success: false, data: null, message: e.message }; }
};
const segarkanFitur = debounce(() => { apiLangsung('apiSync', [S.lastSync, S.dv], { bg: true }).then(r => { applySync(r, false); csPasang(); renderNavBadges(); }).catch(() => { }); }, 600);
VIEWS.ai = {
  title: 'Penyedia AI',
  render() {
    const st = S.settings || {};
    return pageHead('Penyedia AI', 'Kunci API, model, dan urutan failover penyedia AI untuk Penjelasan Otomatis dan Customer Service.') +
      `<section class="card" style="margin-bottom:16px"><div class="card-h"><h2>${ic('sparkle')} Fitur yang memakai AI</h2></div>
        <form id="aif" class="grid2" novalidate>
          <label class="chk" style="display:flex"><input type="checkbox" name="ai_penjelasan_aktif" ${st.ai_penjelasan_aktif !== 'TIDAK' ? 'checked' : ''}> Tombol “Jelaskan dengan AI” di Dashboard & detail risiko</label>
          <label class="chk" style="display:flex"><input type="checkbox" name="ai_pemantauan_aktif" ${st.ai_pemantauan_aktif !== 'TIDAK' ? 'checked' : ''}> Masukan AI saat mengisi & meninjau pemantauan (saran besaran, anomali, tren IRU)</label>
          <label class="chk" style="display:flex"><input type="checkbox" name="cs_aktif" ${st.cs_aktif !== 'TIDAK' ? 'checked' : ''}> Customer Service AI untuk pengguna yang login</label>
        </form>
        <div class="row" style="margin-top:10px"><span class="small muted" style="margin-right:auto">Status: ${S.fitur && S.fitur.ai ? pill('SELESAI', 'AI siap') : pill('TERTUNDA', 'Belum ada penyedia aktif ber-kunci')} · Tanpa AI, Customer Service menjawab dari artikel panduan.</span><button class="btn sm pri" id="aif-ok">Simpan</button></div></section>
      <div id="ai-panel"></div>`;
  },
  after() {
    $('#aif-ok').onclick = async e => {
      const v = F.read($('#aif'));
      const r = await act(e.currentTarget, () => api('apiSaveSettings', { ai_penjelasan_aktif: v.ai_penjelasan_aktif, ai_pemantauan_aktif: v.ai_pemantauan_aktif || 'TIDAK', cs_aktif: v.cs_aktif }), 'Pengaturan AI tersimpan.').catch(() => null);
      if (r) { S.settings = r; segarkanFitur(); }
    };
    if (!window.AiSetup) { $('#ai-panel').innerHTML = `<div class="alert a-bad">${ic('alert')}<div>Komponen js/ai-setup.js belum termuat.</div></div>`; return; }
    AiSetup.pasang($('#ai-panel'), {
      api: aiApi,
      toast: (pesan, jenis) => toast(pesan, jenis === 'ok' ? 'success' : jenis === 'bad' ? 'error' : jenis === 'warn' ? 'warn' : 'info'),
      konfirmasi: (html, op) => confirmBox({ title: (op && op.judul) || 'Konfirmasi', message: html, danger: !!(op && op.bahaya), ok: (op && op.ok) || 'Ya' }).then(Boolean),
      panel: ({ judul, isi, kaki }) => { const m = Modal.open({ title: judul, body: isi, foot: kaki, drawer: true }); return { el: m.el, tutup: m.close }; },
      ikon: n => ({ naik: ic('up', 'sm'), turun: ic('down', 'sm'), uji: ic('send', 'sm'), ubah: ic('edit', 'sm'), hapus: ic('trash', 'sm'), tambah: ic('plus', 'sm'), muat: ic('refresh', 'sm'), tautan: ic('link', 'sm'), info: ic('info') })[n],
      saatBerubah: segarkanFitur
    });
  }
};

/* ---------- Pengetahuan Customer Service (Super Admin) ---------- */
let _csK = null;
VIEWS.csadmin = {
  title: 'Pengetahuan CS',
  render() {
    const tab = S.ui.csTab || 'manual';
    return pageHead('Pengetahuan Customer Service', 'Bahan jawaban CS AI: panduan sistem bawaan + pengetahuan yang Anda tambahkan sendiri.') +
      `<div class="card"><div class="tabs" role="tablist">${[['manual', 'Pengetahuan saya'], ['sistem', 'Panduan sistem'], ['log', 'Riwayat percakapan'], ['atur', 'Pengaturan & uji']].map(t => `<button role="tab" aria-selected="${tab === t[0]}" data-ct="${t[0]}">${t[1]}</button>`).join('')}</div><div id="cs-isi">${skel(4)}</div></div>`;
  },
  after() {
    $$('[data-ct]').forEach(b => b.onclick = () => { S.ui.csTab = b.dataset.ct; rerender(); });
    ({ manual: csManual, sistem: csSistem, log: csLog, atur: csAtur })[S.ui.csTab || 'manual']();
  }
};
function csManual() {
  isiAsync('#cs-isi', async () => {
    _csK = await Q('apiCsPengetahuan');
    return `<p class="small muted" style="margin-top:0">Tambahkan aturan, kebijakan kantor, kontak, atau tanya-jawab yang sering muncul. Pengetahuan Anda diutamakan di atas panduan sistem.</p>` +
      table('csk', { rows: () => _csK.manual, onRow: id => csForm(_csK.manual.find(x => x.id === id)), sort: 'judul',
        tools: `<button class="btn sm pri" id="csk-new">${ic('plus', 'sm')} Tambah pengetahuan</button>`,
        filters: [{ k: 'kategori', l: 'Kategori', opts: Array.from(new Set(_csK.manual.map(x => x.kategori))).filter(Boolean).map(x => [x, x]) }, { k: 'status_aktif', l: 'Status', opts: [['YA', 'Aktif'], ['TIDAK', 'Nonaktif']] }],
        empty: 'Belum ada pengetahuan tambahan. CS tetap menjawab dari panduan sistem.',
        cols: [{ k: 'judul', l: 'Judul', v: r => `<b>${esc(r.judul)}</b><div class="small muted clamp">${esc(r.isi)}</div>` }, { k: 'kategori', l: 'Kategori' }, { k: 'kata_kunci', l: 'Kata kunci' },
          { k: 'status_aktif', l: 'Status', v: r => pill(r.status_aktif) }, { k: 'diubah_pada', l: 'Diubah', v: r => r.diubah_pada ? ago(r.diubah_pada) : '–' }] });
  }).then(() => { if (!$('#csk')) return; tableMount('csk'); $('#csk-new').onclick = () => csForm(null); });
}
function csForm(k) {
  const m = Modal.open({ title: k ? 'Ubah pengetahuan' : 'Tambah pengetahuan', size: 'wide', body: `<form id="ckf" novalidate>
    ${F.text('judul', 'Judul / pertanyaan', k ? k.judul : '', { req: true, max: 200, ph: 'mis. Jam layanan Bagian Umum' })}
    ${F.area('isi', 'Isi jawaban', k ? k.isi : '', { req: true, rows: 7, max: 6000, hint: 'Tulis jelas dan lengkap. Untuk langkah, gunakan baris bernomor.' })}
    <div class="grid2">${F.text('kategori', 'Kategori', k ? k.kategori : 'Umum', { max: 60 })}${F.text('kata_kunci', 'Kata kunci tambahan', k ? k.kata_kunci : '', { max: 300, ph: 'pisahkan dengan spasi/koma' })}</div></form>`,
    foot: `${k ? `<button class="btn ${k.status_aktif === 'TIDAK' ? '' : 'danger'}" id="ckf-on" style="margin-right:auto">${k.status_aktif === 'TIDAK' ? 'Aktifkan' : 'Nonaktifkan'}</button>` : ''}<button class="btn" data-close>Batal</button><button class="btn pri" id="ckf-ok">Simpan</button>` });
  $('#ckf-ok', m.el).onclick = async e => {
    const f = $('#ckf', m.el); if (!F.check(f)) return;
    const r = await act(e.currentTarget, () => apiTulis('apiCsPengetahuanSimpan', [Object.assign({ id: k ? k.id : '' }, F.read(f))], [['apiCsPengetahuan', []]]), 'Pengetahuan tersimpan.').catch(() => null);
    if (r) { m.close(); csManual(); }
  };
  const on = $('#ckf-on', m.el); if (on) on.onclick = async e => { await act(e.currentTarget, () => apiTulis('apiCsPengetahuanAktif', [k.id, k.status_aktif === 'TIDAK'], [['apiCsPengetahuan', []]])).catch(() => { }); m.close(); csManual(); };
}
function csSistem() {
  isiAsync('#cs-isi', async () => {
    _csK = await Q('apiCsPengetahuan');
    return `<p class="small muted" style="margin-top:0">${_csK.sistem.length} artikel bawaan yang menjelaskan seluruh menu dan alur KOMPAS MR. Ikut diperbarui setiap versi aplikasi; untuk menambah atau mengoreksi, gunakan tab “Pengetahuan saya”.</p>` +
      table('css', { rows: () => _csK.sistem, cards: true, pageSize: 15, filters: [{ k: 'kategori', l: 'Kategori', opts: Array.from(new Set(_csK.sistem.map(x => x.kategori))).map(x => [x, x]) }],
        cols: [{ k: 'judul', l: 'Judul', v: r => `<b>${esc(r.judul)}</b>` }, { k: 'kategori', l: 'Kategori' }, { k: 'isi', l: 'Isi', cls: 'full', v: r => `<span class="small">${esc(r.isi)}</span>` }] });
  }).then(() => $('#css') && tableMount('css'));
}
function csLog() {
  isiAsync('#cs-isi', async () => {
    const rows = await Q('apiCsLog'), baik = rows.filter(r => r.nilai === 'BAIK').length, buruk = rows.filter(r => r.nilai === 'BURUK').length;
    return `<div class="row small" style="gap:14px;margin-bottom:10px"><span>${fmtNum(rows.length)} percakapan terakhir</span><span>👍 ${baik}</span><span>👎 ${buruk}</span><span class="muted">Pertanyaan bernilai 👎 adalah bahan terbaik untuk pengetahuan baru.</span></div>` +
      table('csl', { rows: () => rows, sort: 'waktu', dir: -1, filters: [{ k: 'nilai', l: 'Penilaian', opts: [['BAIK', '👍 Membantu'], ['BURUK', '👎 Tidak membantu'], ['', 'Belum dinilai']] }],
        cols: [{ k: 'waktu', l: 'Waktu', v: r => fmtDate(r.waktu, true) }, { k: 'nama', l: 'Pengguna' }, { k: 'pertanyaan', l: 'Pertanyaan', v: r => `<b>${esc(r.pertanyaan)}</b>` },
          { k: 'jawaban', l: 'Jawaban', cls: 'full', v: r => `<span class="small clamp">${esc(r.jawaban)}</span>` }, { k: 'penyedia', l: 'Sumber', v: r => esc(r.penyedia === 'ARTIKEL' ? 'Artikel (tanpa AI)' : (r.penyedia || '–') + (r.model ? ' · ' + r.model : '')) },
          { k: 'nilai', l: 'Nilai', v: r => r.nilai === 'BAIK' ? '👍' : r.nilai === 'BURUK' ? '👎' : '–' }] });
  }).then(() => $('#csl') && tableMount('csl'));
}
/** Kompres gambar unggahan di peramban → data URI kecil (disimpan di Pengaturan, maks. ±35 KB). */
function kompresGambar(file, sisi) {
  return new Promise((res, rej) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return rej(new Error('Pilih gambar PNG, JPG, atau WebP.'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let s = sisi, q = 0.85, out = '';
      for (let i = 0; i < 8; i++) {
        const k = Math.min(1, s / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        out = cv.toDataURL('image/webp', q); if (!/^data:image\/webp/.test(out)) out = cv.toDataURL('image/jpeg', q);
        if (out.length <= 46000) return res(out);
        q = Math.max(0.5, q - 0.1); if (q === 0.5) s = Math.round(s * 0.8);
      }
      rej(new Error('Gambar terlalu rumit untuk dikompres. Pakai gambar yang lebih sederhana.'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Gambar tidak dapat dibaca.')); };
    img.src = url;
  });
}
function kiraForm() {
  const bar = { logo: undefined, avatar: undefined };
  const kartu = `<section class="card kira-card" style="box-shadow:none;border:1px solid var(--line);margin-bottom:16px"><div class="card-h"><h2>${ic('sparkle')} Identitas asisten virtual</h2></div>
    <div class="kira-grid"><div class="kira-pv"><img id="kf-logo" data-kira-logo src="${attr(kiraLogo())}" alt="Logo ${attr(KIRA.nama)}"><div class="row" style="gap:6px;justify-content:center"><label class="btn sm">${ic('ul', 'sm')} Ganti logo<input type="file" id="kf-logo-f" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn sm ghost" id="kf-logo-b" type="button">Bawaan</button><button class="btn sm ghost" id="kf-logo-d" type="button">${ic('dl', 'sm')} Unduh</button></div><p class="small muted">Tampil di halaman masuk dan sebagai maskot sosialisasi.</p></div>
      <div class="kira-pv"><img id="kf-av" class="bulat" data-kira-avatar src="${attr(kiraAvatar())}" alt="Avatar ${attr(KIRA.nama)}"><div class="row" style="gap:6px;justify-content:center"><label class="btn sm">${ic('ul', 'sm')} Ganti avatar<input type="file" id="kf-av-f" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn sm ghost" id="kf-av-b" type="button">Bawaan</button></div><p class="small muted">Ikon chatbot kanan bawah dan avatar percakapan (gambar persegi, wajah di tengah).</p></div>
      <form id="kf" novalidate>${F.text('nama', 'Nama asisten', KIRA.nama, { req: true, max: 40 })}${F.text('kepanjangan', 'Kepanjangan', KIRA.kepanjangan, { max: 120 })}
        <p class="small muted">Nama dipakai di tombol chatbot, kepala percakapan, dan cara AI memperkenalkan diri.</p><button type="button" class="btn pri" id="kf-ok">${ic('check')} Simpan identitas</button></form></div></section>`;
  setTimeout(() => {
    const pasang = (inp, img, kunci, sisi) => { $(inp).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { bar[kunci] = await kompresGambar(f, sisi); $(img).src = bar[kunci]; toast('Pratinjau siap. Tekan Simpan identitas.', 'info'); } catch (x) { toast(x.message, 'error'); } e.target.value = ''; }; };
    pasang('#kf-logo-f', '#kf-logo', 'logo', 480); pasang('#kf-av-f', '#kf-av', 'avatar', 192);
    $('#kf-logo-b').onclick = () => { bar.logo = '__BAWAAN__'; $('#kf-logo').src = './img/kira.webp'; };
    $('#kf-av-b').onclick = () => { bar.avatar = '__BAWAAN__'; $('#kf-av').src = './img/kira-avatar.webp'; };
    $('#kf-logo-d').onclick = async () => { try { const b = await (await fetch($('#kf-logo').src)).blob(); downloadBlob(b, KIRA.nama + (b.type === 'image/png' ? '.png' : b.type === 'image/jpeg' ? '.jpg' : '.webp')); } catch (e) { toast('Gagal mengunduh gambar.', 'error'); } };
    $('#kf-ok').onclick = async e => {
      const f = $('#kf'); if (!F.check(f)) return; const v = F.read(f);
      const r = await act(e.currentTarget, () => apiLangsung('apiKiraSimpan', [{ nama: v.nama, kepanjangan: v.kepanjangan, logo: bar.logo, avatar: bar.avatar }]), 'Identitas asisten tersimpan.').catch(() => null);
      if (!r) return;
      Object.assign(KIRA, r, { t: Date.now() }); store.set('kira', KIRA); bar.logo = bar.avatar = undefined;
      S.settings = Object.assign({}, S.settings, { cs_nama: r.nama, cs_kepanjangan: r.kepanjangan, cs_logo_versi: r.versi }); kiraTerapkan(); CS.info = null;
    };
  });
  return kartu;
}
function csAtur() {
  const st = S.settings || {};
  $('#cs-isi').innerHTML = kiraForm() + `<div class="grid2" style="align-items:start"><form id="csf" novalidate>
      <label class="chk" style="display:flex;margin-bottom:10px"><input type="checkbox" name="cs_aktif" ${st.cs_aktif !== 'TIDAK' ? 'checked' : ''}> Tampilkan Customer Service untuk pengguna yang login</label>
      ${F.text('cs_sapaan', 'Kalimat sapaan', st.cs_sapaan || '', { max: 200, ph: 'Halo! Saya asisten KOMPAS MR. Ada yang bisa dibantu?' })}
      ${F.text('cs_kontak', 'Kontak admin bila CS tidak tahu jawabannya', st.cs_kontak || '', { max: 120, ph: 'mis. Subbag TU & Keuangan, ext. 123' })}
      ${F.text('cs_batas_jam', 'Batas pertanyaan per pengguna per jam (5–200)', st.cs_batas_jam || '30', { type: 'number', attrs: 'min="5" max="200"' })}
      <button type="button" class="btn pri" id="csf-ok">Simpan</button></form>
    <div><h3 class="h3">Uji pertanyaan</h3><p class="small muted">Coba sebagai Super Admin. Jawaban uji juga tercatat di riwayat.</p>
      <div class="row" style="flex-wrap:nowrap;gap:8px"><input class="in" id="csu-q" placeholder="mis. Bagaimana cara menyetujui pemantauan?" style="flex:1"><button class="btn" id="csu-ok">${ic('send', 'sm')} Tanya</button></div><div id="csu-a" style="margin-top:12px"></div></div></div>`;
  $('#csf-ok').onclick = async e => {
    const v = F.read($('#csf'));
    const r = await act(e.currentTarget, () => api('apiSaveSettings', { cs_aktif: v.cs_aktif, cs_sapaan: v.cs_sapaan, cs_kontak: v.cs_kontak, cs_batas_jam: v.cs_batas_jam }), 'Pengaturan CS tersimpan.').catch(() => null);
    if (r) { S.settings = r; segarkanFitur(); }
  };
  $('#csu-ok').onclick = async e => {
    const q = $('#csu-q').value.trim(); if (!q) return;
    const r = await act(e.currentTarget, () => apiLangsung('apiCsTanya', [{ pertanyaan: q, halaman: 'Pengetahuan CS' }])).catch(() => null);
    if (r) $('#csu-a').innerHTML = `<div class="card" style="box-shadow:none;border:1px solid var(--line)"><div class="ai-out">${mdLite(r.jawaban)}</div><p class="small muted">${r.ai ? esc(r.penyedia + ' · ' + r.model) : 'Mode artikel (tanpa AI)'} · rujukan: ${r.sumber.map(x => esc(x.judul)).join(', ') || '–'}</p></div>`;
  };
}

/* ---------- Widget Customer Service AI (semua pengguna yang login) ---------- */
const CS = { buka: false, riwayat: [], sesi: '', info: null, sibuk: false };
function csPasang() {
  const ada = $('#cs-fab'), boleh = S.ready && S.fitur && S.fitur.cs && has('cs.pakai');
  if (!boleh) { csTutup(); return; }
  if (ada) return;
  const b = document.createElement('button');
  b.id = 'cs-fab'; b.className = 'cs-fab'; b.type = 'button'; b.setAttribute('aria-label', 'Tanya ' + KIRA.nama + ', asisten virtual'); b.innerHTML = `<img data-kira-avatar src="${attr(kiraAvatar())}" alt="" width="40" height="40"><span>Tanya <b data-kira-nama>${esc(KIRA.nama)}</b></span>`;
  b.onclick = () => CS.buka ? csSembunyi() : csBuka();
  document.body.appendChild(b); document.body.classList.add('cs-on');
}
function csTutup() { document.body.classList.remove('cs-on'); CS.buka = false; CS.riwayat = []; CS.info = null; const a = $('#cs-fab'), p = $('#cs-panel'); a && a.remove(); p && p.remove(); }
function csSembunyi() { CS.buka = false; const p = $('#cs-panel'); if (p) p.hidden = true; const f = $('#cs-fab'); f && f.setAttribute('aria-expanded', 'false'); f && f.focus(); }
async function csBuka() {
  CS.buka = true;
  let p = $('#cs-panel');
  if (!p) {
    p = document.createElement('section');
    p.id = 'cs-panel'; p.className = 'cs-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', KIRA.nama + ' — asisten virtual KOMPAS MR');
    p.innerHTML = `<header class="cs-h"><img class="cs-av" data-kira-avatar src="${attr(kiraAvatar())}" alt="" width="40" height="40"><div style="flex:1;min-width:0;line-height:1.3"><b data-kira-nama style="font-size:16px;letter-spacing:.03em">${esc(KIRA.nama)}</b><div class="small" data-kira-kep style="opacity:.9">${esc(KIRA.kepanjangan)}</div><div class="small" id="cs-mode" style="opacity:.75;font-size:11.5px">Asisten virtual KOMPAS MR</div></div>
        <button class="btn icon ghost" id="cs-baru" title="Percakapan baru" aria-label="Percakapan baru">${ic('refresh', 'sm')}</button><button class="btn icon ghost" id="cs-x" aria-label="Tutup">${ic('x')}</button></header>
      <div class="cs-body" id="cs-body" aria-live="polite"></div>
      <form class="cs-f" id="cs-f"><label class="sr-only" for="cs-q">Pertanyaan</label><textarea id="cs-q" class="in" rows="1" maxlength="800" placeholder="Tulis pertanyaan Anda…"></textarea><button class="btn pri icon" id="cs-kirim" aria-label="Kirim">${ic('send')}</button></form>
      <p class="cs-note">Jawaban <span data-kira-nama>${esc(KIRA.nama)}</span> dibuat AI dari panduan aplikasi; bisa keliru. Jangan menulis kata sandi atau data rahasia.</p>`;
    document.body.appendChild(p);
    $('#cs-x', p).onclick = csSembunyi;
    $('#cs-baru', p).onclick = () => { CS.riwayat = []; CS.sesi = ''; csGambar(); $('#cs-q').focus(); };
    const q = $('#cs-q', p);
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); csKirim(); } if (e.key === 'Escape') csSembunyi(); });
    q.addEventListener('input', () => { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; });
    $('#cs-f', p).onsubmit = e => { e.preventDefault(); csKirim(); };
    p.addEventListener('click', e => {
      const s = e.target.closest('[data-saran]'); if (s) { $('#cs-q').value = s.dataset.saran; csKirim(); return; }
      const n = e.target.closest('[data-nilai]'); if (n) csNilai(n.dataset.id, n.dataset.nilai, n);
      const k = e.target.closest('[data-salin]'); if (k) { const m = CS.riwayat.find(x => x.id === k.dataset.salin); m && navigator.clipboard && navigator.clipboard.writeText(m.a).then(() => toast('Jawaban disalin.', 'success'), () => { }); }
    });
  }
  p.hidden = false; $('#cs-fab').setAttribute('aria-expanded', 'true');
  if (!CS.info) { csGambar(); try { CS.info = await api('apiCsInfo'); if (CS.info.nama) { KIRA.nama = CS.info.nama; KIRA.kepanjangan = CS.info.kepanjangan || KIRA.kepanjangan; kiraTerapkan(); } } catch (e) { CS.info = { saran: [], sapaan: '' }; } }
  csGambar(); setTimeout(() => $('#cs-q') && $('#cs-q').focus(), 30);
}
function csGambar() {
  const b = $('#cs-body'); if (!b) return;
  const i = CS.info || {};
  $('#cs-mode').textContent = i.ai === false ? 'Mode panduan (AI belum aktif)' : 'Didukung AI · menjawab dari panduan aplikasi';
  const av = `<img class="cs-mav" data-kira-avatar src="${attr(kiraAvatar())}" alt="" width="28" height="28">`;
  const sapa = `<div class="cs-msg a">${av}<div>${esc(i.sapaan || ('Halo, ' + ((S.me && S.me.nama) || '').split(' ')[0] + '! Saya ' + KIRA.nama + ', asisten virtual KOMPAS MR. Tanyakan cara memakai menu, alur persetujuan, atau istilah manajemen risiko.'))}</div></div>`;
  const saran = !CS.riwayat.length && (i.saran || []).length ? `<div class="cs-saran">${i.saran.map(s => `<button type="button" class="chip" data-saran="${attr(s)}">${esc(s)}</button>`).join('')}</div>` : '';
  b.innerHTML = sapa + saran + CS.riwayat.map(m => `<div class="cs-msg u"><div>${esc(m.q)}</div></div>` + (m.a === null ? `<div class="cs-msg a">${av}<div class="cs-ketik" aria-label="${attr(KIRA.nama)} sedang mengetik"><i></i><i></i><i></i></div></div>`
    : `<div class="cs-msg a${m.galat ? ' bad' : ''}">${av}<div>${m.galat ? esc(m.a) : mdLite(m.a)}${(m.sumber || []).length ? `<div class="cs-src">Rujukan: ${m.sumber.map(s => esc(s.judul)).join(' · ')}</div>` : ''}
      ${m.id ? `<div class="cs-act"><button type="button" data-nilai="BAIK" data-id="${m.id}" aria-label="Jawaban membantu" ${m.nilai ? 'disabled' : ''} class="${m.nilai === 'BAIK' ? 'on' : ''}">👍</button><button type="button" data-nilai="BURUK" data-id="${m.id}" aria-label="Jawaban tidak membantu" ${m.nilai ? 'disabled' : ''} class="${m.nilai === 'BURUK' ? 'on' : ''}">👎</button><button type="button" data-salin="${m.id}" aria-label="Salin jawaban">${ic('copy', 'sm')}</button></div>` : ''}</div></div>`)).join('');
  b.scrollTop = b.scrollHeight;
}
async function csKirim() {
  const q = $('#cs-q'), t = q.value.trim(); if (!t || CS.sibuk) return;
  if (!CS.sesi) CS.sesi = 'S' + Date.now().toString(36);
  CS.sibuk = true; q.value = ''; q.style.height = '';
  const m = { q: t, a: null }; CS.riwayat.push(m); csGambar();
  try {
    const r = await apiLangsung('apiCsTanya', [{ pertanyaan: t, sesi: CS.sesi, halaman: (VIEWS[R.cur] || {}).title || R.cur, riwayat: CS.riwayat.filter(x => x.a && !x.galat).slice(-4).map(x => ({ q: x.q, a: x.a })) }], { bg: true });
    Object.assign(m, { a: r.jawaban, id: r.id, sumber: r.sumber });
  } catch (e) { Object.assign(m, { a: e.message, galat: true }); }
  CS.sibuk = false; csGambar();
}
async function csNilai(id, nilai, btn) {
  const m = CS.riwayat.find(x => x.id === id); if (!m || m.nilai) return;
  m.nilai = nilai; csGambar();
  apiLangsung('apiCsNilai', [id, nilai], { bg: true }).then(() => nilai === 'BURUK' && toast('Terima kasih. Masukan ini membantu admin melengkapi panduan.', 'info')).catch(() => { });
}

/* ---------- Ambil lebih dulu saat kursor/jari mendekati menu (selisih 100–300 ms sebelum klik) ---------- */
const PREFETCH = {
  kelola: () => [['apiDataInfo'], ['apiDataLog']],
  notif: () => ({ atur: [['apiNotifInfo'], ['apiEmailInfo']], kontak: [['apiCrmList']], blast: [['apiBlastList']], antre: [['apiNotifAntrean']] })[S.ui.nTab || (isSA() ? 'atur' : 'kontak')],
  dokumen: () => ({ buat: [['apiDokTemplateList']], template: [['apiDokTemplateList']], daftar: [['apiDokList']] })[S.ui.dTab || (has('dokumen.buat') ? 'buat' : 'template')],
  csadmin: () => (S.ui.csTab === 'log' ? [['apiCsLog']] : [['apiCsPengetahuan']])
};
const _niat = {};
['mouseover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
  const b = e.target.closest && e.target.closest('.nav-a[data-nav]'); if (!b || !S.ready) return;
  const id = b.dataset.nav, f = PREFETCH[id]; if (!f || Date.now() - (_niat[id] || 0) < 30000) return;
  _niat[id] = Date.now(); (f() || []).forEach(x => Q(x[0], ...(x[1] || [])).catch(() => { }));
}, { passive: true }));
/**
 * Ambil lebih dulu saat senggang (sekali per sesi, ±4 dtk setelah aplikasi terbuka): data menu yang perlu server
 * (Kelola Data, Notifikasi, Dokumen, Pengetahuan CS) dimuat diam-diam dalam SATU panggilan batch,
 * sehingga kunjungan pertama ke menu tersebut tampil seketika. Hanya menu yang memang ada di menu pengguna.
 */
function prefetchSenggang() {
  if (prefetchSenggang.sudah) return; prefetchSenggang.sudah = true;
  const jalan = async () => {
    const daftar = [];
    $$('.nav-a[data-nav]').map(a => a.dataset.nav).filter(id => PREFETCH[id]).forEach(id => {
      _niat[id] = Date.now();
      (PREFETCH[id]() || []).forEach(x => { const k = x[0] + '|' + JSON.stringify(x[1] || []); if (!QC[k] && !QI[k] && BACA.has(x[0]) && !daftar.some(d => d.k === k)) daftar.push({ k, fn: x[0], args: x[1] || [] }); });
    });
    if (!daftar.length || !S.token) return;
    try {
      const res = await Net.kirim({ action: 'batch', token: S.token, _bg: 1, calls: daftar.slice(0, 10).map(d => ({ action: d.fn, args: d.args })) }, { bg: true });
      const arr = res && res.success ? res.data : [];
      daftar.slice(0, 10).forEach((d, i) => { const r = arr[i]; if (r && r.success && !QC[d.k]) QC[d.k] = { d: r.data, t: Date.now() }; });
    } catch (e) { /* senyap: kunjungan menu tetap memuat seperti biasa */ }
  };
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(jalan, { timeout: 4000 }) : jalan()), 4000);
}

