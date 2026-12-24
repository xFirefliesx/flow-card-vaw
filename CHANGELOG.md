# Changelog

## 1.6.0

- New: `car.away` keeps the car in the house view while it is away. `road` puts it on a piece of road in the upper left corner with its own label, and its parking space at home stays marked. `outline` leaves a blue outline in its place. In both cases a pin above the car shows the state of charge. The default is still to hide the car
- New: `car.distance` adds how far away the car is, from a tracker or person with a location or from a distance sensor

## 1.5.1

- Fixed: the house view could flicker on iPhone and iPad (the whole house disappeared for single frames). Everything that moves now sits on its own small layers, so the house itself is only redrawn when a value changes. This also saves battery

## 1.5.0

- New: the card and the visual editor speak English. The language follows Home Assistant: German stays German, every other language gets English
- New: end of charging in the house view. While the car is charging, its label shows "full at 03:40", taken from `car.remaining` (minutes, hours, seconds, hh:mm or a timestamp) or estimated from `car.capacity`, the state of charge and the charging power. `car.target_soc` sets a target below 100 %
- New: `car.updated` shows when the car last reported its values, from a timestamp sensor or from any value of the car
- New: devices in the open house move while they are running: the washing machine turns, the TV shows a picture, pots steam, the printer prints, network lights blink. Standby power does not count; `run_above` sets the threshold per device, `house.motion: false` switches it off
- New: `house.vacuum` puts a robot vacuum with its dock into the open house. It drives while it is cleaning, stops when paused, and its light turns red on an error. `house.vacuum_floor` chooses the floor
- Movement stops in calm mode and when the device is set to reduce motion

## 1.4.0

House view

- New: `layout: house` draws an isometric house with solar modules, storage, grid pylon and car instead of circles. Labels show power, current and voltage, state of charge, import/export and the 15-minute peak; lines carry the usual animated dots
- The modules glow with the solar power (each one on its own when `solar.children` lists two or more panels), the storage shows its state of charge as a fill level, and the windows light up like in a real house: someone is home (`house.person`) and it is dark outside, at night or by day in dull weather (`house.weather`)
- New: `car` with `soc`, `power`, `plugged`, `range`, `switch`, `person` and `body_color` (house view only). The charging cable appears while the car is plugged in or charging. With `person`, the car is hidden while nobody is home, unless it draws power
- New: `house` with `panels`, `windows`, `person`, `weather`, `garden`, `wall_color`, `roof_color` and `positions`. Labels can be moved with the layout assistant, stored separately from the other layouts
- Works per card, per view and per window orientation, follows light and dark themes, and is in the visual editor
- New: `house.devices` shows the devices of all zones in the house view, in three ways: `cutaway` opens the gable wall and puts every device into a room as a small object that lights up while it runs (the house grows up to four floors), `list` shows them top left sorted by consumption, `tiles` puts tiles with switches below the house. `cutaway+tiles` combines both
- New: `house.picker` adds a button to the card to choose between the three; every browser remembers its choice per view
- New: peak guard in the house view. With `grid.peak` configured, a green light sits on top of the pylon and a ring with a check mark above it fills up with the expected result of the running quarter hour. It becomes a yellow, then red warning sign, and the grid line takes the same colour. The label says how much power is still free, how much is too much and when a new monthly peak can no longer be avoided. `grid.peak.min` sets a floor (minimum billed power), `house.peak_guard: false` switches it off
- New: underground garage in the house view (`house.garage`). The car stands below the driveway and the gate really opens and closes. The lamp above the gate is red when closed, green when open and flashes orange while moving; the light inside comes on when the gate opens. Tap the gate to operate it (asks first). When the car is away, its label shows the gate instead
- New: seasons in the house view. Trees, lawn and a detail in the garden follow the date (southern hemisphere supported). Snow lies on the roof when the weather entity reports snow and stays until it thaws, calculated from the weather of the last 5 days. From 1 December to 6 January there are fairy lights, a decorated tree and a wreath; the lights come on when it is dark. `house.seasons`, `house.snow` and `house.christmas` switch each part off or fix it
- A view can extend `house` and `car` instead of replacing them, for example `house: {devices: tiles}`
- The other layouts are unchanged

## 1.3.4

Status circles

