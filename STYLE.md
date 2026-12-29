# Art style — "matte storybook, cold light"

Binding for everything new in this game (decided by the user, set by the penguin). Do not change it unless the user says so explicitly.
Audience: kids around 12 — not babyish, not neon. Soft and cute for the hero, moody and calm for the world.

## Rules
- **Matte, flat-ish colour with gentle gradients.** No glossy highlights, no pure white (`#fff` only for tiny eye sparkles), no neon.
- **Very thin outlines.** Outline colour is warm brown `#5a4636` (`PALETTE.outline`). Nominal widths 2.5–3 are drawn at ×0.32 (`OUTLINE_K` in `art.js`), i.e. about 1 px on screen. Background layers have no outlines at all.
- **Shapes:** hero and creatures are round and compact (egg bodies, short limbs, big eyes). The world is angular and calm (ice blocks, jagged peaks, soft snow mounds).
- **Shading:** two or three tones per object — a lit side, a shaded side (see `shaded()` in `art.js`), plus a soft gradient. Light comes from the **right** (low polar sun). Far layers fade into pale haze (`haze()`).
- **Texture:** every texture made with `makeTexture()` automatically gets chalk/paper grain (`grain()`), and the page has a paper overlay + vignette in `css/style.css`. Never draw textures by other means.
- **Setting:** Antarctica — ice, snow, icebergs, glaciers, cold light. No pine trees.
- **UI:** dark translucent panels `rgba(24,36,42,.72)`, gold `#e8b66d` accents/borders (2 px), cream text `#f1e8d3`, Bebas Neue for title/buttons, Baloo 2 for small text. All German.
- **Spelling:** Swiss German, always `ss`, never the sharp s.

## Palette (also in code as `G.art.PALETTE`)
| Use | Hex |
|---|---|
| Penguin back / lit back | `#34404c` / `#4b5a69` |
| Penguin belly / belly shade | `#eef0ea` / `#cfd6d6` |
| Feet, beak | `#e2994f` |
| Flippers | `#2b3540` |
| Eyes | `#1b2026` (tiny white sparkle) |
| Cheeks | `rgba(226,140,130,.45)` |
| Snow: light / mid / shade | `#f1f5f6` / `#dce6ec` / `#aebfcc` |
| Ice: lit / shade | `#c3dde4` / `#6c97a8` |
| Iceberg: lit / shade | `#e8f0f4` / `#a3bbcb` |
| Dark foreground ice | `#243849`, `#31495e` |
| Sea | `#6f93a8` → `#527a92` |
| Sky top → horizon | `#456a8a`, `#7fa2b8`, `#c9d9df`, `#e6eceb` |
| Haze colour | `226,234,238` |
| Water: light / mid / deep | `#7fb0c4` / `#4f8099` / `#1f3d55` |
| Water haze colour | `63,111,137` |
| Sand / sand shade | `#d6c9a3` / `#9a8f6e` |
| Kelp: near / dark / far | `#4f8f6f` / `#2f5a4e` / `#3a6e60` |
| Coral, ochre, violet | `#c98b7b`, `#c9a35b`, `#8f86a8` |
| Rock: base / lit / shade | `#6f8a8c` / `#9fb8b4` / `#4a6670` |
| Wood: base / lit / shade | `#8a6b52` / `#a78566` / `#6a4f3c` |
| Houses: red / ochre / blue / sage | `#b9705f` / `#d1a85b` / `#6f93a8` / `#8f9f7a` |
| Roofs, lamp posts / lit windows | `#4a5a6a`, `#3a4a5a` / `#f2c27a` |
| Polar bear fur / shade | `#eef0ea` / `#cfd6d6` |
| Stall awning stripes | `#b9705f` / `#f1e8d3` |
| Gold accent / cream text | `#e8b66d` / `#f1e8d3` |

## How things are built
- `js/art.js` — style kit and background art.
  - `PALETTE`, `soft(g, shapes, fill, lw)` (thin-outlined matte shape), `shaded(g, pathFn, base, lit, shade, x0, x1)`, `gradient`, `haze`, `ridge` (seamless noise), `fillPath`, `circle/ellipse/poly`.
  - `makeTexture(w, h, draw, repeat)` turns a 2D-canvas drawing into a Three.js texture (outline thinning + grain are applied automatically).
  - `layers.*` — the parallax layers (sky, sun, clouds, mountains, hills = sea & icebergs, trees = glacier seracs, ground = snow, front = foreground).
- `js/hero.js` — the penguin as a cut-out puppet. Body **and** head are one egg-shaped sprite with the face painted on (no gaps). Separate sprites only where something moves: two feet, two flippers, two eyes.
  - Animation lives in `update(dt, move, wantJump)`: idle breathing, waddle (body sway, feet lift), flippers flap, squash & stretch on jump, eyes wander slightly.
  - New creatures: copy this structure — one main body sprite, few moving parts, `PALETTE` colours, `soft()` outlines.
- `js/world.js` — orthographic camera, parallax layers (`SPEC`), scrolling.
- `js/input.js` — touch, mouse and keyboard in one place. `js/main.js` — loop and screens.
## Worlds and scenes (how to add content)
- `js/config.js` — all tunable constants (world length, igloo/iceberg/pool positions, sea length, speeds, hero size).
- `js/themes.js` — a **theme** = the parallax layers of one world (sky, sun/light, 5 layers, front layer). New world → new theme + draw functions (`art.js`, `art-sea.js`). Every theme needs the same layer count so the hero keeps its draw order.
- `js/scenes.js` — scene manager. A **scene** = `{ id, theme, hud, hint, enter(ctx, opts), update(dt, ctx), exit(ctx) }`; `ctx.go(id)` switches instantly, `ctx.transition(id, opts)` fades (used for ice ↔ sea).
- `js/scene-ice.js` — `welcome` (endless gentle scroll) and `ice` (finite world: iceberg ramp + slide, hole in the ice, igloo as the goal at the end). Camera/hero stop at the edges (`G.cameraFor`).
- `js/scene-sea.js` — `sea` (free swimming, fish, bubbles; the "Oberwelt" signpost (tap/click or E) or the surface is only a border).
- `js/art-city.js` + `js/scene-city.js` — `city` (snowy polar town: wooden houses with snowy roofs, glowing windows, chimney smoke, lamps, snowman; "Eiswelt" signpost leads back). The "Stadt" signpost in the ice world leads in.
- `js/state.js` — `G.state` = fish and coins, saved in localStorage (`G.state.add('fish', 1)`); the HUD counters (top right) update automatically. Fish are caught by swimming into them (`CATCH_RADIUS`), the polar bear at the town's market stall (`STALL_X`) pays `COINS_PER_FISH` coins per fish.
- `js/art-wood.js` (logs, furniture, igloo interior) + `js/iglu-ui.js` (the igloo panel: build chair / table / bed for 3 wood each; built furniture is shown inside and saved in `G.state.furniture`). Logs lie behind the igloo (`WOOD_X`), are picked up by walking over them and regrow after `WOOD_RESPAWN_SEC`.
- Tappable things (hole, signposts) are *hotspots* (`G.hotspots` in `scenes.js`): nearest one within reach shows a prompt, E / click / tap uses it.
- Props (igloo, iceberg, fish…) are meshes added with `world.addProp(mesh, front?)` and removed in `exit()`.
- The hero has: `update()` (walk/jump, optional terrain height), `setSlide(angle)` (belly-slide pose), `updateSwim()` (torpedo pose), `reset()`.

