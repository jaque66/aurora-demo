/* Aurora – demo: zmyślone dane dla wszystkich widoków Pulse (wykresy pokoi, szkoła, multimedia, radio, program TV, historia, serwer, F1, paliwa, pralka, asystent).
   Wszystkie osoby, szkoły, stacje radiowe, kanały, programy, kierowcy i zespoły są wymyślone; żadne dane nie pochodzą z prawdziwego domu. */
(function () {
  'use strict';
  const D = window.AuroraDemo; if (!D) return;
  const E = D.E, X = D.EXT, ST = D.state;
  const two = (n) => String(n).padStart(2, '0'), DAY = 86400000, MIN = 60000;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let x = (typeof seed === 'string' ? hash(seed) : seed) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const dstr = (d) => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
  const midnight = (d) => { d = new Date(d || Date.now()); d.setHours(0, 0, 0, 0); return d; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const isoLocal = (d) => D.localIso(d);

  /* ====================== 1. historia sensorów (wykresy 24 h) ====================== */
  function series(id) {
    const o = ST(id); if (!o) return [];
    const cur = parseFloat(o.state), cls = o.attributes.device_class || '', r = rng('h' + id), n = 96, out = [], now = Date.now();
    const num = !isNaN(cur);
    if (!num) return [{entity_id: id, state: o.state, last_changed: new Date(now - 6 * 3600000).toISOString()}, {entity_id: id, state: o.state, last_changed: new Date(now - 60000).toISOString()}];
    const ph = r() * 6.28, amp = cls === 'temperature' ? 0.9 + r() * 0.8 : cls === 'humidity' ? 3 + r() * 3 : 0;
    for (let i = 0; i < n; i++) {
      const t = now - (n - 1 - i) * 15 * MIN, dt = new Date(t), hr = dt.getHours() + dt.getMinutes() / 60; let v;
      if (cls === 'illuminance') { const sun = Math.max(0, Math.sin(Math.PI * (hr - 6.5) / 12)); v = Math.max(2, Math.max(cur, 150) * 1.4 * sun * (0.75 + r() * 0.5)); if (hr > 18 && hr < 23) v = Math.max(v, 40 + r() * 60); }
      else if (cls === 'pm25') { v = Math.max(1, cur * 0.7 + 3 + 4 * Math.max(0, Math.sin((hr - 6) / 3)) + 5 * Math.max(0, Math.sin((hr - 17) / 2.2)) + r() * 2.5); }
      else if (cls === 'battery') v = cur;
      else if (cls === 'power') v = Math.max(0, cur * (0.45 + 0.55 * Math.sin(Math.PI * (hr - 5) / 15) + (r() - 0.5) * 0.25));
      else v = cur + amp * Math.sin((hr - 15) / 24 * 6.2832 + ph * 0.05) - amp * 0.35 + (r() - 0.5) * (cls === 'humidity' ? 1.6 : 0.25);
      out.push({entity_id: id, state: (Math.round(v * 10) / 10).toString(), last_changed: new Date(t).toISOString()});
    }
    out[n - 1].state = String(cur);
    return out;
  }
  X.api.push((method, path) => {
    if (!/^history\/period/.test(path)) return undefined;
    const m = /filter_entity_id=([^&]+)/.exec(path); if (!m) return [[]];
    setTimeout(() => D.set('sensor.demo_out_h', ST('sensor.demo_out_h').state, {}), 80);   /* po wczytaniu historii odśwież widok (karta rysuje wykres przy następnej zmianie stanu) */
    return decodeURIComponent(m[1]).split(',').map(series);
  });

  /* ====================== 2. multimedia ====================== */
  const SF = 1 | 4 | 8 | 16 | 32 | 128 | 256 | 512 | 2048 | 4096 | 16384;
  const MP = (id, name, state, attrs) => E(id, state, name, Object.assign({supported_features: SF, volume_level: 0.3, is_volume_muted: false}, attrs || {}));
  const TV_SRC = ['Aurora 1', 'Aurora 2', 'TV Zefir', 'Kino Gwiazda', 'HDMI 1', 'Streaming'];
  const TV_SHOWS = ['Wieczór z filmem: Latarnia', 'Świat Natury: Głębiny', 'Wiadomości lokalne', 'Quiz Rodzinny', 'Kuchnia Babci Hani', 'Mecz: Orły – Sokoły'];
  MP('media_player.demo_tv', 'Telewizor salon', 'playing', {source: 'Kino Gwiazda', source_list: TV_SRC, media_title: 'Wieczór z filmem: Latarnia', media_channel: 'Kino Gwiazda', volume_level: 0.24});
  MP('media_player.demo_dekoder', 'Dekoder 4K', 'off', {source_list: [], supported_features: SF & ~2048});
  MP('media_player.demo_glosnik_salon', 'Głośnik salon', 'off');
  MP('media_player.demo_glosnik_kuchnia', 'Radio kuchnia', 'off', {volume_level: 0.4});
  MP('media_player.demo_glosnik_ola', 'Głośnik Oli', 'off', {volume_level: 0.2});
  MP('media_player.android_tv', 'Android TV', 'off', {supported_features: 0}); MP('media_player.dekoder_4k_multi', 'Dekoder 4K (ekran)', 'off', {supported_features: 0});
  E('sensor.radio_pl_now_playing', 'idle', 'Radio – teraz gra', {players: {}, sleep: {}});
  D.services.radio_pl = {play: {}, stop: {}, sleep: {}};

  const ST_RADIO = [
    ['zefir', 'Radio Zefir', ['Hity'], '#ff5d73'], ['pop_planeta', 'Pop Planeta', ['Hity'], '#ff8a3d'], ['dance_wave', 'Dance Wave', ['Hity'], '#7a5cff'], ['top_aurora', 'Top Aurora', ['Hity'], '#2fb3ff'],
    ['rock_kometa', 'Rock Kometa', ['Rock'], '#e4002b'], ['gitary_noca', 'Gitary Nocą', ['Rock'], '#9a4dff'], ['metal_burza', 'Metal Burza', ['Rock'], '#5b6472'],
    ['chill_laguna', 'Chill Laguna', ['Chillout'], '#2dd4bf'], ['lounge_blue', 'Lounge Błękit', ['Chillout'], '#38bdf8'], ['jazz_kawiarnia', 'Jazz Kawiarnia', ['Chillout'], '#d6a15c'], ['klasyka_wieczor', 'Klasyka Wieczór', ['Chillout'], '#a78bfa'],
    ['zlote_80', 'Złote Lata 80', ['Retro'], '#f59e0b'], ['dziewiecdziesiate', 'Dziewięćdziesiątki FM', ['Retro'], '#fb7185'], ['oldies_gramofon', 'Oldies Gramofon', ['Retro'], '#b45309'],
    ['info24', 'Radio Info 24', ['Informacje'], '#0ea5e9'], ['rozmowy', 'Rozmowy FM', ['Informacje'], '#64748b'],
    ['bajkowo', 'Bajkowo', ['Dla dzieci'], '#f472b6'], ['plac_zabaw', 'Muzyczny Plac Zabaw', ['Dla dzieci'], '#34d399']
  ].map((x) => ({id: x[0], name: x[1], provider: 'Demo', groups: x[2], logo: null, color: x[3], mp3: 'https://demo.invalid/stream/' + x[0] + '.mp3', aac: 'https://demo.invalid/stream/' + x[0] + '.aac'}));
  const RADIO_GROUPS = ['Hity', 'Rock', 'Chillout', 'Retro', 'Informacje', 'Dla dzieci'].map((g) => ({name: g, provider: 'Demo'}));
  const ART = ['Nova Lane', 'Kasia Brzask', 'Orkiestra Sennych Lampionów', 'The Paper Comets', 'Mira i Wiatr', 'DJ Cień', 'Zespół Kolorowe Sny', 'Ola Wiosna', 'Lunar Garden', 'Trzy Kropki', 'Basia Kłos', 'Neon Orchard'];
  const TIT = ['Letni deszcz', 'Neon w oknie', 'Pod prąd', 'Mapa gwiazd', 'Cichy wieczór', 'Złote popołudnie', 'Wspólna droga', 'Kolorowe sny', 'Za horyzontem', 'Spacer o świcie', 'Szklana góra', 'Echo miasta'];
  function nowPlaying(id) {
    const st = ST_RADIO.find((s) => s.id === id); if (!st) return {artist: '', title: '', cover: null};
    if (/info24|rozmowy/.test(id)) return {artist: '', title: '', cover: null, gap: true};
    const slot = Math.floor(Date.now() / (4 * MIN)), r = hash(id + ':' + slot);
    return {artist: ART[r % ART.length], title: TIT[(r >>> 5) % TIT.length], cover: null};
  }
  const radioSleepT = {};
  function radioPlay(eids, st) {
    const players = Object.assign({}, (ST('sensor.radio_pl_now_playing') || {attributes: {}}).attributes.players || {});
    eids.forEach((e) => { D.set(e, 'playing', {media_content_id: st.mp3, media_title: st.name, media_artist: '', media_content_type: 'music'}); players[e] = {station: st.id, name: st.name, confirmed: true}; });
    D.set('sensor.radio_pl_now_playing', 'playing', {players});
  }
  function radioStop(eids) {
    const a = (ST('sensor.radio_pl_now_playing') || {attributes: {}}).attributes, players = Object.assign({}, a.players || {}), sleep = Object.assign({}, a.sleep || {});
    eids.forEach((e) => { delete players[e]; delete sleep[e]; clearTimeout(radioSleepT[e]); });
    D.set('sensor.radio_pl_now_playing', Object.keys(players).length ? 'playing' : 'idle', {players, sleep});
  }
  X.ws.push((m) => {
    if (m.type === 'radio_pl/stations') return {stations: ST_RADIO, groups: RADIO_GROUPS, targets: ['media_player.demo_glosnik_salon'], format: 'mp3'};
    if (m.type === 'radio_pl/now_playing') return nowPlaying(m.station);
    if (m.type === 'radio_pl/set_targets') return {};
    return undefined;
  });
  X.svc.push((domain, service, data, ids) => {
    if (domain === 'radio_pl') {
      if (service === 'play') { const st = ST_RADIO.find((s) => s.id === data.station); if (st && ids.length) radioPlay(ids, st); return true; }
      if (service === 'show_home') { ids.forEach((e) => D.set(e, 'idle', {app_name: 'DashCast'})); return true; }
      if (service === 'stop') { const l = ids.length ? ids : Object.keys(((ST('sensor.radio_pl_now_playing') || {attributes: {}}).attributes.players) || {}); l.forEach((e) => D.set(e, 'off', {media_title: '', media_content_id: ''})); radioStop(l); return true; }
      if (service === 'sleep') {
        const mins = +data.minutes || 0, a = (ST('sensor.radio_pl_now_playing') || {attributes: {}}).attributes, sleep = Object.assign({}, a.sleep || {});
        ids.forEach((e) => { clearTimeout(radioSleepT[e]); if (mins > 0) { sleep[e] = new Date(Date.now() + mins * MIN).toISOString(); radioSleepT[e] = setTimeout(() => { D.set(e, 'off', {media_title: '', media_content_id: ''}); radioStop([e]); }, mins * MIN); } else delete sleep[e]; });
        D.set('sensor.radio_pl_now_playing', (ST('sensor.radio_pl_now_playing') || {state: 'idle'}).state, {sleep}); return true;
      }
      return true;
    }
    if (domain === 'script' && service === 'demo_przelacz_kanal') {
      const ch = (window.DEMO_TV_CHANNELS || []).find((c) => String(c.number) === String(data.channel));
      if (ch) { D.set('media_player.demo_dekoder', 'playing', {media_title: ch.name, media_channel: ch.name, source: ch.name}); }
      return true;
    }
    if (domain !== 'media_player') return false;
    ids.forEach((id) => {
      const o = ST(id); if (!o) return; const isRadio = !!((((ST('sensor.radio_pl_now_playing') || {attributes: {}}).attributes.players) || {})[id]), at = {};
      if (service === 'turn_on') D.set(id, id === 'media_player.demo_tv' ? 'playing' : 'on', {});
      else if (service === 'turn_off') { D.set(id, 'off', isRadio ? {media_title: '', media_content_id: '', app_name: ''} : {app_name: ''}); if (isRadio) radioStop([id]); }
      else if (service === 'media_play') D.set(id, 'playing', {});
      else if (service === 'media_pause') D.set(id, 'paused', {});
      else if (service === 'media_play_pause') D.set(id, o.state === 'playing' ? 'paused' : 'playing', {});
      else if (service === 'media_stop') { D.set(id, 'idle', isRadio ? {media_title: '', media_content_id: ''} : {}); if (isRadio) radioStop([id]); }
      else if (service === 'volume_set') D.set(id, o.state, {volume_level: data.volume_level});
      else if (service === 'volume_up' || service === 'volume_down') D.set(id, o.state, {volume_level: Math.max(0, Math.min(1, (o.attributes.volume_level || 0) + (service === 'volume_up' ? 0.05 : -0.05)))});
      else if (service === 'volume_mute') D.set(id, o.state, {is_volume_muted: !!data.is_volume_muted});
      else if (service === 'select_source') { at.source = data.source; if (id === 'media_player.demo_tv') { at.media_channel = data.source; at.media_title = TV_SHOWS[hash(data.source) % TV_SHOWS.length]; } D.set(id, o.state === 'off' ? 'playing' : o.state, at); }
      else if (service === 'media_next_track' || service === 'media_previous_track') {
        const sign = service === 'media_next_track' ? 1 : -1;
        if (isRadio) { const cur = ST_RADIO.findIndex((s) => s.mp3 === o.attributes.media_content_id), nx = ST_RADIO[(cur + sign + ST_RADIO.length) % ST_RADIO.length]; radioPlay([id], nx); }
        else if (id === 'media_player.demo_tv') { const i = TV_SRC.indexOf(o.attributes.source), s = TV_SRC[(i + sign + TV_SRC.length) % TV_SRC.length]; D.set(id, o.state, {source: s, media_channel: s, media_title: TV_SHOWS[hash(s) % TV_SHOWS.length]}); }
      }
    });
    return true;
  });
  /* start: w salonie gra „Radio Zefir” */
  radioPlay(['media_player.demo_glosnik_salon'], ST_RADIO[0]);
  D.set('media_player.demo_glosnik_salon', 'playing', {volume_level: 0.22}, true);

  /* ====================== 3. szkoła (zmyśleni uczniowie) ====================== */
  const SUBJ = [['Matematyka', 'Anna Lisowska', '12'], ['Język polski', 'Marek Wrona', '8'], ['Język angielski', 'Ewa Brzoza', '15'], ['Historia', 'Piotr Sowa', '21'], ['Biologia', 'Julia Kern', '24'], ['Geografia', 'Tomasz Bury', '22'],
    ['Fizyka', 'Adam Gil', '25'], ['Informatyka', 'Karol Wolny', '31'], ['Plastyka', 'Irena Kos', '5'], ['Muzyka', 'Dorota Alt', '6'], ['Wychowanie fizyczne', 'Robert Mocny', 'sala gimn.'], ['Technika', 'Jan Dąb', '3']];
  const PUPILS = [{k: 'ola', nm: 'Ola Kwiatkowska', skill: 0.72, seed: 11, cls: '6a'}, {k: 'kuba', nm: 'Kuba Kwiatkowski', skill: 0.55, seed: 29, cls: '8b'}];
  const GR = ['6', '5+', '5', '5-', '4+', '4', '4-', '3+', '3', '3-', '2'], KOL = ['Sprawdzian', 'Kartkówka', 'Odpowiedź ustna', 'Praca domowa', 'Aktywność na lekcji', 'Projekt', 'Zadanie klasowe'];
  const gval = (g) => { const d = parseInt(g, 10); return d + (/\+/.test(g) ? 0.5 : /-/.test(g) ? -0.25 : 0); };
  function lessonsFor(date, p) {   /* plan na dzień; weekend = brak zajęć */
    const dow = date.getDay(); if (dow === 0 || dow === 6) return [];
    const n = [0, 6, 7, 6, 7, 5][dow], out = []; let t = new Date(date); t.setHours(8, 0, 0, 0);
    for (let i = 0; i < n; i++) {
      const s = SUBJ[(dow * 3 + i * 5 + p.seed) % SUBJ.length], st = new Date(t), en = new Date(t.getTime() + 45 * MIN);
      out.push({n: i + 1, subj: s[0], teacher: s[1], room: s[2], start: st, end: en}); t = new Date(en.getTime() + (i === 2 ? 20 : 10) * MIN);
    }
    return out;
  }
  const nextSchoolDay = (from, skipToday) => { let d = midnight(from); if (skipToday) d = addDays(d, 1); for (let i = 0; i < 8; i++) { const w = d.getDay(); if (w !== 0 && w !== 6) return d; d = addDays(d, 1); } return d; };
  function dutiesFor(p) {
    const r = rng('d' + p.k), out = [], base = midnight(), T = [['Sprawdzian', 'Matematyka', 'Ułamki dziesiętne'], ['Zadanie', 'Język polski', 'Opis postaci – 1 strona'], ['Sprawdzian', 'Historia', 'Starożytny Rzym'], ['Zadanie', 'Biologia', 'Plakat: układ krążenia'], ['Kartkówka', 'Język angielski', 'Czasy przeszłe'], ['Sprawdzian', 'Geografia', 'Klimaty Europy']];
    let d = 1; T.forEach((t, i) => { d += 1 + Math.floor(r() * 4); let dd = addDays(base, d); while (dd.getDay() === 0 || dd.getDay() === 6) dd = addDays(dd, 1); out.push({t, date: dd}); });
    return out;
  }
  function seedSchool() {
    const today = midnight(), todayLessons = (p) => lessonsFor(today, p);
    PUPILS.forEach((p) => {
      const r = rng('s' + p.k), pr = [], all = [];
      SUBJ.forEach((s, si) => {
        const cnt = 3 + Math.floor(r() * 4), gs = [];
        for (let i = 0; i < cnt; i++) {
          const roll = Math.min(0.999, Math.max(0, (1 - p.skill) * 0.9 + (r() - 0.5) * 0.45)), g = GR[Math.min(GR.length - 1, Math.floor(roll * GR.length))];
          gs.push({ocena: g, kolumna: KOL[Math.floor(r() * KOL.length)] + (si % 3 === 0 ? ' – dział ' + (1 + Math.floor(r() * 5)) : ''), data: dstr(addDays(today, -Math.floor(r() * 85))), waga: [1, 1, 2, 3][Math.floor(r() * 4)]});
        }
        gs.sort((a, b) => b.data.localeCompare(a.data)); gs.forEach((g) => all.push(Object.assign({przedmiot: s[0]}, g))); pr.push({przedmiot: s[0], oceny: gs});
      });
      all.sort((a, b) => b.data.localeCompare(a.data)); const ws = all.reduce((x, g) => x + g.waga, 0), avg = all.reduce((x, g) => x + gval(g.ocena) * g.waga, 0) / ws, last = all[0];
      const mk = (x) => 'sensor.szkola_' + p.k + '_' + x, nm = p.nm;
      E(mk('oceny'), avg.toFixed(2), nm + ' Oceny', {przedmioty: pr});
      E(mk('ostatnia_ocena'), last.ocena, nm + ' Ostatnia ocena', {przedmiot: last.przedmiot, kolumna: last.kolumna, data: last.data});
      const rr = rng('a' + p.k), absn = p.k === 'ola' ? 12 : 31, late = p.k === 'ola' ? 2 : 6, lw = 420, pc = Math.round((1 - absn / lw) * 1000) / 10, un = [];
      if (p.k === 'kuba') { const d1 = dstr(addDays(today, -3)), d2 = dstr(addDays(today, -9)); [[d1, 'Matematyka', 2], [d1, 'Język polski', 3], [d2, 'Fizyka', 5]].forEach((x) => un.push({data: x[0], przedmiot: x[1], lekcja: x[2], rodzaj: 'nieobecność'})); }
      E(mk('do_usprawiedliwienia'), un.length, nm + ' Do usprawiedliwienia', {frekwencja_procent: pc, nieobecnosci: absn, spoznienia: late, lekcji_w_oknie: lw, do_usprawiedliwienia: un});
      E(mk('uwagi'), p.k === 'ola' ? 3 : 4, nm + ' Uwagi', {pozytywne: p.k === 'ola' ? 5 : 2, negatywne: p.k === 'ola' ? 0 : 3});
      E(mk('szczesliwy_numerek'), String(((today.getDate() * 7 + 3) % 30) + 1), nm + ' Szczęśliwy numerek');
      const msgs = p.k === 'ola' ? ['Wycieczka do planetarium – zgody do piątku', 'Konkurs matematyczny „Kangur”'] : ['Zebranie rodziców – 3 grudnia', 'Wyniki sprawdzianu z fizyki', 'Zmiana planu w piątek'];
      E(mk('nieprzeczytane_wiadomosci'), p.k === 'ola' ? 2 : 1, nm + ' Nieprzeczytane wiadomości', {ostatnie: msgs.slice(0, p.k === 'ola' ? 2 : 1).map((t) => ({temat: t}))});
      const dToday = nextSchoolDay(today, false), dNext = nextSchoolDay(dToday, true), lt = lessonsFor(dToday, p), ln = lessonsFor(dNext, p);
      const fl = (arr) => arr[0] ? {przedmiot: arr[0].subj, lekcja: 1, sala: arr[0].room, nauczyciel: arr[0].teacher, zmiana: false} : {};
      E(mk('pierwsza_lekcja_dzis'), lt[0] ? isoLocal(lt[0].start) : 'unknown', nm + ' Pierwsza lekcja dziś', fl(lt));
      E(mk('pierwsza_lekcja_jutro'), ln[0] ? isoLocal(ln[0].start) : 'unknown', nm + ' Pierwsza lekcja jutro', fl(ln));
      const chg = p.k === 'ola' ? [{przedmiot: 'Matematyka – zastępstwo (p. Tarnowska)', data: dstr(addDays(dToday, 1))}] : [{przedmiot: 'Fizyka – lekcja odwołana', data: dstr(addDays(dToday, 2))}, {przedmiot: 'Język polski – sala 9 zamiast 8', data: dstr(addDays(dToday, 3))}];
      E(mk('zmiany_w_planie_7_dni'), chg.length, nm + ' Zmiany w planie', {zmiany: chg});
      const du = dutiesFor(p), soon = du.filter((x) => x.t[0] === 'Sprawdzian' && (x.date - today) / DAY <= 7);
      E(mk('sprawdziany_w_7_dni'), soon.length, nm + ' Sprawdziany w 7 dni');
      const nx = du.find((x) => x.t[0] === 'Sprawdzian'); E(mk('najblizszy_sprawdzian'), nx ? nx.t[1] + ' – ' + nx.t[2] + ' (' + nx.date.getDate() + '.' + two(nx.date.getMonth() + 1) + ')' : 'brak', nm + ' Najbliższy sprawdzian');
    });
  }
  seedSchool();
  const MSGS = {
    ola: [['Wycieczka do planetarium – zgody do piątku', 'Anna Lisowska (wychowawca)', 0, 'Szanowni Rodzice,\n\nw dniu 12 grudnia klasa 6a jedzie do planetarium. Koszt: 25 zł. Prosimy o oddanie podpisanych zgód do piątku.\n\nPozdrawiam,\nAnna Lisowska', false],
      ['Konkurs matematyczny „Kangur”', 'Anna Lisowska (wychowawca)', 2, 'Zapisy na konkurs trwają do środy. Chętni uczniowie zgłaszają się u nauczyciela matematyki.', false],
      ['Dzień otwarty biblioteki', 'Biblioteka szkolna', 6, 'Zapraszamy w czwartek na dzień otwarty biblioteki. Będą gry planszowe i kiermasz książek.', true]],
    kuba: [['Zebranie rodziców – 3 grudnia', 'Marek Wrona (wychowawca)', 1, 'Zapraszam na zebranie 3 grudnia o godz. 17:30 w sali 8. Omówimy oceny śródroczne i plan wycieczki.', false],
      ['Wyniki sprawdzianu z fizyki', 'Adam Gil', 3, 'Wyniki sprawdzianu są już w dzienniku. Poprawa w przyszły wtorek po lekcjach.', true],
      ['Zmiana planu w piątek', 'Sekretariat', 5, 'W piątek lekcja fizyki zostaje odwołana, zajęcia kończą się o godz. 12:15.', true]]
  };
  const sentMsgs = {};
  X.ws.push((m) => {
    if (m.type !== 'call_service' || m.domain !== 'vulcan_dom') return undefined;
    const p = PUPILS.find((x) => x.nm === (m.service_data || {}).pupil) || PUPILS[0];
    if (m.service === 'read_messages') {
      const base = (MSGS[p.k] || []).map((x, i) => ({key: p.k + i, subject: x[0], sender: x[1], sent: new Date(Date.now() - x[2] * DAY - 2 * 3600000).toISOString(), content: x[3], read: x[4]}));
      const list = (sentMsgs[p.k] || []).concat(base); return {response: {messages: list, count: list.length}};
    }
    if (m.service === 'recipients') return {response: {recipients: ['Anna Lisowska (wychowawca)', 'Marek Wrona (wychowawca)', 'Ewa Brzoza', 'Adam Gil', 'Karol Wolny', 'Sekretariat', 'Pedagog szkolny']}};
    if (m.service === 'send_message') { const sd = m.service_data || {}; (sentMsgs[p.k] = sentMsgs[p.k] || []).unshift({key: 's' + Date.now(), subject: sd.subject || '(bez tematu)', sender: 'Do: ' + (sd.recipient || 'odbiorca'), sent: new Date().toISOString(), content: sd.message || '', read: true}); return {response: {}}; }
    if (m.service === 'justify_absence') {
      const sd = m.service_data || {}, e = 'sensor.szkola_' + p.k + '_do_usprawiedliwienia', o = ST(e);
      if (o) { const left = (o.attributes.do_usprawiedliwienia || []).filter((x) => !(x.data === sd.date && (!sd.lessons || !sd.lessons.length || sd.lessons.indexOf(x.lekcja) >= 0))); D.set(e, left.length, {do_usprawiedliwienia: left}); }
      return {response: {}};
    }
    return {response: {}};
  });
  X.api.push((method, path) => {
    const m = /^calendars\/calendar\.szkola_([a-z]+)_(plan_lekcji|sprawdziany_i_zadania)\?start=([^&]+)&end=([^&]+)/.exec(path); if (!m) return undefined;
    const p = PUPILS.find((x) => x.k === m[1]); if (!p) return [];
    const a = new Date(decodeURIComponent(m[3])), b = new Date(decodeURIComponent(m[4])), out = [];
    if (m[2] === 'plan_lekcji') {
      for (let d = midnight(a); d <= b; d = addDays(d, 1)) lessonsFor(d, p).forEach((l) => out.push({summary: l.subj, location: l.room, description: l.teacher, start: {dateTime: isoLocal(l.start)}, end: {dateTime: isoLocal(l.end)}}));
    } else dutiesFor(p).forEach((x) => { if (x.date >= a && x.date <= b) out.push({summary: x.t[0] + ': ' + x.t[1], description: x.t[2], start: {date: dstr(x.date)}, end: {date: dstr(addDays(x.date, 1))}}); });
    return out;
  });
  ['ola', 'kuba'].forEach((k) => { E('calendar.szkola_' + k + '_plan_lekcji', 'off', 'Plan lekcji'); E('calendar.szkola_' + k + '_sprawdziany_i_zadania', 'off', 'Sprawdziany i zadania'); });

  /* ====================== 4. historia zdarzeń ====================== */
  function buildEvents() {
    const now = Date.now(), T = (min) => new Date(now - min * MIN).toISOString();
    const items = [
      {t: T(4), sev: 0, ty: 'motion', text: 'Ruch', room: 'SALON'}, {t: T(11), sev: 0, ty: 'door', st: 'off', text: 'Drzwi wejściowe zamknięte', room: 'PRZEDPOKÓJ'},
      {t: T(12), sev: 1, ty: 'door', st: 'on', text: 'Drzwi wejściowe otwarte', room: 'PRZEDPOKÓJ'}, {t: T(19), sev: 0, ty: 'motion', text: 'Ruch', room: 'KUCHNIA'},
      {t: T(27), sev: 0, ty: 'washer', text: 'Pralka: rozpoczęto cykl Bawełna 40°', room: 'ŁAZIENKA'}, {t: T(43), sev: 1, ty: 'air', text: 'Jakość powietrza · PM2.5 22 µg/m³ (umiarkowana)', room: ''},
      {t: T(58), sev: 0, ty: 'motion', text: 'Ruch w pokoju', room: 'OLA'}, {t: T(74), sev: 1, ty: 'offline', text: 'Czujnik okna: brak łączności przez 3 min', room: 'KUCHNIA'},
      {t: T(96), sev: 0, ty: 'door', st: 'off', text: 'Drzwi wejściowe zamknięte', room: 'PRZEDPOKÓJ'}, {t: T(97), sev: 1, ty: 'door', st: 'on', text: 'Drzwi wejściowe otwarte', room: 'PRZEDPOKÓJ'},
      {t: T(131), sev: 0, ty: 'motion', text: 'Ruch w pokoju', room: 'KUBA'}, {t: T(188), sev: 2, ty: 'leak', text: 'Zalanie: czujnik wykrył wilgoć (fałszywy alarm, wytarto)', room: 'KUCHNIA'},
      {t: T(236), sev: 0, ty: 'air', text: 'Oczyszczacz: tryb automatyczny włączony', room: ''}, {t: T(301), sev: 1, ty: 'alarm', text: 'Alarm uzbrojony: tryb nocny', room: ''}, {t: T(420), sev: 0, ty: 'motion', text: 'Ruch', room: 'ŁAZIENKA'}];
    if (D.scenarioName() === 'alarm') items.unshift({t: T(1), sev: 2, ty: 'gas', text: 'Wykryto gaz', room: 'KUCHNIA'}, {t: T(1), sev: 2, ty: 'alarm', text: 'Alarm: syrena i światła włączone', room: ''});
    else if (D.scenarioName() === 'warn') items.unshift({t: T(2), sev: 1, ty: 'door', st: 'on', text: 'Drzwi wejściowe otwarte dłużej niż 5 min', room: 'PRZEDPOKÓJ'});
    return {items, all: items};
  }
  window.__jarvisEvents = buildEvents();
  window.__jarvisEventsRefresh = () => { window.__jarvisEvents = buildEvents(); return Promise.resolve(window.__jarvisEvents); };

  /* ====================== 5. serwer ====================== */
  const SRV = [['sensor.demo_srv_cpu', 18, 'CPU serwera'], ['sensor.demo_srv_mem', 54, 'RAM serwera'], ['sensor.demo_ha_cpu', 7, 'CPU HA'], ['sensor.demo_ha_mem', 41, 'RAM HA'], ['sensor.demo_media_cpu', 22, 'CPU media'], ['sensor.demo_media_mem', 63, 'RAM media'],
    ['sensor.demo_kopie_cpu', 3, 'CPU kopie'], ['sensor.demo_kopie_mem', 28, 'RAM kopie'], ['sensor.demo_dns_cpu', 2, 'CPU DNS'], ['sensor.demo_dns_mem', 17, 'RAM DNS'], ['sensor.demo_dysk_sys', 38, 'Dysk systemowy'], ['sensor.demo_dysk_dane', 61, 'Dysk danych'], ['sensor.demo_dysk_kopie', 74, 'Dysk kopii']];
  SRV.forEach((x) => E(x[0], x[1], x[2], {unit_of_measurement: '%'}));
  E('binary_sensor.demo_srv_status', 'on', 'Serwer domowy', {device_class: 'connectivity'});
  [['ha', 'running'], ['media', 'running'], ['kopie', 'running'], ['dns', 'running']].forEach((x) => E('sensor.demo_' + x[0] + '_status', x[1], 'Stan ' + x[0]));
  setInterval(() => { SRV.filter((x) => /_(cpu|mem)$/.test(x[0])).forEach((x) => { const o = ST(x[0]), v = Math.max(1, Math.min(96, (parseFloat(o.state) || x[1]) + (Math.random() - 0.5) * (/cpu/.test(x[0]) ? 9 : 2.5))); D.set(x[0], Math.round(v * 10) / 10, {}, true); }); }, 7000);

  /* ====================== 6. F1 (wymyślone zespoły i kierowcy) ====================== */
  const TEAMS = [['mercedes', 'Aurora Racing'], ['ferrari', 'Scuderia Rubinowa'], ['mclaren', 'Pomarańczowy Wicher'], ['red_bull', 'Błękitny Grom'], ['alpine', 'Alpejska Strzała'], ['aston_martin', 'Zielone Wzgórze GP'], ['williams', 'Niebieski Sokół'], ['haas', 'Stalowy Wilk']];
  const DRV = [['Leo', 'Marchetti', 0], ['Tomasz', 'Zawisza', 0], ['Oskar', 'Lindqvist', 1], ['Mateo', 'Salvador', 1], ['Kenji', 'Aoyama', 2], ['Jakub', 'Rudnicki', 2], ['Hugo', 'Delacroix', 3], ['Felix', 'Brandt', 3], ['Ivan', 'Kowarski', 4], ['Dario', 'Ventura', 4], ['Noah', 'Whitfield', 5], ['Emil', 'Haugen', 5], ['Rafał', 'Sowiński', 6], ['Liam', 'Okafor', 6], ['Teo', 'Marinov', 7], ['Aaron', 'Steen', 7]];
  const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  const dstand = DRV.map((d, i) => ({position: String(i + 1), points: String(Math.round(318 - i * 19 - (i % 3) * 3)), wins: String(i === 0 ? 7 : i === 1 ? 4 : i === 2 ? 2 : i === 4 ? 1 : 0), Driver: {givenName: d[0], familyName: d[1], code: d[1].slice(0, 3).toUpperCase()}, Constructors: [{constructorId: TEAMS[d[2]][0], name: TEAMS[d[2]][1]}]}));
  const tpts = TEAMS.map((t, i) => dstand.filter((x) => x.Constructors[0].constructorId === t[0]).reduce((a, x) => a + (+x.points), 0));
  const tstand = TEAMS.map((t, i) => ({t, p: tpts[i], i})).sort((a, b) => b.p - a.p).map((x, i) => ({position: String(i + 1), points: String(x.p), wins: String(i === 0 ? 11 : i === 1 ? 3 : 0), Constructor: {constructorId: x.t[0], name: x.t[1]}}));
  const gridOrder = [1, 0, 3, 2, 5, 4, 7, 6, 9, 8, 11, 10, 13, 12, 15, 14];
  const lastRace = gridOrder.map((di, i) => { const d = DRV[di]; return {position: String(i + 1), grid: String(di + 1), points: String(PTS[i] || 0), status: i < 14 ? 'Finished' : '+1 Lap', time: i === 0 ? '1:32:14.512' : i < 14 ? '+' + (3.2 + i * 4.7).toFixed(3) : '+1 Lap', driver: {familyName: d[1], code: d[1].slice(0, 3).toUpperCase()}, constructor: {constructorId: TEAMS[d[2]][0], name: TEAMS[d[2]][1]}}; });
  const nextRace = new Date(Date.now() + 9 * DAY + 3 * 3600000); nextRace.setMinutes(0, 0, 0);
  E('sensor.f1_next_race', 'Grand Prix Zorzy', 'Następny wyścig', {race_name: 'Grand Prix Zorzy Polarnej', round: '19', circuit_name: 'Tor Skalny Fiord', race_date: dstr(nextRace), race_start_utc: nextRace.toISOString(), scheduled_laps: '58'});
  E('sensor.f1_driver_standings', 'x', 'Klasyfikacja kierowców', {driver_standings: dstand});
  E('sensor.f1_constructor_standings', 'x', 'Klasyfikacja zespołów', {constructor_standings: tstand});
  E('sensor.f1_last_race_results', 'x', 'Ostatni wyścig', {race_name: 'Grand Prix Bałtyku', round: '18', results: lastRace});

  D.set('weather.demo_pogoda', 'partlycloudy', {wind_gust_speed: 27, precipitation: 0.2, uv_index: 2, visibility: 12, dew_point: 6.4}, true);
  /* F1 na zywo (wymyslony wyscig: zmienia sie okrazenie, odstepy i flaga) */
  const TYRE = {S: '#ff4d4d', M: '#ffe14d', H: '#f2f2f2'}, fmtT = (sec) => Math.floor(sec / 3600) + ':' + two(Math.floor(sec % 3600 / 60)) + ':' + two(sec % 60), LAPS = 58;
  let lapNo = 12, t0 = Date.now() - 19 * 60 * 1000, trackSt = 'CLEAR', order = gridOrder.slice();
  function f1Live() {
    const el = Math.floor((Date.now() - t0) / 1000), lapT = (i) => (89.4 + i * 0.07).toFixed(3), gaps = []; let g = 0;
    const drv = order.map((di, pos) => { const d = DRV[di], team = TEAMS[d[2]]; g += pos === 0 ? 0 : 0.6 + ((di * 7 + pos * 3) % 17) / 10 + Math.sin(Date.now() / 20000 + di) * 0.15; gaps.push(g);
      const lt = 89 + ((di * 13 + lapNo * 7) % 21) / 10; const m = Math.floor(lt / 60), sec = (lt % 60).toFixed(3).padStart(6, '0');
      return {racing_number: String(di + 1), tla: d[1].slice(0, 3).toUpperCase(), name: d[0] + ' ' + d[1].toUpperCase(), team: team[1], team_color: F1_TEAM_COL[team[0]] || '#aaa', current_position: String(pos + 1), gap_to_leader: pos === 0 ? 'LAP ' + lapNo : '+' + g.toFixed(3),
        interval_to_position_ahead: pos === 0 ? 'LAP ' + lapNo : '+' + (g - (gaps[pos - 1] || 0)).toFixed(3), in_pit: lapNo === 21 && pos === 9, retired: pos === 15 && lapNo > 8, last_lap_status: {time: m + ':' + sec, lap: lapNo - 1, overall_fastest: pos === 3 && lapNo % 5 === 0, personal_fastest: pos % 4 === 1}, completed_laps: lapNo - 1}; });
    const fast = drv[3];
    E('sensor.f1_driver_positions', drv.length, 'Pozycje', {drivers: drv, total_laps: LAPS, fastest_lap: {tla: fast.tla, name: fast.name.charAt(0) + fast.name.slice(1).toLowerCase(), team: fast.team, team_color: fast.team_color, lap: Math.max(2, lapNo - 3), time: '1:28.912'}});
    E('sensor.f1_current_tyres', drv.length, 'Opony', {drivers: drv.map((d, i) => { const c = i % 5 === 0 ? 'H' : i % 3 === 0 ? 'S' : 'M'; return {tla: d.tla, compound_short: c, compound_color: TYRE[c]}; })});
    E('sensor.f1_session_status', 'live', 'Status sesji', {meeting_name: 'Grand Prix Zorzy Polarnej'}); E('sensor.f1_current_session', 'Race', 'Sesja', {meeting_name: 'Grand Prix Zorzy Polarnej'});
    E('sensor.f1_track_status', trackSt, 'Status toru'); E('sensor.f1_race_lap_count', lapNo, 'Okrążenia', {total_laps: LAPS});
    E('sensor.f1_session_time_remaining', fmtT(Math.max(0, 7200 - el)), 'Pozostały czas'); E('sensor.f1_session_time_elapsed', fmtT(el), 'Upłynęło');
    E('sensor.f1_race_control', 'x', 'Dyrekcja wyścigu', {message: trackSt === 'YELLOW' ? 'ŻÓŁTA FLAGA W SEKTORZE 2 (OKR. ' + lapNo + ')' : 'ZESPÓŁ SĘDZIÓW: ZDARZENIE W ZAKRĘCIE 4 – BEZ DALSZYCH CZYNNOŚCI'});
    E('sensor.f1_investigations', 0, 'Kary', {under_investigation: [], penalties: [], no_further_action: []});
    E('sensor.f1_track_weather', 24, 'Pogoda toru', {air_temperature: 24.3, humidity: 52, rainfall: 0, track_temperature: 33.1});
    E('sensor.f1_team_radio', new Date().toISOString(), 'Radio zespołu', {driver_name: DRV[order[0]][0] + ' ' + DRV[order[0]][1].toUpperCase(), team_name: TEAMS[DRV[order[0]][2]][1], team_color: F1_TEAM_COL[TEAMS[DRV[order[0]][2]][0]]});
  }
  const F1_TEAM_COL = {mercedes: '#27f4d2', ferrari: '#e8002d', mclaren: '#ff8000', red_bull: '#3671c6', alpine: '#0093cc', aston_martin: '#229971', williams: '#64c4ff', haas: '#9a9ea3'};
  f1Live();
  setInterval(() => { lapNo = lapNo >= LAPS ? 3 : lapNo + 1; if (Math.random() < 0.15) { const i = 2 + Math.floor(Math.random() * 6); order.splice(i - 1, 2, order[i], order[i - 1]); } trackSt = lapNo % 11 === 0 ? 'YELLOW' : 'CLEAR'; f1Live(); D.set('sensor.f1_race_lap_count', lapNo, {}); }, 25000);

  /* ====================== termostaty i przeplyw energii (symulacja) ====================== */
  const CLM = {};
  function climate(id, name, cur, tgt, mode) {
    CLM[id] = {cur, tgt, mode, preset: 'none'}; clFix(id);
  }
  function clFix(id) {
    const c = CLM[id], act = c.mode === 'off' ? 'off' : (c.cur < c.tgt - 0.3 ? 'heating' : 'idle');
    E(id, c.mode, CLN[id], {hvac_modes: ['heat', 'off'], hvac_action: act, current_temperature: Math.round(c.cur * 10) / 10, temperature: c.tgt, min_temp: 7, max_temp: 30, target_temp_step: 0.5, preset_modes: ['none', 'away', 'comfort', 'eco', 'sleep'], preset_mode: c.preset, supported_features: 401});
  }
  const CLN = {'climate.demo_termostat_salon': 'Salon', 'climate.demo_termostat_ola': 'Ola', 'climate.demo_termostat_kuba': 'Kuba'};
  climate('climate.demo_termostat_salon', 'Salon', 21.2, 22, 'heat'); climate('climate.demo_termostat_ola', 'Ola', 20.1, 21, 'heat'); climate('climate.demo_termostat_kuba', 'Kuba', 19.4, 19, 'heat');
  const PRE = {comfort: 21.5, eco: 18, away: 15.5, sleep: 18.5};
  X.svc.push((domain, service, data, ids) => {
    if (domain !== 'climate') return false;
    ids.forEach((id) => { const c = CLM[id]; if (!c) return;
      if (service === 'set_temperature') { c.tgt = +data.temperature; c.preset = 'none'; } else if (service === 'set_hvac_mode') c.mode = data.hvac_mode; else if (service === 'set_preset_mode') { c.preset = data.preset_mode; if (PRE[c.preset]) c.tgt = PRE[c.preset]; }
      clFix(id); D.set(id, ST(id).state, {}); });
    return true;
  });
  setInterval(() => { Object.keys(CLM).forEach((id) => { const c = CLM[id], heating = c.mode !== 'off' && c.cur < c.tgt - 0.3; c.cur += heating ? 0.12 : -0.03; c.cur = Math.max(16, Math.min(27, c.cur)); clFix(id); D.set(id, ST(id).state, {}); }); }, 8000);
  /* energia: wartosci zalezne od pory dnia; w demo zawsze "dzien", zeby przeplyw byl widoczny */
  function energy() {
    const t = Date.now() / 1000, pv = Math.max(0, Math.round(3600 + 1800 * Math.sin(t / 40) + 500 * Math.sin(t / 9))), home = Math.round(980 + 520 * Math.sin(t / 25 + 1) + 160 * Math.sin(t / 7));
    let bat = Math.max(-3000, Math.min(3000, pv - home)); const soc = Math.round(58 + 22 * Math.sin(t / 120)); if (soc > 94 && bat > 0) bat = 0;
    const grid = home + bat - pv, W = (id, n, v, dc) => E(id, v, n, {unit_of_measurement: 'W', device_class: 'power', state_class: 'measurement'});
    W('sensor.demo_moc_pv', 'Produkcja PV', pv); W('sensor.demo_moc_dom', 'Zużycie domu', home); W('sensor.demo_moc_bateria', 'Moc baterii', bat); W('sensor.demo_moc_siec', 'Moc sieci', grid);
    E('sensor.demo_bateria_soc', soc, 'Bateria', {unit_of_measurement: '%', device_class: 'battery'});
    [['sensor.demo_pv_dzis', 'Produkcja PV dziś', 14.6], ['sensor.demo_dom_dzis', 'Zużycie domu dziś', 9.8], ['sensor.demo_siec_pobor_dzis', 'Pobór z sieci dziś', 1.7], ['sensor.demo_siec_oddanie_dzis', 'Oddanie do sieci dziś', 6.2]].forEach((x) => E(x[0], x[2], x[1], {unit_of_measurement: 'kWh', device_class: 'energy'}));
  }
  energy(); setInterval(() => { energy(); D.set('sensor.demo_moc_pv', ST('sensor.demo_moc_pv').state, {}); }, 4000);

  /* ====================== 7. paliwa, pralka ====================== */
  [['on', 6.12, 6.18], ['pb95', 5.94, 5.91], ['lpg', 2.89, 2.89]].forEach((x) => { E('sensor.demo_paliwo_' + x[0], x[1], 'Cena ' + x[0], {unit_of_measurement: 'PLN/l'}); E('sensor.demo_paliwo_' + x[0] + '_wczoraj', x[2], 'Cena ' + x[0] + ' wczoraj', {unit_of_measurement: 'PLN/l'}); });
  E('sensor.demo_pralka_status', 'washing', 'Pralka – status'); E('sensor.demo_pralka_koniec', new Date(Date.now() + 47 * MIN).toISOString(), 'Pralka – koniec', {device_class: 'timestamp'});
  const scn0 = D.scenario;
  D.scenario = (name) => {
    scn0(name);
    if (name === 'warn' || name === 'alarm') { D.set('sensor.demo_pralka_status', 'end', {}); D.set('sensor.demo_pralka_koniec', new Date(Date.now() - 20 * MIN).toISOString(), {}); }
    else { D.set('sensor.demo_pralka_status', 'washing', {}); D.set('sensor.demo_pralka_koniec', new Date(Date.now() + 47 * MIN).toISOString(), {}); }
    window.__jarvisEvents = buildEvents();
  };

  /* ====================== 8. asystent (zmyślony, prosta logika) ====================== */
  const LIGHTS = [['salon', ['light.demo_salon_led', 'light.demo_salon_lampa'], 'w salonie'], ['kuchni', ['light.demo_kuchnia_led'], 'w kuchni'], ['kuchnia', ['light.demo_kuchnia_led'], 'w kuchni'], ['ol', ['light.demo_ola_lampa'], 'w pokoju Oli'], ['kub', ['light.demo_kuba_lampa'], 'w pokoju Kuby']];
  const num = (e) => { const o = ST(e); return o ? parseFloat(o.state) : NaN; };
  const fmt = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  function reply(t) {
    t = String(t || '').toLowerCase(); const on = /włącz|zapal/.test(t), off = /wyłącz|zgaś|zgas/.test(t);
    if ((on || off) && /świat|swiat|lamp|led|oświetl/.test(t)) {
      const hit = LIGHTS.find((l) => t.indexOf(l[0]) >= 0); const list = hit ? hit[1] : /wszystk/.test(t) ? ['light.demo_salon_led', 'light.demo_salon_lampa', 'light.demo_kuchnia_led', 'light.demo_ola_lampa', 'light.demo_kuba_lampa'] : null;
      if (!list) return 'W którym pomieszczeniu? Mogę sterować światłem w salonie, kuchni, u Oli i u Kuby.';
      D.call('light', on ? 'turn_on' : 'turn_off', {entity_id: list}); return (on ? 'Włączam' : 'Wyłączam') + ' światło ' + (hit ? hit[2] + '.' : 'we wszystkich pokojach.');
    }
    if (/temperatur|ciepł|zimno|stopni/.test(t)) { const hit = [['salon', 'sensor.demo_salon_t'], ['kuchni', 'sensor.demo_kuchnia_t'], ['ol', 'sensor.demo_ola_t'], ['kub', 'sensor.demo_kuba_t'], ['łazien', 'sensor.demo_lazienka_t'], ['zewn', 'sensor.demo_out_t'], ['dworze', 'sensor.demo_out_t']].find((x) => t.indexOf(x[0]) >= 0); return hit ? 'Temperatura: ' + fmt(num(hit[1])) + ' °C.' : 'W salonie jest ' + fmt(num('sensor.demo_salon_t')) + ' °C, na zewnątrz ' + fmt(num('sensor.demo_out_t')) + ' °C.'; }
    if (/pogod|deszcz|słońce|slonce/.test(t)) return 'Na zewnątrz ' + fmt(num('sensor.demo_out_t')) + ' °C, częściowe zachmurzenie, wiatr 14 km/h. Wieczorem możliwy przelotny deszcz.';
    if (/która|godzin|czas/.test(t)) return 'Jest ' + two(new Date().getHours()) + ':' + two(new Date().getMinutes()) + '.';
    if (/radio|muzyk/.test(t)) { radioPlay(['media_player.demo_glosnik_salon'], ST_RADIO[0]); return 'Włączam Radio Zefir w salonie.'; }
    if (/pralk/.test(t)) return ST('sensor.demo_pralka_status').state === 'end' ? 'Pranie jest zakończone, czeka na wyjęcie.' : 'Pralka pracuje, do końca cyklu zostało około 47 minut.';
    if (/kalendarz|dzisiaj|dziś|plan/.test(t)) return 'Dziś o 17:00 basen, a jutro o 9:00 wizyta u lekarza.';
    if (/dzień dobry|cześć|czesc|hej/.test(t)) return 'Cześć! Jestem asystentem z dema Aurora Pulse. Zapytaj o temperaturę, pogodę, światła, radio albo pralkę.';
    return 'To tylko demo asystenta, więc znam kilka poleceń: „włącz światło w salonie”, „jaka jest temperatura w kuchni”, „jaka pogoda”, „włącz radio”, „co z pralką”.';
  }
  ['tab10', 'tablet_mobilny', 'telefon'].forEach((k) => E('assist_satellite.' + k, 'idle', 'Asystent – ' + k));
  X.ws.push((m) => m.type === 'assist_pipeline/pipeline/list' ? {pipelines: [{id: 'demo', name: 'Asystent demo'}], preferred_pipeline: 'demo'} : undefined);
  X.sub.push((cb, msg) => {
    if (!msg || msg.type !== 'assist_pipeline/run') return undefined;
    setTimeout(() => { const sp = reply(msg.input && msg.input.text); cb({type: 'intent-end', data: {intent_output: {conversation_id: 'demo-conv', response: {speech: {plain: {speech: sp}}}}}}); cb({type: 'run-end'}); }, 650);
    return () => {};
  });
})();
