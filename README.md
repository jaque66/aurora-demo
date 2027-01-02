# Aurora One – interaktywne demo / interactive demo

[![demo](https://img.shields.io/badge/demo-online-brightgreen)](https://jaque66.github.io/aurora-demo/) [![Aurora One](https://img.shields.io/github/v/release/jaque66/aurora-one?label=Aurora%20One&color=7aa8ff)](https://github.com/jaque66/aurora-one)

**▶ Demo online / Live demo: https://jaque66.github.io/aurora-demo/** · [English](https://jaque66.github.io/aurora-demo/?lang=en)

**PL** – Pełnoekranowy dashboard **Aurora One** dla Home Assistanta, który działa w całości w przeglądarce, na **zmyślonym domu**: osiem pomieszczeń, około 70 urządzeń i czteroosobowa rodzina. Światła, rolety, termostaty, sceny i robot reagują na dotyk. Demo nie łączy się z żadnym Home Assistantem i nie zapisuje niczego na urządzeniu – odświeżenie strony zaczyna od nowa.

**EN** – A full-screen **Aurora One** dashboard for Home Assistant that runs entirely in your browser on a **made-up house**: eight rooms, about 70 devices and a family of four. Lights, blinds, thermostats, scenes and the vacuum react to taps. The demo does not connect to any Home Assistant and stores nothing on your device – reloading the page starts over.

## Co wypróbować / What to try
| PL | EN |
|---|---|
| Światła, sceny i rolety na ekranie głównym; przytrzymaj kafelek, aby otworzyć okno urządzenia | Lights, scenes and blinds on the home screen; hold a tile to open the device window |
| Pokoje i widoki z menu: Kamery (ruchome rysunki), Osoby z mapą, Energia, Sport, Automatyzacje, Urządzenia, System (aktualizacje, kopie, restart), Szkoła, Zadania | Rooms and views from the menu: Cameras (animated drawings), People with a map, Energy, Sport, Automations, Devices, System (updates, backups, restart), School, Chores |
| **Ustawienia → Motyw**: Pulse, Studio, Material You, Zima, Święta albo własne kolory | **Settings → Theme**: Pulse, Studio, Material You, Winter, Holidays or your own colours |
| **Ustawienia → Domownicy**: własne menu, dock i strona startowa dla każdego konta, „Zobacz jako ta osoba” | **Settings → Household**: own menu, dock and start page for every account, “View as this person” |
| **Urządzenia**: nowy czujnik okna czeka na nazwę i pokój; **System → Ustawienia HA**: skróty do stron Home Assistanta | **Devices**: a new window sensor waits for a name and a room; **System → HA settings**: shortcuts to Home Assistant pages |
| **Edytuj**: przesuń, dodaj lub usuń kafelek, osobno dla telefonu, tabletu i komputera | **Edit**: move, add or remove tiles, separately for phone, tablet and desktop |
| Przycisk **DEMO** przy krawędzi ekranu: wygaszacz, ekran dziecka, telefon dziecka z Aurora Guard, stan domu (spokój, uwagi, alarm), język | The **DEMO** button at the screen edge: screensaver, child's screen, child's phone with Aurora Guard, house state (all good, warnings, alarm), language |

Demo nie odtwarza radia ani filmów, a przyciski otwierające strony Home Assistanta tylko o tym informują. / The demo plays no radio or video, and buttons that open Home Assistant pages only say so.

## Adres / URL parameters
`?lang=pl|en` · `?motif=pulse|studio|material` · `?dark=dark|light` · `?widok=kamery` (od razu widok / open a view) · `?ekran=wygaszacz|ola|kuba` · `?lite` (bez animacji / no animations) · `?czysto` (bez przycisku DEMO / no DEMO button) · `?h=18:30` (stała pora dnia / fixed time of day)

## Jak to działa / How it works
`assets/aurora-one-card.js` to prawdziwa karta z wydania Aurora One, bez zmian. Zamiast Home Assistanta dostaje sztuczny obiekt `hass`: stany i usługi (`js/demo-hass.js`), dom (`js/demo-big.js`), szkoła, multimedia i F1 (`js/demo-data.js`), kamery, osoby, automatyzacje, sport i energia (`js/demo-one.js`), System i Domownicy (`js/demo-system.js`), angielskie nazwy (`js/demo-i18n.js`). / The card is the unmodified Aurora One release; the files in `js/` provide a fake `hass` object with invented data.

Lokalnie / locally: `python3 -m http.server` i/and `http://localhost:8000/`.

## Powiązane projekty / Related
- [Aurora One](https://github.com/jaque66/aurora-one) – dashboard dla Home Assistanta / Home Assistant dashboard
- [Radio Aurora](https://github.com/jaque66/ha-radio-pl) – radio dla Home Assistanta / radio for Home Assistant
- [Aurora Guard](https://github.com/jaque66/aurora-guard) – aplikacja Android / Android app

## Licencja / License
MIT (kod). Ikony: [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache-2.0) – `js/mdi-bundle.js`.