- Everything is static files with relative paths (Cloudflare Pages). Three.js is vendored in `vendor/`.


## Inside the igloo (scene `igloo`, theme `inside`)
- Own world (`js/scene-igloo.js`, art in `js/art-inside.js`): one door (daylight arch) on the left = the only exit to the ice world, workbench (opens the build panel), then the small cosy room with a rug, a lantern and all built furniture standing in a row (beds, tables, chairs). The world gets longer when there is a lot of furniture.
- The theme keeps the same 5 layers + front as every theme (unused layers draw nothing); walls = snow-block courses in warm lantern light (cream/amber), floor = warm grey. Same palette, thin warm-brown outlines, chalk grain.
- Furniture sprites come from `G.art.furnitureTexture(kind)`; the scene re-places them whenever `G.state.furniture` changes. Furniture is saved in localStorage, so it is there again after a restart.
- Outside, the igloo hotspot ("Ins Iglu gehen") now leads in; building happens at the workbench inside.

## Hidden wood
- 6 logs (`WOOD_X`), each tucked under a snow mound (`G.art.moundTexture`), only the log's tip peeks out; 5 decoy mounds (`WOOD_DECOY_X`) hide nothing. Pickup radius `WOOD_PICKUP` 28.

## Shop (the seal, in the town)
- Seal + shop counter with a blue striped awning (`G.art.city.sealTexture/shopTexture`), hotspot at `SHOP_X`, panel in `js/shop-ui.js` (same panel style as the igloo panel). Everything costs `SHOP_PRICE` (5) coins and can be bought as often as you like.
- Clothes (hat, scarf, boots; `js/art-items.js`) are worn by the penguin as soon as one is owned; toys (ball, boat, teddy) stand on the rug in the igloo (max 8 each). Counts are in `G.state.items`, saved in localStorage.

## Choosing the penguin (boy / girl)
- After "Los geht's!" a small panel ("Wer bist du?") appears at the top; the live penguin below changes with the selection. Mouse/touch: tap a button; keyboard: arrows/A/D choose, Enter/Space confirm. Saved in `G.state.gender`; "Zurück" → start screen → choose again.
- Girl = same penguin plus a pink bow (`G.art.itemTexture('bow')`, `PALETTE.bow`) on top of the head, no hair. A bought hat replaces the bow.

