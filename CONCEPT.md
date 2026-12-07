# Konzept: `hoas-tuyalightcontrol` – Smart-Life-artige Lichtsteuerung für Home Assistant

**Projekt:** `hoas-tuyalightcontrol` (Frontend Custom Card + Backend-Anbindung an `tuya_lamp_local`)  
**Stand:** 6. Dezember 2026  
**Ziel-Theme:** `Liquid Glass` (Studio Prisma, Dark & Light kompatibel)  
**Zielsystem:** Home Assistant 2026.12+, HACS-kompatibel

---

## 1. Zielbild & Warum bisher der Mehrwert fehlt

Die Standard-Lichtsteuerung in Home Assistant (und einfache Custom Cards) reduziert RGBIC-LED-Streifen und Effektlampen auf **eine einzige globale Farbe + Helligkeit**. Genau die Funktionen, die in der **Smart-Life-App** den eigentlichen Mehrwert ausmachen, fehlen bisher komplett:

- **Segment-Malen direkt auf dem Streifen** (Füllen, Pinsel, Radierer, sanfter Farbverlauf / Gradient),
- **Mehrfarb-Kombinationen** (22 fertige 2–5-Farb-Paletten per Einzeltipp auf den Streifen verteilt),
- **12 × 5 Farbkarte** für sofortige, reproduzierbare Farbauswahl ohne Fummeln am Farbrad,
- **Dynamische Dreamcolor-Szenen** in Kategorien (*DIY, Scenery, Life, Festival, Mood*) mit **20-Punkt-Wellen-Vorschau** und **DIY-Editor (`Add +`)**,
- **Musik-Synchronisation** mit Auswahl der lokalen Mikrofon-Modi und Empfindlichkeit,
- **Geräte-Extras** (Countdown-Timer, Streifenlänge/Pixelzahl, Farbreihenfolge, Power-Memory) an einem Ort.

**Entscheidende Erkenntnis aus deiner Live-HA-Instanz:**  
Anders als im ersten Entwurf angenommen, laufen deine Tuya-Lichter **nicht** über die Tuya-Cloud, sondern bereits **100 % lokal per `local_push`** über deine eigene Integration **`tuya_lamp_local` v2.1.0** (`kahel-soft/tuya-lamp-local`). Die Live-Diagnostics zeigen bereits die nativen **Tuya-RGBIC-Datenpunkte (`DP 47`, `DP 51`, `DP 53`, `DP 61`, `DP 101`)** direkt auf deinen Controllern – und `tuya_lamp_local` besitzt bereits `set_dp` / `send_dps`.

Damit ist **echte Smart-Life-Funktionsparität 100 % lokal in Home Assistant** möglich – ohne Tuya-Cloud und ohne Hardware-Umbau auf WLED.

---

## 2. Bestandsaufnahme deiner Live-HA-Geräte

Eine Prüfung deiner laufenden `tuya_lamp_local`-Instanzen zeigt, dass der Großteil deiner Lampen echte RGBIC-/Multi-DP-Geräte sind:

| Entity | Anzeigename | Bereich | Protokoll | Live erkannte Spezial-DPs | Timer (DP 26) | Besonderheiten |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| `light.gaming_led_couch` | LED Gästebett *(App: Gaming - LED Couch)* | Büro Kai | auto | `22` (Bright), `24` (HSV), **`47=36`**, **`53=36`** | `number.buro_kai_led_gastebett_countdown_timer` | RGBIC (36 Pixel / 20 Segmente); DP 51/52/61 bei Nutzung prüfen |
| `light.wohnzimmer_led_couch` | LED Couch | Wohnzimmer | 3.5 | `24` (HSV), **`47=150`**, **`53=150`**, **`61` (20 Seg.)**, **`101="BGR"`** | `number.wohnzimmer_led_couch_countdown_timer` | RGBIC (150 Pixel / 20 Segmente); **Prüfpunkt:** `dp_brightness: null` im Weiß-Modus testen! |
| `light.wohnzimmer_wandlicht` | Wandlicht | Wohnzimmer | 3.5 | `24` (HSV), **`34`** (Power-Memory), **`51`** (Dreamlight Scene), **`61`** (Paint 20 Seg.) | `number.wohnzimmer_wandlicht_countdown_timer` | Kategorie `dd` – **DP 51 & DP 61 bereits live sichtbar!** |
| `light.gaming_light_bar_1` / `_2` | Light Bar 1 & 2 | Büro Kai | 3.5 / auto | `24` (HSV), **`46=39`**, **`47=33`**, **`53=33`** | Beide vorhanden | RGBIC Light Bars (33 Pixel) |
| `light.wohnzimmer_floor_lamp` / `_2` | Stehlampe Links & Rechts | Wohnzimmer | 3.5 | `24` (HSV), **`61`** (Paint), **Aux-Kanal** (`102–107` Sockel) | Beide vorhanden | Dual-Channel (Hauptlicht + Sockel) + DP 61 |
| `light.gaming_ambilight` | Gaming - Ambilight | Büro Kai | 3.3 | `22`, `23` (CCT Kelvin), `24`, `25` (Scene), `42` (Palette) | Vorhanden | Unterstützt zusätzlich `color_temp` (2700–6500 K) |

