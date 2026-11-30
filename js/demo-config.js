/* Konfiguracja demonstracyjnego dashboardu Aurora Pulse (zmyślony dom: salon, kuchnia, pokoje Oli i Kuby, łazienka, przedpokój). */
window.DEMO_CFG = {
  rooms: [
    {id: 'salon', name: 'Salon', icon: 'mdi:sofa-outline', c: 'sky', climate: 'climate.demo_termostat_salon', occ: 'binary_sensor.demo_salon_occ', t: 'sensor.demo_salon_t', h: 'sensor.demo_salon_h', lux: 'sensor.demo_salon_lux', mp: ['media_player.demo_tv', 'media_player.demo_glosnik_salon'],
     dev: [['light.demo_salon_led', 'Taśma LED', 'mdi:led-strip-variant'], ['light.demo_salon_lampa', 'Lampa podłogowa', 'mdi:floor-lamp-outline']]},
    {id: 'kuchnia', name: 'Kuchnia', icon: 'mdi:chef-hat', c: 'peach', occ: 'binary_sensor.demo_kuchnia_occ', t: 'sensor.demo_kuchnia_t', h: 'sensor.demo_kuchnia_h', mp: ['media_player.demo_glosnik_kuchnia'],
     dev: [['light.demo_kuchnia_led', 'Blat', 'mdi:countertop-outline'], ['switch.demo_kuchnia_piec', 'Piec', 'mdi:stove']]},
    {id: 'ola', name: 'Ola', icon: 'mdi:flower-tulip-outline', c: 'rose', climate: 'climate.demo_termostat_ola', occ: 'binary_sensor.demo_ola_occ', t: 'sensor.demo_ola_t', h: 'sensor.demo_ola_h', mp: ['media_player.demo_glosnik_ola'],
     dev: [['light.demo_ola_lampa', 'Lampa', 'mdi:lamp-outline'], ['switch.demo_ola_biurko', 'Biurko', 'mdi:desk-lamp']]},
    {id: 'kuba', name: 'Kuba', icon: 'mdi:controller-classic-outline', c: 'sky', climate: 'climate.demo_termostat_kuba', occ: 'binary_sensor.demo_kuba_occ', t: 'sensor.demo_kuba_t', h: 'sensor.demo_kuba_h',
     dev: [['light.demo_kuba_lampa', 'Lampa', 'mdi:lamp-outline']]},
    {id: 'lazienka', name: 'Łazienka', icon: 'mdi:shower-head', c: 'aqua', occ: 'binary_sensor.demo_lazienka_occ', t: 'sensor.demo_lazienka_t', h: 'sensor.demo_lazienka_h', dev: []},
    {id: 'przedpokoj', name: 'Przedpokój', icon: 'mdi:door-open', c: 'butter', occ: 'binary_sensor.demo_przedpokoj_occ', t: 'sensor.demo_przedpokoj_t', h: 'sensor.demo_przedpokoj_h', lux: 'sensor.demo_przedpokoj_lux', door: 'binary_sensor.demo_door',
     dev: [['switch.demo_przedpokoj_lampa', 'Lampa', 'mdi:lamp-outline']]}
  ],
  energy: {grid: 'sensor.demo_moc_siec', solar: 'sensor.demo_moc_pv', battery: 'sensor.demo_moc_bateria', soc: 'sensor.demo_bateria_soc', home: 'sensor.demo_moc_dom', gridSign: 'import', batSign: 'charge', solarDay: 'sensor.demo_pv_dzis', homeDay: 'sensor.demo_dom_dzis', gridInDay: 'sensor.demo_siec_pobor_dzis', gridOutDay: 'sensor.demo_siec_oddanie_dzis'},
  out: {t: 'sensor.demo_out_t', h: 'sensor.demo_out_h', weather: 'weather.demo_pogoda'},
  pm: 'sensor.demo_pm25', purifier: 'fan.demo_oczyszczacz', fuel: [['ON', 'sensor.demo_paliwo_on', 'sensor.demo_paliwo_on_wczoraj'], ['PB95', 'sensor.demo_paliwo_pb95', 'sensor.demo_paliwo_pb95_wczoraj'], ['LPG', 'sensor.demo_paliwo_lpg', 'sensor.demo_paliwo_lpg_wczoraj']], cal: ['calendar.demo_rodzina'], calDays: 2,
  lightsOff: ['light.demo_salon_led', 'light.demo_salon_lampa', 'light.demo_kuchnia_led', 'light.demo_ola_lampa', 'light.demo_kuba_lampa', 'switch.demo_ola_biurko', 'switch.demo_kuchnia_piec', 'switch.demo_przedpokoj_lampa'],
  mute: '', wash: {status: 'sensor.demo_pralka_status', end: 'sensor.demo_pralka_koniec', idle: ['idle', 'off'], phase: {washing: 'Pranie', rinsing: 'Płukanie', spin: 'Wirowanie'}}, gas: 'binary_sensor.demo_gas', floodK: 'binary_sensor.demo_flood', floodL: '', alarm: 'select.demo_alarm', alarmSw: '', door: 'binary_sensor.demo_door',
  bats: ['sensor.demo_bat_drzwi', 'sensor.demo_bat_okno'],
  temps: [['SALON', 'sensor.demo_salon_t'], ['KUCHNIA', 'sensor.demo_kuchnia_t'], ['OLA', 'sensor.demo_ola_t'], ['KUBA', 'sensor.demo_kuba_t'], ['ŁAZIENKA', 'sensor.demo_lazienka_t']],
  hums: [['SALON', 'sensor.demo_salon_h'], ['KUCHNIA', 'sensor.demo_kuchnia_h'], ['OLA', 'sensor.demo_ola_h'], ['KUBA', 'sensor.demo_kuba_h'], ['ŁAZIENKA', 'sensor.demo_lazienka_h']],
  humMin: 35, humMax: 60, offline: [], events: [], f1: {on: true}, tab: {bat: '', chg: ''}, reminders: [], remSlots: [], remWarn: 3, order: [], hide: [], pipeline: '', warn: '',
  media: {active: '', radio: 'media_player.demo_glosnik_salon', tvs: [['media_player.demo_tv', 'Telewizor salon'], ['media_player.demo_dekoder', 'Dekoder 4K']]},
  tvHome: [['media_player.android_tv', 'Android TV', 'mdi:television'], ['media_player.dekoder_4k_multi', 'Dekoder 4K', 'mdi:set-top-box']],
  radioPlayers: ['media_player.demo_glosnik_salon', 'media_player.demo_glosnik_kuchnia', 'media_player.demo_glosnik_ola'],
  server: {nodes: [{name: 'Serwer domowy', status: 'binary_sensor.demo_srv_status', cpu: 'sensor.demo_srv_cpu', mem: 'sensor.demo_srv_mem'}],
    guests: [{name: 'Home Assistant', kind: 'maszyna wirtualna', status: 'sensor.demo_ha_status', cpu: 'sensor.demo_ha_cpu', mem: 'sensor.demo_ha_mem'}, {name: 'Serwer multimediów', kind: 'kontener', status: 'sensor.demo_media_status', cpu: 'sensor.demo_media_cpu', mem: 'sensor.demo_media_mem'},
      {name: 'Kopie zapasowe', kind: 'kontener', status: 'sensor.demo_kopie_status', cpu: 'sensor.demo_kopie_cpu', mem: 'sensor.demo_kopie_mem'}, {name: 'Filtr DNS', kind: 'kontener', status: 'sensor.demo_dns_status', cpu: 'sensor.demo_dns_cpu', mem: 'sensor.demo_dns_mem'}],
    storages: [{name: 'Dysk systemowy', usage: 'sensor.demo_dysk_sys'}, {name: 'Dysk danych', usage: 'sensor.demo_dysk_dane'}, {name: 'Dysk kopii zapasowych', usage: 'sensor.demo_dysk_kopie'}]},
  todo: {editors: ['Rodzic'], viewers: ['Rodzic']},
  guard: [{id: 'ola', name: 'Ola'}, {id: 'kuba', name: 'Kuba'}]
};
window.DEMO_KIDS = {
  ola: {type: 'custom:aurora-kid-card', name: 'Ola', theme: 'unicorn', todo: 'todo.zadania_ola', deny: ['Kuba'],
    devices: [{e: 'light.demo_ola_lampa', n: 'Lampa', icon: 'mdi:lamp-outline'}, {e: 'switch.demo_ola_biurko', n: 'Biurko', icon: 'mdi:desk-lamp'}],
    sensors: [{e: 'sensor.demo_ola_t', n: 'Temperatura', u: '°C'}, {e: 'sensor.demo_ola_h', n: 'Wilgotność', u: '%'}]},
  kuba: {type: 'custom:aurora-kid-card', name: 'Kuba', theme: 'gaming', todo: 'todo.zadania_kuba', deny: ['Ola'], weather: 'weather.demo_pogoda', wTemp: 'sensor.demo_out_t', wHum: 'sensor.demo_out_h', presence: 'binary_sensor.demo_kuba_occ',
    devices: [{e: 'light.demo_kuba_lampa', n: 'Lampa', icon: 'mdi:lamp-outline'}],
    sensors: [{e: 'sensor.demo_kuba_t', n: 'Temperatura', u: '°C'}, {e: 'sensor.demo_kuba_h', n: 'Wilgotność', u: '%'}]},
  view: {type: 'custom:aurora-kid-card', mode: 'view', theme: 'gaming', children: [{name: 'Ola', theme: 'unicorn', todo: 'todo.zadania_ola'}, {name: 'Kuba', theme: 'gaming', todo: 'todo.zadania_kuba'}]}
};