- `size` has no fixed maximum any more (was 1.6): the circles can be as large as the card is wide. The slider in the visual editor goes up to 6, YAML accepts more
- Icon and text inside a status circle never overlap and always stay inside the shape (circle, square, hexagon): when space runs short, the icon shrinks first, then the text. Before, the text sat at a fixed height and ran into the icon with larger sizes or `font_size`
- Without `font_size`, the text grows with the circle from size 1.6 on; `font_size` goes up to 10 (slider up to 6)
- The name below a status circle no longer touches the circle with a large font, and longer names fit under larger circles before they are shortened

Header

- New: `datetime_size` sets the size of date and time in the header (factor, 1 = normal, 0.5 to 6; slider in the visual editor up to 4)

## 1.3.3

Fixes

- Positions: if reading the stored positions from Home Assistant failed (connection briefly gone), the card still saved and overwrote the stored positions of every other card, view and device with only its own entry. It now skips the save and retries at most every 30 seconds
- Status circles: `font_size` was ignored for the value text, the update set a fixed size again
- Time travel: after switching dashboard views, releasing the slider was no longer noticed, which blocked picking up positions from other devices until the page was reloaded
- Self-consumption counted battery export as solar export and showed too little
- Time travel label shows days from 100 h on (`vor 5 d 0 h` instead of `vor > 99 h`)
- Status without `kind`: `light.*`, `switch.*`, `input_boolean.*` and `fan.*` show on/off with a matching icon instead of open/closed with a door, numeric sensors show their value instead of a permanent `offen`
- Switches and locks pressed during time travel use the current state instead of the historic one (a lock got `unlock` instead of `lock`)

Performance

- The card redraws only when an entity it shows changes, not on every state change in Home Assistant
- `warn_after` no longer redraws the whole card every second while waiting; the status refreshes exactly when the time is reached, and `open for … min` every 30 seconds
- The card style is parsed once and shared by all cards instead of on every rebuild, which makes dragging in the layout assistant smoother. Older browsers get it inline as before

New

- `battery.min_soc` and `battery.max_soc` (number or entity, e.g. the discharge and charge limit of the storage): `info.battery_time` counts down to the discharge limit and up to the charge limit instead of 0 % and 100 %
- `layout_id` is in the visual editor. Setting it for the first time keeps the positions stored so far, and the layout assistant warns when two visible cards share the same storage slot
- Line labels show W below 1 kW (`300 W` instead of `0.30 kW`)

## 1.3.2

- Battery with `soc_in_circle`: the icon is now on top, the state of charge below it and the values after that, as in the other circles
- Circle names no longer touch a line: if a name (with its second line) sits on a line, it moves a little, up or down beside the circle, sideways above or below it
- `flow-card-vaw.js` is attached to every published release by a GitHub Action, so HACS downloads it from there and GitHub counts the downloads. The README shows them as badges

## 1.3.1

Meter readings

- New: a device whose sensor reports energy (kWh, Wh, MWh or `device_class: energy`) is shown as a meter reading, e.g. `2472 kWh`, instead of being misread as power. `meter: true` forces it for sensors without a matching unit, `decimals` sets the decimal places
- A meter reading is not counted as consumption: it stays out of zone sums, the `rest` circle and the house ring
- The dots on its line run only while the zone in front of it draws power, and the circle glows together with that zone. In the engineer layout it is labelled `Zählerstand` and its wire follows the zone the same way

Zones and house ring

- Zones and devices with `no_link: true` no longer show up in the outer ring of the house, since they are not connected to it
- Zone frames (`frame: true` / `zone_frames: true`) are drawn for zones without devices too, around the zone circle and its name, and can be moved and resized in the layout assistant like the others

Limits

- Up to 40 status entries instead of 12 (each still with up to 16 entities)
- Up to 40 devices per zone instead of 8

Engineer layout

- Grid wires show the current grid colour (import/export), the wires at the inverter stay white. The battery wire takes the discharge colour while discharging and stays red otherwise

## 1.3.0

Engineer layout (schematic)