## Bottles, sickness and the doctor
- Sea: 7 glass bottles (green, brown, blue; `js/art-trash.js`) float and bob; swim into one to pick it up (counter in the HUD, `G.state.trash`). Picked-up bottles reappear elsewhere.
- At `TRASH_LIMIT` (3) bottles the penguin is sick (`G.state.sick`): greenish tint, red trash counter, no more bottles. While sick only fishing, selling fish and the doctor work (wood, workbench and the seal's shop show "Du bist krank: erst zum Arzt").
- Doctor's practice in the town (`DOCTOR_X`, white hare in a window, red cross): costs `DOCTOR_PRICE` (30) coins, heals and resets the bottle counter to 0.

## Ball physics in the igloo
- A bought ball (max 3) is a real object in the igloo scene: gravity, bounces on floor and walls (stays inside the room), rolls out and stops. Kick it by walking or jumping into it, by tapping it (flies away from the penguin) or by pressing E next to it.

## Update: igloo inside (blue, low) and the doctor
- Igloo inside is now cool ice-blue (blocks `#4a7aa6`…`#a9cde6`, floor `#b4d0e4`) with a low, darker blue block ceiling (curved lower edge at screen height 440), shorter room (`INSIDE_LENGTH` 1050; grows with many furniture). The lantern still glows warm.
- The doctor is an arctic fox (Polarfuchs), not a hare.

## Wood on the mountain
- The logs now lie on a snow mountain behind the igloo (`MOUNTAIN_X`, profile `MT_PROFILE` in `scene-ice.js`, gentle slopes up and down; `terrain()` is the max of iceberg and mountain). Logs and decoy mounds sit on the slopes at terrain height; the log is still tucked under a snow mound with only the tip showing.

## Update: wood on the high mountain (stones to hop on)
- The mountain behind the igloo is higher (plateau 220 above the ground, steep cliff, no snow mounds any more). The only way up is three stones (flat tops, 100 / 140 / 180) the penguin has to hop over; the 6 logs lie in a row on the plateau. Falling back down is harmless (you just land on a stone or the pit floor).
- Physics: stones are one-way platforms (`stoneTop`), cliffs block walking (`terrain(nx) > height + 14`), gaps between stones are small (45) and steps are +40, so touch and keyboard hopping is easy.

## Hearts, new game, chest, restaurant and cinema
- Hearts bar (5) next to the counters: one heart is lost per minute of play (`HEART_SECONDS`), at 0 the penguin is sick (doctor, 30 coins, refills all hearts and clears bottles). Fish menus (restaurant, `MENU_PRICE` 5) give +1 heart; when hearts are full nothing is charged.
- "Neustart" button (HUD, under "Zurück") opens a safety question; Yes wipes everything incl. the saved game and returns to the start screen.
- Igloo: a chest (`G.art.inside.chestTexture`, hotspot "Kiste öffnen") holds all bought teddies (panel with teddy icons); balls are not in the chest (they roll around), the boat stays on the rug.
- Town is longer (`CITY_LENGTH` 2800): cinema (`CINEMA_X`, red building with marquee) and fish restaurant (`RESTAURANT_X`, walrus chef).
- Cinema scenes: `foyer` (exit door, popcorn stand 5 coins, doors "Saal 1" / "Saal 2") and `saal` (screen with a live canvas film, curtains, seats). The films: see "Kinofilme" below. The popcorn bag is only held inside the cinema scenes.

## Herz-Uhr (Echtzeit)
- Alle 60 s echter Spielzeit geht 1 Herz verloren (`G.scenes.clock`, pro Frame max. 1 s).
- Läuft in allen Szenen mit Anzeige, auch bei offenen Menüs und Szenenwechseln; pausiert nur auf dem Startbildschirm und bei verstecktem Tab.
- Essen eines Menüs setzt die Uhr nicht zurück.

## Steuerung / Bodenkontakt
- Kleine Gefälle (Rampe, Berghang) lassen den Pinguin am Boden kleben; nur Abbrüche > 26 Einheiten zählen als Fallen (kein Ruckeln mehr beim Bergablaufen).
- Sprung-Puffer 0,16 s und Koyote-Zeit 0,12 s (hero.js); Sprunghöhe etwas größer (vy 1180).
- Sprungtaste gedrückt halten = weiterhüpfen (`G.input.consumeHop`, nur Eiswelt), Hoch + Links/Rechts reicht für den Berg. Steine ein wenig näher (u 390/510/630).

## Spielplatz (Eiswelt)
- Zwischen Stadt-Schild und Iglu (`PLAY_X` 2220; Iglu/Berg/Holz um 700 nach rechts verschoben, WORLD_LENGTH 4500). Keine E-Orte.
- Trampolin: Holzbeine, Federn, korallenrote Matte mit cremefarbenem Rand; draufsteigen = hochhüpfen (vy 1500, Sprungtaste halten 2000).
- Rutsche: Holzleiter (hochlaufen), Plattform, koralle Rutschbahn; von der Plattform nach rechts gehen = rutschen (`slideKind 'play'`, kein Szenenwechsel).

## Flugplatz
- Schild „FLUGPLATZ" rechts in der Stadt (`AIRPORT_X` 2950, Stadt 3100 lang) → Szene `airport` (`scene-airport.js`): Piste, ein schönes Flugzeug (creme, koralle Streifen/Heck, goldener Flügel, ohne sichtbaren Piloten) und großes Flughafengebäude (anklickbar, E). Rückweg: Schild „STADT" links.
- Innen: Szene `terminal` (Theme `terminal`, `art-airport.js`): helle Halle mit großen Panoramafenstern aufs Rollfeld (Berge, Schnee, Piste, kleines Flugzeug), Fliesenboden, Ticket-Schalter, Flugsteig-Tür, Ausgangstür. Südsee folgt.
- Flughafen-Laden (gescheckte Robbe hinter Holztheke (ihr Zwilling verkauft die Tickets am Schalter), `goods-ui.js`): 2 Rucksäcke (auf dem Rücken getragen), 2 Koffer (in der Hand getragen), Sandwich/Kuchen (+1 Herz), alles 5 Münzen. Nichts steht im Iglu.
- Lange Schildwörter werden automatisch kleiner gesetzt.

## Titel & Name
- Das Spiel heißt „Pingu Life" (Startbildschirm, Browser-Tab). Startablauf: Startbildschirm → Name eingeben (max. 12 Zeichen, gespeichert, beim nächsten Start vorausgefüllt) → Junge/Mädchen → Spiel. Der Name steht als Chip ganz links in der Zählerleiste oben rechts (`#nameTag`). Neustart löscht den Namen.

## Südsee, Ticket, Muscheln
- Ticket (50 Münzen, `items.ticket`) am Terminal-Schalter; am Flugsteig wird es eingelöst → Szene `beach` (`scene-beach.js`, `art-beach.js`, Theme `beach`). Rückweg: Schild „FLUGHAFEN" (kostenlos).
- Strand: warmer matter Himmel, türkises Meer, Palmen, Sand, Hängematte. Muscheln (6, wachsen nach 60 s nach) werden beim Drüberlaufen gesammelt (`state.shells`, Zähler im HUD); der Krebs kauft sie für 2 Münzen. Strandbar mit Schildkröte: Kokosmilch 5 Münzen, +1 Herz.

## Rucksack-Button
- Immer sichtbarer goldener Button „Rucksack" links unter „Neustart" (Taste I, Esc schließt): zeigt alles Gekaufte/Gebaute mit Anzahl (Kleidung, Spielzeug, Teddys, Rucksäcke, Koffer, Flugticket, Möbel), kein Essen. Kleidung, Rucksäcke und Koffer lassen sich dort an-/ausziehen (`state.wears / toggleWear`, gespeichert in `off`).

## Flug
- Am Flugsteig (Ticket nötig) steigt man ins Flugzeug: Szene `flight` (Theme `cabin`): helle Kabine mit runden Fenstern, durch die Himmel und schnelle Wolken ziehen, blaue Sitze, Teppich. 8 s Flug (`FLIGHT_SECONDS`), überspringbar mit E oder Tippen; danach Südsee. Rückweg: Schild am Strand → Rückflug → Flughafen (Flugsteig).

## Strandparty
- Südsee, rechts (`PARTY_X` 2400): bunte Tanzfläche (Fliesen), DJ-Papagei (rot, Kopfhörer) am Plattenspieler-Tisch, zwei Lautsprecher, Lichterkette (Farben wechseln im Takt), zwei tanzende Krebse. E oder Tippen auf die Tanzfläche = tanzen (`hero.setDance`: auf dem Takt hüpfen, Flossen hoch); Laufen/Springen beendet den Tanz. Keine Belohnung, nur Spaß.
- Musik (`music.js`): live mit Web Audio erzeugt (118 BPM, Bass, Kick, Hi-Hat, Klatschen, Arpeggio), keine Audiodateien. Startet nahe der Party, lauter in der Nähe. Sichtbarer Knopf „Ton an/aus" (links unter „Rucksack"), Taste M; die Einstellung wird gespeichert.

## Haustierladen
- Stadt rechts (`PETSHOP_X` 2800, Stadt 3500 lang, Flugplatz-Schild bei 3350): mintgrünes Häuschen mit Schneedach, Markise rot/creme, Holzschild „HAUSTIERE" mit goldenen Pfoten, Schaufenster mit Pfote, Holztür. E/Tippen → Szene `petshop`: ein leerer ruhiger Raum (Theme `room`, mintgrüne Wand, Holzboden), nur die Ausgangstür. Wird später gefüllt.

