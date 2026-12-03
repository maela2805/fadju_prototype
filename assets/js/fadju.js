/* =====================================================================
   FADJU — Prototype global (logique de démonstration, aucune donnée réelle)
   ===================================================================== */
(() => {
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const html = (el, h) => { el.innerHTML = h; hydrate(el); return el; };

/* ---------------------------------------------------------------------
   Utilitaires : QR factice, toasts, modale
   --------------------------------------------------------------------- */
function rng(seed) {
  let a = seed * 9301 + 49297;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function qrSVG(seed = 1, n = 25, color = '#0F1F14') {
  const r = rng(seed); let out = '';
  const finder = (x, y) => `<rect x="${x + .5}" y="${y + .5}" width="6" height="6" rx="1.6" fill="none" stroke="${color}" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".8" fill="${color}"/>`;
  const inFinder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
  const c = Math.floor(n / 2);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (inFinder(x, y)) continue;
    if (Math.abs(x - c) < 4 && Math.abs(y - c) < 4) continue;
    if (r() > .52) out += `<rect x="${x + .08}" y="${y + .08}" width=".84" height=".84" rx=".28" fill="${color}"/>`;
  }
  return `<svg viewBox="0 0 ${n} ${n}" xmlns="http://www.w3.org/2000/svg">${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}${out}</svg>`;
}
function hydrate(root = document) {
  $$('.qr-slot', root).forEach(s => { if (!s.dataset.done) { s.innerHTML = qrSVG(+s.dataset.seed || 7); s.dataset.done = 1; } });
}

function toast(title, sub = '', kind = 'green', icon = 'check') {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<div class="t-ico ${kind}"><i class="ph-bold ph-${icon}"></i></div><div><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3600);
}

const modal = {
  open(h, { wide = false } = {}) { const b = $('#modalBox'); b.style.maxWidth = wide ? '560px' : ''; html(b, h); $('#modal').classList.add('is-open'); },
  close() { $('#modal').classList.remove('is-open'); }
};
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) modal.close(); });

const AV_COLORS = ['#3FA535', '#E5322D', '#0F1F14', '#E89B0C', '#2B6FD6', '#26721F', '#7D5BA6'];
const initials = n => n.replace(/^(Dr|Pr)\.?\s+/, '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const avColor = n => AV_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_COLORS.length];

/* ---------------------------------------------------------------------
   Données de démonstration
   --------------------------------------------------------------------- */
const DRUGS = [
  { id: 'amox', dci: 'Amoxicilline', dose: '1 g', form: 'Comprimé', brand: 'Clamoxyl', box: 12, fam: 'penicillin', gen: ['Amoxicilline Biogaran 1 g', 'Amoxicilline Sandoz 1 g'], ic: 'pill', col: 'red' },
  { id: 'augm', dci: 'Amoxicilline + Ac. clavulanique', dose: '1 g', form: 'Comprimé', brand: 'Augmentin', box: 16, fam: 'penicillin', gen: ['Amox-Clav Mylan 1 g'], ic: 'pill', col: 'red' },
  { id: 'azit', dci: 'Azithromycine', dose: '500 mg', form: 'Comprimé', brand: 'Zithromax', box: 3, gen: ['Azithromycine Teva 500 mg'], ic: 'pill', col: 'blue' },
  { id: 'para', dci: 'Paracétamol', dose: '1 g', form: 'Comprimé effervescent', brand: 'Doliprane', box: 8, gen: ['Efferalgan 1 g', 'Paracétamol Ubipharm 1 g'], ic: 'drop', col: 'green' },
  { id: 'ibu', dci: 'Ibuprofène', dose: '400 mg', form: 'Comprimé', brand: 'Advil', box: 20, gen: ['Ibuprofène Biogaran 400 mg'], ic: 'pill', col: 'amber' },
  { id: 'coar', dci: 'Artéméther + Luméfantrine', dose: '20/120 mg', form: 'Comprimé', brand: 'Coartem', box: 24, gen: ['Lumartem 20/120'], ic: 'shield-plus', col: 'green' },
  { id: 'metf', dci: 'Metformine', dose: '850 mg', form: 'Comprimé', brand: 'Glucophage', box: 30, gen: ['Metformine Sandoz 850 mg'], ic: 'pill', col: 'blue' },
  { id: 'amlo', dci: 'Amlodipine', dose: '5 mg', form: 'Gélule', brand: 'Amlor', box: 30, gen: ['Amlodipine Teva 5 mg'], ic: 'heartbeat', col: 'red' },
  { id: 'omep', dci: 'Oméprazole', dose: '20 mg', form: 'Gélule', brand: 'Mopral', box: 14, gen: ['Oméprazole Biogaran 20 mg'], ic: 'pill', col: 'amber' },
  { id: 'salb', dci: 'Salbutamol', dose: '100 µg', form: 'Inhalateur', brand: 'Ventoline', box: 200, gen: [], ic: 'wind', col: 'blue' },
  { id: 'carb', dci: 'Carbocistéine', dose: '5 %', form: 'Sirop', brand: 'Bronchokod', box: 25, gen: ['Carbocistéine Arrow 5 %'], ic: 'flask', col: 'amber' },
  { id: 'diaz', dci: 'Diazépam', dose: '5 mg', form: 'Comprimé', brand: 'Valium', box: 30, ctrl: true, gen: [], ic: 'pill', col: 'red' },
  { id: 'tram', dci: 'Tramadol', dose: '50 mg', form: 'Gélule', brand: 'Topalgic', box: 20, ctrl: true, gen: [], ic: 'pill', col: 'red' },
  { id: 'fer', dci: 'Fer + Acide folique', dose: '50 mg/0,35 mg', form: 'Comprimé', brand: 'Tardyferon B9', box: 30, gen: [], ic: 'drop', col: 'green' },
];
const COL = { red: ['#FDECEB', '#E5322D'], green: ['#EEF7E8', '#3FA535'], amber: ['#FEF4DF', '#E89B0C'], blue: ['#E8F0FC', '#2B6FD6'] };
const drugIco = (d, size = 38) => `<div class="pill-ico" style="width:${size}px;height:${size}px;background:${COL[d.col][0]};color:${COL[d.col][1]}"><i class="ph-duotone ph-${d.ic}"></i></div>`;
const drugById = id => DRUGS.find(d => d.id === id);

const PATIENTS = {
  aissatou: { name: 'Aïssatou Ba', age: 32, sex: 'F', phone: '+221 77 543 21 09', allergies: ['Pénicilline'], blood: 'O+', weight: '64 kg' },
  moussa: { name: 'Moussa Ba', age: 6, sex: 'M', phone: '+221 77 543 21 09', allergies: [], blood: 'O+', weight: '21 kg', child: true },
  mame: { name: 'Mame Diarra Ndiaye', age: 71, sex: 'F', phone: '+221 77 543 21 09', allergies: ['Aspirine'], blood: 'A+', weight: '58 kg' },
  ibrahima: { name: 'Ibrahima Sy', age: 45, sex: 'M', phone: '+221 76 220 14 87', allergies: [], blood: 'B+', weight: '82 kg' },
};

/* ---------------------------------------------------------------------
   Outils de gestion partagés : formats, statuts, tableau de données,
   tiroir de détail, confirmations, cycles d'états
   --------------------------------------------------------------------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const pad = (n, l = 2) => String(n).padStart(l, '0');
const TODAY = new Date(2026, 10, 9, 11, 20);
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const fmtD = d => `${d.getDate()} ${MOIS[d.getMonth()]}${d.getFullYear() !== TODAY.getFullYear() ? ' ' + d.getFullYear() : ''}`;
const fmtT = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtDT = d => `${fmtD(d)}, ${fmtT(d)}`;
const dayDiff = d => Math.floor((new Date(TODAY).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
const rel = d => { const n = dayDiff(d); if (n <= 0) { const m = Math.round((TODAY - d) / 6e4); return m < 1 ? "À l'instant" : m < 60 ? `Il y a ${m} min` : `Aujourd'hui, ${fmtT(d)}`; } return n === 1 ? `Hier, ${fmtT(d)}` : n < 7 ? `Il y a ${n} j` : fmtD(d); };
const nf = n => Number(n).toLocaleString('fr-FR');
const pick = (r, a) => a[Math.floor(r() * a.length)];
function pickW(r, pairs) { const tot = pairs.reduce((a, p) => a + p[1], 0); let x = r() * tot; for (const [v, w] of pairs) { if ((x -= w) < 0) return v; } return pairs[0][0]; }
const maskPhone = r => `+221 7${pick(r, ['7', '8', '6', '0'])} ••• •• ${pad(Math.floor(r() * 100))}`;
const code4 = r => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(r() * 32)]).join('');
const rxCode = r => `FDJ-${code4(r)}-${code4(r)}`;
const hexR = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

const chip = (s, pip = true) => s ? `<span class="chip ${s[0]}">${pip ? '<span class="pip"></span>' : ''}${s[1]}</span>` : '';
const who = (name, sub = '', color) => `<div class="who"><span class="av" style="background:${color || avColor(name)}">${initials(name)}</span><div><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
const kv = pairs => `<div class="kv">${pairs.filter(Boolean).map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
const tl = items => `<div class="tl">${items.map(([d, t, s, k]) => `<div class="ti ${k || ''}"><b>${t}</b><small>${d ? fmtDT(d) + ' · ' : ''}${s || ''}</small></div>`).join('')}</div>`;
const head = (title, sub, actions = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="ph-actions">${actions}</div>` : ''}</div>`;

/* Vocabulaire des états (aligné sur le modèle de données v1.1) */
const S_ACC = { pending: ['chip-amber', 'En attente'], active: ['chip-green', 'Actif'], suspended: ['chip-red', 'Suspendu'], revoked: ['chip-dark', 'Révoqué'] };
const S_PAT = { pending: ['chip-amber', 'Non confirmé'], active: ['chip-green', 'Actif'], suspended: ['chip-red', 'Suspendu'], revoked: ['chip-dark', 'Supprimé'] };
const S_KYC = { submitted: ['chip-amber', 'À vérifier'], info: ['chip-blue', 'Complément demandé'], rejected: ['chip-red', 'Refusé'], approved: ['chip-green', 'Validé'] };
const S_RX = { active: ['chip-blue', 'Active'], partial: ['chip-amber', 'Partielle'], completed: ['chip-green', 'Clôturée'], revoked: ['chip-red', 'Révoquée'], expired: ['chip-grey', 'Expirée'] };
const S_INC = { open: ['chip-red', 'Ouvert'], progress: ['chip-amber', 'En cours'], resolved: ['chip-green', 'Résolu'], closed: ['chip-grey', 'Clos'] };
const S_SYNC = { synced: ['chip-green', 'Synchronisée'], pending: ['chip-amber', 'En attente'], conflict: ['chip-red', 'Conflit'] };
const S_MSG = { delivered: ['chip-green', 'Délivré'], read: ['chip-blue', 'Lu'], sent: ['chip-grey', 'Envoyé'], failed: ['chip-red', 'Échec'] };
const S_CDP = { received: ['chip-amber', 'Reçue'], progress: ['chip-blue', 'En traitement'], done: ['chip-green', 'Traitée'], rejected: ['chip-grey', 'Rejetée'] };
const S_CONTRACT = { trial: ['chip-blue', 'Essai'], active: ['chip-green', 'Actif'], unpaid: ['chip-red', 'Impayé'], ended: ['chip-grey', 'Résilié'] };
const S_NET = { online: ['chip-green', 'En ligne'], degraded: ['chip-amber', 'Instable'], offline: ['chip-red', 'Hors-ligne'] };
const S_AMM = { ok: ['chip-green', 'Autorisé'], suspended: ['chip-amber', 'Suspendu'], withdrawn: ['chip-red', 'Retiré'] };
const S_STAFF = { active: ['chip-green', 'Actif'], invited: ['chip-blue', 'Invitation envoyée'], pending: ['chip-amber', 'Vérification Fadju'], disabled: ['chip-grey', 'Désactivé'] };
const SEV = { critical: ['chip-dark', 'Critique'], high: ['chip-red', 'Élevée'], medium: ['chip-amber', 'Moyenne'], low: ['chip-grey', 'Faible'] };
const SLA_H = { critical: 4, high: 24, medium: 72, low: 168 };
const labels = d => Object.entries(d).map(([k, v]) => [k, v[1]]);

/* Barre d'états : chemin principal + issues possibles */
function flow(main, branches, cur, dict, doneOnBranch = main.length) {
  const onBranch = branches.includes(cur);
  const idx = onBranch ? doneOnBranch : main.indexOf(cur);
  return `<div class="flow">${main.map((k, i) => `<span class="fl ${i < idx ? 'done' : i === idx && !onBranch ? 'cur' : ''}">${i < idx ? '<i class="ph-bold ph-check"></i>' : ''}${dict[k][1]}</span>${i < main.length - 1 ? '<i class="ph-bold ph-caret-right arr"></i>' : ''}`).join('')}${branches.length ? `<span class="fl-sep">ou</span>${branches.map(k => `<span class="fl br ${k === cur ? 'cur bad' : ''}">${dict[k][1]}</span>`).join('')}` : ''}</div>`;
}

/* Tiroir de détail (panneau latéral) */
const drawer = {
  handler: null,
  open(h, handler) { this.handler = handler || null; const b = $('#drawerBox'); html(b, h); $('#drawer').classList.add('is-open'); b.scrollTop = 0; },
  close() { $('#drawer').classList.remove('is-open'); },
};
$('#drawer').addEventListener('click', e => {
  if (e.target.id === 'drawer' || e.target.closest('[data-dclose]')) return drawer.close();
  const a = e.target.closest('[data-da]'); if (a && drawer.handler) drawer.handler(a.dataset.da, a);
});

/* Confirmation avec motif / commentaire obligatoire */
const SOFT = { red: 'var(--red-soft)', amber: 'var(--amber-soft)', green: 'var(--mint)', blue: 'var(--blue-soft)', dark: 'var(--line-2)' };
function ask({ title, text = '', icon = 'warning', kind = 'red', reasons, reasonLabel = 'Motif', note = false, ok = 'Confirmer', okKind = 'btn-danger', extra = '' }, cb) {
  modal.open(`<div style="padding:28px"><div class="pill-ico" style="width:54px;height:54px;background:${SOFT[kind]};color:var(--${kind === 'dark' ? 'ink' : kind});font-size:28px"><i class="ph-duotone ph-${icon}"></i></div>
    <h2 style="font-size:24px;font-weight:800;margin-top:14px">${title}</h2>
    ${text ? `<p style="color:var(--muted);margin:8px 0 16px">${text}</p>` : '<div style="height:14px"></div>'}
    ${extra}
    ${reasons ? `<div class="field" style="margin-top:12px"><label>${reasonLabel}</label><select class="input" id="askR">${reasons.map(r => `<option>${r}</option>`).join('')}</select></div>` : ''}
    ${note ? `<div class="field" style="margin-top:12px"><label>${note === true ? 'Commentaire' : note}</label><textarea class="input ta" id="askN" rows="3" placeholder="Obligatoire · conservé dans le journal d'audit"></textarea></div>` : ''}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px"><button class="btn btn-ghost" data-close>Annuler</button><button class="btn ${okKind}" id="askOk">${ok}</button></div></div>`);
  $('#askOk').onclick = () => {
    const n = $('#askN');
    if (n && !n.value.trim()) { n.focus(); n.classList.add('err'); return; }
    const out = { reason: $('#askR')?.value, note: n?.value.trim() };
    $$('#modalBox [data-ask]').forEach(el => out[el.dataset.ask] = el.value);
    modal.close(); cb(out);
  };
}

/* ---------------------------------------------------------------------
   Tableau de données : recherche, onglets d'état, filtres, tri,
   pagination, sélection multiple, export
   --------------------------------------------------------------------- */
const TBL = {};
const dtState = id => (TBL[id] ||= { s: { q: '', tab: 'all', f: {}, page: 1, size: 10, sort: null, dir: -1, sel: new Set() } }).s;
function dtPreset(id, o = {}) { const s = dtState(id); Object.assign(s, { q: '', f: {}, page: 1, tab: 'all' }, o); s.sel.clear(); }
function dt(id, cfg) {
  const s = dtState(id); TBL[id].cfg = cfg;
  if (cfg.size && !TBL[id].sized) { s.size = cfg.size; TBL[id].sized = true; }
  return `<div class="dt card" id="dt-${id}">${dtInner(id)}</div>`;
}
function dtFiltered(id, skipTab) {
  const { cfg, s } = TBL[id], q = norm(s.q);
  let rows = cfg.rows().filter(r => (!q || norm(cfg.search(r)).includes(q)) && (cfg.filters || []).every(f => !s.f[f.k] || f.test(r, s.f[f.k])));
  if (!skipTab && cfg.tabs && s.tab !== 'all') rows = rows.filter(r => cfg.tabs.test(r, s.tab));
  if (s.sort) { const col = cfg.cols.find(c => c.k === s.sort); if (col?.sort) rows = [...rows].sort((a, b) => { const x = col.sort(a), y = col.sort(b); return (x > y ? 1 : x < y ? -1 : 0) * s.dir; }); }
  return rows;
}
function pager(id, p, n) {
  const b = (k, l, dis, on) => `<button ${dis ? 'disabled' : ''} class="${on ? 'on' : ''}" data-dt-page="${id}|${k}">${l}</button>`;
  const set = [...new Set([1, n, p - 1, p, p + 1].filter(k => k >= 1 && k <= n))].sort((a, c) => a - c);
  let last = 0, out = '';
  set.forEach(k => { if (k - last > 1) out += '<span class="gap">…</span>'; out += b(k, k, false, k === p); last = k; });
  return b(p - 1, '<i class="ph-bold ph-caret-left"></i>', p <= 1) + out + b(p + 1, '<i class="ph-bold ph-caret-right"></i>', p >= n);
}
function dtInner(id) {
  const { cfg, s } = TBL[id];
  const base = dtFiltered(id, true), rows = dtFiltered(id);
  const pages = Math.max(1, Math.ceil(rows.length / s.size)); s.page = Math.min(s.page, pages);
  const slice = rows.slice((s.page - 1) * s.size, s.page * s.size);
  const tabs = cfg.tabs ? `<div class="dt-tabs">${[['all', cfg.tabs.all || 'Tous'], ...cfg.tabs.items].map(([k, l]) => { const n = k === 'all' ? base.length : base.filter(r => cfg.tabs.test(r, k)).length; return `<button class="${s.tab === k ? 'on' : ''}" data-dt-tab="${id}|${k}">${l}<span>${nf(n)}</span></button>`; }).join('')}</div>` : '';
  const filters = (cfg.filters || []).map(f => `<label class="dt-sel"><span>${f.label}</span><select data-dt-f="${id}|${f.k}"><option value="">Tous</option>${f.options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${s.f[f.k] === String(v) ? 'selected' : ''}>${l}</option>`; }).join('')}</select></label>`).join('');
  const active = s.q || Object.values(s.f).some(Boolean);
  const bulk = cfg.bulk && s.sel.size ? `<div class="dt-bulk"><b>${s.sel.size} sélectionné${s.sel.size > 1 ? 's' : ''}</b>${cfg.bulk.map(([a, l, ic, k]) => `<button class="btn btn-xs ${k === 'danger' ? 'btn-danger' : 'btn-white'}" data-dt-bulk="${id}|${a}"><i class="ph-bold ph-${ic}"></i>${l}</button>`).join('')}<button class="x" data-dt-clear="${id}" title="Désélectionner"><i class="ph-bold ph-x"></i></button></div>` : '';
  const allOn = slice.length && slice.every(r => s.sel.has(r.id));
  const ncol = cfg.cols.length + (cfg.bulk ? 1 : 0);
  const th = cfg.cols.map(c => `<th class="${c.sort ? 'sortable' : ''} ${c.cls || ''}" ${c.sort ? `data-dt-sort="${id}|${c.k}"` : ''}>${c.label}${c.sort ? `<i class="ph-bold ph-${s.sort === c.k ? (s.dir > 0 ? 'caret-up' : 'caret-down') : 'caret-up-down'}"></i>` : ''}</th>`).join('');
  const body = slice.length ? slice.map(r => `<tr data-dt-row="${id}|${esc(r.id)}" class="${cfg.onRow ? 'click' : ''} ${s.sel.has(r.id) ? 'sel' : ''} ${cfg.rowCls ? cfg.rowCls(r) : ''}">${cfg.bulk ? `<td class="ckc"><input type="checkbox" class="ck" data-dt-ck="${id}|${esc(r.id)}" ${s.sel.has(r.id) ? 'checked' : ''}></td>` : ''}${cfg.cols.map(c => `<td class="${c.cls || ''}">${c.render(r)}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${ncol}"><div class="empty"><i class="ph-duotone ph-${cfg.emptyIcon || 'magnifying-glass'}"></i>${cfg.empty || 'Aucun résultat'}${active ? `<div style="margin-top:10px"><button class="btn btn-ghost btn-xs" data-dt-reset="${id}">Effacer les filtres</button></div>` : ''}</div></td></tr>`;
  const from = rows.length ? (s.page - 1) * s.size + 1 : 0, to = Math.min(rows.length, s.page * s.size);
  return `${tabs}
    <div class="dt-bar">
      <label class="searchbox dt-q"><i class="ph-bold ph-magnifying-glass"></i><input data-dt-q="${id}" placeholder="${cfg.placeholder || 'Rechercher…'}" value="${esc(s.q)}"></label>
      ${filters}
      ${active ? `<button class="btn btn-ghost btn-xs" data-dt-reset="${id}"><i class="ph-bold ph-x"></i>Réinitialiser</button>` : ''}
      <div class="dt-r">${cfg.tools || ''}${cfg.noExport ? '' : `<button class="btn btn-ghost btn-xs" data-dt-export="${id}"><i class="ph-bold ph-download-simple"></i>Exporter</button>`}</div>
    </div>
    ${bulk}
    <div class="tbl-wrap"><table class="tbl"><thead><tr>${cfg.bulk ? `<th class="ckc"><input type="checkbox" class="ck" data-dt-all="${id}" ${allOn ? 'checked' : ''}></th>` : ''}${th}</tr></thead><tbody>${body}</tbody></table></div>
    <div class="dt-foot">
      <span><b>${nf(from)}–${nf(to)}</b> sur ${nf(rows.length)}</span>
      <label class="dt-sel"><span>Par page</span><select data-dt-size="${id}">${[10, 25, 50].map(n => `<option ${s.size === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="pg">${pager(id, s.page, pages)}</div>
    </div>`;
}
function dtRefresh(id) { const el = document.getElementById('dt-' + id); if (el && TBL[id]) html(el, dtInner(id)); }
const dtRow = (id, key) => TBL[id].cfg.rows().find(r => String(r.id) === key);
const split1 = v => { const i = v.indexOf('|'); return [v.slice(0, i), v.slice(i + 1)]; };

document.addEventListener('click', e => {
  const t = e.target; let a;
  if ((a = t.closest('[data-dt-tab]'))) { const [id, k] = split1(a.dataset.dtTab); Object.assign(TBL[id].s, { tab: k, page: 1 }); TBL[id].s.sel.clear(); return dtRefresh(id); }
  if ((a = t.closest('[data-dt-sort]'))) { const [id, k] = split1(a.dataset.dtSort), s = TBL[id].s; if (s.sort === k) s.dir *= -1; else { s.sort = k; s.dir = -1; } return dtRefresh(id); }
  if ((a = t.closest('[data-dt-page]'))) { const [id, k] = split1(a.dataset.dtPage); TBL[id].s.page = +k; dtRefresh(id); const el = document.getElementById('dt-' + id); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth' }); return; }
  if ((a = t.closest('[data-dt-reset]'))) { const id = a.dataset.dtReset; Object.assign(TBL[id].s, { q: '', f: {}, page: 1 }); return dtRefresh(id); }
  if ((a = t.closest('[data-dt-clear]'))) { const id = a.dataset.dtClear; TBL[id].s.sel.clear(); return dtRefresh(id); }
  if ((a = t.closest('[data-dt-export]'))) { const id = a.dataset.dtExport; return toast('Export prêt', `${nf(dtFiltered(id).length)} ligne(s) · fichier CSV horodaté, export tracé`, 'green', 'download-simple'); }
  if ((a = t.closest('[data-dt-bulk]'))) { const [id, act] = split1(a.dataset.dtBulk), { cfg, s } = TBL[id]; cfg.onBulk?.(act, cfg.rows().filter(r => s.sel.has(r.id))); return; }
  if (t.closest('.ckc')) return;
  const act = t.closest('[data-dt-act]');
  if (act) { const [id, key] = split1(act.closest('[data-dt-row]').dataset.dtRow); TBL[id].cfg.onAct?.(act.dataset.dtAct, dtRow(id, key), act); return; }
  if (t.closest('button, a, select, input, textarea')) return;
  if ((a = t.closest('tr[data-dt-row]'))) { const [id, key] = split1(a.dataset.dtRow); TBL[id]?.cfg.onRow?.(dtRow(id, key)); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.dtF) { const [id, k] = split1(t.dataset.dtF); TBL[id].s.f[k] = t.value; TBL[id].s.page = 1; return dtRefresh(id); }
  if (t.dataset.dtSize) { const id = t.dataset.dtSize; Object.assign(TBL[id].s, { size: +t.value, page: 1 }); return dtRefresh(id); }
  if (t.dataset.dtCk) { const [id, key] = split1(t.dataset.dtCk), s = TBL[id].s, row = dtRow(id, key); t.checked ? s.sel.add(row.id) : s.sel.delete(row.id); return dtRefresh(id); }
  if (t.dataset.dtAll) { const id = t.dataset.dtAll, s = TBL[id].s; dtFiltered(id).slice((s.page - 1) * s.size, s.page * s.size).forEach(r => t.checked ? s.sel.add(r.id) : s.sel.delete(r.id)); return dtRefresh(id); }
});
let dtTimer;
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset.dtQ) return;
  const id = t.dataset.dtQ; TBL[id].s.q = t.value; TBL[id].s.page = 1;
  clearTimeout(dtTimer);
  dtTimer = setTimeout(() => { const pos = t.selectionStart; dtRefresh(id); const i = document.querySelector(`[data-dt-q="${id}"]`); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 180);
});

/* ---------------------------------------------------------------------
   Référentiel élargi (démo) et statut d'autorisation (AMM)
   --------------------------------------------------------------------- */
DRUGS.push(
  { id: 'cipr', dci: 'Ciprofloxacine', dose: '500 mg', form: 'Comprimé', brand: 'Ciflox', box: 10, gen: ['Ciprofloxacine Sandoz 500 mg'], ic: 'pill', col: 'blue' },
  { id: 'metr', dci: 'Métronidazole', dose: '500 mg', form: 'Comprimé', brand: 'Flagyl', box: 20, gen: ['Métronidazole Biogaran 500 mg'], ic: 'pill', col: 'amber' },
  { id: 'cotr', dci: 'Cotrimoxazole', dose: '800/160 mg', form: 'Comprimé', brand: 'Bactrim Forte', box: 10, gen: ['Cotrimoxazole Ubipharm'], ic: 'pill', col: 'blue' },
  { id: 'ator', dci: 'Atorvastatine', dose: '20 mg', form: 'Comprimé', brand: 'Tahor', box: 30, gen: ['Atorvastatine Teva 20 mg'], ic: 'heartbeat', col: 'red' },
  { id: 'hctz', dci: 'Hydrochlorothiazide', dose: '25 mg', form: 'Comprimé', brand: 'Esidrex', box: 30, gen: [], ic: 'heartbeat', col: 'red' },
  { id: 'glib', dci: 'Glibenclamide', dose: '5 mg', form: 'Comprimé', brand: 'Daonil', box: 30, gen: ['Glibenclamide Arrow 5 mg'], ic: 'pill', col: 'blue' },
  { id: 'insu', dci: 'Insuline glargine', dose: '100 UI/ml', form: 'Stylo injectable', brand: 'Lantus', box: 5, gen: ['Abasaglar 100 UI/ml'], ic: 'syringe', col: 'blue' },
  { id: 'cetr', dci: 'Cétirizine', dose: '10 mg', form: 'Comprimé', brand: 'Zyrtec', box: 15, gen: ['Cétirizine Biogaran 10 mg'], ic: 'pill', col: 'green' },
  { id: 'albe', dci: 'Albendazole', dose: '400 mg', form: 'Comprimé', brand: 'Zentel', box: 1, gen: ['Albendazole Ubipharm 400 mg'], ic: 'pill', col: 'amber' },
  { id: 'sro', dci: 'Sels de réhydratation orale', dose: '20,5 g', form: 'Sachet', brand: 'SRO OMS', box: 10, gen: [], ic: 'drop', col: 'green' },
  { id: 'zinc', dci: 'Zinc', dose: '20 mg', form: 'Comprimé dispersible', brand: 'Zinc OMS', box: 10, gen: [], ic: 'drop', col: 'green' },
  { id: 'quin', dci: 'Quinine', dose: '300 mg', form: 'Comprimé', brand: 'Quinimax', box: 18, gen: [], ic: 'shield-plus', col: 'green' },
  { id: 'morp', dci: 'Morphine', dose: '10 mg', form: 'Comprimé LP', brand: 'Skenan', box: 14, ctrl: true, gen: [], ic: 'pill', col: 'red' },
  { id: 'phen', dci: 'Phénobarbital', dose: '100 mg', form: 'Comprimé', brand: 'Gardénal', box: 20, ctrl: true, gen: [], ic: 'pill', col: 'red' },
  { id: 'nifu', dci: 'Nifuroxazide', dose: '200 mg', form: 'Gélule', brand: 'Ercéfuryl', box: 12, gen: [], ic: 'pill', col: 'amber' },
  { id: 'rani', dci: 'Ranitidine', dose: '150 mg', form: 'Comprimé', brand: 'Azantac', box: 30, gen: [], ic: 'pill', col: 'amber' },
);
DRUGS.forEach((d, i) => { d.amm = 'ok'; d.updated = new Date(2026, 9 - (i % 9), 2 + (i * 7) % 26); d.use30 = Math.floor(rng(i + 3)() * 900) + 20; });
drugById('nifu').amm = 'suspended'; drugById('nifu').ammNote = 'Réévaluation DPM en cours';
drugById('rani').amm = 'withdrawn'; drugById('rani').ammNote = 'Retrait international (impureté NDMA)';
const prescribable = d => d.amm === 'ok';

/* ---------------------------------------------------------------------
   Base de démonstration (générée, déterministe) : tous les acteurs
   --------------------------------------------------------------------- */
const FIRST_M = ['Mamadou', 'Ousmane', 'Cheikh', 'Ibrahima', 'Moussa', 'Abdoulaye', 'Babacar', 'Modou', 'Alioune', 'Pape', 'Serigne', 'Lamine', 'Souleymane', 'Omar', 'Malick', 'Aliou', 'Idrissa', 'Demba', 'Mor', 'Saliou'];
const FIRST_F = ['Aminata', 'Fatou', 'Awa', 'Khady', 'Mariama', 'Ndèye', 'Coumba', 'Aïssatou', 'Rokhaya', 'Seynabou', 'Astou', 'Bineta', 'Adama', 'Dieynaba', 'Maïmouna', 'Sokhna', 'Yacine', 'Oumou', 'Penda', 'Fatimata'];
const LAST = ['Diallo', 'Ndiaye', 'Fall', 'Sarr', 'Sow', 'Diop', 'Gueye', 'Ba', 'Faye', 'Mbaye', 'Sène', 'Cissé', 'Kane', 'Thiam', 'Seck', 'Ndour', 'Diouf', 'Camara', 'Sy', 'Wade', 'Touré', 'Niang', 'Diagne', 'Mbengue', 'Dieng', 'Lô'];
const REGIONS = ['Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor', 'Diourbel', 'Louga', 'Tambacounda', 'Kolda', 'Fatick'];
const SPECS = ['Médecine générale', 'Pédiatrie', 'Gynécologie', 'Cardiologie', 'Médecine interne', 'Dermatologie', 'Diabétologie', 'ORL', 'Psychiatrie', 'Ophtalmologie'];
const ADMIN_NAMES = ['Awa Kane', 'Moustapha Ndiaye', 'Ramatoulaye Diop', 'Babacar Seck', 'Dr Fatimata Ly'];

// Patients supplémentaires côté médecin (pour la recherche et la pagination)
(() => {
  const r = rng(77);
  for (let i = 0; i < 34; i++) {
    const sex = r() < .5 ? 'M' : 'F', age = r() < .2 ? 1 + Math.floor(r() * 14) : 18 + Math.floor(r() * 66);
    PATIENTS['g' + i] = { name: `${pick(r, sex === 'M' ? FIRST_M : FIRST_F)} ${pick(r, LAST)}`, age, sex, phone: `+221 7${pick(r, ['7', '8', '6', '0'])} ${100 + Math.floor(r() * 899)} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))}`, allergies: r() < .15 ? [pick(r, ['Pénicilline', 'Aspirine', 'Sulfamides', 'Iode'])] : [], blood: pick(r, ['O+', 'A+', 'B+', 'AB+', 'O-']), weight: (age < 15 ? 8 + age * 3 : 50 + Math.floor(r() * 40)) + ' kg', child: age < 15 };
  }
})();

const DB = (() => {
  const r = rng(2026);
  const person = sex => `${pick(r, sex === 'M' ? FIRST_M : FIRST_F)} ${pick(r, LAST)}`;
  const regW = [['Dakar', 50], ['Thiès', 14], ['Saint-Louis', 8], ['Kaolack', 7], ['Ziguinchor', 6], ['Diourbel', 6], ['Louga', 4], ['Tambacounda', 3], ['Kolda', 1], ['Fatick', 1]];
  const ago = (maxDays, pow = 1) => new Date(TODAY.getTime() - Math.pow(r(), pow) * maxDays * 864e5);
  const hAgo = h => new Date(TODAY.getTime() - h * 36e5);
  const hex = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(r() * 16)]).join('');
  const ev = (d, t, s, k = '') => [d, t, s, k];

  // Établissements de santé (clients SaaS)
  const estabs = [['Hôpital Principal de Dakar', 'Hôpital', 'Dakar'], ['Hôpital Albert Royer', 'Hôpital', 'Dakar'], ['Clinique du Point E', 'Clinique', 'Dakar'], ['Clinique de la Madeleine', 'Clinique', 'Dakar'], ['Cabinet de la Corniche', 'Cabinet', 'Dakar'], ['Centre de santé de Grand Yoff', 'Centre de santé', 'Dakar'], ['Hôpital Régional de Thiès', 'Hôpital', 'Thiès'], ['Clinique Les Mamelles', 'Clinique', 'Dakar'], ['Centre de santé Keur Massar', 'Centre de santé', 'Dakar'], ['Hôpital Régional de Saint-Louis', 'Hôpital', 'Saint-Louis'], ['Clinique Bel Air', 'Clinique', 'Dakar'], ['Hôpital Régional de Kaolack', 'Hôpital', 'Kaolack'], ['Hôpital Régional de Ziguinchor', 'Hôpital', 'Ziguinchor'], ['Clinique Pasteur', 'Clinique', 'Dakar'], ['Centre médical de Mbour', 'Centre de santé', 'Thiès'], ['Polyclinique de Touba', 'Clinique', 'Diourbel'], ['Cabinet médical Sacré-Cœur', 'Cabinet', 'Dakar'], ['Centre de santé de Louga', 'Centre de santé', 'Louga'], ['Clinique Nest', 'Clinique', 'Dakar'], ['Cabinet Liberté 6', 'Cabinet', 'Dakar'], ['Hôpital de Pikine', 'Hôpital', 'Dakar'], ['Centre de santé de Tambacounda', 'Centre de santé', 'Tambacounda']]
    .map(([name, type, region], i) => ({ id: 'ETB-' + (300 + i), name, type, region, plan: type === 'Hôpital' ? 'Établissement' : type === 'Cabinet' ? 'Praticien' : pick(r, ['Praticien', 'Établissement']), contract: i < 6 ? 'active' : pickW(r, [['active', 68], ['trial', 18], ['unpaid', 9], ['ended', 5]]), since: ago(380), renew: new Date(TODAY.getTime() + (8 + r() * 320) * 864e5), contact: person(r() < .5 ? 'M' : 'F'), events: [] }));

  // Professionnels : cycle de vie commun (inscription → KYC → actif → suspendu / révoqué)
  const lifecycle = x => {
    if (x.status === 'pending') { x.submitted = x.submitted || hAgo(1 + r() * 70); x.created = x.submitted; x.lastSeen = x.submitted; }
    x.validated = new Date(x.created.getTime() + (4 + r() * 40) * 36e5);
    x.events.push(ev(x.created, 'Inscription par OTP', 'Téléphone vérifié'));
    if (x.status === 'pending') x.events.unshift(ev(x.submitted, 'Dossier KYC déposé', 'Carte ordinale + pièce d\'identité'));
    if (x.status !== 'pending') x.events.unshift(ev(x.validated, 'Dossier KYC validé · compte activé', pick(r, ['Moustapha Ndiaye', 'Ramatoulaye Diop'])));
    if (x.status === 'suspended') { x.reason = pick(r, ['Suspension ordinale', 'Suspicion de fraude', 'Pièces expirées']); x.events.unshift(ev(ago(40), 'Compte suspendu', x.reason, 'amber')); }
    if (x.status === 'revoked') { x.reason = 'Radiation du tableau de l\'Ordre'; x.events.unshift(ev(ago(60), 'Compte révoqué', x.reason, 'red')); }
    if (x.kyc === 'info') { x.infoReason = pick(r, ['Pièce d\'identité illisible', 'Carte ordinale expirée', 'Justificatif d\'exercice manquant']); x.events.unshift(ev(new Date(x.submitted.getTime() + 2 * 36e5), 'Complément demandé', x.infoReason, 'amber')); }
    if (x.kyc === 'rejected') { x.reason = 'Numéro absent du tableau de l\'Ordre'; x.events.unshift(ev(new Date(x.submitted.getTime() + 3 * 36e5), 'Dossier refusé', x.reason, 'red')); }
  };

  const doctors = [];
  const SPEC_W = [['Médecine générale', 46], ['Pédiatrie', 12], ['Gynécologie', 9], ['Cardiologie', 6], ['Médecine interne', 6], ['Dermatologie', 5], ['Diabétologie', 5], ['ORL', 4], ['Psychiatrie', 3], ['Ophtalmologie', 4]];
  const mkDoc = o => {
    const d = Object.assign({ id: 'MED-' + (1000 + doctors.length), kind: 'doctor', sex: 'M', num: 'ONMS ' + (1000 + Math.floor(r() * 8999)), created: ago(420), lastSeen: ago(6, 2), rx30: 0, retrait: 68 + Math.floor(r() * 28), revoc: Math.floor(r() * 4), phone: maskPhone(r), kyc: 'approved', events: [] }, o);
    d.region = (estabs.find(e => e.name === d.estab) || { region: 'Dakar' }).region;
    if (d.status === 'active' && !o.rx30) d.rx30 = Math.floor(Math.pow(r(), .7) * 180);
    lifecycle(d); doctors.push(d); return d;
  };
  mkDoc({ name: 'Dr Mamadou Diallo', spec: 'Médecine générale', num: 'ONMS 4412', estab: 'Cabinet de la Corniche', status: 'active', rx30: 128, lastSeen: new Date(TODAY - 6e5), phone: '+221 77 ••• •• 41' });
  mkDoc({ name: 'Dr Ousmane Fall', spec: 'Médecine générale', num: 'ONMS 5521', estab: 'Clinique du Point E', status: 'pending', kyc: 'submitted', submitted: new Date(TODAY - 12 * 6e4) });
  mkDoc({ name: 'Dr Adama Cissé', sex: 'F', spec: 'Pédiatrie', num: 'ONMS 6107', estab: 'Hôpital Albert Royer', status: 'pending', kyc: 'submitted', submitted: hAgo(20) });
  mkDoc({ name: 'Dr Cheikh Gueye', spec: 'Cardiologie', num: 'ONMS 2290', estab: 'Clinique de la Madeleine', status: 'active' });
  mkDoc({ name: 'Dr Khady Sène', sex: 'F', spec: 'Gynécologie', num: 'ONMS 3318', estab: 'Clinique Les Mamelles', status: 'active' });
  mkDoc({ name: 'Dr Aminata Sarr', sex: 'F', spec: 'Pédiatrie', num: 'ONMS 3876', estab: 'Hôpital Albert Royer', status: 'active' });
  for (let i = 0; i < 242; i++) {
    const sex = r() < .55 ? 'M' : 'F', status = pickW(r, [['active', 84], ['pending', 7], ['suspended', 5], ['revoked', 2]]);
    mkDoc({ name: 'Dr ' + person(sex), sex, spec: pickW(r, SPEC_W), estab: pickW(r, estabs.map(e => [e.name, e.type === 'Hôpital' ? 4 : 2])), status, kyc: status === 'pending' ? pickW(r, [['submitted', 55], ['info', 30], ['rejected', 15]]) : 'approved' });
  }

  const pharmacies = [];
  const mkPh = o => {
    const p = Object.assign({ id: 'OFF-' + (2000 + pharmacies.length), kind: 'pharmacy', num: 'ONPS ' + pad(100 + Math.floor(r() * 899), 4), licence: 'LIC-' + (2010 + Math.floor(r() * 16)) + '-' + (100 + Math.floor(r() * 899)), titulaire: 'Dr ' + person(r() < .5 ? 'M' : 'F'), region: 'Dakar', created: ago(420), lastSeen: ago(2, 2), net: pickW(r, [['online', 86], ['degraded', 8], ['offline', 6]]), garde: r() < .16, disp30: 0, phone: maskPhone(r), kyc: 'approved', events: [] }, o);
    p.team = [[p.titulaire, 'Titulaire'], ...Array.from({ length: o.adj ?? Math.floor(r() * 3) }, () => ['Dr ' + person(r() < .5 ? 'M' : 'F'), 'Pharmacien adjoint'])];
    p.lastSync = p.net === 'offline' ? (o.lastSync || hAgo(4 + r() * 40)) : new Date(TODAY - r() * 5 * 6e4);
    p.queue = p.net === 'offline' ? (o.queue ?? 2 + Math.floor(r() * 12)) : 0;
    if (p.status === 'active' && !o.disp30) p.disp30 = Math.floor(Math.pow(r(), .6) * 420);
    if (p.status !== 'active') { p.net = 'offline'; p.queue = 0; p.lastSync = p.lastSeen; }
    lifecycle(p); pharmacies.push(p); return p;
  };
  mkPh({ name: 'Pharmacie de la Nation', titulaire: 'Dr Fatou Sow', status: 'active', net: 'online', garde: true, disp30: 388, adj: 1, phone: '+221 33 ••• •• 18' });
  mkPh({ name: 'Pharmacie Keur Massar', titulaire: 'Dr Ndèye Faye', status: 'pending', kyc: 'submitted', submitted: hAgo(1.1) });
  mkPh({ name: 'Pharmacie Guigon', status: 'active', net: 'offline', lastSync: hAgo(26), queue: 12 });
  mkPh({ name: 'Pharmacie Thiaroye', status: 'active', net: 'online' });
  ['Mame Diarra', 'Liberté 6', 'Sacré-Cœur', 'du Plateau', 'de la Médina', 'Grand Yoff', 'des Parcelles', 'HLM 5', 'Ouakam', 'Pikine Icotaf', 'Yoff Layène', 'Point E', 'Fann Résidence', 'Castors', 'Colobane', 'Dieuppeul', 'Mermoz', 'Almadies', 'Ngor', 'Hann Maristes', 'Sicap Baobab', 'Rufisque Centre', 'Diamniadio', 'Guédiawaye', 'Cambérène']
    .forEach(n => mkPh({ name: 'Pharmacie ' + n, status: pickW(r, [['active', 88], ['pending', 5], ['suspended', 5], ['revoked', 2]]), kyc: 'approved' }));
  const PH_GEN = ['Al Amine', 'Serigne Saliou', 'Baobab', 'Teranga', 'Keur Yaay', 'Darou Salam', 'Sopé Nabi', 'Mariama', 'du Rail', 'de l\'Avenir', 'de la Gare', 'du Marché', 'du Centre', 'de la Cité', 'El Hadji Malick', 'Cheikh Ibra'];
  while (pharmacies.length < 124) {
    const region = pickW(r, regW.filter(x => x[0] !== 'Dakar').concat([['Dakar', 12]])), status = pickW(r, [['active', 85], ['pending', 7], ['suspended', 6], ['revoked', 2]]);
    mkPh({ name: `Pharmacie ${pick(r, PH_GEN)} · ${region}`, region, status, kyc: status === 'pending' ? pickW(r, [['submitted', 55], ['info', 30], ['rejected', 15]]) : 'approved' });
  }

  // Comptes patients : identité civile uniquement (aucune donnée de santé côté admin)
  const patients = [];
  const mkPat = o => { const p = Object.assign({ id: 'PAT-' + hex(5).toUpperCase(), kind: 'patient', phone: maskPhone(r), region: pickW(r, regW), channel: pickW(r, [['WhatsApp', 58], ['PWA', 27], ['SMS', 15]]), profiles: pickW(r, [[1, 55], [2, 22], [3, 15], [4, 8]]), status: pickW(r, [['active', 93], ['pending', 4], ['suspended', 2], ['revoked', 1]]), created: ago(300, 1.3), lastSeen: ago(30, 2), lang: r() < .3 ? 'Wolof' : 'Français', otpLocked: r() < .04, sessions: 1 + Math.floor(r() * 2), seed: Math.floor(r() * 1e6), events: [] }, o); p.events.push(ev(p.created, 'Inscription · consentement CDP recueilli', p.channel)); if (p.status === 'suspended') p.events.unshift(ev(ago(20), 'Compte suspendu', 'Usage frauduleux suspecté', 'amber')); if (p.status === 'revoked') p.events.unshift(ev(ago(20), 'Compte supprimé', 'Droit à l\'effacement (CDP)', 'red')); patients.push(p); return p; };
  mkPat({ name: 'Aïssatou B.', phone: '+221 77 ••• •• 09', channel: 'WhatsApp', profiles: 3, status: 'active', region: 'Dakar', lastSeen: new Date(TODAY - 9e5), otpLocked: false });
  mkPat({ name: 'Ibrahima S.', phone: '+221 76 ••• •• 87', channel: 'SMS', profiles: 1, status: 'active', region: 'Dakar', otpLocked: false });
  for (let i = 0; i < 1238; i++) { const sex = r() < .5 ? 'M' : 'F'; mkPat({ name: `${pick(r, sex === 'M' ? FIRST_M : FIRST_F)} ${pick(r, LAST)[0]}.` }); }

  // Ordonnances (registre pseudonymisé)
  const rx = [];
  const prescribers = doctors.filter(d => d.status !== 'pending');
  const phActive = pharmacies.filter(p => p.status === 'active');
  const byName = n => doctors.find(d => d.name === n);
  const mkRx = o => {
    const doc = o.doc || pickW(r, prescribers.map(d => [d, d.rx30 + 4]));
    const issued = o.issued || ago(150, 1.7), ctrl = o.ctrl ?? r() < .05, valid = ctrl ? 14 : 90;
    const expires = new Date(issued.getTime() + valid * 864e5), age = (TODAY - issued) / 864e5;
    let status = o.status;
    if (!status) status = age > valid ? pickW(r, [['completed', 72], ['expired', 22], ['revoked', 6]]) : pickW(r, [['active', age < 3 ? 60 : 22], ['partial', 22], ['completed', age < 1 ? 5 : 50], ['revoked', 3]]);
    const disp = o.disp ?? (status === 'completed' ? 1 + Math.floor(r() * 2) : status === 'partial' ? 1 + Math.floor(r() * 2) : status === 'expired' && r() < .3 ? 1 : 0);
    const x = { id: o.code || rxCode(r), doc: doc.name, docId: doc.id, estab: doc.estab, region: doc.region, patient: o.patient || 'PAT-••' + hex(4).toUpperCase(), lines: o.lines || 1 + Math.floor(Math.pow(r(), 1.5) * 4), ctrl, issued, expires, status, disp, child: o.child ?? r() < .2, hash: hex(16), pharmacies: o.pharmacies || Array.from({ length: disp }, () => pick(r, phActive).name), reason: o.reason || (status === 'revoked' ? pick(r, ['Erreur de posologie', 'Erreur de patient', 'Changement de traitement']) : null), seed: Math.floor(r() * 1e6), events: [] };
    x.code = x.id; rx.push(x); return x;
  };
  mkRx({ code: 'FDJ-78K2-9M4Q', doc: byName('Dr Mamadou Diallo'), issued: new Date(2026, 10, 9, 9, 30), status: 'partial', lines: 3, disp: 1, patient: 'PAT-••4F2A', pharmacies: ['Pharmacie de la Nation'], child: false });
  mkRx({ code: 'FDJ-55MB-8KQ1', doc: byName('Dr Aminata Sarr'), issued: new Date(2026, 10, 7, 10, 5), status: 'active', lines: 2, patient: 'PAT-••4F2A', child: true });
  mkRx({ code: 'FDJ-12AB-77QX', doc: byName('Dr Khady Sène'), issued: new Date(2026, 9, 2, 16, 10), status: 'completed', lines: 1, disp: 2, patient: 'PAT-••4F2A', pharmacies: ['Pharmacie Guigon', 'Pharmacie Thiaroye'] });
  mkRx({ code: 'FDJ-2Q8Z-MM31', doc: byName('Dr Mamadou Diallo'), issued: new Date(2026, 10, 5, 11, 40), status: 'revoked', lines: 1, reason: 'Erreur de posologie' });
  mkRx({ code: 'FDJ-31P7-K2D8', doc: byName('Dr Cheikh Gueye'), issued: new Date(2026, 9, 20, 15, 0), status: 'partial', lines: 2, disp: 1, pharmacies: ['Pharmacie de la Nation'] });
  mkRx({ code: 'FDJ-90LK-3TT2', doc: byName('Dr Mamadou Diallo'), issued: new Date(2026, 4, 14, 15, 20), status: 'expired', lines: 1, disp: 0 });
  for (let i = 0; i < 674; i++) mkRx({});
  rx.sort((a, b) => b.issued - a.issued);

  // Délivrances (y compris hors-ligne et conflits de synchronisation)
  const disp = [];
  const rxDone = rx.filter(x => x.disp > 0);
  for (let i = 0; i < 470; i++) {
    const x = pick(r, rxDone), ph = pick(r, phActive);
    const date = new Date(x.issued.getTime() + r() * Math.max(.05, Math.min(10, (TODAY - x.issued) / 864e5)) * 864e5);
    if (date > TODAY) continue;
    const offline = r() < .06;
    disp.push({ id: 'DLV-' + (50000 + i), date, code: x.code, pharmacy: ph.name, region: ph.region, pharmacist: ph.titulaire, type: x.status === 'partial' || r() < .22 ? 'partial' : 'total', units: 1 + Math.floor(Math.pow(r(), 1.6) * 5), subst: r() < .31, offline, sync: offline ? pickW(r, [['synced', 80], ['pending', 14], ['conflict', 6]]) : 'synced' });
  }
  const gg = pharmacies.find(p => p.name === 'Pharmacie Guigon');
  for (let i = 0; i < 4; i++) disp.push({ id: 'DLV-4999' + (5 + i), date: hAgo(25 - i * 5), code: pick(r, rxDone).code, pharmacy: gg.name, region: 'Dakar', pharmacist: gg.titulaire, type: 'total', units: 1 + i, subst: i === 1, offline: true, sync: 'pending' });
  disp.push({ id: 'DLV-49999', date: hAgo(.9), code: 'FDJ-12AB-77QX', pharmacy: gg.name, region: 'Dakar', pharmacist: gg.titulaire, type: 'partial', units: 1, subst: false, offline: true, sync: 'conflict', note: 'Ordonnance déjà clôturée à la Pharmacie Thiaroye (10:41) pendant la coupure réseau de la Pharmacie Guigon.' });
  disp.forEach(d => { if (d.sync === 'conflict' && !d.note) d.note = 'Solde insuffisant à la synchronisation : une autre officine a délivré entre-temps.'; });
  disp.sort((a, b) => b.date - a.date);

  // Incidents
  const INC_T = { replay: ['Tentative de rejeu', 'copy'], fake: ['QR falsifié détecté', 'seal-warning'], offline: ['Officine hors-ligne > 24 h', 'cloud-slash'], login: ['Connexions suspectes', 'user-focus'], sms: ['Échecs SMS en série', 'chat-circle-dots'], report: ['Signalement d\'un patient', 'megaphone'], key: ['Clé de signature compromise', 'key'], sync: ['Conflit de synchronisation', 'arrows-clockwise'] };
  const INC_D = { replay: 'Un même QR a été présenté dans deux officines. La seconde délivrance a été bloquée automatiquement.', fake: 'Signature invalide au scan : QR modifié, photocopié ou généré hors Fadju.', offline: 'Aucune synchronisation depuis plus de 24 h. Des délivrances sont en attente côté officine.', login: 'Plusieurs échecs OTP puis connexion depuis un nouvel appareil.', sms: 'Taux d\'échec anormal sur un opérateur : bascule automatique WhatsApp activée.', report: 'Le patient signale une délivrance qu\'il n\'a pas effectuée.', key: 'Le médecin déclare la perte de son téléphone (clé de signature).', sync: 'Délivrance hors-ligne en conflit avec une délivrance en ligne.' };
  const incidents = [];
  const mkInc = o => {
    const type = o.type || pickW(r, [['replay', 18], ['fake', 14], ['offline', 16], ['login', 10], ['sms', 10], ['report', 14], ['key', 3], ['sync', 15]]);
    const sev = o.sev || pickW(r, [['critical', 8], ['high', 25], ['medium', 45], ['low', 22]]), created = o.created || ago(45, 1.4);
    const status = o.status || ((TODAY - created) / 864e5 > 6 ? pickW(r, [['closed', 70], ['resolved', 25], ['progress', 5]]) : pickW(r, [['open', 35], ['progress', 35], ['resolved', 30]]));
    const entity = o.entity || (['replay', 'fake'].includes(type) ? pick(r, rx).code + ' · ' + pick(r, phActive).name : ['offline', 'sync'].includes(type) ? pick(r, phActive).name : ['login', 'key'].includes(type) ? pick(r, prescribers).name : type === 'sms' ? 'Opérateur ' + pick(r, ['Orange', 'Free', 'Expresso']) : 'PAT-••' + hex(4).toUpperCase());
    const assignee = o.assignee !== undefined ? o.assignee : status === 'open' ? null : pick(r, ADMIN_NAMES);
    const x = { id: 'INC-' + (1100 + incidents.length), type, title: INC_T[type][0], icon: INC_T[type][1], sev, status, created, assignee, entity, desc: o.desc || INC_D[type], log: [] };
    x.log.push(ev(created, 'Incident ouvert', ['replay', 'fake', 'offline', 'sync', 'sms'].includes(type) ? 'Détection automatique' : 'Signalement', 'red'));
    if (status !== 'open') x.log.unshift(ev(new Date(created.getTime() + 36e5 * (.3 + r() * 3)), 'Pris en charge', assignee, 'amber'));
    if (['resolved', 'closed'].includes(status)) x.log.unshift(ev(new Date(created.getTime() + 36e5 * (4 + r() * 30)), 'Résolu', pick(r, ['Action corrective appliquée', 'Professionnel contacté', 'Faux positif', 'Compte sécurisé']), ''));
    if (status === 'closed') x.log.unshift(ev(new Date(created.getTime() + 864e5 * 4), 'Clos', 'Aucune réouverture sous 72 h', 'grey'));
    incidents.push(x); return x;
  };
  mkInc({ type: 'replay', sev: 'critical', status: 'open', created: hAgo(1.6), entity: 'FDJ-12AB-77QX · Ph. Thiaroye → Ph. Pikine Icotaf', desc: 'Le même QR a été scanné dans 2 officines en 40 min. La 2ᵉ délivrance a été bloquée automatiquement.' });
  mkInc({ type: 'sync', sev: 'high', status: 'progress', created: hAgo(.8), entity: 'DLV-49999 · Pharmacie Guigon', assignee: 'Awa Kane' });
  mkInc({ type: 'offline', sev: 'medium', status: 'open', created: hAgo(2), entity: 'Pharmacie Guigon', desc: '12 délivrances en attente de synchronisation depuis 26 h.' });
  for (let i = 0; i < 33; i++) mkInc({});
  incidents.sort((a, b) => b.created - a.created);

  // Journal d'audit (chaîné)
  const AUD = { 'SIGNATURE': ['#7AC943', 'Médecin', 20], 'SCAN': ['#9BC3F5', 'Pharmacien', 22], 'DÉLIVRANCE': ['#7AC943', 'Pharmacien', 18], 'CONSULTATION': ['#cfe0cc', 'Patient', 16], 'OTP': ['#cfe0cc', 'Patient', 12], 'REJEU BLOQUÉ': ['#FF7A75', 'Système', 2], 'SYNCHRO': ['#F5C35B', 'Pharmacien', 3], 'RÉVOCATION': ['#FF7A75', 'Médecin', 2], 'KYC VALIDÉ': ['#7AC943', 'Admin', 2], 'EXPIRATION': ['#cfe0cc', 'Système', 3] };
  const audit = [];
  let t = TODAY.getTime() - 15000;
  for (let i = 0; i < 900; i++) {
    t -= (20 + r() * 380) * 1000;
    const action = pickW(r, Object.entries(AUD).map(([k, v]) => [k, v[2]])), [, actorType] = AUD[action];
    const actor = actorType === 'Médecin' ? pick(r, prescribers).name : actorType === 'Pharmacien' ? pick(r, phActive).name : actorType === 'Patient' ? 'PAT-••' + hex(4).toUpperCase() : actorType === 'Admin' ? pick(r, ADMIN_NAMES) : 'fadju-core';
    const entity = action === 'KYC VALIDÉ' ? pick(r, doctors).id : action === 'OTP' ? 'Session' : pick(r, rx).code;
    audit.push({ id: 'EVT-' + (900000 - i), ts: new Date(t), action, actorType, actor, entity, ip: actorType === 'Système' ? '10.0.•.•' : `41.${82 + Math.floor(r() * 10)}.•.•`, hash: hex(8) });
  }

  // Notifications SMS / WhatsApp
  const TPL = ['Nouvelle ordonnance', 'Code OTP', 'Rappel de solde', 'Ordonnance révoquée', 'Rappel de prise', 'Expiration proche'];
  const msgs = [];
  for (let i = 0; i < 560; i++) { const status = pickW(r, [['delivered', 60], ['read', 27], ['sent', 7], ['failed', 6]]), channel = pickW(r, [['WhatsApp', 62], ['SMS', 38]]); msgs.push({ id: 'MSG-' + (700000 + i), ts: new Date(TODAY - Math.pow(r(), 1.2) * 48 * 36e5), channel, to: maskPhone(r), tpl: pickW(r, TPL.map((x, k) => [x, [40, 30, 10, 2, 14, 4][k]])), status, op: pick(r, ['Orange', 'Free', 'Expresso']), err: status === 'failed' ? pick(r, ['Numéro injoignable', 'Opérateur indisponible', channel === 'WhatsApp' ? 'Pas de compte WhatsApp → bascule SMS' : 'Crédit SMS épuisé (passerelle)']) : null }); }
  msgs.sort((a, b) => b.ts - a.ts);

  // Demandes des personnes concernées (loi 2008-12, CDP)
  const cdp = [];
  for (let i = 0; i < 18; i++) { const received = ago(50, 1.2), age = (TODAY - received) / 864e5; cdp.push({ id: 'CDP-26-' + pad(140 - i, 4), type: pickW(r, [['Accès', 45], ['Rectification', 25], ['Opposition', 10], ['Effacement', 20]]), who: `${pick(r, FIRST_F.concat(FIRST_M))} ${pick(r, LAST)[0]}. · ${maskPhone(r)}`, received, deadline: new Date(received.getTime() + 30 * 864e5), status: age > 25 ? pickW(r, [['done', 85], ['rejected', 15]]) : pickW(r, [['received', 40], ['progress', 40], ['done', 20]]), channel: pick(r, ['Application', 'E-mail', 'Courrier']) }); }
  cdp.sort((a, b) => b.received - a.received);

  // Équipe d'administration
  const admins = [
    { id: 'ADM-1', name: 'Awa Kane', email: 'awa.kane@fadju.sn', role: 'Super-admin', mfa: true, last: new Date(TODAY - 2 * 6e4), status: 'active' },
    { id: 'ADM-2', name: 'Moustapha Ndiaye', email: 'm.ndiaye@fadju.sn', role: 'Agent KYC', mfa: true, last: hAgo(1.5), status: 'active' },
    { id: 'ADM-3', name: 'Ramatoulaye Diop', email: 'r.diop@fadju.sn', role: 'Agent KYC', mfa: true, last: hAgo(20), status: 'active' },
    { id: 'ADM-4', name: 'Babacar Seck', email: 'b.seck@fadju.sn', role: 'Support', mfa: true, last: hAgo(3), status: 'active' },
    { id: 'ADM-5', name: 'Dr Fatimata Ly', email: 'f.ly@fadju.sn', role: 'Pharmacien référent', mfa: true, last: hAgo(30), status: 'active' },
    { id: 'ADM-6', name: 'Ibou Thiam', email: 'audit@cabinet-thiam.sn', role: 'Auditeur', mfa: true, last: hAgo(200), status: 'active' },
    { id: 'ADM-7', name: 'Ndèye Coumba Fall', email: 'nc.fall@fadju.sn', role: 'Support', mfa: false, last: null, status: 'invited' },
  ];

  estabs.forEach(e => { const ds = doctors.filter(d => d.estab === e.name); e.doctors = ds.length; e.rx30 = ds.reduce((a, d) => a + d.rx30, 0); e.events.push(ev(e.since, 'Contrat signé', 'Formule ' + e.plan)); if (e.contract === 'unpaid') e.events.unshift(ev(ago(20), 'Facture impayée', 'Relance automatique envoyée', 'amber')); });

  return { estabs, doctors, pharmacies, patients, rx, disp, incidents, audit, msgs, cdp, admins, AUD, INC_T, seq: 0, pros: () => [...doctors, ...pharmacies] };
})();

/* ---------------------------------------------------------------------
   Navigation entre espaces
   --------------------------------------------------------------------- */
const VIEWS = ['landing', 'auth', 'patient', 'doctor', 'pharmacy', 'admin'];
const rendered = {};
function go(name, opts = {}) {
  if (!VIEWS.includes(name)) name = 'landing';
  $$('.view').forEach(v => v.classList.toggle('is-active', v.dataset.view === name));
  $$('#dock button').forEach(b => b.classList.toggle('is-active', b.dataset.go === name));
  if (!rendered[name] || opts.force) { INIT[name] && INIT[name](opts); rendered[name] = true; }
  else if (ON_ENTER[name]) ON_ENTER[name](opts);
  history.replaceState(null, '', '#' + name);
  window.scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (!g) return;
  e.preventDefault();
  const target = g.dataset.go;
  if (target === 'auth') { auth.reset(g.dataset.role, g.dataset.authMode); }
  go(target);
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = +e.key;
  if (i >= 1 && i <= 6) { if (VIEWS[i - 1] === 'auth') auth.reset(); go(VIEWS[i - 1]); }
  if (e.key === 'h' || e.key === 'H') toggleDock();
  if (e.key === 'Escape') { modal.close(); drawer.close(); }
});
function toggleDock() { $('#dock').classList.toggle('is-min'); $('#dockToggle').classList.toggle('is-min'); }
$('#dockToggle').addEventListener('click', toggleDock);

const INIT = {}, ON_ENTER = {};

/* Mascotte Fadjou : un seul dessin SVG, plusieurs humeurs (classes is-*) */
const MASC_NAME = 'Fadjou';
const masc = (moods = '', extra = '') => { const t = document.getElementById('mascTpl'); if (!t) return ''; return t.innerHTML.replace('class="masc"', `class="masc ${moods.split(' ').filter(Boolean).map(m => 'is-' + m).join(' ')} ${extra}"`); };
const confetti = (n = 22) => `<div class="confetti">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#3FA535', '#7AC943', '#E5322D', '#E89B0C', '#0F1F14'][i % 5]};animation-delay:${(i * .13) % 1.8}s"></i>`).join('')}</div>`;
(() => { const slot = document.getElementById('ctaMasc'); if (slot) slot.insertAdjacentHTML('afterbegin', masc('wave')); })();

/* =====================================================================
   1. VITRINE
   ===================================================================== */
INIT.landing = () => {};
(function landing() {
  hydrate();
  // Nav au scroll
  const nav = $('#lnav');
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 10), { passive: true });

  // Mot rotatif
  const words = ['lisible.', 'vérifiée.', 'sur WhatsApp.', 'infalsifiable.', 'jamais perdue.'];
  let wi = 0;
  const rot = $('#rotator');
  setInterval(() => {
    const w = $('.word', rot); w.classList.add('out');
    setTimeout(() => { wi = (wi + 1) % words.length; w.textContent = words[wi]; w.classList.remove('out'); w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; }, 330);
  }, 2600);

  // Scènes du téléphone
  const scenes = $$('#heroPhone .scene'), dots = $$('#sceneDots span');
  let si = 0;
  const showScene = i => { scenes.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
  setInterval(() => { si = (si + 1) % scenes.length; showScene(si); }, 3400);
  dots.forEach((d, k) => d.addEventListener('click', () => { si = k; showScene(k); }));

  // Marquee : duplication pour boucle infinie
  const mq = $('#marquee'); mq.innerHTML += mq.innerHTML;

  // Avant / Après
  const ba = $('#ba'), after = $('#baAfter'), handle = $('#baHandle');
  let dragging = false;
  const setBA = pct => { pct = Math.max(4, Math.min(96, pct)); after.style.clipPath = `inset(0 0 0 ${pct}%)`; handle.style.left = pct + '%'; };
  const fromEvent = e => { const r = ba.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; setBA(x / r.width * 100); };
  ba.addEventListener('pointerdown', e => { dragging = true; ba.setPointerCapture(e.pointerId); fromEvent(e); });
  ba.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  ba.addEventListener('pointerup', () => dragging = false);
  ba.addEventListener('pointercancel', () => dragging = false);
  let baDemoDone = false;
  const baDemo = () => {
    if (baDemoDone) return; baDemoDone = true;
    let t = 0; const id = setInterval(() => { t += 1; setBA(50 + Math.sin(t / 9) * 26); if (t > 56 || dragging) { clearInterval(id); if (!dragging) setBA(50); } }, 16);
  };

  // Grille de personnes (1 sur 20)
  $('#people').innerHTML = Array.from({ length: 20 }, (_, i) => `<i class="ph-fill ph-person${i === 13 ? ' bad' : ''}"></i>`).join('');

  // Compteurs
  const count = el => {
    const to = +el.dataset.to, dur = 1400, t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // Révélation au scroll
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in-view');
    if (en.target.id === 'ba') baDemo();
    $$('.count', en.target).forEach(c => { if (!c.dataset.done) { c.dataset.done = 1; count(c); } });
    io.unobserve(en.target);
  }), { threshold: .18 });
  $$('.rv, #stats, .tile, #journey').forEach(el => io.observe(el));

  // Formulaire CTA
  $('#ctaForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#ctaPhone').value.trim();
    auth.reset('patient');
    if (v) $('#authPhone').value = v;
    go('auth');
    auth.setStep(v ? 2 : 1);
  });
})();

/* =====================================================================
   2. INSCRIPTION / CONNEXION
   ===================================================================== */
const auth = (() => {
  const st = { step: 0, role: 'patient', mode: 'signup', ch: 'SMS', timer: null };
  const ROLE_TARGET = { patient: 'patient', doctor: 'doctor', pharmacist: 'pharmacy' };

  function setStep(n) {
    st.step = n;
    $$('#view-auth .step').forEach(s => s.classList.toggle('on', +s.dataset.step === n));
    $$('#stepsBar span').forEach((b, i) => b.classList.toggle('done', i < n || n === 4));
    if (n === 2) startOtp();
    if (n === 3) renderProfile();
    if (n === 4) renderDone();
    if (n === 10) proRender();
    if (n === 11) proLoginRender();
    $('#stepsBar').style.display = n >= 10 ? 'none' : '';
    $('.auth-side .quote').textContent = n >= 10 ? 'Vos documents vérifiés par Fadju, puis un identifiant et votre code PIN. Rien d’autre à retenir.' : 'Un numéro de téléphone, un code reçu par SMS. C’est tout.';
    $('#loginKind').style.display = st.mode === 'login' && n === 1 ? '' : 'none';
    $('#otpPhone').textContent = '+221 ' + $('#authPhone').value;
    $('#otpCh').textContent = st.ch;
    $('#phoneTitle').textContent = st.mode === 'login' ? 'Content de vous revoir' : 'Votre numéro';
  }
  function reset(role, mode) {
    st.role = role || 'patient'; st.mode = mode || 'signup';
    $$('#rolePick .role-opt').forEach(b => b.classList.toggle('on', b.dataset.role === st.role));
    $('#authSwitch').innerHTML = st.mode === 'login'
      ? `Pas encore de compte ? <a style="color:var(--green);font-weight:700;cursor:pointer" data-auth-mode="signup">S'inscrire</a>`
      : `Déjà inscrit ? <a style="color:var(--green);font-weight:700;cursor:pointer" data-auth-mode="login">Se connecter</a>`;
    setStep(st.mode === 'login' ? (st.role === 'patient' ? 1 : 11) : 0);
  }

  $('#rolePick').addEventListener('click', e => {
    const b = e.target.closest('.role-opt'); if (!b) return;
    st.role = b.dataset.role;
    $$('#rolePick .role-opt').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#channel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.ch = b.dataset.ch; $$('#channel button').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#authSwitch').addEventListener('click', e => { const a = e.target.closest('[data-auth-mode]'); if (a) reset(st.role, a.dataset.authMode); });
  $('#view-auth').addEventListener('click', e => {
    if (e.target.closest('[data-next]')) {
      if (st.step === 0 && st.role !== 'patient') return proStart();
      if (st.step === 1) toast(`Code envoyé par ${st.ch}`, '+221 ' + $('#authPhone').value, 'green', 'paper-plane-tilt');
      if (st.step === 2 && st.mode === 'login') { toast('Connexion réussie', 'Bon retour sur Fadju'); go(ROLE_TARGET[st.role]); return; }
      if (st.step === 3 && st.role === 'patient' && $('#pFirst') && !$('#pFirst').value.trim()) { $('#pFirst').focus(); $('#pFirst').classList.add('shake'); setTimeout(() => $('#pFirst').classList.remove('shake'), 500); return; }
      setStep(st.step + 1);
    }
    if (e.target.closest('[data-prev]')) setStep(Math.max(0, st.step - 1));
  });

  // OTP
  const boxes = $$('#otp input');
  function startOtp() {
    boxes.forEach(b => { b.value = ''; b.classList.remove('filled'); });
    $('#otpNext').disabled = true;
    setTimeout(() => boxes[0].focus(), 100);
    clearInterval(st.timer); let s = 45;
    st.timer = setInterval(() => { s--; $('#otpTimer').textContent = `0:${String(Math.max(s, 0)).padStart(2, '0')}`; if (s <= 0) { clearInterval(st.timer); $('#otpTimer').textContent = 'maintenant'; } }, 1000);
  }
  const checkOtp = () => {
    const full = boxes.every(b => b.value);
    $('#otpNext').disabled = !full;
    if (full) setTimeout(() => { if (st.step === 2) $('#otpNext').click(); }, 450);
  };
  boxes.forEach((b, i) => {
    b.addEventListener('input', () => {
      b.value = b.value.replace(/\D/g, '').slice(-1);
      b.classList.toggle('filled', !!b.value);
      if (b.value && boxes[i + 1]) boxes[i + 1].focus();
      checkOtp();
    });
    b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
    b.addEventListener('paste', e => {
      e.preventDefault();
      const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
      d.split('').forEach((c, k) => { boxes[k].value = c; boxes[k].classList.add('filled'); });
      checkOtp();
    });
  });
  $('#otpDemo').addEventListener('click', () => {
    '482913'.split('').forEach((c, k) => setTimeout(() => { boxes[k].value = c; boxes[k].classList.add('filled'); if (k === 5) checkOtp(); }, k * 110));
  });

  // Profil selon rôle
  function renderProfile() {
    const el = $('#stepProfile');
    const chipsJs = `onclick="this.classList.toggle('on')"`;
    let body = '';
    if (st.role === 'patient') {
      body = `
        <h1>Faisons connaissance</h1>
        <p class="sub">Ces infos aident votre médecin à vous protéger.</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px">
          <div class="field"><label>Prénom</label><input class="input" id="pFirst" value="Aïssatou"></div>
          <div class="field"><label>Nom</label><input class="input" value="Ba"></div>
        </div>
        <div class="field" style="margin-top:14px"><label>Date de naissance</label><input class="input" type="date" value="1994-03-12"></div>
        <div class="field" style="margin-top:18px"><label>Allergies connues</label>
          <div class="chips-pick">
            <button class="on red" ${chipsJs}><i class="ph-bold ph-warning"></i>Pénicilline</button>
            <button ${chipsJs}>Aspirine</button><button ${chipsJs}>Sulfamides</button><button ${chipsJs}>Iode</button><button ${chipsJs}><i class="ph-bold ph-plus"></i>Autre</button>
          </div>
        </div>
        <div class="field" style="margin-top:18px"><label>Groupe sanguin</label>
          <div class="chips-pick" id="bloodPick">${['A+', 'A−', 'B+', 'B−', 'AB+', 'O+', 'O−', 'Je ne sais pas'].map(g => `<button class="${g === 'O+' ? 'on' : ''}">${g}</button>`).join('')}</div>
        </div>
        <div class="toggle-row" style="margin-top:18px">
          <div><b>J'ai des personnes à charge</b><small>Enfants, parents âgés…</small></div>
          <label class="switch"><input type="checkbox" checked><span></span></label>
        </div>`;
    } else {
      const doc = st.role === 'doctor';
      body = `
        <h1>${doc ? 'Votre exercice' : 'Votre officine'}</h1>
        <p class="sub">Vérifié auprès de ${doc ? "l'Ordre des Médecins (ONMS)" : "l'Ordre des Pharmaciens (ONPS)"}.</p>
        <div class="field"><label>${doc ? 'Nom complet' : "Nom de l'officine"}</label><input class="input" value="${doc ? 'Dr Ousmane Fall' : 'Pharmacie Keur Massar'}"></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:14px">
          <div class="field"><label>N° ${doc ? 'ONMS' : 'ONPS'}</label><input class="input mono" value="${doc ? '5521' : '0398'}"></div>
          <div class="field"><label>${doc ? 'Spécialité' : 'Titulaire'}</label>${doc
            ? `<select class="input"><option>Médecine générale</option><option>Pédiatrie</option><option>Gynécologie</option><option>Cardiologie</option></select>`
            : `<input class="input" value="Dr Ndèye Faye">`}</div>
        </div>
        <div class="field" style="margin-top:14px"><label>${doc ? "Lieu d'exercice" : 'Adresse'}</label><input class="input" value="${doc ? 'Clinique du Point E, Dakar' : 'Keur Massar, Rond-point Jaxaay'}"></div>
        <div class="field" style="margin-top:18px"><label>${doc ? 'Carte professionnelle' : "Autorisation d'ouverture"}</label>
          <div class="dropzone" onclick="this.classList.add('ok'); this.querySelector('b').textContent='document_ordre.pdf'; this.querySelector('small').textContent='1,2 Mo · prêt à envoyer'; this.querySelector('.di').innerHTML='<i class=&quot;ph-fill ph-check-circle&quot;></i>'">
            <div class="di"><i class="ph-duotone ph-upload-simple"></i></div>
            <div><b style="font-size:14.5px; display:block">Déposer un fichier</b><small style="color:var(--muted)">PDF ou photo · 5 Mo max</small></div>
          </div>
        </div>`;
    }
    html(el, body + `<button class="btn btn-primary btn-lg btn-block" style="margin-top:28px" data-next>${st.role === 'patient' ? 'Terminer' : 'Envoyer mon dossier'} <i class="ph-bold ph-arrow-right"></i></button>`);
    $('#bloodPick')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#bloodPick button').forEach(x => x.classList.toggle('on', x === b)); });
  }
  function renderDone() {
    const el = $('#stepDone');
    if (st.role === 'patient') {
      const name = ($('#pFirst')?.value || 'Aïssatou').trim();
      html(el, `
        <div class="success-burst"><div class="ring"></div><div class="core"><i class="ph-bold ph-check"></i></div></div>
        <h1>Bienvenue ${name} !</h1>
        <p class="sub">Votre espace est prêt. Vos prochaines ordonnances arriveront ici automatiquement.</p>
        <button class="btn btn-primary btn-lg btn-block" data-go="patient">Découvrir mon espace <i class="ph-bold ph-arrow-right"></i></button>`);
    } else {
      html(el, `
        <div class="success-burst"><div class="ring" style="border-color:var(--amber)"></div><div class="core" style="background:var(--ink); color:var(--lime)"><i class="ph-duotone ph-hourglass-medium"></i></div></div>
        <h1>Dossier envoyé</h1>
        <p class="sub">On vérifie votre inscription à l'Ordre. Vous serez prévenu par SMS.</p>
        <div class="kyc-steps">
          <div class="ks done"><span class="b"><i class="ph-bold ph-check"></i></span><div><b>Compte créé</b><small>Numéro vérifié par OTP</small></div></div>
          <div class="ks now"><span class="b"><i class="ph-bold ph-magnifying-glass"></i></span><div><b>Vérification ${st.role === 'doctor' ? 'ONMS' : 'ONPS'}</b><small>En cours · généralement sous 24 h</small></div></div>
          <div class="ks"><span class="b"><i class="ph-bold ph-key"></i></span><div><b>Activation & clé de signature</b><small>Remise sécurisée</small></div></div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-go="${ROLE_TARGET[st.role]}">Explorer en mode démo <i class="ph-bold ph-arrow-right"></i></button>
        <button class="btn btn-ghost btn-block" style="margin-top:10px; border:0" data-go="admin" data-admin-page="kyc">Voir ce dossier côté admin</button>`);
    }
  }

  /* ---------- Parcours professionnel : identité → documents → connexion → envoi → validation → 1re connexion → PIN ---------- */
  const PRO = { s: 0, docs: {}, ch: 'SMS', user: '', phone: '77 612 45 30', tmp: '739214', ref: 'KYC-26-0412', id: {}, pin: '' };
  const isDocR = () => st.role === 'doctor';
  const PRO_DOCS = () => isDocR()
    ? [['cni', "Pièce d'identité", 'CNI ou passeport, recto et verso', 'identification-card', true], ['diploma', 'Diplôme de docteur en médecine', 'Copie lisible du diplôme', 'graduation-cap', true], ['card', 'Carte professionnelle ONMS', 'En cours de validité', 'identification-badge', true], ['letter', 'Lettre de recommandation', "De la clinique ou de l'hôpital où vous exercez", 'envelope-simple-open', false]]
    : [['cni', "Pièce d'identité du titulaire", 'CNI ou passeport, recto et verso', 'identification-card', true], ['diploma', 'Diplôme de pharmacien', 'Copie lisible du diplôme', 'graduation-cap', true], ['card', 'Carte professionnelle ONPS', 'En cours de validité', 'identification-badge', true], ['licence', "Autorisation d'ouverture", "Licence d'exploitation de l'officine", 'storefront', true], ['letter', 'Lettre de recommandation', "De l'Ordre régional ou d'un confrère titulaire", 'envelope-simple-open', false]];
  const FILES = { cni: 'cni_recto_verso.pdf', diploma: 'diplome.pdf', card: 'carte_ordre.jpg', licence: 'licence_officine.pdf', letter: 'lettre_recommandation.pdf' };
  const slug = s => norm(s).replace(/[^a-z]+/g, '');
  const suggestUser = () => isDocR() ? `dr.${slug(PRO.id.first || 'o')[0]}${slug(PRO.id.last || 'fall')}` : `ph.${slug(PRO.id.name || 'officine').replace(/^pharmacie/, '').slice(0, 12) || 'officine'}`;
  const TAKEN = ['dr.mdiallo', 'ph.fsow', 'dr.ksene', 'admin', 'fadju'];
  const userState = u => !/^[a-z0-9.]{4,20}$/.test(u) ? ['bad', 'Lettres minuscules, chiffres et points · 4 à 20 caractères'] : TAKEN.includes(u) ? ['bad', 'Déjà utilisé, essayez une variante'] : ['ok', 'Disponible'];
  const boxesHTML = (id, n, cls = '') => `<div class="otp ${cls}" id="${id}">${Array.from({ length: n }, () => `<input maxlength="1" inputmode="numeric" ${cls.includes('pin') ? 'type="password"' : ''}>`).join('')}</div>`;
  const boxVal = id => $$(`#${id} input`).map(i => i.value).join('');
  const fillBoxes = (id, v) => $$(`#${id} input`).forEach((b, k) => { b.value = v[k] || ''; b.classList.toggle('filled', !!b.value); });
  function bindBoxes(id) {
    const bx = $$(`#${id} input`);
    bx.forEach((b, i) => {
      b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, '').slice(-1); b.classList.toggle('filled', !!b.value); if (b.value && bx[i + 1]) bx[i + 1].focus(); });
      b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && bx[i - 1]) bx[i - 1].focus(); });
    });
  }
  const shake = el => { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); };

  function proRender() {
    const s = PRO.s, doc = isDocR(), ord = doc ? 'ONMS' : 'ONPS', req = PRO_DOCS().filter(d => d[4]), okReq = req.filter(d => PRO.docs[d[0]]).length;
    const bar = s <= 3 ? `<div class="pro-steps">${['Identité', 'Documents', 'Connexion', 'Envoi'].map((l, i) => `<div class="${i < s ? 'done' : i === s ? 'on' : ''}"><span>${i < s ? '<i class="ph-bold ph-check"></i>' : i + 1}</span>${l}</div>`).join('')}</div>` : '';
    const back = `<button class="btn btn-ghost btn-block" style="margin-top:10px;border:0" data-pro="back">Retour</button>`;
    let h = '';
    if (s === 0) h = `<h1>${doc ? 'Votre exercice' : 'Votre officine'}</h1><p class="sub">Ces informations seront vérifiées auprès de ${doc ? "l'Ordre des Médecins (ONMS)" : "l'Ordre des Pharmaciens (ONPS)"}.</p>
      <div class="form-grid">${doc ? `
        <div class="field"><label>Prénom</label><input class="input" data-id="first" value="${PRO.id.first ?? 'Ousmane'}"></div>
        <div class="field"><label>Nom</label><input class="input" data-id="last" value="${PRO.id.last ?? 'Fall'}"></div>
        <div class="field"><label>N° d'inscription ONMS</label><input class="input mono" data-id="num" value="${PRO.id.num ?? '5521'}"></div>
        <div class="field"><label>Spécialité</label><select class="input" data-id="spec">${SPECS.map(x => `<option ${x === (PRO.id.spec || 'Médecine générale') ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="field full"><label>Établissement principal</label><select class="input" data-id="estab">${['Clinique du Point E', ...DB.estabs.map(e => e.name).filter(n => n !== 'Clinique du Point E'), 'Cabinet privé (hors liste)'].map(x => `<option ${x === PRO.id.estab ? 'selected' : ''}>${x}</option>`).join('')}</select><span class="hint">C'est cet établissement qui peut signer votre lettre de recommandation</span></div>`
      : `
        <div class="field full"><label>Nom de l'officine</label><input class="input" data-id="name" value="${PRO.id.name ?? 'Pharmacie Keur Massar'}"></div>
        <div class="field"><label>Prénom du titulaire</label><input class="input" data-id="first" value="${PRO.id.first ?? 'Ndèye'}"></div>
        <div class="field"><label>Nom du titulaire</label><input class="input" data-id="last" value="${PRO.id.last ?? 'Faye'}"></div>
        <div class="field"><label>N° d'inscription ONPS</label><input class="input mono" data-id="num" value="${PRO.id.num ?? '0398'}"></div>
        <div class="field"><label>Région</label><select class="input" data-id="region">${REGIONS.map(x => `<option ${x === (PRO.id.region || 'Dakar') ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="field full"><label>Adresse</label><input class="input" data-id="addr" value="${PRO.id.addr ?? 'Keur Massar, Rond-point Jaxaay'}"></div>`}</div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:28px" data-pro="next">Continuer <i class="ph-bold ph-arrow-right"></i></button>${back}`;
    if (s === 1) h = `<h1>Vos documents</h1><p class="sub">Photos ou PDF lisibles, 5 Mo maximum chacun. Ils ne sont visibles que par l'équipe de vérification Fadju.</p>
      <div class="up-list">${PRO_DOCS().map(([k, t, sub, ic, r]) => { const ok = PRO.docs[k]; return `<div class="up-row ${ok ? 'ok' : ''}"><span class="ui"><i class="ph-${ok ? 'fill ph-check-circle' : 'duotone ph-' + ic}"></i></span><div class="ut"><b>${t}</b><small>${ok ? FILES[k] + ' · ajouté' : sub}</small></div><span class="tag ${r ? 'req' : 'opt'}">${r ? 'Obligatoire' : 'Facultatif'}</span>${ok ? `<button class="ra danger" data-pro-rm="${k}" title="Retirer"><i class="ph-bold ph-x"></i></button>` : `<button class="btn btn-ghost btn-xs" data-pro-up="${k}"><i class="ph-bold ph-upload-simple"></i>Ajouter</button>`}</div>`; }).join('')}</div>
      <div class="up-foot"><span><b>${okReq}/${req.length}</b> documents obligatoires</span><button class="chip chip-green" data-pro-fill style="cursor:pointer"><i class="ph-bold ph-magic-wand"></i>Tout ajouter (démo)</button></div>
      ${!PRO.docs.letter ? `<div class="alert alert-green" style="margin-top:14px"><i class="ph-duotone ph-lightning"></i><div><b>Conseil</b>Avec une lettre de recommandation, votre dossier est en général validé plus vite.</div></div>` : ''}
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:22px" data-pro="next" ${okReq < req.length ? 'disabled' : ''}>Continuer <i class="ph-bold ph-arrow-right"></i></button>${back}`;
    if (s === 2) { const [us, um] = userState(PRO.user); h = `<h1>Vos accès</h1><p class="sub">Choisissez votre identifiant et où recevoir votre code d'accès.</p>
      <div class="field"><label>Nom d'utilisateur</label><div class="input-group"><span class="addon"><i class="ph-bold ph-at"></i></span><input id="proUser" value="${esc(PRO.user)}" autocomplete="off" spellcheck="false"></div><span class="uname ${us}" id="proUserSt"><i class="ph-bold ph-${us === 'ok' ? 'check-circle' : 'warning-circle'}"></i>${um}</span></div>
      <div class="field" style="margin-top:16px"><label>Téléphone portable</label><div class="input-group"><span class="addon">🇸🇳 +221</span><input type="tel" id="proPhone" value="${PRO.phone}" inputmode="tel"></div></div>
      <label style="font-size:13px;font-weight:700;display:block;margin-top:16px">Recevoir mon code d'accès par</label>
      <div class="channel" id="proCh" style="margin-top:8px"><button class="${PRO.ch === 'SMS' ? 'on' : ''}" data-pro-ch="SMS"><i class="ph-duotone ph-chat-text"></i>SMS</button><button class="${PRO.ch === 'WhatsApp' ? 'on' : ''}" data-pro-ch="WhatsApp"><i class="ph-duotone ph-whatsapp-logo"></i>WhatsApp</button></div>
      <div class="alert alert-blue" style="margin-top:16px"><i class="ph-duotone ph-info"></i><div><b>Rien n'est envoyé maintenant</b>Votre code d'accès provisoire arrivera sur ce numéro dès que votre dossier aura été validé.</div></div>
      <label class="certify"><input type="checkbox" class="ck" id="proCert" ${PRO.cert ? 'checked' : ''}><span>Je certifie que les informations et documents fournis sont exacts. Une fausse déclaration entraîne le refus définitif du compte.</span></label>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:22px" data-pro="next">Continuer <i class="ph-bold ph-arrow-right"></i></button>${back}`; }
    if (s === 3) h = `<h1>Vérifiez et envoyez</h1><p class="sub">Vous pourrez encore compléter votre dossier si l'équipe Fadju vous le demande.</p>
      <div class="recap">
        <div class="rc-h"><b>${doc ? 'Exercice' : 'Officine'}</b><button data-pro-go="0">Modifier</button></div>
        ${kv(doc ? [['Nom', `Dr ${esc(PRO.id.first)} ${esc(PRO.id.last)}`], ['N° ONMS', `<span class="mono">${esc(PRO.id.num)}</span>`], ['Spécialité', esc(PRO.id.spec)], ['Établissement', esc(PRO.id.estab)]] : [['Officine', esc(PRO.id.name)], ['Titulaire', `Dr ${esc(PRO.id.first)} ${esc(PRO.id.last)}`], ['N° ONPS', `<span class="mono">${esc(PRO.id.num)}</span>`], ['Région', esc(PRO.id.region)]])}
        <div class="rc-h"><b>Documents</b><button data-pro-go="1">Modifier</button></div>
        <div class="rc-docs">${PRO_DOCS().map(([k, t, , , r]) => `<span class="${PRO.docs[k] ? 'ok' : r ? 'miss' : 'none'}"><i class="ph-bold ph-${PRO.docs[k] ? 'check' : 'minus'}"></i>${t}${!r && !PRO.docs[k] ? ' (non fourni)' : ''}</span>`).join('')}</div>
        <div class="rc-h"><b>Accès</b><button data-pro-go="2">Modifier</button></div>
        ${kv([["Nom d'utilisateur", `<span class="mono">${esc(PRO.user)}</span>`], ['Code envoyé par', `${PRO.ch} · +221 ${esc(PRO.phone)}`]])}
      </div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:22px" data-pro="send"><i class="ph-bold ph-paper-plane-tilt"></i>Envoyer mon dossier</button>${back}`;
    if (s === 4) h = `<div style="text-align:center"><div class="success-burst"><div class="ring" style="border-color:var(--amber)"></div><div class="core" style="background:var(--ink);color:var(--lime)"><i class="ph-duotone ph-hourglass-medium"></i></div></div>
      <h1>Dossier envoyé</h1><p class="sub">Référence <b class="mono">${PRO.ref}</b>. Nous vérifions vos documents auprès de l'${ord}.</p></div>
      <div class="kyc-steps">
        <div class="ks done"><span class="b"><i class="ph-bold ph-check"></i></span><div><b>Dossier reçu</b><small>${Object.keys(PRO.docs).length} documents · identifiant <span class="mono">${esc(PRO.user)}</span> réservé</small></div></div>
        <div class="ks now"><span class="b"><i class="ph-bold ph-magnifying-glass"></i></span><div><b>Vérification par Fadju</b><small>Contrôle des pièces et du n° ${ord} · sous 48 h</small></div></div>
        <div class="ks"><span class="b"><i class="ph-bold ph-${PRO.ch === 'SMS' ? 'chat-text' : 'whatsapp-logo'}"></i></span><div><b>Réception du code d'accès</b><small>Par ${PRO.ch} au +221 ${esc(PRO.phone)}</small></div></div>
        <div class="ks"><span class="b"><i class="ph-bold ph-password"></i></span><div><b>Première connexion</b><small>Identifiant + code reçu, puis choix de votre code PIN</small></div></div>
      </div>
      <button class="btn btn-primary btn-lg btn-block" data-pro="validate"><i class="ph-bold ph-seal-check"></i>Simuler la validation par l'admin</button>
      <button class="btn btn-ghost btn-block" style="margin-top:10px;border:0" data-go="admin" data-admin-page="kyc">Voir les dossiers côté admin</button>`;
    if (s === 5) h = `<h1>Dossier validé</h1><p class="sub">Le professionnel reçoit ce message sur son téléphone :</p>
      <div class="msg-prev ${PRO.ch === 'WhatsApp' ? 'wa' : 'sms'}"><div class="mp-top"><i class="ph-${PRO.ch === 'WhatsApp' ? 'fill ph-whatsapp-logo' : 'duotone ph-chat-text'}"></i>${PRO.ch} · Fadju<span>maintenant</span></div>
        <div class="mp-b">Bonjour ${doc ? 'Dr ' + esc(PRO.id.last) : esc(PRO.id.first)}, votre compte Fadju est <b>validé</b>.<br><br>Identifiant : <b class="mono">${esc(PRO.user)}</b><br>Code d'accès provisoire : <b class="mono">${PRO.tmp.slice(0, 3)} ${PRO.tmp.slice(3)}</b><br><br>Valable 48 h. Connectez-vous sur fadju.sn/pro. Ne partagez jamais ce code.</div></div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:24px" data-pro="next">Me connecter <i class="ph-bold ph-arrow-right"></i></button>`;
    if (s === 6) h = `<span class="chip chip-green"><i class="ph-bold ph-seal-check"></i>Compte validé</span><h1 style="margin-top:12px">Première connexion</h1><p class="sub">Utilisez votre identifiant et le code reçu par ${PRO.ch}.</p>
      <div class="field"><label>Nom d'utilisateur</label><div class="input-group"><span class="addon"><i class="ph-bold ph-at"></i></span><input id="flUser" value="${esc(PRO.user)}"></div></div>
      <label style="font-size:13px;font-weight:700;display:block;margin:18px 0 8px">Code d'accès provisoire</label>${boxesHTML('flCode', 6)}
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="chip chip-green" data-pro-demo="code" style="cursor:pointer"><i class="ph-bold ph-magic-wand"></i>Remplir (démo)</button></div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:20px" data-pro="login1">Se connecter</button>`;
    if (s === 7) h = `<h1>Choisissez votre code PIN</h1><p class="sub">4 chiffres, rien que pour vous. Il remplace le code provisoire et sert à vous connecter ${doc ? 'et à signer vos ordonnances' : 'et à valider vos délivrances'}.</p>
      <label style="font-size:13px;font-weight:700;display:block;margin-bottom:8px">Nouveau code PIN</label>${boxesHTML('pin1', 4, 'pin4')}
      <label style="font-size:13px;font-weight:700;display:block;margin:18px 0 8px">Confirmez le code PIN</label>${boxesHTML('pin2', 4, 'pin4')}
      <ul class="pin-rules"><li>Pas 4 chiffres identiques (1111)</li><li>Différent de votre code provisoire</li><li>Modifiable à tout moment dans « Mon compte »</li></ul>
      <div style="display:flex;justify-content:flex-end"><button class="chip chip-green" data-pro-demo="pin" style="cursor:pointer"><i class="ph-bold ph-magic-wand"></i>Remplir (démo : 1234)</button></div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:20px" data-pro="setpin"><i class="ph-bold ph-lock-key"></i>Activer mon compte</button>`;
    if (s === 8) h = `<div style="text-align:center"><div class="success-burst"><div class="ring"></div><div class="core"><i class="ph-bold ph-check"></i></div></div><h1>Compte activé</h1><p class="sub">Le code provisoire est désactivé. Désormais, vous vous connectez avec :</p></div>
      ${kv([["Nom d'utilisateur", `<span class="mono">${esc(PRO.user)}</span>`], ['Code PIN', '•••• (personnel)']])}
      <div class="alert alert-green" style="margin-top:14px"><i class="ph-duotone ph-shield-check"></i><div><b>Nouvel appareil ?</b>Un code de confirmation est aussi envoyé par ${PRO.ch} pour vérifier que c'est bien vous.</div></div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:22px" data-go="${ROLE_TARGET[st.role]}">Ouvrir mon espace <i class="ph-bold ph-arrow-right"></i></button>`;
    html($('#proFlow'), bar + h);
    if (s === 6) bindBoxes('flCode');
    if (s === 7) { bindBoxes('pin1'); bindBoxes('pin2'); }
  }
  function proReadId() { $$('#proFlow [data-id]').forEach(i => { PRO.id[i.dataset.id] = i.value.trim(); }); }
  function proStart() { PRO.s = 0; PRO.docs = {}; PRO.id = {}; PRO.user = ''; PRO.cert = false; setStep(10); }
  $('#proFlow').addEventListener('click', e => {
    const t = e.target; let a;
    if ((a = t.closest('[data-pro-up]'))) { PRO.docs[a.dataset.proUp] = true; toast('Document ajouté', FILES[a.dataset.proUp], 'green', 'file-arrow-up'); return proRender(); }
    if ((a = t.closest('[data-pro-rm]'))) { delete PRO.docs[a.dataset.proRm]; return proRender(); }
    if (t.closest('[data-pro-fill]')) { PRO_DOCS().forEach(d => PRO.docs[d[0]] = true); return proRender(); }
    if ((a = t.closest('[data-pro-ch]'))) { PRO.ch = a.dataset.proCh; $$('#proCh button').forEach(x => x.classList.toggle('on', x === a)); return; }
    if ((a = t.closest('[data-pro-go]'))) { PRO.s = +a.dataset.proGo; return proRender(); }
    if ((a = t.closest('[data-pro-demo]'))) { if (a.dataset.proDemo === 'code') fillBoxes('flCode', PRO.tmp); else { fillBoxes('pin1', '1234'); fillBoxes('pin2', '1234'); } return; }
    if (!(a = t.closest('[data-pro]'))) return;
    const act = a.dataset.pro;
    if (act === 'back') { if (PRO.s === 0) return setStep(0); PRO.s--; return proRender(); }
    if (act === 'next') {
      if (PRO.s === 0) { proReadId(); const miss = $$('#proFlow [data-id]').find(i => !i.value.trim()); if (miss) return shake(miss); if (!PRO.user) PRO.user = suggestUser(); }
      if (PRO.s === 2) {
        PRO.user = $('#proUser').value.trim().toLowerCase(); PRO.phone = $('#proPhone').value.trim(); PRO.cert = $('#proCert').checked;
        if (userState(PRO.user)[0] !== 'ok') { shake($('#proUser').closest('.input-group')); return; }
        if (!PRO.cert) { shake($('#proCert').closest('.certify')); return toast('Certification requise', 'Cochez la case pour continuer', 'amber', 'warning'); }
      }
      PRO.s++; return proRender();
    }
    if (act === 'send') { PRO.s = 4; toast('Dossier envoyé', 'Référence ' + PRO.ref, 'green', 'paper-plane-tilt'); return proRender(); }
    if (act === 'validate') { PRO.s = 5; toast(`${PRO.ch} reçu`, 'Identifiant + code d\'accès provisoire', 'green', PRO.ch === 'SMS' ? 'chat-text' : 'whatsapp-logo'); return proRender(); }
    if (act === 'login1') {
      if ($('#flUser').value.trim().toLowerCase() !== PRO.user) { shake($('#flUser').closest('.input-group')); return toast('Identifiant inconnu', 'Vérifiez le message reçu', 'red', 'x'); }
      if (boxVal('flCode') !== PRO.tmp) { shake($('#flCode')); return toast('Code incorrect', 'Il vous reste 4 essais', 'red', 'x'); }
      PRO.s = 7; return proRender();
    }
    if (act === 'setpin') {
      const p1 = boxVal('pin1'), p2 = boxVal('pin2');
      if (p1.length < 4) return shake($('#pin1'));
      if (/^(\d)\1{3}$/.test(p1)) { shake($('#pin1')); return toast('Code trop simple', 'Évitez 4 chiffres identiques', 'amber', 'warning'); }
      if (p1 !== p2) { shake($('#pin2')); return toast('Les deux codes sont différents', 'Ressaisissez la confirmation', 'red', 'x'); }
      PRO.s = 8; toast('Code PIN enregistré', 'Compte activé', 'green', 'lock-key'); return proRender();
    }
  });
  $('#proFlow').addEventListener('input', e => {
    if (e.target.id !== 'proUser') return;
    const v = e.target.value.toLowerCase(), [s, m] = userState(v), el = $('#proUserSt');
    el.className = 'uname ' + s; el.innerHTML = `<i class="ph-bold ph-${s === 'ok' ? 'check-circle' : 'warning-circle'}"></i>${m}`;
  });

  /* ---------- Connexion professionnelle : identifiant + code PIN ---------- */
  function proLoginRender() {
    const doc = st.role !== 'pharmacist';
    html($('#proLogin'), `<div class="seg-login"><button data-lk="patient">Patient</button><button class="on" data-lk="pro">Professionnel de santé</button></div>
      <h1>Connexion professionnelle</h1><p class="sub">Votre identifiant et votre code PIN personnel.</p>
      <div class="field"><label>Nom d'utilisateur</label><div class="input-group"><span class="addon"><i class="ph-bold ph-at"></i></span><input id="plUser" placeholder="dr.prenomnom" value="" autocomplete="off"></div></div>
      <label style="font-size:13px;font-weight:700;display:block;margin:18px 0 8px">Code PIN</label>${boxesHTML('plPin', 4, 'pin4')}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:14px"><a style="color:var(--green);font-weight:700;cursor:pointer" data-pl="forgot">Code PIN oublié ?</a><button class="chip chip-green" data-pl="demo" style="cursor:pointer"><i class="ph-bold ph-magic-wand"></i>Démo : ${doc ? 'dr.mdiallo' : 'ph.fsow'} · 1234</button></div>
      <button class="btn btn-primary btn-lg btn-block" style="margin-top:22px" data-pl="go">Se connecter</button>
      <p style="text-align:center;font-size:13.5px;color:var(--muted);margin-top:16px">Pas encore de compte ? <a style="color:var(--green);font-weight:700;cursor:pointer" data-pl="signup">Demander mon accès</a></p>`);
    bindBoxes('plPin');
  }
  $('#proLogin').addEventListener('click', e => {
    const a = e.target.closest('[data-pl]'); if (!a) return;
    const k = a.dataset.pl;
    if (k === 'demo') { $('#plUser').value = st.role === 'pharmacist' ? 'ph.fsow' : 'dr.mdiallo'; fillBoxes('plPin', '1234'); return; }
    if (k === 'forgot') return ask({ title: 'Code PIN oublié', text: 'Un code de réinitialisation est envoyé par SMS ou WhatsApp au numéro enregistré sur votre compte. Vous choisirez ensuite un nouveau code PIN.', icon: 'password', kind: 'green', extra: `<div class="field"><label>Nom d'utilisateur</label><input class="input" data-ask="u" value="${esc($('#plUser').value)}"></div>`, ok: 'Envoyer le code', okKind: 'btn-primary' }, () => toast('Code de réinitialisation envoyé', 'Au +221 77 ••• •• 30', 'green', 'paper-plane-tilt'));
    if (k === 'signup') { st.mode = 'signup'; if (st.role === 'patient') st.role = 'doctor'; reset(st.role, 'signup'); return; }
    if (k === 'go') {
      const u = $('#plUser').value.trim().toLowerCase();
      if (!u) return shake($('#plUser').closest('.input-group'));
      if (boxVal('plPin').length < 4) return shake($('#plPin'));
      if (boxVal('plPin') !== '1234') { shake($('#plPin')); return toast('Code PIN incorrect', '2 essais restants avant blocage temporaire', 'red', 'lock-key'); }
      toast('Connexion réussie', u, 'green', 'sign-in'); go(u.startsWith('ph.') ? 'pharmacy' : 'doctor');
    }
  });
  $('#view-auth').addEventListener('click', e => {
    const b = e.target.closest('[data-lk]'); if (!b) return;
    if (b.dataset.lk === 'pro') { if (st.role === 'patient') st.role = 'doctor'; setStep(11); } else { st.role = 'patient'; setStep(1); }
  });
  return { reset, setStep, st };
})();
INIT.auth = () => {};

/* =====================================================================
   2b. AGENDA PARTAGÉ — rendez-vous pris avec Fadjou ↔ agenda du médecin
   Consultations au cabinet uniquement (présentiel).
   ===================================================================== */
const S_RDV = { confirmed: ['chip-blue', 'Confirmé'], arrived: ['chip-amber', 'Patient arrivé'], inconsult: ['chip-green', 'En consultation'], done: ['chip-grey', 'Terminé'], cancelled: ['chip-red', 'Annulé'], noshow: ['chip-dark', 'Absent'] };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayWord = d => { const n = -dayDiff(d); return n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : n === -1 ? 'Hier' : fmtD(d); };
const AG = (() => {
  const at = (d, h, m = 0) => new Date(2026, 10, 9 + d, h, m);
  const T0 = Date.now(), now = () => new Date(TODAY.getTime() + (Date.now() - T0)); // horloge de démo (part du 9 nov. 11:20)
  const DOCS = {
    diallo: { name: 'Dr Mamadou Diallo', spec: 'Médecine générale', place: 'Cabinet de la Corniche', area: 'Fann', km: '1,2 km', fee: '10 000 FCFA', usual: true },
    ndiaye: { name: 'Dr Fatou Ndiaye', spec: 'Médecine générale', place: 'Centre médical du Point E', area: 'Point E', km: '2,1 km', fee: '8 000 FCFA' },
    sarr: { name: 'Dr Aminata Sarr', spec: 'Pédiatre', place: 'Clinique Les Mamelles', area: 'Ouakam', km: '3,4 km', fee: '15 000 FCFA', kids: true },
  };
  // Créneaux ouverts des confrères (ceux du Dr Diallo sont calculés depuis son agenda)
  const OTHER = { ndiaye: [at(0, 14), at(0, 18), at(1, 10), at(1, 11, 30)], sarr: [at(0, 16, 30), at(1, 8, 30), at(1, 10, 30)] };
  // Paramètres du médecin (modifiables dans « Mes disponibilités »). week[0] = dimanche.
  const WD = () => ({ on: true, r: [['08:00', '13:00'], ['15:00', '18:30']] });
  const cfg = { step: 30, fee: '10 000', lead: 1, fj: true,
    week: [{ on: false, r: [] }, WD(), WD(), WD(), WD(), WD(), { on: true, r: [['09:00', '12:00']] }],
    off: [{ id: 1, from: at(14, 0), to: at(16, 0), motif: 'Congrès de médecine interne · Saly' }] };
  const toMin = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + (b || 0); };
  const offOn = d => cfg.off.find(o => { const x = new Date(d).setHours(0, 0, 0, 0); return x >= +o.from && x <= +o.to; });
  const hoursOf = wd => cfg.week[wd].on && cfg.week[wd].r.length ? cfg.week[wd].r.map(r => r.join('–')).join(' · ') : 'Fermé';
  const key = d => `${d.getDate()}|${fmtT(d)}`;
  const closed = new Set([key(at(0, 17)), key(at(0, 17, 30))]);
  let seq = 2040;
  const F = (o) => Object.assign({ words: '', since: '', temp: '', flags: [], lead: '', when: '' }, o);
  const ap = o => { const a = Object.assign({ id: 'RDV-' + (seq++), doc: 'diallo', src: 'cabinet', status: 'confirmed', fiche: null, isNew: false, rx: null }, o); a.events = o.events || [[new Date(a.at.getTime() - (a.src === 'fadjou' ? 26 : 70) * 36e5), a.src === 'fadjou' ? 'Réservé avec Fadjou' : 'Réservé par le secrétariat', a.src === 'fadjou' ? 'Fiche de pré-consultation jointe' : 'Par téléphone']]; return a; };
  const list = [
    ap({ p: 'aissatou', at: at(0, 9, 30), status: 'done', src: 'fadjou', motif: 'Mal de gorge, fièvre', rx: 'FDJ-78K2-9M4Q', fiche: F({ at: at(-1, 21, 12), words: "J'ai très mal à la gorge, j'ai du mal à avaler et j'ai de la fièvre depuis hier.", sym: ['Mal de gorge', 'Fièvre'], since: 'Depuis hier', temp: '38 à 39 °C', lead: 'Angine ou infection de la gorge', when: "Aujourd'hui ou demain" }) }),
    ap({ p: 'moussa', at: at(0, 10), status: 'done', motif: 'Contrôle après paludisme' }),
    ap({ p: 'mame', at: at(0, 10, 30), status: 'inconsult', motif: 'Renouvellement traitement' }),
    ap({ p: 'ibrahima', at: at(0, 11), status: 'arrived', src: 'fadjou', motif: 'Douleurs lombaires', fiche: F({ at: at(-1, 8, 40), words: 'Mal au bas du dos depuis que j\'ai porté des sacs de riz samedi.', sym: ['Douleur au dos'], since: '2 à 3 jours', lead: 'Douleur musculaire (lumbago)', when: 'Dans les 48 h' }) }),
    ap({ p: 'g3', at: at(0, 11, 30), src: 'fadjou', motif: 'Toux, fièvre', fiche: F({ at: at(0, 7, 55), sym: ['Toux', 'Fièvre', 'Courbatures / fatigue'], since: '2 à 3 jours', temp: '38 à 39 °C', lead: 'Infection respiratoire (rhume, bronchite…)', when: "Aujourd'hui ou demain" }) }),
    ap({ p: 'g7', at: at(0, 12), motif: 'Vaccin de rappel' }),
    ap({ p: 'g11', at: at(0, 15), src: 'fadjou', motif: 'Diarrhée, mal au ventre', fiche: F({ at: at(0, 9, 2), words: 'Diarrhée depuis ce matin, mal au ventre.', sym: ['Diarrhée', 'Mal au ventre'], since: "Aujourd'hui", lead: 'Gastro-entérite ou infection digestive', when: "Aujourd'hui ou demain" }) }),
    ap({ p: 'g15', at: at(0, 16, 30), motif: 'Certificat médical' }),
    ap({ p: 'g20', at: at(1, 9), src: 'fadjou', motif: 'Boutons, démangeaisons', fiche: F({ at: at(0, 6, 48), sym: ['Boutons / démangeaisons'], since: "Plus d'une semaine", lead: 'Réaction de la peau ou allergie', when: 'Dans les 48 h' }) }),
    ap({ p: 'g22', at: at(1, 9, 30), motif: 'Bilan annuel' }),
    ap({ p: 'g5', at: at(1, 11), status: 'cancelled', motif: 'Maux de tête', src: 'fadjou' }),
  ];
  list.find(a => a.p === 'g5').events.unshift([at(-1, 19, 40), 'Annulé par le patient', 'Via l\'app Fadju', 'red']);
  // Historique des 2 dernières semaines + rendez-vous déjà pris pour la suite de la semaine
  (() => {
    const r = rng(91), keys = Object.keys(PATIENTS).filter(k => k[0] === 'g');
    const MOT = ['Fièvre, maux de tête', 'Toux', 'Contrôle tension', 'Mal au ventre', 'Renouvellement traitement', 'Certificat médical', 'Mal de gorge', 'Suivi diabète', 'Douleurs articulaires', 'Boutons, démangeaisons'];
    for (let d = -13; d <= 5; d++) {
      if (d === 0 || d === 1) continue;
      const day = at(d, 0); if (day.getDay() === 0) continue;
      const slots = day.getDay() === 6 ? [540, 570, 600, 660] : [480, 510, 540, 600, 660, 690, 900, 960, 1020];
      const used = new Set(), n = d > 1 ? 2 + Math.floor(r() * 3) : 3 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) {
        const t = pick(r, slots); if (used.has(t)) continue; used.add(t);
        const status = d > 1 ? pickW(r, [['confirmed', 92], ['cancelled', 8]]) : pickW(r, [['done', 80], ['noshow', 8], ['cancelled', 12]]), src = r() < .55 ? 'fadjou' : 'cabinet', motif = pick(r, MOT);
        const a = ap({ p: pick(r, keys), at: at(d, Math.floor(t / 60), t % 60), status, src, motif });
        if (src === 'fadjou') a.fiche = F({ at: new Date(+a.at - 20 * 36e5), sym: motif.split(', '), since: pick(r, ['Depuis hier', '2 à 3 jours', "Aujourd'hui"]), lead: "À préciser à l'examen", when: "Aujourd'hui ou demain" });
        if (status === 'noshow') a.events.unshift([a.at, 'Absent', 'Message envoyé pour reprendre rendez-vous', 'grey']);
        if (status === 'cancelled') a.events.unshift([new Date(+a.at - 5 * 36e5), 'Annulé par le patient', "Via l'app Fadju", 'red']);
        if (status === 'done') a.events.unshift([new Date(+a.at + 25 * 6e4), 'Consultation terminée', 'Dr Mamadou Diallo']);
        list.push(a);
      }
    }
  })();
  const notifs = [
    { at: at(0, 9, 2), kind: 'new', title: 'Nouveau rendez-vous avec Fadjou', appt: list[6].id, read: true },
    { at: at(0, 7, 55), kind: 'new', title: 'Nouveau rendez-vous avec Fadjou', appt: list[4].id, read: true },
    { at: at(-1, 19, 40), kind: 'cancel', title: 'Rendez-vous annulé par le patient', appt: list[10].id, read: true },
  ];

  function slotsOf(doc, day) {
    if (doc !== 'diallo') return (OTHER[doc] || []).filter(d => -dayDiff(d) === day).map(d => ({ at: d, state: 'free' }));
    const d0 = at(day, 0), w = cfg.week[d0.getDay()], times = new Set();
    if (w.on && !offOn(d0)) w.r.forEach(([a, b]) => { for (let t = toMin(a); t + cfg.step <= toMin(b); t += cfg.step) times.add(t); });
    list.forEach(x => { if (x.doc === doc && sameDay(x.at, d0) && x.status !== 'cancelled') times.add(x.at.getHours() * 60 + x.at.getMinutes()); });
    return [...times].sort((a, b) => a - b).map(t => {
      const d = at(day, Math.floor(t / 60), t % 60), ap = list.find(x => x.doc === doc && +x.at === +d && x.status !== 'cancelled');
      return { at: d, appt: ap, state: ap ? 'busy' : closed.has(key(d)) ? 'closed' : d <= TODAY ? 'past' : 'free' };
    });
  }
  // Fadjou ne propose que les créneaux libres, en respectant le délai choisi par le médecin
  const bookable = (doc, day) => doc === 'diallo' && !cfg.fj ? [] : slotsOf(doc, day).filter(s => s.state === 'free' && s.at - TODAY >= (doc === 'diallo' ? cfg.lead : 1) * 36e5).map(s => s.at);
  function add({ p, at: when, motif }) {
    const a = ap({ p, at: when, motif, src: 'cabinet', events: [[now(), 'Ajouté par le cabinet', 'Confirmation SMS / WhatsApp envoyée au patient']] });
    list.push(a); return a;
  }
  const get = id => list.find(a => a.id === id);
  function book({ p, doc, at: when, fiche }) {
    const a = ap({ p, doc, at: when, src: 'fadjou', motif: fiche.sym.slice(0, 2).join(', '), fiche, isNew: doc === 'diallo', events: [[now(), 'Rappel WhatsApp programmé', '1 h avant le rendez-vous'], [now(), 'Réservé avec Fadjou', 'Fiche de pré-consultation jointe']] });
    list.push(a);
    if (doc === 'diallo') notifs.unshift({ at: now(), kind: 'new', title: 'Nouveau rendez-vous avec Fadjou', appt: a.id, read: false, toasted: false });
    return a;
  }
  const unread = () => notifs.filter(n => !n.read).length;
  const household = ['aissatou', 'moussa', 'mame'];
  return { DOCS, list, notifs, closed, key, at, now, cfg, toMin, offOn, hoursOf, add, slotsOf, bookable, get, book, unread, household, jump: false };
})();

// lien « Voir côté médecin » : ouvrir directement l'agenda
document.addEventListener('click', e => { if (e.target.closest('[data-doc-agenda]')) AG.jump = true; }, true);

/* =====================================================================
   3. APP PATIENT
   ===================================================================== */
const pa = (() => {
  const st = { screen: 'home', member: 'aissatou', filter: 'Toutes', rx: 'rx1', reminders: { 0: true }, masc: true, greeted: false, lang: 'fr', rdvTab: 'up' };
  const MEMBERS = [
    { id: 'aissatou', label: 'Moi', ic: 'user', col: '#3FA535' },
    { id: 'moussa', label: 'Moussa', ic: 'baby', col: '#E89B0C' },
    { id: 'mame', label: 'Mame', ic: 'person-simple-walk', col: '#0F1F14' },
  ];
  const RX = {
    rx1: { who: 'aissatou', code: 'FDJ-78K2-9M4Q', doc: 'Dr Mamadou Diallo', spec: 'Généraliste', date: '9 nov. 2026', title: 'Angine bactérienne', status: 'partial', exp: '9 fév. 2027',
      lines: [{ d: 'azit', txt: '1 comprimé par jour · 3 jours', tot: 1, got: 1 }, { d: 'para', txt: 'Si fièvre · 3 fois max / jour', tot: 2, got: 1, sub: 'Efferalgan 1 g' }, { d: 'carb', txt: '1 cuillère à soupe matin et soir · 5 jours', tot: 1, got: 0 }] },
    rx2: { who: 'aissatou', code: 'FDJ-12AB-77QX', doc: 'Dr Khady Sène', spec: 'Gynécologue', date: '2 oct. 2026', title: 'Supplémentation', status: 'closed', exp: '2 jan. 2027', lines: [{ d: 'fer', txt: '1 comprimé par jour · 3 mois', tot: 3, got: 3 }] },
    rx3: { who: 'aissatou', code: 'FDJ-90LK-3TT2', doc: 'Dr Mamadou Diallo', spec: 'Généraliste', date: '14 mai 2026', title: 'Douleurs dorsales', status: 'expired', exp: '14 août 2026', lines: [{ d: 'ibu', txt: '1 comprimé 3 fois / jour · 5 jours', tot: 1, got: 0 }] },
    rx4: { who: 'moussa', code: 'FDJ-55MB-8KQ1', doc: 'Dr Aminata Sarr', spec: 'Pédiatre', date: '7 nov. 2026', title: 'Paludisme simple', status: 'valid', exp: '7 fév. 2027', lines: [{ d: 'coar', txt: '2 comprimés matin et soir · 3 jours (21 kg)', tot: 1, got: 0 }, { d: 'para', txt: 'Si fièvre · dose enfant', tot: 1, got: 0 }] },
    rx6: { who: 'aissatou', code: 'FDJ-2Q8Z-MM31', doc: 'Dr Mamadou Diallo', spec: 'Généraliste', date: '5 nov. 2026', title: 'Antalgique', status: 'cancel', exp: '5 fév. 2027', reason: 'Erreur de posologie', lines: [{ d: 'para', txt: '1 comprimé si douleur', tot: 1, got: 0 }] },
    rx5: { who: 'mame', code: 'FDJ-31P7-K2D8', doc: 'Dr Cheikh Gueye', spec: 'Cardiologue', date: '20 oct. 2026', title: 'Traitement chronique', status: 'partial', exp: '20 jan. 2027', lines: [{ d: 'metf', txt: '1 comprimé matin et soir', tot: 3, got: 1 }, { d: 'amlo', txt: '1 gélule le matin', tot: 3, got: 1, ns: true }] },
  };
  const STATUS = { valid: ['chip-green', 'Prête'], partial: ['chip-amber', 'Partielle'], closed: ['chip-grey', 'Clôturée'], expired: ['chip-red', 'Expirée'], cancel: ['chip-red', 'Annulée'] };
  const MENU = [
    ['home', 'house', 'Accueil'], ['ai', 'chat-circle-dots', `Assistant ${MASC_NAME}`], ['rdv', 'calendar-check', 'Mes rendez-vous'], ['list', 'files', 'Mes ordonnances'], ['detail', 'file-text', "Détail d'une ordonnance"],
    ['qr', 'qr-code', 'Pass QR'], ['map', 'map-pin-area', 'Pharmacies de garde'], ['family', 'users-three', 'Famille'], ['profile', 'first-aid-kit', 'Profil & urgence'],
  ];
  const NOTES = {
    ai: [`Assistant ${MASC_NAME}`, ['Le patient décrit ses symptômes : texte, boutons ou voix (FR / Wolof)', `${MASC_NAME} pose les questions de suivi et note tout`, 'Signe de gravité → SAMU 1515, pas de rendez-vous', 'Une piste, jamais un diagnostic : le médecin confirme', 'Créneaux réels des médecins proches, réservation en 1 tap', 'Le médecin reçoit la fiche de pré-consultation']],
    rdv: ['Mes rendez-vous', ['Consultation au cabinet uniquement', 'Rappel WhatsApp 1 h avant', 'Annulation libre : le créneau est libéré', "Après la consultation, l'ordonnance arrive ici, sur Fadju"]],
    home: ['Accueil', [`${MASC_NAME} accueille le patient par son prénom (FR / Wolof)`, `Rappel de prise présenté par ${MASC_NAME} : « Pris » en 1 tap`, 'Bascule entre les profils de la famille', 'Ordonnance active et boîtes restantes', 'Rappels de prise à cocher', 'Conseil santé validé par des médecins'], true],
    list: ['Mes ordonnances', ['Filtre par statut : prête, partielle, clôturée, expirée', 'Historique complet, par profil', 'Rien à télécharger : tout arrive automatiquement']],
    detail: ['Détail', ['Ce qui a été retiré, ligne par ligne', 'Substitution générique visible', 'Partage sécurisé avec un proche qui va à la pharmacie']],
    qr: ['Pass QR', ['Luminosité forcée pour le scan', 'Code de secours si l\'écran est fissuré', 'Fonctionne sans connexion internet']],
    map: ['Pharmacies', ['Pharmacies de garde à proximité', 'Appel et itinéraire en 1 tap', 'Phase 2 : disponibilité des médicaments']],
    family: ['Famille', ['Enfants et parents âgés sous un seul numéro', 'Dossiers séparés et étanches', 'Dissociation possible à 18 ans']],
    profile: ['Profil & urgence', ['Allergies et groupe sanguin visibles par le médecin', 'Français ou Wolof', 'Qui a consulté mes ordonnances : journal transparent']],
  };

  function menu() {
    const m = $('#ptMenu');
    m.innerHTML = `<div class="eyebrow">Écrans de l'app</div>` + MENU.map(([k, ic, l]) => `<button data-pa="${k}" class="${st.screen === k ? 'on' : ''}"><span class="mi"><i class="ph-bold ph-${ic}"></i></span>${l}</button>`).join('');
  }
  function notes() {
    const [t, list, wa] = NOTES[st.screen] || NOTES.home;
    html($('#ptNotes'), `<div class="card"><span class="eyebrow">Ce que montre l'écran</span><h3 style="margin-top:6px">${t}</h3><ul>${list.map(l => `<li><i class="ph-fill ph-check-circle"></i>${l}</li>`).join('')}</ul>${st.screen === 'home' ? `<button class="btn btn-soft btn-sm" data-regreet style="margin-top:12px"><i class="ph-bold ph-hand-waving"></i>Revoir l'accueil de ${MASC_NAME}</button>` : ''}${['ai', 'rdv'].includes(st.screen) ? `<button class="btn btn-dark btn-sm" data-go="doctor" data-doc-agenda style="margin-top:12px"><i class="ph-bold ph-stethoscope"></i>Voir côté médecin${AG.unread() ? `<span class="nb">${AG.unread()}</span>` : ''}</button>` : ''}
      ${wa || st.screen === 'qr' ? `<div class="wa-preview"><span class="eyebrow" style="color:var(--green-700)">Reçu sans l'app</span><div class="wa-msg" style="margin-top:8px"><b>Fadju</b> · Bonjour Aïssatou, Dr Diallo vous a envoyé une ordonnance.<br><a>fadju.sn/o/78K2-9M4Q</a><div class="tm">09:31 ✓✓</div></div></div>` : ''}</div>`);
  }
  const memberRx = () => Object.entries(RX).filter(([, r]) => r.who === st.member);
  const active = () => memberRx().find(([, r]) => r.status === 'valid' || r.status === 'partial');

  const S = {};
  S.home = () => {
    const p = PATIENTS[st.member], a = active();
    const first = p.name.split(' ')[0];
    let card = `<div class="rx-card"><h4>Aucune ordonnance active</h4><div class="meta">Tout est à jour.</div></div>`;
    if (a) {
      const [id, r] = a, tot = r.lines.reduce((s, l) => s + l.tot, 0), got = r.lines.reduce((s, l) => s + l.got, 0);
      card = `<div class="rx-card">
        <svg class="tri-deco"><use href="#tri-solid" fill="#3FA535" stroke="#3FA535"/></svg>
        <div class="top"><span class="chip" style="background:rgba(255,255,255,.12);color:#fff"><span class="pip" style="color:var(--lime)"></span>${STATUS[r.status][1]}</span><span style="font-size:12px;opacity:.6">${r.date}</span></div>
        <h4>${r.title}</h4><div class="meta">${r.doc} · ${r.lines.length} médicament${r.lines.length > 1 ? 's' : ''}</div>
        <div class="prog"><div class="progress"><span style="width:${got / tot * 100}%"></span></div><small><span>${got}/${tot} retirés</span><span>${tot - got} à retirer</span></small></div>
        <button class="btn btn-white btn-sm btn-block" data-pa="qr"><i class="ph-bold ph-qr-code"></i>Afficher mon pass</button>
        <button class="btn btn-sm btn-block" style="color:#fff; margin-top:6px" data-pa-rx="${id}">Voir le détail</button>
      </div>`;
    }
    const rem = st.member === 'aissatou' ? [['08:00', 'Azithromycine 500 mg', '1 comprimé'], ['13:00', 'Carbocistéine', '1 cuillère'], ['20:00', 'Carbocistéine', '1 cuillère']]
      : st.member === 'moussa' ? [['08:00', 'Coartem', '2 comprimés · avec du lait'], ['20:00', 'Coartem', '2 comprimés']]
      : [['08:00', 'Metformine + Amlodipine', 'au petit-déjeuner'], ['20:00', 'Metformine', 'au dîner']];
    return `
      <div class="pa-head"><div class="pa-hello">${masc('wave')}<div><small>Lundi 9 novembre</small><h2>${st.lang === 'wo' ? 'Nanga def' : 'Bonjour'}, ${first}</h2></div></div><button class="icon-btn" style="background:#fff;border:1px solid var(--line)"><i class="ph-duotone ph-bell"></i><span class="dot-badge"></span></button></div>
      <div class="fam-row">${MEMBERS.map(m => `<button class="fam-chip ${m.id === st.member ? 'on' : ''}" data-member="${m.id}"><span class="av" style="background:${m.col}"><i class="ph-duotone ph-${m.ic}"></i></span>${m.label}</button>`).join('')}<button class="fam-chip" data-pa="family"><span class="av add"><i class="ph-bold ph-plus"></i></span>Ajouter</button></div>
      <button class="fj-ask" data-pa="ai">${masc('wave')}<div><b>Pas en forme&nbsp;?</b><small>Décrivez vos symptômes à ${MASC_NAME} : il vous trouve un médecin.</small></div><span class="go"><i class="ph-bold ph-arrow-right"></i></span></button>
      ${card}
      ${(() => { const n = upcoming()[0]; return n ? `<div class="mini-sec"><h5>Prochain rendez-vous</h5><a data-pa="rdv">Tout voir</a></div>${rdvCard(n)}` : ''; })()}
      <div class="mini-sec"><h5>Aujourd'hui</h5><a>${rem.length} prises</a></div>
      ${(() => { const k = rem.findIndex((r, i) => !(st.reminders[st.member + i] || (st.member === 'aissatou' && i === 0))); if (k < 0) return ''; const r = rem[k]; return `<div class="fj-remind" id="fjRemind">${masc('pill')}<div><b>${st.lang === 'wo' ? 'Waxtu wi jot na !' : "C'est l'heure&nbsp;!"}</b><small>${r[0]} · ${r[1]} · ${r[2]}${st.member !== 'aissatou' ? ' pour ' + PATIENTS[st.member].name.split(' ')[0] : ''}</small></div><button class="take" data-take="${st.member + k}">Pris</button></div>`; })()}
      ${rem.map((r, i) => `<div class="remind"><span class="tm">${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><button class="ck ${st.reminders[st.member + i] || (st.member === 'aissatou' && i === 0) ? 'on' : ''}" data-rem="${st.member + i}"><i class="ph-bold ph-check"></i></button></div>`).join('')}
      <div class="mini-sec"><h5>Bon à savoir</h5></div>
      <div class="tip-card"><i class="ph-duotone ph-lightbulb"></i><div><b>${st.member === 'moussa' ? 'Coartem : avec un aliment gras' : "Antibiotique : jusqu'au bout"}</b><small>${st.member === 'moussa' ? "Donnez-le avec du lait ou un repas pour qu'il soit bien absorbé." : 'Même si vous allez mieux, terminez le traitement. Sinon, l\'infection peut revenir.'}</small></div></div>`;
  };
  S.list = () => {
    const F = { Toutes: null, Actives: ['valid', 'partial'], Clôturées: ['closed'], Expirées: ['expired', 'cancel'] };
    const items = memberRx().filter(([, r]) => !F[st.filter] || F[st.filter].includes(r.status));
    return `<div class="pa-head"><h2>Ordonnances</h2><span class="chip chip-green">${PATIENTS[st.member].name.split(' ')[0]}</span></div>
      <div class="seg">${Object.keys(F).map(f => `<button class="${f === st.filter ? 'on' : ''}" data-filter="${f}">${f}</button>`).join('')}</div>
      ${items.length ? items.map(([id, r]) => { const d = drugById(r.lines[0].d); return `<div class="rx-item" data-pa-rx="${id}"><div class="ic" style="background:${COL[d.col][0]};color:${COL[d.col][1]}"><i class="ph-duotone ph-${d.ic}"></i></div><div><b>${r.title}</b><small>${r.doc} · ${r.date}</small></div><span class="chip ${STATUS[r.status][0]}">${STATUS[r.status][1]}</span></div>`; }).join('')
        : `<div class="empty"><i class="ph-duotone ph-files"></i>Aucune ordonnance ici</div>`}`;
  };
  S.detail = () => {
    const r = RX[st.rx];
    return `<div class="pa-head"><button class="icon-btn" style="background:#fff;border:1px solid var(--line)" data-pa="list"><i class="ph-bold ph-arrow-left"></i></button><span class="chip ${STATUS[r.status][0]}"><span class="pip"></span>${STATUS[r.status][1]}</span></div>
      ${r.status === 'closed' ? `<div class="fj-done">${confetti()}${masc('cheer')}<div><b>${st.lang === 'wo' ? 'Baax na, paj mi jeex na !' : 'Traitement terminé, bravo&nbsp;!'}</b><small>Tout a été retiré. Prenez soin de vous.</small></div></div>` : ''}
      <h2 style="font-size:26px;font-weight:800">${r.title}</h2>
      <p style="color:var(--muted);font-size:13px;margin:4px 0 14px">${r.doc} · ${r.spec} · ${r.date}</p>
      ${r.lines.map(l => { const d = drugById(l.d); return `<div class="remind" style="align-items:flex-start">${drugIco(d, 40)}<div style="flex:1"><b>${d.dci} ${d.dose}</b><small>${l.txt}</small>${l.sub ? `<div style="margin-top:6px"><span class="chip chip-blue" style="height:22px;font-size:11px"><i class="ph-bold ph-swap"></i>${l.sub}</span></div>` : ''}${l.ns ? `<div style="margin-top:6px"><span class="chip chip-red" style="height:22px;font-size:11px"><i class="ph-bold ph-lock-simple"></i>Non substituable</span></div>` : ''}
        <div class="progress" style="height:6px;margin-top:8px"><span class="p-now" style="width:${l.got / l.tot * 100}%"></span></div><small style="font-size:11px">${l.got}/${l.tot} ${d.form === 'Sirop' ? 'flacon' : 'boîte'}${l.tot > 1 ? 's' : ''} retiré${l.got > 1 ? 's' : ''}</small></div></div>`; }).join('')}
      <div class="mini-sec"><h5>Parcours</h5></div>
      <div class="tl">
        <div class="ti"><b>Émise et signée</b><small>${r.doc} · ${r.date}, 09:30</small></div>
        <div class="ti"><b>Reçue par WhatsApp</b><small>09:31</small></div>
        ${r.status === 'partial' ? `<div class="ti amber"><b>Délivrance partielle</b><small>Pharmacie de la Nation · générique remis</small></div><div class="ti grey"><b>Reste à retirer</b><small>Valable jusqu'au ${r.exp}</small></div>` : ''}
        ${r.status === 'closed' ? `<div class="ti"><b>Entièrement délivrée</b><small>Pharmacie Guigon · clôturée</small></div>` : ''}
        ${r.status === 'expired' ? `<div class="ti grey"><b>Expirée</b><small>Non retirée avant le ${r.exp}</small></div>` : ''}
        ${r.status === 'cancel' ? `<div class="ti red"><b>Annulée par le médecin</b><small>${r.reason} · ne peut plus être délivrée</small></div>` : ''}
        ${r.status === 'valid' ? `<div class="ti grey"><b>En attente de retrait</b><small>Valable jusqu'au ${r.exp}</small></div>` : ''}
      </div>
      ${['valid', 'partial'].includes(r.status) ? `<button class="btn btn-dark btn-block" data-pa="qr"><i class="ph-bold ph-qr-code"></i>Afficher mon pass</button><button class="btn btn-ghost btn-block" style="margin-top:8px" data-share><i class="ph-bold ph-share-network"></i>Envoyer à un proche</button>` : ''}`;
  };
  S.qr = () => {
    const a = (st.rx && RX[st.rx] && ['valid', 'partial'].includes(RX[st.rx].status) && RX[st.rx].who === st.member) ? [st.rx, RX[st.rx]] : active();
    if (!a) return S.home();
    const [, r] = a;
    return S.home() + `<div class="pa-qr-full">
      <button class="icon-btn x" data-pa="home" style="background:var(--line-2)"><i class="ph-bold ph-x"></i></button>
      <span class="chip chip-green"><i class="ph-fill ph-sun"></i>Luminosité max</span>
      <h2 style="font-size:26px;font-weight:800;margin-top:14px">${PATIENTS[st.member].name}</h2>
      <p style="color:var(--muted);font-size:13px">${r.title} · ${r.doc}</p>
      <div class="qr-box" style="width:250px;height:250px"><div class="qr-slot" data-seed="${r.code.charCodeAt(5) * 7}"></div><div class="qr-logo"><img src="assets/logo_mark.png" alt=""></div><div class="laser"></div></div>
      <span class="eyebrow">Code de secours</span>
      <div class="code-pill" style="font-size:19px;margin-top:6px">${r.code}</div>
      <p style="font-size:12px;color:var(--muted);margin-top:auto;display:flex;gap:6px;align-items:center"><i class="ph-bold ph-wifi-slash"></i>Fonctionne sans internet · valable jusqu'au ${r.exp}</p>
    </div>`;
  };
  S.map = () => `
    <div class="pa-head"><h2>Pharmacies</h2><span class="chip chip-red"><span class="pip"></span>De garde</span></div>
    <div class="map">
      <svg viewBox="0 0 340 210" preserveAspectRatio="xMidYMid slice">
        <rect width="340" height="210" fill="#E8EFE3"/>
        <path d="M0 150 C 80 120, 140 170, 340 110" stroke="#fff" stroke-width="14" fill="none"/>
        <path d="M120 0 L 150 210" stroke="#fff" stroke-width="10"/>
        <path d="M0 60 L 340 40" stroke="#fff" stroke-width="7"/>
        <path d="M250 0 L 230 210" stroke="#fff" stroke-width="6"/>
        <rect x="20" y="80" width="80" height="40" rx="6" fill="#D6EFC4"/>
        <rect x="170" y="70" width="50" height="30" rx="6" fill="#DCE5D7"/>
        <path d="M260 150 q 40 -10 80 10 v 50 h -90z" fill="#BFDDF2"/>
      </svg>
      <div class="pin-m" style="left:30%;top:46%"><span style="background:var(--green)"><i class="ph-fill ph-plus"></i></span></div>
      <div class="pin-m" style="left:72%;top:30%"><span style="background:var(--green)"><i class="ph-fill ph-plus"></i></span></div>
      <div class="pin-m" style="left:58%;top:78%"><span style="background:var(--red)"><i class="ph-fill ph-plus"></i></span></div>
      <div class="pin-m me-pin" style="left:46%;top:58%"><span></span></div>
    </div>
    <div class="seg" style="margin-top:14px"><button class="on">De garde ce soir</button><button>Ouvertes</button><button>Favorites</button></div>
    ${[['Pharmacie de la Nation', 'Av. Cheikh Anta Diop', '450 m'], ['Pharmacie Guigon', 'Plateau', '1,2 km'], ['Pharmacie Mame Diarra', 'Médina, rue 22', '1,8 km']].map(p => `
      <div class="ph-row"><div class="ic"><i class="ph-duotone ph-storefront"></i></div><div><b>${p[0]}</b><small>${p[1]} · ${p[2]}</small></div><button class="call" onclick="event.stopPropagation()"><i class="ph-fill ph-phone"></i></button></div>`).join('')}`;
  S.family = () => `
    <div class="pa-head"><h2>Ma famille</h2><button class="btn btn-primary btn-xs" data-addfam><i class="ph-bold ph-plus"></i>Ajouter</button></div>
    <p style="color:var(--muted);font-size:13px;margin-bottom:14px">Un seul numéro, des dossiers séparés.</p>
    ${MEMBERS.map(m => { const p = PATIENTS[m.id]; const n = Object.values(RX).filter(r => r.who === m.id && ['valid', 'partial'].includes(r.status)).length; return `
      <div class="rx-item" data-member="${m.id}"><div class="ic" style="background:${m.col};color:#fff"><i class="ph-duotone ph-${m.ic}"></i></div><div><b>${p.name}</b><small>${p.age} ans · ${m.id === 'aissatou' ? 'Titulaire' : 'Ayant droit'}</small></div>${n ? `<span class="chip chip-amber">${n} active</span>` : `<span class="chip chip-grey">À jour</span>`}<button class="icon-btn fam-ed" data-famedit="${m.id}" title="Gérer le profil"><i class="ph-bold ph-dots-three-vertical"></i></button></div>`; }).join('')}
    <div class="tip-card" style="background:var(--mint);margin-top:14px"><i class="ph-duotone ph-shield-check" style="color:var(--green)"></i><div><b>Données protégées</b><small style="color:var(--muted)">Le pharmacien ne voit que l'ordonnance présentée, jamais le reste du dossier.</small></div></div>`;
  S.profile = () => {
    const p = PATIENTS[st.member];
    return `<div class="pa-head"><h2>Profil</h2><button class="icon-btn" style="background:#fff;border:1px solid var(--line)"><i class="ph-duotone ph-gear-six"></i></button></div>
      <div class="emergency"><small>FICHE D'URGENCE</small><div style="font-family:var(--f-display);font-size:22px;font-weight:800;margin-top:2px">${p.name}</div><small>${p.age} ans · ${p.weight}</small>
        <div class="blood">${p.blood}</div>
        <div class="al">${p.allergies.length ? p.allergies.map(a => `<span><i class="ph-bold ph-warning"></i> ${a}</span>`).join('') : '<span>Aucune allergie connue</span>'}</div></div>
      <div class="set-group" style="margin-top:14px">
        <div class="set-row"><i class="ph-duotone ph-users-three"></i>Famille<span class="end">3 profils<i class="ph-bold ph-caret-right"></i></span></div>
        <div class="set-row"><i class="ph-duotone ph-chat-circle-dots"></i>Notifications<span class="end">SMS + WhatsApp<i class="ph-bold ph-caret-right"></i></span></div>
        <div class="set-row"><i class="ph-duotone ph-smiley"></i>Afficher ${MASC_NAME}<span class="end"><label class="switch"><input type="checkbox" id="mascSw" ${st.masc ? 'checked' : ''}><span></span></label></span></div>
        <div class="set-row"><i class="ph-duotone ph-translate"></i>Langue<span class="end"><span class="lang-sw" id="langSw"><button class="${st.lang === 'fr' ? 'on' : ''}">Français</button><button class="${st.lang === 'wo' ? 'on' : ''}">Wolof</button></span></span></div>
      </div>
      <div class="set-group">
        <div class="set-row"><i class="ph-duotone ph-eye"></i>Qui a vu mes ordonnances<span class="end">4<i class="ph-bold ph-caret-right"></i></span></div>
        <div class="set-row"><i class="ph-duotone ph-lock-key"></i>Confidentialité (CDP)<span class="end"><i class="ph-bold ph-caret-right"></i></span></div>
        <div class="set-row" style="color:var(--red)"><i class="ph-duotone ph-sign-out" style="color:var(--red);background:var(--red-soft)"></i>Se déconnecter</div>
      </div>`;
  };

  // --- Rendez-vous (foyer : titulaire + ayants droit)
  const hh = () => AG.list.filter(a => AG.household.includes(a.p));
  const isUp = a => ['confirmed', 'arrived', 'inconsult'].includes(a.status) && (a.at >= TODAY || sameDay(a.at, TODAY));
  const upcoming = () => hh().filter(a => a.status === 'confirmed' && a.at >= TODAY).sort((a, b) => a.at - b.at);
  function rdvCard(a) {
    const d = AG.DOCS[a.doc], p = PATIENTS[a.p], up = a.status === 'confirmed' && a.at >= TODAY, rk = a.rx && Object.keys(RX).find(k => RX[k].code === a.rx);
    return `<div class="rdv-card ${up ? 'up' : ''}"><div class="rd-date"><small>${dayWord(a.at)}</small><b>${fmtT(a.at)}</b></div><div class="rd-b"><b>${d.name}</b><small>${d.spec} · ${d.place}</small>
      <div class="rd-tags">${chip(S_RDV[a.status])}${a.p !== 'aissatou' ? `<span class="chip chip-amber">${p.name.split(' ')[0]}</span>` : ''}${a.src === 'fadjou' ? `<span class="chip chip-green"><i class="ph-fill ph-sparkle"></i>${MASC_NAME}</span>` : ''}</div>
      ${a.events.some(e => e[1] === 'Reporté par le médecin') && up ? '<small class="rd-moved"><i class="ph-bold ph-clock-clockwise"></i>Horaire modifié par le médecin</small>' : ''}
      ${up ? `<div class="rd-acts"><button class="btn btn-ghost btn-xs" data-rdv-route><i class="ph-bold ph-navigation-arrow"></i>Itinéraire</button><button class="btn btn-ghost btn-xs" data-rdv-cancel="${a.id}" style="color:var(--red)">Annuler</button></div>` : ''}
      ${rk ? `<button class="rd-rx" data-pa-rx="${rk}"><i class="ph-duotone ph-file-text"></i>Ordonnance reçue · ${a.rx}<i class="ph-bold ph-caret-right"></i></button>` : ''}</div></div>`;
  }
  S.rdv = () => {
    const up = hh().filter(isUp).sort((a, b) => a.at - b.at), past = hh().filter(a => !isUp(a)).sort((a, b) => b.at - a.at), items = st.rdvTab === 'up' ? up : past;
    return `<div class="pa-head"><h2>Rendez-vous</h2><button class="btn btn-primary btn-xs" data-pa="ai"><i class="ph-bold ph-plus"></i>Prendre</button></div>
      <div class="seg"><button class="${st.rdvTab === 'up' ? 'on' : ''}" data-rdv-tab="up">À venir · ${up.length}</button><button class="${st.rdvTab === 'past' ? 'on' : ''}" data-rdv-tab="past">Passés · ${past.length}</button></div>
      ${items.length ? items.map(rdvCard).join('') : `<div class="rdv-empty">${masc('wave')}<b>Aucun rendez-vous</b><small>${MASC_NAME} peut vous en trouver un en 2 minutes.</small><button class="btn btn-primary btn-sm" data-pa="ai">Parler à ${MASC_NAME}</button></div>`}
      <div class="tip-card" style="background:var(--mint);margin-top:14px"><i class="ph-duotone ph-buildings" style="color:var(--green)"></i><div><b>Consultation au cabinet</b><small style="color:var(--muted)">Venez avec votre téléphone : l'ordonnance arrive directement dans Fadju après la consultation.</small></div></div>`;
  };
  S.ai = () => S.home();

  function render() {
    const tabKey = { detail: 'list', family: 'home', ai: 'home', rdv: 'home' }[st.screen] || st.screen;
    $$('#paTabs button').forEach(b => b.classList.toggle('on', b.dataset.pa === tabKey));
    html($('#paBody'), (S[st.screen] || S.home)());
    $('#paBody').scrollTop = 0;
    // le QR plein écran doit couvrir l'écran entier
    const full = $('#paBody .pa-qr-full');
    $('#paScreen > .pa-qr-full')?.remove();
    if (full) $('#paScreen').appendChild(full);
    menu(); notes();
    $('#paScreen').classList.toggle('no-masc', !st.masc);
    if (st.screen === 'home' && st.masc && !st.greeted) greet();
  }
  function greet() {
    st.greeted = true;
    $('#paScreen .fj-greet')?.remove();
    const first = PATIENTS[st.member].name.split(' ')[0];
    const g = document.createElement('div'); g.className = 'fj-greet';
    g.innerHTML = `<div class="say">${st.lang === 'wo' ? `Nanga def, ${first} !` : `Bonjour ${first} !`}<small>${st.lang === 'wo' ? `Maa ngi tudd ${MASC_NAME}, maa ngi topp say ordonnance.` : `Je suis ${MASC_NAME}, je veille sur vos ordonnances.`}</small></div>${masc('wave talk')}<span class="skip">Touchez pour continuer</span>`;
    $('#paScreen').appendChild(g);
    const close = () => { if (g.classList.contains('out')) return; g.classList.add('out'); setTimeout(() => g.remove(), 600); };
    g.addEventListener('click', close); setTimeout(close, 3400);
  }
  function show(s) { if (s !== 'ai') AI.close(); st.screen = s; render(); if (s === 'ai') AI.open(); }

  $('#view-patient').addEventListener('change', e => { if (e.target.id === 'mascSw') { st.masc = e.target.checked; $('#paScreen').classList.toggle('no-masc', !st.masc); toast(st.masc ? MASC_NAME + ' est de retour !' : MASC_NAME + ' masqué', st.masc ? 'Il vous accueillera à chaque ouverture' : 'Interface simple activée', 'green', 'smiley'); } });
  $('#view-patient').addEventListener('click', e => {
    const t = e.target;
    const fe = t.closest('[data-famedit]'); if (fe) return famEdit(fe.dataset.famedit);
    const rt = t.closest('[data-rdv-tab]'); if (rt) { st.rdvTab = rt.dataset.rdvTab; return render(); }
    if (t.closest('[data-rdv-route]')) return toast('Itinéraire ouvert', 'Cabinet de la Corniche · 6 min en voiture', 'green', 'navigation-arrow');
    const rc = t.closest('[data-rdv-cancel]'); if (rc) { const a = AG.get(rc.dataset.rdvCancel); return ask({ title: 'Annuler ce rendez-vous ?', text: `${AG.DOCS[a.doc].name} est prévenu et le créneau est libéré pour un autre patient.`, icon: 'calendar-x', reasons: ['Je vais mieux', 'Je ne suis pas disponible', "J'ai vu un autre médecin"], ok: 'Annuler le rendez-vous' }, ({ reason }) => { a.status = 'cancelled'; a.isNew = false; a.events.unshift([AG.now(), 'Annulé par le patient', reason, 'red']); if (a.doc === 'diallo') AG.notifs.unshift({ at: AG.now(), kind: 'cancel', title: 'Rendez-vous annulé par le patient', appt: a.id, read: false, toasted: false }); render(); toast('Rendez-vous annulé', 'Le médecin est prévenu', 'red', 'calendar-x'); }); }
    const p = t.closest('[data-pa]'); if (p) { if (p.dataset.pa === 'detail' && !st.rx) st.rx = 'rx1'; if (p.dataset.pa === 'detail') { const a = active(); if (RX[st.rx].who !== st.member) st.rx = a ? a[0] : memberRx()[0][0]; } show(p.dataset.pa); return; }
    const r = t.closest('[data-pa-rx]'); if (r) { st.rx = r.dataset.paRx; show('detail'); return; }
    const m = t.closest('[data-member]'); if (m) { st.member = m.dataset.member; const a = active(); st.rx = a ? a[0] : memberRx()[0][0]; show('home'); toast('Profil : ' + PATIENTS[st.member].name, 'Vous voyez maintenant ses ordonnances', 'green', 'user-switch'); return; }
    const f = t.closest('[data-filter]'); if (f) { st.filter = f.dataset.filter; render(); return; }
    const tk = t.closest('[data-take]'); if (tk) {
      st.reminders[tk.dataset.take] = true;
      const box = $('#fjRemind'); box.classList.add('done'); box.querySelector('.masc').className = 'masc is-cheer';
      box.querySelector('b').textContent = st.lang === 'wo' ? 'Baax na !' : 'Bravo !'; box.querySelector('small').textContent = 'Prise enregistrée. À tout à l\'heure.'; tk.remove();
      setTimeout(render, 1700); return;
    }
    if (t.closest('[data-regreet]')) { st.screen = 'home'; st.greeted = false; return render(); }
    const c = t.closest('[data-rem]'); if (c) { c.classList.toggle('on'); st.reminders[c.dataset.rem] = c.classList.contains('on'); if (st.reminders[c.dataset.rem]) toast('Prise enregistrée', 'Bravo, continuez comme ça'); return; }
    if (t.closest('[data-share]')) { toast('Lien sécurisé envoyé', 'Valable 24 h · usage unique', 'green', 'share-network'); return; }
    if (t.closest('[data-addfam]')) { toast('Ajouter un proche', 'Formulaire enfant / parent à charge (démo)', 'amber', 'user-plus'); return; }
    const l = t.closest('#langSw button'); if (l) { st.lang = l.textContent === 'Wolof' ? 'wo' : 'fr'; $$('#langSw button').forEach(x => x.classList.toggle('on', x === l)); toast(l.textContent === 'Wolof' ? 'Dalal ak jàmm !' : 'Langue : Français', 'Interface traduite (démo)', 'green', 'translate'); }
  });

  function famEdit(id) {
    const p = PATIENTS[id], m = MEMBERS.find(x => x.id === id), own = id === 'aissatou';
    modal.open(`<div style="padding:26px"><span class="eyebrow">${own ? 'Titulaire du compte' : 'Ayant droit'}</span><h2 style="font-size:24px;font-weight:800;margin:4px 0 16px">${p.name}</h2>
      <div class="form-grid"><div class="field full"><label>Nom complet</label><input class="input" id="feName" value="${p.name}"></div><div class="field"><label>Âge</label><input class="input" id="feAge" type="number" value="${p.age}"></div><div class="field"><label>Groupe sanguin</label><input class="input" id="feBlood" value="${p.blood}"></div><div class="field full"><label>Allergies connues</label><input class="input" id="feAl" value="${p.allergies.join(', ')}" placeholder="Aucune"><span class="hint">Visibles par le médecin et le pharmacien qui vous servent</span></div></div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" id="feSave"><i class="ph-bold ph-check"></i>Enregistrer</button>
      ${own ? '' : `<div class="danger-zone"><b>${p.age >= 18 ? 'Rendre le profil autonome' : 'Retirer ce profil'}</b><small>${p.age >= 18 ? 'À 18 ans, le dossier est transféré vers un compte personnel (RM-09).' : 'Le profil est détaché du compte. Ses ordonnances restent conservées et retrouvables par le médecin.'}</small><button class="btn btn-ghost btn-sm" id="feDel" style="color:var(--red)"><i class="ph-bold ph-${p.age >= 18 ? 'user-switch' : 'trash'}"></i>${p.age >= 18 ? 'Transférer' : 'Retirer du compte'}</button></div>`}</div>`);
    $('#feSave').onclick = () => { p.name = $('#feName').value.trim() || p.name; p.age = +$('#feAge').value || p.age; p.blood = $('#feBlood').value.trim(); p.allergies = $('#feAl').value.split(',').map(x => x.trim()).filter(Boolean); modal.close(); render(); toast('Profil mis à jour', p.name, 'green', 'check'); };
    const del = $('#feDel'); if (del) del.onclick = () => { if (!del.dataset.sure) { del.dataset.sure = 1; del.innerHTML = '<i class="ph-bold ph-warning"></i>Confirmer'; return; } MEMBERS.splice(MEMBERS.indexOf(m), 1); st.member = 'aissatou'; modal.close(); render(); toast(p.age >= 18 ? 'Transfert lancé' : 'Profil retiré', p.age >= 18 ? 'Un SMS est envoyé à la personne pour créer son compte' : p.name + ' n\'est plus rattaché', 'green', 'user-switch'); };
  }
  return { render, show, st, notes, MEMBERS, RX };
})();
INIT.patient = () => pa.render();

/* =====================================================================
   3b. ASSISTANT FADJOU — IA de pré-consultation (scénario de démo)
   Il écoute, note tout, oriente (jamais de diagnostic), détecte l'urgence,
   cherche les créneaux et réserve. Le médecin reçoit la fiche.
   ===================================================================== */
const AI = (() => {
  const STOP = {};
  let el = null, run = 0, pending = null, voice = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const SYM = [['fever', 'Fièvre'], ['head', 'Maux de tête'], ['aches', 'Courbatures / fatigue'], ['throat', 'Mal de gorge'], ['cough', 'Toux'], ['belly', 'Mal au ventre'], ['diarr', 'Diarrhée'], ['vomit', 'Vomissements'], ['rash', 'Boutons / démangeaisons'], ['chest', 'Douleur à la poitrine'], ['breath', 'Difficulté à respirer']];
  const KW = { fever: /fi[eè]vre|chaud|t[aà]ng|temp[ée]rature/, head: /t[eê]te|bopp|migraine/, aches: /courbature|fatigu|mal partout|yaram/, throat: /gorge|avaler/, cough: /tou(x|ss)/, belly: /ventre|estomac/, diarr: /diarrh/, vomit: /vomi/, rash: /bouton|d[ée]mang|rougeur|plaque/, chest: /poitrine|thorax/, breath: /respir|souffle/ };
  const FLAGS = [['sleep', 'Très somnolent ou confus'], ['conv', 'Convulsions'], ['drink', 'Ne peut plus boire ni manger'], ['vomall', "Vomit tout ce qu'il avale"], ['blood', 'Du sang (selles, vomi, toux)'], ['neck', 'Nuque raide']];
  const lab = k => (SYM.find(s => s[0] === k) || FLAGS.find(s => s[0] === k) || [k, k])[1];
  const andList = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
  const STATUS = { '': 'vous écoute', wave: 'vous écoute', note: 'prend des notes…', think: 'réfléchit…', point: 'vous montre les créneaux', cheer: 'rendez-vous confirmé', sad: 'urgence détectée' };

  /* ---- primitives d'affichage ---- */
  const log = () => el.querySelector('.fc-log'), bottom = () => el.querySelector('.fc-bottom');
  function pose(p = '', talk = false) {
    if (!el) return;
    const m = el.querySelector('.fc-top .masc');
    if (m) m.className = 'masc' + (p ? ' is-' + p : '') + (talk ? ' is-talk' : '');
    el.querySelector('.fc-status').innerHTML = `<span class="dot ${p === 'sad' ? 'red' : ''}"></span>${talk ? 'écrit…' : STATUS[p] || 'vous écoute'}`;
  }
  const scroll = () => { const l = log(); requestAnimationFrame(() => l.scrollTo({ top: l.scrollHeight, behavior: 'smooth' })); };
  function add(h, cls) { const d = document.createElement('div'); d.className = 'fc-msg ' + cls; d.innerHTML = h; log().appendChild(d); scroll(); return d; }
  const guard = my => { if (my !== run || !el) throw STOP; };
  function speak(h) {
    if (!voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')); u.lang = 'fr-FR'; u.rate = 1.02;
    speechSynthesis.speak(u);
  }
  async function say(text, p = '') {
    const my = run;
    pose(p, true);
    const t = add('<span class="typing"><i></i><i></i><i></i></span>', 'bot');
    await wait(Math.min(1150, 420 + text.replace(/<[^>]+>/g, '').length * 9)); guard(my);
    t.innerHTML = text; t.classList.add('in'); speak(text); scroll();
    await wait(260); guard(my); pose(p);
  }
  const card = h => add(h, 'card');
  const me = t => add(esc(t), 'me');
  function noted(items) {
    const n = el.querySelector('.fc-noted');
    n.innerHTML = items.map((x, i) => `<span style="animation-delay:${i * 120}ms"><i class="ph-bold ph-pencil-simple-line"></i>${x}</span>`).join('');
    n.classList.remove('go'); void n.offsetWidth; n.classList.add('go');
  }
  function ask({ chips = [], multi = false, input = false, mic = false, placeholder = 'Écrivez ici…', done = 'Valider' }) {
    const my = run;
    return new Promise(res => {
      pending = { type: 'ask', res, multi, chips, sel: new Set(), my };
      const b = bottom();
      b.innerHTML = `${chips.length ? `<div class="fc-chips${multi ? ' multi' : ''}">${chips.map(([k, l, x]) => `<button data-c="${k}" class="${x || ''}">${multi ? '<i class="ph-bold ph-check"></i>' : ''}${l}</button>`).join('')}</div>` : ''}
        ${input ? `<div class="fc-input"><input id="fcIn" placeholder="${placeholder}" autocomplete="off">${mic ? '<button class="fc-mic" data-mic title="Parler à Fadjou"><i class="ph-fill ph-microphone"></i></button>' : ''}<button class="fc-send" data-send title="Envoyer"><i class="ph-fill ph-paper-plane-right"></i></button></div>` : ''}
        ${multi ? `<button class="btn btn-primary btn-block fc-ok" data-ok disabled>${done}</button>` : ''}`;
      b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
      const inp = b.querySelector('#fcIn');
      if (inp) { inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }); inp.addEventListener('input', syncOk); }
      scroll();
    });
  }
  function syncOk() { const ok = bottom().querySelector('[data-ok]'), t = bottom().querySelector('#fcIn'); if (ok) ok.disabled = !(pending.sel.size || (t && t.value.trim())); }
  function resolve(out) {
    const p = pending; if (!p) return;
    pending = null; bottom().innerHTML = ''; bottom().classList.remove('in');
    if (p.my !== run) return;
    p.res(out);
  }
  function submit() {
    if (!pending || pending.type !== 'ask') return;
    const t = (bottom().querySelector('#fcIn')?.value || '').trim();
    if (!t && !pending.sel.size) return;
    const keys = [...pending.sel];
    resolve({ keys, text: t, labels: keys.map(k => pending.chips.find(c => c[0] === k)[1]) });
  }
  function choose(k) {
    const c = pending.chips.find(x => x[0] === k);
    if (!pending.multi) return resolve({ keys: [k], text: '', labels: [c[1]] });
    const btn = bottom().querySelector(`[data-c="${k}"]`);
    if (c[2] === 'x') { pending.sel.clear(); bottom().querySelectorAll('[data-c]').forEach(b => b.classList.remove('on')); }
    else { const x = pending.chips.find(z => z[2] === 'x'); if (x) { pending.sel.delete(x[0]); bottom().querySelector(`[data-c="${x[0]}"]`)?.classList.remove('on'); } }
    pending.sel.has(k) ? pending.sel.delete(k) : pending.sel.add(k);
    btn.classList.toggle('on', pending.sel.has(k));
    syncOk();
  }
  function listen() {
    const b = bottom(), inp = b.querySelector('#fcIn'), row = b.querySelector('.fc-input');
    if (!inp || row.classList.contains('rec')) return;
    const wo = pa.st.lang === 'wo', who = pending.ctx;
    const said = wo ? 'Sama yaram dafa tàng, sama bopp di metti, te dama sonn lool.' : who && who !== 'aissatou' ? `Il a de la fièvre depuis hier soir, il se plaint de la tête et il est tout mou.` : "J'ai de la fièvre depuis hier soir, mal à la tête et des courbatures partout.";
    row.classList.add('rec'); pose('note');
    el.querySelector('.fc-status').innerHTML = '<span class="dot red"></span>vous écoute…';
    row.insertAdjacentHTML('afterbegin', `<div class="fc-rec"><span class="rd"></span>${wo ? 'Wolof détecté · je vous écoute' : 'Je vous écoute…'}<span class="wv">${'<i></i>'.repeat(14)}</span></div>`);
    setTimeout(() => {
      if (!el || !row.isConnected) return;
      row.classList.remove('rec'); row.querySelector('.fc-rec')?.remove();
      inp.value = said; syncOk(); pose('');
      parse(said).forEach(k => { if (pending && !pending.sel.has(k)) choose(k); });
      if (wo) { inp.value = said; row.insertAdjacentHTML('afterend', '<div class="fc-tr"><i class="ph-bold ph-translate"></i>Compris : fièvre, mal de tête, grande fatigue</div>'); }
    }, 2300);
  }
  const parse = t => { const s = norm(t); return Object.keys(KW).filter(k => KW[k].test(s) || KW[k].test(String(t).toLowerCase())); };

  /* ---- cartes ---- */
  function ficheCard(F, pt) {
    const meds = activeMeds(F.who);
    const row = (k, v, cls = '') => `<div class="fn-r ${cls}"><small>${k}</small><b>${v}</b></div>`;
    return `<div class="fc-note"><div class="fn-h"><i class="ph-duotone ph-clipboard-text"></i><div><b>Fiche pour le médecin</b><small>${pt.name} · ${pt.age} ans</small></div></div>
      ${F.words ? `<blockquote>« ${esc(F.words)} »</blockquote>` : ''}
      ${row('Symptômes', F.sym.map(lab).join(', '))}${row('Depuis', F.since)}${F.temp ? row('Température', F.temp) : ''}
      ${row('Signes de gravité', 'Aucun', 'ok')}
      ${row('Allergies', pt.allergies.length ? pt.allergies.join(', ') : 'Aucune connue', pt.allergies.length ? 'al' : '')}
      ${meds ? row('Traitement en cours', meds) : ''}</div>`;
  }
  function activeMeds(who) {
    const r = Object.values(pa.RX).find(x => x.who === who && ['valid', 'partial'].includes(x.status));
    return r ? r.lines.map(l => drugById(l.d).dci).join(', ') : '';
  }
  function orient(F, pt) {
    const s = new Set(F.sym), kid = pt.age < 15;
    let lead, more;
    if (s.has('fever') && (s.has('head') || s.has('aches') || s.has('vomit'))) { lead = 'un paludisme ou une infection virale (grippe, dengue)'; more = 'Le médecin fera sûrement un test rapide du paludisme (TDR) : résultat en 15 minutes.'; }
    else if (s.has('throat')) { lead = 'une angine ou une infection de la gorge'; more = 'Le médecin regardera la gorge pour savoir si un antibiotique est utile.'; }
    else if (s.has('cough')) { lead = 'une infection respiratoire (rhume, bronchite…)'; more = 'Le médecin écoutera les poumons.'; }
    else if (s.has('diarr') || s.has('belly') || s.has('vomit')) { lead = 'une gastro-entérite ou une infection digestive'; more = 'Le plus important : boire souvent, par petites gorgées (SRO en pharmacie).'; }
    else if (s.has('rash')) { lead = kid ? 'une réaction de la peau ou une maladie infantile (varicelle…)' : 'une réaction de la peau ou une allergie'; more = 'Le médecin examinera les boutons.'; }
    else if (s.has('fever')) { lead = 'une infection à préciser (paludisme possible)'; more = 'Un test rapide du paludisme (TDR) sera sans doute fait.'; }
    else if (s.has('chest') || s.has('breath')) { lead = 'une douleur à explorer'; more = 'Le médecin fera un examen complet.'; }
    else { lead = 'plusieurs causes possibles'; more = "Le médecin vous posera d'autres questions."; }
    const urgent = F.tempK === 't3' || (s.has('fever') && (kid || pt.age >= 65));
    const when = urgent ? "Aujourd'hui" : F.sinceK === 'd7' ? 'Dans les 48 h' : "Aujourd'hui ou demain";
    return { lead, more, when, urgent, kid, spec: kid ? 'Pédiatre ou généraliste' : 'Médecin généraliste' };
  }
  const orientCard = o => `<div class="fc-orient"><span class="eyebrow">Mon orientation</span><small>Ces symptômes peuvent évoquer</small><b>${o.lead.charAt(0).toUpperCase() + o.lead.slice(1)}</b><p>${o.more}</p>
    <div class="fo-grid"><div class="${o.urgent ? 'hot' : ''}"><small>Consulter</small><b>${o.when}</b></div><div><small>Qui voir</small><b>${o.spec}</b></div></div>
    <div class="fo-warn"><i class="ph-bold ph-info"></i>Ce n'est pas un diagnostic. Seul le médecin peut confirmer.</div>
    <div class="fo-tip"><i class="ph-duotone ph-drop"></i>En attendant : buvez beaucoup d'eau et reposez-vous. Pas d'antibiotique sans ordonnance.</div></div>`;
  const ticket = (doc, at, pt, extra = '') => `<div class="fc-ticket"><div class="tk-d"><small>${dayWord(at)}</small><b>${fmtT(at)}</b></div><div class="tk-b"><b>${doc.name}</b><small>${doc.spec} · ${doc.place}</small><small><i class="ph-bold ph-map-pin"></i>${doc.area} · ${doc.km}</small>
    <div class="tk-tags"><span class="chip chip-green"><i class="ph-bold ph-buildings"></i>Au cabinet</span><span class="chip">${doc.fee}</span>${pt.id !== 'aissatou' ? `<span class="chip chip-amber">Pour ${pt.name.split(' ')[0]}</span>` : ''}</div>${extra}</div></div>`;
  function slotCard(o, day) {
    const order = o.kid ? ['sarr', 'diallo', 'ndiaye'] : ['diallo', 'ndiaye'];
    return `<div class="fc-slots" data-day="${day}"><div class="fs-seg">${["Aujourd'hui", 'Demain'].map((l, i) => `<button data-sday="${i}" class="${i === day ? 'on' : ''}">${l} <small>${fmtD(AG.at(i, 0))}</small></button>`).join('')}</div>
      ${order.map(k => { const d = AG.DOCS[k], s = AG.bookable(k, day).slice(0, 4); return `<div class="fs-doc"><div class="fs-h"><span class="av" style="background:${avColor(d.name)}">${initials(d.name)}</span><div><b>${d.name}${d.usual ? '<span class="usual">Votre médecin</span>' : ''}</b><small>${d.spec} · ${d.km} · ${d.fee}</small></div></div>
        <div class="fs-times">${s.length ? s.map(t => `<button data-slot="${k}|${+t}">${fmtT(t)}</button>`).join('') : '<span class="full">Complet ce jour</span>'}</div></div>`; }).join('')}</div>`;
  }
  function pickSlot(o) {
    const my = run;
    return new Promise(res => { pending = { type: 'slot', res, my, o }; card(slotCard(o, 0)); });
  }

  /* ---- le scénario ---- */
  async function script() {
    const my = run, P = pa.st, first = PATIENTS.aissatou.name.split(' ')[0], wo = P.lang === 'wo';
    const F = { words: '', sym: [], since: '', sinceK: '', temp: '', tempK: '', flags: [], who: P.member };
    await say(wo ? `Nanga def, ${first} ! Maa ngi tudd ${MASC_NAME}.` : `Bonjour ${first}, c'est ${MASC_NAME} !`, 'wave');
    await say(`Je vais vous poser quelques questions et <b>tout noter pour le médecin</b>. Ensuite, je vous trouve un rendez-vous près de chez vous.`);
    await say('Pour qui est la consultation ?');
    let r = await ask({ chips: pa.MEMBERS.map(m => [m.id, m.id === 'aissatou' ? 'Pour moi' : `${PATIENTS[m.id].name.split(' ')[0]} · ${PATIENTS[m.id].age} ans`]) }); guard(my);
    me(r.labels[0]); F.who = r.keys[0];
    const pt = Object.assign({ id: F.who }, PATIENTS[F.who]), self = F.who === 'aissatou', nm = pt.name.split(' ')[0];
    await say(self ? "Qu'est-ce qui ne va pas ? Écrivez, touchez les symptômes ou <b>parlez-moi</b> avec le micro." : `Qu'est-ce qui ne va pas chez ${nm} ? Écrivez, touchez les symptômes ou <b>parlez-moi</b> avec le micro.`, 'note');
    const pr = ask({ chips: SYM, multi: true, input: true, mic: true, placeholder: 'Ex. fièvre depuis hier…', done: "C'est tout" });
    pending.ctx = F.who;
    r = await pr; guard(my);
    F.words = r.text; F.sym = [...new Set([...r.keys, ...parse(r.text)])];
    me(r.text || r.labels.join(', '));
    if (!F.sym.length) { await say("Je n'ai pas bien compris. Touchez les symptômes qui correspondent."); r = await ask({ chips: SYM, multi: true }); guard(my); F.sym = r.keys; me(r.labels.join(', ')); }
    noted(F.sym.map(lab)); pose('note');
    await say(`C'est noté : ${andList(F.sym.map(lab).map(x => x.toLowerCase()))}.`, 'note');
    if (F.sym.includes('chest') || F.sym.includes('breath')) {
      await say('La douleur ou la gêne pour respirer est-elle forte, ou est-elle apparue brutalement ?', 'think');
      r = await ask({ chips: [['y', 'Oui'], ['n', "Non, c'est léger"]] }); guard(my); me(r.labels[0]);
      if (r.keys[0] === 'y') { F.flags = [F.sym.includes('chest') ? 'Douleur forte à la poitrine' : 'Gêne respiratoire forte']; return emergency(F, pt); }
    }
    await say(self ? 'Depuis quand ?' : `Depuis quand ${nm} a ces symptômes ?`, 'note');
    r = await ask({ chips: [['d0', "Aujourd'hui"], ['d1', 'Depuis hier'], ['d3', '2 à 3 jours'], ['d7', "Plus d'une semaine"]] }); guard(my);
    me(r.labels[0]); F.since = r.labels[0]; F.sinceK = r.keys[0]; noted([F.since]);
    if (F.sym.includes('fever')) {
      await say('Avez-vous pu prendre la température ?', 'note');
      r = await ask({ chips: [['t1', 'Moins de 38 °C'], ['t2', '38 à 39 °C'], ['t3', 'Plus de 39 °C'], ['t0', 'Pas de thermomètre']] }); guard(my);
      me(r.labels[0]); F.temp = r.labels[0]; F.tempK = r.keys[0]; if (r.keys[0] !== 't0') noted([F.temp]);
    }
    await say(`Dernière question, importante. ${self ? 'Avez-vous' : `Est-ce que ${nm} a`} un de ces signes ?`, 'think');
    r = await ask({ chips: [...FLAGS, ['none', 'Aucun de ces signes', 'x']], multi: true, done: 'Valider' }); guard(my);
    me(r.labels.join(', ')); F.flags = r.keys.filter(k => k !== 'none').map(lab);
    if (F.flags.length) return emergency(F, pt);
    const meds = activeMeds(F.who);
    if (pt.allergies.length || meds) await say(`J'ai aussi regardé ${self ? 'votre dossier' : 'le dossier de ' + nm} : ${[pt.allergies.length ? '<b>allergie à ' + pt.allergies.join(', ').toLowerCase() + '</b>' : '', meds ? 'traitement en cours (' + meds + ')' : ''].filter(Boolean).join(' et ')}. Je le transmets au médecin.`, 'note');
    card(ficheCard(F, pt));
    await say('Voici ma fiche. C\'est bien ça ?');
    r = await ask({ chips: [['ok', "Oui, c'est ça"], ['redo', 'Recommencer']] }); guard(my); me(r.labels[0]);
    if (r.keys[0] === 'redo') return restart();
    pose('think'); el.querySelector('.fc-status').innerHTML = '<span class="dot"></span>analyse vos réponses…';
    const th = add('<span class="typing"><i></i><i></i><i></i></span>', 'bot'); await wait(1500); guard(my); th.remove();
    const o = orient(F, pt);
    card(orientCard(o)); speak(`Ces symptômes peuvent évoquer ${o.lead}. Ce n'est pas un diagnostic.`);
    await say(`Je vous conseille de consulter <b>${o.when.toLowerCase()}</b>. Je cherche les médecins disponibles près de vous…`, 'think');
    el.querySelector('.fc-status').innerHTML = '<span class="dot"></span>cherche des créneaux…';
    const sr = add('<span class="fc-search"><i class="ph-bold ph-magnifying-glass"></i>3 médecins · 12 créneaux trouvés</span>', 'bot'); await wait(1300); guard(my); sr.remove();
    await say(`Voici les prochains créneaux${o.kid ? ', avec une pédiatre en premier' : ''}. Lequel vous convient ?`, 'point');
    let slot, a;
    for (;;) {
      slot = await pickSlot(o); guard(my);
      const doc = AG.DOCS[slot.doc];
      me(`${doc.name} · ${dayWord(slot.at).toLowerCase()} à ${fmtT(slot.at)}`);
      card(ticket(doc, slot.at, pt));
      await say(`Je réserve ce rendez-vous pour ${self ? 'vous' : nm} et j'envoie ma fiche au ${doc.name.replace('Dr ', 'docteur ')} ?`, 'point');
      r = await ask({ chips: [['yes', 'Oui, je confirme'], ['other', 'Autre créneau']] }); guard(my); me(r.labels[0]);
      if (r.keys[0] === 'yes') break;
      await say('Pas de souci. Choisissez un autre créneau :', 'point');
    }
    pose('note'); el.querySelector('.fc-status').innerHTML = '<span class="dot"></span>réserve…';
    await wait(1100); guard(my);
    const o2 = orient(F, pt);
    a = AG.book({ p: F.who, doc: slot.doc, at: slot.at, fiche: { at: AG.now(), words: F.words, sym: F.sym.map(lab), since: F.since, temp: F.temp, flags: [], lead: o2.lead.charAt(0).toUpperCase() + o2.lead.slice(1), when: o2.when } });
    const doc = AG.DOCS[slot.doc];
    pose('cheer');
    const c = card(`<div class="fc-done">${confetti(18)}<span class="eyebrow" style="color:var(--green-700)"><i class="ph-fill ph-check-circle"></i> Rendez-vous confirmé</span>${ticket(doc, slot.at, pt, `<small class="mono" style="margin-top:6px">${a.id}</small>`)}</div>`);
    await say(`C'est réservé ! ${doc.name} a reçu ma fiche. Je vous envoie un <b>rappel WhatsApp 1 h avant</b>.`, 'cheer');
    toast(`${doc.name} notifié`, 'Fiche de pré-consultation transmise', 'green', 'bell-ringing');
    pa.notes();
    await say('Le jour venu, présentez-vous au cabinet avec votre téléphone : <b>l\'ordonnance arrivera directement dans Fadju</b>.');
    r = await ask({ chips: [['rdv', 'Voir mes rendez-vous'], ['home', "Retour à l'accueil"]] }); guard(my);
    pa.show(r.keys[0]);
  }
  async function emergency(F, pt) {
    const my = run, self = pt.id === 'aissatou', nm = pt.name.split(' ')[0];
    pose('sad');
    card(`<div class="fc-sos"><div class="sos-h"><i class="ph-fill ph-siren"></i><b>N'attendez pas un rendez-vous</b></div>
      <p><b>${esc(andList(F.flags))}</b> : ce signe peut être grave. ${self ? 'Vous devez être vu(e)' : nm + ' doit être vu(e)'} par un médecin <b>maintenant</b>.</p>
      <button class="btn btn-danger btn-block" data-sos="call"><i class="ph-fill ph-phone-call"></i>Appeler le SAMU · 1515</button>
      <button class="btn btn-ghost btn-block" data-sos="er"><i class="ph-bold ph-first-aid"></i>Urgences : Hôpital Principal · 2,3 km</button>
      <button class="btn btn-ghost btn-block" data-sos="fam"><i class="ph-bold ph-users-three"></i>Prévenir un proche</button></div>`);
    await say('Dans ce cas, je ne prends pas de rendez-vous : allez aux urgences ou appelez le 1515 tout de suite.', 'sad');
    const r = await ask({ chips: [['redo', 'Je me suis trompé, recommencer'], ['home', 'Fermer']] }); guard(my);
    if (r.keys[0] === 'redo') return restart();
    pa.show('home');
  }

  /* ---- ouverture / fermeture ---- */
  function start() { run++; pending = null; log().innerHTML = `<div class="fc-disc"><i class="ph-bold ph-shield-check"></i><span>${MASC_NAME} vous oriente, il ne remplace pas un médecin. Urgence : <b>1515</b></span></div>`; bottom().innerHTML = ''; script().catch(e => { if (e !== STOP) console.error(e); }); }
  function restart() { if (window.speechSynthesis) speechSynthesis.cancel(); start(); }
  function open() {
    if (el) return;
    el = document.createElement('div'); el.className = 'fj-chat';
    el.innerHTML = `<div class="fc-top"><button class="icon-btn fc-x" data-fc="close" title="Fermer"><i class="ph-bold ph-arrow-left"></i></button>${masc('wave')}
      <div class="fc-id"><b>${MASC_NAME}</b><span class="fc-status"><span class="dot"></span>vous écoute</span></div>
      <button class="icon-btn fc-v ${voice ? 'on' : ''}" data-fc="voice" title="Lire les réponses à voix haute"><i class="ph-bold ph-speaker-simple-${voice ? 'high' : 'slash'}"></i></button>
      <button class="icon-btn fc-r" data-fc="restart" title="Recommencer"><i class="ph-bold ph-arrow-counter-clockwise"></i></button><div class="fc-noted"></div></div>
      <div class="fc-log"></div><div class="fc-bottom"></div>`;
    $('#paScreen').appendChild(el);
    el.addEventListener('click', onClick);
    start();
  }
  function close() { if (!el) return; run++; pending = null; if (window.speechSynthesis) speechSynthesis.cancel(); const x = el; el = null; x.classList.add('out'); setTimeout(() => x.remove(), 300); }
  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-go]')) return;
    e.stopPropagation();
    const f = t.closest('[data-fc]');
    if (f) {
      if (f.dataset.fc === 'close') return pa.show('home');
      if (f.dataset.fc === 'restart') return restart();
      if (f.dataset.fc === 'voice') { voice = !voice; f.classList.toggle('on', voice); f.innerHTML = `<i class="ph-bold ph-speaker-simple-${voice ? 'high' : 'slash'}"></i>`; if (!voice && window.speechSynthesis) speechSynthesis.cancel(); return toast(voice ? 'Lecture à voix haute activée' : 'Lecture à voix haute coupée', voice ? `${MASC_NAME} lit ses réponses (utile si on lit difficilement)` : '', 'green', voice ? 'speaker-simple-high' : 'speaker-simple-slash'); }
    }
    const sos = t.closest('[data-sos]');
    if (sos) return toast(...({ call: ['Appel du SAMU · 1515', 'Votre position est partagée avec le régulateur (démo)', 'red', 'phone-call'], er: ['Itinéraire vers les urgences', 'Hôpital Principal de Dakar · 8 min en voiture', 'red', 'navigation-arrow'], fam: ['Proche prévenu', 'SMS envoyé à votre contact d\'urgence', 'amber', 'users-three'] })[sos.dataset.sos]);
    if (!pending) return;
    const c = t.closest('[data-c]'); if (c && pending.type === 'ask') return choose(c.dataset.c);
    if (t.closest('[data-ok]') || t.closest('[data-send]')) return submit();
    if (t.closest('[data-mic]')) return listen();
    const d = t.closest('[data-sday]'); if (d && pending.type === 'slot') { const box = d.closest('.fc-slots'); box.outerHTML = slotCard(pending.o, +d.dataset.sday); return; }
    const s = t.closest('[data-slot]');
    if (s && pending.type === 'slot') {
      const [doc, ts] = s.dataset.slot.split('|');
      s.classList.add('on'); s.closest('.fc-slots').classList.add('picked');
      const p = pending; pending = null; if (p.my === run) p.res({ doc, at: new Date(+ts) });
    }
  }
  return { open, close, isOpen: () => !!el };
})();


/* =====================================================================
   4. ESPACE MÉDECIN
   ===================================================================== */
const doc = (() => {
  const st = { page: 'dash', patient: 'aissatou', drug: null, freq: [true, false, true, false], days: 6, perTake: 1, ns: false, lines: [], seq: 982 };
  const POS = ['1 matin et soir · 6 jours', '1 le matin · 30 jours', '1 si douleur · 5 jours', '1 matin, midi et soir · 7 jours'];
  const HISTORY = (() => {
    const r = rng(44), keys = Object.keys(PATIENTS);
    const L = (d, q, got, pos) => ({ d, q, got, pos: pos || POS[0], ns: false });
    const base = [
      { code: 'FDJ-78K2-9M4Q', p: 'aissatou', issued: new Date(2026, 10, 9, 9, 30), s: 'partial', lines: [L('azit', 1, 1, '1 par jour · 3 jours'), L('para', 2, 1, 'Si fièvre · 3 fois max / jour'), L('carb', 1, 0, '1 c. à soupe matin et soir · 5 jours')] },
      { code: 'FDJ-6TR1-0PLA', p: 'ibrahima', issued: new Date(2026, 10, 8, 17, 12), s: 'closed', lines: [L('ibu', 1, 1), L('omep', 1, 1)] },
      { code: 'FDJ-4KD9-PP31', p: 'moussa', issued: new Date(2026, 10, 6, 10, 5), s: 'valid', lines: [L('albe', 1, 0, '1 comprimé en une prise'), L('para', 1, 0, 'Si fièvre · dose enfant')] },
      { code: 'FDJ-2Q8Z-MM31', p: 'mame', issued: new Date(2026, 10, 5, 11, 40), s: 'cancel', reason: 'Erreur de posologie', lines: [L('amlo', 3, 0, '1 gélule le matin')] },
      { code: 'FDJ-90LK-3TT2', p: 'aissatou', issued: new Date(2026, 4, 14, 15, 20), s: 'expired', lines: [L('ibu', 1, 0)] },
    ];
    for (let i = 0; i < 46; i++) {
      const issued = new Date(TODAY - Math.pow(r(), 1.5) * 120 * 864e5), age = (TODAY - issued) / 864e5;
      const lines = Array.from({ length: 1 + Math.floor(r() * 3) }, () => L(pick(r, DRUGS.filter(x => !x.ctrl && x.amm === 'ok')).id, 1 + Math.floor(r() * 3), 0, pick(r, POS)));
      const s = age > 90 ? pickW(r, [['closed', 70], ['expired', 30]]) : pickW(r, [['valid', age < 4 ? 50 : 12], ['partial', 25], ['closed', 55], ['cancel', 4]]);
      lines.forEach(l => l.got = s === 'closed' ? l.q : s === 'partial' ? Math.floor(r() * (l.q + 1)) : 0);
      if (s === 'partial') { if (lines.every(l => l.got === 0)) lines[0].got = 1; if (lines.every(l => l.got === l.q)) lines[lines.length - 1].got = 0; }
      base.push({ code: rxCode(r), p: pick(r, keys), issued, s, lines, reason: s === 'cancel' ? 'Changement de traitement' : null });
    }
    base.forEach(h => { h.id = h.code; h.ctrl = h.lines.some(l => drugById(l.d).ctrl); h.events = []; });
    return base.sort((a, b) => b.issued - a.issued);
  })();
  const ST = { valid: ['chip-blue', 'Non retirée'], partial: ['chip-amber', 'Partielle'], closed: ['chip-green', 'Retirée'], cancel: ['chip-red', 'Révoquée'], expired: ['chip-grey', 'Expirée'] };
  const FREQ = [['sun-horizon', 'Matin'], ['sun', 'Midi'], ['moon', 'Soir'], ['moon-stars', 'Coucher']];

  const P = {};
  P.dash = () => `
    <div class="page">
      <div class="page-head"><div><h1>Bonjour Docteur</h1><p>Lundi 9 novembre · ${todayAppts().length} consultations prévues</p></div><button class="btn btn-primary" data-doc-page="new"><i class="ph-bold ph-plus"></i>Nouvelle ordonnance</button></div>
      ${fjAlert()}
      <div class="kpis">
        <div class="kpi feature"><div class="ki" style="background:rgba(122,201,67,.2);color:var(--lime)"><i class="ph-duotone ph-file-text"></i></div><div class="v">128</div><small>Ordonnances ce mois</small><span class="trend">+18 %</span></div>
        <div class="kpi"><div class="ki" style="background:var(--mint);color:var(--green)"><i class="ph-duotone ph-package"></i></div><div class="v">87 %</div><small>Traitements retirés</small><span class="trend">+6 pts</span></div>
        <div class="kpi"><div class="ki" style="background:var(--amber-soft);color:var(--amber)"><i class="ph-duotone ph-timer"></i></div><div class="v">48 s</div><small>Temps moyen de saisie</small></div>
        <div class="kpi"><div class="ki" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-shield-warning"></i></div><div class="v">6</div><small>Conflits d'allergie évités</small></div>
      </div>
      <div class="grid-2">
        ${todayCard()}
        <div class="card card-pad">
          <div class="card-head"><span class="card-title">Suivi des traitements</span><span class="eyebrow">7 derniers jours</span></div>
          ${[['aissatou', 'Partielle · 2/4 boîtes', 'partial'], ['ibrahima', 'Tout retiré', 'closed'], ['moussa', 'Non retirée depuis 2 j', 'valid'], ['mame', 'Non retirée depuis 4 j', 'valid']].map(([k, t, s]) => { const p = PATIENTS[k]; return `
            <div class="list-row"><div class="who"><span class="av" style="background:${avColor(p.name)}">${initials(p.name)}</span><div><b>${p.name}</b><small>${t}</small></div></div><div class="end">${s === 'valid' ? `<button class="btn btn-ghost btn-xs" data-remind="${p.name}"><i class="ph-bold ph-bell-ringing"></i>Relancer</button>` : `<span class="chip ${ST[s][0]}">${ST[s][1]}</span>`}</div></div>`; }).join('')}
          <div class="alert alert-green" style="margin-top:12px"><i class="ph-duotone ph-eye"></i><div><b>Continuité des soins</b>Vous savez enfin si le traitement a été retiré.</div></div>
        </div>
      </div>
    </div>`;

  P.new = () => {
    const p = PATIENTS[st.patient];
    return `
    <div class="page">
      <div class="page-head"><div><h1>Nouvelle ordonnance</h1><p>Saisie en DCI · signature électronique</p></div><span class="chip chip-dark mono">FDJ-2026-${st.seq}</span></div>
      ${apptBanner()}
      <div class="rx-builder">
        <div style="display:flex; flex-direction:column; gap:18px">
          <div class="card card-pad">
            <div class="card-head"><span class="card-title">1 · Patient</span><span class="eyebrow">Recherche par téléphone</span></div>
            <div class="input-group"><span class="addon"><i class="ph-bold ph-phone"></i>+221</span><input value="${p.phone.replace('+221 ', '')}" id="docPhone"><button class="btn btn-dark btn-sm" style="margin:5px; height:38px" id="docFind">Trouver</button></div>
            <div style="display:flex; gap:8px; margin:14px 0 12px; flex-wrap:wrap" id="famSel">
              ${['aissatou', 'moussa', 'mame'].map(k => `<button class="chip ${k === st.patient ? 'chip-dark' : ''}" style="cursor:pointer;height:34px" data-pat="${k}">${PATIENTS[k].name.split(' ')[0]} · ${PATIENTS[k].age} ans</button>`).join('')}
              <button class="chip" style="cursor:pointer;height:34px" data-pat="ibrahima">Autre numéro…</button>
            </div>
            <div class="patient-found"><div class="av" style="background:${avColor(p.name)}">${initials(p.name)}</div><div><b style="font-size:16px">${p.name}</b><div style="font-size:13px;color:var(--muted)">${p.age} ans · ${p.weight} · Groupe ${p.blood}${p.child ? ' · <b style="color:var(--amber)">Pédiatrie</b>' : ''}</div></div>
              <div style="margin-left:auto">${p.allergies.length ? p.allergies.map(a => `<span class="chip chip-red"><i class="ph-bold ph-warning"></i>${a}</span>`).join(' ') : '<span class="chip chip-green">Aucune allergie</span>'}</div></div>
          </div>

          <div class="card card-pad" id="medCard">
            <div class="card-head"><span class="card-title">2 · Médicament</span><span class="eyebrow">DCI ou nom commercial</span></div>
            <div class="ac">
              <label class="searchbox" style="width:100%;height:52px;border-width:1.5px"><i class="ph-bold ph-magnifying-glass"></i><input id="drugQ" placeholder="ex. amox, doliprane, coartem…" autocomplete="off" value="${st.drug ? drugById(st.drug).dci + ' ' + drugById(st.drug).dose : ''}"></label>
              <div class="ac-list" id="drugList"></div>
            </div>
            <div id="drugAlert" style="margin-top:12px"></div>
            <div style="margin-top:16px"><label style="font-size:13px;font-weight:700;display:block;margin-bottom:8px">Quand ?</label>
              <div class="freq" id="freq">${FREQ.map((f, i) => `<button class="${st.freq[i] ? 'on' : ''}" data-f="${i}"><i class="ph-duotone ph-${f[0]}"></i>${f[1]}</button>`).join('')}</div></div>
            <div style="display:grid; grid-template-columns:repeat(3, auto) 1fr; gap:16px; margin-top:16px; align-items:end">
              <div class="field"><label>Par prise</label><div class="stepper"><button data-step="perTake:-1"><i class="ph-bold ph-minus"></i></button><input value="${st.perTake}" readonly><button data-step="perTake:1"><i class="ph-bold ph-plus"></i></button></div></div>
              <div class="field"><label>Durée (jours)</label><div class="stepper"><button data-step="days:-1"><i class="ph-bold ph-minus"></i></button><input value="${st.days}" readonly><button data-step="days:1"><i class="ph-bold ph-plus"></i></button></div></div>
              <div class="field"><label>Quantité</label><div style="height:48px;display:flex;align-items:center;gap:8px;font-family:var(--f-display);font-weight:800;font-size:20px" id="qtyOut">—</div></div>
            </div>
            <div class="toggle-row" style="margin-top:16px"><div><b>Non substituable</b><small>Imposer la marque (justification clinique)</small></div><label class="switch red"><input type="checkbox" id="nsT" ${st.ns ? 'checked' : ''}><span></span></label></div>
            <button class="btn btn-dark btn-block btn-lg" style="margin-top:16px" id="addLine"><i class="ph-bold ph-plus"></i>Ajouter à l'ordonnance</button>
          </div>
        </div>

        <div class="rx-paper" id="rxPaper"></div>
      </div>
    </div>`;
  };
  const tot = h => h.lines.reduce((a, l) => a + l.q, 0), got = h => h.lines.reduce((a, l) => a + l.got, 0);
  const patRows = () => Object.keys(PATIENTS).map(k => Object.assign(PATIENTS[k], { id: k }));
  P.patients = () => `<div class="page">${head('Mes patients', `${Object.keys(PATIENTS).length} patients · vous voyez leurs allergies et vos propres ordonnances`)}
    ${dt('dpat', {
      rows: patRows, placeholder: 'Nom ou téléphone…', search: p => p.name + ' ' + p.phone,
      filters: [{ k: 'age', label: 'Âge', options: [['child', 'Enfants'], ['adult', '18–64 ans'], ['senior', '65 ans et +']], test: (p, v) => v === 'child' ? p.age < 18 : v === 'adult' ? p.age >= 18 && p.age < 65 : p.age >= 65 }, { k: 'al', label: 'Allergies', options: [['1', 'Avec allergie'], ['0', 'Sans allergie']], test: (p, v) => !!p.allergies.length === (v === '1') }],
      cols: [
        { k: 'name', label: 'Patient', sort: p => p.name, render: p => who(p.name, `${p.age} ans${p.child ? ' · enfant' : ''} · ${p.weight}`) },
        { k: 'phone', label: 'Téléphone', render: p => `<span class="mono">${p.phone}</span>` },
        { k: 'al', label: 'Allergies', render: p => p.allergies.length ? p.allergies.map(a => `<span class="chip chip-red">${a}</span>`).join(' ') : '<span style="color:var(--muted-2)">—</span>' },
        { k: 'n', label: 'Ordonnances', cls: 'num', sort: p => HISTORY.filter(h => h.p === p.id).length, render: p => HISTORY.filter(h => h.p === p.id).length || '—' },
        { k: 'last', label: 'Dernière', sort: p => +(HISTORY.find(h => h.p === p.id)?.issued || 0), render: p => { const h = HISTORY.find(x => x.p === p.id); return h ? `<small class="sub" style="margin:0">${rel(h.issued)}</small>` : '—'; } },
        { k: 'act', label: '', cls: 'act', render: p => `<div class="row-acts"><button class="btn btn-soft btn-xs" data-rx-for="${p.id}">Prescrire</button><button class="ra" data-dt-act="edit" title="Modifier la fiche"><i class="ph-bold ph-pencil-simple"></i></button></div>` },
      ],
      onRow: p => patDrawer(p.id), onAct: (a, p) => patEdit(p.id),
    })}</div>`;
  P.history = () => `<div class="page">${head('Mes ordonnances', 'Une ordonnance signée ne se modifie pas : elle se révoque, puis se refait (RM-05).', `<button class="btn btn-primary btn-sm" data-doc-page="new"><i class="ph-bold ph-plus"></i>Nouvelle ordonnance</button>`)}
    ${dt('dhist', {
      rows: () => HISTORY, placeholder: 'Code, patient, médicament…', search: h => h.code + ' ' + PATIENTS[h.p].name + ' ' + h.lines.map(l => drugById(l.d).dci).join(' '),
      tabs: { all: 'Toutes', items: labels(ST), test: (h, k) => h.s === k },
      filters: [{ k: 'period', label: 'Période', options: [['7', '7 jours'], ['30', '30 jours'], ['90', '90 jours']], test: (h, v) => dayDiff(h.issued) < +v }, { k: 'age', label: 'Patient', options: [['child', 'Enfants'], ['adult', 'Adultes']], test: (h, v) => !!PATIENTS[h.p].child === (v === 'child') }],
      cols: [
        { k: 'code', label: 'Code', sort: h => h.code, render: h => `<span class="mono" style="font-weight:700">${h.code}</span>` },
        { k: 'p', label: 'Patient', sort: h => PATIENTS[h.p].name, render: h => who(PATIENTS[h.p].name, PATIENTS[h.p].age + ' ans') },
        { k: 'issued', label: 'Émise', sort: h => +h.issued, render: h => `<small class="sub" style="margin:0">${rel(h.issued)}</small>` },
        { k: 'meds', label: 'Médicaments', render: h => `<span class="t-ell">${h.lines.map(l => drugById(l.d).dci).join(', ')}</span>` },
        { k: 'ret', label: 'Retrait', sort: h => got(h) / tot(h), render: h => `<div class="mini-prog"><div class="progress"><span style="width:${got(h) / tot(h) * 100}%"></span></div><small>${got(h)}/${tot(h)}</small></div>` },
        { k: 's', label: 'État', sort: h => h.s, render: h => chip(ST[h.s]) },
        { k: 'act', label: '', cls: 'act', render: h => `<div class="row-acts"><button class="ra" data-dt-act="view" title="Voir"><i class="ph-bold ph-eye"></i></button>${['valid', 'partial'].includes(h.s) ? `<button class="ra" data-dt-act="fix" title="Corriger (révoquer puis refaire)"><i class="ph-bold ph-pencil-simple"></i></button><button class="ra danger" data-dt-act="revoke" title="Révoquer"><i class="ph-bold ph-prohibit"></i></button>` : `<button class="ra" data-dt-act="renew" title="Renouveler"><i class="ph-bold ph-repeat"></i></button>`}</div>` },
      ],
      onRow: rxDrawer, onAct: (a, h) => rxAct(h, a),
    })}</div>`;
  P.account = () => `<div class="page">${head('Mon compte', 'Dr Mamadou Diallo · ONMS 4412')}
    <div class="grid-2b">
      <div class="card card-pad"><div class="card-head"><span class="card-title">Statut du compte</span>${chip(S_ACC.active)}</div>${flow(['pending', 'active'], ['suspended', 'revoked'], 'active', S_ACC)}
        <div style="margin-top:16px">${kv([['Identifiant', '<span class="mono">dr.mdiallo</span>'], ['N° ONMS', '<span class="mono">4412</span>'], ['Vérifié le', '12 mars 2026'], ['Spécialité', 'Médecine générale'], ['Établissement', 'Cabinet de la Corniche']])}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:14px" data-acc="edit"><i class="ph-bold ph-pencil-simple"></i>Modifier mes informations</button></div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">Signature électronique</span><span class="chip chip-green"><i class="ph-fill ph-seal-check"></i>Active</span></div>
        ${kv([['Algorithme', 'ECDSA P-256'], ['Créée le', '12 mars 2026'], ['Appareil', 'iPhone · Safari'], ['Ordonnances signées', '1 284']])}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-ghost btn-sm" data-acc="pin"><i class="ph-bold ph-password"></i>Changer mon code PIN</button><button class="btn btn-danger btn-sm" data-acc="lost"><i class="ph-bold ph-warning"></i>J'ai perdu mon téléphone</button></div></div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">Préférences</span></div>
        <div class="toggle-row"><div><b>Alerte si un traitement n'est pas retiré</b><small>Après 3 jours sans passage en pharmacie</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div>
        <div class="toggle-row" style="margin-top:10px"><div><b>Copie de chaque ordonnance par e-mail</b><small>Pour vos archives de cabinet</small></div><label class="switch"><input type="checkbox"><span></span></label></div></div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">Sessions actives</span></div>
        ${[['desktop', 'PC du cabinet · Chrome', 'Maintenant', true], ['device-mobile', 'iPhone · Safari', 'Il y a 2 h', false]].map(([ic, n, t, me]) => `<div class="list-row"><span class="pill-ico" style="width:38px;height:38px;background:var(--mint);color:var(--green)"><i class="ph-duotone ph-${ic}"></i></span><div><b style="font-size:14px">${n}</b><small style="display:block;color:var(--muted)">${t}</small></div><div class="end">${me ? '<span class="chip chip-green">Cette session</span>' : '<button class="btn btn-ghost btn-xs" data-acc="logout">Déconnecter</button>'}</div></div>`).join('')}</div>
    </div></div>`;

  // --- Espace « Rendez-vous » du médecin : agenda de la semaine, liste, disponibilités
  const JOURS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'], JOURS_L = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const dayLong = d => `${JOURS[d.getDay()]} ${fmtD(d)}`;
  const kpi = (ic, bg, col, v, l) => `<div class="kpi"><div class="ki" style="background:${bg};color:${col}"><i class="ph-duotone ph-${ic}"></i></div><div class="v">${v}</div><small>${l}</small></div>`;
  P.agenda = () => {
    const tab = st.agTab || 'day', n = myAppts().filter(a => a.status === 'confirmed' && a.at >= TODAY).length;
    return `<div class="page">${head('Rendez-vous', `Consultations au cabinet · ${n} rendez-vous à venir · vos créneaux libres sont proposés aux patients par ${MASC_NAME}.`, `<button class="btn btn-primary btn-sm" data-ag-new><i class="ph-bold ph-plus"></i>Ajouter un rendez-vous</button>`)}
      <div class="dt-tabs ag-tabs">${[['day', 'calendar-check', 'Agenda'], ['list', 'list-bullets', 'Liste des rendez-vous'], ['dispo', 'clock-user', 'Mes disponibilités']].map(([k, ic, l]) => `<button class="${tab === k ? 'on' : ''}" data-ag-tab="${k}"><i class="ph-bold ph-${ic}"></i>${l}${k === 'list' && myAppts().some(a => a.isNew) ? '<span class="nb-dot"></span>' : ''}</button>`).join('')}</div>
      ${tab === 'list' ? agList() : tab === 'dispo' ? agDispo() : agDay()}</div>`;
  };
  function agDay() {
    const day = st.agDay || 0, d0 = AG.at(day, 0), slots = AG.slotsOf('diallo', day), C = AG.cfg;
    const busy = slots.filter(s => s.state === 'busy'), fj = busy.filter(s => s.appt.src === 'fadjou').length, free = slots.filter(s => s.state === 'free').length;
    const cancelled = myAppts().filter(a => a.status === 'cancelled' && sameDay(a.at, d0));
    const off = AG.offOn(d0), closedDay = !C.week[d0.getDay()].on;
    const week = `<div class="ag-week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = AG.at(i, 0), k = myAppts().filter(a => sameDay(a.at, d) && a.status !== 'cancelled').length, x = AG.offOn(d) || !C.week[d.getDay()].on; return `<button data-ag-day="${i}" class="${i === day ? 'on' : ''} ${x && !k ? 'off' : ''}"><small>${i === 0 ? "Auj." : JOURS[d.getDay()]}</small><b>${d.getDate()}</b><span>${x && !k ? (AG.offOn(d) ? 'Absent' : 'Fermé') : k + ' rdv'}</span></button>`; }).join('')}</div>`;
    let pause = null;
    const rows = slots.map((s, i) => {
      let pre = '';
      const prev = slots[i - 1];
      if (prev && s.at - prev.at > C.step * 6e4) pre = `<div class="ag-pause"><span>${fmtT(new Date(+prev.at + C.step * 6e4))} – ${fmtT(s.at)} · pause</span></div>`;
      const t = `<span class="ag-t">${fmtT(s.at)}</span>`;
      if (s.state === 'busy') { const a = s.appt, p = PATIENTS[a.p]; return pre + `<div class="ag-row busy st-${a.status} ${a.isNew ? 'is-new' : ''}" data-ag="${a.id}">${t}<div class="ag-b">${who(p.name, `${p.age} ans · ${esc(a.motif)}`)}<div class="end">${a.isNew ? '<span class="new-tag">Nouveau</span>' : ''}${srcChip(a)}${chip(S_RDV[a.status])}</div></div></div>`; }
      if (s.state === 'closed') return pre + `<div class="ag-row closed">${t}<div class="ag-b"><span><i class="ph-bold ph-lock-simple"></i>Bloqué · non proposé aux patients</span><button class="btn btn-ghost btn-xs" data-ag-close="${AG.key(s.at)}">Débloquer</button></div></div>`;
      if (s.state === 'past') return pre + `<div class="ag-row past">${t}<div class="ag-b"><span>Passé</span></div></div>`;
      return pre + `<div class="ag-row free">${t}<div class="ag-b"><span><i class="ph-bold ph-sparkle"></i>${C.fj ? `Libre · proposé par ${MASC_NAME}` : 'Libre'}</span><span class="ag-fa"><button class="btn btn-ghost btn-xs" data-ag-new="${+s.at}"><i class="ph-bold ph-plus"></i>Réserver</button><button class="btn btn-ghost btn-xs" data-ag-close="${AG.key(s.at)}"><i class="ph-bold ph-lock-simple"></i>Bloquer</button></span></div></div>`;
    }).join('');
    const empty = off ? `<div class="ag-empty"><i class="ph-duotone ph-airplane-tilt"></i><b>Absent ce jour</b><small>${esc(off.motif)} · aucun créneau proposé par ${MASC_NAME}</small><button class="btn btn-ghost btn-sm" data-ag-tab="dispo">Gérer mes absences</button></div>`
      : closedDay ? `<div class="ag-empty"><i class="ph-duotone ph-moon-stars"></i><b>Cabinet fermé le ${JOURS_L[d0.getDay()].toLowerCase()}</b><small>Ouvrez des horaires dans « Mes disponibilités ».</small><button class="btn btn-ghost btn-sm" data-ag-tab="dispo">Modifier mes horaires</button></div>` : '';
    const wk = C.week[d0.getDay()];
    return `${week}
      <div class="kpis">${kpi('calendar-check', 'var(--mint)', 'var(--green)', busy.length, 'Rendez-vous')}${kpi('sparkle', 'rgba(122,201,67,.2)', 'var(--green-700)', fj, `Pris avec ${MASC_NAME}`)}${kpi('clock', 'var(--blue-soft)', 'var(--blue)', free, 'Créneaux libres')}${kpi('calendar-x', 'var(--red-soft)', 'var(--red)', cancelled.length, 'Annulés')}</div>
      <div class="ag-grid"><div class="card card-pad"><div class="card-head"><span class="card-title">${JOURS_L[d0.getDay()]} ${fmtD(d0)}</span><span class="eyebrow">${wk.on && !off ? wk.r.map(r => r.join('–')).join(' · ') + ' · ' + C.step + ' min' : ''}</span></div>${empty || rows}
        ${cancelled.length ? `<div class="mini-h">Annulés</div>${cancelled.map(a => `<div class="ag-row cancelled" data-ag="${a.id}"><span class="ag-t">${fmtT(a.at)}</span><div class="ag-b">${who(PATIENTS[a.p].name, esc(a.motif))}<div class="end">${chip(S_RDV.cancelled)}</div></div></div>`).join('')}` : ''}</div>
        <div class="ag-side">
          <div class="card card-pad"><div class="card-head"><span class="card-title">Mes disponibilités</span><button class="btn btn-ghost btn-xs" data-ag-tab="dispo"><i class="ph-bold ph-pencil-simple"></i>Modifier</button></div>
            ${kv([['Lundi', AG.hoursOf(1)], ['Samedi', AG.hoursOf(6)], ['Durée', C.step + ' min'], ['Tarif', C.fee + ' FCFA']])}
            <div class="toggle-row" style="margin-top:14px"><div><b>${MASC_NAME} peut réserver</b><small>Les patients prennent rendez-vous seuls</small></div><label class="switch"><input type="checkbox" ${C.fj ? 'checked' : ''} data-dp-set="fj"><span></span></label></div></div>
          <div class="card card-pad"><div class="card-head"><span class="card-title">Cycle d'un rendez-vous</span></div>${flow(['confirmed', 'arrived', 'inconsult', 'done'], ['cancelled', 'noshow'], 'arrived', S_RDV)}
            <p class="ag-help">Réservé (avec ${MASC_NAME} ou au cabinet) → le patient arrive → consultation → ordonnance signée sur Fadju. Un patient qui ne vient pas passe en <b>Absent</b>.</p></div>
          <div class="alert alert-green"><i class="ph-duotone ph-sparkle"></i><div><b>Pré-consultation par ${MASC_NAME}</b>Chaque rendez-vous pris avec ${MASC_NAME} arrive avec une fiche : symptômes, durée, température, allergies. ${MASC_NAME} évoque une piste, jamais un diagnostic.</div></div>
        </div></div>`;
  }
  function agList() {
    const now = +TODAY;
    return dt('drdv', {
      rows: () => myAppts().slice().sort((a, b) => { const fa = +a.at >= now - 864e5 / 2, fb = +b.at >= now - 864e5 / 2; return fa !== fb ? (fa ? -1 : 1) : fa ? a.at - b.at : b.at - a.at; }),
      placeholder: 'Patient, motif, n° de rendez-vous…', search: a => PATIENTS[a.p].name + ' ' + a.motif + ' ' + a.id,
      tabs: { all: 'Tous', items: labels(S_RDV), test: (a, k) => a.status === k },
      filters: [
        { k: 'per', label: 'Période', options: [['today', "Aujourd'hui"], ['week', '7 prochains jours'], ['past', 'Passés']], test: (a, v) => v === 'today' ? sameDay(a.at, TODAY) : v === 'week' ? (+a.at >= now && +a.at < now + 7 * 864e5) || sameDay(a.at, TODAY) : +a.at < now && !sameDay(a.at, TODAY) },
        { k: 'src', label: 'Origine', options: [['fadjou', MASC_NAME], ['cabinet', 'Cabinet']], test: (a, v) => a.src === v },
      ],
      cols: [
        { k: 'at', label: 'Date', sort: a => +a.at, render: a => `<b>${dayWord(a.at) === fmtD(a.at) ? dayLong(a.at) : dayWord(a.at)}</b><small class="sub">${fmtT(a.at)}</small>` },
        { k: 'p', label: 'Patient', sort: a => PATIENTS[a.p].name, render: a => who(PATIENTS[a.p].name, PATIENTS[a.p].age + ' ans · ' + PATIENTS[a.p].phone) },
        { k: 'm', label: 'Motif', render: a => `<span class="t-ell">${esc(a.motif)}</span>${a.fiche ? `<small class="sub"><i class="ph-fill ph-sparkle" style="color:var(--green)"></i> Fiche ${MASC_NAME}</small>` : ''}` },
        { k: 'src', label: 'Origine', sort: a => a.src, render: srcChip },
        { k: 's', label: 'État', sort: a => a.status, render: a => (a.isNew ? '<span class="new-tag" style="margin-right:6px">Nouveau</span>' : '') + chip(S_RDV[a.status]) },
        { k: 'act', label: '', cls: 'act', render: a => `<div class="row-acts"><button class="ra" data-dt-act="view" title="Voir la fiche"><i class="ph-bold ph-eye"></i></button>${a.status === 'confirmed' ? `<button class="ra" data-dt-act="arrive" title="Patient arrivé"><i class="ph-bold ph-check"></i></button><button class="ra" data-dt-act="move" title="Reporter"><i class="ph-bold ph-clock-clockwise"></i></button><button class="ra danger" data-dt-act="cancel" title="Annuler"><i class="ph-bold ph-x"></i></button>` : ''}${a.status === 'arrived' ? `<button class="ra" data-dt-act="start" title="Commencer"><i class="ph-bold ph-play"></i></button>` : ''}${a.status === 'inconsult' ? `<button class="ra" data-dt-act="rx" title="Rédiger l'ordonnance"><i class="ph-bold ph-note-pencil"></i></button>` : ''}</div>` },
      ],
      rowCls: a => a.isNew ? 'is-new' : '',
      onRow: apptDrawer, onAct: (k, a) => k === 'view' ? apptDrawer(a) : apptAct(a, k),
    });
  }
  function agDispo() {
    const C = AG.cfg, order = [1, 2, 3, 4, 5, 6, 0];
    const perWeek = order.reduce((s, i) => s + (C.week[i].on ? C.week[i].r.reduce((x, [a, b]) => x + Math.max(0, Math.floor((AG.toMin(b) - AG.toMin(a)) / C.step)), 0) : 0), 0);
    return `<div class="dp-grid">
      <div class="card card-pad"><div class="card-head"><span class="card-title">Horaires de consultation</span><span class="chip chip-green"><i class="ph-fill ph-sparkle"></i>${perWeek} créneaux / semaine</span></div>
        <p class="ag-help" style="margin:0 0 12px">Ce sont les seuls créneaux que ${MASC_NAME} propose aux patients. Les modifications s'appliquent tout de suite.</p>
        ${order.map(i => { const w = C.week[i]; return `<div class="dp-day ${w.on ? '' : 'off'}"><label class="switch"><input type="checkbox" data-dp-on="${i}" ${w.on ? 'checked' : ''}><span></span></label><b>${JOURS_L[i]}</b>
          <div class="dp-r">${w.on ? w.r.map((r, j) => `<span class="dp-range"><input type="time" step="900" value="${r[0]}" data-dp-t="${i}|${j}|0"><span>à</span><input type="time" step="900" value="${r[1]}" data-dp-t="${i}|${j}|1"><button class="ra danger" data-dp-del="${i}|${j}" title="Retirer cette plage"><i class="ph-bold ph-x"></i></button></span>`).join('') + `<button class="btn btn-ghost btn-xs" data-dp-add="${i}"><i class="ph-bold ph-plus"></i>Plage</button>` : '<span class="dp-closed">Fermé</span>'}</div></div>`; }).join('')}
      </div>
      <div class="ag-side">
        <div class="card card-pad"><div class="card-head"><span class="card-title">Réglages des rendez-vous</span></div>
          <div class="form-grid">
            <div class="field"><label>Durée d'une consultation</label><select class="input" data-dp-set="step">${[15, 20, 30, 45, 60].map(m => `<option value="${m}" ${C.step === m ? 'selected' : ''}>${m} min</option>`).join('')}</select></div>
            <div class="field"><label>Tarif (FCFA)</label><input class="input" data-dp-set="fee" value="${esc(C.fee)}"></div>
            <div class="field full"><label>Réservation possible jusqu'à</label><select class="input" data-dp-set="lead">${[[1, '1 h avant'], [2, '2 h avant'], [24, 'La veille']].map(([v, l]) => `<option value="${v}" ${C.lead === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          </div>
          <div class="toggle-row" style="margin-top:14px"><div><b>${MASC_NAME} peut réserver</b><small>Sinon, seuls le cabinet et le secrétariat ajoutent des rendez-vous</small></div><label class="switch"><input type="checkbox" ${C.fj ? 'checked' : ''} data-dp-set="fj"><span></span></label></div>
          <div class="toggle-row" style="margin-top:10px"><div><b>Rappel WhatsApp au patient</b><small>1 h avant le rendez-vous</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div></div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Absences & congés</span></div>
          ${C.off.length ? C.off.map(o => `<div class="list-row"><span class="pill-ico" style="width:38px;height:38px;background:var(--amber-soft);color:var(--amber)"><i class="ph-duotone ph-airplane-tilt"></i></span><div><b style="font-size:14px">${esc(o.motif)}</b><small style="display:block;color:var(--muted)">Du ${dayLong(o.from)} au ${dayLong(o.to)}</small></div><div class="end"><button class="ra danger" data-off-del="${o.id}" title="Supprimer"><i class="ph-bold ph-trash"></i></button></div></div>`).join('') : '<div class="empty" style="padding:14px">Aucune absence prévue</div>'}
          <div class="form-grid" style="margin-top:12px"><div class="field"><label>Du</label><input class="input" type="date" id="offFrom" value="2026-11-20"></div><div class="field"><label>Au</label><input class="input" type="date" id="offTo" value="2026-11-20"></div><div class="field full"><label>Motif</label><input class="input" id="offMot" placeholder="ex. Congé, formation…"></div></div>
          <button class="btn btn-dark btn-sm btn-block" style="margin-top:12px" data-off-add><i class="ph-bold ph-plus"></i>Ajouter l'absence</button></div>
      </div></div>`;
  }
  function newAppt(ts) {
    const opts = [0, 1, 2, 3, 4, 5, 6].flatMap(d => AG.slotsOf('diallo', d).filter(s => s.state === 'free').map(s => s.at));
    const pats = Object.keys(PATIENTS).map(k => [k, `${PATIENTS[k].name} · ${PATIENTS[k].phone}`]).sort((a, b) => a[1].localeCompare(b[1]));
    formDrawer({ eyebrow: 'Rendez-vous au cabinet', title: 'Ajouter un rendez-vous', ok: 'Réserver', note: 'Pour un patient qui appelle ou passe au cabinet. Il reçoit la confirmation par SMS / WhatsApp.',
      values: { slot: ts ? String(ts) : opts[0] ? String(+opts[0]) : '' },
      fields: [{ k: 'p', label: 'Patient', type: 'select', options: pats, req: true }, { k: 'slot', label: 'Créneau', type: 'select', options: opts.map(t => [String(+t), `${dayLong(t)} · ${fmtT(t)}`]), req: true }, { k: 'motif', label: 'Motif', req: true, ph: 'ex. Contrôle tension' }],
      onSave: v => { const a = AG.add({ p: v.p, at: new Date(+v.slot), motif: v.motif }); drawer.close(); st.agDay = Math.max(0, -dayDiff(a.at)); show('agenda'); toast('Rendez-vous ajouté', `${PATIENTS[a.p].name} · ${dayLong(a.at)} ${fmtT(a.at)} · SMS envoyé`, 'green', 'calendar-check'); } });
  }
  function dpChange(e) {
    const el = e.target, C = AG.cfg;
    if (el.dataset.dpOn) { const w = C.week[+el.dataset.dpOn]; w.on = el.checked; if (w.on && !w.r.length) w.r.push(['08:00', '12:00']); show('agenda'); return toast(w.on ? `${JOURS_L[+el.dataset.dpOn]} ouvert` : `${JOURS_L[+el.dataset.dpOn]} fermé`, `${MASC_NAME} ${w.on ? 'propose' : 'ne propose plus'} ces créneaux`, w.on ? 'green' : 'amber', 'clock'); }
    if (el.dataset.dpT) { const [i, j, k] = el.dataset.dpT.split('|').map(Number), r = C.week[i].r[j]; r[k] = el.value; if (AG.toMin(r[1]) <= AG.toMin(r[0])) { toast('Plage invalide', 'L\'heure de fin doit être après le début', 'red', 'warning'); r[k] = k ? '12:00' : '08:00'; } show('agenda'); return; }
    if (el.dataset.dpSet) { const k = el.dataset.dpSet; C[k] = el.type === 'checkbox' ? el.checked : ['step', 'lead'].includes(k) ? +el.value : el.value; if (k === 'fj') toast(C.fj ? `${MASC_NAME} peut réserver` : `${MASC_NAME} ne réserve plus`, C.fj ? 'Vos créneaux libres sont proposés aux patients' : 'Les patients devront appeler le cabinet', C.fj ? 'green' : 'amber', 'sparkle'); else toast('Réglage enregistré', k === 'step' ? `Consultations de ${C.step} min` : k === 'lead' ? 'Délai de réservation mis à jour' : `Tarif : ${C.fee} FCFA`, 'green', 'check'); show('agenda'); }
  }
  function dpClick(t) {
    const C = AG.cfg;
    const tb = t.closest('[data-ag-tab]'); if (tb) { st.agTab = tb.dataset.agTab; drawer.close(); show('agenda'); return true; }
    const nw = t.closest('[data-ag-new]'); if (nw) { newAppt(nw.dataset.agNew ? +nw.dataset.agNew : 0); return true; }
    const ad = t.closest('[data-dp-add]'); if (ad) { const w = C.week[+ad.dataset.dpAdd], last = w.r[w.r.length - 1]; w.r.push(last ? [last[1] < '15:00' ? '15:00' : last[1], last[1] < '15:00' ? '18:00' : '20:00'] : ['08:00', '12:00']); show('agenda'); return true; }
    const dl = t.closest('[data-dp-del]'); if (dl) { const [i, j] = dl.dataset.dpDel.split('|').map(Number); C.week[i].r.splice(j, 1); if (!C.week[i].r.length) C.week[i].on = false; show('agenda'); toast('Plage retirée', JOURS_L[i], 'amber', 'clock'); return true; }
    const od = t.closest('[data-off-del]'); if (od) { C.off.splice(C.off.findIndex(o => o.id === +od.dataset.offDel), 1); show('agenda'); toast('Absence supprimée', `${MASC_NAME} propose de nouveau ces jours`, 'green', 'calendar-check'); return true; }
    if (t.closest('[data-off-add]')) {
      const f = $('#offFrom').value, to = $('#offTo').value, m = $('#offMot').value.trim() || 'Absence';
      if (!f || !to || to < f) { toast('Dates invalides', 'La date de fin doit être après le début', 'red', 'warning'); return true; }
      const o = { id: Date.now(), from: new Date(f + 'T00:00'), to: new Date(to + 'T00:00'), motif: m }; C.off.push(o);
      const hit = myAppts().filter(a => a.status === 'confirmed' && AG.offOn(a.at) === o).length;
      show('agenda'); toast('Absence ajoutée', hit ? `${hit} rendez-vous déjà pris sur ces dates : à reporter` : `${MASC_NAME} ne proposera aucun créneau ces jours-là`, hit ? 'amber' : 'green', 'airplane-tilt'); return true;
    }
    return false;
  }

  // --- Détail d'une ordonnance (médecin)
  function rxEv(h) {
    const ev = [[h.issued, 'Signée et envoyée', PATIENTS[h.p].phone], [new Date(h.issued.getTime() + 6e4), 'Reçue par le patient', 'WhatsApp + SMS']];
    if (got(h) > 0) ev.unshift([new Date(h.issued.getTime() + Math.min(5 * 36e5, (TODAY - h.issued) / 2)), h.s === 'closed' ? 'Entièrement délivrée' : 'Délivrance partielle', 'Pharmacie de la Nation', h.s === 'closed' ? '' : 'amber']);
    if (h.s === 'cancel') ev.unshift([new Date(Math.min(TODAY, h.issued.getTime() + 864e5)), 'Révoquée', h.reason, 'red']);
    if (h.s === 'expired') ev.unshift([new Date(h.issued.getTime() + (h.ctrl ? 14 : 90) * 864e5), 'Expirée', 'Non retirée dans le délai légal', 'grey']);
    return [...h.events, ...ev];
  }
  function rxDrawer(h) {
    const p = PATIENTS[h.p], open = ['valid', 'partial'].includes(h.s);
    drawer.open(`<div class="dr-head"><div><span class="eyebrow">Ordonnance${h.ctrl ? ' · réglementée' : ''}</span><h2 class="mono">${h.code}</h2><small>${p.name} · ${p.age} ans · ${fmtDT(h.issued)}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Cycle de vie</span>${flow(['valid', 'partial', 'closed'], ['cancel', 'expired'], h.s, ST, 1)}</div>
        ${h.s === 'cancel' ? `<div class="alert alert-red"><i class="ph-duotone ph-prohibit"></i><div><b>Révoquée</b>${h.reason}. Le QR est refusé dans toutes les pharmacies.</div></div>` : ''}
        <div class="dr-sec"><span class="eyebrow">Médicaments et retrait</span>${h.lines.map(l => { const d = drugById(l.d); return `<div class="list-row">${drugIco(d, 38)}<div style="flex:1"><b style="font-size:14px">${d.dci} ${d.dose}</b><small style="display:block;color:var(--muted)">${l.pos}</small><div class="progress" style="height:6px;margin-top:6px"><span class="p-now" style="width:${l.got / l.q * 100}%"></span></div></div><small style="font-weight:700;white-space:nowrap">${l.got}/${l.q} ${unit(d)}${l.q > 1 ? 's' : ''}</small></div>`; }).join('')}</div>
        <div class="dr-sec"><span class="eyebrow">Suivi</span>${tl(rxEv(h))}</div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="pdf"><i class="ph-bold ph-printer"></i>Imprimer</button>${open ? `<button class="btn btn-ghost btn-sm" data-da="resend"><i class="ph-bold ph-paper-plane-tilt"></i>Renvoyer</button><button class="btn btn-ghost btn-sm" data-da="fix"><i class="ph-bold ph-pencil-simple"></i>Corriger</button><button class="btn btn-danger btn-sm" data-da="revoke"><i class="ph-bold ph-prohibit"></i>Révoquer</button>` : `<button class="btn btn-primary btn-sm" data-da="renew"><i class="ph-bold ph-repeat"></i>Renouveler</button>`}</div>`,
    a => rxAct(h, a));
  }
  function copyToBuilder(h) { st.patient = h.p; st.drug = null; st.lines = h.lines.map(l => ({ d: l.d, pos: l.pos, q: l.q, ns: l.ns })); drawer.close(); go('doctor'); show('new'); }
  function rxAct(h, a) {
    if (a === 'view') return rxDrawer(h);
    if (a === 'pdf') return toast('PDF prêt', 'Version imprimable avec QR et code de secours', 'green', 'printer');
    if (a === 'resend') { h.events.unshift([new Date(), 'Lien renvoyé au patient', 'WhatsApp + SMS']); toast('Lien renvoyé', PATIENTS[h.p].phone, 'green', 'paper-plane-tilt'); return rxDrawer(h); }
    const revoke = (reason, after) => { h.s = 'cancel'; h.reason = reason; const x = DB.rx.find(r => r.code === h.code); if (x) { x.status = 'revoked'; x.reason = reason; } after ? after() : (show(st.page), rxDrawer(h)); };
    if (a === 'revoke') return ask({ title: `Révoquer ${h.code} ?`, text: 'Le QR code sera immédiatement refusé dans toutes les pharmacies. Le patient est prévenu par SMS.', icon: 'prohibit', reasons: ['Erreur de posologie', 'Erreur de patient', 'Changement de traitement', 'Interaction découverte'], ok: 'Révoquer' },
      ({ reason }) => { revoke(reason); toast('Ordonnance révoquée', h.code + ' · patient notifié', 'red', 'prohibit'); });
    if (a === 'fix') return ask({ title: 'Corriger cette ordonnance ?', text: 'Une ordonnance signée ne se modifie pas. Fadju la révoque et ouvre une copie à corriger, que vous signerez à nouveau. Le patient reçoit la nouvelle version.', icon: 'pencil-simple', kind: 'amber', reasons: ['Erreur de posologie', 'Durée à ajuster', 'Médicament à remplacer'], ok: 'Révoquer et corriger', okKind: 'btn-dark' },
      ({ reason }) => { revoke('Corrigée · ' + reason, () => copyToBuilder(h)); toast('Copie prête à corriger', 'L\'ancienne version est révoquée', 'amber', 'pencil-simple'); });
    if (a === 'renew') {
      if (h.ctrl) return toast('Renouvellement interdit', 'Substance réglementée : nouvelle prescription complète requise (RM-04)', 'red', 'lock-simple');
      copyToBuilder(h); toast('Renouvellement', 'Vérifiez puis signez : c\'est une nouvelle ordonnance', 'green', 'repeat');
    }
  }
  function patDrawer(k) {
    const p = PATIENTS[k], hs = HISTORY.filter(h => h.p === k);
    drawer.open(`<div class="dr-head"><div class="who big"><span class="av" style="background:${avColor(p.name)}">${initials(p.name)}</span><div><span class="eyebrow">Patient</span><h2>${p.name}</h2><small>${p.age} ans · ${p.phone}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="emergency" style="margin-bottom:16px"><small>FICHE D'URGENCE</small><div style="font-family:var(--f-display);font-size:20px;font-weight:800;margin-top:2px">${p.name}</div><small>${p.age} ans · ${p.weight}</small><div class="blood">${p.blood}</div><div class="al">${p.allergies.length ? p.allergies.map(a => `<span><i class="ph-bold ph-warning"></i> ${a}</span>`).join('') : '<span>Aucune allergie connue</span>'}</div></div>
        <div class="dr-sec"><span class="eyebrow">Vos ordonnances pour ce patient (${hs.length})</span>${hs.length ? hs.slice(0, 6).map(h => `<div class="list-row click" data-da="rx:${h.code}"><span class="mono" style="font-weight:700">${h.code}</span><small style="color:var(--muted)">${rel(h.issued)}</small><div class="end">${chip(ST[h.s])}</div></div>`).join('') : '<div class="empty">Aucune ordonnance</div>'}</div>
        <div class="alert alert-green"><i class="ph-duotone ph-lock-key"></i><div><b>Accès limité</b>Vous ne voyez que vos propres ordonnances et les allergies déclarées.</div></div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="edit"><i class="ph-bold ph-pencil-simple"></i>Modifier la fiche</button><button class="btn btn-primary btn-sm" data-da="rx"><i class="ph-bold ph-plus"></i>Prescrire</button></div>`,
    a => { if (a === 'edit') return patEdit(k); if (a === 'rx') { st.patient = k; st.lines = []; st.drug = null; drawer.close(); return show('new'); } if (a.startsWith('rx:')) return rxDrawer(HISTORY.find(h => h.code === a.slice(3))); });
  }
  function patEdit(k) {
    const p = PATIENTS[k];
    formDrawer({ eyebrow: 'Fiche patient', title: p.name, note: 'Une allergie ajoutée ici bloque immédiatement les molécules concernées lors de la prescription.', values: { ...p, al: p.allergies.join(', ') },
      fields: [{ k: 'weight', label: 'Poids', half: true }, { k: 'blood', label: 'Groupe sanguin', type: 'select', options: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'], half: true }, { k: 'al', label: 'Allergies', hint: 'Séparées par des virgules, ex. Pénicilline, Aspirine' }],
      onSave: v => { p.weight = v.weight; p.blood = v.blood; p.allergies = v.al.split(',').map(x => x.trim()).filter(Boolean); toast('Fiche mise à jour', p.name, 'green', 'check'); show(st.page); patDrawer(k); } });
  }

  // --- Logique du constructeur
  const takesPerDay = () => st.freq.filter(Boolean).length;
  const qty = d => { if (!d) return 0; if (d.form === 'Inhalateur' || d.form === 'Sirop') return 1; return Math.max(1, Math.ceil(takesPerDay() * st.perTake * st.days / d.box)); };
  const unit = d => d.form === 'Sirop' ? 'flacon' : d.form === 'Inhalateur' ? 'inhalateur' : 'boîte';
  const posology = () => { const when = FREQ.filter((_, i) => st.freq[i]).map(f => f[1].toLowerCase()); return `${st.perTake} ${when.length ? when.join(', ') : 'à la demande'} · ${st.days} jour${st.days > 1 ? 's' : ''}`; };
  const conflict = d => d && d.fam === 'penicillin' && PATIENTS[st.patient].allergies.includes('Pénicilline');

  function refreshDrug() {
    const d = st.drug && drugById(st.drug), al = $('#drugAlert');
    if (!al) return;
    $('#qtyOut').innerHTML = d ? `${qty(d)} <small style="font-size:13px;color:var(--muted);font-family:var(--f-body);font-weight:600">${unit(d)}${qty(d) > 1 ? 's' : ''} (auto)</small>` : '—';
    let h = '';
    if (conflict(d)) h = `<div class="alert alert-red shake"><i class="ph-fill ph-warning-octagon"></i><div><b>Allergie à la pénicilline</b>${PATIENTS[st.patient].name.split(' ')[0]} est allergique. Cette molécule est bloquée.<div style="margin-top:8px"><button class="btn btn-danger btn-xs" data-swap="azit"><i class="ph-bold ph-swap"></i>Remplacer par Azithromycine 500 mg</button></div></div></div>`;
    else if (d?.ctrl) h = `<div class="alert alert-dark"><i class="ph-duotone ph-lock-key"></i><div><b>Substance réglementée</b><span style="opacity:.75">Validité limitée à 14 jours · non renouvelable · délivrance tracée.</span></div></div>`;
    else if (d) h = `<div class="alert alert-green"><i class="ph-duotone ph-check-circle"></i><div><b>${d.dci} ${d.dose}</b>${d.form} · ${d.gen.length ? d.gen.length + ' générique(s) disponible(s)' : 'pas de générique'} · aucune contre-indication connue</div></div>`;
    al.innerHTML = h;
    $('#addLine').disabled = !d || conflict(d);
  }
  function renderPaper() {
    const el = $('#rxPaper'); if (!el) return;
    const p = PATIENTS[st.patient], ctrl = st.lines.some(l => drugById(l.d).ctrl);
    html(el, `
      <div class="rp-head"><div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1"><img src="assets/logo_full_light.png" alt=""><span class="chip" style="background:rgba(255,255,255,.12);color:#fff">Aperçu</span></div>
        <div style="position:relative;z-index:1;margin-top:14px"><div style="font-family:var(--f-display);font-size:20px;font-weight:800">Dr Mamadou Diallo</div><div style="font-size:12.5px;opacity:.6">Médecine générale · ONMS 4412 · Cabinet de la Corniche</div></div></div>
      <div class="rp-meta"><div><small>Patient</small><b>${p.name}</b><div style="font-size:12px;color:var(--muted)">${p.age} ans · ${p.weight}</div></div><div><small>Date · validité</small><b>9 nov. 2026</b><div style="font-size:12px;color:${ctrl ? 'var(--red)' : 'var(--muted)'};font-weight:${ctrl ? 700 : 400}">${ctrl ? '14 jours (réglementé)' : '3 mois'}</div></div></div>
      <div class="rp-lines">${st.lines.length ? st.lines.map((l, i) => { const d = drugById(l.d); return `<div class="rp-line"><span class="n">${i + 1}</span><div><b>${d.dci} ${d.dose}</b><small>${d.form} · ${l.pos}</small><small style="font-weight:700;color:var(--text)">${l.q} ${unit(d)}${l.q > 1 ? 's' : ''}</small>
          <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap">${l.ns ? '<span class="chip chip-red" style="height:22px;font-size:11px"><i class="ph-bold ph-lock-simple"></i>NS</span>' : '<span class="chip chip-green" style="height:22px;font-size:11px">Générique autorisé</span>'}${d.ctrl ? '<span class="chip chip-dark" style="height:22px;font-size:11px">Réglementé</span>' : ''}</div></div><button class="rm" data-rm="${i}" title="Retirer"><i class="ph-bold ph-x"></i></button></div>`; }).join('')
        : `<div class="empty"><i class="ph-duotone ph-prescription"></i>Ajoutez un premier médicament</div>`}</div>
      <div class="rp-foot">
        <button class="btn btn-primary btn-lg btn-block" id="signBtn" ${st.lines.length ? '' : 'disabled'}><i class="ph-bold ph-signature"></i>Signer et envoyer</button>
        <div style="display:flex;justify-content:center;gap:14px;margin-top:10px;font-size:12px;color:var(--muted)"><span><i class="ph-bold ph-chat-text"></i> SMS</span><span><i class="ph-bold ph-whatsapp-logo"></i> WhatsApp</span><span><i class="ph-bold ph-device-mobile"></i> App</span></div>
      </div>`);
  }
  function acRender(q) {
    const list = $('#drugList'); q = q.trim().toLowerCase();
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const res = q ? DRUGS.filter(d => prescribable(d) && norm(d.dci + ' ' + d.brand).includes(norm(q))) : DRUGS.filter(prescribable).slice(0, 6);
    list.innerHTML = res.length ? res.map((d, i) => `<div class="ac-item ${i === 0 ? 'hi' : ''}" data-drug="${d.id}">${drugIco(d)}<div><b>${d.dci} ${d.dose}</b><small>${d.brand} · ${d.form}</small></div><div class="tags">${d.ctrl ? '<span class="chip chip-dark">Réglementé</span>' : ''}${conflict(d) ? '<span class="chip chip-red">Allergie</span>' : ''}${d.gen.length ? '<span class="chip chip-green">Générique</span>' : ''}</div></div>`).join('') : `<div class="empty" style="padding:16px">Aucun résultat</div>`;
    list.classList.add('open');
  }
  function pickDrug(id) {
    st.drug = id; const d = drugById(id);
    $('#drugQ').value = `${d.dci} ${d.dose}`;
    $('#drugList').classList.remove('open');
    if (d.form === 'Inhalateur') st.freq = [true, false, true, false];
    refreshDrug();
  }
  function openSign() {
    let pin = '';
    const draw = () => modal.open(`
      <div class="sign-stage">
        <span class="eyebrow">Signature électronique</span>
        <h2 style="font-size:28px;font-weight:800;margin-top:6px">Code de signature</h2>
        <p style="color:var(--muted);font-size:14px;margin-top:6px">${st.lines.length} médicament${st.lines.length > 1 ? 's' : ''} pour ${PATIENTS[st.patient].name}</p>
        <div class="pin">${[0, 1, 2, 3].map(i => `<span class="${i < pin.length ? 'on' : ''}"></span>`).join('')}</div>
        <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('')}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:16px;border:0" data-k="auto">Code démo : 1234</button>
      </div>`);
    draw();
    const box = $('#modalBox');
    box.onclick = e => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'auto') pin = '1234'; else if (k.dataset.k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k.dataset.k;
      draw(); if (pin.length === 4) { box.onclick = null; setTimeout(sealing, 250); }
    };
  }
  function sealing() {
    modal.open(`<div class="sign-stage">
      <div class="seal"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--line)" stroke-width="6"/><g class="rot"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--green)" stroke-width="6" stroke-dasharray="80 260" stroke-linecap="round"/></g><use href="#mark" x="32" y="30" width="56" height="56"/></svg></div>
      <h2 style="font-size:24px;font-weight:800;margin-top:16px">Scellement en cours…</h2>
      <p class="mono" style="color:var(--muted);font-size:12.5px;margin-top:8px" id="sealLog">Calcul de l'empreinte SHA-256</p></div>`);
    const steps = ['Signature ECDSA P-256', 'Horodatage certifié', 'Génération du jeton QR', 'Envoi SMS + WhatsApp'];
    steps.forEach((s, i) => setTimeout(() => { const l = $('#sealLog'); if (l) l.textContent = s; }, 380 * (i + 1)));
    setTimeout(signed, 1800);
  }
  function signed() {
    const code = 'FDJ-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const p = PATIENTS[st.patient];
    window.FADJU_LAST_RX = { code, patient: st.patient, lines: st.lines.map(l => ({ ...l })) };
    const ctrlRx = st.lines.some(l => drugById(l.d).ctrl);
    HISTORY.unshift({ id: code, code, p: st.patient, issued: new Date(), s: 'valid', ctrl: ctrlRx, events: [], lines: st.lines.map(l => ({ d: l.d, q: l.q, got: 0, pos: l.pos, ns: l.ns })) });
    if (st.appt) { const a = AG.get(st.appt); if (a) { a.status = 'done'; a.rx = code; a.events.unshift([AG.now(), 'Ordonnance signée et envoyée', code], [AG.now(), 'Consultation terminée', 'Dr Mamadou Diallo']); } st.appt = null; }
    DB.rx.unshift({ id: code, code, doc: 'Dr Mamadou Diallo', docId: 'MED-1000', estab: 'Cabinet de la Corniche', region: 'Dakar', patient: 'PAT-••4F2A', lines: st.lines.length, ctrl: ctrlRx, issued: new Date(), expires: new Date(Date.now() + (ctrlRx ? 14 : 90) * 864e5), status: 'active', disp: 0, child: !!p.child, hash: hexR(16), pharmacies: [], reason: null, seed: 7, events: [] });
    modal.open(`<div class="sign-stage">
      <div class="success-burst" style="margin-bottom:14px"><div class="ring"></div><div class="core"><i class="ph-bold ph-check"></i></div></div>
      <h2 style="font-size:28px;font-weight:800">Ordonnance envoyée</h2>
      <p style="color:var(--muted);font-size:14px;margin-top:6px">${p.name} l'a reçue par SMS et WhatsApp.</p>
      <div style="display:flex;gap:14px;align-items:center;justify-content:center;margin:20px 0;padding:14px;border-radius:18px;background:var(--mint-2)">
        <div class="qr-slot" data-seed="${code.charCodeAt(4) * 3 + code.charCodeAt(5)}" style="width:96px"></div>
        <div style="text-align:left"><span class="eyebrow">Code</span><div class="mono" style="font-weight:700;font-size:16px">${code}</div><span class="chip chip-green" style="margin-top:6px"><i class="ph-fill ph-seal-check"></i>Signée · horodatée</span></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-ghost" data-close id="newRx">Nouvelle</button>
        <button class="btn btn-primary" data-close data-go="pharmacy" data-scan-last>Voir en pharmacie <i class="ph-bold ph-arrow-right"></i></button>
      </div></div>`);
    $('#newRx').onclick = () => { st.lines = []; st.drug = null; st.seq++; show('new'); };
    $('[data-scan-last]').addEventListener('click', () => { ph.st.pendingLast = true; }, { capture: true });
    st.lines = []; st.drug = null; st.seq++;
    toast('Notification délivrée', `SMS + WhatsApp → ${p.phone}`, 'green', 'paper-plane-tilt');
  }

  // --- Agenda & rendez-vous (pris au cabinet ou avec Fadjou) — consultations en présentiel
  const myAppts = () => AG.list.filter(a => a.doc === 'diallo');
  const todayAppts = () => myAppts().filter(a => sameDay(a.at, TODAY) && a.status !== 'cancelled').sort((a, b) => a.at - b.at);
  const srcChip = a => a.src === 'fadjou' ? `<span class="chip chip-green"><i class="ph-fill ph-sparkle"></i>${MASC_NAME}</span>` : '<span class="chip chip-grey">Cabinet</span>';
  const NEXT = { confirmed: ['arrive', 'Arrivé'], arrived: ['start', 'Commencer'], inconsult: ['rx', 'Prescrire'] };
  function fjAlert() {
    const a = myAppts().find(x => x.isNew); if (!a) return '';
    const p = PATIENTS[a.p];
    return `<div class="fj-alert" data-ag="${a.id}">${masc('point')}<div><span class="eyebrow">Nouveau · à l'instant</span><b>${p.name} a pris rendez-vous avec ${MASC_NAME}</b><small>${dayWord(a.at)} à ${fmtT(a.at)} · ${esc(a.fiche.sym.join(', '))}</small></div><button class="btn btn-primary btn-sm">Voir la fiche <i class="ph-bold ph-arrow-right"></i></button></div>`;
  }
  function todayCard() {
    const list = todayAppts(), here = list.filter(a => ['arrived', 'inconsult'].includes(a.status)).length;
    return `<div class="card card-pad"><div class="card-head"><span class="card-title">Aujourd'hui</span><span class="chip chip-green"><span class="pip"></span>${here} au cabinet</span></div>
      <div class="today-list">${list.map(a => { const p = PATIENTS[a.p], n = NEXT[a.status]; return `<div class="list-row click ${a.status === 'done' ? 'dim' : ''} ${a.isNew ? 'is-new' : ''}" data-ag="${a.id}"><span class="mono" style="font-weight:700;width:48px;color:var(--muted)">${fmtT(a.at)}</span><div class="who"><span class="av" style="background:${avColor(p.name)}">${initials(p.name)}</span><div><b>${p.name}</b><small>${p.age} ans · ${esc(a.motif)}</small></div></div>
        <div class="end">${a.src === 'fadjou' ? `<i class="ph-fill ph-sparkle fj-ic" title="Pris avec ${MASC_NAME}"></i>` : ''}${p.allergies.length ? `<span class="chip chip-red"><i class="ph-bold ph-warning"></i>${p.allergies[0]}</span>` : ''}${n ? `<button class="btn btn-soft btn-xs" data-ag-act="${n[0]}|${a.id}">${n[1]}</button>` : chip(S_RDV[a.status])}</div></div>`; }).join('')}</div>
      <button class="btn btn-ghost btn-sm btn-block" style="margin-top:10px" data-doc-page="agenda"><i class="ph-bold ph-calendar-check"></i>Ouvrir l'agenda</button></div>`;
  }
  function apptBanner() {
    const a = st.appt && AG.get(st.appt); if (!a) return '';
    return `<div class="alert alert-green rx-appt" style="margin-bottom:18px"><i class="ph-duotone ph-stethoscope"></i><div><b>Consultation de ${fmtT(a.at)} · ${PATIENTS[a.p].name}</b>${a.fiche ? `Fiche ${MASC_NAME} : ${esc(a.fiche.sym.join(', '))}${a.fiche.temp ? ' · ' + a.fiche.temp : ''}. Le rendez-vous se clôture à la signature.` : esc(a.motif)}</div><button class="btn btn-white btn-xs" data-ag="${a.id}" style="margin-left:auto;flex-shrink:0">Voir la fiche</button></div>`;
  }
  function ficheHTML(a) {
    const f = a.fiche, p = PATIENTS[a.p];
    if (!f) return `<div class="dr-sec"><span class="eyebrow">Motif</span><p style="margin:6px 0 2px;font-weight:700">${esc(a.motif)}</p><small style="color:var(--muted)">Rendez-vous pris par le secrétariat : pas de fiche de pré-consultation.</small></div>`;
    const cur = HISTORY.find(h => h.p === a.p && ['valid', 'partial'].includes(h.s) && h.issued < a.at);
    return `<div class="dr-sec fiche-fj"><div class="ff-h"><span class="ff-ic"><i class="ph-fill ph-sparkle"></i></span><div><b>Fiche de pré-consultation</b><small>Remplie avec ${MASC_NAME} · ${fmtDT(f.at)}</small></div></div>
      ${f.words ? `<blockquote>« ${esc(f.words)} »</blockquote>` : ''}
      ${kv([['Symptômes', esc(f.sym.join(', '))], ['Depuis', f.since || '—'], ['Température', f.temp || 'Non mesurée'], ['Signes de gravité', '<span style="color:var(--green-700)">Aucun</span>'], ['Allergies', p.allergies.length ? p.allergies.map(x => `<span class="chip chip-red">${x}</span>`).join(' ') : 'Aucune connue'], ['Traitement en cours', cur ? cur.lines.map(l => drugById(l.d).dci).join(', ') : 'Aucun']])}
      <div class="alert alert-amber" style="margin-top:12px"><i class="ph-duotone ph-lightbulb"></i><div><b>Piste évoquée : ${esc(f.lead)}</b>À titre indicatif. Le diagnostic reste le vôtre.</div></div></div>`;
  }
  function apptDrawer(a) {
    if (!a) return;
    const p = PATIENTS[a.p];
    if (a.isNew) { a.isNew = false; AG.notifs.forEach(n => { if (n.appt === a.id) n.read = true; }); if (['dash', 'agenda'].includes(st.page)) show(st.page); }
    const late = a.status === 'confirmed' && a.at < TODAY;
    const acts = {
      confirmed: `<button class="btn btn-ghost btn-sm" data-da="move"><i class="ph-bold ph-clock-clockwise"></i>Reporter</button><button class="btn btn-ghost btn-sm" data-da="cancel" style="color:var(--red)"><i class="ph-bold ph-x"></i>Annuler</button>${late ? '<button class="btn btn-ghost btn-sm" data-da="noshow">Absent</button>' : ''}<button class="btn btn-primary btn-sm" data-da="arrive"><i class="ph-bold ph-check"></i>Patient arrivé</button>`,
      arrived: `<button class="btn btn-ghost btn-sm" data-da="cancel" style="color:var(--red)"><i class="ph-bold ph-x"></i>Annuler</button><button class="btn btn-primary btn-sm" data-da="start"><i class="ph-bold ph-play"></i>Commencer la consultation</button>`,
      inconsult: `<button class="btn btn-ghost btn-sm" data-da="end">Terminer sans ordonnance</button><button class="btn btn-primary btn-sm" data-da="rx"><i class="ph-bold ph-note-pencil"></i>Rédiger l'ordonnance</button>`,
      done: a.rx ? `<button class="btn btn-ghost btn-sm" data-da="viewrx"><i class="ph-bold ph-file-text"></i>Voir l'ordonnance</button>` : '',
    }[a.status] || '';
    drawer.open(`<div class="dr-head"><div class="who big"><span class="av" style="background:${avColor(p.name)}">${initials(p.name)}</span><div><span class="eyebrow">Rendez-vous · ${dayWord(a.at)} ${fmtT(a.at)}</span><h2>${p.name}</h2><small>${p.age} ans · ${p.phone}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">${chip(S_RDV[a.status])}${srcChip(a)}<span class="chip"><i class="ph-bold ph-buildings"></i>Au cabinet</span><span class="chip mono">${a.id}</span></div>
        <div class="dr-sec"><span class="eyebrow">Cycle du rendez-vous</span>${flow(['confirmed', 'arrived', 'inconsult', 'done'], ['cancelled', 'noshow'], a.status, S_RDV)}</div>
        ${a.rx ? `<div class="alert alert-green"><i class="ph-duotone ph-file-text"></i><div><b>Ordonnance émise sur Fadju</b><span class="mono">${a.rx}</span> · reçue par le patient sur WhatsApp</div></div>` : ''}
        ${ficheHTML(a)}
        <div class="dr-sec"><span class="eyebrow">Historique</span>${tl(a.events)}</div>
      </div>
      ${acts ? `<div class="dr-foot">${acts}</div>` : ''}`, k => apptAct(a, k));
    badges();
  }
  function apptAct(a, k) {
    if (!a) return;
    const p = PATIENTS[a.p], ev = (t, s, c) => a.events.unshift([AG.now(), t, s, c]);
    const after = (msg, sub, kind = 'green', ic = 'check') => { toast(msg, sub, kind, ic); if (['dash', 'agenda'].includes(st.page)) show(st.page); apptDrawer(a); };
    if (k === 'arrive') { a.status = 'arrived'; ev('Patient arrivé au cabinet', 'Pointé à l\'accueil'); return after('Patient arrivé', p.name, 'green', 'check'); }
    if (k === 'start') { a.status = 'inconsult'; ev('Consultation commencée', 'Dr Mamadou Diallo'); return after('Consultation en cours', p.name, 'green', 'stethoscope'); }
    if (k === 'end') { a.status = 'done'; ev('Consultation terminée', 'Sans ordonnance', 'grey'); return after('Consultation terminée', 'Sans ordonnance', 'green', 'check'); }
    if (k === 'rx') { if (a.status !== 'inconsult') { a.status = 'inconsult'; ev('Consultation commencée', 'Dr Mamadou Diallo'); } st.patient = a.p; st.lines = []; st.drug = null; st.appt = a.id; drawer.close(); return show('new'); }
    if (k === 'viewrx') { const h = HISTORY.find(x => x.code === a.rx); return h ? rxDrawer(h) : toast('Ordonnance ' + a.rx, 'Envoyée au patient', 'green', 'file-text'); }
    if (k === 'noshow') return ask({ title: 'Marquer absent ?', text: `${p.name} n'est pas venu(e). Un message lui propose de reprendre rendez-vous avec ${MASC_NAME}.`, icon: 'user-minus', kind: 'dark', ok: 'Marquer absent', okKind: 'btn-dark' }, () => { a.status = 'noshow'; ev('Absent', 'Message envoyé pour reprendre rendez-vous', 'grey'); after('Marqué absent', p.name, 'amber', 'user-minus'); });
    if (k === 'cancel') return ask({ title: 'Annuler ce rendez-vous ?', text: `${p.name} est prévenu(e) par WhatsApp et ${MASC_NAME} lui propose un autre créneau.`, icon: 'calendar-x', reasons: ['Médecin indisponible', 'Urgence au cabinet', 'Demande du patient', 'Doublon'], ok: 'Annuler le rendez-vous' }, ({ reason }) => { a.status = 'cancelled'; ev('Annulé par le médecin', reason + ' · patient prévenu', 'red'); after('Rendez-vous annulé', 'Patient prévenu par WhatsApp', 'red', 'calendar-x'); });
    if (k === 'move') {
      const opts = [0, 1].flatMap(d => AG.bookable('diallo', d)).slice(0, 10);
      return ask({ title: 'Reporter le rendez-vous', text: `${p.name} reçoit le nouvel horaire par WhatsApp et peut le refuser.`, icon: 'clock-clockwise', kind: 'amber', ok: 'Reporter', okKind: 'btn-primary', extra: `<div class="field"><label>Nouveau créneau</label><select class="input" data-ask="slot">${opts.map(t => `<option value="${+t}">${dayWord(t)} · ${fmtT(t)}</option>`).join('')}</select></div>` },
        v => { const old = a.at; a.at = new Date(+v.slot); ev('Reporté par le médecin', `${dayWord(old)} ${fmtT(old)} → ${dayWord(a.at)} ${fmtT(a.at)} · patient prévenu`, 'amber'); after('Rendez-vous reporté', `${dayWord(a.at)} à ${fmtT(a.at)} · patient prévenu`, 'amber', 'clock-clockwise'); });
    }
  }
  function notifDrawer() {
    const N = { new: ['sparkle', 'green'], cancel: ['calendar-x', 'red'] }, n0 = AG.unread();
    const items = AG.notifs.map(n => { const a = AG.get(n.appt), p = PATIENTS[a.p]; return `<div class="nt-row ${n.read ? '' : 'unread'}" data-da="${n.appt}"><span class="nt-ic ${N[n.kind][1]}"><i class="ph-fill ph-${N[n.kind][0]}"></i></span><div><b>${n.title}</b><small>${p.name} · ${dayWord(a.at).toLowerCase()} ${fmtT(a.at)}${a.fiche && n.kind === 'new' ? ' · ' + esc(a.fiche.sym.join(', ')) : ''}</small><small class="tm">${rel(n.at)}</small></div></div>`; }).join('');
    drawer.open(`<div class="dr-head"><div><span class="eyebrow">Notifications</span><h2>${n0 ? n0 + ' nouvelle' + (n0 > 1 ? 's' : '') : 'Tout est lu'}</h2></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div><div class="dr-body">${items}</div>`, id => apptDrawer(AG.get(id)));
    AG.notifs.forEach(n => n.read = true); badges();
  }
  function badges() {
    const b = $('#docBell .dot-badge'); if (b) b.style.display = AG.unread() ? '' : 'none';
    const nb = $('#agBadge'), k = myAppts().filter(a => a.isNew).length; if (nb) { nb.textContent = k; nb.style.display = k ? '' : 'none'; }
  }
  function ping() {
    badges();
    const n = AG.notifs.find(x => !x.read && !x.toasted); if (!n) return;
    AG.notifs.forEach(x => x.toasted = true);
    const a = AG.get(n.appt), p = PATIENTS[a.p];
    setTimeout(() => { toast(n.kind === 'new' ? 'Nouveau rendez-vous · ' + MASC_NAME : n.title, `${p.name} · ${dayWord(a.at).toLowerCase()} ${fmtT(a.at)}`, n.kind === 'new' ? 'green' : 'red', 'bell-ringing'); const bell = $('#docBell'); if (bell) { bell.classList.add('ring'); setTimeout(() => bell.classList.remove('ring'), 1700); } }, 450);
  }
  function show(page) {
    st.page = page;
    $$('#docNav button').forEach(b => b.classList.toggle('on', b.dataset.page === page));
    html($('#docPage'), P[page]());
    badges();
    if (page === 'new') { renderPaper(); refreshDrug(); bindNew(); }
  }
  function bindNew() {
    const q = $('#drugQ');
    let hi = 0;
    q.addEventListener('focus', () => acRender(q.value === '' || st.drug ? '' : q.value));
    q.addEventListener('input', () => { st.drug = null; hi = 0; acRender(q.value); refreshDrug(); });
    q.addEventListener('keydown', e => {
      const items = $$('#drugList .ac-item');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((it, i) => it.classList.toggle('hi', i === hi)); }
      if (e.key === 'Enter' && items[hi]) { e.preventDefault(); pickDrug(items[hi].dataset.drug); }
      if (e.key === 'Escape') $('#drugList').classList.remove('open');
    });
    $('#nsT').addEventListener('change', e => st.ns = e.target.checked);
  }
  document.addEventListener('click', e => { if (!e.target.closest('.ac')) $('#drugList')?.classList.remove('open'); });

  $('#view-doctor').addEventListener('change', dpChange);
  $('#view-doctor').addEventListener('click', e => {
    const t = e.target;
    if (dpClick(t)) return;
    const aga = t.closest('[data-ag-act]'); if (aga) { const [k, id] = aga.dataset.agAct.split('|'); return apptAct(AG.get(id), k); }
    const ag = t.closest('[data-ag]'); if (ag) return apptDrawer(AG.get(ag.dataset.ag));
    const agd = t.closest('[data-ag-day]'); if (agd) { st.agDay = +agd.dataset.agDay; st.agTab = 'day'; return show('agenda'); }
    const agc = t.closest('[data-ag-close]'); if (agc) { const k = agc.dataset.agClose, was = AG.closed.has(k); was ? AG.closed.delete(k) : AG.closed.add(k); toast(was ? 'Créneau rouvert' : 'Créneau fermé', was ? `${MASC_NAME} peut de nouveau le proposer` : `${MASC_NAME} ne le proposera plus`, was ? 'green' : 'amber', was ? 'lock-simple-open' : 'lock-simple'); return show('agenda'); }
    if (t.closest('#docBell')) return notifDrawer();
    const nav = t.closest('#docNav button'); if (nav) return show(nav.dataset.page);
    const pg = t.closest('[data-doc-page]'); if (pg) return show(pg.dataset.docPage);
    const rf = t.closest('[data-rx-for]'); if (rf) { st.patient = rf.dataset.rxFor; st.appt = null; st.lines = []; st.drug = null; return show('new'); }
    const acc = t.closest('[data-acc]'); if (acc) {
      const k = acc.dataset.acc;
      if (k === 'edit') return formDrawer({ eyebrow: 'Mon compte', title: 'Mes informations', note: 'Le numéro ONMS ne se modifie qu\'avec un nouveau contrôle KYC.', values: { name: 'Dr Mamadou Diallo', num: 'ONMS 4412', spec: 'Médecine générale', estab: 'Cabinet de la Corniche', phone: '+221 77 412 00 41' }, fields: [{ k: 'name', label: 'Nom', req: true }, { k: 'num', label: 'N° ONMS', ro: true, half: true }, { k: 'spec', label: 'Spécialité', type: 'select', options: SPECS, half: true }, { k: 'estab', label: 'Établissement', type: 'select', options: DB.estabs.map(e => e.name) }, { k: 'phone', label: 'Téléphone', hint: 'Un nouveau numéro sera vérifié par OTP' }], onSave: () => { drawer.close(); toast('Informations enregistrées', 'Visible sur vos prochaines ordonnances', 'green', 'check'); } });
      if (k === 'pin') return ask({ title: 'Changer le code PIN', text: 'Code OTP envoyé par SMS, puis saisie du nouveau code à 4 chiffres.', icon: 'password', kind: 'green', ok: 'Continuer', okKind: 'btn-primary' }, () => toast('Code PIN modifié', 'Utilisé pour vos prochaines signatures', 'green', 'password'));
      if (k === 'lost') return ask({ title: 'Téléphone perdu ?', text: 'Votre clé de signature est révoquée immédiatement : personne ne pourra signer à votre place. Les ordonnances déjà émises restent valides. Une nouvelle clé sera créée à votre prochaine connexion.', icon: 'warning', ok: 'Révoquer ma clé' }, () => toast('Clé révoquée', 'L\'équipe Fadju est prévenue', 'red', 'key'));
      if (k === 'logout') { acc.outerHTML = '<span class="chip chip-grey">Déconnectée</span>'; return toast('Session fermée', 'iPhone · Safari', 'green', 'sign-out'); }
    }
    const pat = t.closest('[data-pat]'); if (pat) { st.patient = pat.dataset.pat; st.appt = null; show('new'); toast('Patient sélectionné', PATIENTS[st.patient].name, 'green', 'user'); return; }
    if (t.closest('#docFind')) { toast('Patient trouvé', '3 profils rattachés à ce numéro', 'green', 'magnifying-glass'); return; }
    const it = t.closest('[data-drug]'); if (it) return pickDrug(it.dataset.drug);
    const sw = t.closest('[data-swap]'); if (sw) { pickDrug(sw.dataset.swap); toast('Alternative proposée', 'Azithromycine : pas de risque croisé', 'green', 'swap'); return; }
    const f = t.closest('[data-f]'); if (f) { st.freq[+f.dataset.f] = !st.freq[+f.dataset.f]; f.classList.toggle('on'); refreshDrug(); return; }
    const s = t.closest('[data-step]'); if (s) { const [k, v] = s.dataset.step.split(':'); st[k] = Math.max(1, Math.min(k === 'days' ? 90 : 4, st[k] + +v)); s.parentElement.querySelector('input').value = st[k]; refreshDrug(); return; }
    if (t.closest('#addLine')) {
      const d = drugById(st.drug); if (!d || conflict(d)) return;
      st.lines.push({ d: d.id, pos: posology(), q: qty(d), ns: st.ns });
      toast(`${d.dci} ajouté`, posology());
      st.drug = null; st.ns = false; $('#drugQ').value = ''; $('#nsT').checked = false; refreshDrug(); renderPaper(); $('#drugQ').focus(); return;
    }
    const rm = t.closest('[data-rm]'); if (rm) { st.lines.splice(+rm.dataset.rm, 1); renderPaper(); return; }
    if (t.closest('#signBtn')) return openSign();
    const rmd = t.closest('[data-remind]'); if (rmd) { rmd.outerHTML = '<span class="chip chip-green"><i class="ph-bold ph-check"></i>Rappel envoyé</span>'; toast('Rappel envoyé', rmd.dataset.remind + ' · par SMS', 'green', 'bell-ringing'); }
  });

  return { show, st, ping };
})();
INIT.doctor = () => { if (AG.jump) { doc.st.agTab = 'day'; doc.st.agDay = 0; } doc.show(AG.jump ? 'agenda' : 'dash'); AG.jump = false; doc.ping(); };
ON_ENTER.doctor = () => { if (AG.jump) { doc.st.agTab = 'day'; doc.st.agDay = 0; } doc.show(AG.jump ? 'agenda' : doc.st.page); AG.jump = false; doc.ping(); };

/* =====================================================================
   5. ESPACE PHARMACIE
   ===================================================================== */
const ph = (() => {
  const st = { page: 'counter', scenario: 'valid', scanned: null, offline: false, queue: 0, pendingLast: false, today: [] };
  const ME_PH = 'Dr Fatou Sow';
  const PH_DISP = (() => {
    const r = rng(55), keys = Object.keys(PATIENTS), out = [];
    for (let i = 0; i < 86; i++) {
      const p = PATIENTS[pick(r, keys)], date = i < 7 ? new Date(TODAY - (12 + i * 31) * 6e4) : new Date(TODAY - Math.pow(r(), 1.3) * 30 * 864e5);
      const lines = Array.from({ length: 1 + Math.floor(r() * 3) }, () => { const d = pick(r, DRUGS.filter(x => x.amm === 'ok' && !x.ctrl)); const sub = d.gen.length && r() < .3 ? d.gen[0] : null; return { name: sub || `${d.brand} ${d.dose}`, q: 1 + Math.floor(r() * 2), sub: !!sub }; });
      out.push({ id: 'DLV-' + (60000 + i), date, patient: p.name, code: rxCode(r), lines, units: lines.reduce((a, l) => a + l.q, 0), type: r() < .25 ? 'partial' : 'total', subst: lines.some(l => l.sub), by: r() < .7 ? ME_PH : 'Dr Moussa Kane', offline: r() < .05, sync: 'synced', st: 'ok' });
    }
    return out.sort((a, b) => b.date - a.date);
  })();
  const PH_SOLD = (() => {
    const r = rng(66), keys = Object.keys(PATIENTS);
    return Array.from({ length: 28 }, (_, i) => { const d = pick(r, DRUGS.filter(x => x.amm === 'ok' && !x.ctrl)); const last = new Date(TODAY - (1 + r() * 40) * 864e5); return { id: 'SOL-' + i, patient: PATIENTS[pick(r, keys)].name, drug: `${d.dci} ${d.dose}`, rem: 1 + Math.floor(r() * 3), unit: d.form === 'Sirop' ? 'flacon' : 'boîte', last, exp: new Date(TODAY.getTime() + (2 + r() * 70) * 864e5), notified: r() < .35 ? new Date(TODAY - r() * 5 * 864e5) : null }; }).sort((a, b) => a.exp - b.exp);
  })();
  const PH_TEAM = [
    { id: 'T1', name: 'Dr Fatou Sow', role: 'Titulaire', num: 'ONPS 0187', status: 'active', last: new Date(TODAY - 6e4) },
    { id: 'T2', name: 'Dr Moussa Kane', role: 'Pharmacien adjoint', num: 'ONPS 0412', status: 'active', last: new Date(TODAY - 3 * 36e5) },
    { id: 'T3', name: 'Astou Ndiaye', role: 'Préparateur', num: '—', status: 'active', last: new Date(TODAY - 25 * 6e4) },
    { id: 'T4', name: 'Dr Ibrahima Diagne', role: 'Pharmacien adjoint', num: 'ONPS 0533', status: 'pending', last: null },
    { id: 'T5', name: 'Binta Sall', role: 'Préparateur', num: '—', status: 'invited', last: null },
    { id: 'T6', name: 'Dr Ousseynou Faye', role: 'Pharmacien adjoint', num: 'ONPS 0299', status: 'disabled', last: new Date(TODAY - 40 * 864e5) },
  ];
  const RIGHTS = { 'Titulaire': 'Délivrance · substitution · équipe', 'Pharmacien adjoint': 'Délivrance · substitution', 'Préparateur': 'Scan et préparation · sans validation' };
  const SYNC_LOG = [[new Date(TODAY - 3.2 * 36e5), 3, 'ok'], [new Date(TODAY - 26 * 36e5), 1, 'conflict'], [new Date(TODAY - 50 * 36e5), 6, 'ok']];
  const SCEN = {
    valid: { label: 'Valide', col: '#3FA535', code: 'FDJ-78K2-9M4Q', patient: 'aissatou', doc: 'Dr Mamadou Diallo', date: '9 nov. 2026', exp: '9 fév. 2027',
      lines: [{ d: 'azit', pos: '1 comprimé par jour · 3 jours', tot: 1, prev: 0 }, { d: 'para', pos: 'Si fièvre · 3 fois max / jour', tot: 2, prev: 0 }, { d: 'carb', pos: '1 c. à soupe matin et soir · 5 jours', tot: 1, prev: 0 }] },
    partial: { label: 'Partielle', col: '#E89B0C', code: 'FDJ-31P7-K2D8', patient: 'mame', doc: 'Dr Cheikh Gueye', date: '20 oct. 2026', exp: '20 jan. 2027',
      lines: [{ d: 'metf', pos: '1 comprimé matin et soir', tot: 3, prev: 1 }, { d: 'amlo', pos: '1 gélule le matin', tot: 3, prev: 1, ns: true }] },
    closed: { label: 'Clôturée', col: '#7D8A80', code: 'FDJ-12AB-77QX', patient: 'aissatou', doc: 'Dr Khady Sène', date: '2 oct. 2026', lines: [{ d: 'fer', pos: '1 comprimé par jour · 3 mois', tot: 3, prev: 3 }] },
    cancel: { label: 'Révoquée', col: '#E5322D', code: 'FDJ-2Q8Z-MM31', patient: 'mame', doc: 'Dr Mamadou Diallo', date: '5 nov. 2026', reason: 'Révoquée par le prescripteur le 6 nov. · motif : erreur de posologie.' },
    fake: { label: 'Falsifiée', col: '#561a17', code: 'FDJ-????-????', reason: "Signature invalide : QR modifié ou photocopié. Tentative enregistrée dans le journal d'audit." },
  };

  function status(sc) {
    if (sc === 'fake') return ['st-fake', 'seal-warning', 'Ordonnance non authentique', SCEN.fake.reason];
    if (sc === 'cancel') return ['st-cancel', 'prohibit', 'Délivrance bloquée', SCEN.cancel.reason];
    const s = SCEN[sc], rem = s.lines.reduce((a, l) => a + l.tot - l.prev, 0), prev = s.lines.reduce((a, l) => a + l.prev, 0);
    if (rem === 0) return ['st-closed', 'archive', 'Ordonnance clôturée', 'Tous les médicaments ont déjà été délivrés. Réutilisation impossible.'];
    if (prev > 0) return ['st-partial', 'hourglass-medium', 'Partiellement délivrée', `Reste ${rem} unité${rem > 1 ? 's' : ''} à délivrer · signature vérifiée`];
    return ['st-valid', 'seal-check', 'Ordonnance valide', 'Signature vérifiée · prête pour la délivrance'];
  }
  const unit = d => d.form === 'Sirop' ? 'flacon' : 'boîte';

  function counter() {
    const scn = Object.entries(SCEN).map(([k, s]) => `<button class="${k === st.scenario ? 'on' : ''}" data-scn="${k}"><span class="pip" style="background:${s.col}"></span>${s.label}</button>`).join('');
    return `<div class="page">
      ${st.offline ? `<div class="offline-bar"><i class="ph-duotone ph-wifi-slash"></i><div><b>Mode hors-ligne</b> · vérification locale par signature. Les délivrances seront synchronisées au retour du réseau.</div><span class="q">${st.queue} en attente</span></div>` : ''}
      <div class="page-head"><div><h1>Comptoir</h1><p>Scannez le pass du patient ou tapez son code.</p></div></div>
      <div class="rx-builder" style="grid-template-columns:.8fr 1.2fr">
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card card-pad">
            <div class="scanner" id="scanner"><div class="ghost-qr">${qrSVG(5, 25, '#ffffff')}</div><div class="vf"><span></span></div><div class="laser"></div><div class="scan-hint" id="scanHint">Placez le QR code dans le cadre</div></div>
            <button class="btn btn-primary btn-lg btn-block" style="margin-top:14px" id="scanBtn"><i class="ph-bold ph-scan"></i>Scanner</button>
            <div style="display:flex;align-items:center;gap:10px;margin:14px 0;color:var(--muted-2);font-size:12px"><span style="flex:1;height:1px;background:var(--line)"></span>ou code de secours<span style="flex:1;height:1px;background:var(--line)"></span></div>
            <div class="input-group"><input class="mono" id="manualCode" placeholder="FDJ-XXXX-XXXX" style="text-transform:uppercase"><button class="btn btn-dark btn-sm" style="margin:5px;height:38px" id="manualBtn">Vérifier</button></div>
          </div>
          <div class="card card-pad"><span class="eyebrow">Scénario de démo</span><div class="scenario" style="margin-top:10px">${scn}</div>
            ${window.FADJU_LAST_RX ? `<button class="btn btn-soft btn-sm btn-block" style="margin-top:12px" data-scan-last><i class="ph-bold ph-arrow-bend-down-right"></i>Scanner l'ordonnance du Dr Diallo (${window.FADJU_LAST_RX.code})</button>` : ''}
          </div>
        </div>
        <div id="scanResult">${st.scanned ? result() : `<div class="card" style="height:100%;min-height:420px;display:grid;place-items:center;text-align:center;padding:30px"><div><div style="width:110px;height:110px;margin:0 auto 18px;position:relative"><svg viewBox="0 0 760 720" style="width:100%;opacity:.9"><use href="#mark"/></svg></div><h2 style="font-size:26px;font-weight:800">En attente d'un scan</h2><p style="color:var(--muted);margin-top:6px">Le détail de l'ordonnance s'affichera ici.</p></div></div>`}</div>
      </div></div>`;
  }
  function result() {
    const sc = st.scanned, [cls, ic, title, sub] = status(sc), s = SCEN[sc];
    let body = '';
    if (sc === 'fake' || sc === 'cancel') {
      body = `<div class="card card-pad" style="margin-top:14px;text-align:center;padding:40px 24px"><div style="font-size:64px;color:${sc === 'fake' ? '#561a17' : 'var(--red)'}"><i class="ph-duotone ph-${sc === 'fake' ? 'shield-warning' : 'prohibit'}"></i></div><h3 style="font-size:22px;font-weight:800">Ne délivrez pas ce traitement</h3><p style="color:var(--muted);margin:8px auto 18px;max-width:380px">${sc === 'fake' ? "Demandez au patient le lien original reçu par SMS ou contactez le prescripteur." : 'Le patient a été invité à reprendre contact avec son médecin.'}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn btn-ghost btn-sm"><i class="ph-bold ph-phone"></i>Appeler le prescripteur</button>${sc === 'fake' ? `<button class="btn btn-danger btn-sm" data-report><i class="ph-bold ph-flag"></i>Signaler</button>` : ''}</div></div>`;
    } else {
      const p = PATIENTS[s.patient], closed = cls === 'st-closed';
      body = `
        <div class="card card-pad" style="margin-top:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
          <div class="who"><span class="av" style="background:${avColor(p.name)};width:46px;height:46px">${initials(p.name)}</span><div><b style="font-size:16px">${p.name}</b><small>${p.age} ans · prescrit par ${s.doc} · ${s.date}</small></div></div>
          <div style="margin-left:auto;display:flex;gap:6px">${p.allergies.length ? p.allergies.map(a => `<span class="chip chip-red"><i class="ph-bold ph-warning"></i>Allergie : ${a}</span>`).join('') : '<span class="chip chip-grey">Aucune allergie</span>'}</div>
        </div>
        <div style="margin-top:14px">${s.lines.map((l, i) => { const d = drugById(l.d), rem = l.tot - l.prev, now = l.now ?? Math.min(rem, 1); l.now = now; const opts = [d.brand + ' ' + d.dose + ' (prescrit)', ...d.gen];
          return `<div class="disp-line">
            <div class="dl-top">${drugIco(d, 44)}<div style="flex:1"><b>${d.dci} ${d.dose}</b><small>${d.form} · ${l.pos}</small></div><div style="text-align:right"><span class="eyebrow">Prescrit</span><div style="font-family:var(--f-display);font-weight:800;font-size:20px">${l.tot} ${unit(d)}${l.tot > 1 ? 's' : ''}</div></div></div>
            <div style="margin-top:12px"><div class="progress"><span class="p-prev" style="width:${l.prev / l.tot * 100}%"></span><span class="p-now" style="width:${now / l.tot * 100}%" data-bar="${i}"></span></div>
              <div class="legend"><span><i style="background:#9FB59A"></i>Déjà délivré : ${l.prev}</span><span><i style="background:var(--green)"></i>Aujourd'hui : <b data-nowlbl="${i}">${now}</b></span><span>Reste après : <b data-remlbl="${i}">${rem - now}</b></span></div></div>
            ${closed || rem === 0 ? '' : `<div class="dl-ctrl">
              <div class="field"><label>Produit remis</label>${l.ns ? `<div class="locked"><i class="ph-bold ph-lock-simple"></i>Non substituable : ${d.brand} uniquement</div>` : `<select class="input" data-sub="${i}">${opts.map((o, k) => `<option ${l.sub === k ? 'selected' : ''} value="${k}">${o}</option>`).join('')}</select>`}</div>
              <div class="field"><label>Quantité du jour</label><div class="stepper"><button data-q="${i}:-1"><i class="ph-bold ph-minus"></i></button><input value="${now}" readonly data-qin="${i}"><button data-q="${i}:1"><i class="ph-bold ph-plus"></i></button></div></div>
            </div><div data-motif="${i}" style="margin-top:10px;${l.sub ? '' : 'display:none'}"><span class="chip chip-blue"><i class="ph-bold ph-swap"></i>Substitution générique · motif : rupture du princeps</span></div>`}
          </div>`; }).join('')}</div>
        ${closed ? '' : `<div class="card card-pad" style="margin-top:14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div style="font-size:13.5px;color:var(--muted)"><i class="ph-bold ph-info"></i> Le total délivré ne peut jamais dépasser le total prescrit.</div><button class="btn btn-primary btn-lg" style="margin-left:auto" id="dispense"><i class="ph-bold ph-check-circle"></i>Valider la délivrance</button></div>`}`;
    }
    return `<div class="status-banner ${cls}"><div class="si"><i class="ph-duotone ph-${ic}"></i></div><div><b>${title}</b><small>${sub}${st.offline && sc !== 'fake' ? ' · vérifiée hors-ligne' : ''}</small></div><span class="code">${s.code}</span></div>${body}`;
  }
  function recDrawer(d) {
    const today = dayDiff(d.date) === 0 && d.st === 'ok';
    drawer.open(`<div class="dr-head"><div><span class="eyebrow">Délivrance · ${d.id}</span><h2>${d.patient}</h2><small><span class="mono">${d.code}</span> · ${fmtDT(d.date)}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        ${d.st === 'cancelled' ? `<div class="alert alert-red"><i class="ph-duotone ph-arrow-counter-clockwise"></i><div><b>Délivrance annulée</b>${d.cancelReason}. Le solde du patient a été rétabli.</div></div>` : ''}
        <div class="receipt" style="padding:0">${d.lines.map(l => `<div class="r-row"><span>${l.name}${l.sub ? ' <span class="chip chip-blue" style="height:20px;font-size:10.5px">générique</span>' : ''}</span><b>× ${l.q}</b></div>`).join('')}</div>
        <div class="dr-sec" style="margin-top:16px">${kv([['Type', d.type === 'total' ? 'Totale' : 'Partielle'], ['Servi par', d.by], ['Mode', d.offline ? 'Hors-ligne' : 'En ligne'], ['Synchronisation', chip(S_SYNC[d.sync])]])}</div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="print"><i class="ph-bold ph-printer"></i>Réimprimer le reçu</button>${today ? '<button class="btn btn-danger btn-sm" data-da="cancel"><i class="ph-bold ph-arrow-counter-clockwise"></i>Annuler la délivrance</button>' : ''}</div>`,
    a => {
      if (a === 'print') return toast('Reçu envoyé à l\'imprimante', d.id, 'green', 'printer');
      if (a === 'cancel') return ask({ title: 'Annuler cette délivrance ?', text: 'Possible uniquement le jour même, si les médicaments n\'ont pas quitté l\'officine. Le solde du patient est rétabli et l\'annulation est tracée.', icon: 'arrow-counter-clockwise', reasons: ['Erreur de saisie', 'Le patient a renoncé', 'Mauvais produit préparé'], note: true, ok: 'Annuler la délivrance' },
        ({ reason }) => { d.st = 'cancelled'; d.cancelReason = reason; toast('Délivrance annulée', 'Solde rétabli · patient prévenu', 'red', 'arrow-counter-clockwise'); show('disp'); recDrawer(d); });
    });
  }
  function today() {
    const td = PH_DISP.filter(d => dayDiff(d.date) === 0 && d.st === 'ok');
    return `<div class="page">${head('Délivrances', `${td.length} aujourd'hui · ${td.filter(d => d.subst).length} avec générique`)}
      ${dt('phdisp', {
        rows: () => PH_DISP, placeholder: 'Patient, code, produit…', search: d => d.patient + ' ' + d.code + ' ' + d.lines.map(l => l.name).join(' '),
        tabs: { all: 'Toutes', items: [['partial', 'Partielles'], ['subst', 'Avec générique'], ['offline', 'Hors-ligne'], ['cancelled', 'Annulées']], test: (d, k) => k === 'partial' ? d.type === 'partial' : k === 'subst' ? d.subst : k === 'offline' ? d.offline : d.st === 'cancelled' },
        filters: [{ k: 'period', label: 'Période', options: [['1', "Aujourd'hui"], ['7', '7 jours'], ['30', '30 jours']], test: (d, v) => dayDiff(d.date) < +v }, { k: 'by', label: 'Servi par', options: [ME_PH, 'Dr Moussa Kane'], test: (d, v) => d.by === v }],
        cols: [
          { k: 'date', label: 'Date', sort: d => +d.date, render: d => `<small class="sub" style="margin:0">${rel(d.date)}</small>` },
          { k: 'patient', label: 'Patient', sort: d => d.patient, render: d => who(d.patient) },
          { k: 'code', label: 'Ordonnance', render: d => `<span class="mono">${d.code}</span>` },
          { k: 'items', label: 'Remis', render: d => `<b>${d.units} unité${d.units > 1 ? 's' : ''}</b><small class="sub t-ell">${d.lines.map(l => l.name).join(', ')}</small>` },
          { k: 'type', label: 'Type', sort: d => d.type, render: d => d.st === 'cancelled' ? '<span class="chip chip-red">Annulée</span>' : d.type === 'total' ? '<span class="chip chip-green">Totale</span>' : '<span class="chip chip-amber">Partielle</span>' },
          { k: 'sub', label: 'Générique', render: d => d.subst ? '<span class="chip chip-blue"><i class="ph-bold ph-swap"></i>Oui</span>' : '<span style="color:var(--muted-2)">—</span>' },
          { k: 'by', label: 'Par', render: d => `<span class="av-xs" style="background:${avColor(d.by)}" title="${d.by}">${initials(d.by)}</span>` },
          { k: 'sync', label: 'Synchro', render: d => chip(S_SYNC[d.sync]) },
          { k: 'act', label: '', cls: 'act', render: d => `<div class="row-acts"><button class="ra" data-dt-act="view" title="Voir le reçu"><i class="ph-bold ph-receipt"></i></button>${dayDiff(d.date) === 0 && d.st === 'ok' ? '<button class="ra danger" data-dt-act="cancel" title="Annuler"><i class="ph-bold ph-arrow-counter-clockwise"></i></button>' : ''}</div>` },
        ],
        rowCls: d => d.st === 'cancelled' ? 'muted' : '',
        onRow: recDrawer, onAct: (a, d) => { recDrawer(d); if (a === 'cancel') drawer.handler('cancel'); },
      })}</div>`;
  }
  function pending() {
    return `<div class="page">${head('Soldes en attente', 'Patients qui ont acheté une partie de leur traitement · à prévenir avant expiration')}
      ${dt('phsold', {
        rows: () => PH_SOLD, placeholder: 'Patient ou médicament…', search: x => x.patient + ' ' + x.drug,
        tabs: { items: [['soon', 'Expire sous 15 j'], ['todo', 'À prévenir'], ['notified', 'Déjà prévenus']], test: (x, k) => k === 'soon' ? (x.exp - TODAY) / 864e5 < 15 : k === 'todo' ? !x.notified : !!x.notified },
        cols: [
          { k: 'patient', label: 'Patient', sort: x => x.patient, render: x => who(x.patient) },
          { k: 'drug', label: 'Reste à délivrer', render: x => `<b>${x.rem} ${x.unit}${x.rem > 1 ? 's' : ''}</b><small class="sub">${x.drug}</small>` },
          { k: 'last', label: 'Dernier passage', sort: x => +x.last, render: x => `<small class="sub" style="margin:0">${rel(x.last)}</small>` },
          { k: 'exp', label: 'Expire', sort: x => +x.exp, render: x => { const d = Math.ceil((x.exp - TODAY) / 864e5); return `<span class="chip ${d < 15 ? 'chip-amber' : 'chip-grey'}">dans ${d} j</span>`; } },
          { k: 'notif', label: 'Prévenu', render: x => x.notified ? `<span class="chip chip-green"><i class="ph-bold ph-check"></i>${rel(x.notified)}</span>` : '<span style="color:var(--muted-2)">—</span>' },
          { k: 'act', label: '', cls: 'act', render: x => `<button class="btn btn-soft btn-xs" data-dt-act="notify"><i class="ph-bold ph-bell-ringing"></i>${x.notified ? 'Relancer' : 'Prévenir'}</button>` },
        ],
        bulk: [['notify', 'Prévenir par SMS', 'bell-ringing']],
        onAct: (a, x) => { x.notified = new Date(); toast('Patient prévenu', x.patient + ' · SMS', 'green', 'bell-ringing'); updBadges(); dtRefresh('phsold'); },
        onBulk: (a, rows) => { rows.forEach(x => x.notified = new Date()); TBL.phsold.s.sel.clear(); toast(`${rows.length} patient(s) prévenu(s)`, 'SMS envoyés', 'green', 'bell-ringing'); updBadges(); dtRefresh('phsold'); },
      })}</div>`;
  }
  function sync() {
    const q = PH_DISP.filter(d => d.sync === 'pending');
    return `<div class="page">${head('Synchronisation', 'Les délivrances faites sans réseau sont stockées chiffrées sur ce poste, puis envoyées automatiquement')}
      <div class="grid-2b">
        <div class="card card-pad"><div class="card-head"><span class="card-title">État du poste</span>${st.offline ? chip(S_NET.offline) : chip(S_NET.online)}</div>
          ${kv([['Dernière synchronisation', st.offline ? 'En attente du réseau' : "À l'instant"], ['En file', q.length + ' délivrance(s)'], ['Clé publique Fadju', 'En cache · valide'], ['Durée max hors-ligne', '72 h']])}
          <button class="btn ${st.offline ? 'btn-primary' : 'btn-ghost'} btn-sm" style="margin-top:14px" data-net-toggle><i class="ph-bold ph-${st.offline ? 'wifi-high' : 'wifi-slash'}"></i>${st.offline ? 'Simuler le retour du réseau' : 'Simuler une coupure'}</button></div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Comment ça marche</span></div>
          <div class="kyc-steps" style="margin:0">${[['wifi-slash', 'Coupure réseau', 'Le QR est vérifié localement grâce à la signature.'], ['lock-key', 'Stockage chiffré', 'La délivrance est mise en file sur ce poste.'], ['arrows-clockwise', 'Retour du réseau', 'Envoi automatique, contrôle du solde.'], ['warning', 'En cas de conflit', 'Fadju arbitre et vous informe.']].map(([ic, t, d], i) => `<div class="ks ${i < 3 ? 'done' : ''}"><span class="b"><i class="ph-bold ph-${ic}"></i></span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div></div>
      </div>
      <div class="card card-pad" style="margin-top:20px"><div class="card-head"><span class="card-title">File locale</span><span class="chip ${q.length ? 'chip-amber' : 'chip-green'}">${q.length} en attente</span></div>
        ${q.length ? q.map(d => `<div class="list-row">${who(d.patient, d.code)}<small style="color:var(--muted)">${rel(d.date)}</small><div class="end">${chip(S_SYNC.pending)}</div></div>`).join('') : '<div class="empty"><i class="ph-duotone ph-check-circle"></i>Rien en attente : tout est synchronisé</div>'}</div>
      <div class="card card-pad" style="margin-top:20px"><div class="card-head"><span class="card-title">Historique</span></div>
        ${SYNC_LOG.map(([d, n, k]) => `<div class="list-row"><span class="pill-ico" style="width:36px;height:36px;background:${k === 'ok' ? 'var(--mint)' : 'var(--red-soft)'};color:var(--${k === 'ok' ? 'green' : 'red'})"><i class="ph-duotone ph-${k === 'ok' ? 'check-circle' : 'warning-octagon'}"></i></span><div><b style="font-size:14px">${n} délivrance(s) envoyée(s)</b><small style="display:block;color:var(--muted)">${k === 'ok' ? 'Aucun écart' : 'FDJ-12AB-77QX déjà clôturée dans une autre officine : transmis à Fadju'}</small></div><div class="end"><small style="color:var(--muted-2)">${rel(d)}</small></div></div>`).join('')}</div>
    </div>`;
  }
  const teamForm = m => formDrawer({ eyebrow: 'Équipe de l\'officine', title: m ? 'Modifier ' + m.name : 'Ajouter un membre', ok: m ? 'Enregistrer' : 'Envoyer l\'invitation', values: m || { role: 'Pharmacien adjoint' },
    note: m ? null : 'Un pharmacien doit être vérifié par Fadju (n° ONPS) avant de pouvoir valider une délivrance. Un préparateur peut scanner et préparer, sans valider.',
    fields: [{ k: 'name', label: 'Nom complet', req: true }, { k: 'role', label: 'Rôle', type: 'select', options: ['Pharmacien adjoint', 'Préparateur'], half: true }, { k: 'num', label: 'N° ONPS', half: true, ph: 'Pharmacien uniquement' }, ...(m ? [] : [{ k: 'phone', label: 'Téléphone', req: true, ph: '+221 7…' }])],
    onSave: v => { if (m) { Object.assign(m, v); toast('Membre mis à jour', m.name, 'green', 'check'); } else { PH_TEAM.push({ id: 'T' + (PH_TEAM.length + 1), name: v.name, role: v.role, num: v.num || '—', status: v.role === 'Préparateur' ? 'invited' : 'pending', last: null }); toast('Invitation envoyée', v.role === 'Préparateur' ? v.name + ' · lien par SMS' : v.name + ' · en attente de vérification Fadju', 'green', 'paper-plane-tilt'); } drawer.close(); show('team'); } });
  function team() {
    return `<div class="page">${head('Équipe', 'Pharmacie de la Nation · gérée par le pharmacien titulaire', `<button class="btn btn-primary btn-sm" data-team-add><i class="ph-bold ph-user-plus"></i>Ajouter un membre</button>`)}
      ${dt('phteam', {
        rows: () => PH_TEAM, noExport: true, search: m => m.name + ' ' + m.num,
        tabs: { items: labels(S_STAFF), test: (m, k) => m.status === k },
        cols: [
          { k: 'name', label: 'Membre', sort: m => m.name, render: m => who(m.name, m.role) },
          { k: 'num', label: 'N° ONPS', render: m => `<span class="mono">${m.num}</span>` },
          { k: 'rights', label: 'Droits', render: m => `<small class="sub" style="margin:0">${RIGHTS[m.role]}</small>` },
          { k: 'last', label: 'Activité', render: m => m.last ? `<small class="sub" style="margin:0">${rel(m.last)}</small>` : '—' },
          { k: 'status', label: 'Statut', render: m => chip(S_STAFF[m.status]) },
          { k: 'act', label: '', cls: 'act', render: m => m.role === 'Titulaire' ? '<small style="color:var(--muted-2)">Vous</small>' : `<div class="row-acts"><button class="ra" data-dt-act="edit" title="Modifier"><i class="ph-bold ph-pencil-simple"></i></button>${['active', 'disabled'].includes(m.status) ? `<button class="ra" data-dt-act="toggle" title="${m.status === 'active' ? 'Désactiver' : 'Réactiver'}"><i class="ph-bold ph-power"></i></button>` : '<button class="ra" data-dt-act="resend" title="Renvoyer l\'invitation"><i class="ph-bold ph-paper-plane-tilt"></i></button>'}<button class="ra danger" data-dt-act="del" title="Retirer de l'équipe"><i class="ph-bold ph-trash"></i></button></div>` },
        ],
        onRow: m => m.role !== 'Titulaire' && teamForm(m),
        onAct: (a, m) => {
          if (a === 'edit') return teamForm(m);
          if (a === 'resend') return toast('Invitation renvoyée', m.name, 'green', 'paper-plane-tilt');
          if (a === 'toggle') { m.status = m.status === 'active' ? 'disabled' : 'active'; toast(m.status === 'active' ? 'Accès réactivé' : 'Accès désactivé', m.name, m.status === 'active' ? 'green' : 'amber', 'power'); return show('team'); }
          if (a === 'del') return ask({ title: `Retirer ${m.name} ?`, text: 'Son accès est coupé immédiatement. Les délivrances déjà enregistrées restent à son nom dans l\'historique.', icon: 'trash', reasons: ['Départ de l\'officine', 'Fin de stage', 'Erreur d\'invitation'], ok: 'Retirer' }, () => { PH_TEAM.splice(PH_TEAM.indexOf(m), 1); toast('Membre retiré', m.name, 'red', 'trash'); show('team'); });
        },
      })}
      <div class="alert alert-green" style="margin-top:16px"><i class="ph-duotone ph-shield-check"></i><div><b>Délivrance des substances réglementées</b>Toujours validée par un pharmacien inscrit à l'Ordre, jamais par un préparateur.</div></div></div>`;
  }
  function updBadges() {
    const n = PH_SOLD.filter(x => !x.notified).length, q = PH_DISP.filter(d => d.sync === 'pending').length;
    const a = $('#phSoldCount'), b = $('#phSyncCount');
    if (a) { a.textContent = n; a.style.display = n ? '' : 'none'; }
    if (b) { b.textContent = q; b.style.display = q ? '' : 'none'; }
  }

  function show(page) {
    st.page = page;
    $$('#phNav button').forEach(b => b.classList.toggle('on', b.dataset.page === page));
    html($('#phPage'), ({ counter, disp: today, pending, sync, team }[page] || counter)());
    updBadges();
  }
  function rerenderResult() { const r = $('#scanResult'); if (r) html(r, result()); }
  function loadLast() {
    const L = window.FADJU_LAST_RX; if (!L) return;
    SCEN.last = { label: 'Dr Diallo', col: '#2B6FD6', code: L.code, patient: L.patient, doc: 'Dr Mamadou Diallo', date: '9 nov. 2026', lines: L.lines.map(l => ({ d: l.d, pos: l.pos, tot: l.q, prev: 0, ns: l.ns })) };
    st.scenario = 'last';
  }
  function scan() {
    const sc = $('#scanner'); if (!sc) return;
    sc.classList.add('busy'); $('#scanHint').textContent = st.offline ? 'Vérification locale de la signature…' : 'Lecture…';
    $('#scanBtn').disabled = true;
    setTimeout(() => {
      sc.classList.remove('busy'); sc.classList.add('ok'); $('#scanHint').textContent = 'Lu en 0,8 s';
      st.scanned = st.scenario; $('#scanBtn').disabled = false;
      SCEN[st.scanned].lines?.forEach(l => { delete l.now; delete l.sub; });
      rerenderResult();
      const [cls] = status(st.scanned);
      if (st.scanned === 'fake') toast('Ordonnance falsifiée', 'Tentative enregistrée', 'red', 'seal-warning');
      else if (cls === 'st-cancel') toast('Ordonnance révoquée', 'Délivrance bloquée', 'red', 'prohibit');
      setTimeout(() => sc.classList.remove('ok'), 1200);
      if (innerWidth < 1180) $('#scanResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1100);
  }
  function dispense() {
    const s = SCEN[st.scanned], p = PATIENTS[s.patient];
    const given = s.lines.filter(l => (l.now || 0) > 0);
    if (!given.length) { toast('Rien à délivrer', 'Ajustez au moins une quantité', 'amber', 'warning'); return; }
    const recLines = given.map(l => { const d = drugById(l.d); return { name: l.sub ? d.gen[l.sub - 1] : `${d.brand} ${d.dose}`, q: l.now, sub: !!l.sub }; });
    const rows = given.map(l => { const d = drugById(l.d), name = l.sub ? d.gen[l.sub - 1] : `${d.brand} ${d.dose}`; return `<div class="r-row"><span>${name}${l.sub ? ' <span class="chip chip-blue" style="height:20px;font-size:10.5px">générique</span>' : ''}</span><b>× ${l.now}</b></div>`; }).join('');
    given.forEach(l => { l.prev += l.now; });
    const rem = s.lines.reduce((a, l) => a + l.tot - l.prev, 0);
    const hasSub = given.some(l => l.sub);
    s.lines.forEach(l => { delete l.now; delete l.sub; });
    if (st.offline) st.queue++;
    const now = new Date(); const hh = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const rec = { id: 'DLV-' + (61000 + PH_DISP.length), date: new Date(), patient: p.name, code: s.code, lines: recLines, units: recLines.reduce((a, l) => a + l.q, 0), type: rem ? 'partial' : 'total', subst: hasSub, by: ME_PH, offline: st.offline, sync: st.offline ? 'pending' : 'synced', st: 'ok' };
    PH_DISP.unshift(rec);
    DB.disp.unshift({ id: rec.id, date: rec.date, code: rec.code, pharmacy: 'Pharmacie de la Nation', region: 'Dakar', pharmacist: ME_PH, type: rec.type, units: rec.units, subst: hasSub, offline: st.offline, sync: rec.sync });
    const rxa = DB.rx.find(x => x.code === s.code); if (rxa) { rxa.status = rem ? 'partial' : 'completed'; rxa.disp++; rxa.pharmacies.push('Pharmacie de la Nation'); }
    updBadges();
    modal.open(`<div class="receipt">
      <div class="r-head"><svg viewBox="0 0 760 720" style="width:54px;margin:0 auto"><use href="#mark"/></svg><h2 style="font-size:24px;font-weight:800;margin-top:10px">Délivrance enregistrée</h2><p class="mono" style="color:var(--muted);font-size:12.5px;margin-top:4px">${s.code} · ${hh}</p></div>
      <div style="padding:16px 0">${rows}</div>
      <div style="border-top:2px dashed var(--line);padding-top:14px">
        <div class="r-row"><span>Patient</span><b>${p.name}</b></div>
        <div class="r-row"><span>Officine</span><b>Pharmacie de la Nation</b></div>
        <div class="r-row"><span>Solde restant</span><b style="color:${rem ? 'var(--amber)' : 'var(--green)'}">${rem ? rem + ' unité(s)' : 'Clôturée'}</b></div>
      </div>
      <div class="alert ${st.offline ? 'alert-amber' : 'alert-green'}" style="margin-top:16px"><i class="ph-duotone ph-${st.offline ? 'cloud-arrow-up' : 'chat-circle-dots'}"></i><div>${st.offline ? '<b>Stocké localement (chiffré)</b>Envoi automatique dès le retour du réseau.' : `<b>Patient notifié</b>${rem ? `SMS : « Il vous reste ${rem} unité(s) à retirer. »` : 'SMS : « Votre traitement est complet. »'}`}</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button class="btn btn-ghost" data-close><i class="ph-bold ph-printer"></i>Imprimer</button><button class="btn btn-primary" data-close>Terminé</button></div></div>`);
    rerenderResult();
    if (st.offline) $('.offline-bar .q') && ($('.offline-bar .q').textContent = st.queue + ' en attente');
  }
  function setNet(off) {
    st.offline = off;
    $('#netPill').classList.toggle('off', off);
    $('#netLbl').textContent = off ? 'Hors-ligne' : 'En ligne';
    if (off) toast('Réseau coupé', 'Fadju passe en vérification locale', 'amber', 'wifi-slash');
    else { toast('Réseau rétabli', st.queue ? `${st.queue} délivrance(s) synchronisée(s)` : 'Tout est à jour', 'green', 'arrows-clockwise'); if (st.queue) SYNC_LOG.unshift([new Date(), st.queue, 'ok']); st.queue = 0; PH_DISP.forEach(d => { if (d.sync === 'pending') d.sync = 'synced'; }); DB.disp.forEach(d => { if (d.sync === 'pending' && d.pharmacy === 'Pharmacie de la Nation') d.sync = 'synced'; }); }
    updBadges();
    if (['counter', 'sync', 'disp'].includes(st.page)) show(st.page);
  }

  $('#netPill').addEventListener('click', () => setNet(!st.offline));
  $('#view-pharmacy').addEventListener('click', e => {
    const t = e.target;
    const nav = t.closest('#phNav button'); if (nav) return show(nav.dataset.page);
    if (t.closest('[data-net-toggle]')) return setNet(!st.offline);
    if (t.closest('[data-team-add]')) return teamForm(null);
    const sc = t.closest('[data-scn]'); if (sc) { st.scenario = sc.dataset.scn; $$('[data-scn]').forEach(b => b.classList.toggle('on', b === sc)); return scan(); }
    if (t.closest('[data-scan-last]')) { loadLast(); show('counter'); return scan(); }
    if (t.closest('#scanBtn')) return scan();
    if (t.closest('#manualBtn')) {
      const v = $('#manualCode').value.trim().toUpperCase();
      const hit = Object.entries(SCEN).find(([, s]) => s.code === v);
      st.scenario = hit ? hit[0] : (v ? 'fake' : st.scenario);
      $$('[data-scn]').forEach(b => b.classList.toggle('on', b.dataset.scn === st.scenario));
      return scan();
    }
    const q = t.closest('[data-q]'); if (q) {
      const [i, d] = q.dataset.q.split(':').map(Number), l = SCEN[st.scanned].lines[i], rem = l.tot - l.prev;
      l.now = Math.max(0, Math.min(rem, (l.now || 0) + d));
      $(`[data-qin="${i}"]`).value = l.now; $(`[data-nowlbl="${i}"]`).textContent = l.now; $(`[data-remlbl="${i}"]`).textContent = rem - l.now;
      $(`[data-bar="${i}"]`).style.width = (l.now / l.tot * 100) + '%';
      if (d > 0 && l.now === rem && rem > 0 && (l.now) === rem) {}
      return;
    }
    if (t.closest('#dispense')) return dispense();
    if (t.closest('[data-report]')) { toast('Signalement transmis', "Équipe Fadju + Ordre des pharmaciens", 'red', 'flag'); return; }
    const n = t.closest('[data-notify]'); if (n) { n.outerHTML = '<span class="chip chip-green" style="margin-left:auto"><i class="ph-bold ph-check"></i>SMS envoyé</span>'; toast('Patient prévenu', n.dataset.notify + ' · par SMS', 'green', 'bell-ringing'); }
  });
  $('#view-pharmacy').addEventListener('change', e => {
    const s = e.target.closest('[data-sub]'); if (!s) return;
    const i = +s.dataset.sub; SCEN[st.scanned].lines[i].sub = +s.value;
    $(`[data-motif="${i}"]`).style.display = +s.value ? '' : 'none';
    if (+s.value) toast('Substitution tracée', 'Même DCI, même dosage', 'green', 'swap');
  });

  return { show, st, loadLast, scan };
})();
INIT.pharmacy = () => { if (ph.st.pendingLast) { ph.st.pendingLast = false; ph.loadLast(); ph.show('counter'); setTimeout(ph.scan, 300); } else ph.show('counter'); };
ON_ENTER.pharmacy = () => { if (ph.st.pendingLast) { ph.st.pendingLast = false; ph.loadLast(); ph.show('counter'); setTimeout(ph.scan, 300); } };

/* =====================================================================
   6. ADMINISTRATION — back-office global
   ===================================================================== */
/* Boutons d'action de ligne + formulaire d'édition générique */
const ACT_IC = { view: ['eye', 'Voir'], edit: ['pencil-simple', 'Modifier'], del: ['trash', 'Supprimer'], archive: ['archive', 'Archiver'], resend: ['arrow-counter-clockwise', 'Renvoyer'], notify: ['bell-ringing', 'Prévenir'], toggle: ['power', 'Activer / désactiver'] };
const rowActs = list => `<div class="row-acts">${list.map(a => `<button class="ra ${a === 'del' || a === 'archive' ? 'danger' : ''}" data-dt-act="${a}" title="${ACT_IC[a][1]}"><i class="ph-bold ph-${ACT_IC[a][0]}"></i></button>`).join('')}</div>`;

function formDrawer({ eyebrow = 'Modification', title, fields, values = {}, ok = 'Enregistrer', note, onSave }) {
  const f = x => {
    const v = values[x.k] ?? '';
    const input = x.type === 'select' ? `<select class="input" data-fk="${x.k}" ${x.ro ? 'disabled' : ''}>${x.options.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(v) === String(ov) ? 'selected' : ''}>${ol}</option>`; }).join('')}</select>`
      : x.type === 'textarea' ? `<textarea class="input ta" data-fk="${x.k}" rows="3">${esc(v)}</textarea>`
      : x.type === 'toggle' ? `<div class="toggle-row"><div><b>${x.label}</b>${x.hint ? `<small>${x.hint}</small>` : ''}</div><label class="switch"><input type="checkbox" data-fk="${x.k}" ${v ? 'checked' : ''}><span></span></label></div>`
      : `<input class="input" data-fk="${x.k}" type="${x.type || 'text'}" value="${esc(v)}" ${x.ro ? 'readonly' : ''} placeholder="${x.ph || ''}">`;
    return x.type === 'toggle' ? `<div class="${x.half ? '' : 'full'}">${input}</div>` : `<div class="field ${x.half ? '' : 'full'}"><label>${x.label}${x.req ? ' <span style="color:var(--red)">*</span>' : ''}${x.ro ? ' <i class="ph-bold ph-lock-simple" style="color:var(--muted-2)"></i>' : ''}</label>${input}${x.hint ? `<span class="hint">${x.hint}</span>` : ''}</div>`;
  };
  drawer.open(`
    <div class="dr-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
    <div class="dr-body">${note ? `<div class="alert alert-amber" style="margin-bottom:16px"><i class="ph-duotone ph-info"></i><div>${note}</div></div>` : ''}<div class="form-grid">${fields.map(f).join('')}</div></div>
    <div class="dr-foot"><button class="btn btn-ghost" data-dclose>Annuler</button><button class="btn btn-primary" data-da="save"><i class="ph-bold ph-check"></i>${ok}</button></div>`,
  a => {
    if (a !== 'save') return;
    const out = {}; let bad = null;
    $$('#drawerBox [data-fk]').forEach(el => { out[el.dataset.fk] = el.type === 'checkbox' ? el.checked : el.value.trim(); const fd = fields.find(x => x.k === el.dataset.fk); el.classList.remove('err'); if (fd?.req && !out[fd.k]) { el.classList.add('err'); bad = bad || el; } });
    if (bad) { bad.focus(); toast('Champs obligatoires', 'Complétez les champs marqués *', 'amber', 'warning'); return; }
    onSave(out);
  });
}

const ad = (() => {
  const st = { page: 'overview', kycTab: 'submitted', kycSel: null, kycPage: 1, auditMode: 'live', auditFilter: 'Tout', lcTab: 'states', timer: null };
  const ME = 'Awa Kane';
  const log = (action, entity) => DB.audit.unshift({ id: 'EVT-' + (900001 + DB.seq++), ts: new Date(), action, actorType: 'Admin', actor: ME, entity, ip: '196.207.•.•', hash: hexR(8) });
  const refresh = () => { show(st.page); };
  const P = {};

  /* ---------------- Vue d'ensemble ---------------- */
  const TODO = () => {
    const c = (a, f) => a.filter(f).length;
    return [
      ['identification-card', 'Dossiers KYC à vérifier', c(DB.pros(), x => x.status === 'pending' && x.kyc === 'submitted'), 'kyc', null, 'amber', `${c(DB.pros(), x => x.status === 'pending' && x.kyc === 'info')} en attente de complément`],
      ['siren', 'Incidents ouverts', c(DB.incidents, i => i.status === 'open'), 'incidents', ['inc', { tab: 'open' }], 'red', `${c(DB.incidents, i => i.status === 'open' && i.sev === 'critical')} critique(s)`],
      ['arrows-clockwise', 'Conflits de synchronisation', c(DB.disp, d => d.sync === 'conflict'), 'disp', ['disp', { tab: 'conflict' }], 'red', 'Délivrances hors-ligne à arbitrer'],
      ['cloud-slash', 'Officines hors-ligne', c(DB.pharmacies, p => p.net === 'offline' && p.status === 'active'), 'pharmacies', ['pharm', { tab: 'active', f: { net: 'offline' } }], 'amber', `${nf(DB.pharmacies.reduce((a, p) => a + p.queue, 0))} délivrances en file`],
      ['scales', 'Demandes CDP à traiter', c(DB.cdp, x => ['received', 'progress'].includes(x.status)), 'cdp', ['cdp', { tab: 'open' }], 'blue', 'Délai légal : 30 jours'],
      ['chat-circle-dots', 'Messages en échec (48 h)', c(DB.msgs, m => m.status === 'failed'), 'msgs', ['msgs', { tab: 'failed' }], 'grey', 'À renvoyer ou basculer'],
    ];
  };
  P.overview = () => {
    const days = [62, 75, 70, 88, 94, 51, 40, 96, 110, 104, 121, 132, 90, 138], max = Math.max(...days);
    const actD = DB.doctors.filter(d => d.status === 'active').length, actP = DB.pharmacies.filter(p => p.status === 'active').length;
    return `<div class="page">
      ${head("Vue d'ensemble", 'Lundi 9 novembre · pilote national', `<div class="filter-tabs"><button>7 j</button><button class="on">14 j</button><button>30 j</button></div>`)}
      <div class="todo-grid">${TODO().map(([ic, t, n, , , k, sub], i) => `<button class="todo ${n ? '' : 'zero'}" data-todo="${i}"><span class="ti ${k}"><i class="ph-duotone ph-${ic}"></i></span><span class="n">${nf(n)}</span><b>${t}</b><small>${n ? sub : 'Rien à traiter'}</small><i class="ph-bold ph-arrow-up-right go"></i></button>`).join('')}</div>
      <div class="kpis">
        <div class="kpi feature"><div class="ki" style="background:rgba(122,201,67,.2);color:var(--lime)"><i class="ph-duotone ph-file-text"></i></div><div class="v">12 480</div><small>Ordonnances émises (30 j)</small><span class="trend">+24 %</span></div>
        <div class="kpi"><div class="ki" style="background:var(--mint);color:var(--green)"><i class="ph-duotone ph-package"></i></div><div class="v">10 932</div><small>Délivrances (30 j)</small><span class="trend">+19 %</span></div>
        <div class="kpi"><div class="ki" style="background:var(--blue-soft);color:var(--blue)"><i class="ph-duotone ph-identification-badge"></i></div><div class="v">${actD + actP}</div><small>${actD} médecins · ${actP} officines actifs</small></div>
        <div class="kpi"><div class="ki" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-shield-warning"></i></div><div class="v">37</div><small>Fraudes bloquées (30 j)</small><span class="trend dn">+5</span></div>
      </div>
      <div class="grid-2">
        <div class="card card-pad"><div class="card-head"><span class="card-title">Ordonnances par jour</span><span class="chip chip-green"><span class="pip"></span>Moy. 91 / jour</span></div>
          <div class="bars">${days.map((v, i) => `<div class="b ${i === days.length - 1 ? 'hi' : ''}"><span style="height:${v / max * 100}%"><em class="tip">${v}</em></span><small>${27 + i > 31 ? 27 + i - 31 : 27 + i}</small></div>`).join('')}</div></div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Ordonnances par état</span><button class="btn btn-ghost btn-xs" data-ad="rx">Registre</button></div>
          ${Object.entries(S_RX).map(([k, s]) => { const n = DB.rx.filter(x => x.status === k).length; return `<div class="hbar"><span class="lbl">${s[1]}</span><span class="trk"><span style="width:${n / DB.rx.length * 100}%;background:${{ active: 'var(--blue)', partial: 'var(--amber)', completed: 'var(--green)', revoked: 'var(--red)', expired: '#9aa59c' }[k]}"></span></span><span class="val">${n}</span></div>`; }).join('')}
          <div class="mini-sep"></div>
          ${[['Dakar', 78], ['Thiès', 34], ['Saint-Louis', 21], ['Kaolack', 14]].map(([r, v]) => `<div class="hbar"><span class="lbl">${r}</span><span class="trk"><span style="width:${v}%"></span></span><span class="val">${v}%</span></div>`).join('')}</div>
      </div>
      <div class="card card-pad" style="margin-top:20px"><div class="card-head"><span class="card-title">Derniers événements</span><button class="btn btn-ghost btn-xs" data-ad="audit">Journal complet</button></div>
        ${DB.audit.slice(0, 6).map(a => `<div class="list-row"><span class="mono" style="font-size:12px;color:var(--muted-2);width:110px">${rel(a.ts)}</span><span class="chip" style="background:${DB.AUD[a.action]?.[0] || '#cfe0cc'}40;color:var(--ink)">${a.action}</span><small style="color:var(--muted)">${a.actor} · ${a.entity}</small></div>`).join('')}</div>
    </div>`;
  };

  /* ---------------- Professionnels (médecins & officines) ---------------- */
  const proName = r => r.kind === 'doctor' ? 'Médecin' : 'Officine';
  const uname = r => { const n = norm(r.kind === 'doctor' ? r.name.replace(/^Dr\s+/, '') : r.name.replace(/^Pharmacie\s+/, '').split('·')[0]).replace(/[^a-z ]/g, '').trim().split(/\s+/); return r.kind === 'doctor' ? 'dr.' + n[0][0] + n[n.length - 1] : 'ph.' + n.join('').slice(0, 12); };
  function proDrawer(r) {
    const isDoc = r.kind === 'doctor';
    const acts = {
      pending: [['kyc', 'Ouvrir le dossier KYC', 'identification-card', 'btn-primary']],
      active: [['edit', 'Modifier', 'pencil-simple', 'btn-ghost'], ['resetpin', 'Réinitialiser le PIN', 'password', 'btn-ghost'], ['resetkey', isDoc ? 'Réinitialiser la clé' : 'Réinitialiser les appareils', 'key', 'btn-ghost'], ['suspend', 'Suspendre', 'pause-circle', 'btn-danger']],
      suspended: [['edit', 'Modifier', 'pencil-simple', 'btn-ghost'], ['reactivate', 'Réactiver', 'play-circle', 'btn-primary'], ['revoke', 'Révoquer', 'prohibit', 'btn-danger']],
      revoked: [['archive', 'Archiver le compte', 'archive', 'btn-ghost']],
    }[r.status];
    const myRx = DB.rx.filter(x => x.docId === r.id);
    drawer.open(`
      <div class="dr-head"><div class="who big"><span class="av" style="background:${isDoc ? avColor(r.name) : 'var(--red)'}">${isDoc ? initials(r.name) : '<i class="ph-duotone ph-storefront"></i>'}</span><div><span class="eyebrow">${proName(r)} · ${r.id}</span><h2>${r.name}</h2><small>${isDoc ? r.spec + ' · ' + r.estab : r.titulaire + ' (titulaire) · ' + r.region}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Cycle de vie du compte</span>${flow(['pending', 'active'], ['suspended', 'revoked'], r.status, S_ACC)}</div>
        ${r.status === 'pending' ? `<div class="alert alert-amber"><i class="ph-duotone ph-hourglass-medium"></i><div><b>Dossier KYC : ${S_KYC[r.kyc][1]}</b>${r.kyc === 'info' ? r.infoReason : r.kyc === 'rejected' ? r.reason : 'Déposé ' + rel(r.submitted).toLowerCase()}. ${isDoc ? 'Signature impossible tant que le compte n\'est pas actif (RM-01).' : 'Scan et délivrance bloqués tant que l\'officine n\'est pas active.'}</div></div>` : ''}
        ${r.status === 'suspended' ? `<div class="alert alert-amber"><i class="ph-duotone ph-pause-circle"></i><div><b>Compte suspendu</b>${r.reason}. ${isDoc ? 'Les ordonnances déjà émises restent valides.' : 'Les patients peuvent retirer leurs soldes ailleurs.'}</div></div>` : ''}
        ${r.status === 'revoked' ? `<div class="alert alert-dark"><i class="ph-duotone ph-prohibit"></i><div><b>Compte révoqué</b><span style="opacity:.75">${r.reason}. Lecture seule : l'historique est conservé pour la traçabilité.</span></div></div>` : ''}
        <div class="dr-sec">${kv(isDoc ? [['Identifiant', `<span class="mono">${uname(r)}</span>`], ['N° ordinal', `<span class="mono">${r.num}</span>`], ['Spécialité', r.spec], ['Établissement', r.estab], ['Région', r.region], ['Téléphone', `<span class="mono">${r.phone}</span>`], ['Inscrit le', fmtD(r.created)], ['Clé de signature', r.status === 'active' ? 'ECDSA P-256 · active' : '—'], ['Dernière activité', rel(r.lastSeen)]]
          : [['Identifiant', `<span class="mono">${uname(r)}</span>`], ['N° ONPS', `<span class="mono">${r.num}</span>`], ['Licence', `<span class="mono">${r.licence}</span>`], ['Région', r.region], ['Téléphone', `<span class="mono">${r.phone}</span>`], ['Réseau', chip(S_NET[r.net])], ['Dernière synchro', rel(r.lastSync)], ['De garde', r.garde ? 'Oui, cette semaine' : 'Non'], ['Inscrite le', fmtD(r.created)]])}</div>
        ${isDoc && r.status !== 'pending' ? `<div class="stat-strip"><div><b>${r.rx30}</b><small>Ordonnances 30 j</small></div><div><b>${r.retrait} %</b><small>Traitements retirés</small></div><div><b>${r.revoc}</b><small>Révocations</small></div></div>` : ''}
        ${!isDoc && r.status !== 'pending' ? `<div class="stat-strip"><div><b>${r.disp30}</b><small>Délivrances 30 j</small></div><div><b style="color:${r.queue ? 'var(--amber)' : ''}">${r.queue}</b><small>En file hors-ligne</small></div><div><b>${r.team.length}</b><small>Pharmaciens</small></div></div>
          <div class="dr-sec"><span class="eyebrow">Équipe déclarée</span>${r.team.map(([n, role]) => `<div class="list-row">${who(n, role)}<div class="end">${chip(S_ACC.active)}</div></div>`).join('')}</div>` : ''}
        ${isDoc && myRx.length ? `<div class="dr-sec"><span class="eyebrow">Dernières ordonnances (métadonnées)</span>${myRx.slice(0, 4).map(x => `<div class="list-row"><span class="mono" style="font-weight:700">${x.code}</span><small style="color:var(--muted)">${rel(x.issued)}</small><div class="end">${chip(S_RX[x.status])}</div></div>`).join('')}</div>` : ''}
        <div class="dr-sec"><span class="eyebrow">Historique du compte</span>${tl(r.events)}</div>
      </div>
      <div class="dr-foot">${acts.length ? acts.map(([a, l, ic, k]) => `<button class="btn ${k} btn-sm" data-da="${a}"><i class="ph-bold ph-${ic}"></i>${l}</button>`).join('') : '<span style="color:var(--muted);font-size:13px">Aucune action possible sur un compte révoqué.</span>'}</div>`,
    a => proAction(r, a));
  }
  function setStatus(r, s, title, detail, kind) {
    r.status = s; if (s === 'active') r.reason = null;
    r.events.unshift([new Date(), title, detail ? `${ME} · ${detail}` : ME, kind || '']);
    log({ active: 'RÉACTIVATION', suspended: 'SUSPENSION', revoked: 'RÉVOCATION COMPTE' }[s] || 'MODIFICATION', r.id);
  }
  function proAction(r, a) {
    const isDoc = r.kind === 'doctor';
    if (a === 'kyc') { drawer.close(); st.kycTab = r.kyc === 'approved' ? 'submitted' : r.kyc; st.kycSel = r.id; return show('kyc'); }
    if (a === 'edit') return proEdit(r);
    if (a === 'suspend') return ask({ title: `Suspendre ${r.name} ?`, text: isDoc ? "Il ne pourra plus signer. Les ordonnances déjà émises restent valides." : "L'officine ne pourra plus scanner ni délivrer.", icon: 'pause-circle', kind: 'amber', reasons: ['Suspension ordinale (ONMS / ONPS)', 'Suspicion de fraude', 'Usurpation d\'identité', 'Pièces expirées', 'Demande du professionnel'], note: true, ok: 'Suspendre' },
      ({ reason, note }) => { r.reason = reason; setStatus(r, 'suspended', 'Compte suspendu', `${reason} · « ${note} »`, 'amber'); toast('Compte suspendu', `${r.name} · notifié par SMS`, 'amber', 'pause-circle'); refresh(); proDrawer(r); });
    if (a === 'reactivate') return ask({ title: `Réactiver ${r.name} ?`, text: 'Le professionnel retrouve tous ses accès immédiatement.', icon: 'play-circle', kind: 'green', note: 'Justification', ok: 'Réactiver', okKind: 'btn-primary' },
      ({ note }) => { setStatus(r, 'active', 'Compte réactivé', `« ${note} »`); toast('Compte réactivé', r.name, 'green', 'play-circle'); refresh(); proDrawer(r); });
    if (a === 'revoke') return ask({ title: 'Révocation définitive ?', text: `${r.name} ne pourra plus jamais se connecter. ${isDoc ? 'Sa clé de signature est détruite ; ses ordonnances passées restent vérifiables.' : 'L\'officine est retirée de la carte des pharmacies.'} Action irréversible.`, icon: 'prohibit', reasons: ['Radiation du tableau de l\'Ordre', 'Fraude avérée', 'Cessation d\'activité', 'Décision de justice'], note: true, ok: 'Révoquer' },
      ({ reason, note }) => { r.reason = reason; setStatus(r, 'revoked', 'Compte révoqué', `${reason} · « ${note} »`, 'red'); toast('Compte révoqué', r.name, 'red', 'prohibit'); refresh(); proDrawer(r); });
    if (a === 'resetkey') return ask({ title: isDoc ? 'Réinitialiser la clé de signature ?' : 'Réinitialiser les appareils ?', text: isDoc ? 'Une nouvelle paire de clés sera générée à la prochaine connexion (OTP + PIN). Les ordonnances déjà signées restent vérifiables.' : 'Tous les postes et douchettes devront se reconnecter.', icon: 'key', kind: 'amber', note: 'Motif', ok: 'Réinitialiser', okKind: 'btn-dark' },
      ({ note }) => { r.events.unshift([new Date(), isDoc ? 'Clé de signature réinitialisée' : 'Appareils réinitialisés', `${ME} · « ${note} »`, 'amber']); log('CLÉ RÉINITIALISÉE', r.id); toast('Réinitialisation envoyée', r.name + ' · SMS de reconnexion', 'green', 'key'); proDrawer(r); });
    if (a === 'resetpin') return ask({ title: 'Réinitialiser le code PIN ?', text: `Un nouveau code d'accès provisoire est envoyé au ${r.phone}. À sa prochaine connexion, ${r.name} devra choisir un nouveau code PIN.`, icon: 'password', kind: 'amber', reasons: ['Demande du professionnel (code oublié)', 'Compte bloqué après 5 essais', 'Suspicion de partage du code'], ok: 'Envoyer un code provisoire', okKind: 'btn-dark' },
      ({ reason }) => { r.events.unshift([new Date(), 'Code PIN réinitialisé', `${ME} · ${reason}`, 'amber']); log('PIN RÉINITIALISÉ', r.id); toast('Code provisoire envoyé', uname(r) + ' · valable 48 h', 'green', 'password'); proDrawer(r); });
    if (a === 'archive' || a === 'del') return proDelete(r);
  }
  function proEdit(r) {
    const isDoc = r.kind === 'doctor';
    formDrawer({ eyebrow: `${proName(r)} · ${r.id}`, title: 'Modifier ' + r.name,
      note: 'Le numéro ordinal et la licence ne sont modifiables qu\'en repassant par un contrôle KYC.',
      fields: isDoc ? [{ k: 'name', label: 'Nom complet', req: true }, { k: 'num', label: 'N° ONMS', ro: true, half: true }, { k: 'spec', label: 'Spécialité', type: 'select', options: SPECS, half: true }, { k: 'estab', label: 'Établissement de rattachement', type: 'select', options: DB.estabs.map(e => e.name) }, { k: 'phone', label: 'Téléphone', hint: 'Un changement de numéro déclenche une vérification OTP' }]
        : [{ k: 'name', label: 'Nom de l\'officine', req: true }, { k: 'titulaire', label: 'Pharmacien titulaire', req: true }, { k: 'num', label: 'N° ONPS', ro: true, half: true }, { k: 'licence', label: 'Licence', ro: true, half: true }, { k: 'region', label: 'Région', type: 'select', options: REGIONS, half: true }, { k: 'phone', label: 'Téléphone', half: true }, { k: 'garde', label: 'Pharmacie de garde cette semaine', type: 'toggle', hint: 'Visible sur la carte du patient' }],
      values: r,
      onSave: v => { Object.assign(r, v); if (isDoc) r.region = (DB.estabs.find(e => e.name === r.estab) || r).region; r.events.unshift([new Date(), 'Fiche modifiée', ME]); log('MODIFICATION', r.id); toast('Modifications enregistrées', r.name, 'green', 'check'); refresh(); proDrawer(r); } });
  }
  function proDelete(r) {
    const isDoc = r.kind === 'doctor', used = isDoc ? DB.rx.some(x => x.docId === r.id) || r.rx30 > 0 : r.disp30 > 0;
    if (r.status === 'pending' && !used) return ask({ title: 'Supprimer cette inscription ?', text: 'Aucune ordonnance ni délivrance n\'est rattachée à ce compte : il peut être supprimé définitivement.', icon: 'trash', note: 'Motif', ok: 'Supprimer' },
      () => { const list = isDoc ? DB.doctors : DB.pharmacies; list.splice(list.indexOf(r), 1); log('SUPPRESSION', r.id); drawer.close(); toast('Inscription supprimée', r.name, 'red', 'trash'); refresh(); });
    ask({ title: 'Suppression impossible : archivage', text: `${r.name} a ${isDoc ? 'signé des ordonnances' : 'enregistré des délivrances'}. Pour la traçabilité médico-légale (RM-10), le compte est archivé : il disparaît des listes actives mais son historique reste consultable 10 ans.`, icon: 'archive', kind: 'amber', note: 'Motif de l\'archivage', ok: 'Archiver', okKind: 'btn-dark' },
      () => { if (r.status !== 'revoked') r.reason = 'Archivé'; r.status = 'revoked'; r.archived = true; r.events.unshift([new Date(), 'Compte archivé', ME, 'grey']); log('ARCHIVAGE', r.id); toast('Compte archivé', r.name, 'green', 'archive'); refresh(); proDrawer(r); });
  }
  function bulkPros(id, a, rows) {
    if (a === 'msg') return ask({ title: `Message à ${rows.length} professionnel(s)`, icon: 'paper-plane-tilt', kind: 'green', note: 'Message (SMS + e-mail)', ok: 'Envoyer', okKind: 'btn-primary' }, () => { TBL[id].s.sel.clear(); toast('Message envoyé', `${rows.length} destinataire(s)`, 'green', 'paper-plane-tilt'); dtRefresh(id); });
    if (a === 'suspend') { const ok = rows.filter(r => r.status === 'active'); if (!ok.length) return toast('Aucun compte actif', 'Seuls les comptes actifs peuvent être suspendus', 'amber', 'warning');
      return ask({ title: `Suspendre ${ok.length} compte(s) ?`, text: rows.length > ok.length ? `${rows.length - ok.length} compte(s) non actifs seront ignorés.` : '', icon: 'pause-circle', kind: 'amber', reasons: ['Suspension ordinale (ONMS / ONPS)', 'Suspicion de fraude', 'Pièces expirées'], note: true, ok: 'Suspendre' },
        ({ reason, note }) => { ok.forEach(r => { r.reason = reason; setStatus(r, 'suspended', 'Compte suspendu', `${reason} · « ${note} »`, 'amber'); }); TBL[id].s.sel.clear(); toast(`${ok.length} compte(s) suspendu(s)`, reason, 'amber', 'pause-circle'); refresh(); }); }
    if (a === 'reactivate') { const ok = rows.filter(r => r.status === 'suspended'); ok.forEach(r => setStatus(r, 'active', 'Compte réactivé', 'Action groupée')); TBL[id].s.sel.clear(); toast(`${ok.length} compte(s) réactivé(s)`, '', 'green', 'play-circle'); refresh(); }
  }
  function proInvite(kind) {
    const isDoc = kind === 'doctor';
    formDrawer({ eyebrow: 'Création de compte', title: isDoc ? 'Inviter un médecin' : 'Inscrire une officine', ok: 'Envoyer l\'invitation',
      note: 'Le compte est créé « En attente » : il ne devient actif qu\'après validation du dossier KYC.',
      fields: isDoc ? [{ k: 'name', label: 'Nom complet', req: true, ph: 'Dr …' }, { k: 'num', label: 'N° ONMS', req: true, half: true, ph: 'ONMS 0000' }, { k: 'spec', label: 'Spécialité', type: 'select', options: SPECS, half: true }, { k: 'estab', label: 'Établissement', type: 'select', options: DB.estabs.map(e => e.name) }, { k: 'phone', label: 'Téléphone', req: true, ph: '+221 7…' }]
        : [{ k: 'name', label: 'Nom de l\'officine', req: true, ph: 'Pharmacie …' }, { k: 'titulaire', label: 'Pharmacien titulaire', req: true }, { k: 'num', label: 'N° ONPS', req: true, half: true }, { k: 'region', label: 'Région', type: 'select', options: REGIONS, half: true }, { k: 'phone', label: 'Téléphone', req: true }],
      values: {},
      onSave: v => { const list = isDoc ? DB.doctors : DB.pharmacies; const x = Object.assign({ id: (isDoc ? 'MED-' : 'OFF-') + (9000 + DB.seq++), kind, status: 'pending', kyc: 'submitted', submitted: new Date(), created: new Date(), lastSeen: new Date(), rx30: 0, disp30: 0, retrait: 0, revoc: 0, net: 'offline', queue: 0, lastSync: new Date(), team: [[v.titulaire, 'Titulaire']], licence: 'En attente', region: 'Dakar', events: [[new Date(), 'Invitation envoyée par SMS', ME]] }, v); if (isDoc) x.region = (DB.estabs.find(e => e.name === x.estab) || x).region; list.unshift(x); log('CRÉATION COMPTE', x.id); drawer.close(); toast('Invitation envoyée', `${x.name} · lien d'inscription par SMS`, 'green', 'paper-plane-tilt'); refresh(); } });
  }
  const proCfg = kind => ({
    rows: () => (kind === 'doctor' ? DB.doctors : DB.pharmacies).filter(r => !r.archived),
    placeholder: kind === 'doctor' ? 'Nom, n° ONMS, établissement…' : 'Officine, titulaire, n° ONPS…',
    search: r => [r.name, r.num, r.estab, r.titulaire, r.id].join(' '),
    tabs: { items: labels(S_ACC), test: (r, k) => r.status === k },
    bulk: [['msg', 'Message', 'paper-plane-tilt'], ['reactivate', 'Réactiver', 'play-circle'], ['suspend', 'Suspendre', 'pause-circle', 'danger']],
    onRow: r => proDrawer(r),
    onAct: (a, r) => a === 'view' ? proDrawer(r) : proAction(r, a),
    onBulk: (a, rows) => bulkPros(kind === 'doctor' ? 'docs' : 'pharm', a, rows),
  });
  P.doctors = () => `<div class="page">${head('Médecins', `${nf(DB.doctors.length)} comptes · inscription vérifiée auprès de l'ONMS`, `<button class="btn btn-primary btn-sm" data-invite="doctor"><i class="ph-bold ph-user-plus"></i>Inviter un médecin</button>`)}
    ${dt('docs', Object.assign(proCfg('doctor'), {
      filters: [{ k: 'spec', label: 'Spécialité', options: SPECS, test: (r, v) => r.spec === v }, { k: 'region', label: 'Région', options: REGIONS, test: (r, v) => r.region === v }],
      cols: [
        { k: 'name', label: 'Médecin', sort: r => r.name, render: r => who(r.name, r.spec) },
        { k: 'num', label: 'N° ONMS', render: r => `<span class="mono">${r.num}</span>` },
        { k: 'estab', label: 'Établissement', sort: r => r.estab, render: r => `<span class="t2">${r.estab}</span><small class="sub">${r.region}</small>` },
        { k: 'rx30', label: 'Ord. 30 j', sort: r => r.rx30, cls: 'num', render: r => r.rx30 || '—' },
        { k: 'seen', label: 'Activité', sort: r => +r.lastSeen, render: r => `<small class="sub" style="margin:0">${rel(r.lastSeen)}</small>` },
        { k: 'status', label: 'Statut', sort: r => r.status, render: r => chip(S_ACC[r.status]) + (r.status === 'pending' ? `<small class="sub">${S_KYC[r.kyc][1]}</small>` : '') },
        { k: 'act', label: '', cls: 'act', render: r => rowActs(['view', 'edit', r.status === 'pending' ? 'del' : 'archive']) },
      ] }))}</div>`;
  P.pharmacies = () => `<div class="page">${head('Officines', `${nf(DB.pharmacies.length)} officines · autorisation ONPS et licence contrôlées`, `<button class="btn btn-primary btn-sm" data-invite="pharmacy"><i class="ph-bold ph-plus"></i>Inscrire une officine</button>`)}
    ${dt('pharm', Object.assign(proCfg('pharmacy'), {
      filters: [{ k: 'region', label: 'Région', options: REGIONS, test: (r, v) => r.region === v }, { k: 'net', label: 'Réseau', options: labels(S_NET), test: (r, v) => r.net === v }, { k: 'garde', label: 'Garde', options: [['1', 'De garde'], ['0', 'Pas de garde']], test: (r, v) => r.garde === (v === '1') }],
      cols: [
        { k: 'name', label: 'Officine', sort: r => r.name, render: r => `<div class="who"><span class="av" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-storefront" style="font-size:19px"></i></span><div><b>${r.name}</b><small>${r.num}</small></div></div>` },
        { k: 'tit', label: 'Titulaire', sort: r => r.titulaire, render: r => `<span class="t2">${r.titulaire}</span>` },
        { k: 'region', label: 'Région', sort: r => r.region, render: r => r.region },
        { k: 'net', label: 'Réseau', sort: r => r.net, render: r => r.status !== 'active' ? '<span style="color:var(--muted-2)">—</span>' : chip(S_NET[r.net]) + (r.net === 'offline' ? `<small class="sub">Synchro ${rel(r.lastSync).toLowerCase()}${r.queue ? ` · ${r.queue} en file` : ''}</small>` : '') },
        { k: 'garde', label: 'Garde', render: r => r.garde ? '<span class="chip chip-dark"><i class="ph-fill ph-moon-stars"></i>Garde</span>' : '' },
        { k: 'disp', label: 'Dél. 30 j', sort: r => r.disp30, cls: 'num', render: r => r.disp30 || '—' },
        { k: 'status', label: 'Statut', sort: r => r.status, render: r => chip(S_ACC[r.status]) + (r.status === 'pending' ? `<small class="sub">${S_KYC[r.kyc][1]}</small>` : '') },
        { k: 'act', label: '', cls: 'act', render: r => rowActs(['view', 'edit', r.status === 'pending' ? 'del' : 'archive']) },
      ] }))}</div>`;

  /* ---------------- Patients (identité seulement) ---------------- */
  const PROFILES = r => { const rr = rng(r.seed); const out = [['Titulaire', 22 + Math.floor(rr() * 40), 'user']]; for (let i = 1; i < r.profiles; i++) out.push(rr() < .65 ? ['Enfant', 1 + Math.floor(rr() * 15), 'baby'] : ['Parent à charge', 62 + Math.floor(rr() * 20), 'person-simple-walk']); return out; };
  function patDrawer(r) {
    const acts = { active: [['edit', 'Modifier', 'pencil-simple', 'btn-ghost'], ['export', 'Exporter ses données', 'export', 'btn-ghost'], ['suspend', 'Suspendre', 'pause-circle', 'btn-danger']], pending: [['otp', 'Renvoyer le code', 'paper-plane-tilt', 'btn-primary'], ['del', 'Supprimer', 'trash', 'btn-danger']], suspended: [['reactivate', 'Réactiver', 'play-circle', 'btn-primary'], ['del', 'Supprimer (CDP)', 'trash', 'btn-danger']], revoked: [] }[r.status];
    drawer.open(`
      <div class="dr-head"><div class="who big"><span class="av" style="background:${avColor(r.name)}">${initials(r.name)}</span><div><span class="eyebrow">Compte patient · ${r.id}</span><h2>${r.name}</h2><small>${r.phone} · ${r.region}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="alert alert-green"><i class="ph-duotone ph-shield-check"></i><div><b>Cloisonnement des données</b>L'administration voit l'identité et l'état du compte, jamais les ordonnances, allergies ou antécédents (RM-08).</div></div>
        <div class="dr-sec"><span class="eyebrow">Cycle de vie du compte</span>${flow(['pending', 'active'], ['suspended', 'revoked'], r.status, S_PAT)}</div>
        ${r.otpLocked && r.status === 'active' ? `<div class="alert alert-amber"><i class="ph-duotone ph-lock-key"></i><div><b>Connexion bloquée</b>5 codes OTP erronés · déblocage automatique dans 12 min.<div style="margin-top:8px"><button class="btn btn-dark btn-xs" data-da="unlock">Débloquer maintenant</button></div></div></div>` : ''}
        <div class="dr-sec">${kv([['Canal préféré', r.channel], ['Langue', r.lang], ['Inscrit le', fmtD(r.created)], ['Dernière connexion', rel(r.lastSeen)], ['Consentement CDP', 'Recueilli le ' + fmtD(r.created)], ['Sessions actives', r.status === 'active' ? r.sessions + ' appareil(s)' : '—']])}</div>
        <div class="dr-sec"><span class="eyebrow">Profils rattachés (${r.profiles})</span>${PROFILES(r).map(([t, age, ic]) => `<div class="list-row"><span class="pill-ico" style="width:36px;height:36px;background:var(--mint);color:var(--green)"><i class="ph-duotone ph-${ic}"></i></span><div><b style="font-size:14px">${t}</b><small style="display:block;color:var(--muted)">${age} ans</small></div><div class="end"><span class="chip chip-grey"><i class="ph-bold ph-eye-slash"></i>Données de santé masquées</span></div></div>`).join('')}</div>
        <div class="dr-sec"><span class="eyebrow">Historique</span>${tl(r.events)}</div>
      </div>
      <div class="dr-foot">${acts.length ? acts.map(([a, l, ic, k]) => `<button class="btn ${k} btn-sm" data-da="${a}"><i class="ph-bold ph-${ic}"></i>${l}</button>`).join('') : '<span style="color:var(--muted);font-size:13px">Compte supprimé : identité anonymisée.</span>'}</div>`,
    a => patAction(r, a));
  }
  function patAction(r, a) {
    const done = (s, t, k) => { if (s) r.status = s; r.events.unshift([new Date(), t, ME, k || '']); log(t.toUpperCase().slice(0, 22), r.id); refresh(); patDrawer(r); };
    if (a === 'view') return patDrawer(r);
    if (a === 'unlock') { r.otpLocked = false; toast('Compte débloqué', r.name, 'green', 'lock-key-open'); return done(null, 'Connexion débloquée'); }
    if (a === 'otp') { toast('Code renvoyé', r.phone, 'green', 'paper-plane-tilt'); return; }
    if (a === 'export') return ask({ title: 'Exporter les données ?', text: 'Droit d\'accès (loi 2008-12) : une archive chiffrée est envoyée au patient par lien sécurisé, valable 72 h. Rien n\'est téléchargé sur le poste de l\'admin.', icon: 'export', kind: 'blue', note: 'Référence de la demande', ok: 'Envoyer au patient', okKind: 'btn-primary' }, () => { toast('Export envoyé', 'Lien sécurisé par ' + r.channel, 'green', 'export'); done(null, 'Export des données envoyé'); });
    if (a === 'edit') return formDrawer({ eyebrow: 'Compte patient · ' + r.id, title: 'Modifier le compte', note: 'Seules les informations de compte sont modifiables ici. Le dossier médical appartient au patient.', values: r,
      fields: [{ k: 'name', label: 'Nom affiché', req: true }, { k: 'phone', label: 'Téléphone', hint: 'Changement = nouvelle vérification OTP sur le nouveau numéro' }, { k: 'channel', label: 'Canal de notification', type: 'select', options: ['WhatsApp', 'SMS', 'PWA'], half: true }, { k: 'lang', label: 'Langue', type: 'select', options: ['Français', 'Wolof'], half: true }, { k: 'region', label: 'Région', type: 'select', options: REGIONS }],
      onSave: v => { Object.assign(r, v); toast('Compte mis à jour', r.name, 'green', 'check'); done(null, 'Compte modifié'); } });
    if (a === 'suspend') return ask({ title: 'Suspendre ce compte ?', text: 'Le patient ne peut plus se connecter. Ses ordonnances restent valides en pharmacie avec le code de secours reçu par SMS.', icon: 'pause-circle', kind: 'amber', reasons: ['Usage frauduleux suspecté', 'Usurpation de numéro', 'Demande du titulaire'], note: true, ok: 'Suspendre' }, () => done('suspended', 'Compte suspendu', 'amber'));
    if (a === 'reactivate') return done('active', 'Compte réactivé');
    if (a === 'del') return ask({ title: 'Supprimer le compte ?', text: 'Droit à l\'effacement : l\'identité est anonymisée et la connexion supprimée. Les ordonnances sont conservées sous pseudonyme pour la durée légale de traçabilité, sans lien possible avec la personne.', icon: 'trash', reasons: ['Demande du titulaire (CDP)', 'Décès', 'Doublon de compte'], note: true, ok: 'Supprimer' }, () => { r.name = 'Compte anonymisé'; r.phone = '—'; done('revoked', 'Compte supprimé · identité anonymisée', 'red'); });
  }
  P.patients = () => `<div class="page">${head('Patients', `${nf(DB.patients.length)} comptes titulaires · ${nf(DB.patients.reduce((a, p) => a + p.profiles - 1, 0))} ayants droit rattachés`)}
    <div class="alert alert-green" style="margin-bottom:16px"><i class="ph-duotone ph-shield-check"></i><div><b>Aucune donnée médicale visible ici</b>Identité, canal et état du compte uniquement. Les ordonnances restent cloisonnées (RM-08 · loi 2008-12).</div></div>
    ${dt('pats', {
      rows: () => DB.patients, placeholder: 'Nom, identifiant, téléphone…', search: r => r.name + ' ' + r.id + ' ' + r.phone,
      tabs: { items: labels(S_PAT), test: (r, k) => r.status === k },
      filters: [{ k: 'ch', label: 'Canal', options: ['WhatsApp', 'PWA', 'SMS'], test: (r, v) => r.channel === v }, { k: 'prof', label: 'Famille', options: [['1', 'Titulaire seul'], ['2', 'Avec ayants droit']], test: (r, v) => v === '1' ? r.profiles === 1 : r.profiles > 1 }, { k: 'region', label: 'Région', options: REGIONS, test: (r, v) => r.region === v }, { k: 'lock', label: 'Sécurité', options: [['1', 'Connexion bloquée']], test: r => r.otpLocked }],
      cols: [
        { k: 'name', label: 'Compte', sort: r => r.name, render: r => who(r.name, r.id) },
        { k: 'phone', label: 'Téléphone', render: r => `<span class="mono">${r.phone}</span>` },
        { k: 'prof', label: 'Profils', sort: r => r.profiles, render: r => `<span class="prof-dots">${'<i></i>'.repeat(r.profiles)}</span> ${r.profiles}` },
        { k: 'ch', label: 'Canal', sort: r => r.channel, render: r => `<span class="t2"><i class="ph-${r.channel === 'WhatsApp' ? 'fill ph-whatsapp-logo' : r.channel === 'SMS' ? 'duotone ph-chat-text' : 'duotone ph-device-mobile'}" style="color:var(--green)"></i> ${r.channel}</span>` },
        { k: 'created', label: 'Inscrit', sort: r => +r.created, render: r => fmtD(r.created) },
        { k: 'seen', label: 'Connexion', sort: r => +r.lastSeen, render: r => `<small class="sub" style="margin:0">${rel(r.lastSeen)}</small>` },
        { k: 'status', label: 'Statut', sort: r => r.status, render: r => chip(S_PAT[r.status]) + (r.otpLocked && r.status === 'active' ? '<small class="sub" style="color:var(--amber)">Connexion bloquée</small>' : '') },
        { k: 'act', label: '', cls: 'act', render: r => rowActs(r.status === 'revoked' ? ['view'] : ['view', 'edit', 'del']) },
      ],
      bulk: [['msg', 'Message', 'paper-plane-tilt'], ['suspend', 'Suspendre', 'pause-circle', 'danger']],
      onRow: patDrawer, onAct: (a, r) => patAction(r, a),
      onBulk: (a, rows) => { if (a === 'msg') return ask({ title: `Message à ${rows.length} patient(s)`, icon: 'paper-plane-tilt', kind: 'green', note: 'Message', ok: 'Envoyer', okKind: 'btn-primary' }, () => { TBL.pats.s.sel.clear(); toast('Message envoyé', rows.length + ' destinataire(s)', 'green', 'paper-plane-tilt'); dtRefresh('pats'); });
        ask({ title: `Suspendre ${rows.length} compte(s) ?`, icon: 'pause-circle', kind: 'amber', reasons: ['Usage frauduleux suspecté', 'Usurpation de numéro'], note: true, ok: 'Suspendre' }, () => { rows.forEach(r => { if (r.status === 'active') { r.status = 'suspended'; r.events.unshift([new Date(), 'Compte suspendu', ME, 'amber']); } }); TBL.pats.s.sel.clear(); refresh(); toast('Comptes suspendus', rows.length + ' compte(s)', 'amber', 'pause-circle'); }); },
    })}</div>`;

  /* ---------------- Établissements ---------------- */
  function estabDrawer(r) {
    const ds = DB.doctors.filter(d => d.estab === r.name);
    drawer.open(`
      <div class="dr-head"><div class="who big"><span class="av" style="background:var(--blue)"><i class="ph-duotone ph-buildings"></i></span><div><span class="eyebrow">${r.type} · ${r.id}</span><h2>${r.name}</h2><small>${r.region} · contact : ${r.contact}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Contrat</span>${flow(['trial', 'active'], ['unpaid', 'ended'], r.contract, S_CONTRACT)}</div>
        <div class="dr-sec">${kv([['Formule', r.plan], ['Client depuis', fmtD(r.since)], ['Renouvellement', fmtD(r.renew)], ['Praticiens', r.doctors], ['Ordonnances 30 j', nf(r.rx30)], ['Tableau de bord', 'Agrégé, sans donnée patient']])}</div>
        <div class="dr-sec"><span class="eyebrow">Praticiens rattachés (${ds.length})</span>${ds.slice(0, 8).map(d => `<div class="list-row">${who(d.name, d.spec)}<div class="end">${chip(S_ACC[d.status])}</div></div>`).join('') || '<div class="empty">Aucun praticien</div>'}</div>
        <div class="dr-sec"><span class="eyebrow">Historique</span>${tl(r.events)}</div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="edit"><i class="ph-bold ph-pencil-simple"></i>Modifier</button>${r.contract === 'unpaid' ? '<button class="btn btn-dark btn-sm" data-da="remind"><i class="ph-bold ph-bell-ringing"></i>Relancer le paiement</button>' : ''}${r.contract !== 'ended' ? '<button class="btn btn-danger btn-sm" data-da="end"><i class="ph-bold ph-file-x"></i>Résilier</button>' : '<button class="btn btn-primary btn-sm" data-da="reopen"><i class="ph-bold ph-arrow-counter-clockwise"></i>Réactiver le contrat</button>'}</div>`,
    a => estabAction(r, a));
  }
  function estabAction(r, a) {
    if (a === 'view') return estabDrawer(r);
    if (a === 'edit') return formDrawer({ eyebrow: 'Établissement · ' + r.id, title: 'Modifier ' + r.name, values: r,
      fields: [{ k: 'name', label: 'Nom', req: true }, { k: 'type', label: 'Type', type: 'select', options: ['Hôpital', 'Clinique', 'Centre de santé', 'Cabinet'], half: true }, { k: 'region', label: 'Région', type: 'select', options: REGIONS, half: true }, { k: 'plan', label: 'Formule', type: 'select', options: ['Praticien', 'Établissement'], half: true }, { k: 'contract', label: 'État du contrat', type: 'select', options: labels(S_CONTRACT), half: true }, { k: 'contact', label: 'Contact administratif', req: true }],
      onSave: v => { const old = r.name; Object.assign(r, v); if (old !== r.name) DB.doctors.forEach(d => { if (d.estab === old) d.estab = r.name; }); r.events.unshift([new Date(), 'Fiche modifiée', ME]); log('MODIFICATION', r.id); toast('Établissement mis à jour', r.name, 'green', 'check'); refresh(); estabDrawer(r); } });
    if (a === 'remind') { r.events.unshift([new Date(), 'Relance de paiement', ME, 'amber']); toast('Relance envoyée', r.contact, 'green', 'bell-ringing'); return estabDrawer(r); }
    if (a === 'reopen') { r.contract = 'active'; r.events.unshift([new Date(), 'Contrat réactivé', ME]); refresh(); return estabDrawer(r); }
    if (a === 'end' || a === 'del') return ask({ title: `Résilier ${r.name} ?`, text: `Les ${r.doctors} praticien(s) gardent leur compte individuel mais perdent le tableau de bord établissement. Un établissement n'est jamais supprimé tant que des ordonnances y sont rattachées.`, icon: 'file-x', reasons: ['Fin de contrat', 'Impayé', 'Fermeture de la structure'], note: true, ok: 'Résilier' },
      ({ reason }) => { r.contract = 'ended'; r.events.unshift([new Date(), 'Contrat résilié', `${ME} · ${reason}`, 'red']); log('RÉSILIATION', r.id); toast('Contrat résilié', r.name, 'red', 'file-x'); refresh(); estabDrawer(r); });
  }
  P.estabs = () => `<div class="page">${head('Établissements', 'Cliniques, hôpitaux et cabinets clients (abonnement SaaS)', `<button class="btn btn-primary btn-sm" data-new-estab><i class="ph-bold ph-plus"></i>Nouvel établissement</button>`)}
    ${dt('estab', {
      rows: () => DB.estabs, search: r => r.name + ' ' + r.contact, placeholder: 'Établissement, contact…',
      tabs: { items: labels(S_CONTRACT), test: (r, k) => r.contract === k },
      filters: [{ k: 'type', label: 'Type', options: ['Hôpital', 'Clinique', 'Centre de santé', 'Cabinet'], test: (r, v) => r.type === v }, { k: 'region', label: 'Région', options: REGIONS, test: (r, v) => r.region === v }],
      cols: [
        { k: 'name', label: 'Établissement', sort: r => r.name, render: r => `<div class="who"><span class="av" style="background:var(--blue-soft);color:var(--blue)"><i class="ph-duotone ph-buildings" style="font-size:19px"></i></span><div><b>${r.name}</b><small>${r.type} · ${r.region}</small></div></div>` },
        { k: 'docs', label: 'Praticiens', sort: r => r.doctors, cls: 'num', render: r => r.doctors },
        { k: 'rx', label: 'Ord. 30 j', sort: r => r.rx30, cls: 'num', render: r => nf(r.rx30) },
        { k: 'plan', label: 'Formule', render: r => r.plan },
        { k: 'renew', label: 'Renouvellement', sort: r => +r.renew, render: r => fmtD(r.renew) },
        { k: 'contract', label: 'Contrat', sort: r => r.contract, render: r => chip(S_CONTRACT[r.contract]) },
        { k: 'act', label: '', cls: 'act', render: () => rowActs(['view', 'edit', 'del']) },
      ],
      onRow: estabDrawer, onAct: (a, r) => estabAction(r, a),
    })}</div>`;

  /* ---------------- Vérifications KYC ---------------- */
  const kycList = () => DB.pros().filter(p => st.kycTab === 'approved' ? p.kyc === 'approved' && (TODAY - p.validated) < 30 * 864e5 : p.status === 'pending' && p.kyc === st.kycTab).sort((a, b) => st.kycTab === 'approved' ? b.validated - a.validated : a.submitted - b.submitted);
  P.kyc = () => {
    const list = kycList(), per = 6, pages = Math.max(1, Math.ceil(list.length / per)); st.kycPage = Math.min(st.kycPage, pages);
    let k = list.find(x => x.id === st.kycSel) || list[(st.kycPage - 1) * per]; if (k) st.kycSel = k.id;
    const cnt = t => DB.pros().filter(p => t === 'approved' ? p.kyc === 'approved' && (TODAY - p.validated) < 30 * 864e5 : p.status === 'pending' && p.kyc === t).length;
    const isDoc = k?.kind === 'doctor';
    const slaH = k && k.submitted ? (TODAY - k.submitted) / 36e5 : 0;
    return `<div class="page">
      ${head('Vérifications KYC', "Aucun compte professionnel n'est actif sans contrôle auprès de l'Ordre (RM-01)", `<span class="chip chip-grey"><i class="ph-bold ph-timer"></i>SLA : 48 h</span>`)}
      <div class="dt-tabs" style="margin-bottom:16px">${[['submitted', 'À vérifier'], ['info', 'Complément demandé'], ['rejected', 'Refusés'], ['approved', 'Validés (30 j)']].map(([t, l]) => `<button class="${st.kycTab === t ? 'on' : ''}" data-kyctab="${t}">${l}<span>${cnt(t)}</span></button>`).join('')}</div>
      ${!k ? `<div class="card" style="padding:60px;text-align:center"><div class="success-burst"><div class="ring"></div><div class="core"><i class="ph-bold ph-check"></i></div></div><h2 style="font-size:26px;font-weight:800">Rien dans cette file</h2><p style="color:var(--muted)">Tous les dossiers sont traités.</p></div>` : `
      <div class="kyc-layout">
        <div class="card" style="padding:10px">
          ${list.slice((st.kycPage - 1) * per, st.kycPage * per).map(x => `<div class="kyc-item ${x.id === k.id ? 'on' : ''}" data-kyc="${x.id}"><div class="pill-ico" style="width:44px;height:44px;background:${x.kind === 'pharmacy' ? 'var(--red-soft)' : 'var(--mint)'};color:${x.kind === 'pharmacy' ? 'var(--red)' : 'var(--green)'};font-size:22px"><i class="ph-duotone ph-${x.kind === 'pharmacy' ? 'storefront' : 'stethoscope'}"></i></div><div style="min-width:0"><b style="font-size:14.5px;display:block">${x.name}</b><small style="color:var(--muted)">${proName(x)} · ${x.num}</small></div><small style="margin-left:auto;color:${st.kycTab === 'submitted' && (TODAY - x.submitted) / 36e5 > 48 ? 'var(--red)' : 'var(--muted-2)'};white-space:nowrap">${rel(st.kycTab === 'approved' ? x.validated : x.submitted)}</small></div>`).join('')}
          ${pages > 1 ? `<div class="dt-foot" style="border:0;padding:10px 6px 4px"><span>${list.length} dossiers</span><div class="pg">${Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === st.kycPage ? 'on' : ''}" data-kycpage="${i + 1}">${i + 1}</button>`).join('')}</div></div>` : ''}
        </div>
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><span class="eyebrow">${proName(k)} · ${k.id}</span><h2 style="font-size:28px;font-weight:800;margin-top:4px">${k.name}</h2><p style="color:var(--muted);font-size:14px">${isDoc ? k.spec + ' · ' + k.estab : 'Titulaire : ' + k.titulaire + ' · ' + k.region}</p></div>${chip(S_KYC[k.kyc])}</div>
          ${['submitted', 'info'].includes(k.kyc) ? `<div class="sla"><div class="progress" style="height:6px"><span style="width:${Math.min(100, slaH / 48 * 100)}%;background:${slaH > 48 ? 'var(--red)' : slaH > 36 ? 'var(--amber)' : 'var(--green)'}"></span></div><small>Déposé ${rel(k.submitted).toLowerCase()} · ${slaH > 48 ? '<b style="color:var(--red)">SLA dépassé</b>' : `${Math.max(0, Math.round(48 - slaH))} h restantes`}</small></div>` : ''}
          ${k.kyc === 'info' ? `<div class="alert alert-blue"><i class="ph-duotone ph-chat-circle-dots"></i><div><b>Complément demandé</b>${k.infoReason} · en attente du professionnel</div></div>` : ''}
          ${k.kyc === 'rejected' ? `<div class="alert alert-red"><i class="ph-duotone ph-x-circle"></i><div><b>Refusé</b>${k.reason}</div></div>` : ''}
          <div class="doc-preview" style="margin-top:16px"><div class="doc-sheet"><b style="font-size:11px">${isDoc ? 'CARTE PROFESSIONNELLE ONMS' : 'AUTORISATION D\'OUVERTURE'}</b><i class="l" style="width:80%"></i><i class="l" style="width:60%"></i><i class="l" style="width:70%"></i><i class="l" style="width:40%"></i><span class="stamp"><i class="ph-bold ph-seal"></i></span></div></div>
          <div class="docs-row">${(isDoc ? ['Pièce d\'identité', 'Diplôme de médecine', 'Carte ONMS', 'Lettre de recommandation'] : ['Pièce du titulaire', 'Diplôme de pharmacien', 'Carte ONPS', 'Autorisation d\'ouverture', 'Lettre de recommandation']).map((d, i, arr) => { const opt = i === arr.length - 1, miss = k.kyc === 'info' && i === 0, none = opt && (parseInt(k.num.slice(-1)) % 2); return `<span class="doc-chip ${miss ? 'miss' : none ? 'none' : ''}"><i class="ph-bold ph-${miss ? 'warning' : none ? 'minus' : 'file-text'}"></i>${d}${opt ? (none ? ' · non fournie' : ' · facultative') : ''}</span>`; }).join('')}</div>
          <div class="acc-box"><i class="ph-duotone ph-at"></i><div><small>Identifiant demandé</small><b class="mono">${uname(k)}</b></div><div><small>Code d'accès envoyé par</small><b>${parseInt(k.num.slice(-2)) % 3 ? 'WhatsApp' : 'SMS'} · ${k.phone}</b></div></div>
          <div class="check-list">
            <div><i class="ph-fill ph-${k.kyc === 'rejected' ? 'x-circle' : 'check-circle'}" style="color:var(--${k.kyc === 'rejected' ? 'red' : 'green'})"></i>Numéro ${k.num} ${k.kyc === 'rejected' ? 'introuvable' : 'trouvé'} au tableau de l'Ordre (contrôle automatique)</div>
            <div><i class="ph-fill ph-check-circle" style="color:var(--green)"></i>Téléphone vérifié par OTP</div>
            <div><i class="ph-fill ph-warning-circle" style="color:var(--amber)"></i>Identité ↔ titulaire du numéro : contrôle visuel requis</div>
          </div>
          ${['submitted', 'info'].includes(k.kyc) ? `<div class="kyc-actions"><button class="btn btn-ghost" data-kyc-act="reject"><i class="ph-bold ph-x"></i>Refuser</button><button class="btn btn-ghost" data-kyc-act="info"><i class="ph-bold ph-chat-circle-dots"></i>Demander un complément</button><button class="btn btn-primary" data-kyc-act="ok"><i class="ph-bold ph-check"></i>Valider et activer</button></div>`
            : k.kyc === 'rejected' ? `<div class="kyc-actions"><button class="btn btn-ghost" data-kyc-act="del"><i class="ph-bold ph-trash"></i>Supprimer l'inscription</button><button class="btn btn-dark" data-kyc-act="reopen"><i class="ph-bold ph-arrow-counter-clockwise"></i>Rouvrir le dossier</button></div>`
            : `<div class="kyc-actions"><button class="btn btn-ghost" data-kyc-act="account"><i class="ph-bold ph-user-circle"></i>Voir le compte</button></div>`}
        </div>
      </div>`}</div>`;
  };
  function kycAct(a) {
    const k = DB.pros().find(x => x.id === st.kycSel); if (!k) return;
    const next = () => { st.kycSel = null; show('kyc'); };
    if (a === 'ok') { k.status = 'active'; k.kyc = 'approved'; k.validated = new Date(); k.events.unshift([new Date(), 'Dossier KYC validé · compte activé', ME]); log('KYC VALIDÉ', k.id); toast('Compte activé', `${uname(k)} · code d'accès provisoire envoyé (valable 48 h)`, 'green', 'seal-check'); return next(); }
    if (a === 'info') return ask({ title: 'Demander un complément', text: `${k.name} reçoit un SMS avec un lien pour déposer la pièce. Le dossier passe en « Complément demandé ».`, icon: 'chat-circle-dots', kind: 'blue', reasons: ['Pièce d\'identité illisible', 'Carte ordinale expirée', 'Justificatif d\'exercice manquant', 'Photo non conforme'], note: 'Message au professionnel', ok: 'Envoyer la demande', okKind: 'btn-dark' },
      ({ reason }) => { k.kyc = 'info'; k.infoReason = reason; k.events.unshift([new Date(), 'Complément demandé', `${ME} · ${reason}`, 'amber']); log('KYC COMPLÉMENT', k.id); toast('Demande envoyée', k.name + ' · ' + reason, 'green', 'paper-plane-tilt'); next(); });
    if (a === 'reject') return ask({ title: `Refuser ${k.name} ?`, text: 'Le professionnel est prévenu par SMS avec le motif. Il pourra déposer une nouvelle demande.', icon: 'x-circle', reasons: ['Numéro absent du tableau de l\'Ordre', 'Identité non concordante', 'Document falsifié', 'Officine non autorisée'], note: true, ok: 'Refuser' },
      ({ reason }) => { k.kyc = 'rejected'; k.reason = reason; k.events.unshift([new Date(), 'Dossier refusé', `${ME} · ${reason}`, 'red']); log('KYC REFUSÉ', k.id); toast('Dossier refusé', k.name, 'red', 'x'); next(); });
    if (a === 'reopen') { k.kyc = 'submitted'; k.submitted = new Date(); k.events.unshift([new Date(), 'Dossier rouvert', ME]); st.kycTab = 'submitted'; st.kycSel = k.id; return show('kyc'); }
    if (a === 'account') return proDrawer(k);
    if (a === 'del') return proDelete(k);
  }

  /* ---------------- Registre des ordonnances (pseudonymisé) ---------------- */
  function rxEvents(x) {
    const ev = [[x.issued, 'Émise et signée', x.doc, ''], [new Date(x.issued.getTime() + 6e4), 'Notifiée au patient', 'WhatsApp + SMS', '']];
    x.pharmacies.forEach((p, i) => ev.unshift([new Date(x.issued.getTime() + (Math.min(TODAY, x.status === 'expired' ? x.expires : TODAY) - x.issued) * (i + 1) / (x.pharmacies.length + 1)), i === x.pharmacies.length - 1 && x.status === 'completed' ? 'Délivrance finale · clôturée' : 'Délivrance partielle', p, i === x.pharmacies.length - 1 && x.status === 'completed' ? '' : 'amber']));
    if (x.status === 'revoked') ev.unshift([new Date(Math.min(TODAY, x.issued.getTime() + 864e5)), 'Révoquée', x.reason, 'red']);
    if (x.status === 'expired') ev.unshift([x.expires, 'Expirée', x.ctrl ? 'Délai de 14 jours dépassé (RM-04)' : 'Délai de 3 mois dépassé (RM-03)', 'grey']);
    return [...x.events, ...ev.sort((a, b) => b[0] - a[0])];
  }
  function rxDrawer(x) {
    const open = ['active', 'partial'].includes(x.status), rr = rng(x.seed);
    const lines = Array.from({ length: x.lines }, () => pick(rr, DRUGS.filter(d => !!d.ctrl === x.ctrl || !x.ctrl)));
    drawer.open(`
      <div class="dr-head"><div><span class="eyebrow">Ordonnance${x.ctrl ? ' · substance réglementée' : ''}</span><h2 class="mono" style="letter-spacing:.02em">${x.code}</h2><small>${x.doc} · ${x.estab}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Cycle de vie</span>${flow(['active', 'partial', 'completed'], ['revoked', 'expired'], x.status, S_RX, 1)}</div>
        <div class="dr-sec">${kv([['Émise le', fmtDT(x.issued)], ['Expire le', fmtD(x.expires) + (x.ctrl ? ' (14 j)' : ' (3 mois)')], ['Patient', `<span class="mono">${x.patient}</span>`], ['Lignes', x.lines], ['Signature', '<span style="color:var(--green)"><i class="ph-fill ph-seal-check"></i> ECDSA valide</span>'], ['Empreinte', `<span class="mono" style="font-size:12px">${x.hash}</span>`]])}</div>
        ${x.reveal ? `<div class="dr-sec"><span class="eyebrow" style="color:var(--red)">Contenu · accès d'urgence tracé</span>${lines.map(d => `<div class="list-row">${drugIco(d, 34)}<div><b style="font-size:14px">${d.dci} ${d.dose}</b><small style="display:block;color:var(--muted)">${d.form}</small></div></div>`).join('')}</div>`
          : `<div class="masked"><i class="ph-duotone ph-eye-slash"></i><div><b>Contenu médical masqué</b><small>Visible seulement par le patient, le prescripteur et l'officine qui scanne.</small></div><button class="btn btn-ghost btn-xs" data-da="breakglass">Accès d'urgence</button></div>`}
        <div class="dr-sec"><span class="eyebrow">Traçabilité</span>${tl(rxEvents(x))}</div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="audit"><i class="ph-bold ph-fingerprint"></i>Voir dans le journal</button>${open ? `<button class="btn btn-ghost btn-sm" data-da="resend"><i class="ph-bold ph-paper-plane-tilt"></i>Renvoyer le lien</button><button class="btn btn-danger btn-sm" data-da="revoke"><i class="ph-bold ph-prohibit"></i>Révocation d'urgence</button>` : ''}</div>`,
    a => rxAction(x, a));
  }
  function rxAction(x, a) {
    if (a === 'view') return rxDrawer(x);
    if (a === 'audit') { drawer.close(); st.auditMode = 'search'; dtPreset('audit', { q: x.code }); return show('audit'); }
    if (a === 'resend') { x.events.unshift([new Date(), 'Lien renvoyé au patient', ME, '']); toast('Lien renvoyé', x.patient + ' · WhatsApp, puis SMS', 'green', 'paper-plane-tilt'); return rxDrawer(x); }
    if (a === 'breakglass') return ask({ title: 'Accès d\'urgence (bris de glace)', text: 'L\'ouverture du contenu médical est exceptionnelle. Elle est enregistrée avec votre identité et votre motif, et signalée au DPO.', icon: 'lock-key-open', kind: 'red', reasons: ['Réquisition judiciaire', 'Enquête de pharmacovigilance', 'Suspicion de fraude grave'], note: 'Référence / justification', ok: 'Ouvrir le contenu' },
      ({ reason }) => { x.reveal = true; x.events.unshift([new Date(), 'Accès d\'urgence au contenu', `${ME} · ${reason}`, 'red']); log('BRIS DE GLACE', x.code); toast('Accès tracé', 'DPO notifié', 'red', 'lock-key-open'); rxDrawer(x); });
    if (a === 'revoke' || a === 'del') {
      if (!['active', 'partial'].includes(x.status)) return toast('Action impossible', `Une ordonnance ${S_RX[x.status][1].toLowerCase()} ne peut plus être modifiée (RM-05)`, 'amber', 'lock-simple');
      return ask({ title: `Révoquer ${x.code} ?`, text: 'Une ordonnance signée ne se supprime jamais : elle est révoquée. Le QR est refusé immédiatement dans toutes les officines ; le patient et le prescripteur sont prévenus.', icon: 'prohibit', reasons: ['Fraude avérée', 'Usurpation de l\'identité du prescripteur', 'Demande du prescripteur injoignable', 'Décision de justice'], note: true, ok: 'Révoquer' },
        ({ reason }) => { x.status = 'revoked'; x.reason = reason; x.events.unshift([new Date(), 'Révocation d\'urgence', `${ME} · ${reason}`, 'red']); log('RÉVOCATION', x.code); toast('Ordonnance révoquée', x.code, 'red', 'prohibit'); refresh(); rxDrawer(x); });
    }
  }
  P.rx = () => `<div class="page">${head('Ordonnances', `Registre national · ${nf(DB.rx.length)} ordonnances`)}
    <div class="alert alert-green" style="margin-bottom:16px"><i class="ph-duotone ph-eye-slash"></i><div><b>Registre pseudonymisé</b>Métadonnées seulement. Une ordonnance signée ne peut être ni modifiée ni supprimée (RM-05) : elle se révoque.</div></div>
    ${dt('rx', {
      rows: () => DB.rx, placeholder: 'Code, prescripteur, patient…', search: x => x.code + ' ' + x.doc + ' ' + x.patient + ' ' + x.estab,
      tabs: { all: 'Toutes', items: labels(S_RX), test: (x, k) => x.status === k },
      filters: [{ k: 'region', label: 'Région', options: REGIONS, test: (x, v) => x.region === v }, { k: 'ctrl', label: 'Type', options: [['1', 'Réglementées'], ['0', 'Standard']], test: (x, v) => x.ctrl === (v === '1') }, { k: 'period', label: 'Émises', options: [['1', "Aujourd'hui"], ['7', '7 derniers jours'], ['30', '30 derniers jours'], ['90', '90 derniers jours']], test: (x, v) => dayDiff(x.issued) < +v }, { k: 'exp', label: 'Échéance', options: [['7', 'Expire sous 7 j']], test: x => ['active', 'partial'].includes(x.status) && (x.expires - TODAY) / 864e5 < 7 }],
      cols: [
        { k: 'code', label: 'Code', sort: x => x.code, render: x => `<span class="mono" style="font-weight:700">${x.code}</span>${x.ctrl ? ' <i class="ph-fill ph-lock-simple" title="Réglementée" style="color:var(--red)"></i>' : ''}` },
        { k: 'doc', label: 'Prescripteur', sort: x => x.doc, render: x => `<span class="t2">${x.doc}</span><small class="sub">${x.estab}</small>` },
        { k: 'pat', label: 'Patient', render: x => `<span class="mono" style="color:var(--muted)">${x.patient}</span>${x.child ? ' <i class="ph-duotone ph-baby" title="Ayant droit mineur"></i>' : ''}` },
        { k: 'lines', label: 'Lignes', cls: 'num', sort: x => x.lines, render: x => x.lines },
        { k: 'issued', label: 'Émise', sort: x => +x.issued, render: x => `<small class="sub" style="margin:0">${rel(x.issued)}</small>` },
        { k: 'exp', label: 'Expire', sort: x => +x.expires, render: x => { const d = Math.ceil((x.expires - TODAY) / 864e5); return ['active', 'partial'].includes(x.status) && d < 7 ? `<span class="chip chip-amber">dans ${d} j</span>` : `<small class="sub" style="margin:0">${fmtD(x.expires)}</small>`; } },
        { k: 'status', label: 'État', sort: x => x.status, render: x => chip(S_RX[x.status]) },
        { k: 'act', label: '', cls: 'act', render: x => rowActs(['view']) + (['active', 'partial'].includes(x.status) ? `<button class="ra danger" data-dt-act="revoke" title="Révocation d'urgence"><i class="ph-bold ph-prohibit"></i></button>` : '') },
      ],
      onRow: rxDrawer, onAct: (a, x) => rxAction(x, a),
    })}</div>`;

  /* ---------------- Délivrances ---------------- */
  function dispDrawer(d) {
    const x = DB.rx.find(r => r.code === d.code);
    drawer.open(`
      <div class="dr-head"><div><span class="eyebrow">Délivrance · ${d.id}</span><h2>${d.pharmacy}</h2><small>${d.pharmacist} · ${fmtDT(d.date)}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        ${d.offline ? `<div class="dr-sec"><span class="eyebrow">Synchronisation hors-ligne</span>${flow(['pending', 'synced'], ['conflict'], d.sync, { pending: ['', 'En file (chiffrée)'], synced: ['', 'Synchronisée'], conflict: ['', 'Conflit'] }, 1)}</div>` : ''}
        ${d.sync === 'conflict' ? `<div class="alert alert-red"><i class="ph-duotone ph-warning-octagon"></i><div><b>Conflit à arbitrer</b>${d.note}</div></div>` : ''}
        <div class="dr-sec">${kv([['Ordonnance', `<span class="mono">${d.code}</span>`], ['Type', d.type === 'total' ? 'Totale' : 'Partielle'], ['Unités remises', d.units], ['Générique', d.subst ? 'Oui · motif tracé' : 'Non'], ['Mode', d.offline ? 'Hors-ligne · signature vérifiée localement' : 'En ligne'], ['État de l\'ordonnance', x ? chip(S_RX[x.status]) : '—']])}</div>
      </div>
      <div class="dr-foot">${d.sync === 'conflict' ? `<button class="btn btn-ghost btn-sm" data-da="incident"><i class="ph-bold ph-siren"></i>Ouvrir un incident</button><button class="btn btn-primary btn-sm" data-da="resolve"><i class="ph-bold ph-check"></i>Régulariser</button>` : d.sync === 'pending' ? `<button class="btn btn-dark btn-sm" data-da="force"><i class="ph-bold ph-arrows-clockwise"></i>Relancer la synchro</button>` : ''}${x ? '<button class="btn btn-ghost btn-sm" data-da="rx"><i class="ph-bold ph-file-text"></i>Voir l\'ordonnance</button>' : ''}</div>`,
    a => {
      if (a === 'rx') return rxDrawer(x);
      if (a === 'force') return toast('Demande envoyée', 'Appliquée dès le retour du réseau de l\'officine', 'green', 'arrows-clockwise');
      if (a === 'resolve') return ask({ title: 'Régulariser le conflit ?', text: 'Les médicaments ont physiquement été remis : la délivrance est enregistrée comme écart, l\'ordonnance reste clôturée et l\'officine est informée.', icon: 'check-circle', kind: 'green', note: 'Décision', ok: 'Régulariser', okKind: 'btn-primary' }, () => { d.sync = 'synced'; d.note = null; log('CONFLIT RÉGULARISÉ', d.id); toast('Conflit régularisé', d.id, 'green', 'check'); refresh(); dispDrawer(d); });
      if (a === 'incident') { DB.incidents.unshift({ id: 'INC-' + (1200 + DB.seq++), type: 'sync', title: 'Conflit de synchronisation', icon: 'arrows-clockwise', sev: 'high', status: 'open', created: new Date(), assignee: null, entity: d.id + ' · ' + d.pharmacy, desc: d.note, log: [[new Date(), 'Incident ouvert', ME, 'red']] }); toast('Incident créé', 'Lié à ' + d.id, 'red', 'siren'); refresh(); }
    });
  }
  P.disp = () => `<div class="page">${head('Délivrances', 'Toutes les officines · en ligne et hors-ligne')}
    ${dt('disp', {
      rows: () => DB.disp, placeholder: 'Code, officine, pharmacien…', search: d => d.code + ' ' + d.pharmacy + ' ' + d.pharmacist + ' ' + d.id,
      tabs: { all: 'Toutes', items: [['partial', 'Partielles'], ['subst', 'Avec générique'], ['offline', 'Hors-ligne'], ['conflict', 'Conflits']], test: (d, k) => k === 'partial' ? d.type === 'partial' : k === 'subst' ? d.subst : k === 'offline' ? d.offline : d.sync === 'conflict' },
      filters: [{ k: 'region', label: 'Région', options: REGIONS, test: (d, v) => d.region === v }, { k: 'period', label: 'Période', options: [['1', "Aujourd'hui"], ['7', '7 jours'], ['30', '30 jours']], test: (d, v) => dayDiff(d.date) < +v }, { k: 'sync', label: 'Synchro', options: labels(S_SYNC), test: (d, v) => d.sync === v }],
      cols: [
        { k: 'date', label: 'Date', sort: d => +d.date, render: d => `<small class="sub" style="margin:0">${rel(d.date)}</small>` },
        { k: 'ph', label: 'Officine', sort: d => d.pharmacy, render: d => `<span class="t2">${d.pharmacy}</span><small class="sub">${d.pharmacist}</small>` },
        { k: 'code', label: 'Ordonnance', render: d => `<span class="mono">${d.code}</span>` },
        { k: 'type', label: 'Type', sort: d => d.type, render: d => d.type === 'total' ? '<span class="chip chip-green">Totale</span>' : '<span class="chip chip-amber">Partielle</span>' },
        { k: 'units', label: 'Unités', cls: 'num', sort: d => d.units, render: d => d.units },
        { k: 'sub', label: 'Générique', render: d => d.subst ? '<span class="chip chip-blue"><i class="ph-bold ph-swap"></i>Oui</span>' : '<span style="color:var(--muted-2)">—</span>' },
        { k: 'mode', label: 'Mode', render: d => d.offline ? '<span class="t2"><i class="ph-bold ph-wifi-slash" style="color:var(--amber)"></i> Hors-ligne</span>' : '<span class="t2" style="color:var(--muted)"><i class="ph-bold ph-wifi-high"></i> En ligne</span>' },
        { k: 'sync', label: 'Synchro', sort: d => d.sync, render: d => chip(S_SYNC[d.sync]) },
      ],
      rowCls: d => d.sync === 'conflict' ? 'warn' : '',
      onRow: dispDrawer,
    })}</div>`;

  /* ---------------- Notifications SMS / WhatsApp ---------------- */
  const resend = m => { m.status = 'sent'; m.err = null; m.ts = new Date(); setTimeout(() => { m.status = 'delivered'; if (st.page === 'msgs') dtRefresh('msgs'); }, 1600); };
  P.msgs = () => {
    const tot = DB.msgs.length, ok = DB.msgs.filter(m => ['delivered', 'read'].includes(m.status)).length, wa = DB.msgs.filter(m => m.channel === 'WhatsApp').length;
    return `<div class="page">${head('Notifications', 'SMS et WhatsApp envoyés aux patients et professionnels · 48 dernières heures', `<button class="btn btn-ghost btn-sm" data-templates><i class="ph-bold ph-note-pencil"></i>Modèles de messages</button>`)}
    <div class="kpis">
      <div class="kpi"><div class="ki" style="background:var(--mint);color:var(--green)"><i class="ph-duotone ph-paper-plane-tilt"></i></div><div class="v">${nf(tot)}</div><small>Messages envoyés</small></div>
      <div class="kpi"><div class="ki" style="background:var(--blue-soft);color:var(--blue)"><i class="ph-duotone ph-check-circle"></i></div><div class="v">${Math.round(ok / tot * 100)} %</div><small>Taux de délivrabilité</small></div>
      <div class="kpi"><div class="ki" style="background:var(--mint);color:var(--green)"><i class="ph-fill ph-whatsapp-logo"></i></div><div class="v">${Math.round(wa / tot * 100)} %</div><small>Via WhatsApp (le reste en SMS)</small></div>
      <div class="kpi"><div class="ki" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-warning-circle"></i></div><div class="v">${DB.msgs.filter(m => m.status === 'failed').length}</div><small>Échecs à traiter</small></div>
    </div>
    ${dt('msgs', {
      rows: () => DB.msgs, placeholder: 'Destinataire, modèle…', search: m => m.to + ' ' + m.tpl + ' ' + m.id,
      tabs: { items: labels(S_MSG), test: (m, k) => m.status === k },
      filters: [{ k: 'ch', label: 'Canal', options: ['WhatsApp', 'SMS'], test: (m, v) => m.channel === v }, { k: 'tpl', label: 'Modèle', options: ['Nouvelle ordonnance', 'Code OTP', 'Rappel de solde', 'Ordonnance révoquée', 'Rappel de prise', 'Expiration proche'], test: (m, v) => m.tpl === v }, { k: 'op', label: 'Opérateur', options: ['Orange', 'Free', 'Expresso'], test: (m, v) => m.op === v }],
      cols: [
        { k: 'ts', label: 'Heure', sort: m => +m.ts, render: m => `<small class="sub" style="margin:0">${rel(m.ts)}</small>` },
        { k: 'ch', label: 'Canal', render: m => `<span class="t2"><i class="${m.channel === 'WhatsApp' ? 'ph-fill ph-whatsapp-logo' : 'ph-duotone ph-chat-text'}" style="color:var(--green)"></i> ${m.channel}</span>` },
        { k: 'to', label: 'Destinataire', render: m => `<span class="mono">${m.to}</span>` },
        { k: 'tpl', label: 'Modèle', sort: m => m.tpl, render: m => m.tpl },
        { k: 'op', label: 'Opérateur', render: m => m.op },
        { k: 'status', label: 'Statut', sort: m => m.status, render: m => chip(S_MSG[m.status]) + (m.err ? `<small class="sub" style="color:var(--red)">${m.err}</small>` : '') },
        { k: 'act', label: '', cls: 'act', render: m => m.status === 'failed' ? rowActs(['resend']) : '' },
      ],
      bulk: [['resend', 'Renvoyer', 'arrow-counter-clockwise']],
      onAct: (a, m) => { resend(m); toast('Message renvoyé', m.to, 'green', 'arrow-counter-clockwise'); dtRefresh('msgs'); },
      onBulk: (a, rows) => { const f = rows.filter(m => m.status === 'failed'); f.forEach(resend); TBL.msgs.s.sel.clear(); toast(`${f.length} message(s) renvoyé(s)`, rows.length > f.length ? `${rows.length - f.length} déjà délivré(s), ignoré(s)` : '', 'green', 'arrow-counter-clockwise'); dtRefresh('msgs'); },
    })}</div>`;
  };
  const TEMPLATES = [['Nouvelle ordonnance', 'Fadju · Bonjour {prénom}, Dr {médecin} vous a envoyé une ordonnance. Ouvrez : fadju.sn/o/{code}', 'Fadju · Nanga def {prénom}, Dr {médecin} yónnee na la ordonnance. Ubbil : fadju.sn/o/{code}'], ['Rappel de solde', 'Fadju · Il vous reste {n} boîte(s) à retirer avant le {date}.', 'Fadju · Des na la {n} boîte ngay jël ba {date}.'], ['Ordonnance révoquée', 'Fadju · Votre ordonnance {code} a été annulée par votre médecin. Contactez-le.', 'Fadju · Sa ordonnance {code} dañu ko neenal. Woowal sa doktoor.'], ['Code OTP', 'Fadju · Votre code : {otp}. Ne le partagez jamais.', 'Fadju · Sa code : {otp}. Bul ko jox kenn.']];

  /* ---------------- Incidents ---------------- */
  const SEV_ORDER = ['low', 'medium', 'high', 'critical'];
  const slaLeft = i => SLA_H[i.sev] - (TODAY - i.created) / 36e5;
  function incDrawer(i) {
    const acts = { open: [['take', 'Prendre en charge', 'hand-grabbing', 'btn-primary'], ['escalate', 'Escalader', 'arrow-fat-up', 'btn-ghost']], progress: [['escalate', 'Escalader', 'arrow-fat-up', 'btn-ghost'], ['resolve', 'Marquer résolu', 'check-circle', 'btn-primary']], resolved: [['reopen', 'Rouvrir', 'arrow-counter-clockwise', 'btn-ghost'], ['close', 'Clore', 'archive', 'btn-dark']], closed: [['reopen', 'Rouvrir', 'arrow-counter-clockwise', 'btn-ghost']] }[i.status];
    const left = slaLeft(i);
    drawer.open(`
      <div class="dr-head"><div class="who big"><span class="av" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-${i.icon}"></i></span><div><span class="eyebrow">${i.id} · ${SEV[i.sev][1]}</span><h2>${i.title}</h2><small>${i.entity}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Traitement</span>${flow(['open', 'progress', 'resolved', 'closed'], [], i.status, S_INC)}</div>
        <p style="font-size:14.5px;margin-bottom:16px">${i.desc}</p>
        <div class="dr-sec">${kv([['Sévérité', chip(SEV[i.sev], false)], ['Ouvert le', fmtDT(i.created)], ['SLA', ['resolved', 'closed'].includes(i.status) ? 'Respecté' : left < 0 ? `<span style="color:var(--red)">Dépassé de ${Math.round(-left)} h</span>` : `${Math.round(left)} h restantes`], ['Assigné à', i.assignee || '<span style="color:var(--muted-2)">Personne</span>']])}</div>
        <div class="dr-sec"><span class="eyebrow">Journal de l'incident</span>${tl(i.log)}</div>
        ${i.status !== 'closed' ? `<div class="field"><label>Ajouter une note</label><textarea class="input ta" id="incNote" rows="2" placeholder="Action menée, contact pris…"></textarea><div style="margin-top:8px"><button class="btn btn-ghost btn-xs" data-da="note"><i class="ph-bold ph-plus"></i>Ajouter au journal</button></div></div>` : ''}
      </div>
      <div class="dr-foot">${acts.map(([a, l, ic, k]) => `<button class="btn ${k} btn-sm" data-da="${a}"><i class="ph-bold ph-${ic}"></i>${l}</button>`).join('')}</div>`,
    a => incAction(i, a));
  }
  function incAction(i, a) {
    const step = (s, t, sub, k) => { if (s) i.status = s; i.log.unshift([new Date(), t, sub || ME, k || '']); log('INCIDENT ' + (s ? S_INC[s][1].toUpperCase() : 'NOTE'), i.id); refresh(); incDrawer(i); };
    if (a === 'view') return incDrawer(i);
    if (a === 'take') { i.assignee = ME; toast('Incident pris en charge', i.id, 'green', 'hand-grabbing'); return step('progress', 'Pris en charge', ME, 'amber'); }
    if (a === 'escalate') { const k = SEV_ORDER.indexOf(i.sev); if (k === 3) return toast('Déjà critique', 'Astreinte direction prévenue', 'amber', 'warning'); i.sev = SEV_ORDER[k + 1]; toast('Incident escaladé', 'Sévérité : ' + SEV[i.sev][1], 'red', 'arrow-fat-up'); return step(null, 'Escaladé · ' + SEV[i.sev][1], ME, 'red'); }
    if (a === 'resolve') return ask({ title: 'Marquer comme résolu ?', text: 'L\'incident sera clos automatiquement après 72 h sans réouverture.', icon: 'check-circle', kind: 'green', reasons: ['Action corrective appliquée', 'Professionnel contacté', 'Compte sécurisé', 'Faux positif'], note: 'Résolution', ok: 'Résolu', okKind: 'btn-primary' }, ({ reason, note }) => { toast('Incident résolu', i.id, 'green', 'check-circle'); step('resolved', 'Résolu · ' + reason, `${ME} · « ${note} »`); });
    if (a === 'close') return step('closed', 'Clos', ME, 'grey');
    if (a === 'reopen') return step('open', 'Rouvert', ME, 'red');
    if (a === 'note') { const n = $('#incNote'); if (!n.value.trim()) return n.focus(); return step(null, 'Note', `${ME} · « ${n.value.trim()} »`); }
  }
  function newIncident() {
    formDrawer({ eyebrow: 'Incidents', title: 'Déclarer un incident', ok: 'Créer l\'incident', values: { sev: 'medium', type: 'report' },
      fields: [{ k: 'type', label: 'Type', type: 'select', options: Object.entries(DB.INC_T).map(([k, v]) => [k, v[0]]), half: true }, { k: 'sev', label: 'Sévérité', type: 'select', options: labels(SEV), half: true }, { k: 'entity', label: 'Concerne', req: true, ph: 'Code ordonnance, officine, médecin…' }, { k: 'desc', label: 'Description', type: 'textarea', req: true }, { k: 'me', label: 'Me l\'assigner', type: 'toggle', hint: 'Sinon l\'incident reste dans la file « Ouvert »' }],
      onSave: v => { const x = { id: 'INC-' + (1200 + DB.seq++), type: v.type, title: DB.INC_T[v.type][0], icon: DB.INC_T[v.type][1], sev: v.sev, status: v.me ? 'progress' : 'open', created: new Date(), assignee: v.me ? ME : null, entity: v.entity, desc: v.desc, log: [[new Date(), 'Incident déclaré', ME, 'red']] }; DB.incidents.unshift(x); log('INCIDENT CRÉÉ', x.id); toast('Incident créé', x.id, 'red', 'siren'); refresh(); incDrawer(x); } });
  }
  P.incidents = () => `<div class="page">${head('Incidents', 'Fraude, panne, signalements · suivi jusqu\'à la clôture', `<button class="btn btn-danger btn-sm" data-new-inc><i class="ph-bold ph-plus"></i>Déclarer un incident</button>`)}
    ${dt('inc', {
      rows: () => DB.incidents, placeholder: 'Identifiant, type, entité…', search: i => i.id + ' ' + i.title + ' ' + i.entity,
      tabs: { items: labels(S_INC), test: (i, k) => i.status === k },
      filters: [{ k: 'sev', label: 'Sévérité', options: labels(SEV), test: (i, v) => i.sev === v }, { k: 'type', label: 'Type', options: Object.entries(DB.INC_T).map(([k, v]) => [k, v[0]]), test: (i, v) => i.type === v }, { k: 'who', label: 'Assigné', options: [['me', 'À moi'], ['none', 'Non assignés']], test: (i, v) => v === 'me' ? i.assignee === ME : !i.assignee }],
      cols: [
        { k: 'id', label: 'ID', sort: i => i.id, render: i => `<span class="mono">${i.id}</span>` },
        { k: 'title', label: 'Incident', sort: i => i.title, render: i => `<div class="who"><span class="av" style="background:var(--red-soft);color:var(--red)"><i class="ph-duotone ph-${i.icon}" style="font-size:19px"></i></span><div><b>${i.title}</b><small>${i.entity}</small></div></div>` },
        { k: 'sev', label: 'Sévérité', sort: i => SEV_ORDER.indexOf(i.sev), render: i => chip(SEV[i.sev], false) },
        { k: 'created', label: 'Ouvert', sort: i => +i.created, render: i => `<small class="sub" style="margin:0">${rel(i.created)}</small>` },
        { k: 'sla', label: 'SLA', sort: i => ['resolved', 'closed'].includes(i.status) ? 9e9 : slaLeft(i), render: i => ['resolved', 'closed'].includes(i.status) ? '<span style="color:var(--muted-2)">—</span>' : slaLeft(i) < 0 ? `<span class="chip chip-red">Dépassé</span>` : `<span class="t2">${Math.round(slaLeft(i))} h</span>` },
        { k: 'who', label: 'Assigné', render: i => i.assignee ? `<span class="av-xs" style="background:${avColor(i.assignee)}" title="${i.assignee}">${initials(i.assignee)}</span>` : '<small style="color:var(--muted-2)">—</small>' },
        { k: 'status', label: 'État', sort: i => i.status, render: i => chip(S_INC[i.status]) },
        { k: 'act', label: '', cls: 'act', render: () => rowActs(['view']) },
      ],
      rowCls: i => i.sev === 'critical' && i.status === 'open' ? 'warn' : '',
      onRow: incDrawer, onAct: (a, i) => incAction(i, a),
    })}</div>`;

  /* ---------------- Journal d'audit ---------------- */
  const LIVE = [['SIGNATURE', '#7AC943', 'Dr M. Diallo', 'Ordonnance FDJ-78K2 signée'], ['SCAN', '#9BC3F5', 'Ph. de la Nation', 'QR FDJ-78K2 vérifié · 0,8 s'], ['DÉLIVRANCE', '#7AC943', 'Ph. de la Nation', 'Partielle · 1/2 · générique'], ['CONSULTATION', '#cfe0cc', 'PAT-••4F2A', 'Ouverture du pass QR'], ['OTP', '#cfe0cc', '+221 77 ••• •• 09', 'Connexion réussie'], ['REJEU BLOQUÉ', '#FF7A75', 'Ph. Thiaroye', 'FDJ-12AB déjà clôturée'], ['SYNCHRO', '#F5C35B', 'Ph. Guigon', '3 délivrances hors-ligne reçues'], ['RÉVOCATION', '#FF7A75', 'Dr C. Gueye', 'FDJ-2Q8Z révoquée · erreur posologie']];
  const time = (o = 0) => new Date(Date.now() - o * 1000).toTimeString().slice(0, 8);
  const line = (e, off = 0) => `<div class="ln"><span class="t">${time(off)}</span><span class="ev" style="color:${e[1]}">${e[0]}</span><span>${e[3]} <span style="color:rgba(255,255,255,.4)">· ${e[2]}</span></span><span class="h">#${hexR(8)}</span></div>`;
  P.audit = () => `<div class="page">${head("Journal d'audit", 'Chaque action est horodatée, chaînée (SHA-256) et conservée 10 ans · aucune ligne ne peut être modifiée ni supprimée', `<div class="filter-tabs"><button class="${st.auditMode === 'live' ? 'on' : ''}" data-amode="live"><i class="ph-bold ph-broadcast"></i> En direct</button><button class="${st.auditMode === 'search' ? 'on' : ''}" data-amode="search"><i class="ph-bold ph-magnifying-glass"></i> Rechercher</button></div>`)}
    ${st.auditMode === 'live' ? `<div class="filter-tabs" style="margin-bottom:14px">${['Tout', 'SIGNATURE', 'DÉLIVRANCE', 'REJEU BLOQUÉ', 'RÉVOCATION'].map(f => `<button class="${f === st.auditFilter ? 'on' : ''}" data-afilter="${f}">${f === 'Tout' ? 'Tout' : f.charAt(0) + f.slice(1).toLowerCase()}</button>`).join('')}</div>
      <div class="audit" id="auditBox">${Array.from({ length: 16 }, (_, i) => LIVE[(i * 3) % LIVE.length]).filter(e => st.auditFilter === 'Tout' || e[0] === st.auditFilter).map((e, i) => line(e, i * 37 + 5)).join('')}</div>`
    : dt('audit', {
      rows: () => DB.audit, size: 25, placeholder: 'Acteur, objet, empreinte…', search: a => a.actor + ' ' + a.entity + ' ' + a.hash + ' ' + a.id,
      filters: [{ k: 'action', label: 'Action', options: [...new Set(DB.audit.map(a => a.action))].sort(), test: (a, v) => a.action === v }, { k: 'type', label: 'Acteur', options: ['Médecin', 'Pharmacien', 'Patient', 'Admin', 'Système'], test: (a, v) => a.actorType === v }, { k: 'period', label: 'Période', options: [['1', "Aujourd'hui"], ['2', '48 h']], test: (a, v) => dayDiff(a.ts) < +v }],
      tools: '<span class="chip chip-green"><i class="ph-fill ph-seal-check"></i>Chaîne intègre</span>',
      cols: [
        { k: 'ts', label: 'Horodatage', sort: a => +a.ts, render: a => `<span class="mono" style="font-size:12.5px">${fmtD(a.ts)} ${a.ts.toTimeString().slice(0, 8)}</span>` },
        { k: 'action', label: 'Action', sort: a => a.action, render: a => `<span class="chip" style="background:${(DB.AUD[a.action]?.[0] || '#9BC3F5')}40;color:var(--ink)">${a.action}</span>` },
        { k: 'actor', label: 'Acteur', sort: a => a.actor, render: a => `<span class="t2">${a.actor}</span><small class="sub">${a.actorType}</small>` },
        { k: 'entity', label: 'Objet', render: a => `<span class="mono">${a.entity}</span>` },
        { k: 'ip', label: 'IP', render: a => `<span class="mono" style="color:var(--muted)">${a.ip}</span>` },
        { k: 'hash', label: 'Empreinte', render: a => `<span class="mono" style="color:var(--muted-2)">#${a.hash}</span>` },
      ],
      onRow: a => drawer.open(`<div class="dr-head"><div><span class="eyebrow">Preuve d'audit · ${a.id}</span><h2>${a.action}</h2><small>${fmtDT(a.ts)}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
        <div class="dr-body"><div class="alert alert-green"><i class="ph-duotone ph-seal-check"></i><div><b>Intégrité vérifiée</b>L'empreinte correspond à l'enregistrement et au maillon précédent.</div></div>
        <pre class="json">${esc(JSON.stringify({ id: a.id, timestamp: a.ts.toISOString(), action: a.action, actor: { type: a.actorType, ref: a.actor }, entity: a.entity, ip: a.ip, prev_hash: hexR(16), hash: a.hash + hexR(8) }, null, 2))}</pre></div>
        <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-dclose>Fermer</button><button class="btn btn-dark btn-sm" onclick="this.textContent='Export signé envoyé'"><i class="ph-bold ph-download-simple"></i>Exporter la preuve</button></div>`),
    })}</div>`;

  /* ---------------- Demandes CDP ---------------- */
  function cdpDrawer(c) {
    const left = Math.ceil((c.deadline - TODAY) / 864e5);
    drawer.open(`
      <div class="dr-head"><div><span class="eyebrow">Demande ${c.type.toLowerCase()} · loi 2008-12</span><h2 class="mono">${c.id}</h2><small>${c.who} · via ${c.channel}</small></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Traitement</span>${flow(['received', 'progress', 'done'], ['rejected'], c.status, S_CDP, 1)}</div>
        <div class="dr-sec">${kv([['Type de droit', c.type], ['Reçue le', fmtD(c.received)], ['Échéance', fmtD(c.deadline) + (['received', 'progress'].includes(c.status) ? ` · <span style="color:${left < 7 ? 'var(--red)' : 'inherit'}">J-${Math.max(0, left)}</span>` : '')], ['Canal', c.channel]])}</div>
        <div class="dr-sec"><span class="eyebrow">Étapes</span><div class="check-list">
          <div><i class="ph-fill ph-${c.status !== 'received' ? 'check-circle' : 'circle'}" style="color:var(--${c.status !== 'received' ? 'green' : 'line'})"></i>Identité vérifiée par OTP sur le numéro du compte</div>
          <div><i class="ph-fill ph-${['done'].includes(c.status) ? 'check-circle' : 'circle'}" style="color:var(--${c.status === 'done' ? 'green' : 'line'})"></i>${{ 'Accès': 'Export chiffré des données généré', 'Rectification': 'Données corrigées', 'Opposition': 'Traitements optionnels désactivés (rappels, statistiques)', 'Effacement': 'Identité anonymisée · ordonnances conservées sous pseudonyme' }[c.type]}</div>
          <div><i class="ph-fill ph-${c.status === 'done' ? 'check-circle' : 'circle'}" style="color:var(--${c.status === 'done' ? 'green' : 'line'})"></i>Réponse envoyée à la personne</div></div></div>
      </div>
      <div class="dr-foot">${c.status === 'received' ? '<button class="btn btn-primary btn-sm" data-da="start"><i class="ph-bold ph-hand-grabbing"></i>Prendre en charge</button>' : ''}${c.status === 'progress' ? '<button class="btn btn-ghost btn-sm" data-da="reject"><i class="ph-bold ph-x"></i>Rejeter</button><button class="btn btn-primary btn-sm" data-da="done"><i class="ph-bold ph-check"></i>Marquer traitée</button>' : ''}</div>`,
    a => {
      if (a === 'start') { c.status = 'progress'; log('CDP EN COURS', c.id); refresh(); return cdpDrawer(c); }
      if (a === 'done') { c.status = 'done'; log('CDP TRAITÉE', c.id); toast('Demande traitée', 'Réponse envoyée par lien sécurisé', 'green', 'check'); refresh(); return cdpDrawer(c); }
      if (a === 'reject') return ask({ title: 'Rejeter la demande ?', text: 'La personne reçoit le motif et les voies de recours auprès de la CDP.', icon: 'x-circle', reasons: ['Identité non vérifiée', 'Demande manifestement abusive', 'Conservation légale obligatoire'], note: true, ok: 'Rejeter' }, () => { c.status = 'rejected'; log('CDP REJETÉE', c.id); refresh(); cdpDrawer(c); });
    });
  }
  P.cdp = () => `<div class="page">${head('Demandes CDP', 'Droits d\'accès, de rectification, d\'opposition et d\'effacement (loi 2008-12)')}
    ${dt('cdp', {
      rows: () => DB.cdp, search: c => c.id + ' ' + c.who + ' ' + c.type,
      tabs: { all: 'Toutes', items: [['open', 'À traiter'], ['done', 'Traitées'], ['rejected', 'Rejetées']], test: (c, k) => k === 'open' ? ['received', 'progress'].includes(c.status) : c.status === k },
      filters: [{ k: 'type', label: 'Droit', options: ['Accès', 'Rectification', 'Opposition', 'Effacement'], test: (c, v) => c.type === v }],
      cols: [
        { k: 'id', label: 'Référence', render: c => `<span class="mono">${c.id}</span>` },
        { k: 'type', label: 'Droit', sort: c => c.type, render: c => `<span class="chip chip-blue">${c.type}</span>` },
        { k: 'who', label: 'Demandeur', render: c => `<span class="t2">${c.who}</span>` },
        { k: 'rec', label: 'Reçue', sort: c => +c.received, render: c => fmtD(c.received) },
        { k: 'dl', label: 'Échéance', sort: c => +c.deadline, render: c => { const d = Math.ceil((c.deadline - TODAY) / 864e5); return ['received', 'progress'].includes(c.status) ? `<span class="chip ${d < 7 ? 'chip-red' : 'chip-grey'}">J-${Math.max(0, d)}</span>` : '<span style="color:var(--muted-2)">—</span>'; } },
        { k: 'status', label: 'État', sort: c => c.status, render: c => chip(S_CDP[c.status]) },
        { k: 'act', label: '', cls: 'act', render: () => rowActs(['view']) },
      ],
      onRow: cdpDrawer, onAct: (a, c) => cdpDrawer(c),
    })}</div>`;

  /* ---------------- Référentiel médicaments ---------------- */
  const drugFields = [{ k: 'dci', label: 'DCI (molécule)', req: true }, { k: 'dose', label: 'Dosage', req: true, half: true }, { k: 'form', label: 'Forme', type: 'select', options: ['Comprimé', 'Gélule', 'Sirop', 'Comprimé effervescent', 'Comprimé dispersible', 'Sachet', 'Inhalateur', 'Stylo injectable', 'Comprimé LP'], half: true }, { k: 'brand', label: 'Spécialité (princeps)', req: true, half: true }, { k: 'box', label: 'Unités par boîte', type: 'number', half: true }, { k: 'gens', label: 'Génériques autorisés', hint: 'Séparés par des virgules' }, { k: 'ctrl', label: 'Substance réglementée (Tableau A)', type: 'toggle', hint: 'Validité 14 jours, non renouvelable, délivrance tracée (RM-04)' }];
  function drugDrawer(d) {
    drawer.open(`
      <div class="dr-head"><div class="who big">${drugIco(d, 52)}<div><span class="eyebrow">Référentiel · ${d.id.toUpperCase()}</span><h2>${d.dci} ${d.dose}</h2><small>${d.brand} · ${d.form}</small></div></div><button class="icon-btn" data-dclose><i class="ph-bold ph-x"></i></button></div>
      <div class="dr-body">
        <div class="dr-sec"><span class="eyebrow">Autorisation de mise sur le marché</span>${flow(['ok'], ['suspended', 'withdrawn'], d.amm, S_AMM)}</div>
        ${d.amm !== 'ok' ? `<div class="alert alert-${d.amm === 'withdrawn' ? 'red' : 'amber'}"><i class="ph-duotone ph-warning"></i><div><b>${S_AMM[d.amm][1]}</b>${d.ammNote || ''}. Invisible dans la saisie des médecins${d.amm === 'withdrawn' ? ' ; alerte affichée en officine au scan' : ''}.</div></div>` : ''}
        <div class="dr-sec">${kv([['Classe', d.ctrl ? 'Tableau A · 14 j' : 'Standard'], ['Unités / boîte', d.box], ['Prescriptions 30 j', nf(d.use30)], ['Mis à jour', fmtD(d.updated)]])}</div>
        <div class="dr-sec"><span class="eyebrow">Génériques (${d.gen.length})</span>${d.gen.length ? d.gen.map(g => `<span class="chip chip-green" style="margin:3px">${g}</span>`).join('') : '<small style="color:var(--muted)">Aucun générique autorisé</small>'}</div>
      </div>
      <div class="dr-foot"><button class="btn btn-ghost btn-sm" data-da="edit"><i class="ph-bold ph-pencil-simple"></i>Modifier</button>${d.amm === 'ok' ? '<button class="btn btn-ghost btn-sm" data-da="suspend"><i class="ph-bold ph-pause-circle"></i>Suspendre</button><button class="btn btn-danger btn-sm" data-da="withdraw"><i class="ph-bold ph-prohibit"></i>Retirer</button>' : '<button class="btn btn-primary btn-sm" data-da="restore"><i class="ph-bold ph-arrow-counter-clockwise"></i>Rétablir</button>'}<button class="btn btn-ghost btn-sm" data-da="del" title="Supprimer"><i class="ph-bold ph-trash"></i></button></div>`,
    a => drugAction(d, a));
  }
  function drugAction(d, a) {
    const set = (s, t) => { d.amm = s; d.updated = new Date(); log('RÉFÉRENTIEL ' + t.toUpperCase(), d.dci); toast(`${d.dci} : ${t}`, s === 'ok' ? 'De nouveau prescriptible' : 'Retiré de la saisie médecin', s === 'ok' ? 'green' : 'amber', 'pill'); refresh(); drugDrawer(d); };
    if (a === 'view') return drugDrawer(d);
    if (a === 'edit') return formDrawer({ eyebrow: 'Référentiel', title: `Modifier ${d.dci}`, note: 'Les ordonnances déjà signées conservent la version d\'origine (immutabilité).', fields: drugFields, values: { ...d, gens: d.gen.join(', ') },
      onSave: v => { Object.assign(d, v, { box: +v.box || d.box, gen: v.gens ? v.gens.split(',').map(s => s.trim()).filter(Boolean) : [], ctrl: v.ctrl, updated: new Date() }); log('RÉFÉRENTIEL MODIFIÉ', d.dci); toast('Médicament mis à jour', d.dci, 'green', 'check'); refresh(); drugDrawer(d); } });
    if (a === 'suspend') return ask({ title: `Suspendre ${d.dci} ?`, text: 'Il disparaît de la saisie médecin. Les ordonnances existantes restent délivrables.', icon: 'pause-circle', kind: 'amber', reasons: ['Décision DPM', 'Rupture nationale prolongée', 'Alerte de pharmacovigilance'], note: true, ok: 'Suspendre', okKind: 'btn-dark' }, ({ reason }) => { d.ammNote = reason; set('suspended', 'suspendu'); });
    if (a === 'withdraw') return ask({ title: `Retirer ${d.dci} ?`, text: 'Retrait du marché : plus aucune prescription possible et alerte rouge au scan des ordonnances qui le contiennent.', icon: 'prohibit', reasons: ['Retrait d\'AMM', 'Lot défectueux', 'Décision ministérielle'], note: true, ok: 'Retirer' }, ({ reason }) => { d.ammNote = reason; set('withdrawn', 'retiré'); });
    if (a === 'restore') return set('ok', 'rétabli');
    if (a === 'del') {
      if (d.use30 > 0) return ask({ title: 'Suppression impossible', text: `${d.dci} figure dans des ordonnances (${nf(d.use30)} sur 30 jours). Pour l'enlever de la saisie, utilisez « Suspendre » ou « Retirer » : l'historique reste lisible.`, icon: 'lock-simple', kind: 'amber', ok: 'Retirer à la place', okKind: 'btn-dark' }, () => drugAction(d, 'withdraw'));
    }
  }
  P.drugs = () => `<div class="page">${head('Référentiel médicaments', `${DRUGS.length} spécialités · base des médicaments autorisés au Sénégal (extrait)`, `<button class="btn btn-ghost btn-sm" data-import><i class="ph-bold ph-upload-simple"></i>Importer (DPM)</button><button class="btn btn-primary btn-sm" data-new-drug><i class="ph-bold ph-plus"></i>Ajouter</button>`)}
    ${dt('drugs', {
      rows: () => DRUGS, placeholder: 'DCI ou marque…', search: d => d.dci + ' ' + d.brand,
      tabs: { items: [['gen', 'Avec générique'], ['ctrl', 'Réglementés'], ['off', 'Suspendus / retirés']], test: (d, k) => k === 'gen' ? d.gen.length : k === 'ctrl' ? d.ctrl : d.amm !== 'ok' },
      filters: [{ k: 'form', label: 'Forme', options: [...new Set(DRUGS.map(d => d.form))].sort(), test: (d, v) => d.form === v }, { k: 'amm', label: 'AMM', options: labels(S_AMM), test: (d, v) => d.amm === v }],
      cols: [
        { k: 'dci', label: 'DCI', sort: d => d.dci, render: d => `<div class="who">${drugIco(d, 36)}<div><b>${d.dci}</b><small>${d.dose}</small></div></div>` },
        { k: 'brand', label: 'Spécialité', sort: d => d.brand, render: d => d.brand },
        { k: 'form', label: 'Forme', render: d => d.form },
        { k: 'gen', label: 'Génériques', sort: d => d.gen.length, render: d => d.gen.length ? `<span class="chip chip-green">${d.gen.length} générique${d.gen.length > 1 ? 's' : ''}</span>` : '<span style="color:var(--muted-2)">—</span>' },
        { k: 'ctrl', label: 'Classe', render: d => d.ctrl ? '<span class="chip chip-dark"><i class="ph-bold ph-lock-simple"></i>Tableau A · 14 j</span>' : '<span class="chip chip-grey">Standard</span>' },
        { k: 'amm', label: 'AMM', sort: d => d.amm, render: d => chip(S_AMM[d.amm]) },
        { k: 'upd', label: 'Mis à jour', sort: d => +d.updated, render: d => `<small class="sub" style="margin:0">${fmtD(d.updated)}</small>` },
        { k: 'act', label: '', cls: 'act', render: () => rowActs(['view', 'edit', 'del']) },
      ],
      onRow: drugDrawer, onAct: (a, d) => drugAction(d, a),
    })}</div>`;

  /* ---------------- Règles & cycles de vie ---------------- */
  const SM = [
    ['Compte professionnel', 'identification-badge', 'users.status', [['PENDING_VERIFICATION', 'En attente', 'chip-amber'], ['ACTIVE', 'Actif', 'chip-green'], ['SUSPENDED', 'Suspendu', 'chip-red'], ['REVOKED', 'Révoqué', 'chip-dark']],
      [['En attente', 'Actif', 'Dossier KYC validé', 'Agent KYC'], ['Actif', 'Suspendu', 'Sanction ordinale, suspicion de fraude', 'Admin · motif obligatoire'], ['Suspendu', 'Actif', 'Levée de la suspension', 'Admin'], ['Suspendu', 'Révoqué', 'Radiation, fraude avérée (irréversible)', 'Super-admin'], ['Actif', 'Révoqué', 'Cessation, décision de justice', 'Super-admin']]],
    ['Dossier KYC', 'identification-card', 'kyc_requests.status', [['SUBMITTED', 'À vérifier', 'chip-amber'], ['INFO_REQUESTED', 'Complément demandé', 'chip-blue'], ['APPROVED', 'Validé', 'chip-green'], ['REJECTED', 'Refusé', 'chip-red']],
      [['À vérifier', 'Complément demandé', 'Pièce manquante ou illisible', 'Agent KYC'], ['Complément demandé', 'À vérifier', 'Le professionnel dépose la pièce', 'Professionnel'], ['À vérifier', 'Validé', 'Numéro trouvé à l\'Ordre + identité concordante', 'Agent KYC'], ['À vérifier', 'Refusé', 'Numéro absent, document falsifié', 'Agent KYC'], ['Refusé', 'À vérifier', 'Nouvelle demande', 'Professionnel']]],
    ['Ordonnance', 'file-text', 'prescriptions.status', [['ACTIVE', 'Active', 'chip-blue'], ['PARTIALLY_DISPENSED', 'Partielle', 'chip-amber'], ['COMPLETED', 'Clôturée', 'chip-green'], ['REVOKED', 'Révoquée', 'chip-red'], ['EXPIRED', 'Expirée', 'chip-grey']],
      [['Active', 'Partielle', 'Première délivrance incomplète', 'Pharmacien'], ['Active / Partielle', 'Clôturée', 'Solde de toutes les lignes = 0 (RM-06)', 'Système'], ['Active / Partielle', 'Révoquée', 'Erreur, changement de traitement, fraude', 'Médecin · ou Admin en urgence'], ['Active / Partielle', 'Expirée', '3 mois (RM-03) ou 14 jours si réglementée (RM-04)', 'Système · tâche quotidienne']]],
    ['Délivrance hors-ligne', 'wifi-slash', 'dispensation_events.is_offline_sync', [['QUEUED', 'En file (chiffrée)', 'chip-amber'], ['SYNCED', 'Synchronisée', 'chip-green'], ['CONFLICT', 'Conflit', 'chip-red'], ['REGULARIZED', 'Régularisée', 'chip-grey']],
      [['En file', 'Synchronisée', 'Retour du réseau, solde cohérent', 'Système'], ['En file', 'Conflit', 'Une autre officine a délivré entre-temps', 'Système'], ['Conflit', 'Régularisée', 'Écart validé, officine informée', 'Admin']]],
    ['Incident', 'siren', 'incidents.status', [['OPEN', 'Ouvert', 'chip-red'], ['IN_PROGRESS', 'En cours', 'chip-amber'], ['RESOLVED', 'Résolu', 'chip-green'], ['CLOSED', 'Clos', 'chip-grey']],
      [['Ouvert', 'En cours', 'Prise en charge (SLA démarre à l\'ouverture)', 'Admin'], ['En cours', 'Résolu', 'Résolution documentée', 'Admin'], ['Résolu', 'Clos', '72 h sans réouverture', 'Système'], ['Résolu / Clos', 'Ouvert', 'Réouverture', 'Admin']]],
    ['Compte patient', 'user', 'users.status (PATIENT)', [['PENDING', 'Non confirmé', 'chip-amber'], ['ACTIVE', 'Actif', 'chip-green'], ['SUSPENDED', 'Suspendu', 'chip-red'], ['DELETED', 'Supprimé', 'chip-dark']],
      [['Non confirmé', 'Actif', 'Code OTP saisi', 'Patient'], ['Actif', 'Suspendu', 'Usage frauduleux suspecté', 'Admin'], ['Suspendu', 'Actif', 'Levée', 'Admin'], ['Actif', 'Supprimé', 'Droit à l\'effacement : identité anonymisée', 'Patient · Admin (CDP)']]],
  ];
  const RULES = [['RM-01', 'Vérification ordinale obligatoire', 'Signature impossible sans compte médecin actif', 'Serveur · bloquant'], ['RM-02', 'Étanchéité du QR', 'Jeton opaque + signature, aucune donnée en clair', 'Génération du QR'], ['RM-03', 'Validité 3 mois', 'Passage automatique à « Expirée »', 'Tâche quotidienne'], ['RM-04', 'Substances réglementées', '14 jours, non renouvelable, délivrance tracée', 'Saisie médecin + officine'], ['RM-05', 'Immutabilité', 'Pas de modification : révocation + nouvelle version', 'Serveur · bloquant'], ['RM-06', 'Plafond de délivrance', 'Total délivré ≤ total prescrit', 'Officine + serveur'], ['RM-07', 'Substitution encadrée', 'Générique sauf mention NS justifiée', 'Comptoir officine'], ['RM-08', 'Secret cloisonné', 'Pharmacien : lignes prescrites seulement ; admin : aucune donnée de santé', 'Contrôle d\'accès'], ['RM-09', 'Tutelle des ayants droit', 'Mineur rattaché au tuteur, détachable à 18 ans', 'Compte famille'], ['RM-10', 'Journalisation opposable', 'Chaque scan, consultation, délivrance est tracé', 'Journal d\'audit WORM']];
  const LANES = ['Patient', 'Médecin', 'Système', 'Pharmacien', 'Admin'];
  const PROCS = [
    ['Prescription → délivrance', [[1, 'Identifie le patient', 'Téléphone ou QR'], [1, 'Saisit en DCI', 'Contrôle allergie + réglementé'], [1, 'Signe (PIN)', 'Ordonnance « Active »'], [2, 'Scelle et notifie', 'QR + SMS / WhatsApp'], [0, 'Reçoit le pass', 'App, WhatsApp ou SMS'], [3, 'Scanne et vérifie', 'Signature + état'], [3, 'Délivre', 'Partiel, générique'], [2, 'Met à jour le solde', 'Partielle → Clôturée']]],
    ['Enrôlement d\'un professionnel', [[1, 'S\'inscrit par OTP', 'Compte « En attente »'], [1, 'Dépose ses pièces', 'Carte ordinale, identité'], [2, 'Contrôle le n° à l\'Ordre', 'Automatique'], [4, 'Vérifie le dossier', 'Valider, compléter, refuser'], [2, 'Active et génère la clé', 'Compte « Actif »'], [1, 'Prescrit', 'RM-01 levée']]],
    ['Délivrance sans réseau', [[0, 'Présente le QR', 'Hors connexion'], [3, 'Vérifie localement', 'Clé publique en cache'], [3, 'Délivre', 'Stocké chiffré, « En file »'], [2, 'Synchronise', 'Au retour du réseau'], [4, 'Arbitre les conflits', 'Régularise ou ouvre un incident']]],
  ];
  P.rules = () => `<div class="page">${head('Règles & cycles de vie', 'Le référentiel commun à valider avant le développement', `<div class="filter-tabs">${[['states', 'Cycles d\'états'], ['procs', 'Processus'], ['rules', 'Règles métier']].map(([k, l]) => `<button class="${st.lcTab === k ? 'on' : ''}" data-lctab="${k}">${l}</button>`).join('')}</div>`)}
    ${st.lcTab === 'states' ? `<div class="sm-grid">${SM.map(([t, ic, tbl, nodes, tr]) => `<div class="card card-pad sm-card"><div class="card-head"><span class="card-title"><i class="ph-duotone ph-${ic}" style="color:var(--green)"></i> ${t}</span><span class="mono" style="font-size:11.5px;color:var(--muted-2)">${tbl}</span></div>
      <div class="sm-nodes">${nodes.map(([code, l, c], i) => `<div class="sm-node"><span class="chip ${c}"><span class="pip"></span>${l}</span><code>${code}</code></div>${i < nodes.length - 1 ? '<i class="ph-bold ph-arrow-right sm-arr"></i>' : ''}`).join('')}</div>
      <div class="sm-tr">${tr.map(([a, b, l, by]) => `<div class="sm-t"><span class="from">${a}</span><i class="ph-bold ph-arrow-right"></i><span class="to">${b}</span><span class="lbl">${l}</span><span class="by">${by}</span></div>`).join('')}</div></div>`).join('')}</div>`
    : st.lcTab === 'procs' ? PROCS.map(([t, steps]) => `<div class="card card-pad" style="margin-bottom:20px"><div class="card-head"><span class="card-title">${t}</span><span class="eyebrow">${steps.length} étapes</span></div>
      <div class="lanes-wrap"><div class="lanes" style="grid-template-columns:120px repeat(${steps.length}, minmax(140px, 1fr));grid-template-rows:repeat(${LANES.length}, auto)">
        ${LANES.map((l, i) => `<div class="lane-lbl" style="grid-row:${i + 1}">${l}</div><div class="lane-bg" style="grid-row:${i + 1};grid-column:2 / -1"></div>`).join('')}
        ${steps.map(([lane, ti, sub], i) => `<div class="lane-step" style="grid-row:${lane + 1};grid-column:${i + 2}"><span class="n">${i + 1}</span><b>${ti}</b><small>${sub}</small></div>`).join('')}
      </div></div></div>`).join('')
    : `<div class="card card-pad tbl-wrap"><table class="tbl"><thead><tr><th>Réf.</th><th>Règle</th><th>Effet</th><th>Où elle s'applique</th></tr></thead><tbody>${RULES.map(r => `<tr><td class="mono" style="font-weight:700">${r[0]}</td><td><b>${r[1]}</b></td><td style="color:var(--muted)">${r[2]}</td><td><span class="chip chip-grey">${r[3]}</span></td></tr>`).join('')}</tbody></table></div>`}
  </div>`;

  /* ---------------- Administrateurs & rôles ---------------- */
  const ROLES = ['Super-admin', 'Agent KYC', 'Support', 'Pharmacien référent', 'Auditeur'];
  const PERMS = [['Valider / refuser un dossier KYC', [1, 1, 0, 0, 0]], ['Suspendre ou réactiver un compte', [1, 1, 1, 0, 0]], ['Révoquer définitivement un compte', [1, 0, 0, 0, 0]], ['Révocation d\'urgence d\'une ordonnance', [1, 0, 0, 1, 0]], ['Accès d\'urgence au contenu (bris de glace)', [1, 0, 0, 1, 0]], ['Modifier le référentiel médicaments', [1, 0, 0, 1, 0]], ['Gérer incidents et demandes CDP', [1, 0, 1, 0, 0]], ['Modifier les paramètres', [1, 0, 0, 0, 0]], ['Lire le journal d\'audit', [1, 1, 1, 1, 1]], ['Exporter des données', [1, 0, 0, 0, 1]]];
  const S_ADM = { active: ['chip-green', 'Actif'], invited: ['chip-blue', 'Invité'], disabled: ['chip-grey', 'Désactivé'] };
  function adminForm(x) {
    formDrawer({ eyebrow: 'Équipe', title: x ? 'Modifier ' + x.name : 'Inviter un administrateur', ok: x ? 'Enregistrer' : 'Envoyer l\'invitation', values: x || { role: 'Support' }, note: x ? null : 'L\'invité devra activer la double authentification à sa première connexion.',
      fields: [{ k: 'name', label: 'Nom complet', req: true }, { k: 'email', label: 'E-mail professionnel', type: 'email', req: true }, { k: 'role', label: 'Rôle', type: 'select', options: ROLES }],
      onSave: v => { if (x) { Object.assign(x, v); log('RÔLE MODIFIÉ', x.id); toast('Administrateur mis à jour', x.name + ' · ' + x.role, 'green', 'check'); } else { DB.admins.push(Object.assign({ id: 'ADM-' + (10 + DB.seq++), mfa: false, last: null, status: 'invited' }, v)); log('ADMIN INVITÉ', v.email); toast('Invitation envoyée', v.email, 'green', 'envelope-simple'); } drawer.close(); refresh(); } });
  }
  P.team = () => `<div class="page">${head('Administrateurs & rôles', 'Qui peut faire quoi dans le back-office', `<button class="btn btn-primary btn-sm" data-new-admin><i class="ph-bold ph-user-plus"></i>Inviter</button>`)}
    ${dt('admins', {
      rows: () => DB.admins, search: a => a.name + ' ' + a.email, noExport: true,
      tabs: { items: labels(S_ADM), test: (a, k) => a.status === k },
      filters: [{ k: 'role', label: 'Rôle', options: ROLES, test: (a, v) => a.role === v }],
      cols: [
        { k: 'name', label: 'Administrateur', sort: a => a.name, render: a => who(a.name, a.email) },
        { k: 'role', label: 'Rôle', sort: a => a.role, render: a => `<span class="chip ${a.role === 'Super-admin' ? 'chip-dark' : 'chip-grey'}">${a.role}</span>` },
        { k: 'mfa', label: 'Double authentification', render: a => a.mfa ? '<span class="t2" style="color:var(--green)"><i class="ph-fill ph-shield-check"></i> Activée</span>' : '<span class="t2" style="color:var(--amber)"><i class="ph-fill ph-warning"></i> À activer</span>' },
        { k: 'last', label: 'Dernière connexion', render: a => a.last ? `<small class="sub" style="margin:0">${rel(a.last)}</small>` : '—' },
        { k: 'status', label: 'Statut', render: a => chip(S_ADM[a.status]) },
        { k: 'act', label: '', cls: 'act', render: a => a.name === ME ? '<small style="color:var(--muted-2)">Vous</small>' : rowActs(['edit', 'toggle', 'del']) },
      ],
      onRow: a => a.name !== ME && adminForm(a),
      onAct: (act, a) => {
        if (act === 'edit') return adminForm(a);
        if (act === 'toggle') { a.status = a.status === 'disabled' ? 'active' : 'disabled'; log(a.status === 'disabled' ? 'ADMIN DÉSACTIVÉ' : 'ADMIN RÉACTIVÉ', a.id); toast(a.status === 'disabled' ? 'Accès désactivé' : 'Accès réactivé', a.name, a.status === 'disabled' ? 'amber' : 'green', 'power'); return refresh(); }
        if (act === 'del') return ask({ title: `Retirer l'accès de ${a.name} ?`, text: 'Le compte administrateur est supprimé. Ses actions passées restent signées à son nom dans le journal d\'audit.', icon: 'trash', note: 'Motif', ok: 'Supprimer l\'accès' }, () => { DB.admins.splice(DB.admins.indexOf(a), 1); log('ADMIN SUPPRIMÉ', a.id); toast('Accès supprimé', a.name, 'red', 'trash'); refresh(); });
      },
    })}
    <div class="card card-pad tbl-wrap" style="margin-top:20px"><div class="card-head"><span class="card-title">Matrice des permissions</span><span class="eyebrow">Principe du moindre privilège</span></div>
      <table class="tbl perm"><thead><tr><th>Permission</th>${ROLES.map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${PERMS.map(([p, v]) => `<tr><td><b style="font-weight:600">${p}</b></td>${v.map(x => `<td>${x ? '<i class="ph-fill ph-check-circle" style="color:var(--green);font-size:20px"></i>' : '<i class="ph-bold ph-minus" style="color:var(--line)"></i>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  </div>`;

  /* ---------------- Paramètres ---------------- */
  const SET = { valid: 90, ctrl: 14, qr: 60, otpTtl: 5, otpMax: 5, offline: 72, kycSla: 48, retention: 10, wa: true, smsFallback: true, signups: true, maint: false };
  P.settings = () => {
    const num = (k, l, unit, hint, crit) => `<div class="set-item"><div><b>${l}${crit ? ' <span class="chip chip-red" style="height:20px;font-size:10.5px">Double validation</span>' : ''}</b><small>${hint}</small></div><div class="unit-in"><input class="input" type="number" data-set="${k}" value="${SET[k]}"><span>${unit}</span></div></div>`;
    const tog = (k, l, hint) => `<div class="set-item"><div><b>${l}</b><small>${hint}</small></div><label class="switch ${k === 'maint' ? 'red' : ''}"><input type="checkbox" data-set="${k}" ${SET[k] ? 'checked' : ''}><span></span></label></div>`;
    return `<div class="page">${head('Paramètres', 'Valeurs appliquées par toute la plateforme · chaque changement est tracé', `<button class="btn btn-primary btn-sm" data-save-set><i class="ph-bold ph-floppy-disk"></i>Enregistrer</button>`)}
      <div class="grid-2b">
        <div class="card card-pad"><div class="card-head"><span class="card-title">Ordonnances</span></div>${num('valid', 'Validité standard', 'jours', 'RM-03 · délai légal par défaut', true)}${num('ctrl', 'Validité substances réglementées', 'jours', 'RM-04 · Tableau A', true)}${num('qr', 'Rotation du code anti-capture', 'secondes', 'Code dynamique affiché sous le QR')}</div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Authentification</span></div>${num('otpTtl', 'Durée de vie du code OTP', 'minutes', 'SMS ou WhatsApp')}${num('otpMax', 'Tentatives avant blocage', 'essais', 'Blocage de 15 minutes ensuite')}${tog('signups', 'Inscriptions professionnelles ouvertes', 'Désactiver pour geler les nouveaux dossiers')}</div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Officines & hors-ligne</span></div>${num('offline', 'Durée maximale hors-ligne', 'heures', 'Au-delà, incident automatique')}${num('kycSla', 'SLA de vérification KYC', 'heures', 'Alerte si dépassé')}</div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">Notifications & plateforme</span></div>${tog('wa', 'WhatsApp en canal principal', 'Moins cher et plus lu que le SMS')}${tog('smsFallback', 'Bascule SMS automatique', 'Si le message WhatsApp n\'est pas délivré en 2 min')}${num('retention', 'Conservation du journal d\'audit', 'ans', 'Traçabilité médico-légale', true)}${tog('maint', 'Mode maintenance', 'Lecture seule pour tous ; le scan hors-ligne reste possible')}</div>
      </div></div>`;
  };

  /* ---------------- Navigation & évènements ---------------- */
  const BADGES = () => ({ kyc: DB.pros().filter(x => x.status === 'pending' && x.kyc === 'submitted').length, incidents: DB.incidents.filter(i => i.status === 'open').length, cdp: DB.cdp.filter(c => ['received', 'progress'].includes(c.status)).length });
  function show(page) {
    if (!P[page]) page = 'overview';
    st.page = page; clearInterval(st.timer);
    $$('#adNav button').forEach(b => b.classList.toggle('on', b.dataset.page === page));
    html($('#adPage'), P[page]());
    const b = BADGES(); Object.entries(b).forEach(([k, n]) => { const el = $(`#adNav [data-badge="${k}"]`); if (el) { el.textContent = n; el.style.display = n ? '' : 'none'; } });
    if (page === 'audit' && st.auditMode === 'live') st.timer = setInterval(() => {
      if (!$('#view-admin').classList.contains('is-active')) return;
      const box = $('#auditBox'); if (!box) return clearInterval(st.timer);
      const pool = LIVE.filter(e => st.auditFilter === 'Tout' || e[0] === st.auditFilter);
      box.insertAdjacentHTML('afterbegin', line(pool[Math.floor(Math.random() * pool.length)]));
      if (box.children.length > 22) box.lastElementChild.remove();
    }, 1700);
  }
  $('#view-admin').addEventListener('click', e => {
    const t = e.target; let a;
    if ((a = t.closest('#adNav button'))) return show(a.dataset.page);
    if ((a = t.closest('[data-ad]'))) return show(a.dataset.ad);
    if ((a = t.closest('[data-todo]'))) { const td = TODO()[+a.dataset.todo]; if (td[4]) dtPreset(td[4][0], td[4][1]); if (td[3] === 'kyc') st.kycTab = 'submitted'; return show(td[3]); }
    if ((a = t.closest('[data-kyctab]'))) { st.kycTab = a.dataset.kyctab; st.kycSel = null; st.kycPage = 1; return show('kyc'); }
    if ((a = t.closest('[data-kycpage]'))) { st.kycPage = +a.dataset.kycpage; st.kycSel = null; return show('kyc'); }
    if ((a = t.closest('[data-kyc]'))) { st.kycSel = a.dataset.kyc; return show('kyc'); }
    if ((a = t.closest('[data-kyc-act]'))) return kycAct(a.dataset.kycAct);
    if ((a = t.closest('[data-invite]'))) return proInvite(a.dataset.invite);
    if (t.closest('[data-new-inc]')) return newIncident();
    if (t.closest('[data-new-admin]')) return adminForm(null);
    if (t.closest('[data-new-estab]')) return formDrawer({ eyebrow: 'Établissements', title: 'Nouvel établissement', ok: 'Créer', values: { type: 'Clinique', plan: 'Établissement', region: 'Dakar' }, fields: [{ k: 'name', label: 'Nom', req: true }, { k: 'type', label: 'Type', type: 'select', options: ['Hôpital', 'Clinique', 'Centre de santé', 'Cabinet'], half: true }, { k: 'region', label: 'Région', type: 'select', options: REGIONS, half: true }, { k: 'plan', label: 'Formule', type: 'select', options: ['Praticien', 'Établissement'] }, { k: 'contact', label: 'Contact administratif', req: true }], onSave: v => { DB.estabs.unshift(Object.assign({ id: 'ETB-' + (400 + DB.seq++), contract: 'trial', since: new Date(), renew: new Date(TODAY.getTime() + 30 * 864e5), doctors: 0, rx30: 0, events: [[new Date(), 'Période d\'essai démarrée', ME]] }, v)); toast('Établissement créé', v.name + ' · essai 30 jours', 'green', 'buildings'); drawer.close(); refresh(); } });
    if (t.closest('[data-new-drug]')) return formDrawer({ eyebrow: 'Référentiel', title: 'Ajouter un médicament', ok: 'Ajouter au référentiel', values: { form: 'Comprimé', box: 10 }, fields: drugFields, onSave: v => { const d = { id: 'x' + DB.seq++, dci: v.dci, dose: v.dose, form: v.form, brand: v.brand, box: +v.box || 10, gen: v.gens ? v.gens.split(',').map(s => s.trim()).filter(Boolean) : [], ctrl: v.ctrl, ic: 'pill', col: v.ctrl ? 'red' : 'green', amm: 'ok', updated: new Date(), use30: 0 }; DRUGS.unshift(d); log('RÉFÉRENTIEL AJOUT', d.dci); toast('Médicament ajouté', `${d.dci} ${d.dose} · prescriptible immédiatement`, 'green', 'pill'); drawer.close(); refresh(); } });
    if (t.closest('[data-import]')) return toast('Import DPM', 'Fichier CSV analysé : 12 ajouts, 3 mises à jour, 1 retrait à valider', 'green', 'upload-simple');
    if (t.closest('[data-templates]')) return modal.open(`<div style="padding:26px"><span class="eyebrow">Notifications</span><h2 style="font-size:24px;font-weight:800;margin:4px 0 14px">Modèles de messages</h2>${TEMPLATES.map(([n, fr, wo]) => `<div class="tpl"><b>${n}</b><div class="wa-msg">${fr}</div><div class="wa-msg wo"><span class="chip chip-grey" style="height:20px;font-size:10.5px">Wolof</span> ${wo}</div></div>`).join('')}<button class="btn btn-ghost btn-block" data-close style="margin-top:10px">Fermer</button></div>`, { wide: true });
    if ((a = t.closest('[data-amode]'))) { st.auditMode = a.dataset.amode; return show('audit'); }
    if ((a = t.closest('[data-afilter]'))) { st.auditFilter = a.dataset.afilter; return show('audit'); }
    if ((a = t.closest('[data-lctab]'))) { st.lcTab = a.dataset.lctab; return show('rules'); }
    if (t.closest('[data-save-set]')) {
      $$('[data-set]').forEach(i => { SET[i.dataset.set] = i.type === 'checkbox' ? i.checked : +i.value; });
      log('PARAMÈTRES', 'Configuration plateforme');
      return toast('Paramètres enregistrés', 'Les valeurs marquées « Double validation » attendent un 2ᵉ super-admin', 'green', 'floppy-disk');
    }
  });

  /* Recherche globale (barre du haut) */
  const gs = $('#adSearch'), gsBox = $('#adSearchRes');
  gs.addEventListener('input', () => {
    const q = norm(gs.value.trim());
    if (q.length < 2) return gsBox.classList.remove('open');
    const res = [
      ...DB.doctors.filter(d => norm(d.name + d.num).includes(q)).slice(0, 4).map(d => ['stethoscope', d.name, `Médecin · ${d.num}`, () => proDrawer(d), S_ACC[d.status]]),
      ...DB.pharmacies.filter(p => norm(p.name + p.num).includes(q)).slice(0, 3).map(p => ['storefront', p.name, `Officine · ${p.region}`, () => proDrawer(p), S_ACC[p.status]]),
      ...DB.rx.filter(x => norm(x.code).includes(q)).slice(0, 3).map(x => ['file-text', x.code, `Ordonnance · ${x.doc}`, () => rxDrawer(x), S_RX[x.status]]),
      ...DB.patients.filter(p => norm(p.id + p.name).includes(q)).slice(0, 3).map(p => ['user', p.name, `Patient · ${p.id}`, () => patDrawer(p), S_PAT[p.status]]),
      ...DB.incidents.filter(i => norm(i.id + i.title).includes(q)).slice(0, 2).map(i => ['siren', i.id, i.title, () => incDrawer(i), S_INC[i.status]]),
    ];
    gsBox._res = res;
    gsBox.innerHTML = res.length ? res.map((r, i) => `<button data-gs="${i}"><i class="ph-duotone ph-${r[0]}"></i><span><b>${r[1]}</b><small>${r[2]}</small></span>${chip(r[4])}</button>`).join('') : '<div class="empty" style="padding:18px">Aucun résultat</div>';
    gsBox.classList.add('open');
  });
  gsBox.addEventListener('click', e => { const b = e.target.closest('[data-gs]'); if (!b) return; gsBox._res[+b.dataset.gs][3](); gsBox.classList.remove('open'); gs.value = ''; });
  document.addEventListener('click', e => { if (!e.target.closest('.gs')) gsBox.classList.remove('open'); });

  return { show, st };
})();
INIT.admin = o => ad.show(o.page || 'overview');
document.addEventListener('click', e => { const k = e.target.closest('[data-admin-page]'); if (k) setTimeout(() => ad.show(k.dataset.adminPage), 0); }, true);

/* ---------------------------------------------------------------------
   Démarrage : ouvre la vue indiquée dans l'URL (#doctor, #pharmacy…)
   --------------------------------------------------------------------- */
const start = location.hash.slice(1);
if (VIEWS.includes(start) && start !== 'landing') { if (start === 'auth') auth.reset(); go(start); }
})();