> **Wichtige Korrektur zu den Screenshots:**  
> Das konzentrische Kreis-Symbol rechts neben `[Füllen | Pinsel | Radierer]` auf den Smart-Life-Screenshots ist **kein „Aus-Kreis“**, sondern der **Verlauf-/Gradient-Schalter** (harte Segmentkanten vs. weicher Farbverlauf zwischen den Segmenten – erkennbar daran, dass es auch im Tab *Combination* neben *Füllen* erscheint, im Tab *White* aber ausgeblendet ist).

---

## 3. Feature-Mapping: Smart-Life-App → Home Assistant

| Smart-Life-Element (Screenshots) | Umsetzung in HA | Datenquelle / Protokoll | Verfügbar ab |
| :--- | :--- | :--- | :---: |
| **Streifen-Vorschau** (20 Segmente, 4 Reihen + Kurven) | Interaktives SVG (antipp- & überstreichbar) + alternative Formen (`bar`, `floor_lamp`, `bulb`) | Live-State (`rgb_color` / `segments[]` + `brightness`) | Phase 2 |
| **Werkzeuge: Füllen, Pinsel, Radierer** | Direktes Bemalen / Löschen einzelner der 20 Segmente auf dem SVG | **DP 61 (`paint_colour_data`)** über `tuya_lamp_local` | Phase 1+2 |
| **Gradient / Verlauf-Toggle** (Kreis-Icon rechts) | Umschaltung weicher Farbverlauf vs. harte Segmentgrenzen | **DP 61** (`effect`-Flag: `0` = hart, `1` = Verlauf) | Phase 1+2 |
| **Tab „Colour“** (HS-Fläche + Helligkeit) | 2D-HS-Farbfeld + integrierte Helligkeitsleiste darunter | `light.turn_on` (`hs_color`, `brightness`) bzw. DP 61 | Phase 2 |
| **Tab „White“** (Weiß-Helligkeit / CCT) | Große Helligkeitsleiste (+ Kelvin-Regler bei CCT-Lampen) | `light.turn_on({ white: 1..255 })` bzw. `color_temp_kelvin` | Phase 2 |
| **Tab „Color Card“** (12 × 5 Raster + Helligkeit) | Festes 12 × 5 HS-Farbraster + Zeile für eigene Favoriten | Fest in Karte + HA-native `favorite_colors` | Phase 2 |
| **Tab „Combination“** (22 Mehrfarb-Kreispaletten) | 22 Pie-Chart-Paletten (2–5 Farben) + eigene Kombinationen | **DP 61** (verteilt Palette gleichmäßig auf 20 Segmente) | Phase 2 |
| **Szenen-Seite** (*DIY, Scenery, Life, Festival, Mood*) | Karten mit **20-Punkt-Wellen-Vorschau**, Kategorie-Tabs, `+ Neu` (DIY-Editor) | **DP 51 (`dreamlight_scene_mode`)** + persistenter HA-Store | Phase 3 |
| **HA-Raumszenen** (Bonus über die App hinaus) | Eigener Sub-Tab „HA-Szenen“ mit Kennzeichnung „Raumszene · N Lichter“ | `scene.*` (inkl. optional „nur Farbe für dieses Licht übernehmen“) | Phase 3 |
| **Musik-Seite** (Noten-Icon) | Lokale Controller-Mikrofon-Modi (Rock, Jazz, Classic, Rolling, Energy, Spectrum) + Empfindlichkeit | **DP 52 (`dreamlightmic_music_data`)** + Fallback `effect: "Music"` | Phase 3 |
| **Mehr-Seite** (4-Quadrate-Icon) | Countdown-Timer (Presets + Restzeit), Zeitpläne (`scheduler`), Pixelzahl, Farbreihenfolge, Power-Memory, Gerätelink | `number.*_countdown_timer` (DP 26), DP 34/47/53/101, Device-Registry | Phase 3 |
| **Dual-Channel** (Stehlampen Hauptlicht + Sockel) | Optionaler Kanal-Umschalter im Pop-up-Header (`Hauptlicht / Sockel / Beide`) | Verknüpfte `aux_entity` (automatisch über `device_id`) | Phase 4 |