## Haustiere
- Haustierladen innen: Walross (braun, Stoßzähne, grüner Schal) hinter Holztheke „EIER & HÄUSER". Ei 50 Münzen, Mini-Haus 5 Münzen (max. 5 Häuser). Ei: cremefarben mit türkisen Tupfen; Haus: Holz mit rotem Dach.
- Ei füttern im Rucksack-Fenster (1 Fisch pro Fütterung, 5×) → ein graues Pinguin-Küken schlüpft (immer derselbe Typ). Jedes Küken braucht ein eigenes Mini-Haus (`state.activeChicks`); die Häuser stehen in der Eiswelt rechts neben dem Iglu (Berg/Holz dafür um 400 verschoben).
- Küken laufen dem Pinguin nach (`followers.js`, max. 5, folgen seiner Spur mit Verzögerung, nicht im Meer). Am Haus: E/Tippen „Küken ins Haus schicken" → sie bleiben dort; „Küken rufen" holt sie wieder.
- Musik am DJ-Pult wechseln (E): Strand-House, Calypso, Disco, Chillout.

## Schnee
- Es schneit zufällig in der Eiswelt und in der Stadt (`snow.js`, Overlay-Canvas hinter HUD/Hinweisen, `pointer-events: none`): weiche, matte Flocken in 3 Tiefenebenen (klein/langsam bis groß/schneller), leichtes Wehen. Alle 60–180 s für 20–40 s (`SNOW_GAP_*`, `SNOW_LEN_*` in config.js), sanftes Ein-/Ausblenden. Nicht im Meer, in Gebäuden und an der Südsee.

## Küken (Mini-Pinguine)
- Jedes Küken ist eine halb so große Kopie des Pinguin-Puppen-Rigs (`G.Hero(group, {gender, acc})`, Gruppe Skalierung 0.5), kein eigenes Sprite. Gleiche Größe überall, auch am Iglu-Haus.
- Zufälliges Geschlecht (Mädchen mit rosa Schleife) und ein eigenes Accessoire (Mütze, Schal, Sonnenbrille, Krone, Blume), das noch kein anderes Küken der Runde hat. Gespeichert in `state.chickList`.
- Mini-Häuser sind kleine Iglus (Eisblöcke, dunkler Bogen-Eingang, 72×54). Küken im Haus stehen davor.
- Küken laufen, schwimmen, rutschen und tanzen dem Pinguin überall nach (außer im Haus), gezeichnet knapp hinter dem Pinguin.

## Nordischer Wald (Ausflug)
- Theme `forest`: neblig blaugrüne Fichtenwälder in mehreren Ebenen (Nebelbänke, ferne Kämme, Waldband, nahe Fichten), Schneeboden mit Moos, Nadeln und Steinchen, Farn vorn. Gedämpfte Farben, gleicher kreidiger Look.
- Nur Landschaft, keine Aufgaben: Fichten (mit Schneehauben), Kiefern, Baumstümpfe, bemooste Felsen, Bank, Lagerfeuer (flackert), Elch und Fuchs (still, nur leichtes Atmen). Rückweg-Schild "STADT" links. Schnee fällt auch hier.
- Zugang: Schild "WALD" in der Stadt links neben dem Flugplatz-Schild.

## Muscheln
- Einsammeln durch Drüberlaufen (Radius 70) oder Antippen/Anklicken (Pinguin muss in der Nähe sein, sonst "Lauf näher zur Muschel"). Beim Betreten ein Hinweis. Sprites 54×46.

## Tierfiguren (alle außer dem Spieler-Pinguin)
- Gezeichnet mit dem gemeinsamen Baukasten `js/art-critters.js` im Pinguin-Stil: weiche runde Formen, Verlauf hell oben links → Schatten unten rechts, dünne warme Umrandung, große glänzende Augen mit zwei Lichtpunkten (wie beim Pinguin), rosa Bäckchen, kleines Lächeln.
- Jede Figur hat ein Textur-Paar (Augen offen/zu). Props mit Paar blinzeln automatisch alle paar Sekunden (`world.addProp` → `G.blinkWatch`, `G.blinkTick` im Hauptloop).
- Neue Tiere immer mit diesem Baukasten (`K.body`, `K.eye`, `K.cheek`, `K.nose`, `K.scarf`, `K.pair`) bauen.

## Wald-Erweiterungen
- Zugefrorener Teich (Eis-Ellipse mit Glanzlinien): darüber läuft man 1.9× schneller und rutscht etwas nach. Hinweis "Eis! Hier rutschst du schneller".
- Sternwarte (weißer Turm, blaue Kuppel mit Spalt, Fernrohr): E/Antippen → Innenraum (Theme `observatory`: nachtblaue Wand, runde Himmelsfenster mit Mond und Sternbildern, Fernrohr mit Sternenfakten per E).
- Schild "BERG" → bewaldeter Berg (`woodmtn`): Zickzack aus verschneiten Fels-Absätzen (Einweg-Plattformen), oben Gipfel mit Fahne, Schild "WALD" zurück.

## Musik
- Hintergrundmusik "Fröhlich" (C-Dur, 108 BPM, Glockenmelodie) läuft in allen Welten nach dem ersten Tippen/Taste, leiser (Gain 0.3). Am Strand nahe der Party übernimmt die Partymusik (4 Stile), danach wieder die Hintergrundmusik. Ton-Knopf/M schaltet alles stumm.
- Ein Herz geht alle 3 Minuten weg (`HEART_SECONDS` 180).
- Der Waldberg ist ein echter hoher Berg (Körper-Textur 1340×1060: unten Wald, Fels mit Schichten, oben Schneekappe), 7 Zickzack-Wege (Serpentinen, je 130 hoch) bis zum Gipfel (910) mit Fahne. Die Kamera folgt vertikal (`world.setCamY`): ferne Ebenen folgen fast ganz, Boden bleibt in der Welt.

## Einstellungen
- Chip "Einstellungen" links (unter "Zurück") öffnet ein Fenster mit "Ton an/aus" und "Neustart" (mit Sicherheitsfrage). Diese beiden Knöpfe sind nicht mehr einzeln auf dem Bildschirm. Taste M schaltet den Ton weiterhin um.
- Der Muschel-Zähler ist oben ausgeblendet (auf Wunsch). Muscheln zählt weiter der Krebs im Hinweistext.
- Muscheln wurden aus dem Spiel entfernt (Strand: Krebs winkt nur noch).

