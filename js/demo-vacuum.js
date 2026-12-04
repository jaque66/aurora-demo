/* Aurora – demo: symulowany robot sprzątający (wszystkie nazwy i wartości zmyślone).
   Encje mają taki kształt jak z integracji EZVIZ Robot Vacuum: vacuum + czujniki + tryb sprzątania + mapa domu (image),
   wszystkie przypięte do jednego urządzenia, więc widok Odkurzacz w karcie znajduje je sam. */
(function () {
  'use strict';
  const D = window.AuroraDemo; if (!D) return;
  const E = D.E, X = D.EXT, VAC = 'vacuum.demo_robot', DEV = 'demo_robot_dev';
  const MODES = ['sweepAndMop', 'sweepThenMop', 'sweep', 'mop'];
  /* plan mieszkania (jednostki SVG): id pokoju -> [nazwa, x, y, w, h, kolor] */
  const ROOMS = {1: ['Salon', 10, 10, 190, 130, '#7cc4ff'], 2: ['Kuchnia', 200, 10, 110, 130, '#ffb38a'], 3: ['Przedpokój', 10, 140, 300, 50, '#c9c2b0'],
    4: ['Sypialnia', 10, 190, 120, 110, '#c6a8ff'], 5: ['Pokój dziecka', 130, 190, 100, 110, '#ff9fc4'], 6: ['Łazienka', 230, 190, 80, 110, '#7fe0d0']};
  const DOCK = [24, 176];
  const V = {state: 'docked', task: 'continueCharging', bat: 86, plan: [], pos: 0, back: 0, done: {}, path: [DOCK.slice()]};

  const ctr = (id) => { const r = ROOMS[id]; return [r[1] + r[3] / 2, r[2] + r[4] / 2]; };
  function mapSvg() {
    const robot = V.path[V.path.length - 1];
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 310"><rect width="320" height="310" rx="14" fill="#141b2b"/>';
    Object.keys(ROOMS).forEach((id) => { const [n, x, y, w, h, c] = ROOMS[id], dn = V.done[id];
      s += `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="6" fill="${c}" fill-opacity="${dn ? 0.42 : 0.18}" stroke="${c}" stroke-opacity=".7" stroke-width="1.5"/>`;
      s += `<text x="${x + w / 2}" y="${y + h / 2 + 4}" font-family="sans-serif" font-size="12" font-weight="600" fill="#e8eefc" fill-opacity=".85" text-anchor="middle">${n}</text>`; });
    if (V.path.length > 1) s += `<polyline points="${V.path.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#3fe0a5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".8"/>`;
    s += `<rect x="${DOCK[0] - 9}" y="${DOCK[1] - 7}" width="18" height="14" rx="3" fill="#2a3550" stroke="#9fb3d9"/>`;
    s += `<circle cx="${robot[0]}" cy="${robot[1]}" r="8" fill="#e8eefc" stroke="#3fe0a5" stroke-width="3"/>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s + '</svg>');
  }
  const roomNames = () => { const o = {}; Object.keys(ROOMS).forEach((id) => { o[id] = ROOMS[id][0]; }); return o; };
  function push(first) {
    const at = {task_state: V.task, charging: V.state === 'docked' && V.bat < 100, exception: null, exception_code: null, rooms: roomNames(), supported_features: 1 | 4 | 8 | 16 | 512 | 4096 | 8192};
    const mp = {entity_picture: mapSvg()};
    if (first) {
      E(VAC, V.state, 'Robot sprzątający', at);
      E('sensor.demo_robot_bateria', Math.round(V.bat), 'Robot sprzątający Bateria', {unit_of_measurement: '%', device_class: 'battery', state_class: 'measurement'});
      E('select.demo_robot_tryb', 'sweepAndMop', 'Robot sprzątający Tryb sprzątania', {options: MODES});
      E('image.demo_robot_mapa', new Date().toISOString(), 'Robot sprzątający Mapa', mp);
      [['szczotka_boczna', 'Szczotka boczna – pozostało', 132], ['szczotka_glowna', 'Szczotka główna – pozostało', 248], ['filtr', 'Filtr – pozostało', 96], ['mop', 'Mop – pozostało', 14]]
        .forEach(([k, n, h]) => E('sensor.demo_robot_' + k, h, 'Robot sprzątający ' + n, {unit_of_measurement: 'h'}));
    } else {
      D.set(VAC, V.state, at);
      D.set('sensor.demo_robot_bateria', Math.round(V.bat), {});
      D.set('image.demo_robot_mapa', new Date().toISOString(), mp);
    }
  }
  push(true);
  /* rejestr encji: wszystkie encje robota na jednym urządzeniu (karta szuka po device_id) */
  const REG = D.entities;
  if (REG) ['vacuum.demo_robot', 'sensor.demo_robot_bateria', 'select.demo_robot_tryb', 'image.demo_robot_mapa', 'sensor.demo_robot_szczotka_boczna', 'sensor.demo_robot_szczotka_glowna', 'sensor.demo_robot_filtr', 'sensor.demo_robot_mop']
    .forEach((e) => { REG[e] = {entity_id: e, device_id: DEV, platform: 'ezviz_vacuum'}; });
  if (D.services) D.services.ezviz_vacuum = {clean_rooms: {}};

  function start(rooms) {
    V.plan = (rooms && rooms.length ? rooms : Object.keys(ROOMS)).map(String).filter((id) => ROOMS[id]);
    V.pos = 0; V.done = {}; V.path = [DOCK.slice()]; V.state = 'cleaning'; V.task = 'clean';
  }
  X.svc.push((domain, service, data, ids) => {
    if (domain === 'ezviz_vacuum' && service === 'clean_rooms') { start([].concat(data.rooms || [])); push(); return true; }
    if (domain !== 'vacuum' || !ids.includes(VAC)) return false;
    if (service === 'start') { if (V.state === 'paused') { V.state = 'cleaning'; V.task = 'clean'; } else start(); }
    else if (service === 'pause') { if (V.state === 'cleaning') { V.state = 'paused'; V.task = 'cleanPause'; } }
    else if (service === 'stop') { V.state = 'idle'; V.task = 'standby'; }
    else if (service === 'return_to_base') { V.state = 'returning'; V.task = 'cleanDoneRecharge'; V.back = 0; }
    else if (service === 'locate') return true;
    push(); return true;
  });
  /* krok symulacji: robot jedzie kolejno przez pokoje z planu, potem wraca do stacji i się ładuje */
  setInterval(() => {
    let ch = false;
    if (V.state === 'cleaning') {
      const id = V.plan[Math.floor(V.pos)];
      if (!id) { V.state = 'returning'; V.task = 'cleanDoneRecharge'; V.back = 0; }
      else {
        const r = ROOMS[id], f = V.pos % 1, row = Math.floor(f * 4), t = (f * 4) % 1 < 0.5 ? 0 : 1;   /* jazda pasami („wężykiem”) po pokoju: początek i koniec każdego pasa */
        const x = r[1] + 14 + (row % 2 ? 1 - t : t) * (r[3] - 28), y = r[2] + 14 + (row + 0.5) / 4 * (r[4] - 28);
        V.path.push([Math.round(x), Math.round(y)]); if (V.path.length > 160) V.path.splice(1, 1);
        V.pos += 0.125; if (Math.floor(V.pos) !== Math.floor(V.pos - 0.125)) V.done[id] = true;
        V.bat = Math.max(15, V.bat - 0.4);
      }
      ch = true;
    } else if (V.state === 'returning') {
      if (++V.back > 2) { V.state = 'docked'; V.task = 'dryingMop'; V.path.push(DOCK.slice()); } ch = true;
    } else if (V.state === 'docked' && V.bat < 100) { V.bat = Math.min(100, V.bat + 1); if (V.bat >= 100) V.task = 'standby'; ch = true; }
    if (ch) push();
  }, 2500);
})();