- New: `layout: engineer` draws the card as a wiring schematic instead of circles. Solar, battery, inverter, grid, house, zones, devices and sub-devices become circuit symbols (PV module, battery, inverter, pylon, house, meter, sub-distribution board, loads) on a drafting sheet with a fine grid and a frame
- Right-angled wires with bus bars: every parent feeds a vertical bus, each target gets its own branch, junction dots sit on the T-joints. Each wire segment carries the sum of the targets behind it, so the moving dashes show the real flow in the right direction
- Labels in monospace below each symbol: name, value (one decimal below 100 W, kW from 1 kW) and state (Erzeugung, Laden/Entladen with state of charge, Bezug/Einspeisung, Verbrauch, Aktiv). Idle devices turn light instead of being dimmed
- New `inverter:` (`name`, `power`) between solar/battery and grid/house; without a sensor its value is solar + discharge - charge. `inverter: false` connects the sources straight to the bus
- 15-minute peak as a meter next to the grid with a measuring wire, coloured by ok/warning/alert; grid and zone phases as a value line; meter readings above the pylon
- Loads use `engineer.load_symbol` (`resistor`, `resistor_iec`, `socket`, `plug`, `box`); single devices can pick their own with `symbol:` (also `board`, `car`, `lamp`, `motor`, `heat`, `meter`), otherwise the symbol follows icon or name
- Optional title block below the plan (`engineer.title_block: true`): title, date, time, house load, self-sufficiency, weather and every value of the info line as cells. Off by default, then header and info line stay as with the circles
- `engineer.colors` changes single colours, `engineer.grid: false` hides the sheet grid; without an own background the schematic is navy
- Layout assistant works in the schematic: symbols can be dragged, the wires follow. Positions are stored apart from the circle layouts (`engineer.positions` in YAML)
- Can be combined per orientation and per view, e.g. `layout: {v: vertical, h: engineer}`

Status

- New: colours of the status circles, chips and badges can be set in the visual editor: `closed_color`, `open_color`, `moving_color` (while opening/closing), `alert_color` and `unknown_color` (unavailable). In YAML each sensor in `entities` can carry its own colours as well
- An own `closed_color` is drawn at full strength instead of the faded default
- New: a view can show only the status circles. A `show` list naming only status parts (`status`, `status_circles`, `status_chips`) hides the house and the whole energy flow, the status circles move to the top and the card is only as tall as they need. `hide: [home]` does the same; add `home` to `show` to keep the house

Layout assistant

- The bar with Raster, Rückgängig, Zurücksetzen, YAML and Fertig sits below the card now instead of covering its lower edge, so a status circle dragged down stays visible and the card grows with it on release (also in full screen)

## 1.2.3

Positions across devices

- Fix: positions saved on one device were lost as soon as a second device saved. Each device pushed its whole local store to Home Assistant, so the last writer wiped the other one's layouts. A save now re-reads the stored state and writes only its own entries into it
- Positions are picked up while the card stays open: at most every 15 seconds, and immediately when the window is focused again. A change made on the phone shows up on the desktop without `Ctrl+F5`
- Resetting a layout reaches the other devices too now; it leaves a delete marker instead of only dropping the entry locally

Layout assistant

- New: `Rückgängig` takes back the last single step - one circle, one frame, one line corner - instead of discarding the whole arrangement. Up to forty steps; a tap that moves nothing does not use one up
- New: `für hochkant übernehmen` copies the current arrangement to the other orientation. Positions stay stored per orientation, the button is the shortcut when both should look alike
- New: the dashed zone frame can be dragged on its own and resized at its four corners; the circles inside stay where they are. Stored as `zf_<zone>` with `x`, `y`, `w`, `h`, where `w`/`h` are changes against the automatic box, so the frame keeps following the circles
- New: every line carries two handles, one on each of its right-angle corners. Dragging a corner sets that bend, and the side a line leaves or enters a circle on follows from where its corner sits - put the first corner below the circle and the line leaves downwards. The anchor point slides along the circle's edge with it. Stored as `ln_<line>` with `c1: [x, y]` and `c2: [x, y]`
- Fix: the card jumped and rescaled several times a second while something was dragged, visible as a crawling grid. The canvas now keeps exactly the size it had before the drag and is measured again only on release
- Fix: opening or closing the assistant, and switching views, dropped the card out of full screen. Full screen is requested on the card element itself now, not on the `ha-card` inside it that is rebuilt on every redraw

Lines

- Lines leave a circle from the middle of its side, evenly spread around that middle, 18px apart where the circle is big enough. They used to be counted separately upwards and downwards, which left the bundle off-centre, and the gap shrank with every additional line
- Fix: lines crossed each other on the way to the devices. The one heading furthest out turns closest to the circle now and the middle ones turn last, so no line has to cross another's vertical run

Other

- Fix: in full screen the card is opaque even when its background is set to transparent. The dashboard and other cards used to show through, including their time-travel bars
- Fix: the time-travel label no longer changes the slider's width when it switches from "Jetzt" to a date, so the slider stops jumping out from under the pointer. It also holds still while the slider is being dragged
- Fix: icons of status circles drifted below their circles when a dragged status circle reached past the lower edge of the card

## 1.2.2