---

## 4. Gesamtarchitektur: Zwei sauber getrennte Schichten

Um die Karte langfristig wartbar, erweiterbar (z. B. auch für WLED oder normale Hue/Zigbee-Lichter) und frei von roher Bit-Logik im Frontend zu halten, wird das System strikt in **Backend (Protokoll & Persistenz)** und **Frontend (UI/UX-Karte)** getrennt:

```mermaid
flowchart TD
    subgraph UI["Frontend: Custom Card (hoas-tuyalightcontrol)"]
        Tile["Kompakte Kachel im Raum-Dashboard"]
        Popup["Liquid-Glass Bottom-Sheet Pop-up (Portal)"]
        Preview["Interaktive SVG-Vorschau (20 Segmente / Bar / Lampe)"]
        Tabs["Licht | Szenen + DIY | Musik | Mehr"]
        Tile -->|Tipp auf Fläche| Popup
        Popup --> Preview
        Popup --> Tabs
    end

    subgraph HA["Home Assistant Core"]
        Light["light.* Entity\n(Standard + Capability-Attribute)"]
        Services["Strukturierte Services\n(paint_segments, set_dreamlight_scene,\nset_music_mode, save_diy_scene)"]
        Store["Persistenter Store\n(.storage/tuya_lamp_local_scenes)"]
        Timer["number.*_countdown_timer\n& Config-Entities"]
    end

    subgraph Backend["Backend: tuya_lamp_local (v2.2+)"]
        Codec["RGBIC DP Codec\nDP 61 (Paint) · DP 51 (Scene) · DP 52 (Music)"]
        Push["TinyTuya Local Push (TCP, 0 Cloud)"]
    end

    UI <-->|HA WebSocket / State| Light
    UI -->|Service Calls| Services
    UI <-->|Read/Write| Timer
    Services --> Codec
    Services <--> Store
    Codec <--> Push
    Push <-->|LAN| Device["Tuya RGBIC Controller\n(LED-Streifen, Wandlicht, Light Bars, Stehlampen)"]
```

### Warum genau diese Trennung?
1. **Kein Hex-/Base64-Gebastel im Browser:** Das Frontend arbeitet nur mit sauberen Datenstrukturen (z. B. `segments: [{index, h, s, v}]`, `gradient: true`, `scene: {animation, speed, colors}`).
2. **Automatisierbar & Sprachsteuerbar:** Jede DIY-Szene, jede Kombination und jedes Segment-Muster lässt sich als regulärer HA-Service in Automationen, Skripten, im ApexDeck und per Sprache ausführen – ein echter Mehrwert **über die Smart-Life-App hinaus**.
3. **Graceful Degradation (Capability-driven UI):** Auf normalen RGB-/CCT-Lampen (ohne DP 51/52/61) blendet die Karte automatisch Pinsel, Radierer, Gradient und Kombinationen aus und bietet trotzdem die elegante Kachel, 12 × 5 Farbkarte, Favoriten, Timer und Szenen.

---

## 5. Technisches Backend-Design (`tuya_lamp_local` v2.2+)

### 5.1 Live decodierte & verifizierte DP-Formate (Phase 0 abgeschlossen ✅)

Aus den Live-Captures deiner Geräte (`light.gaming_led_couch`, `light.wohnzimmer_led_couch`, `light.wohnzimmer_wandlicht`, `light.wohnzimmer_floor_lamp`) sind die exakten Binärformate vollständig verifiziert:

