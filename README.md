# Flow Card (W / A / V)

[![Downloads](https://img.shields.io/github/downloads/xFirefliesx/flow-card-vaw/total?label=Downloads)](https://github.com/xFirefliesx/flow-card-vaw/releases) [![Downloads latest release](https://img.shields.io/github/downloads/xFirefliesx/flow-card-vaw/latest/total?label=Downloads%20latest)](https://github.com/xFirefliesx/flow-card-vaw/releases/latest)

A Home Assistant dashboard card in the style of the Energy distribution card, but with **power (W), current (A) and voltage (V)** on every circle.

![Flow Card](screenshot.png)

*Screenshot rendered with test data.*

If you enjoy my work and would like to support future projects, consider buying me a coffee. Every contribution helps keep new ideas brewing. ☕ Thank you for your support!

[![Buy Me A Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://www.buymeacoffee.com/xfirefliesx)


## Features

- Grid, solar, battery, house, zones and devices as circles with animated flow dots
- Power, current, voltage, temperature, state of charge, frequency, phases (L1/L2/L3)
- 15-minute peak (Spitze) and meter readings (import/export)
- Several batteries and several solar strings as small child circles
- Horizontal and vertical layout, fullscreen button, zoom and pan
- **Engineer layout**: the same data as a wiring schematic with circuit symbols, bus bars and an optional title block
- **House view**: an isometric house with solar modules, storage, grid pylon and car, with the values as labels. Optional: devices in the rooms that move while they run, a robot vacuum, charging end time, underground garage with a moving gate, 15-minute peak guard, seasons and snow
- English and German, following the language of Home Assistant
- Title, date and time sensors
- Status of garage door, windows, doors and locks (header pills, info line, badge on a circle, independent circles at the bottom), warning after a configurable time
- Switch button per device circle and per status entry (toggle lights, open/close the garage door, lock/unlock)
- Status entries can also be smoke/gas/CO/water detectors, motion, presence, lights, switches, temperatures, humidity or **any sensor** (with warn/alert thresholds or text states)
- **Looks**: design themes, 15 backgrounds (custom colour, gradient or image), animated backgrounds (drifting colours, twinkling stars), automatic day/night background, weather background (rain, snow, clouds, fog, lightning, sun), circle styles (flat, glass, neon), circle shapes (circle, square, hexagon) and size, compact mode, sparklines, line styles (dashed, dotted, flowing, neon), arrow/diamond markers and smoothly counting numbers
- Calm mode (dimmed display at night), limit colours, gradients, glow and pulse effects - each option can be switched off
- Visual editor (every option) and YAML

## Installation

### HACS (recommended)

1. Open **HACS** and search for **Flow Card (W / A / V)**.
2. Download the card, then reload the browser.

Not listed yet? Add it manually: HACS → three dots → **Custom repositories** → `https://github.com/xFirefliesx/flow-card-vaw`, category **Dashboard**.

HACS adds the resource automatically. If you use YAML dashboards, add it yourself:

```yaml
resources:
  - url: /hacsfiles/flow-card-vaw/flow-card-vaw.js
    type: module
```

### Manual

1. Copy `flow-card-vaw.js` to `/config/www/`.
2. Settings → Dashboards → Resources → add `/local/flow-card-vaw.js` as **JavaScript module** (add `?v=2`, `?v=3` ... after updates to bypass the browser cache).

## Minimal configuration

```yaml
type: custom:flow-card-vaw
grid:
  power: sensor.grid_power        # positive = import, negative = export
  current: sensor.grid_current
  voltage: sensor.grid_voltage
solar:
  power: sensor.pv_power
battery:
  power: sensor.battery_power     # positive = discharging
  soc: sensor.battery_soc
home:
  power: sensor.house_power
```

Almost everything can be set in the visual editor. The card and the editor are in English or German, depending on the language of Home Assistant. All options with comments are documented in [CONFIGURATION.md](CONFIGURATION.md) (in German).

### Status entries (garage door, windows, locks)

```yaml
status:
  - name: Garage door
    entity: cover.garage
    kind: garage
    show: [header, info, circles]
    warn_after: 600        # seconds open before it turns red and blinks
    switch: true           # small button to open/close
  - name: Front door
    entity: lock.front_door
    kind: lock
    show: [info, circles]
    switch: true
    switch_confirm: true   # ask before locking/unlocking
```

Smoke detectors, temperatures and any other entity work the same way:

```yaml
status:
  - name: Smoke detectors
    entities: [binary_sensor.smoke_hall, binary_sensor.smoke_kitchen]
    show: [header, circles]
  - name: Living room
    entity: sensor.living_room_temperature
    warn_above: 25
    alert_above: 30
  - name: Heating
    entity: sensor.heating_state
    kind: sensor
    warn_states: [heating]
    icon: mdi:radiator
```

![Status](status.png)

State texts such as `on/off`, `open/closed`, `opening/closing`, `locked/unlocked` and German texts (`geöffnet`, `geschlossen`, `öffnet`, `schließt`) are recognised. Use `open_states` / `closed_states` for your own texts.

### Looks (all optional)

```yaml
theme: hex_tech              # neon_night | glass_aurora | minimal_light | hex_tech | cozy_sunset | ocean_calm | blueprint
background: midnight         # default | transparent | dark | black | light | midnight | aurora | sunset | ocean | forest | grid | dots | color | gradient | image
background_animation: stars  # none | drift | stars
background_night: black      # background used at night (sun.sun below horizon, or background_night_entity: ...)
background_weather: weather.home   # rain, snow, clouds, fog, lightning, sun behind the card
circle_style: neon           # default | flat | glass | neon
node_shape: hexagon          # circle | square | hexagon
node_size: 1.1               # 0.6 - 1.4 (single circle: size: 1.2 on grid/solar/battery/home/device)
compact: auto                # off | auto (narrow card) | on
sparkline: true              # mini history curve behind the values
sparkline_hours: 6           # 1 - 48
line_style: flow             # solid | dashed | dotted | flow | neon
flow_marker: arrow           # dot | arrow | diamond
number_animation: true       # numbers count smoothly to the new value
```

Settings you write yourself always override a theme. Animations are paused in calm mode and disabled if the device asks for reduced motion.

![Backgrounds](backgrounds.png)
![Circle styles, animations, day/night, compact](looks.png)
![Shapes and size](shapes.png)
![Weather backgrounds](weather.png)
![Sparklines](sparkline.png)
![Line styles](lines.png)

### Engineer layout (schematic)

```yaml
layout: engineer             # or per orientation: layout: {v: vertical, h: engineer}
inverter:                    # optional: inverter between solar/battery and grid/house
  name: Hoymiles
  power: sensor.inverter_ac_power   # optional, otherwise solar + discharge - charge
engineer:
  title_block: true          # optional title block with date, time, weather and info values
```

Solar, battery, inverter, grid, house, zones, devices and sub-devices are drawn as circuit symbols on a drafting sheet, connected by right-angled wires with bus bars and junction dots; active wires carry moving dashes. See [CONFIGURATION.md](CONFIGURATION.md) for all options.

### House view

![House view](house.png)

*Rendered with test data.*

```yaml
layout: house                # or as its own view (tab), or per orientation
car:                         # optional
  name: Car
  soc: sensor.car_soc
  power: sensor.wallbox_power
  plugged: binary_sensor.car_plugged
  range: sensor.car_range
  remaining: sensor.car_time_to_full   # shows "full at 03:40" while charging
  updated: sensor.car_last_update      # shows "updated 01:15"
  person: person.me                    # the car is only there when you are home ...
  away: road                           # ... otherwise it is on the road, with a pin and its state of charge
house:                       # optional
  person: person.me          # windows light up only when someone is home
  devices: cutaway           # none, cutaway, list, tiles or cutaway+tiles
  picker: true               # button on the card to choose between them
  vacuum: vacuum.robot       # drives through the open house while cleaning
  garage:                    # underground garage with a moving gate
    entity: cover.garage     # or a sensor: open, closed, opening, closing
    switch: cover.garage     # tap the gate to operate it (asks first)
  seasons: true              # trees and garden follow the date
  snow: true                 # from the weather entity
  christmas: true            # 1 December to 6 January
```

Grid, solar, battery and home use the same configuration as the other layouts. The modules glow with the solar power, the storage shows its state of charge and the windows light up when someone is home and it is dark outside (at night, or by day in dull weather). With `house.garage` the car stands in an underground garage whose gate opens and closes with your sensor. The garden follows the seasons, snow lies when your weather entity reports it, and there are Christmas lights in December. The devices of all zones can be shown in three ways, chosen with `house.devices` or with a button on the card (`house.picker: true`): `cutaway` (the open house with the devices in its rooms), `list` or `tiles`. In the open house, devices move while they are running. See [CONFIGURATION.md](CONFIGURATION.md) for all options.

### Status-only view

A view whose `show` list names only status parts shows just the status circles, without the house and the energy flow:

```yaml
views:
  - name: Energy
  - name: Status
    show: [status_circles]
```

Status colours (`closed_color`, `open_color`, `moving_color`, `alert_color`, `unknown_color`) can be set per entry in the visual editor, or per sensor in YAML.

### Zoom

Ctrl + mouse wheel (mouse wheel alone in fullscreen), pinch on touch screens, drag to pan, or use the + / − buttons at the bottom right. In fullscreen the zoomed card fills the whole screen. Disable with `zoom: false`, limit with `zoom_max: 4`.

## Troubleshooting

- **Card not found / old version after update**: reload the browser with Ctrl+Shift+R or clear the app's frontend cache. The card version is shown at the top of the visual editor.
- **Switch buttons do nothing**: the entity must be controllable (`switch`, `light`, `cover`, `lock`, `button`, `scene`, `script`, ...) and available.

## Deutsch

Eine Energiefluss-Karte für Home Assistant mit Leistung (W), Strom (A) und Spannung (V) an jedem Kreis. Neu in 1.6.0: Das Auto bleibt sichtbar, wenn es weg ist, auf der Straße oder als Umriss. Neu in 1.5.0: Karte und Editor auf Englisch, Ladeende und letzte Aktualisierung beim Auto, bewegte Geräte und Saugroboter im aufgeschnittenen Haus. Neu in 1.4.0: `layout: house` zeichnet ein räumliches Haus mit Modulen, Speicher, Netzmast und Auto, auf Wunsch mit Geräten in den Zimmern, Tiefgarage mit bewegtem Tor, Spitzenwächter, Jahreszeiten und Schnee. Neu in 1.3.0: `layout: engineer` zeichnet alles als Schaltplan mit Schaltzeichen und Sammelschienen, eigene Farben für die Status-Kreise und Ansichten nur mit Status-Kreisen. Neu in 1.1.1: kleine Kreise einzeln verschiebbar, Raster und Hilfslinien, Durchmesser und Schriftgröße pro Kreis, Sammelkreis „Rest", sortierter Editor. Neu in 1.1.0: Ansichten (Tabs), Layout-Assistent, Zeitreise, Zonen-Rahmen, eigene Icons, Wert-Labels an Linien, CO₂-Chip und Partikel-Marker; außerdem werden alle Werte aus der Konfiguration jetzt maskiert (Sicherheit). Davor: Design-Vorlagen, Hintergründe, Kreisformen, Sparklines, Linienstile und erweiterte Status-Anzeigen. Installation über HACS als benutzerdefiniertes Repository (Kategorie *Dashboard*) oder manuell (siehe oben). Die vollständige, kommentierte Konfiguration steht in [CONFIGURATION.md](CONFIGURATION.md); fast alles lässt sich im visuellen Editor einstellen.

## License

MIT
