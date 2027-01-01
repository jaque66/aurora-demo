/* Aurora One – demo: widok System i Domownicy (aktualizacje, kopie, dziennik, restart, stare encje, konta). Wszystko zmyślone, w pamięci strony. */
(function () {
  'use strict';
  const D = window.AuroraDemo, E = D.E, X = D.EXT, ST = D.state, EN = window.AO_DEMO_LANG === 'en', T = (pl, en) => (EN ? en : pl), H = 3600000, now0 = Date.now(), iso = (ms) => new Date(ms).toISOString(), clone = (x) => JSON.parse(JSON.stringify(x));
  const pull = (L, f) => L.unshift(f), poke = () => D.set('sun.sun', ST('sun.sun').state, {m: Date.now()}, true);

  /* ---------- aktualizacje ---------- */
  const UP = {
    'update.demo_core': ['Home Assistant Core', '2026.12.3', '2026.12.4', 29, 'mdi:home-assistant', T('## Poprawki\n\n- Szybsze uruchamianie po restarcie\n- **Kalendarz**: wydarzenia całodniowe nie przesuwają się o dzień\n- Mniej wpisów w dzienniku przy słabym Wi-Fi', '## Fixes\n\n- Faster start after a restart\n- **Calendar**: all-day events no longer shift by a day\n- Fewer log entries on weak Wi-Fi')],
    'update.demo_bt': [T('Czujniki Bluetooth', 'Bluetooth sensors'), '3.4.0', '3.5.0', 21, 'mdi:bluetooth', T('## 3.5.0\n\n- Obsługa nowych czujników temperatury\n- **Uwaga:** po aktualizacji trzeba uruchomić ponownie Home Assistanta', '## 3.5.0\n\n- Support for new temperature sensors\n- **Note:** Home Assistant has to be restarted after the update')],
    'update.demo_robot': [T('Oprogramowanie robota sprzątającego', 'Robot vacuum firmware'), '3.1.0', '3.2.1', 21, 'mdi:robot-vacuum', T('- Dokładniejsze sprzątanie przy ścianach\n- Cichszy powrót do stacji', '- Better cleaning along the walls\n- Quieter return to the dock')]
  };
  Object.keys(UP).forEach((e) => { const u = UP[e]; E(e, 'on', u[0], {title: u[0], installed_version: u[1], latest_version: u[2], supported_features: u[3], icon: u[4], in_progress: false, auto_update: false, skipped_version: null, update_percentage: null}); });
  let RS = [{domain: 'demo_scenes', name: T('Sceny sezonowe', 'Seasonal scenes'), old: '1.2.0', new: '1.3.0'}], OFF = false;
  function install(e) { const u = UP[e]; let p = 0; const t = setInterval(() => { p += 20; if (p < 100) { D.set(e, 'on', {in_progress: true, update_percentage: p}, true); poke(); return; } clearInterval(t); D.set(e, 'off', {in_progress: false, update_percentage: null, installed_version: u[2]}, true); if (e === 'update.demo_bt') RS = RS.concat({domain: 'demo_bt', name: u[0], old: u[1], new: u[2]}); poke(); }, 900); D.set(e, 'on', {in_progress: true, update_percentage: 0}, true); }

  /* ---------- kopie zapasowe ---------- */
  const bk = (h, auto, gb, ag) => ({backup_id: 'b' + h, date: iso(now0 - h * H), with_automatic_settings: auto, failed_agent_ids: [], agents: ag.reduce((o, a) => { o[a] = {size: Math.round(gb * 1e9), protected: true}; return o; }, {})});
  const LOC = 'hassio.local', NAS = 'hassio.' + T('Dysk sieciowy', 'Network drive'); let BKS = [bk(14, true, 2.4, [LOC, NAS]), bk(38, true, 2.4, [LOC, NAS]), bk(62, true, 2.3, [LOC, NAS]), bk(71, false, 2.3, [LOC]), bk(86, true, 2.3, [NAS]), bk(110, true, 2.2, [NAS])], BST = 'idle';
  const backup = (auto) => { BST = 'create_backup'; setTimeout(() => { BST = 'idle'; const b = bk(0, auto, 2.4, [LOC, NAS]); b.date = iso(Date.now()); b.backup_id = 'n' + Date.now(); BKS.unshift(b); poke(); }, 6000); };
  const next = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(4, 45, 0, 0); return d.toISOString(); };

  /* ---------- dziennik, integracje, stare encje, konta ---------- */
  const log = (lv, h, name, msg, n, src, ex) => ({level: lv, timestamp: (now0 - h * H) / 1000, first_occurred: (now0 - h * H - 9e6) / 1000, name, message: [msg], count: n, source: src, exception: ex || ''});
  const LOG = [log('ERROR', 1.2, 'homeassistant.components.ipp', T('Drukarka nie odpowiada – kolejna próba za 5 minut', 'The printer does not respond – next attempt in 5 minutes'), 12, ['components/ipp/coordinator.py', 61], 'TimeoutError: printer.local'), log('ERROR', 9, 'homeassistant.helpers.template', T('Szablon czujnika „Średnia temperatura”: brak wartości', 'Template of the “Average temperature” sensor: no value'), 1, ['helpers/template.py', 2310]), log('WARNING', 2.5, 'homeassistant.components.weather', T('Prognoza pogody przyszła z opóźnieniem', 'The weather forecast arrived late'), 3, ['components/weather/__init__.py', 402]), log('WARNING', 20, 'homeassistant.components.recorder', T('Zapis historii trwał dłużej niż zwykle', 'Saving the history took longer than usual'), 2, ['components/recorder/core.py', 977])];
  let PRN = true; const CE = () => [{entry_id: 'ce_demo', domain: 'demo', title: 'Demo', state: 'loaded'}, {entry_id: 'ce_ipp', domain: 'ipp', title: T('Drukarka w biurze', 'Office printer'), state: PRN ? 'setup_retry' : 'loaded', reason: PRN ? T('Urządzenie nie odpowiada', 'The device does not respond') : null, supports_unload: true}];
  const OLD = [['lampki_balkon', 'Lampki na balkonie', 'Balcony lights', 'demo_garden'], ['lampki_balkon_moc', 'Lampki na balkonie – zużycie', 'Balcony lights – usage', 'demo_garden'], ['lampki_balkon_sygnal', 'Lampki na balkonie – sygnał', 'Balcony lights – signal', 'demo_garden'], ['stary_termometr', 'Stary termometr', 'Old thermometer', 'demo_bt'], ['stary_termometr_bat', 'Stary termometr – stan baterii', 'Old thermometer – battery state', 'demo_bt'], ['stara_waga', 'Stara waga łazienkowa', 'Old bathroom scale', 'demo_bt']];
  OLD.forEach((x) => E('sensor.demo_x_' + x[0], 'unavailable', T(x[1], x[2]), {restored: true}));
  const USERS = [['demo-parent', T('Rodzic', 'Parent'), 1], ['demo-tomek', 'Tomek', 1], ['demo-ola', 'Ola', 0], ['demo-kuba', 'Kuba', 0], ['demo-tablet', T('Tablet w salonie', 'Living room tablet'), 0]].map((u) => ({id: u[0], name: u[1], is_active: true, system_generated: false, group_ids: [u[2] ? 'system-admin' : 'system-users']}));
  window.DEMO_BIG.household = {'demo-ola': {hide: ['energia', 'ogrzewanie', 'guard'], dock: ['szkola', 'zadania', 'kalendarz', 'pogoda'], start: 'pokoj:ola'}, 'demo-tomek': {dock: ['lights', 'energia', 'kamery', 'sport', 'pogoda']}, 'demo-tablet': {shared: true}};

  const ws = (m) => { for (const f of X.ws) { const r = f(m); if (r !== undefined) return r; } return {}; }, STAT = {'/host/info': {disk_free: 71.4, disk_total: 117, disk_used: 45.6}, '/core/stats': {cpu_percent: 3.4, memory_percent: 11.8}, '/os/info': {version: '16.3'}};
  const WS = {
    'backup/info': () => ({backups: clone(BKS), agent_errors: {}, state: BST, last_completed_automatic_backup: BKS[0].date, last_attempted_automatic_backup: BKS[0].date, next_automatic_backup: next()}), 'backup/generate_with_automatic_settings': () => { backup(true); return {}; },
    'update/release_notes': (m) => ({release_notes: (UP[m.entity_id] || [])[5] || '', messages: []}), 'aurora_one/restart_needed': () => ({items: clone(RS)}), 'system_log/list': () => clone(LOG), 'config_entries/get': CE, 'supervisor/api': (m) => STAT[m.endpoint] || {}, 'config/auth/list': () => clone(USERS),
    'config/entity_registry/list': () => Object.values(window.AoDemo.hass(D.hass()).entities).map((r) => ({entity_id: r.entity_id, device_id: r.device_id || null, platform: r.platform || 'demo', config_entry_id: 'ce_demo', disabled_by: null, original_name: null})).concat(OLD.map((x) => ({entity_id: 'sensor.demo_x_' + x[0], device_id: null, platform: x[3], config_entry_id: null, disabled_by: null, original_name: null}))), 'config/device_registry/list': () => Object.values(window.AoDemo.hass(D.hass()).devices),
    'aurora_one/household/me': (m) => { const c = ws({type: 'aurora_one/config/get'}), P = c.cfg.household || {}, u = 'demo-parent', me = P[u] || {}; [['start', m.start], ['dock', m.dock], ['hideMe', m.hide]].forEach((x) => { if (x[1] && x[1].length) me[x[0]] = x[1]; else delete me[x[0]]; }); if (Object.keys(me).length) P[u] = me; else delete P[u]; c.cfg.household = P; const r = ws({type: 'aurora_one/config/set', cfg: c.cfg}); return {rev: r.rev, me: clone(me)}; }
  };
  pull(X.ws, (m) => (WS[m.type] ? WS[m.type](m) : undefined));
  pull(X.svc, (d, s, data, ids) => {
    if (d === 'update') { ids.forEach((e) => { const u = UP[e]; if (!u) return; if (s === 'install') install(e); if (s === 'skip') D.set(e, 'off', {skipped_version: u[2]}, true); if (s === 'clear_skipped') D.set(e, 'on', {skipped_version: null}, true); }); if (s === 'install' && data && data.backup) backup(false); return true; }
    if (d === 'homeassistant' && s === 'restart') { OFF = true; poke(); setTimeout(() => { OFF = false; RS = []; poke(); }, 6000); return true; }
    return undefined; });
  pull(X.api, (m, p) => { if (p === 'config/core/check_config') return {result: 'valid', errors: null, warnings: null}; if (/^config\/config_entries\/entry\/.+\/reload$/.test(p)) { PRN = false; return {require_restart: false}; } return undefined; });
  const h0 = window.AoDemo.hass; window.AoDemo.hass = (h) => Object.assign(h0(h), {connected: !OFF});
})();