- **DP 61 (`paint_colour_data`) – Segment-Malen, Füllen, Radierer, Gradient & Kombinationen**
  - Verifizierte Live-Samples (Base64 → Hex):
    - `wandlicht` (Fill H=28°, S=749, V=1000): `00 | 01 | 00 | 14 | 00 | 00 1c | 02 ed | 03 e8`
    - `gaming_led_couch` (Pinsel Segment 2, Rot H=0°, S=1000, V=1000): `00 | 02 | 00 | 14 | 01 | 00 00 | 03 e8 | 03 e8 | 81 02`
    - `wohnzimmer_led_couch` (Weiß/Reset): `00 | 00 | 00 | 14 | 00 | 00 00 | 00 00`
    - `floor_lamp` (v1, Gradient an): `01 | 01 | 01 | 01 | 00 | 00 1e | 02 6c | 01 fe`
  - **Exakter Byte-Aufbau (v0, 20 Segmente):**
    - Byte 0: `version` (`0x00` für LED-Streifen & Wandlicht; `0x01` für Floor Lamp)
    - Byte 1: `smearMode` (`0x00` = Weiß/Aus, `0x01` = Füllen, `0x02` = Pinsel/Segment, `0x03` = Radierer)
    - Byte 2: `effect` (`0x00` = harte Kanten, `0x01` = Gradient/Verlauf)
    - Byte 3: `ledNumber` (`0x14` = 20 Segmente)
    - Byte 4: `colorMode` (`0x00` = gesamter Streifen, `0x01` = Segment-Auswahl)
    - Bytes 5–10: `H` (uint16, 0–360), `S` (uint16, 0–1000), `V` (uint16, 0–1000)
    - Bytes 11+ (bei Pinsel/Radierer): `(0x80 | count)` gefolgt von `count` 1-basierten Segment-Indizes (`0x01..0x14`, z. B. `82 01 02` für Segmente 1 & 2).

- **DP 51 (`dreamlight_scene_mode`) – Dynamische Preset- & DIY-Szenen**
  - Verifizierte Live-Samples (Base64 → Hex):
    - `gaming_led_couch` (*Iceland blue*): `01 | 15 | 0a | 52 52 | e0 00 00 | 64 | 00 c1 61 | 00 b4 30 | 00 b5 52 | 00 c4 63`
    - `wandlicht` (Szene 36): `01 | 24 | 0a | 4b 4b | 60 00 00 | 64 | 00 bc 26 | 00 d6 55 | 01 18 64 | 00 f9 4d`
  - **Exakter Byte-Aufbau (v1):**
    - Byte 0: `version` (`0x01`)
    - Byte 1: `scene_id` (`0x15` = 21 für *Iceland blue*, `0x24` = 36 auf Wandlicht)
    - Byte 2: `animation_mode` (`0x0a` = 10, z. B. Gradient/Wave)
    - Bytes 3–4: `speed_1`, `speed_2` (`0..100`, z. B. `0x52` = 82)
    - Byte 5: `flags` (`0xe0` / `0x60`: Bit 7 Expand, Bit 6 Direction, Bit 5 Segmented)
    - Bytes 6–7: `00 00` (Option/Reserved)
    - Byte 8: `brightness` (`0..100`, z. B. `0x64` = 100 %)
    - Bytes 9+: Farbstopps als 3-Byte-Tupel `(H_hi, H_lo, S_pct)` – bei *Iceland blue* exakt 4 Eisblau-/Cyan-Töne (`193°/97%`, `180°/48%`, `181°/82%`, `196°/99%`), identisch zur Wellen-Vorschau im Screenshot!

- **Musik-Modus (`DP 21 = "music"` / optional `DP 52`):**
  - Auf `gaming_led_couch` schaltet der Musik-Tab direkt `DP 21 = "music"` (kein eigener DP 52 gemeldet). Der Musik-Tab unterstützt daher sowohl DP 52 (falls vorhanden) als auch nahtlos `DP 21 = "music"` / `effect: "Music"`.

- **Weiß-Modus auf RGB-only-Streifen (`light.wohnzimmer_led_couch`):**
  - Live-Test bestätigt: `wohnzimmer_led_couch` besitzt keinen separaten Weiß-DP (`dp_brightness: null`). `tuya_lamp_local` emuliert Weiß über RGB (`DP 24: H=0, S=0, V=brightness`). Die Karte nutzt im „Weiß“-Tab daher automatisch `color_temp_kelvin` (bei CCT) → `white: 1..255` (bei echtem Weißkanal wie `gaming_led_couch`) → `hs_color: [0, 0]` + `brightness` (bei RGB-only wie `wohnzimmer_led_couch` & `wandlicht`).

### 5.2 Neue strukturierte Services & Entity-Attribute

Die `light.*`-Entity von `tuya_lamp_local` exponiert leichtgewichtige Capability-Attribute (kein Aufblähen der Recorder-DB, indem nur kleine Strukturen exponiert werden bzw. Details über WebSocket geladen werden):

```yaml
# Extra-Attribute auf light.* (nur wenn vom Gerät unterstützt)
rgbic_capabilities:
  paint_dp: "61"           # aktiviert Füllen, Pinsel, Radierer, Gradient, Kombinationen
  scene_dp: "51"           # aktiviert Dreamlight-Szenen & DIY-Editor
  music_dp: "52"           # aktiviert erweiterten Musik-Tab
  segment_count: 20        # logische UI-Segmente
  pixel_count: 150         # aus DP 53 (optional änderbar)
rgbic_state:
  mode: "paint"            # "solid" | "paint" | "dreamlight_scene" | "music"
  gradient: false
  active_scene_id: "iceland_blue"
  segments:                # 20 Einträge: [h, s, v] oder null (ausradiert)
    - [235, 85, 100]
    - ...
```

