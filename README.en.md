# Bug Avcısı: İstanbul (Bug Hunter: Istanbul)

*[Türkçe](README.md) | English*

An original browser platformer starring a computer-engineer hero, set in Istanbul over a single day and night. It starts in the morning among the office towers of Maslak, drops down to Karaköy at noon and rides the historic Tünel funicular up to Beyoğlu, reaches the Üsküdar shore at sunset and the hill of Eyüp at midnight, and returns home to Ümraniye at dawn. Reach the **DEPLOY** terminal at the end of each level and beat the boss at the end of each world.

**▶ Play:** https://hamikumbasar.github.io/bug-avcisi/ · **Android APK:** [latest release](https://github.com/hamikumbasar/bug-avcisi/releases/latest)

No installation needed: plain HTML, CSS and JavaScript. All art, music and levels were made for this project. The art is cartoon-style vector graphics drawn at the screen's native resolution, so it looks smooth from phones to 4K. Istanbul is shown as a living city — glass towers, office floors, hardware shops, ferry piers, industrial estates, the Maiden's Tower, the Bosphorus Bridge, the metrobüs, Marmaray, trams and dolmuş minibuses. Even the moon in the sky is drawn the way it looks from Istanbul on the day you play.

## Story

The game tells a story without words. The hero is a young developer from Ümraniye who has spent the whole night on a deploy. Istanbul is pictured as a huge system of old and new layers running on top of each other: **above** is today's city (Maslak, Şişli, Ataşehir, the bridge, Çamlıca); **below** is old Istanbul (Tünel, Üsküdar, the Basilica Cistern, Eyüp, Şile, the industrial estates). At the end of each world the hero looks up from the screen a little more and notices one of the people who keep the city running — the window cleaner, the Tünel operator, the ferry deckhand, the night-shift lathe operator, the baker at dawn. Short silent cutscenes tell this through light, composition and city sounds, with a lighting language inspired by Edward Hopper.

## Worlds

12 worlds of 3 levels each (36 levels), all designed by hand. Every world has its own mechanics, which are introduced, developed, twisted and finally tested. Eleven worlds end with a boss; Eyüp is the quiet one with no enemies, timer or music on its final hill.

| World | Place | Time | Boss |
|---|---|---|---|
| 1 | Maslak | morning | King Bug |
| 2 | Tünel (Karaköy, 1875) | noon | Deadlock |
| 3 | Şişli | afternoon → evening | Spam Queen |
| 4 | Üsküdar | sunset | Packet Loss |
| 5 | Ataşehir | night | Ransomware |
| 6 | Basilica Cistern | underground | Memory Leak |
| 7 | Eyüp | midnight | — |
| 8 | Bosphorus Bridge | after midnight | DDoS Cloud |
| 9 | Şile | after midnight | Infinite Loop |
| 10 | Industrial estates (Dudullu) | before dawn | Spaghetti Code |
| 11 | Çamlıca | before dawn | Blue Screen |
| 12 | Ümraniye | dawn → morning | Technical Debt |

Each level has three hidden gold gears, a secret route that comes out of the world's own mechanic, and several checkpoints. Twelve levels include a **bonus ride** on a real Istanbul vehicle — metrobüs, the F2 funicular, the M2 metro, Marmaray under the Bosphorus, the T1 tram, a cable car, a dolmuş, a taxi and a glass elevator — each with its own route and sounds. A memento from each world is collected and saved across sessions.

## Controls

| Key | Action |
|---|---|
| ← → (or A D) | walk |
| Z, Space or ↑ | jump (hold for higher) |
| X or Shift | run; throw `{ }` code when you have the laptop |
| ↓ | drop through thin platforms; board a vehicle at a stop |
| P / Esc | pause |
| M | sound on / off |
| N | music: original / alternative |
| K | use phone as controller |
| F | full screen |

Gamepads (Xbox, PlayStation), touch controls, a phone-as-controller mode (QR pairing over WebRTC) and my DIY Arduino controller ([wiring and code](https://github.com/hamikumbasar/blok-kirma/tree/main/arduino/kumanda), via Web Serial) are all supported. Add `?tv` to the URL for full-screen TV play.

## Development

```
python3 -m http.server      # then open http://localhost:8000
node tests/core.test.js     # physics, blocks, enemies, items, rides, flow, 11 bosses
node tests/levels.test.js   # every one of the 36 levels is completable with the real jump physics
node tests/moon.test.js     # moon phase, tilt and altitude against known values
python3 tools/bolumler.py   # regenerate the levels (src/levels.js)
```

- `src/core.js` — game rules, independent of rendering, tested in Node
- `src/levels.js` — the 36 levels, generated deterministically by `tools/bolumler.py`
- `src/moon.js` — today's moon as seen from Istanbul (SunCalc)
- `src/art.js`, `src/scenes.js`, `src/places.js`, `src/places2.js` — vector art, Istanbul backgrounds and the lighting system that redraws a scene at another time of day
- `src/rides.js`, `tools/binisler.py` — bonus rides
- `src/story.js` — wordless story cutscenes
- `src/audio.js` — synthesized effects, city ambience and original chiptune music
- `src/main.js` — screens, camera, HUD, map, input
- `mobil/`, `src/app.js` — Android app via [Capacitor](https://capacitorjs.com/)

On every push to `main`, GitHub Actions runs the three test suites, deploys the site to GitHub Pages and builds the Android APK into [Releases](https://github.com/hamikumbasar/bug-avcisi/releases/latest). Versions and the development roadmap are documented in the [Turkish README](README.md).

Built with AI-assisted development (Claude).

## License

Code is MIT licensed (`LICENSE`). The Fredoka font is under the SIL Open Font License. PeerJS and qrcode-generator are MIT licensed; SunCalc 1.9.0 is BSD-2-Clause. Tracks in the alternative soundtrack come from OpenGameArt.org under their own licenses (CC0 or CC-BY 3.0 / 4.0) and are not covered by the MIT license; credits are in `src/muzik/KAYNAKLAR.md`.
