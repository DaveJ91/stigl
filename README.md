<p align="center">
  <img src="public/art/ui/stigl-logo-crest.webp" alt="Stigl — Bad Tölz Lüftlmalerei Floral Crest" width="290" />
</p>

<h1 align="center">Stigl — Das tägliche Bayern- &amp; Alpen-Quiz</h1>

<p align="center">
  <strong>7 tägliche Etappen durch München, Oberbayern, Allgäu &amp; die Alpen</strong><br />
  <a href="https://davej91.github.io/stigl/"><strong>Live spielen (GitHub Pages) ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://davej91.github.io/oberbayern-ui/"><strong>Design-System: OberbayernUI ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://davej91.github.io/trocha/"><strong>Kolumbien-Edition: Trocha ↗</strong></a>
</p>

---

![Stigl — Startseite mit Heinrich-Berann-Alpenpanorama](docs/screenshots/stigl-landing.png)

**Stigl** *(bairisch für den hölzernen Überstieg über einen Almzaun)* ist ein zweisprachiges (`DE | EN`) tägliches Seltenheits-Quiz für **München, Oberbayern, das Fünfseenland, das Allgäu bis zum Bodensee, Augsburg, den Chiemgau und das Berchtesgadener Land** — inspiriert von [boreen.ie](https://boreen.ie).

Jede der **7 täglichen Etappen** hat dutzende gültige Antworten. Entscheidend ist nicht nur, richtig zu liegen — sondern die **seltenste gültige Antwort** zu finden, um auf einer handgemalten **Heinrich-Berann-Panoramakarte** möglichst weit durch Südbayern zu wandern.

![Stigl — Etappe 1: Oberbayern-See & Bootshaus mit Lüftlmalerei-Eingabefeld](docs/screenshots/stigl-stage1-lake.png)

![Stigl — Etappe 2: Wanderweg-Fortschritt & Allgäuer Bauernhof](docs/screenshots/stigl-gameplay-stage2.png)

---

## Highlights & Design-Sprache (*OberbayernUI*)

- **21 kuratierte Touren (147 Fragen, 4.322 geprüfte Antworten) + Zufalls-Mix:** Von allen 96 Münchner U-Bahn-Stationen, Seen, Gipfeln, Biergärten & Dialekt bis zu Pausenhof-Nostalgie und Bayern-Alltag — umschaltbar zwischen **Deutsch (`DE`)** und **Englisch (`EN`)** *(bayerische Ortsnamen bleiben immer auf Deutsch, Antworten werden auf Deutsch und Englisch erkannt)*.
- **Heinrich-Berann-Panoramakarte & 22 Entdecker-POIs:** Interaktive Leaflet-Karte mit geo-referenziertem handgemaltem Südbayern-Panorama (umschaltbar zwischen **Berann-Panorama**, **Alpen-Topo** und **Wanderkarte**), 60fps-Straßengleiten und 22 anklickbaren Landschafts-Postkarten.
- **Bad Tölzer *Lüftlmalerei* & 7 rotierende Landschafts-Aquarelle:** Jede Etappe zeigt ein eigenes, nahtlos in das Büttenpapier ausblendendes Aquarell (*Oberbayern-See, Bergwald & Stigl, Almhütte, Dorf & Maibaum, Bauernhof & Heustadl, Gipfelkreuz & Steinadler, Almweide & Kühe*) mit sanfter Alpenbrise-Animation (`prefers-reduced-motion`-konform).
- **Hängende Messing-Kuhglocke & *Gipfel-Boost*:** 25-Sekunden-Timer (oder *Gemütlich-Modus*) mit echt synthetisiertem Web-Audio-Kuhglockenklang, **1× Kompass-Tipp** und **1× Risiko-Gipfel-Boost (+50 % km ab Mankei)**.
- **Bilingualer Fuzzy-Matcher:** Erkennt Umlaute (`ä/ö/ü ↔ ae/oe/ue ↔ a/o/u`), `ß ↔ ss`, Präfixe (*Bad, Schloss, Kloster, St., U-Bahnhof*), bairische & englische Aliase (*Minga, Oachkatzl, Pretzel, Lake Tegernsee*) und realistische Tippfehler.
- **Gipfelbuch, Ränge & Trophäen:** Bergsteiger-Ränge (*Flachlandtiroler → Steinadler-Legende*), 8 Trophäen, lokale Streaks (`localStorage`) und spoilerfreie WhatsApp-Teilen-Karte.

---

## Wildtiere & Seltenheitsstufen (max. 350 km)

| Stufe | Wildtier | Distanz | Bedeutung |
|---:|---|---:|---|
| 0 | 🌫️ **Verlaufen** | `0 km` | Zeit abgelaufen / übersprungen |
| 1 | 🐦 **Spatz** | `+5 km` | Sehr häufiger Klassiker |
| 2 | 🐿️ **Oachkatzl** | `+12 km` | Beliebte Antwort |
| 3 | 🦊 **Rotfuchs** | `+20 km` | Solides Mittelfeld |
| 4 | 🦫 **Mankei** *(Alpenmurmeltier)* | `+28 km` | Seltene Antwort |
| 5 | 🐐 **Gams** *(Gämse)* | `+38 km` | Sehr seltener Kenner-Tipp |
| 6 | 🦅 **Steinadler** | `+50 km` | Ultra-seltene Rarität |
| Bonus | 🦌 **Wolpertinger** | Trophäe | Ab `260+ km` oder `3× Steinadler` in einer Tour |

---

## Echte Südbayern-Routen (1:1 Karte)

1. **Deutsche Alpenstraße (350 km):** Lindau (Bodensee) → Oberstdorf (Allgäu) → Füssen & Neuschwanstein → Garmisch & Zugspitze → Kochelsee · Bad Tölz · Tegernsee → Chiemsee → Königssee & Watzmann
2. **Augsburg → Seen → Königssee (350 km):** Augsburg → Herrsching (Ammersee) & Weilheim → Starnberg & München → Bad Tölz & Tegernsee → Schliersee & Rosenheim → Chiemsee → Königssee
3. **Münchner Oberbayern-Runde (350 km):** München → Starnberg & Herrsching → Weilheim & Garmisch → Walchensee & Kochelsee → Bad Tölz · Tegernsee · Schliersee → Chiemsee → Königssee

---

## Tech Stack & Qualitätssicherung

- **Framework:** Next.js 15 (App Router, Static Export) + React 19 + TypeScript
- **Design-System:** [OberbayernUI](https://github.com/DaveJ91/oberbayern-ui) + Tailwind CSS v4 (`Fraunces`, `DM Sans`, `Roboto`, `Roboto Mono`)
- **Karte:** Leaflet mit geo-referenziertem Heinrich-Berann-Panorama, OpenTopoMap & CyclOSM (ohne API-Key)
- **Tests:** Node Test Runner + `tsx` — **13/13 Tests**, inkl. vollständiger QA-Prüfung aller **4.322 Antworten & Aliase** quer über alle 147 Fragen (0 Kollisionen)
- **Deployment:** Automatischer Static-Export über GitHub Actions auf GitHub Pages

---

## Lokal starten & testen

```bash
npm install
npm test          # Fuzzy-Matcher + 147-Fragen- & 4.322-Antworten-QA
npm run dev       # http://localhost:3000
NEXT_PUBLIC_BASE_PATH=/stigl npm run build
```

---

## Lizenz

MIT