## Krank
- Bei 0 Herzen: nur Fische fangen, Fische verkaufen, zum Arzt gehen und die Wege dorthin/zurück (Schilder, Ausgänge). Alle anderen Orte (Laden, Kino, Restaurant, Haustierladen, Flugplatz, Wald, Iglu-Werkbank usw.) zeigen 'Du bist krank: erst zum Arzt'. Spots mit `sickOk: true` sind erlaubt (zentral in `G.hotspots.active`).

## Souvenirstand
- Auf dem Gipfel des Waldbergs: Holzstand mit Streifendach, Murmeltier-Verkäufer (Pinguin-Stil, blinzelt), 3 Andenken à 5 Münzen: Schneekugel, Berg-Wimpel, Anstecker (im Rucksack sichtbar). Kamera folgt bis 800 hoch.

- Jeder Gegenstand (Kleidung, Spielzeug, Rucksäcke, Koffer, Andenken) kann nur 1× gekauft werden ('schon gekauft'). Ausnahmen: Essen, Eier, Mini-Häuser, Tickets.

## Pause
- 'Pause' in den Einstellungen (oder Taste P) hält alles an: Szene, Herz-Uhr, Tiere, Schnee, Musik. Fenster 'Pause' mit 'Weiter spielen' (auch Enter/Esc/P).

## Bahnhof
Jede Landwelt (Eiswelt, Stadt, Wald) hat einen Bahnhof (Bahnsteig, Backstein-Häuschen mit Uhr, rote Dampflok mit Goldstreifen und Rauch). Nicht im Meer und nicht am Strand. E oder Tippen öffnet den Fahrplan (gratis), kurze Zugfahrt, Ankunft am Bahnhof der Zielwelt.

## Personalisieren
Iglu außen (Wand, Türlicht) und innen (Wand, Boden, Teppich), Möbelholz und Stoff sind frei färbbar (Farbknöpfe im Iglu-Fenster, Paletten in js/paint.js, Index 0 = Originalfarbe). Neue Möbel: Sofa, Regal, Lampe, Pflanze, Schrank, Kamin. Pastellfarben bleiben der Standard.

## Zu zweit (Multiplayer ohne eigenen Server)
- Zwei Geräte: eines öffnet ein Spiel (5-stelliger Code ohne I, O, 0, 1), das andere tippt ihn ein. Knopf „Zu zweit spielen" auf dem Startbildschirm, Chip „Zu zweit" links (Taste G). Allein spielen geht wie bisher; ohne diesen Knopf wird nichts geladen oder kontaktiert.
- Technik: `js/net.js` (WebRTC mit `vendor/peerjs.min.js` 1.5.5; kostenloser fremder Vermittlungsdienst PeerJS, umstellbar mit `CONFIG.PEER_SERVER`), `js/mate.js` (zweiter Pinguin, Namensschild, Chip), `js/duo-ui.js` (Fenster).
- Bisher gemeinsam: nur erkunden. Jeder hat seinen eigenen Spielstand. Gesendet werden Name, Junge/Mädchen, Kleidung, krank, Popcorn, Ort und Bewegung. Küken, Iglu-Einrichtung, Tiere, Fische usw. sieht jeder nur bei sich.
- Neue Szenen: `world.setCamera` wie gewohnt benutzen und den Ort in `PLACES` (`mate.js`) eintragen. Teilt sich eine Szene in getrennte Räume, gibt `sub()` die Nummer zurück.
- Neue gemeinsame Aktionen: `G.net.send({ k: '…' })` und `G.net.on('data', …)`; empfangene Werte immer prüfen und nur als Text anzeigen.
- In der Claude-Vorschau ist WebRTC gesperrt: Zu zweit geht nur auf einer echten Webseite (z. B. Cloudflare Pages).

## Alter Zug
- Innen im Zug (Theme `wagon`, `js/art-wagon.js`): altmodisch mit Holzvertäfelung, Bogenfenstern mit Messingrahmen und roten Vorhängen, Lampen, Dielenboden und breiten hellen Holzbänken mit roten Polstern; draussen ziehen Schneehügel und Telegrafenmasten vorbei. Das Flugzeug bleibt modern.

## Ordnung im Bild (Grafik-Kontrolle vom 29.12.2026)
- **Schrift auf Schildern** immer mit `G.art.fitText(g, text, x, y, maxBreite)` zeichnen: sie wird kleiner, wenn das Schild zu schmal ist.
- **Nichts schwebt:** jedes Ding steht mit der Unterkante auf dem Boden, auf einem Möbel oder hängt sichtbar an etwas (Kabel, Haken, Pfosten). Berge und Eisberge unten mit `G.art.fadeFoot` in den Schnee auslaufen lassen.
- **Nichts verdeckt etwas:** Laternen, Bäume, Steine und Tiere nie vor oder hinter Häuser, Bahnhof, Stände, Teich oder Schilder stellen. Verkäufer stehen hinter der Theke, das Gesicht ist frei.
- **Innenräume:** die Wand bewegt sich genau mit den Möbeln (speed 1). Regale und Stehlampen stehen auf dem Boden, nichts hängt vor einem Fenster.
- **Küken** verdecken sich nie: an Land gehen sie in einer Reihe mit festem Abstand, im Meer halten sie in alle Richtungen Abstand (`followers.js`).
- **Handy hochkant:** Knöpfe und Hinweise haben einen eigenen Streifen unter dem Bild (`G.stageH()` statt `innerHeight` für die Bildhöhe benutzen).

## Chat (nur Zu zweit)
- Knopf „Chat“ unter „Zu zweit“, nur wenn verbunden (Taste T, Esc schliesst). Höchstens 80 Zeichen, jede Nachricht mit dem Namen davor, nichts wird gespeichert. Neue Nachrichten erscheinen 6 s unter dem Knopf (`js/chat-ui.js`, Nachricht `{k:"chat", t}`).

## Häuser beim Zu zweit
- Host wohnt bei `IGLOO_X`, der Gast ein Haus weiter (`js/home.js`); dafür wird nur die Eiswelt grösser (Berg und Holz rücken nach rechts). Über beiden Häusern steht der Name. Man kann das andere Haus besuchen: ansehen ja, Werkbank und Kiste nein. Zwischen den Häusern stehen die Mini-Häuser beider; die Küken des anderen folgen seinem Pinguin oder warten bei seinen Mini-Häusern (`G.Followers` mit eigener Quelle). Ändert sich, was die Geräte austauschen, `VERSION` in `js/home.js` erhöhen.
- Neue Einrichtung oder Farben fürs Haus müssen über `G.state.furniture` / `G.state.colors` laufen, dann erscheinen sie auch beim Besuch.

