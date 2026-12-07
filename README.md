# Tuya Light Control Card (`hoas-tuyalightcontrol`)

Smart-Life-artige Dashboard-Karte für Home Assistant im **Liquid-Glass-Stil** – optimiert für lokale Tuya-RGBIC-Streifen, Wandlichter, Light Bars und Stehlampen über [`tuya_lamp_local` v2.2+](https://github.com/kahel-soft/tuya-lamp-local) (funktioniert mit automatischem Fallback auch mit jeder Standard-HA-`light.*`-Entity).

## Highlights

- **Kompakte Raum-Kachel** im Liquid-Glass-Design mit dynamischem Farbrand, Mini-Mehrfarb-Vorschau, Status/Timer und Helligkeitsleiste.
- **Vollbild-Bottom-Sheet-Pop-up** (Portal-gemountet für `backdrop-filter`-Kompatibilität, Swipe-Down am Header).
- **Interaktive 20-Segment-SVG-Streifenvorschau** (4 Reihen + Kurven, direkt per Touch/Maus bemal- und radierbar) plus Vorschau-Modi `bar`, `floor_lamp` (inkl. Hauptlicht/Sockel-Umschalter) und `bulb`.
- **Smart-Life-Werkzeugleiste:** Füllen, Pinsel, Radierer + Verlauf/Gradient-Toggle (DP 61).
- **4 Licht-Tabs:** `Farbe` (2D-HS + Helligkeit), `Weiß` (+ Kelvin bei CCT, inkl. RGB-only-Weißemulation), `Farbkarte` (12 × 5 Raster + HA-native `favorite_colors`), `Kombination` (22 Mehrfarb-Kreispaletten).
- **Szenen-Seite & DIY-Editor (`Add +`):** Kategorien `DIY | Scenery | Life | Festival | Mood | HA` mit **20-Punkt-Wellen-Vorschau** und persistentem DIY-Editor für animierte DP-51-Szenen sowie statische 20-Segment-Muster.
- **Musik & Mehr:** Lokaler Musik-Modus (DP 52 / `effect: Music`), automatisch erkannter Countdown-Timer (DP 26), Pixelanzahl (DP 53), Farbreihenfolge (DP 101) und Power-Memory (DP 34).

## Installation in Home Assistant

### Option A: Direkt als Dashboard-Ressource
1. `dist/hoas-tuyalightcontrol.js` nach `/config/www/hoas-tuyalightcontrol.js` kopieren.
2. In Home Assistant unter **Einstellungen → Dashboards → (⋮) Ressourcen** hinzufügen:
   - URL: `/local/hoas-tuyalightcontrol.js`
   - Ressourcentyp: `JavaScript-Modul`
3. Im Dashboard über **Karte hinzufügen → Tuya Light Control Card** auswählen (vollständiger visueller Editor enthalten).

### Option B: HACS (Custom Repository)
Repo als Custom Repository (Kategorie *Dashboard / Lovelace*) in HACS hinzufügen; `hacs.json` verweist auf `hoas-tuyalightcontrol.js`.

## Beispiel-YAML

```yaml
type: custom:tuya-light-control-card
entity: light.gaming_led_couch
preview_mode: auto
show_brightness_bar: true
```

## Entwicklung

```bash
npm install
npm run typecheck
npm test
npm run build
```