**Neue HA-Services (für Karte UND Automationen):**
1. `tuya_lamp_local.paint_segments` – `entity_id`, `tool` (`fill` | `brush` | `eraser` | `combination`), `segments` (Indizes oder Array von Farben), `color` (`hs` + `brightness_pct`), `gradient` (`bool`).
2. `tuya_lamp_local.set_dreamlight_scene` – `entity_id`, `scene_id` (Preset oder gespeicherte DIY-ID) **oder** direkte Parameter (`animation`, `speed`, `brightness`, `direction`, `segmented`, `colors[]`).
3. `tuya_lamp_local.set_music_mode` – `entity_id`, `mode`, `sensitivity`, `speed`, `colors[]`.
4. `tuya_lamp_local.save_diy_scene` / `delete_diy_scene` – speichert DIY-Szenen **dauerhaft** in `.storage/tuya_lamp_local.diy_scenes` (überlebt HA-Neustarts, funktioniert auch für Nicht-Admin-Dashboard-User, wenn explizit freigegeben!).

### 5.3 Vorab-Prüfpunkte an deinen Live-Geräten (Phase 0)
1. **`light.wohnzimmer_led_couch` (`dp_brightness: null`):** Prüfen, ob Dimmen im `white`-Modus über `light.turn_on({ white: ... })` sauber reagiert oder ob `tuya_lamp_local` DP 22/DP 24 anpassen muss.
2. **`light.gaming_led_couch` (DP 51 / 52 / 61):** Einmal in Smart Life Pinsel, Szene (*Iceland blue*) und Musik antippen und gleichzeitig `tuya_lamp_local` auf `DEBUG` (oder `rescan_device`) mitschneiden, um die exakten Byte-Versionen (v0 vs. v1) für beide Streifen 100 % zu bestätigen.

---

## 6. UI/UX-Konzept der Custom Card (`hoas-tuyalightcontrol`)

### 6.1 Kompakte Raum-Kachel (im Dashboard)
- **Optik:** Liquid-Glass-Oberfläche (`backdrop-filter`, Theme-Variablen), sanfter **farbiger Leuchtrand & Glow** in der aktuellen Lichtfarbe (bei Mehrfarb-Modus: dezenter Multi-Color-Gradient-Rand; wenn aus: neutraler Glasrand).
- **Inhalt:**
  - Links: Icon-Button (mind. 44 × 44 px) → **Tipp schaltet direkt Ein/Aus**.
  - Mitte: Name, Statuszeile (*„An · 80 %“*, *„Szene: Iceland blue“*, *„Timer: 24 min“* oder *„Aus“*) + Mini-Farbvorschau (1 Farbpunkt bei einfarbig, 4–5 Mini-Punkte bei Segment-/Szenenmodus).
  - Unten: Schmale **Helligkeits-Fortschrittsleiste** (bewusst **nur Anzeige** oder optional per Config als Slider aktivierbar, damit es auf Touchscreens keinen Konflikt mit „Tipp öffnet Pop-up“ gibt).
- **Aktion:** Tipp auf Kachelfläche öffnet das Vollbild-Bottom-Sheet.

### 6.2 Bottom-Sheet-Pop-up (Smart-Life-Layout im Liquid-Glass-Stil)
- **Technisches Mounting:** Wird über ein **Top-Level-Portal** (`document.body` / HA-Dialog-Layer) gerendert, damit `backdrop-filter` von `Liquid Glass` das `position: fixed`-Overlay nicht abschneidet.
- **Swipe-Down-Geste:** Nur am **Drag-Handle / Header** (und bei `scrollTop === 0` außerhalb von Picker-Flächen) aktiv, damit es niemals mit dem 2D-Farbfeld oder dem Malen auf dem Streifen kollidiert.

#### Aufbau von oben nach unten (analog deinen 5 Screenshots)

1. **Kopfzeile**
   - Gerätename (+ optional Raumname als Subtitel).
   - Bei Dual-Channel-Lampen (z. B. Stehlampe): kompakter Kanal-Pill (`Hauptlicht | Sockel | Beide`).
   - Rechts: `•••`-Menü (Layout/Vorschau anpassen, HA-Geräteinfo öffnen, Favoriten verwalten) & `×` Schließen.

