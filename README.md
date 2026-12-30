# Stigl — Das tägliche Bayern- & Alpen-Quiz

**Live spielen:** [davej91.github.io/stigl](https://davej91.github.io/stigl/)

![Stigl Alpenland Scenery](public/art/hero-alpenland.jpg)

**Stigl** *(bairisch für den hölzernen Überstieg über einen Almzaun)* ist ein tägliches Seltenheits-Quiz für **München, Oberbayern, das Allgäu bis zum Bodensee, Augsburg und das österreichische Alpen-Grenzland** — inspiriert von [boreen.ie](https://boreen.ie).

Jede der **7 täglichen Etappen** hat viele richtige Antworten. Entscheidend ist nicht nur, richtig zu liegen — sondern die **seltenste gültige Antwort** zu finden, um möglichst weit auf der echten Südbayern-Karte voranzukommen.

---

## Spielprinzip

- **7 Etappen pro Tag:** 1 Frage aus jedem der 7 Themenfelder (*München & Stadtteile*, *Seen, Gipfel & Almen*, *Orte, Schlösser & Regionen*, *Biergärten, Brauereien & Wirtshaus*, *Dialekt, Brauchtum & Feste*, *Sport, Berge & Vereine*, *Film, Musik & Alltag*).
- **25 Sekunden oder Gemütlich-Modus:** Freitext-Eingabe mit 25-Sekunden-Timer oder entspanntem *Gemütlich-Modus* ohne Zeitdruck.
- **Erster Treffer zählt, Fehlversuche kosten nix:** Tippe so oft du willst, bis eine gültige Antwort einloggt.
- **Deutsch- & Bairisch-Toleranz:** Automatische Normalisierung von Umlauten (`ä/ö/ü ↔ ae/oe/ue ↔ a/o/u`), `ß ↔ ss`, Präfixen (*Bad, Schloss, Kloster, St.*), Dialekt-Aliasen (*Minga, Oachkatzl, Kini*) und Tippfehlern.
- **14-Tage-Archiv & Gipfelbuch:** 98 handverlesene Fragen mit *Wusstest du?*-Fakten, lokalen Streaks (`localStorage`) und spoilerfreier WhatsApp-Teilen-Karte.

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

Die interaktive Leaflet-Karte (umschaltbar zwischen **Atlas / National Geographic**, **Alpen-Topo / OpenTopoMap** und **Wanderkarte / CyclOSM**, mit echtem `km`-Maßstab, illustrierten Bayern-Wahrzeichen und Regionen-Zoom) folgt realen Straßenverläufen über 3 Routen:

1. **Deutsche Alpenstraße (350 km):** Lindau (Bodensee) → Oberstdorf (Allgäu) → Füssen & Neuschwanstein → Garmisch & Zugspitze → Kochelsee · Bad Tölz · Tegernsee → Chiemsee → Königssee & Watzmann
2. **Augsburg → Seen → Königssee (350 km):** Augsburg → Herrsching (Ammersee) & Weilheim → Starnberg & München → Bad Tölz & Tegernsee → Schliersee & Rosenheim → Chiemsee → Königssee
3. **Münchner Oberbayern-Runde (350 km):** München → Starnberg & Herrsching → Weilheim & Garmisch → Walchensee & Kochelsee → Bad Tölz · Tegernsee · Schliersee → Chiemsee → Königssee

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Static Export) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (Bavarian *Weiß-Blau* Designsystem mit *Rauten*-Muster)
- **Karte:** Leaflet mit OpenTopoMap & OpenStreetMap.de (ohne API-Key)
- **Tests:** Node Test Runner + `tsx` (Unit-Tests für Fuzzy-Matcher & 14-Tage-Datenbankvalidierung)
- **Deployment:** Automatischer Static-Export über GitHub Actions auf GitHub Pages

---

## Lokal starten

```bash
npm install
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000) im Browser.

### Tests & Static Export

```bash
# Fuzzy-Matcher + 14-Tage-Quizbank validieren
npm test

# Statischen Export lokal bauen (optional mit GitHub-Pages-Basispfad)
NEXT_PUBLIC_BASE_PATH=/stigl npm run build
```

---

## Projektstruktur

```text
src/
├── app/                 # Next.js App Router (Layout, Global Styles, Startseite)
├── components/          # StiglGame, BavariaRouteMap (Leaflet), Stats-, Hilfe- & Archiv-Modals
├── data/                # 3 reale GPS-Routen + 14 Tage / 98 geprüfte Südbayern-Fragen
├── lib/                 # DE/Bairisch Fuzzy-Matcher, Tier-Definitionen, localStorage & Share-Card
└── types/               # TypeScript-Typen
public/
└── art/                 # Alpenland-Hero-Artwork & 7 illustrierte Wildtier-Abzeichen
```

---

## Lizenz

MIT