## Wolken
- Alle Wolken kommen aus `G.art.cloudSky` / `G.art.cloud` in `js/art.js` (Farben in `G.art.CLOUD`: `ice`, `beach`, `forest`). Eine Wolke ist ein klarer Haufen aus wenigen grossen, runden Ballen auf fast flachem Boden, oben rechts hell, unten kühl und weich auslaufend.
- Wenige grosse Wolken vorne, kleine blasse weit weg, dazu feine Streifen. Wolken liegen nie übereinander.

## Küken füttern
- Jedes Küken mit Mini-Haus (auch wenn es im Haus bleibt) braucht alle 5 Minuten Spielzeit einen Fisch (`CHICK_HUNGER_SECONDS`), sonst wird es grün; nach weiteren 5 Minuten (`CHICK_GREEN_SECONDS`) stirbt es und verblasst sanft. Bis dahin rettet es ein Fisch. Das Mini-Haus bleibt stehen. Die Uhr läuft wie die Herz-Uhr nur beim Spielen und wird gespeichert (`t` in `state.chickList`).
- Füttern: Knopf „Küken füttern" unter den Zählern oder Taste F = das hungrigste Küken; einzeln im Rucksack (`js/chick-ui.js`). Grün `#8fbf6a` für den Knopf, das Küken färbt sich von hellgrün zu mattgrün.

## Haus wächst mit den Möbeln (nur innen)
- Jedes gebaute Möbel macht den Raum ein kleines Stück länger und höher, ganz gross ist er bei 15 (`HOUSE_FULL`): 450 länger und 90 höher (`INSIDE_GROW`, `INSIDE_UP`). Aussen bleibt das Haus gleich gross (so entschieden).
- `G.home.size()` = 0 … 1, gerechnet aus `G.state.furniture`, nichts Eigenes wird gespeichert; beim Besuch gilt die Grösse des Freundes.

## Ostern
- Knopf „Ostern an/aus" in den Einstellungen unter „Weihnachten" (`js/easter.js`, reine Überlagerung wie `xmas.js`, gespeichert in `pingu-easter`): Frühlingsgirlande mit Blumen und bemalten Eiern, fallende Blütenblätter, ein Osterhase schaut ab und zu rechts herein. Matte Pastellfarben.
- Weihnachten und Ostern sind nie gleichzeitig an: der eine Knopf schaltet den anderen aus.

## Silvester-Dekoration
- Knopf „Silvester an/aus" in den Einstellungen unter „Ostern" (`js/newyear.js`, reine Überlagerung wie `easter.js`, gespeichert in `pingu-silvester`): Girlande mit Sternen, Papierlaternen, Kleeblättern und der Jahreszahl (rechnet sich selbst aus), Luftschlangen, Konfetti, kleine sanfte Feuerwerke am Himmel, ein Glücksschwein mit Partyhut schaut ab und zu rechts herein. Matte Farben, kein Blitzen.
- Es ist immer nur eine Dekoration an (Weihnachten, Ostern oder Silvester). Die Raketen zum Zünden (`js/fireworks.js`) haben damit nichts zu tun.

## Knöpfe zum Anpassen des Hauses
- Titel, Namen der Knöpfe, erste Farbe und das kleine Bild im Haus-Fenster passen zur gewählten Hausart (Iglu, Holzhütte, Stadthaus, Zelt). Alle Wörter stehen in `FORMS` in `js/paint.js` (`G.paint.form()`, `label()`, `first()`): neue Hausart oder neue Texte nur dort eintragen, nie „Iglu“ fest hinschreiben.

## Vom Trampolin zum Mond
- Wer auf dem Trampolin „nach oben“ hält (Pfeil, W, Leertaste, Sprungknopf) oder in der Luft nochmals drückt, springt jedes Mal höher (`TRAMP_V`); beim dritten Mal fliegt der Pinguin ins Weltall (`T` / `flyUp` in `scene-ice.js`, `LAUNCH_SECONDS`), dann Szene `moon`. Krank: kein Flug. Am Trampolin steht keine Nachricht, wie man springt (so gewünscht).
- Mond (`js/scene-moon.js`, `js/art-moon.js`, Theme `moon`): nachtblauer Himmel mit matten Sternen, Erde am Himmel, grauer Staub mit Kratern und Felsen. Wenig Schwerkraft (`MOON_GRAVITY`, `MOON_JUMP`, über `hero.state.grav` / `jumpV`; `hero.reset()` stellt sie zurück). Die Rakete bringt einen zurück, man fällt aufs Trampolin.
- Mondfarben: hell `#d6d8d6`, mittel `#b3b9be`, Schatten `#828d99`, dunkel `#56616f`, vorne `#39434f`; Himmel `#111b33` → `#33476b`. Dunkle Himmel brauchen `skyW` im Theme, sonst sieht man Streifen.
- Mondsteine: es liegt höchstens einer da, der nächste kommt 10 Minuten nach dem Einsammeln (`MOONSTONE_MINUTES`, echte Zeit, `state.moonstoneAt`). Einsammeln durch Drüberlaufen oder Antippen, gezählt im Rucksack und oben rechts im Zähler `#statMoon` (`items.moonstone`). Hellblaue und violette Kristalle mit weichem Schein.

## Schatzsuche
- Eisbär mit Karte in der Eiswelt rechts neben dem Zug (`TREASURE_BEAR_X`): Antippen oder E → er versteckt einen Schatz und gibt ein Rätsel, das das Versteck beschreibt (`js/treasure.js`, Bilder in `js/art-treasure.js`). Das Rätsel steht bis zum Fund auch oben im Rucksack.
- Verstecke nur in Gratis-Welten (Eiswelt, Stadt, Wald, Berg, Flugplatz), nie zweimal nacheinander am selben Ort. Neues Versteck: eine Zeile in `PLACES` mit Ort und Rätsel (eine kurze Frage, danach Welt und Richtung: „Such in der Stadt rechts davon!“; keine Tiere in Frage oder Lösung; muss genau eine Stelle beschreiben). Wird in einer Welt etwas verschoben, die Verstecke dort prüfen.
- Am Versteck ist keine Truhe zu sehen, nur ein leichtes warmes Leuchten am Boden. Dort 2-mal hintereinander springen (Taste, Sprungknopf oder Tippen) = eine offene Truhe springt heraus, alle Herzen voll (das Spiel sagt nirgends, dass man springen muss: so gewünscht) und die Herz-Uhr beginnt neu. Danach 10 Minuten Pause (`TREASURE_PAUSE_SECONDS`, echte Zeit). Krank: kein Rätsel und kein Schatz. Zu zweit sucht jeder seinen eigenen Schatz. Gespeichert in `pingu-schatz`, Neustart löscht es.