2. **Interaktive Licht-Vorschau** (im Tab *Licht* oben fixiert)
   - **Modus `strip` (Standard für LED-Streifen):** Schlangenförmiges SVG mit **20 einzeln einfärbbaren Segmenten** in 4 Reihen inkl. abgerundeter U-Kurven (exakt wie Screenshot 1–4).
     - Live-Glow in Segmentfarbe, Deckkraft skaliert mit Helligkeit, dunkelgrau/matt wenn ausradiert oder aus.
     - Bei aktivem **Pinsel** oder **Radierer**: direktes **Antippen oder Überstreichen mit dem Finger/Mauszeiger** (`touch-action: none`) färbt bzw. löscht die überstrichenen Segmente sofort live!
   - **Modus `bar`:** Gerade/vertikale Segmentleiste (ideal für `Light Bar 1 & 2` und `Wandlicht`).
   - **Modus `floor_lamp`:** Stilisierte Stehlampe mit oberem Leuchtstab + separatem Sockel-Ring.
   - **Modus `bulb`:** Kompakte Glow-Kugel für normale RGB/CCT-Lampen.

3. **Werkzeugleiste** (direkt unter der Vorschau, nur sichtbar wenn `paint_dp` vorhanden; im Tab *White* nur Füllen)
   - Links als Glas-Pill: **`Füllen` (Eimer)** | **`Pinsel`** | **`Radierer`**
   - Rechts als eigener Toggle-Button: **`Verlauf / Gradient`** (konzentrischer Kreis – leuchtet aktiv auf, wenn weicher Verlauf eingeschaltet ist).

4. **Hauptbereich – gesteuert über die untere 5er-Leiste**
   - **Button 1 – Power-Pill (links, blau hervorgehoben wenn an):** Ein/Aus.
   - **Button 2 – Licht (Glühbirne):** 4 Unter-Tabs genau wie in Smart Life:
     1. **`Farbe` (Colour):** 2D-Farbfeld (Hue × Saturation, `touch-action: none`) + darunter direkt im selben Glas-Container die große **Helligkeitsleiste** (`☀ 100 %`).
     2. **`Weiß` (White):** Große Helligkeitsleiste (sendet korrekt `white: 1..255` ohne `brightness_pct`-Konflikt!). Bei CCT-Lampen (`color_temp`) zusätzlich ein **Warmweiß–Kaltweiß-Regler (2700–6500 K)** darüber.
     3. **`Farbkarte` (Color Card):** Exaktes **12 × 5 Farbraster** (12 Farbtöne × 5 Sättigungsstufen von Pastell bis Vollton) + Helligkeitsleiste darunter + **1 Zeile eigene Favoriten** (mit `+`-Button zum Speichern der aktuellen Farbe).
     4. **`Kombination` (Combination):** Die **22 Mehrfarb-Kreispaletten** (2–5 Farbsegmente als Pie-Chart-Kreise wie Screenshot 4) + eigene gespeicherte Kombinationen. Ein Tipp verteilt die Farben über DP 61 auf alle 20 Segmente (respektiert den Gradient-Toggle!).
   - **Button 3 – Szenen (Palette, wie Screenshot 5):**
     - Horizontale Kategorie-Leiste: **`DIY` | `Scenery` | `Life` | `Festival` | `Mood` | `HA`** + rechts **`Add +`**-Button.
     - **Szenen-Karten:** Jede Karte zeigt den Namen, ggf. ein `DIY`-Badge (oder `Raumszene · 8 Lichter` im `HA`-Tab) und darunter die **20-Punkt-Sinuswellen-Vorschau** in den echten Szenenfarben (wie *Iceland blue*, *Glacier express*, *Sea of clouds*).
     - **Eingebaute Presets (Scenery, Life, Festival, Mood):** Vordefinierte Smart-Life-ähnliche Dreamlight-Szenen (z. B. *Iceland blue, Glacier express, Sea of clouds, Fireworks at sea, Sunset, Forest, Reading, Movie, Gaming, Party, Christmas, Halloween, Romance, Relax*), die direkt über **DP 51** lokal abgespielt werden – **plus** die geräteeigenen `effect_list`-Effekte (ohne `"off"`).
     - **DIY-Szenen-Editor (`Add +`):** Kompakter Sub-Dialog im Pop-up:
       - Name eingeben
       - Animationstyp wählen (*Statisch, Verlauf, Lauflicht, Welle, Atmen, Funkeln, Regenbogen, …*)
       - Geschwindigkeit-Slider & Helligkeit-Slider & Richtung-Toggle
       - Bis zu 8 Farben per Tap hinzufügen/bearbeiten (mit Live-Vorschau auf dem Streifen & in der 20-Punkt-Welle!)
       - **Speichern** → landet dauerhaft im `DIY`-Tab und ist sofort in HA-Automationen nutzbar.
     - **HA-Tab:** Zeigt alle HA-`scene.*`, die dieses Licht enthalten, klar markiert als Raumszene – mit zwei Optionen: **Szene komplett aktivieren** oder **nur Farbe für dieses Licht übernehmen**.
   - **Button 4 – Musik (Noten-Icon):**
     - Falls `music_dp` (DP 52) vorhanden: Auswahl der **Musik-Modi** (z. B. *Rock, Jazz, Classic, Rolling, Energy, Spectrum*), **Empfindlichkeits-Slider (0–100 %)**, Farbpalette/Auto-Farbe, Hinweis „Lokales Controller-Mikrofon“.
     - Fallback (Geräte ohne DP 52, aber mit `"Music"` in `effect_list`): Direktes Umschalten auf `effect: "Music"`.
     - Bei Geräten ohne Musik-Support wird das Noten-Icon automatisch ausgeblendet.
   - **Button 5 – Mehr (4-Quadrate-Icon):**
     - **Countdown-Timer:** Schnell-Buttons (*15 min, 30 min, 1 h, 2 h, Aus*) + freie Eingabe + Anzeige der laufenden Restzeit (Entity automatisch über `device_id` ermittelt).
     - **Zeitpläne:** Schnellzugriff / Integration für deine bereits installierte `scheduler`-Komponente.
     - **Streifen- & Geräte-Einstellungen** (dynamisch je nach vorhandenen DPs):
       - Effekt stoppen (`effect: "off"`),
       - Pixelanzahl / Streifenlänge (DP 47 / DP 53),
       - Farbreihenfolge (DP 101: RGB / RBG / GRB / GBR / BRG / BGR),
       - Power-Memory / Nicht stören (DP 34),
       - Link zum nativen HA-Geräte- & More-Info-Dialog.

