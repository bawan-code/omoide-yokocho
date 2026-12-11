# Design und Theming – Omoide Yokocho

## Konzept: «Laternen-Gasse»

Das Design ist von der echten Gasse Omoide Yokocho in Tokio am Abend inspiriert: rote Papierlaternen, warmes Bernsteinlicht und der dunkle Nachthimmel. Die Stimmung soll warm, nostalgisch und abendlich sein, passend zu einer App, in der man Erinnerungen wiederfindet.

- **Hell-Modus:** warmes Papier als Hintergrund, Laternenrot als Akzent, Nachtindigo für die Kopfzeile.
- **Dunkel-Modus:** Nachthimmel als Hintergrund, die Laternenfarben leuchten darauf wie Licht in der Gasse.

## Farbpalette

| Rolle | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `primary` | `#C8402E` Laternenrot | `#E0584A` | FAB, Hauptbuttons, Laterne, Plakette entsperrter Erinnerungen |
| `secondary` | `#E8A33D` Bernstein | `#F0B55A` | Kompassring, Vibrationsbalken, Hervorhebungen |
| `tertiary` | `#2E3A59` Nachtindigo | `#8C9BC7` | Kopfzeile (Toolbar), Nebeninformationen |
| `danger` | `#A12A1E` Karmesin | `#E5484D` | Löschen, Fehlermeldungen; dunkler bzw. kühler als das Laternenrot, damit es sich klar von den Hauptbuttons unterscheidet |
| Hintergrund | `#F7F1E6` warmes Papier | `#15131F` Nachthimmel | `--ion-background-color` |
| Text | `#1E1B2E` | `#EDE6DA` | `--ion-text-color` |
| Flächen | `#FFFBF4` | `#211E2E` | Cards, Listeneinträge, Tab-Leiste |