## Mondstein-Umtausch (Stadt)
- Stand rechts neben dem Fisch-Marktstand (`MOONSHOP_X`), Verkäufer: ein roter Fuchs mit blauem Schal, nachtblau-cremefarbene Markise mit Sternen. E oder Antippen tauscht alle Mondsteine um, 1 Mondstein = 10 Münzen (`COINS_PER_MOONSTONE`, `state.sellMoonstones`). Die Stadt ist dafür rechts davon um 290 verschoben (`CITY_LENGTH` 4590).

## Kinofilme
- Saal 1 = Abenteuer („Der kleine Stern“, „Kapitän Pingu“), Saal 2 = Komödien („Der Fischdieb“, „Die Riesentorte“), je rund eine Minute mit Titelbild, Szenen und „Ende“, danach beginnt der Film neu. An der Saaltür und bei den Sitzen (E oder Antippen) wählt man den Film (`js/films-ui.js`, Tasten 1 / 2, Pfeile + Enter).
- Alles steht in `js/films.js`: Figuren mit Stimmungen (`penguin`, `bear`, `seal`: normal, happy, shock, sad, smug, angry, sleep), Orte, Szenen. Neuer Film = ein Objekt mit `hall`, `name`, `kind`, `still` (Szene und Sekunde fürs Plakat), `music`, `scenes` in die Liste `films` eintragen; `say` = Untertitel, `fx` = Geräusche mit Sekunde.
- Untertitel stehen im dunklen Streifen unter dem Bild und sind immer nur eine Zeile (höchstens etwa 42 Buchstaben), damit sie niemanden verdecken. Kein schnelles Blinken oder Blitzen.
- Filmmusik (`dream`, `brave`, `funny`) und Geräusche (`FX`) macht `js/music.js`; sie folgen Ton-Knopf und Lautstärke.

- Einstellungen: ganz unten steht die Liste „Wer spielt mit“ (eigener Name mit „(du)“, beim Zu zweit auch der andere).

## Unterwasserhaus (Meer)
- Steht auf dem Meeresgrund (`SEAHOUSE_X`), kostet einmal 50 Münzen (`SEAHOUSE_PRICE`, `state.sea.own`, Schild „ZU VERKAUFEN“). Gleiches Konzept wie das Iglu: Tür, Werkbank, Möbel aus Holz, Umstellen, Farben, wächst innen mit den Möbeln. Möbel, Farben und Plätze sind eigene (`state.sea`, `pingu-layout-meer`); Kiste, Bälle und Boot bleiben im Iglu. Krank: geschlossen.
- `G.state.furniture` / `G.state.colors` gehören immer zum Haus, in dem der Pinguin ist (`G.state.house` = `ice` oder `sea`). Etwas vom anderen Haus zeichnen: `G.state.inHouse('sea', () => …)`. Fest gemeint: `G.state.land` (Iglu) und `G.state.sea`.
- Drei Hausarten: Glaskuppel (Koralle), Muschelhaus (Muschelrosa), U-Boot (Ocker). Wörter und erste Farben in `SEA_FORMS` / `SEA_DEFAULT` (`js/paint.js`), Bilder in `js/art-seahouse.js`.
- Innen (Szene `seahouse` in `js/scene-igloo.js`, Theme `insea`): die Fenster sind echte Löcher in der Wand, dahinter Riff, schwimmende Fische und Luftblasen. Nichts hängt vor den Fenstern, die Lampe hängt dazwischen.
- Zu zweit: das Haus des Gastes steht `SEAHOUSE_NEXT` weiter rechts (nur wenn gekauft), das Meer wird so viel länger; besuchen ja, Werkbank nein.

## Fotojagd und Post (Eiswelt)
- Neben dem Eisbären stehen das Rentier mit Kamera (`DEER_X`) und die Schneeeule mit Postmütze und Tasche (`OWL_X`), gezeichnet in `js/art-quests.js`. Alles andere steht in `js/quests.js`, gespeichert in `pingu-auftraege` (Neustart löscht es). Eisberg, Loch, Spielplatz, Haus und Berg stehen dafür 330 weiter rechts.
- Fotojagd: Zuerst kauft man dem Rentier einmal die Kamera ab (5 Münzen, `items.camera`). Dann wünscht es sich ein Bild vom Pinguin an einem Ort (`PHOTOS`, nur Gratis-Welten). Dort öffnet der Knopf „Foto machen“ (Taste C) den Sucher: der Rahmen wandert hin und her, abdrücken, wenn der Pinguin in der Mitte ist (Rahmen wird golden). Zurück beim Rentier gibt es 10 Münzen (`PHOTO_COINS`), das Bild kommt ins Fotoalbum im Rucksack (pro Ort das neuste). `off` = so weit neben kleinen Dingen stehen, sonst verdeckt der Pinguin sie.
- Post: Die Schneeeule gibt ein Paket für ein Tier in einer anderen Welt (`PARCELS`), der Pinguin trägt es sichtbar. Beim Tier E oder Antippen = abgeben, immer 10 Münzen (`PARCEL_COINS`). Danach gibt es sofort das nächste. Solange das Paket nicht abgegeben ist, geht das Abgeben vor dem Laden des Tieres.
- Neue Welt mit Empfängern: in `enter()` nach den `spots` die Zeile `G.quests.place('<id>', spots)`. Wird in einer Welt etwas verschoben, die Orte in `PHOTOS` und `PARCELS` prüfen. Krank: keine Fotos und keine Post. Zu zweit hat jeder eigene Aufträge.

## Silvester-Raketen
- Die Robbe im Laden verkauft drei Sorten (`ROCKETS` in `js/config.js`: 5, 10 und 15 Münzen), so viele man will (`items.rocket1` bis `rocket3`). Gezündet wird draussen an Land (`PLACES` in `js/fireworks.js`): Knöpfe mit Rakete und Anzahl unter den Zählern, Tasten 1 / 2 / 3 oder R (die kleinste). Krank: keine Raketen.
- Beim Zünden wird es sanft Nacht (dunkelblaue Fläche über dem ganzen Bild, Sterne hinter den Wolken), danach wieder Tag. Klein = ein Ball, mittel = Ball mit Ring, gross = goldene Trauerweide und fünf bunte Bälle.
- Funkenfarben sind sanft (Gold, Koralle, Eisblau, Violett, Mint, Rosa, Creme), kein Neon, kein Blitzen: das Land wird beim Knall nur leicht heller und langsam wieder dunkel.
- Zu zweit sieht der andere die Rakete auch, wenn er am selben Ort ist (Nachricht `{k:"fw"}`).

