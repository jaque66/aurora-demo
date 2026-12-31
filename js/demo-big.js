/* Aurora – demo „Duży dom”: zmyślony, rozbudowany dom (kuchnia, salon, dwa pokoje dzieci, garaż, biuro, siłownia, kotłownia + ogród).
   Wszystkie urządzenia, nazwy i wartości są wymyślone. Konfiguracja DEMO_BIG ma dokładnie taki kształt, jaki tworzy Aurora Manager
   (pokoje z termostatami, zasłony i bramy, multimedia w pokojach, przepływ energii i pralka w kotłowni), więc ten dashboard można odtworzyć w kreatorze. */
(function () {
  'use strict';
  const D = window.AuroraDemo; if (!D) return;
  const E = D.E, X = D.EXT, ST = D.state, MIN = 60000;
  const LA = {supported_color_modes: ['color_temp', 'hs'], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500, brightness: 170};
  const SF = 1 | 4 | 8 | 16 | 32 | 128 | 256 | 512 | 2048 | 4096 | 16384;

  /* ---------- pokoje ---------- */
  const R = [
    {id: 'salon', name: 'Salon', icon: 'mdi:sofa-outline', c: 'sky', t: 22.4, h: 46, lux: 210, occ: 'on', tgt: 22},
    {id: 'kuchnia', name: 'Kuchnia', icon: 'mdi:chef-hat', c: 'peach', t: 23.0, h: 54, lux: 260, occ: 'on', tgt: 21.5},
    {id: 'ola', name: 'Pokój Oli', icon: 'mdi:flower-tulip-outline', c: 'rose', t: 21.6, h: 48, lux: 110, occ: 'off', tgt: 21},
    {id: 'kuba', name: 'Pokój Kuby', icon: 'mdi:controller-classic-outline', c: 'lav', t: 21.9, h: 50, lux: 90, occ: 'on', tgt: 21},
    {id: 'garaz', name: 'Garaż', icon: 'mdi:garage', c: 'sand', t: 18.6, h: 55, lux: 40, occ: 'off', tgt: 16},
    {id: 'biuro', name: 'Biuro', icon: 'mdi:desk', c: 'aqua', t: 22.1, h: 44, lux: 190, occ: 'off', tgt: 21.5},
    {id: 'silownia', name: 'Siłownia', icon: 'mdi:dumbbell', c: 'mint', t: 19.8, h: 47, lux: 130, occ: 'off', tgt: 19},
    {id: 'kotlownia', name: 'Kotłownia', icon: 'mdi:water-boiler', c: 'butter', t: 24.6, h: 38, lux: 25, occ: 'off', tgt: 17}];
  R.forEach((r) => {
    E('sensor.bh_' + r.id + '_t', r.t, 'Temperatura ' + r.name, {unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement'});
    E('sensor.bh_' + r.id + '_h', r.h, 'Wilgotność ' + r.name, {unit_of_measurement: '%', device_class: 'humidity', state_class: 'measurement'});
    E('sensor.bh_' + r.id + '_lux', r.lux, 'Natężenie światła ' + r.name, {unit_of_measurement: 'lx', device_class: 'illuminance'});
    E('binary_sensor.bh_' + r.id + '_occ', r.occ, 'Obecność ' + r.name, {device_class: 'occupancy'});
  });

  /* ---------- światła i gniazdka ---------- */
  const L = (id, name, on, extra) => E(id, on ? 'on' : 'off', name, Object.assign({}, LA, extra || {}));
  L('light.bh_salon_sufit', 'Sufit', true); L('light.bh_salon_led', 'Taśma LED', true, {color_mode: 'hs', hs_color: [210, 60]}); L('light.bh_salon_lampa', 'Lampa podłogowa', false);
  L('light.bh_kuchnia_blat', 'Blat', true); L('light.bh_kuchnia_wyspa', 'Wyspa', false); E('switch.bh_kuchnia_okap', 'off', 'Okap');
  L('light.bh_ola_lampa', 'Lampa', false, {color_mode: 'hs', hs_color: [320, 70]}); E('switch.bh_ola_biurko', 'off', 'Biurko');
  L('light.bh_kuba_lampa', 'Lampa', true); L('light.bh_kuba_led', 'Podświetlenie', true, {color_mode: 'hs', hs_color: [270, 80]});
  L('light.bh_garaz_sufit', 'Światło garażu', false); E('switch.bh_garaz_warsztat', 'off', 'Gniazdko warsztat');
  L('light.bh_biuro_sufit', 'Sufit', false); L('light.bh_biuro_biurko', 'Lampa biurkowa', false); E('switch.bh_biuro_monitor', 'off', 'Monitory');
  L('light.bh_silownia_sufit', 'Sufit', false); L('light.bh_silownia_lustra', 'Lustra LED', false); E('fan.bh_silownia_wentylator', 'off', 'Wentylator');
  L('light.bh_kotlownia_sufit', 'Światło', false); E('switch.bh_kotlownia_pompa', 'on', 'Pompa obiegowa');

  /* ---------- zasłony, bramy (cover) ---------- */
  const COV = {};
  function cover(id, name, kind, pos) {
    COV[id] = {pos, target: pos, kind, name, moving: ''};
    cvFix(id);
  }
  function cvState(c) { return c.moving === 'up' ? 'opening' : c.moving === 'down' ? 'closing' : (c.pos <= 0 ? 'closed' : 'open'); }
  function cvFix(id, push) {
    const c = COV[id], at = {device_class: c.kind === 'garage' ? 'garage' : c.kind === 'gate' ? 'gate' : 'curtain'};
    if (c.kind === 'curtain') { at.current_position = Math.round(c.pos); at.supported_features = 15; } else at.supported_features = 11;
    if (push) D.set(id, cvState(c), at); else E(id, cvState(c), c.name, at);
  }
  cover('cover.bh_salon_okno', 'Zasłona – okno', 'curtain', 100); cover('cover.bh_salon_taras', 'Zasłona – taras', 'curtain', 60);
  cover('cover.bh_ola_roleta', 'Roleta w pokoju Oli', 'curtain', 0); cover('cover.bh_kuba_roleta', 'Roleta w pokoju Kuby', 'curtain', 35);
  cover('cover.bh_garaz_brama', 'Brama garażowa', 'garage', 0); cover('cover.bh_brama_wjazdowa', 'Brama wjazdowa', 'gate', 0);
  const lim = (c) => (c.kind === 'curtain' ? 10 : 100);   /* % na krok; bramy ruszają w całości */
  X.svc.push((domain, service, data, ids) => {
    if (domain !== 'cover') return false;
    ids.forEach((id) => { const c = COV[id]; if (!c) return;
      if (service === 'open_cover') c.target = 100; else if (service === 'close_cover') c.target = 0; else if (service === 'set_cover_position') c.target = +data.position;
      else if (service === 'stop_cover') { c.target = c.pos; c.moving = ''; }
      else if (service === 'toggle') c.target = c.pos > 0 ? 0 : 100;
      c.moving = c.target > c.pos ? 'up' : c.target < c.pos ? 'down' : ''; if (c.kind !== 'curtain' && c.moving) c.gateT = Date.now();
      cvFix(id, true); });
    return true;
  });
  setInterval(() => {
    Object.keys(COV).forEach((id) => { const c = COV[id]; if (!c.moving) return;
      if (c.kind === 'curtain') { c.pos += c.moving === 'up' ? 10 : -10; if ((c.moving === 'up' && c.pos >= c.target) || (c.moving === 'down' && c.pos <= c.target)) { c.pos = c.target; c.moving = ''; } }
      else if (Date.now() - c.gateT > 4500) { c.pos = c.target; c.moving = ''; }
      cvFix(id, true); });
  }, 450);

  /* ---------- termostaty (po jednym w każdym pomieszczeniu) ---------- */
  const CLM = {}, PRE = {comfort: 21.5, eco: 18, away: 15.5, sleep: 18.5};
  function clFix(id, push) {
    const c = CLM[id], act = c.mode === 'off' ? 'off' : (c.cur < c.tgt - 0.3 ? 'heating' : 'idle'), at = {hvac_modes: ['heat', 'off'], hvac_action: act, current_temperature: Math.round(c.cur * 10) / 10, temperature: c.tgt, min_temp: 7, max_temp: 30, target_temp_step: 0.5, preset_modes: ['none', 'away', 'comfort', 'eco', 'sleep'], preset_mode: c.preset, supported_features: 401};
    if (push) D.set(id, c.mode, at); else E(id, c.mode, c.name, at);
  }
  R.forEach((r) => { const id = 'climate.bh_termostat_' + r.id; CLM[id] = {cur: r.t - 0.4, tgt: r.tgt + ({salon: 1.5, ola: 1.5}[r.id] || 0), mode: 'heat', preset: 'none', name: 'Termostat ' + r.name}; clFix(id); });
  X.svc.push((domain, service, data, ids) => {
    if (domain !== 'climate') return false;
    ids.forEach((id) => { const c = CLM[id]; if (!c) return;
      if (service === 'set_temperature') { c.tgt = +data.temperature; c.preset = 'none'; } else if (service === 'set_hvac_mode') c.mode = data.hvac_mode; else if (service === 'set_preset_mode') { c.preset = data.preset_mode; if (PRE[c.preset]) c.tgt = PRE[c.preset]; }
      clFix(id, true); });
    return true;
  });
  setInterval(() => { Object.keys(CLM).forEach((id) => { const c = CLM[id], heating = c.mode !== 'off' && c.cur < c.tgt - 0.3; c.cur += heating ? 0.1 : -0.025; c.cur = Math.max(10, Math.min(27, c.cur)); clFix(id, true);
    const rid = id.replace('climate.bh_termostat_', ''); D.set('sensor.bh_' + rid + '_t', (Math.round(c.cur * 10) / 10 + 0.4).toFixed(1), {}); }); }, 9000);

  /* ---------- multimedia: głośniki do radia (kuchnia, salon, pokoje dzieci) i telewizory (salon, pokoje dzieci) ---------- */
  const MP = (id, name, state, attrs) => E(id, state, name, Object.assign({supported_features: SF, volume_level: 0.3, is_volume_muted: false}, attrs || {}));
  const TV_SRC = ['Aurora 1', 'Aurora 2', 'TV Zefir', 'Kino Gwiazda', 'Bajkoland', 'Sport Arena 1', 'HDMI 1', 'Streaming'];
  MP('media_player.bh_glosnik_salon', 'Głośnik salon', 'off', {volume_level: 0.25}); MP('media_player.bh_glosnik_kuchnia', 'Radio kuchnia', 'off', {volume_level: 0.35});
  MP('media_player.bh_glosnik_ola', 'Głośnik Oli', 'off', {volume_level: 0.2}); MP('media_player.bh_glosnik_kuba', 'Głośnik Kuby', 'off', {volume_level: 0.2});
  MP('media_player.bh_tv_salon', 'Telewizor salon', 'playing', {source: 'Kino Gwiazda', source_list: TV_SRC, media_title: 'Wieczór z filmem: Latarnia', media_channel: 'Kino Gwiazda', volume_level: 0.24});
  MP('media_player.bh_tv_ola', 'Telewizor Oli', 'off', {source: 'Bajkoland', source_list: TV_SRC}); MP('media_player.bh_tv_kuba', 'Telewizor Kuby', 'off', {source: 'Sport Arena 1', source_list: TV_SRC});
  MP('media_player.bh_dekoder_salon', 'Dekoder 4K salon', 'off', {source_list: [], supported_features: SF & ~2048});

  /* ---------- energia: PV, bateria, sieć, dom (symulacja; w demo zawsze „dzień”, żeby przepływ było widać) ---------- */
  function energy() {
    const t = Date.now() / 1000, pv = Math.max(0, Math.round(6200 + 2600 * Math.sin(t / 45) + 700 * Math.sin(t / 8))), home = Math.round(2100 + 900 * Math.sin(t / 27 + 1) + 260 * Math.sin(t / 6));
    let bat = Math.max(-4000, Math.min(4000, pv - home)); const soc = Math.round(62 + 24 * Math.sin(t / 130)); if (soc > 94 && bat > 0) bat = 0;
    const grid = home + bat - pv, W = (id, n, v) => E(id, v, n, {unit_of_measurement: 'W', device_class: 'power', state_class: 'measurement'});
    W('sensor.bh_moc_pv', 'Produkcja PV', pv); W('sensor.bh_moc_dom', 'Zużycie domu', home); W('sensor.bh_moc_bateria', 'Moc baterii', bat); W('sensor.bh_moc_siec', 'Moc sieci', grid);
    E('sensor.bh_bateria_soc', soc, 'Bateria domowa', {unit_of_measurement: '%', device_class: 'battery'});
    [['sensor.bh_pv_dzis', 'Produkcja PV dziś', 31.4], ['sensor.bh_dom_dzis', 'Zużycie domu dziś', 22.7], ['sensor.bh_siec_pobor_dzis', 'Pobór z sieci dziś', 3.9], ['sensor.bh_siec_oddanie_dzis', 'Oddanie do sieci dziś', 12.6]].forEach((x) => E(x[0], x[2], x[1], {unit_of_measurement: 'kWh', device_class: 'energy'}));
  }
  energy(); setInterval(() => { energy(); D.set('sensor.bh_moc_pv', ST('sensor.bh_moc_pv').state, {}); }, 4000);

  /* obecność w pokojach zmienia się powoli */
  setInterval(() => { const r = R[Math.floor(Math.random() * R.length)], id = 'binary_sensor.bh_' + r.id + '_occ'; if (/garaz|kotlownia/.test(r.id) && Math.random() < 0.7) return; D.set(id, ST(id).state === 'on' ? 'off' : 'on', {}); }, 25000);

  /* start: w kuchni gra radio */
  setTimeout(() => { try { D.call('radio_pl', 'play', {station: 'chill_laguna', entity_id: ['media_player.bh_glosnik_kuchnia']}); } catch (e) { /* ignore */ } }, 300);

  /* ---------- konfiguracja dashboardu (kształt jak z Aurora Manager) ---------- */
  const dev = (l) => l;
  const base = JSON.parse(JSON.stringify(window.DEMO_CFG || {}));
  const rooms = [
    {id: 'salon', name: 'Salon', icon: 'mdi:sofa-outline', c: 'sky', climate: 'climate.bh_termostat_salon', occ: 'binary_sensor.bh_salon_occ', t: 'sensor.bh_salon_t', h: 'sensor.bh_salon_h', lux: 'sensor.bh_salon_lux', mp: ['media_player.bh_tv_salon', 'media_player.bh_glosnik_salon', 'media_player.bh_dekoder_salon'],
      dev: dev([['light.bh_salon_sufit', 'Sufit', 'mdi:ceiling-light'], ['light.bh_salon_led', 'Taśma LED', 'mdi:led-strip-variant'], ['light.bh_salon_lampa', 'Lampa podłogowa', 'mdi:floor-lamp-outline'], ['cover.bh_salon_okno', 'Zasłona – okno', 'mdi:curtains'], ['cover.bh_salon_taras', 'Zasłona – taras', 'mdi:curtains']])},
    {id: 'kuchnia', name: 'Kuchnia', icon: 'mdi:chef-hat', c: 'peach', climate: 'climate.bh_termostat_kuchnia', occ: 'binary_sensor.bh_kuchnia_occ', t: 'sensor.bh_kuchnia_t', h: 'sensor.bh_kuchnia_h', lux: 'sensor.bh_kuchnia_lux', mp: ['media_player.bh_glosnik_kuchnia'],
      dev: dev([['light.bh_kuchnia_blat', 'Blat', 'mdi:countertop-outline'], ['light.bh_kuchnia_wyspa', 'Wyspa', 'mdi:ceiling-light'], ['switch.bh_kuchnia_okap', 'Okap', 'mdi:stove']])},
    {id: 'ola', name: 'Pokój Oli', icon: 'mdi:flower-tulip-outline', c: 'rose', climate: 'climate.bh_termostat_ola', occ: 'binary_sensor.bh_ola_occ', t: 'sensor.bh_ola_t', h: 'sensor.bh_ola_h', lux: 'sensor.bh_ola_lux', mp: ['media_player.bh_tv_ola', 'media_player.bh_glosnik_ola'],
      dev: dev([['light.bh_ola_lampa', 'Lampa', 'mdi:lamp-outline'], ['switch.bh_ola_biurko', 'Biurko', 'mdi:desk-lamp'], ['cover.bh_ola_roleta', 'Roleta', 'mdi:curtains']])},
    {id: 'kuba', name: 'Pokój Kuby', icon: 'mdi:controller-classic-outline', c: 'lav', climate: 'climate.bh_termostat_kuba', occ: 'binary_sensor.bh_kuba_occ', t: 'sensor.bh_kuba_t', h: 'sensor.bh_kuba_h', lux: 'sensor.bh_kuba_lux', mp: ['media_player.bh_tv_kuba', 'media_player.bh_glosnik_kuba'],
      dev: dev([['light.bh_kuba_lampa', 'Lampa', 'mdi:lamp-outline'], ['light.bh_kuba_led', 'Podświetlenie', 'mdi:led-strip-variant'], ['cover.bh_kuba_roleta', 'Roleta', 'mdi:curtains']])},
    {id: 'garaz', name: 'Garaż', icon: 'mdi:garage', c: 'sand', climate: 'climate.bh_termostat_garaz', occ: 'binary_sensor.bh_garaz_occ', t: 'sensor.bh_garaz_t', h: 'sensor.bh_garaz_h', lux: 'sensor.bh_garaz_lux', mp: [],
      dev: dev([['light.bh_garaz_sufit', 'Światło', 'mdi:ceiling-light'], ['switch.bh_garaz_warsztat', 'Warsztat', 'mdi:power-socket-eu'], ['cover.bh_garaz_brama', 'Brama garażowa', 'mdi:garage']])},
    {id: 'biuro', name: 'Biuro', icon: 'mdi:desk', c: 'aqua', climate: 'climate.bh_termostat_biuro', occ: 'binary_sensor.bh_biuro_occ', t: 'sensor.bh_biuro_t', h: 'sensor.bh_biuro_h', lux: 'sensor.bh_biuro_lux', mp: [],
      dev: dev([['light.bh_biuro_sufit', 'Sufit', 'mdi:ceiling-light'], ['light.bh_biuro_biurko', 'Lampa biurkowa', 'mdi:desk-lamp'], ['switch.bh_biuro_monitor', 'Monitory', 'mdi:power-socket-eu']])},
    {id: 'silownia', name: 'Siłownia', icon: 'mdi:dumbbell', c: 'mint', climate: 'climate.bh_termostat_silownia', occ: 'binary_sensor.bh_silownia_occ', t: 'sensor.bh_silownia_t', h: 'sensor.bh_silownia_h', lux: 'sensor.bh_silownia_lux', mp: [],
      dev: dev([['light.bh_silownia_sufit', 'Sufit', 'mdi:ceiling-light'], ['light.bh_silownia_lustra', 'Lustra LED', 'mdi:led-strip-variant'], ['fan.bh_silownia_wentylator', 'Wentylator', 'mdi:fan']])},
    {id: 'kotlownia', name: 'Kotłownia', icon: 'mdi:water-boiler', c: 'butter', energy: true, climate: 'climate.bh_termostat_kotlownia', occ: 'binary_sensor.bh_kotlownia_occ', t: 'sensor.bh_kotlownia_t', h: 'sensor.bh_kotlownia_h', lux: 'sensor.bh_kotlownia_lux', mp: [],
      dev: dev([['light.bh_kotlownia_sufit', 'Światło', 'mdi:ceiling-light'], ['switch.bh_kotlownia_pompa', 'Pompa obiegowa', 'mdi:pump']])}];
  const covers = [
    {e: 'cover.bh_salon_okno', n: 'Zasłona – okno', k: 'curtain', r: 'Salon'}, {e: 'cover.bh_salon_taras', n: 'Zasłona – taras', k: 'curtain', r: 'Salon'},
    {e: 'cover.bh_ola_roleta', n: 'Roleta', k: 'curtain', r: 'Pokój Oli'}, {e: 'cover.bh_kuba_roleta', n: 'Roleta', k: 'curtain', r: 'Pokój Kuby'},
    {e: 'cover.bh_garaz_brama', n: 'Brama garażowa', k: 'garage', r: 'Garaż'}, {e: 'cover.bh_brama_wjazdowa', n: 'Brama wjazdowa', k: 'gate', r: ''}];
  const lights = rooms.flatMap((r) => r.dev.filter((d) => /^(light|switch)\./.test(d[0]) && !/okap|monitor|warsztat|pompa/.test(d[0])).map((d) => d[0]));
  window.DEMO_BIG = Object.assign(base, {
    rooms: rooms, covers: covers, lightsOff: lights,
    energy: {grid: 'sensor.bh_moc_siec', solar: 'sensor.bh_moc_pv', battery: 'sensor.bh_moc_bateria', soc: 'sensor.bh_bateria_soc', home: 'sensor.bh_moc_dom', gridSign: 'import', batSign: 'charge', solarDay: 'sensor.bh_pv_dzis', homeDay: 'sensor.bh_dom_dzis', gridInDay: 'sensor.bh_siec_pobor_dzis', gridOutDay: 'sensor.bh_siec_oddanie_dzis'},
    climates: [],
    wash: {status: 'sensor.demo_pralka_status', end: 'sensor.demo_pralka_koniec', idle: ['idle', 'off', 'power_off'], phase: {washing: 'Pranie', rinsing: 'Płukanie', spin: 'Wirowanie', drying: 'Suszenie'}, room: 'kotlownia'},
    temps: rooms.map((r) => [r.name.toUpperCase().slice(0, 12), r.t]), hums: rooms.map((r) => [r.name.toUpperCase().slice(0, 12), r.h]),
    media: {active: '', radio: 'media_player.bh_glosnik_salon', tvs: [['media_player.bh_tv_salon', 'Telewizor salon'], ['media_player.bh_tv_ola', 'Telewizor Oli'], ['media_player.bh_tv_kuba', 'Telewizor Kuby']]},
    radioPlayers: ['media_player.bh_glosnik_kuchnia', 'media_player.bh_glosnik_salon', 'media_player.bh_glosnik_ola', 'media_player.bh_glosnik_kuba'],
    vacuums: ['vacuum.demo_robot'], events: [], order: [], hide: [], deviceLocks: []
  });
  window.DEMO_BIG_NAV = {dock: ['lights', 'bramy', 'events'], tdock: ['rooms', 'klimat', 'ogrzewanie', 'energia', 'multimedia', 'radio', 'bramy', 'events', 'pogoda'],
    menu: ['kalendarz', 'pogoda', 'klimat', 'powietrze', 'baterie', 'multimedia', 'ogrzewanie', 'energia', 'bramy', 'odkurzacz', 'radio', 'tv', 'zadania', 'guard']};
  /* układ ekranu głównego dokładnie jak z kreatora (Aurora Manager, ekran 1280×800): tablet w 3 kolumnach, telefon w kolejności bloków */
  window.DEMO_BIG_LAYOUT = {v: 1, res: [1280, 800], tablet: {native: true, cols: 12, rows: 8, hide: [], blocks: {weather: {x: 0, y: 0, w: 3, h: 2}, school: {x: 0, y: 2, w: 3, h: 3}, now: {x: 0, y: 5, w: 3, h: 3}, clock: {x: 3, y: 0, w: 6, h: 1}, pulse: {x: 3, y: 1, w: 6, h: 4}, lights: {x: 3, y: 5, w: 6, h: 3}, rooms: {x: 9, y: 0, w: 3, h: 8}}},
    phone: {order: ['clock', 'weather', 'pulse', 'now', 'school', 'rooms', 'lights'], hide: []}};
  window.DEMO_BIG_ROOMS = R;
})();