Für jede Ionic-Farbe wird das vollständige Variablen-Set definiert (`base`, `-rgb`, `-contrast`, `-contrast-rgb`, `-shade` = 12 % dunkler, `-tint` = 10 % heller), wie es der [Ionic Color Generator](https://ionicframework.com/docs/theming/color-generator) erzeugt.

### Kontrast (WCAG)

Ziel ist WCAG AA: mindestens 4.5:1 für normalen Text, 3:1 für grossen Text und Icons.

| Kombination | Hell | Dunkel |
|---|---|---|
| Text auf Hintergrund | 14.9:1 ✔ | 14.8:1 ✔ |
| Text auf Flächen | – | 13.1:1 ✔ |
| Schrift auf `primary`-Button | weiss 5.0:1 ✔ | **schwarz** 5.7:1 ✔ (weiss nur 3.7:1) |
| Schrift auf `secondary` | schwarz 9.7:1 ✔ | schwarz 11.5:1 ✔ |
| Schrift auf `tertiary` | weiss 11.3:1 ✔ | schwarz 7.6:1 ✔ |
| `primary` als Textfarbe auf Hintergrund | 4.4:1 ⚠ | 5.0:1 ✔ |
| `danger` als Textfarbe auf Hintergrund | 6.8:1 ✔ | 4.7:1 ✔ |
| Symbol auf `danger`-Button | weiss 7.3:1 ✔ | schwarz 5.4:1 ✔ |

Daraus folgt:
- Im Dunkel-Modus ist die Kontrastfarbe von `primary` **schwarz**, nicht weiss.
- Im Hell-Modus wird `primary` für Buttons, Icons und grosse Schrift verwendet. Für kleinen roten Text wird die dunklere `primary-shade` verwendet.

## Schriften

| Einsatz | Schrift | Begründung |
|---|---|---|
| Titel und Überschriften (`h1`–`h3`, `ion-title`, `ion-card-title`) | **Shippori Mincho** (Serif, 600/700) | Elegant, wirkt wie ein Tagebuch, enthält japanische Zeichen (思い出横丁) |
| Fliesstext | System-Sans-Serif (Ionic-Standard, Roboto auf Android) | Gut lesbar auf kleinen Bildschirmen, keine zusätzliche Datei |

Shippori Mincho wird über das npm-Paket `@fontsource/shippori-mincho` mit der App ausgeliefert statt über Google Fonts. So funktioniert die Schrift auch offline in der APK und der PWA.

## Dark Mode

- **Manuell** über einen Schalter in den Einstellungen, nicht über die Systemeinstellung.
- Umsetzung mit der Ionic-Palette `dark.class.css`: Die Klasse `ion-palette-dark` auf dem `<html>`-Element schaltet auf die dunklen Farben um.
- Die Wahl wird mit Capacitor Preferences lokal gespeichert und beim Start wieder gesetzt.

## App-Icon und Splashscreen

- **Idee Icon:** eine rote Papierlaterne mit einer Kompassnadel, auf Nachtindigo. Es ist dieselbe Laterne wie in der Mitte des Kompasses (tonnenförmig, von innen leuchtend, Lackringe, Messingring, Quaste), damit Icon, Splashscreen und App zusammenpassen.
- **Splashscreen:** Icon in der Mitte auf Nachthimmel `#15131F`, darunter der Name «Omoide Yokocho» in Shippori Mincho. Für den Hell-Modus warmes Papier `#F7F1E6` als Hintergrund.
- Grössen gemäss Kursunterlagen: Icon 1024 × 1024 px, Splashscreen 2732 × 2732 px, erzeugt mit `@capacitor/assets`.
- **Grösse der Laterne:** Sie füllt das Icon so weit wie möglich, ohne abgeschnitten zu werden:
  - PWA-Icons sind «maskable»: Der Browser darf sie zuschneiden, sicher ist nur ein Kreis mit 80 % Durchmesser. Die Laterne ist rund 77 % so hoch wie das Icon.
  - Adaptives Android-Icon: Sichtbar ist immer nur der innere Kreis (ca. 61 % der Vordergrund-Ebene). Die Laterne ist rund 59 % so hoch wie die Ebene.
- **Favicon:** nur die Laterne ohne Hintergrund und ohne Leuchten, auf transparentem Grund. Bei 16–32 px im Browser-Tab wäre die Laterne mit Hintergrund sonst kaum zu erkennen.

## Umsetzung

| Datei | Änderung |
|---|---|
| `src/theme/variables.scss` | Farben für Hell (`:root`) und Dunkel (`.ion-palette-dark`), Toolbar, Tab-Leiste, Cards, Listen |
| `src/global.scss` | `dark.system.css` durch `dark.class.css` ersetzen, Schrift importieren, Überschriften-Schrift setzen |
| `package.json` | Abhängigkeit `@fontsource/shippori-mincho` |
| `src/app/services/theme.service.ts` | Setzt die Klasse `ion-palette-dark` gemäss Einstellung |
| `scripts/render-assets.mjs` | Icon- und Splashscreen-Entwurf als SVG, erzeugt die PNGs (`npm run assets`) |
| `capacitor.config.ts`, `android/app/src/main/res/values/` | Splashscreen-Hintergrund (Nachthimmel), helle Symbole in der Statusleiste |

Eigene CSS-Variablen:

| Variable | Bedeutung | Wert |
|---|---|---|
| `--oy-text-accent` | Kleiner roter Text (z.B. Hinweise) | hell `primary-shade` `#B03828`, dunkel `primary` `#E0584A` (siehe Kontrast) |

## Kompass: Laterne auf Washi-Papier und im Nachthimmel

Der Kompass soll das Theme am deutlichsten zeigen und eine stille, fast spirituelle Stimmung haben: die Laterne in der Mitte, um sie herum schweben die Erinnerungen als kleine Lichter. Das Zifferblatt verschmilzt in beiden Modi mit dem Hintergrund; nur der goldene Ring markiert den Kompass.

- **Hell-Modus – Washi-Papier am Tag:** Das Zifferblatt hat die Farbe der Seite und wird zur Laterne hin etwas wärmer (`#FFF8EC` → Seitenhintergrund). Himmelsrichtungen in Tusche-Schwarz, 北 in Laternenrot, statt Sternen feine Goldflocken wie Blattgold auf japanischem Papier, Ring in dunklerem Bernstein `#C98A2B`, damit er auf Papier sichtbar ist.
- **Dunkel-Modus – Nachthimmel:** Verlauf Nachtindigo `#2E3A59` → Seitenhintergrund `#15131F`, mit leicht funkelnden Sternen, Ring in Bernstein `#F0B55A`.
- In beiden Modi endet das Zifferblatt genau am goldenen Ring und hat am Rand die Farbe der Seite. Ein erster Entwurf mit dem Nachthimmel auch im Hell-Modus wirkte auf dem hellen Hintergrund wie ein Fremdkörper.
- **Grösse:** Der Kompass wächst mit der Bildschirmhöhe (knapp die halbe Höhe, höchstens so breit wie der Bildschirm), damit auf hohen Handys kein leerer Platz bleibt und auf kleinen alles Platz hat.
- **Bedienung unterwegs:** Distanzangaben sind auf dem Bildschirm etwa 12–16 px hoch, die unsichtbare Tippfläche um jedes Licht ist etwa 50 px gross.
- **Ring:** goldener Ring in Bernstein mit weichem Leuchten, feiner Innenring, Teilstriche.
- **Himmelsrichtungen:** japanische Zeichen 北 東 南 西 in Shippori Mincho; nur unter 北 steht klein ein N, als ruhiger Hinweis für alle, die keine Kanji lesen. Wie auf einem echten Kompass sind die Zeichen zur Mitte hin ausgerichtet und drehen sich mit dem Zifferblatt. Norden (北) ist laternenrot und leuchtet.
- **Laterne in der Mitte:** eine japanische Papierlaterne (*chōchin*), dieselbe Zeichnung wie im App-Icon und auf dem Splashscreen: tonnenförmiger Papierkörper, der von innen leuchtet (warmer Kern, tiefrote Ränder, leichter Glanz), Bambusreifen als perspektivische Ellipsenbögen, feine Papiernähte, zwei Lackringe vor dem Papier, Aufhängering aus Messing und eine rote Quaste mit Goldperle. Ihr Körper ist genau die Entsperr-Zone (25 m); die Kompassnadel in der Laterne ersetzt den Richtungspfeil. Wie bei einem echten Kompass zeigt ihre helle Spitze immer nach Norden (北); die eigene Blickrichtung ist oben am Zifferblatt. Die Laterne «atmet» mit einem langsam pulsierenden Schein. Ist man bei einer oder mehreren Erinnerungen, leuchtet sie heller, zeigt statt der Nadel die Anzahl der entsperrten Erinnerungen (Zahl in Shippori Mincho mit Leuchten) und öffnet beim Antippen die nächste.
- **Erinnerungen:** schwebende Lichter in Bernstein mit pulsierendem Schein (inspiriert von *hitodama*, japanischen Seelenlichtern). Kommt man bei einer Erinnerung an, fliegt ihr Licht in die Laterne und erlischt: Die Laterne «nimmt die Erinnerung auf». Entfernt man sich wieder, fliegt das Licht aus der Laterne zurück an seinen Platz. (Umgesetzt mit `animate.enter`/`animate.leave` von Angular und CSS-Animationen.) Zwischen 500 m und 1 km liegen die Lichter gestrichelt am Rand, weiter entfernte werden nicht gezeigt.
- **Eine Erinnerung hinterlassen:** Nach «Hier hinterlassen» geht es zurück zum Kompass. Das Licht der neuen Erinnerung fliegt in einem Bogen vom +-Button in die Laterne (x- und y-Bewegung mit unterschiedlicher Beschleunigung ergeben den Bogen). Wenn es ankommt, flammt der Schein der Laterne kurz auf, die Zahl wird einen Moment grösser und zählt hoch, die Karte der neuen Erinnerung erscheint oben, und das Handy vibriert kurz (wenn Vibration eingeschaltet ist). Statt einer Toast-Meldung «sieht» man so, dass die Erinnerung jetzt hier hängt. Mit `prefers-reduced-motion` erscheint sie sofort.
- **Massstab:** 0–25 m liegt in der Laterne, 25–500 m zwischen Laterne und Ring (Quadratwurzel, damit nahe Erinnerungen mehr Platz haben).
- **Farben:** Das Zifferblatt hat eigene CSS-Variablen `--dial-*` in `compass.component.scss`, mit Werten für den Hell-Modus und für den Dunkel-Modus (`:host-context(.ion-palette-dark)`). Laterne und Lichter sehen in beiden Modi gleich aus. Distanzangaben haben eine Kontur in der Hintergrundfarbe, damit sie auf Sternen bzw. Goldflocken lesbar bleiben.
- **Blickrichtung:** Ein fester, heller Pfeil oben am Ring zeigt, wohin man schaut (wie die Ablesemarke eines Wanderkompasses). Er dreht sich nicht mit.
- **Distanzangaben ohne Überlappung:** Jede Angabe steht neben ihrem Licht, nach aussen (am Rand nach innen). Würde sie die Laterne, eine Himmelsrichtung, ein anderes Licht oder eine andere Angabe verdecken, kommt sie auf die andere Seite oder daneben; passt sie nirgends, wird sie ausgeblendet (für Screenreader bleibt sie lesbar). Nähere Erinnerungen haben Vorrang.
- **Ohne Kompass-Sensor** (z.B. am Computer) erscheint unter dem Kompass nur eine kleine graue Zeile «Ohne Kompass-Sensor ist Norden oben.» mit dem Link «Aktivieren».
- **Barrierefreiheit:** Mit `prefers-reduced-motion` stehen Sterne, Laterne und Lichter still.

## Wisch-Aktionen in «Meine Erinnerungen»

- **Bearbeiten** in Nachtindigo (`tertiary`): ruhig und neutral, passt zur Plakette der gesperrten Karten und zur Kopfzeile.
- **Löschen** in Karmesin (`danger`): die einzige rote Aktion, damit klar ist, welche Aktion etwas zerstört. Vorher waren beide Aktionen rot (Laternenrot und das Standard-Rot von Ionic) und sahen fast gleich aus.

## Erinnerungs-Karten

Eine Erinnerung sieht auf dem Kompass und in «Meine Erinnerungen» gleich aus (gemeinsame Styles in `src/theme/memory-card.scss`). So erkennt man sie überall wieder (Konsistenz).

| | Gesperrt | Vor Ort (entsperrt) |
|---|---|---|
| Fläche | Kartenfläche (`--ion-item-background`), feiner Rand, weicher Schatten | dieselbe Fläche mit leichtem Bernstein-Schimmer (Verlauf von links), Rand in Bernstein |
| Symbol | runde Plakette, Schloss in Nachtindigo | rote Laterne als Plakette mit offenem Schloss |
| Titel | Shippori Mincho, Textfarbe | Shippori Mincho, Textfarbe |
| Zusatzzeile | Distanz und Datum (Liste) bzw. «Nächste · noch X m» (Kompass), grau | «Du bist hier …» in Bernstein (`--oy-text-amber`: hell `#9A5B0E`, 5.2:1 auf Papier; dunkel `#F0B55A`) |
| Bewegung | – | nur die kleine Laternen-Plakette leuchtet langsam auf und ab, wie eine Kerze hinter Papier |

- Die entsperrte Karte soll hervorstechen, aber den Rest der Seite nicht übertönen: Sie bleibt in derselben Kartenfamilie und unterscheidet sich nur durch Schimmer, Rand und die leuchtende Plakette. Ein erster Entwurf mit dunklem Nachthimmel und pulsierendem Leuchten um die ganze Karte war zu dominant.
- In «Meine Erinnerungen» stehen entsperrte Karten in einer eigenen Liste «Hier vor Ort» (Überschrift mit Funkel-Symbol `sparkles` in Bernstein), darunter «Alle weiteren Erinnerungen».
- Auf dem Kompass lassen sich mehrere entsperrte Karten wischen; jede Karte füllt die Breite, Punkte darunter zeigen die Position.
- **Barrierefreiheit:** Mit `prefers-reduced-motion` leuchtet die Plakette fest, ohne Bewegung.

## Kopfzeile

Auf der Startseite steht neben «Omoide Yokocho» der japanische Name 思い出横丁 in Bernstein, etwas kleiner (Bernstein auf Nachtindigo: ca. 5:1).
