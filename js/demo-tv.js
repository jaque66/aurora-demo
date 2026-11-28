/* Aurora – demo: zmyślony „Program TV” (kanały, programy i prosty element <tv-guide>). Nic tu nie pochodzi z prawdziwej telewizji. */
(function () {
  'use strict';
  const MIN = 60000, HOUR = 3600000;
  const CH = [
    ['Ogólne', [['Aurora 1', 'info'], ['Aurora 2', 'rodzina'], ['TV Zefir', 'rozrywka'], ['Wizja 7', 'rodzina'], ['Kanał Domowy', 'rozrywka']]],
    ['Filmy i seriale', [['Kino Gwiazda', 'film'], ['Seriale Max', 'serial'], ['Film Klub', 'film'], ['Thriller TV', 'film']]],
    ['Dla dzieci', [['Bajkoland', 'bajki'], ['Mała Planeta', 'bajki'], ['Junior TV', 'bajki']]],
    ['Wiedza i sport', [['Świat Natury', 'natura'], ['Podróże HD', 'natura'], ['Sport Arena 1', 'sport'], ['Sport Arena 2', 'sport'], ['Info 24', 'info']]]];
  const TT = {
    info: [['Wiadomości', 'Najważniejsze wydarzenia dnia'], ['Raport dnia', 'Rozmowy i komentarze'], ['Pogoda na jutro', 'Prognoza na najbliższe dni'], ['Magazyn reporterów', 'Historie z całego kraju']],
    rodzina: [['Quiz Rodzinny', 'Pytania dla całej rodziny'], ['Kuchnia Babci Hani', 'Tradycyjne przepisy krok po kroku'], ['Dom pod lipą', 'Serial obyczajowy, odc. {n}'], ['Ogród na balkonie', 'Porady dla początkujących']],
    rozrywka: [['Talent Show', 'Finałowy odcinek programu'], ['Kabaret Wieczorny', 'Najlepsze skecze sezonu'], ['Taniec z Gwiazdami Prowincji', 'Odcinek {n}'], ['Muzyczny Wieczór', 'Koncert życzeń']],
    film: [['Latarnia', 'Dramat, 2019. Opiekun latarni odkrywa tajemnicę wyspy.'], ['Ostatni pociąg do Mgły', 'Kryminał, 2021.'], ['Zimowa opowieść', 'Familijny, 2018.'], ['Mapa skarbów', 'Przygodowy, 2020.'], ['Cień nad portem', 'Thriller, 2017.']],
    serial: [['Miasteczko Zero', 'Serial, sezon 2, odc. {n}'], ['Szpital Pod Wierzbą', 'Serial, odc. {n}'], ['Detektyw Kot', 'Serial komediowy, odc. {n}']],
    bajki: [['Przygody Misia Tymka', 'Bajka, odc. {n}'], ['Kosmiczna Klasa', 'Serial animowany, odc. {n}'], ['Smok Zielonek', 'Bajka, odc. {n}'], ['Detektywi z Podwórka', 'Serial dla dzieci, odc. {n}']],
    natura: [['Głębiny oceanu', 'Film dokumentalny'], ['Dzikie Mazury', 'Przyroda'], ['Podróże z plecakiem: Islandia', 'Magazyn podróżniczy'], ['Planeta Lasów', 'Dokument, odc. {n}']],
    sport: [['Mecz: Orły – Sokoły', 'Liga krajowa, transmisja na żywo'], ['Siatkówka: Polska – Brazylia', 'Mecz towarzyski'], ['Magazyn sportowy', 'Wyniki i skróty'], ['Skoki narciarskie', 'Puchar Świata']]
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const channels = []; let num = 1;
  const sections = CH.map((sec) => ({title: sec[0], channels: sec[1].map((c) => { const o = {number: num++, name: c[0], epg_id: c[0], genre: c[1]}; channels.push(o); return o; })}));
  window.DEMO_TV_CHANNELS = channels;
  window.DEMO_TV = {type: 'custom:tv-guide', switch_action: {perform_action: 'script.demo_przelacz_kanal', data: {channel: '{number}'}}, sections};

  /* program kanału: ciągła lista audycji od północy wczoraj; deterministyczna */
  const cache = {};
  function schedule(ch) {
    if (cache[ch.name]) return cache[ch.name];
    const L = TT[ch.genre], out = []; let t = new Date(); t.setHours(0, 0, 0, 0); t = t.getTime() - 24 * HOUR; const end = t + 4 * 24 * HOUR; let i = 0;
    while (t < end) {
      const h = hash(ch.name + ':' + i), p = L[h % L.length], dur = (ch.genre === 'film' ? 100 + (h >>> 3) % 50 : ch.genre === 'sport' ? 90 + (h >>> 3) % 40 : [25, 30, 45, 60][(h >>> 3) % 4]) * MIN;
      out.push({title: p[0], desc: p[1].replace('{n}', String(1 + (h >>> 7) % 120)), start: t, stop: t + dur}); t += dur; i++;
    }
    return (cache[ch.name] = out);
  }
  const hm = (ms) => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const COL = ['#7aa2ff', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#38bdf8'];

  class TvGuide extends HTMLElement {
    constructor() { super(); this.attachShadow({mode: 'open'}); this._open = null; this._q = ''; this._t = null; }
    setConfig(c) { this._cfg = c; this._render(); }
    set hass(h) { this._hass = h; if (!this._t) this._t = setInterval(() => { if (this.isConnected) this._render(true); else { clearInterval(this._t); this._t = null; } }, 30000); }
    connectedCallback() { this._render(); }
    _chs() { return ((this._cfg && this._cfg.sections) || []).reduce((a, s) => a.concat(s.channels.map((c) => Object.assign({}, c, {sec: s.title}))), []); }
    _render(keep) {
      const R = this.shadowRoot, cfg = this._cfg; if (!cfg) return; const now = Date.now(), q = this._q.toLowerCase();
      const rows = this._chs().map((c, i) => {
        const S = schedule(c), idx = S.findIndex((p) => p.start <= now && p.stop > now), cur = S[idx], nx = S[idx + 1];
        if (q && !c.name.toLowerCase().includes(q) && !(cur && cur.title.toLowerCase().includes(q)) && !(nx && nx.title.toLowerCase().includes(q))) return '';
        const pr = cur ? Math.round((now - cur.start) / (cur.stop - cur.start) * 100) : 0, open = this._open === c.name;
        let det = '';
        if (open) det = '<div class="det">' + S.slice(Math.max(0, idx - 1), idx + 9).map((p) => `<div class="pg${p === cur ? ' now' : ''}"><b>${hm(p.start)}</b><span><i>${esc(p.title)}</i><small>${esc(p.desc)}</small></span></div>`).join('') + `<button data-sw="${c.number}">▶ Przełącz na ${esc(c.name)}</button></div>`;
        return `<div class="ch${open ? ' open' : ''}"><button class="hd" data-ch="${esc(c.name)}"><span class="lg" style="background:${COL[i % COL.length]}">${c.number}</span><span class="tx"><b>${esc(c.name)}</b><span>${cur ? `<em>${hm(cur.start)}</em> ${esc(cur.title)}` : '—'}</span><small>${nx ? `${hm(nx.start)} ${esc(nx.title)}` : ''}</small></span></button>${cur ? `<div class="bar"><i style="width:${pr}%"></i></div>` : ''}${det}</div>`;
      }).join('');
      const sc = keep && R.querySelector('.lst') ? R.querySelector('.lst').scrollTop : 0, fv = R.querySelector('input') && R.activeElement === R.querySelector('input');
      R.innerHTML = `<style>:host{display:flex;flex-direction:column;height:${esc(cfg.height || '100%')};min-height:300px;color:inherit;font:inherit}.s{padding:0 18px 8px}input{width:100%;box-sizing:border-box;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font:inherit;padding:11px 14px}
        .lst{flex:1;overflow:auto;padding:0 18px 90px}.ch{border-radius:16px;background:rgba(255,255,255,.06);margin-bottom:8px;overflow:hidden}.hd{all:unset;box-sizing:border-box;display:flex;gap:12px;align-items:center;width:100%;padding:11px 14px;cursor:pointer}
        .lg{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;color:#08121f;font-weight:700}.tx{display:flex;flex-direction:column;min-width:0;gap:1px}.tx b{font-size:15px}.tx span{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tx em{font-style:normal;opacity:.65}.tx small{opacity:.55;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .bar{height:3px;background:rgba(255,255,255,.1)}.bar i{display:block;height:100%;background:var(--primary-color,#7aa2ff)}.det{padding:8px 14px 14px}.pg{display:flex;gap:12px;padding:7px 0;border-top:1px solid rgba(255,255,255,.08)}.pg b{width:42px;font-weight:600;opacity:.8}.pg span{display:flex;flex-direction:column}.pg i{font-style:normal}.pg small{opacity:.6;font-size:12px}.pg.now i{color:var(--primary-color,#7aa2ff);font-weight:600}
        .det button{margin-top:10px;width:100%;border:0;border-radius:14px;padding:11px;background:color-mix(in srgb,var(--primary-color,#7aa2ff) 30%,transparent);color:inherit;font:inherit;font-weight:600;cursor:pointer}.empty{padding:30px;text-align:center;opacity:.6}</style>
        <div class="s"><input placeholder="Szukaj kanału lub programu…" value="${esc(this._q)}"></div><div class="lst">${rows || '<div class="empty">Brak wyników</div>'}</div>`;
      const lst = R.querySelector('.lst'); if (keep) lst.scrollTop = sc;
      const inp = R.querySelector('input'); inp.oninput = () => { this._q = inp.value; this._render(); const n = this.shadowRoot.querySelector('input'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
      if (fv) inp.focus();
      R.querySelectorAll('[data-ch]').forEach((b) => { b.onclick = () => { this._open = this._open === b.dataset.ch ? null : b.dataset.ch; this._render(true); }; });
      R.querySelectorAll('[data-sw]').forEach((b) => { b.onclick = () => { const d = (cfg.switch_action && cfg.switch_action.data) || {}, o = {}; Object.keys(d).forEach((k) => { o[k] = String(d[k]).replace('{number}', b.dataset.sw); }); const pa = ((cfg.switch_action || {}).perform_action || '').split('.'); if (this._hass && pa.length === 2) this._hass.callService(pa[0], pa[1], o); b.textContent = '✓ Przełączono (demo – dekoder w multimediach)'; }; });
    }
  }
  if (!customElements.get('tv-guide')) customElements.define('tv-guide', TvGuide);
})();