## Tag und Nacht
- Draussen wechseln 10 Minuten Tag und 5 Minuten Nacht (`DAY_SECONDS`, `NIGHT_SECONDS` in `js/config.js`, vom Nutzer so gewählt). Die Uhr läuft wie die Herz-Uhr nur beim Spielen und wird gespeichert (`pingu-tageszeit`); ein neues Spiel beginnt am Morgen. Alles steht in `js/daynight.js`.
- Abend und Morgen: matter Himmel in Koralle und Gold, die Sonne sinkt hinter die Berge. Nacht: dunkelblau (nie schwarz), cremefarbener Mond mit weichem Schein, matte Sterne, blasse Wolken. Der Pinguin hat immer einen kleinen hellen Schein, damit man ihn gut sieht.
- Gilt in `PLACES` (Eiswelt, Stadt, Wald, Waldberg, Flugplatz, Südsee); im Meer wird es nur dunkler. In Häusern, im Zug, im Flugzeug, auf dem Mond und auf dem Startbild ändert sich nichts. Neue Welt unter freiem Himmel: in `PLACES` eintragen.
- **Lichter:** Alles, was in `PALETTE.windowLit` gemalt ist (Fenster, Laternen), leuchtet nachts von selbst. Andere Lichter (Lagerfeuer, Marktstände, Kinoschild) stehen mit Ort und Grösse in `EXTRA`.
- Grosse Hintergrundbilder oben immer weich auslaufen lassen, sonst sieht man am dunklen Himmel eine harte Kante.
- Zu zweit gilt die Tageszeit von dem, der das Spiel geöffnet hat (Nachricht `{k:"day", t}`).

## Zauberschule (Welt `magic` und das Schloss Sternfrost)
- Mit dem Zug erreichbar (Bild „ZAUBERSCHULE“). Aufgebaut wie ein grosses klassisches Zauberinternat, aber alles ist selbst erfunden: keine Namen, Wappen, Figuren, Farb-Tier-Paare oder Melodien aus Harry Potter oder anderen Geschichten.
- Dateien: Regeln und Fenster `js/magic.js`, draussen `js/scene-magic.js` und `js/art-magic.js`, Räume `js/scene-school.js` und `js/art-school.js`.
- Immer violetter Abend (Himmel `#2f3f68` → `#dfc0b4`), kein Tag-Nacht-Wechsel, es kann schneien. Blaugrauer Stein, Dächer nachtblau und violett mit Schnee, Fenster in `windowLit`.
- **Draussen** (von links): Bahnhof, Fass, Kristalle, See mit Steinbrücke (`LAKE_X`, Fahrbahnhöhe `A.bridgeAt`), Schloss mit vielen Türmen, Flugfeld mit Besen, Tribünen in den Hausfarben und fünf Sternenringen (`FIELD_RINGS`, keine Belohnung), Schneebälle.
- **Räume:** `school` = Grosse Halle in der Mitte (lange Tische, schwebende Kerzen, Hut Zwirbel vor dem Sternfenster) mit Türen nach draussen, in den Tränkekeller (`cellar`, Kessi) und ins Treppenhaus (`stairs`). Von dort: links Bibliothek (`library`), rechts Klassenzimmer (`classroom`, Zottels Zauberstäbe, Kreide), oben der Turm mit dem Gemeinschaftsraum des eigenen Hauses (`common`).
- **Treppenhaus:** zwei Treppen drehen sich um die Mitte, alle `STAIR_WAIT` Sekunden oder mit der Kugel (E, Antippen). Ist die untere links, ist die obere rechts. Wer darauf steht, fährt mit. An den Kanten bleibt der Pinguin stehen, nur mit einem Sprung fällt er hinunter (harmlos).
- Raum-Themen mit `free: true` geben ihren Speicher beim Verlassen frei; `follow: 0` = die Wand steht fest, wenn die Kamera hochfährt. Wandbilder sind um einen halben Kachel verschoben: Ort mit `at(x)` umrechnen.
- **Vier Häuser** (`HOUSES`): Morgenrot (Koralle, Fuchs Funkel, Ehrgeiz und Schlauheit), Nordlicht (Mint, Eisbär Brumm, Mut), Schneestern (Eisblau, Schneehase Hoppla, Treue und Fleiss), Mondschein (Violett, Narwal Blubb, Klugheit). Wappen: `crest()`. Der Hut stellt drei Fragen, die zu diesen Eigenschaften passen. Man bekommt das Halstuch des Hauses (`items.tuch1` bis `tuch4`, es ersetzt den Schal) und darf nochmals fragen. Jeder Gemeinschaftsraum hat Kamin, Wappen, Sessel, das Wappentier, ein eigenes Fenster und ein besonderes Möbel. Vom Balkon fliegt man mit dem Besen los.
- Figuren: Zwirbel (sprechender Hut), Zottel (Schnee-Yeti), Kessi (kleiner Drache), Flitz (goldener Flügelball mit Schmetterlingsflügeln), dazu die vier Wappentiere. Die Spielfigur bleibt der Pinguin.
- Zauberstab (`items.wand`, 5 Münzen): verzaubert Fische im Fass, Kristalle, Schneebälle, Kerzen, Bücher und Kreide (14 s), im Meer schweben die Fische (Knopf „Zaubern“, Taste Z).
- Zaubertränke: zwei Zutaten in den Kessel (`POTIONS` in `js/magic.js`), riesig, winzig oder bunt für 2 Minuten Spielzeit (`POTION_SECONDS`) in allen Welten (`hero.state.size`, `hero.setRainbow`). Falsche Mischung = nur Rauch.
- Besen: E oder Antippen am Ständer. Pfeile lenken, Sprungknopf steigt, ohne Taste sinkt man langsam (`hero.updateFly`, Kamera `FLY_CAM`). Flitz fangen gibt 5 Münzen (`FLITZ_COINS`), nach 12 s ist er wieder da. Krank: Zauberwelt geschlossen.
- Musik: `FILM.magic` in `js/music.js`, eigene Melodie. Zu zweit sieht der andere Trank, Halstuch, Stab und Besenflug.
- Noch keine Eulenpost: vom Nutzer ausdrücklich weggelassen.