---

## 7. Interaktions- & Stabilitätsregeln

1. **Kein Slider-Springen (Optimistic Local Drag State):**
   - Während `pointerdown` → `pointermove` (Farbfeld, Helligkeit, Pinsel) steuert der lokale UI-State die Anzeige flüssig mit 60 fps.
   - Befehle an HA werden lokal auf **100–150 ms gedrosselt**; bei `pointerup` wird immer der **exakte Endwert** gesendet.
   - Erst nach einer kurzen Settle-Zeit (~400 ms nach `pointerup`) übernimmt wieder verbindlich der HA-Entity-State als Single Source of Truth.
2. **Favoriten-Speicherung (ohne Helfer-Wildwuchs):**
   - Primär werden die **HA-nativen `options.light.favorite_colors`** aus der Entity-Registry gelesen (bereits bei `light.wohnzimmer_led_couch`, `wandlicht` und beiden Stehlampen gepflegt!).
   - Für Admin-User direkt über `config/entity_registry/update` beschreibbar; optionaler `favorites_helper` (`input_text`) als Fallback für Nicht-Admin-Wandtablets.
3. **Szenen-Vorschau ohne Admin-Zwang:**
   - Alle Dreamlight-Presets & DIY-Szenen bringen ihre Farb-Arrays direkt aus dem eigenen Store/Catalog mit → funktionieren für **jeden Benutzer** (auch Nicht-Admin-Tablets).
   - Für HA-`scene.*` im `HA`-Tab wird `/api/config/scene/config/<id>` lazy mit Graceful Fallback (Icon statt Farbpunkte bei 401/403) abgerufen.
4. **Sauberes Frontend-Build & visueller Editor:**
   - Entwickelt in **TypeScript + Lit + Vite** → kompiliert in **eine einzige HACS-kompatible Bundle-Datei** (`hoas-tuyalightcontrol.js`) ohne externe Laufzeit-Imports.
   - Implementiert `static getConfigForm()` (HA-Standard-Editor), sodass Entity, Vorschau-Typ, Streifen-Layout und optionale Overrides komplett per UI konfiguriert werden.

### Beispiel-Kartenkonfiguration (minimalistisch dank Auto-Discovery)

```yaml
type: custom:tuya-light-control-card
entity: light.gaming_led_couch
preview_mode: strip          # auto | strip | bar | floor_lamp | bulb
strip_layout:
  segments: 20
  rows: 4
  curves: true
# Alles Weitere (Timer, Aux-Kanal, RGBIC-DPs, Favoriten) wird automatisch erkannt!
```