- `layout` can now be set per window orientation: `layout: {v: vertical, h: horizontal}` picks the vertical build-down layout while the window is portrait and the horizontal one while it is landscape. `portrait`/`hochkant` and `landscape`/`quer` work as key names too
- A missing side falls back to the obvious default (portrait vertical, landscape horizontal); a plain `layout: vertical` or `layout: horizontal` keeps working unchanged
- Rotating the device switches the layout right away, without a reload, and loads the positions the layout assistant already stores separately per orientation
- Visual editor: Layout has a third choice, “Je nach Ausrichtung des Fensters”, plus one select each for portrait and landscape
- Views can now show or hide the status entries too: `status` works in `show` and `hide` like the other parts, and `status_circles` (the circles at the bottom) and `status_chips` (the chips in the header and info line) address the two halves on their own. Note that a view with a `show` list that does not name any of them no longer shows the status entries
- Fix: the `rest` circle stayed visible in views that hide the devices (`show: [grid, solar, battery]` or `hide: [devices]`), showing the whole house consumption. It now follows the devices, and `rest` can be named in `show`/`hide` to control it on its own
- Layout per view (tab): a view can set `layout` itself, as a single word or as the `{v, h}` object, and it overrides the card. The visual editor now has those three fields on every view as well, so e.g. the “Alles” tab can follow the orientation while “Geräte” stays vertical

## 1.2.1

- Layout assistant: circle positions are stored separately for portrait and landscape. Moving a circle in one orientation no longer changes the other, and rotating the device loads the matching layout without a reload
- Positions saved so far keep working: they are the starting point for both orientations until a circle is moved in that orientation for the first time

## 1.1.1

- Layout assistant: the small circles (solar panels, batteries, phases L1-L3, peak, sub-devices) can now be dragged one by one, with grid snapping and alignment guides; the canvas grows or shifts so nothing is cut off. Status circles are movable too, all the way to the top
- Layout assistant: grid (10 units) and pink alignment guides that snap to the centre of other circles, switchable with the grid button
- Per-circle diameter slider (`size`, 0.5 to 1.6) for main circles, zones, devices, sub-devices, phases, panels, batteries and status circles
- Font size per circle (`font_size`, 0.5 to 2.5) or following the circle size (`font_follow_size: true`)
- Collection circle `rest` (house consumption minus all zones and devices, never negative)
- Fix: header and info line of status entries were empty after a redraw (view switch, layout assistant, time travel)
- Fix: status chips in the header no longer hide under the time travel and layout buttons
- Visual editor re-ordered by topic (card, views, layout and time travel, data, appearance); every option is still there

## 1.1.0

- **Security:** all values from the card configuration (names, icons, colours, titles) are now escaped or validated before they are put into the card's markup. Unsafe colour and icon values are ignored, names containing HTML are shown as plain text.
- Views (`views`): tabs in one card, each with its own settings, `show` / `hide` to show only parts (for example only solar or one zone), `default_view`
- Layout assistant (`layout_assistant`): drag the circles, positions are remembered per user and view, `positions` for a permanent layout; the canvas grows so moved circles are never cut off
- Time travel (`time_travel`): slider to show the values of an earlier time (history)
- Zone frames (`zone_frames`, per zone `frame`), circles without connection line (`no_link`)
- Custom icons and images (`custom_icons`, `my:name`, image URLs), floating value labels on lines (`line_labels`, per circle `line_label`)
- CO2 chip in the info line (`info.co2_entity`, `co2_factor`)
- Several dots per line (`flow_dots`), line gradient, square line corners, fill level, more weather effects
- Particle markers: `flow_marker: spark | drop | particles`
- Visual editor reorganised into sections, Safari fixes for number positions and gradients

## 1.0.3

- Design themes (`theme`) and 15 backgrounds: presets, custom colour, gradient or image
- Animated backgrounds (drifting colours, stars), automatic day/night background, weather background
- Circle styles (flat, glass, neon), circle shapes (circle, square, hexagon), size (global and per circle)
- Compact mode (off / auto / on)
- Sparklines (mini history curve in the circles)
- Line styles (dashed, dotted, flowing dashes, neon), arrow and diamond markers
- Numbers count smoothly to new values (`number_animation`)
- Status entries: smoke, gas, CO, water, motion, presence, light, switch, temperature, humidity and any entity, with warn/alert thresholds or text states
- Zoom in fullscreen now fills the whole screen instead of being clipped
- Visual editor has all new options

## 1.0.2

- First public release via HACS custom repository
