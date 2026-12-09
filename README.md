# Aurora – interaktywne demo / interactive demo

[![demo](https://img.shields.io/badge/demo-online-brightgreen)](https://jaque66.github.io/aurora-demo/) ![Aurora Manager](https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjaque66%2Fdashboard-aurora-manager%2Fmain%2Faurora_manager%2Fconfig.yaml&query=%24.version&label=Aurora%20Manager&color=0078b8)

**▶ Demo online / Live demo: https://jaque66.github.io/aurora-demo/**

**PL** – Interaktywne demo projektu **Aurora**: dashboardu *Aurora Pulse* dla Home Assistanta, widoków dla dzieci (z akceptacją zadań przez rodzica) oraz aplikacji rodzicielskiej *Aurora Guard*. Demo działa w całości w przeglądarce, na **sztucznym domu** (rodzina Ola i Kuba, wymyślone urządzenia i współrzędne) – nie łączy się z żadnym prawdziwym Home Assistantem i nie wysyła żadnych danych.

**EN** – Interactive demo of the **Aurora** project: the *Aurora Pulse* dashboard for Home Assistant, kids' dashboards (tasks with parent approval) and the *Aurora Guard* parental-control app. It runs entirely in the browser on a **made-up home** (a fictional family, invented devices and coordinates). It does not connect to a real Home Assistant and sends no data anywhere.

## Co zobaczysz / What you can try
- **Pulse · tablet / telefon** – ekran główny, Puls domu (wstęga zamieniająca się w znak statusu), pokoje z wykresami 24 h, światła, kalendarz, pogoda, klimat, zadania oraz wszystkie widoki z menu: **Szkoła** (wymyśleni uczniowie: oceny, plan, sprawdziany, frekwencja, wiadomości), **Multimedia**, **Radio** (wymyślone stacje), **Program TV** (wymyślone kanały), **Historia**, **Serwer**, **Formuła 1** (wymyślone zespoły), **Asystent** (proste polecenia) i **Aurora Guard**; ~10 motywów (Matrix, Jarvis, Vice City, Hologram, Strumienie, **Tech 3D**…).
- **Aurora Studio** (sekcja „Duży dom”, przełącznik *Pulse / Studio*) – jasne lub ciemne karty, ekran z kafelków, widoki, okna szczegółów i odtwarzacz; ten sam sztuczny dom. *EN: the Studio style on the same made-up home.*
- **Aurora Guard** – widok rodzica (blokady, limity czasu, statystyki z historią, lokalizacja, „znajdź telefon”, wiadomość na ekran) połączony z symulowanym telefonem dziecka: prośba o więcej czasu → akceptacja w Pulse.
- **Stan domu w podglądzie** – przełącznik nad zakładkami: ✔ Wszystko OK, ⚠ Uwagi (słabe baterie, wilgoć, chłód, zły PM2.5, otwarte drzwi), 🚨 Alarm (gaz, zalanie, syrena). Wszystkie ramki reagują razem.
- **Manager i moduły** – dashboard podstawowy oraz moduły opcjonalne (Zadania, Aurora Guard, Formuła 1, Radio, Program TV) z notatkami o wymaganiach; zaznaczenie modułu zmienia menu „Więcej” w podglądzie.
- **Dla dzieci** – dashboardy Oli (jednorożec) i Kuby (gamingowy): zadania czekające na akceptację, kolor i jasność lamp, pogoda, czujnik obecności.

## Uruchomienie / Run
Strona jest statyczna (GitHub Pages). Lokalnie: `python3 -m http.server` w tym katalogu i otwórz `http://localhost:8000/`.

## Jak to działa / How it works
Karty (`assets/*.js`) to prawdziwe karty projektu, uruchomione na sztucznym obiekcie `hass` (`js/demo-hass.js`: stany, usługi, kalendarz, prognoza, zadania, Aurora Guard). Ramki demo synchronizują się przez `BroadcastChannel`. Dane dla widoków dodatkowych (szkoła, multimedia, radio, historia, serwer, F1, asystent, wykresy) generuje `js/demo-data.js`, a uproszczony „Program TV” – `js/demo-tv.js`; wszystko jest zmyślone. Konfiguracja domu: `js/demo-config.js`.

## Powiązane projekty / Related
- [Aurora Manager](https://github.com/jaque66/dashboard-aurora-manager) – dodatek do Home Assistanta do tworzenia dashboardów
- [Aurora Guard](https://github.com/jaque66/aurora-guard) – aplikacja Android

## Licencja / License
MIT (kod). Ikony: [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache-2.0) – w `js/mdi-bundle.js`.