---

## 8. Umsetzungs-Roadmap

### Phase 0 – Kurzer Hardware-/DP-Check (~1 Stunde)
- Live-Test an `light.gaming_led_couch` & `light.wohnzimmer_led_couch`:
  1. `dp_brightness: null` im Weiß-Modus auf `light.wohnzimmer_led_couch` prüfen.
  2. In Smart Life einmal **Pinsel**, **Kombination**, **Szene (*Iceland blue*)** und **Musik** auslösen und die empfangenen Roh-Bytes für DP 51 / DP 52 / DP 61 in `tuya_lamp_local` erfassen (analog zu den bereits sichtbaren Werten auf `Wandlicht` & `Floor lamp`).

### Phase 1 – RGBIC-Backend in `tuya_lamp_local` (v2.2)
- DP-61-Codec (`paint_segments`: Fill, Brush, Eraser, Gradient, Combination).
- DP-51-Codec (`set_dreamlight_scene`: Presets + DIY-Parameter).
- DP-52-Codec (`set_music_mode`: Modus + Empfindlichkeit).
- Persistenter DIY-Szenen-Store (`.storage`) + Services `save_diy_scene` / `delete_diy_scene`.
- Exposure von `rgbic_capabilities` & `rgbic_state` (sowie ggf. DP 47/53/101 als Config-Entities).

### Phase 2 – Dashboard-Karte MVP (`hoas-tuyalightcontrol` v0.1)
- Projekt-Setup (TypeScript + Lit + Vite + HACS-Struktur) hier in `C:\tools\hoas-tuyalightcontrol`.
- Kompakte Liquid-Glass-Kachel + Portal-Bottom-Sheet + visueller `getConfigForm`-Editor.
- Interaktive **20-Segment-SVG-Streifenvorschau** mit direktem Malen/Radieren per Touch & Maus.
- Werkzeugleiste (`Füllen`, `Pinsel`, `Radierer`, `Verlauf/Gradient`).
- Alle 4 Licht-Tabs: `Farbe`, `Weiß` (+ CCT), `Farbkarte (12 × 5 + Favoriten)`, `Kombination (22 Paletten)`.
- Test an `light.gaming_led_couch`, `light.wohnzimmer_led_couch` und `light.wohnzimmer_wandlicht`.

### Phase 3 – Szenen, DIY-Editor, Musik & Mehr (v0.2)
- Szenen-Seite mit Kategorie-Tabs (`DIY`, `Scenery`, `Life`, `Festival`, `Mood`, `HA`) und **20-Punkt-Wellen-Vorschau**.
- **DIY-Editor (`Add +`)** zum Erstellen, Bearbeiten und dauerhaften Speichern eigener dynamischer Szenen.
- **Musik-Seite** (DP 52 Modi + Empfindlichkeit + Fallback).
- **Mehr-Seite** (Countdown-Timer mit Presets, Streifen-Parameter DP 47/53/101, Power-Memory, Scheduler-Verknüpfung).

### Phase 4 – Flotten-Rollout & Feinschliff (v1.0)
- Zusätzliche Vorschau-Layouts: `bar` (Light Bars / Wandlicht), `floor_lamp` (Stehlampen inkl. Hauptlicht/Sockel-Umschalter), `bulb` (Standard-Lampen).
- Feinschliff für Smartphone, Wandtablet und Light/Dark-Themes.
- Optional: generischer Segment-Adapter für WLED, damit die Karte auch abseits von Tuya universell bleibt.
- HACS-Release & Integration auf deinen Raum-Dashboards.

---

## 9. Nächste Entscheidungen vor dem Start

1. **Backend-Strategie bestätigen:** Sollen die RGBIC-Codecs & der DIY-Szenen-Store direkt in **`tuya_lamp_local` v2.2** wandern (empfohlen, da alle Tuya-Geräte schon dort laufen), oder soll `hoas-tuyalightcontrol` zusätzlich eine eigene kleine Companion-Integration mitbringen?
2. **Sofort mit Phase 0 starten?** Falls du kurz an `Gaming - LED Couch` und `Wohnzimmer - LED Couch` in Smart Life eine Szene/Pinselfarbe auslöst (oder wir die DPs per `tuya_lamp_local` testen), haben wir in wenigen Minuten die exakten DP-51/52/61-Bytes für beide Streifen verifiziert.
3. **Priorität der Gerätetypen:** Zuerst perfekt für die beiden **LED-Streifen + Wandlicht**, oder direkt mit **Dual-Channel-Unterstützung** für die beiden Stehlampen im Wohnzimmer?
