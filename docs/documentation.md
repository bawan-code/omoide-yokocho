# Omoide Yokocho

Dokumentation zur Projektarbeit, *Gasse der Erinnerungen*.

| | |
|---|---|
| **Modul** | 335 – Mobile-Applikation realisieren |
| **Projekttitel** | Omoide Yokocho – persönliche Erinnerungen an echten Orten |
| **Datum** | 11.12.26 (letzter Kurstag) |
| **Name** | Bawan Mahmud |

<div style="page-break-after: always;"></div>

## Inhaltsverzeichnis

1. [Projektbeschreibung](#1-projektbeschreibung)
2. [Sensitive Informationen](#2-sensitive-informationen)
3. [User Stories](#3-user-stories)
4. [Storyboard](#4-storyboard)
5. [Datenbank-Modell](#5-datenbank-modell)
6. [Selbstdeklaration zur Nutzung von KI](#6-selbstdeklaration-zur-nutzung-von-ki)

---

## 1. Projektbeschreibung

*Omoide Yokocho* (japanisch 思い出横丁, „Gasse der Erinnerungen“) ist eine Mobile Hybrid-App, mit der man persönliche Erinnerungen an dem Ort hinterlegt, an dem sie entstanden sind. Die Erinnerungen sind nur für einen selbst gedacht, wie eine kleine Zeitkapsel: Man hält einen Moment fest und erlebt ihn wieder, wenn man Tage, Monate oder Jahre später an denselben Ort zurückkommt.

Der Startbildschirm ist ein Kompass mit einer Papierlaterne in der Mitte. Er dreht sich mit der Blickrichtung und zeigt alle eigenen Erinnerungen als schwebende Lichter mit Richtung und Distanz. Je näher man einer Erinnerung kommt, desto stärker vibriert das Handy. Erst wenn man wieder am Ort ist (innerhalb von 25 m), fliegt ihr Licht in die Laterne und die Erinnerung lässt sich öffnen. Entfernt man sich, wird der Inhalt wieder verborgen. Neben Text kann eine Erinnerung ein Foto, ein kurzes Video oder eine Sprachnachricht enthalten. Kommt man an einem Ort vorbei, an dem man eine Erinnerung hinterlassen hat, erhält man eine Benachrichtigung.

Die App läuft als PWA im Browser und als Android-App (APK).

### Seiten

| Nr. | Seite | Inhalt |
|---|---|---|
| 1 | Kompass (Startseite) | Nächste Erinnerung mit Distanz (bei mehreren entsperrten Erinnerungen zum Durchwischen), darunter der Kompass mit der Laterne in der Mitte (Entsperr-Zone) und den Erinnerungen als schwebende Lichter mit Richtung und Distanz. Koordinaten, Blickrichtung und Massstab nur mit der Einstellung «Kompass-Details» |
| 2 | Erinnerung erstellen / bearbeiten | Standort mit Genauigkeit, Titel, Text und optional Foto, Video oder Sprachnachricht; Button «Hier hinterlassen» |
| 3 | Erinnerung (Detail) | Gesperrt mit Distanzanzeige oder entsperrt mit Text und Medien |
| 4 | Meine Erinnerungen | Liste aller eigenen Erinnerungen, nach Distanz sortiert, Bearbeiten und Löschen; Erinnerungen, bei denen man gerade ist, stehen hervorgehoben in einer eigenen Liste zuoberst |
| 5 | Einstellungen | Angemeldeter Benutzer mit «Wechseln» (simulierter Login), Erscheinungsbild Hell/Dunkel, Kompass-Details, Vibration (mit «Vibration testen») und Benachrichtigungen ein/aus, Infos zur App |

### Technologien

| Bereich | Umsetzung |
|---|---|
| Framework | Ionic 9, Angular 22.3, Capacitor 9.1 |
| Backend | Supabase (Postgres-Datenbank und Storage), Client `@supabase/supabase-js` 2.120 |
| Plattformen | PWA und Android |

### Geräteschnittstellen

| Schnittstelle | Verwendung | Plugin / API |
|---|---|---|
| Standortbestimmung | Eigene Position, Distanz und Richtung zu den Erinnerungen, Genauigkeit beim Hinterlassen | `@capacitor/geolocation` 9.0 |
| Sensor-Kombination (Magnetometer + Beschleunigungssensor) | Blickrichtung auf dem Kompass | Web-API `deviceorientationabsolute` (das Betriebssystem kombiniert Magnetometer und Beschleunigungssensor zur Ausrichtung relativ zu Norden), iOS: `webkitCompassHeading` |
| Kamera / Mikrofon | Fotos, Videos und Sprachnachrichten aufnehmen | `@capacitor/camera` 9.0 (Foto aus Kamera oder Galerie), Web-APIs `getUserMedia` und `MediaRecorder` (Video max. 15 s, Sprachnachricht max. 60 s) |
| Benachrichtigungen | Hinweis, wenn man an einer Erinnerung vorbeikommt (einmal pro Erinnerung, Antippen öffnet sie) | `@capacitor/local-notifications` 9.0 |
| *Zusätzlich:* Vibration | Stärker und häufiger, je näher eine Erinnerung ist; kurzer Impuls, wenn eine neue Erinnerung in der Laterne ankommt | `@capacitor/haptics` 9.0 |
| *Zusätzlich:* Lokale Speicherung | Einstellungen (Benutzername, Dark Mode, Kompass-Details, Vibration, Benachrichtigungen) | `@capacitor/preferences` 9.0 |

Weitere Plugins: `@capacitor/splash-screen` 9.0 (Splashscreen), `@capacitor/app` 9.0 (Vordergrund/Hintergrund erkennen, damit Standort und Vibration im Hintergrund pausieren).

**Abweichungen vom Projektantrag:**

- **Video und Sprachnachricht** werden mit den Web-APIs `getUserMedia` und `MediaRecorder` direkt in der App aufgenommen (wie im Antrag als Möglichkeit genannt). So gilt dieselbe Zeitbegrenzung in der PWA und auf Android. Fotos laufen über das Kamera-Plugin.
- **Bearbeiten gesperrter Erinnerungen:** Ist man nicht vor Ort, lässt sich nur der Titel ändern. Sonst würde die Bearbeiten-Seite den Inhalt verraten.

### Design und Theming

Theme «Laternen-Gasse», inspiriert von der Gasse Omoide Yokocho in Tokio am Abend: rote Papierlaternen, warmes Bernsteinlicht, Nachtindigo. Alle Entscheide mit Farbwerten und Kontrastprüfung stehen in `docs/theme.md`.

| | Umsetzung |
|---|---|
| Farben | Laternenrot `#C8402E` (primary), Bernstein `#E8A33D` (secondary), Nachtindigo `#2E3A59` (tertiary, Kopfzeile), warmes Papier `#F7F1E6` als Hintergrund; eigene, hellere Werte im Dark Mode (`src/theme/variables.scss`) |
| Schriften | Überschriften in Shippori Mincho (Serif, mit japanischen Zeichen), Fliesstext in der Systemschrift; die Schrift wird mit der App ausgeliefert (`@fontsource/shippori-mincho`) |
| Dark Mode | Manuell in den Einstellungen (Auswahl «Hell» mit Sonne / «Dunkel» mit Mond), unabhängig von der Systemeinstellung; gespeichert mit Preferences. Technisch: Klasse `ion-palette-dark` auf `<html>` (`theme.service.ts`) |
| App-Name | «Omoide Yokocho», Application-ID `com.bawan.mahmud.omoideyokocho` |
| App-Icon | Rote Laterne mit Kompassnadel auf Nachtindigo (`resources/icon-only.png`, adaptives Android-Icon aus Vorder- und Hintergrund). Die Laterne füllt das Icon fast ganz aus, bleibt aber in der sicheren Zone, die Android und der Browser (maskable Icon) nie abschneiden |
| Favicon | Nur die Laterne ohne Hintergrund (transparent), damit sie im Browser-Tab gross genug erkennbar ist (`src/assets/icon/favicon.png`) |
| Splashscreen | Laterne, Name und 思い出横丁, hell (Papier) und dunkel (Nachthimmel) (`resources/splash.png`, `splash-dark.png`) |
| PWA | Web-Manifest mit Name, Farben und Icons, Service Worker für den Offline-Start |
| Kompass | Goldener Ring, Himmelsrichtungen 北 東 南 西 und die Laterne aus dem App-Icon in der Mitte; Erinnerungen als schwebende Lichter. Im Hell-Modus Washi-Papier mit Goldflocken, im Dunkel-Modus Nachthimmel mit Sternen, jeweils fliessend in den Hintergrund (siehe `docs/theme.md`) |
| Erinnerungs-Karten | Auf dem Kompass und in «Meine Erinnerungen» gleich gestaltet: gesperrt als schlichte Karte, vor Ort mit Bernstein-Schimmer, Rand in Bernstein und leuchtender roter Laternen-Plakette (siehe `docs/theme.md`) |

### Screenshots der fertigen App

**Hell-Modus**

<table>
<tr>
<td width="25%" valign="top" align="center"><img src="images/app-compass-light.png" width="180" alt="Kompass"><br><b>Kompass</b><br>Zwei Erinnerungen sind in der Laterne, die übrigen schweben als Lichter um sie herum.</td>
<td width="25%" valign="top" align="center"><img src="images/app-memories-light.png" width="180" alt="Meine Erinnerungen"><br><b>Meine Erinnerungen</b><br>Vor Ort zuoberst, danach nach Distanz sortiert.</td>
<td width="25%" valign="top" align="center"><img src="images/app-detail-open-light.png" width="180" alt="Erinnerung entsperrt"><br><b>Erinnerung (vor Ort)</b><br>Der Inhalt ist sichtbar.</td>
<td width="25%" valign="top" align="center"><img src="images/app-detail-locked-light.png" width="180" alt="Erinnerung gesperrt"><br><b>Erinnerung (gesperrt)</b><br>Nur Titel und Distanz bis zum Entsperren.</td>
</tr>
<tr>
<td width="25%" valign="top" align="center"><img src="images/app-create-light.png" width="180" alt="Neue Erinnerung"><br><b>Neue Erinnerung</b><br>Standort mit Genauigkeit, Titel, Text, Medien.</td>
<td width="25%" valign="top" align="center"><img src="images/app-settings-light.png" width="180" alt="Einstellungen"><br><b>Einstellungen</b><br>Profil, Hell/Dunkel, Vibration, Benachrichtigungen.</td>
<td></td>
<td></td>
</tr>
</table>

**Dunkel-Modus**

<table>
<tr>
<td width="25%" valign="top" align="center"><img src="images/app-compass-dark.png" width="180" alt="Kompass dunkel"><br><b>Kompass</b><br>Nachthimmel mit Sternen.</td>
<td width="25%" valign="top" align="center"><img src="images/app-memories-dark.png" width="180" alt="Meine Erinnerungen dunkel"><br><b>Meine Erinnerungen</b></td>
<td width="25%" valign="top" align="center"><img src="images/app-settings-dark.png" width="180" alt="Einstellungen dunkel"><br><b>Einstellungen</b></td>
<td></td>
</tr>
</table>

Die Screenshots stammen aus dem Browser (Produktions-Build, Handy-Grösse 390 × 844) mit Beispiel-Erinnerungen.

### Bedienung nach ISO 9241-110

Die Norm ISO 9241-110 beschreibt sieben Interaktionsprinzipien für gebrauchstaugliche Dialoge. Die Tabelle zeigt, wie die App sie umsetzt (Bezeichnungen nach der Fassung 2020, in Klammern die älteren Bezeichnungen von 2006).

| Prinzip | Umsetzung in Omoide Yokocho |
|---|---|
| **Aufgabenangemessenheit** | Die Startseite ist der Kompass, weil das die Hauptaufgabe ist: zu einer Erinnerung finden. Eine Erinnerung hinterlässt man mit einem Tipp auf «+» am aktuellen Standort, ohne Adresse oder Karte. Die Liste ist nach Distanz sortiert, die nächste Erinnerung steht zuoberst. Koordinaten und Massstab sind ausgeblendet, weil sie für die Aufgabe nicht nötig sind (einblendbar unter «Kompass-Details»). |
| **Selbstbeschreibungsfähigkeit** | Jede gesperrte Erinnerung zeigt, wie weit es noch ist («noch 105 m»), mit Fortschrittsbalken. Die Karte «Du bist hier» zeigt, welche Erinnerung man jetzt öffnen kann. Die Laterne zeigt die Anzahl entsperrter Erinnerungen. Unter der Liste steht, dass man nach links wischt, um zu bearbeiten oder zu löschen. Die Standort-Karte beim Erstellen zeigt die GPS-Genauigkeit. Die Buttons sagen, was passiert («Hier hinterlassen», «Auf dem Kompass zeigen»). |
| **Erwartungskonformität** | Übliche Muster von Android und Ionic: Tab-Leiste unten, Zurück-Pfeil oben links, «+»-Button unten rechts, Wischen in Listen für Bearbeiten/Löschen, Ziehen nach unten zum Aktualisieren. Begriffe sind überall gleich («Erinnerung»), Erinnerungen sehen auf Kompass und Liste gleich aus (gleiche Karten). Löschen und Fehler haben ein eigenes, dunkleres Karmesin-Rot, Bearbeiten ein ruhiges Nachtindigo. |
| **Erlernbarkeit** (Lernförderlichkeit) | Ohne Benutzername erklären Kompass und «Meine Erinnerungen» den ersten Schritt («Lege zuerst einen Benutzernamen fest» mit Button zu den Einstellungen). Ohne Erinnerungen steht «Tippe auf +, um hier eine zu hinterlassen». «Vibration testen» zeigt, wie sich das Näherkommen anfühlt. Hilfetexte erklären die Regeln für Eingaben (z.B. erlaubte Zeichen im Benutzernamen). |
| **Steuerbarkeit** | Man kann jede Unterseite mit dem Zurück-Pfeil oder der Android-Zurück-Taste verlassen. Mehrere entsperrte Erinnerungen lassen sich in beliebiger Reihenfolge durchwischen. Vibration, Benachrichtigungen, Dark Mode und Kompass-Details lassen sich jederzeit ein- und ausschalten. Aufnahmen können ersetzt oder entfernt werden, bevor gespeichert wird. |
| **Robustheit gegen Benutzungsfehler** (Fehlertoleranz) | Löschen muss bestätigt werden. Verlässt man die Seite mit ungespeicherten Eingaben, fragt die App «Erinnerung verwerfen?». Ist der Standort ungenauer als 20 m, warnt die App vor dem Speichern, damit die Erinnerung nicht am falschen Ort landet. Ungültige Eingaben werden mit Grund rot markiert und nicht gespeichert; ein ungültiger Benutzername überschreibt den alten nicht. Den Benutzer wechselt man nur bewusst über «Wechseln». Fehler beim Speichern oder Laden werden verständlich gemeldet, eine bereits hochgeladene Datei wird dann wieder gelöscht. |
| **Benutzerbindung** (früher teilweise Individualisierbarkeit) | Die App soll Freude machen und zum Wiederkommen einladen: die Laterne, die Erinnerungen «aufnimmt», das Licht, das beim Hinterlassen in die Laterne fliegt, die Vibration, die beim Näherkommen stärker wird, und die Benachrichtigung beim Vorbeigehen. Anpassen lassen sich Erscheinungsbild (Hell/Dunkel), Kompass-Details, Vibration und Benachrichtigungen. Wer Animationen im System reduziert hat, sieht sie ohne Bewegung. |

### Eingabeprüfung

Alle Formulareingaben werden geprüft, bevor etwas gespeichert wird. Umgesetzt mit Angular Reactive Forms (`FormControl` mit Validatoren); die Regeln stehen zentral in `src/app/utils/validation.ts` und entsprechen den Checks in der Datenbank.

| Feld | Regel | Rückmeldung |
|---|---|---|
| Titel | Pflichtfeld, höchstens 100 Zeichen | Sternchen im Feldnamen und Zeichenzähler; leer → rot mit «Bitte gib einen Titel ein.» |
| Erinnerung (Text) | Optional, höchstens 2000 Zeichen | Zeichenzähler, Eingabe stoppt bei 2000 Zeichen |
| Foto / Video / Sprachnachricht | Video max. 15 s, Sprachnachricht max. 60 s | Timer während der Aufnahme, automatischer Stopp |
| Benutzername | Pflichtfeld, 2–50 Zeichen, nur Buchstaben, Zahlen, `.`, `-`, `_` | Hilfetext mit den Regeln; ungültig → rot mit Grund, der bisherige Name bleibt angemeldet |

- Fehler erscheinen erst, wenn man ein Feld verlässt oder auf Speichern tippt, nicht schon beim ersten Buchstaben.
- **Standort-Genauigkeit:** Ist der Standort beim Hinterlassen ungenauer als 20 m (`GOOD_ACCURACY_M`), warnt die Standort-Karte und vor dem Speichern fragt ein Dialog nach.
- **Ungespeicherte Eingaben** gehen nicht aus Versehen verloren: Beim Verlassen der Seite fragt ein Dialog nach.
- Tippt man bei ungültigen Eingaben auf Speichern, werden alle Fehler rot markiert und ein Hinweis «Bitte prüfe die rot markierten Felder.» erscheint.
- Fehler beim Speichern (z.B. keine Verbindung, kein Standort) werden mit einem Toast gemeldet. Erfolg zeigt die App beim Bearbeiten mit «Änderungen gespeichert», beim Hinterlassen mit der Animation auf dem Kompass.

---

## 2. Sensitive Informationen

### Supabase

| | |
|---|---|
| Projekt-Name | Omoide Yokocho |
| Projekt-URL | `https://nhhemgjnfhurowhnoiii.supabase.co` |
| Publishable Key (anon) | `sb_publishable_JfwiKg6finUsaVNRw0eo-w_n7cE5d7l` |
| Storage-Bucket | `note-media` |

Der Publishable Key ist für den Einsatz in der App gedacht und landet zwingend im App-Code. Geschützt werden die Daten durch Row Level Security (siehe Kapitel 5). Der geheime Service-Role-Key wird in der App nicht verwendet.

**Einrichtung der Zugangsdaten im Projekt:**

1. `.env.example` nach `.env` kopieren und `SUPABASE_URL` sowie `SUPABASE_ANON_KEY` eintragen.
2. Das Skript `scripts/set-env.mjs` liest `.env` vor jedem Start und Build (`npm start`, `npm run build`, `ionic serve`, `ionic build`) und erzeugt daraus `src/environments/supabase.config.ts`. Auch diese Datei ist in `.gitignore` eingetragen.

### Login-Daten (simulierter Login)

Die App hat keinen echten Login. Der Benutzername wird in den Einstellungen gesetzt und bestimmt, welche Erinnerungen geladen werden.

| Benutzername | Zweck |
|---|---|
| liu | Testbenutzer mit Beispiel-Erinnerungen |

---

## 3. User Stories

### US1 – Erinnerung hinterlassen

Als Benutzer möchte ich an meinem aktuellen Standort eine Erinnerung mit Text und optional einem Foto, Video oder einer Sprachnachricht hinterlassen, um einen Moment genau dort festzuhalten, wo er passiert ist.

**Akzeptanzkriterien:**
- Die Erinnerung wird mit den aktuellen Koordinaten in Supabase gespeichert.
- Ohne Titel kann die Erinnerung nicht gespeichert werden.
- Foto und Video werden mit der Kamera aufgenommen, die Sprachnachricht mit dem Mikrofon (Video max. 15 s).

### US2 – Erinnerungen auf dem Kompass sehen

Als Benutzer möchte ich auf einem Kompass sehen, in welcher Richtung und wie weit entfernt meine Erinnerungen liegen, um zu wissen, wohin ich gehen muss, um eine Erinnerung wiederzufinden.

**Akzeptanzkriterien:**
- Jede eigene Erinnerung (bis 1 km) erscheint als Licht mit Distanzangabe.
- Der Kompass dreht sich mit der Blickrichtung des Handys.
- Je näher ich einer Erinnerung komme, desto stärker vibriert das Handy.

### US3 – Erinnerung erst vor Ort öffnen

Als Benutzer möchte ich eine Erinnerung erst öffnen können, wenn ich wieder am Ort bin, um die Erinnerung bewusst dort wiederzuerleben, wo sie entstanden ist.

**Akzeptanzkriterien:**
- Bin ich weiter als 25 m entfernt, sehe ich nur den Titel und die Distanz.
- Bin ich näher als 25 m, werden Text und Medien angezeigt.
- Wenn ich mich wieder entferne, wird der Inhalt erneut verborgen.

### US4 – Benachrichtigung beim Vorbeigehen

Als Spaziergänger möchte ich benachrichtigt werden, wenn ich an einem Ort vorbeikomme, an dem ich eine Erinnerung hinterlassen habe, um auch vergessene Erinnerungen wiederzuentdecken.

**Akzeptanzkriterien:**
- Pro Erinnerung kommt die Benachrichtigung nur einmal, solange ich in der Nähe bleibe.
- Benachrichtigungen lassen sich in den Einstellungen ausschalten.

### US5 – Eigene Erinnerungen verwalten

Als Benutzer möchte ich alle meine Erinnerungen in einer Liste sehen, bearbeiten und löschen, um Fehler zu korrigieren oder Erinnerungen zu entfernen, die ich nicht mehr behalten möchte.

**Akzeptanzkriterien:**
- Die Liste zeigt nur Erinnerungen meines Benutzernamens.
- Gesperrte Erinnerungen zeigen in der Liste nur Titel und Distanz.
- Änderungen und Löschungen werden direkt in Supabase gespeichert.

---

## 4. Storyboard

Das Storyboard zeigt die Ansichten der App in der Reihenfolge, in der man sie bei der Benutzung durchläuft. Die Bilder stammen aus einem klickbaren Wireframe. Rot gestrichelt beschriftet sind die geplanten Ionic-Komponenten und Capacitor-Plugins. Die Beschriftungen entsprechen dem Wireframe aus der Planung (damals noch «Notiz» statt «Erinnerung»); wie die fertige App aussieht, zeigen die Screenshots in Kapitel 1, die Unterschiede stehen unter «Abweichungen vom Wireframe».

### Übersicht

```text
   ┌── Tab-Leiste (ion-tab-bar) ─┬─────────────────────────────┐
   │                             │                             │
   ▼                             ▼                             ▼
  [1] Kompass                   [4] Meine Erinnerungen        [5] Einstellungen
   │   │   ▲                     │    │     │
   │   │   │                     │    │     └── Löschen ─► [4a] Löschen bestätigen
   │   │ + │ Speichern           │    │
   │   │   │                     │    └── Bearbeiten ────► [2] Notiz bearbeiten
   │   ▼   │                     │
   │  [2] Notiz erstellen        │
   │                             │
   │ Punkt antippen              │ Eintrag antippen
   │                             │
   │                             │
   │                             │
   ▼                             │
  [3] Notiz-Detail  ◄────────────┘
   ▲
   └──── [6] Benachrichtigung antippen (beim Vorbeigehen an einer Notiz)
```

### Ablauf

#### Schritt 1 – Eine Erinnerung hinterlassen

<table>
<tr>
<td width="50%" valign="top">

<img src="images/compass.png" width="260" alt="Kompass">

**[1] Kompass (Startseite)**

Zeigt die eigene Position, die Blickrichtung und die eigenen Notizen als Punkte mit Distanz. Die Vibration wird stärker, je näher die nächste Notiz ist.

**Weiter:** `+` → [2] · Punkt antippen → [3] · Tabs → [4], [5]

</td>
<td width="50%" valign="top">

<img src="images/create.png" width="260" alt="Notiz erstellen">

**[2] Notiz erstellen**

Titel und Text eingeben, optional ein Foto, Video oder eine Sprachnachricht aufnehmen. Die Notiz wird am aktuellen Standort gespeichert.

**Weiter:** Speichern → [1] · Zurück → [1]

</td>
</tr>
</table>

#### Schritt 2 – Die Erinnerung später wiederentdecken

<table>
<tr>
<td width="33%" valign="top">

<img src="images/note_locked.png" width="200" alt="Notiz-Detail gesperrt">

**[3] Notiz-Detail (gesperrt)**

Ist man weiter als 25 m entfernt, sieht man nur den Titel, ein Schloss und die verbleibende Distanz. Der Balken zeigt, wie nah man schon ist.

**Weiter:** «Auf dem Kompass zeigen» → [1] · Zurück → vorherige Seite

</td>
<td width="33%" valign="top">

<img src="images/alert.png" width="200" alt="Benachrichtigung">

**[6] Benachrichtigung**

Kommt man später an dem Ort vorbei, erscheint eine Benachrichtigung, auch wenn man gerade nicht an die Notiz denkt.

**Weiter:** Antippen → [3]

</td>
<td width="33%" valign="top">

<img src="images/note.png" width="200" alt="Notiz-Detail entsperrt">

**[3] Notiz-Detail (entsperrt)**

Innerhalb von 25 m werden Text und Medien angezeigt. Entfernt man sich wieder, wird der Inhalt erneut verborgen.

**Weiter:** Zurück → vorherige Seite

</td>
</tr>
</table>

#### Schritt 3 – Erinnerungen verwalten und App einstellen

<table>
<tr>
<td width="33%" valign="top">

<img src="images/notes.png" width="200" alt="Meine Erinnerungen">

**[4] Meine Erinnerungen**

Liste aller eigenen Notizen mit Distanz und Status (gesperrt/entsperrt). Über die Optionen am Rand kann man eine Notiz bearbeiten oder löschen.

**Weiter:** Eintrag → [3] · ✎ → [2] (bearbeiten) · 🗑 → Löschen bestätigen

</td>
<td width="33%" valign="top">

<img src="images/confirm.png" width="200" alt="Löschen bestätigen">

**[4a] Löschen bestätigen**

Bevor eine Notiz gelöscht wird, fragt ein Dialog nach. So wird keine Erinnerung aus Versehen entfernt.

**Weiter:** Löschen → [4] (Notiz entfernt) · Abbrechen → [4]

</td>
<td width="33%" valign="top">

<img src="images/settings.png" width="200" alt="Einstellungen">

**[5] Einstellungen**

Benutzername (simulierter Login), Dark Mode, Kompass-Details (Koordinaten, Blickrichtung und Massstab auf dem Kompass), Vibration und Benachrichtigungen. Die Einstellungen werden lokal gespeichert. (In der App: Profil-Karte mit «Wechseln», Hell/Dunkel als Auswahl und ein Abschnitt über die App, siehe Abweichungen unten.)

**Weiter:** Tabs → [1], [4]

</td>
</tr>
</table>

### Navigation

| Von | Aktion | Nach |
|---|---|---|
| Tab-Leiste (`ion-tab-bar`) | Tab antippen | Kompass, Meine Erinnerungen, Einstellungen |
| Kompass | `+` antippen (`ion-fab`) | Erinnerung erstellen |
| Kompass | Licht einer Erinnerung antippen | Erinnerung (Detail) |
| Kompass | Leuchtende Laterne antippen (vor Ort) | Erinnerung (Detail), die nächste entsperrte |
| Kompass | Karte «Du bist bei …» nach links/rechts wischen | nächste/vorherige entsperrte Erinnerung |
| Erinnerung erstellen | «Hier hinterlassen» (`ion-button`) | Kompass (Licht fliegt in die Laterne) |
| Meine Erinnerungen | Eintrag antippen (`ion-item`) | Erinnerung (Detail) |
| Meine Erinnerungen | Wischen → Bearbeiten (`ion-item-sliding`) | Erinnerung bearbeiten |
| Meine Erinnerungen | Wischen → Löschen | Bestätigungsdialog (`ion-alert`) |
| Benachrichtigung | Antippen | Erinnerung (Detail) |
| Unterseiten | Zurück (`ion-back-button`) | vorherige Seite |

### UI-Elemente pro Seite

| Seite | Ionic-Komponenten |
|---|---|
| Kompass | `ion-header`, `ion-toolbar`, `ion-title`, `ion-content`, `ion-fab`, `ion-fab-button`, `ion-button`, `ion-icon`, `ion-spinner`, `ion-tab-bar`, eigene Kompass-Komponente (SVG) |
| Erinnerung erstellen / bearbeiten | `ion-back-button`, `ion-list`, `ion-list-header`, `ion-item`, `ion-input`, `ion-textarea`, `ion-segment`, `ion-segment-button`, `ion-button`, `ion-spinner`, `ion-alert`, `ion-toast`, Standort-Karte, eigene Medien-Komponente (Foto/Video/Audio) |
| Erinnerung (Detail) | `ion-back-button`, `ion-card`, `ion-card-header`, `ion-card-content`, `ion-progress-bar`, `ion-icon`, `<img>`/`<video>`/`<audio>` |
| Meine Erinnerungen | `ion-refresher`, `ion-list`, `ion-item-sliding`, `ion-item`, `ion-item-options`, `ion-item-option`, `ion-alert`, `ion-toast` |
| Einstellungen | `ion-list`, `ion-list-header`, `ion-item`, `ion-input`, `ion-button`, `ion-segment`, `ion-segment-button`, `ion-toggle`, `ion-icon`, `ion-toast`, Profil-Karte |

Abweichungen vom Wireframe:

- Bilder werden mit `<img>` statt `ion-img` angezeigt, weil sie auch Videos und Audio als Nachbarn haben.
- **Erinnerung erstellen:** Statt eines `ion-chip` steht der Standort in einer Karte oben (gleicher Stil wie die Erinnerungs-Karten), mit der GPS-Genauigkeit («Genau auf ± 6 m»). Ist der Standort ungenauer als 20 m, wird die Karte bernsteinfarben mit einem Hinweis, und beim Speichern fragt ein Dialog nach («Warten» oder «Trotzdem hinterlassen»). Grund: Eine Erinnerung lässt sich nur im Umkreis von 25 m öffnen; mit einem ungenauen Standort würde sie am falschen Ort gespeichert. Der Button heisst beim Erstellen «Hier hinterlassen», beim Bearbeiten «Speichern». Das doppelte «Pflichtfeld» unter dem Titel ist weg (das Sternchen reicht).
- **Nach dem Hinterlassen** gibt es keine Toast-Meldung mehr. Stattdessen fliegt auf dem Kompass das Licht der neuen Erinnerung vom +-Button in die Laterne, die Laterne flammt auf, die Anzahl zählt hoch und das Handy vibriert kurz (siehe `docs/theme.md`).
- **Ungespeicherte Änderungen:** Verlässt man die Seite (Zurück-Pfeil oder Android-Zurück-Taste), nachdem man etwas eingegeben oder aufgenommen hat, fragt ein Dialog «Erinnerung verwerfen?» (Angular `canDeactivate`-Guard, `unsaved-changes.guard.ts`).
- **Einstellungen:**
  - Oben steht eine Profil-Karte mit dem Namen und «Angemeldet · 7 Erinnerungen», mit der Initiale als rotes Siegel (wie ein Hanko-Stempel). Den Namen ändert man über «Wechseln»; erst dann erscheint das Eingabefeld mit «Abbrechen» und «Wechseln». Ohne Benutzer erscheint das Feld direkt mit «Anmelden». So ändert man den «Login» nicht aus Versehen, und das Löschen-Kreuz im Feld ist weg.
  - Dark Mode ist eine Auswahl «Hell» (Sonne) / «Dunkel» (Mond) statt eines Schalters.
  - Jede Einstellung hat ein kleines Symbol in Nachtindigo, wie die Plaketten der Karten.
  - «Vibration testen» spielt das Vibrationsmuster einmal ab (von langsam und leicht bis schnell und stark).
  - Sind Benachrichtigungen in den Geräte-Einstellungen blockiert, steht unter dem Schalter in Bernstein «Im System blockiert – in den Geräte-Einstellungen erlauben» (wird bei jedem Öffnen des Tabs neu geprüft).
  - Am Ende steht ein Abschnitt über die App: Laterne, Name, 思い出横丁, ein Satz zur Idee und die Version.
- **Buttons** sind in der ganzen App in normaler Schreibweise statt in Grossbuchstaben, damit sie neben den Serifen-Überschriften ruhiger wirken.
- **Kompass:** Die nächste Erinnerung steht über dem Kompass statt darunter, damit sie sofort sichtbar ist, mittig zwischen Kopfzeile und Kompass. Ist man bei mehreren Erinnerungen, gibt es pro Erinnerung eine Karte, durch die man nach links und rechts wischt (Punkte darunter zeigen die Position). Der Kompass selbst ist vertikal zentriert. Statt Kreis und Pfeil ist in der Mitte die Laterne aus dem App-Icon: Ihr Körper ist die Entsperr-Zone (25 m), ihre Kompassnadel zeigt wie bei einem echten Kompass nach Norden. Ist man bei einer Erinnerung, fliegt ihr Licht in die Laterne; die Laterne leuchtet, zeigt statt der Nadel die Anzahl entsperrter Erinnerungen und öffnet beim Antippen die nächste. Erinnerungen bis 500 m werden nach Distanz verteilt, Erinnerungen zwischen 500 m und 1 km liegen gestrichelt am Rand, weiter entfernte werden nicht angezeigt, damit der Kompass übersichtlich bleibt. Die nächste Erinnerung oben wird trotzdem angezeigt, auch wenn sie weiter weg ist. Koordinaten, Blickrichtung und die Massstab-Legende sind standardmässig ausgeblendet, damit der Kompass ruhig wirkt; mit dem Schalter «Kompass-Details» in den Einstellungen lassen sie sich einblenden.
- **Meine Erinnerungen:** Jede Erinnerung ist eine Karte statt einer schlichten Listenzeile. Erinnerungen, die gerade entsperrt sind (≤ 25 m), stehen in einer eigenen Liste «Hier vor Ort» über den übrigen. Sie leuchten wie die Karte auf dem Kompass und zeigen statt Distanz und Datum den Hinweis «Du bist hier». So sieht man sofort, welche Erinnerung man jetzt öffnen kann.
- **Meine Erinnerungen (weitere Anpassungen):**
  - Der Tab heisst «Meine Erinnerungen» statt «Meine Notizen» (im Wireframe noch der alte Name), und auch sonst spricht die App überall von «Erinnerungen» (z.B. «Neue Erinnerung», «Erinnerung löschen?»), damit die Begriffe einheitlich sind.
  - Die Liste ist nach Distanz sortiert, die nächste Erinnerung zuerst (ohne Standort: die neueste zuerst).
  - Das Datum ist relativ für die letzten vier Wochen («heute», «gestern», «vor 3 Tagen», «vor 2 Wochen»), ältere Erinnerungen zeigen das Datum (`utils/date.ts`).
  - Ein kleiner Hinweis unter der Zusammenfassung erklärt, dass man nach links wischt, um zu bearbeiten oder zu löschen (sonst wäre diese Funktion versteckt).

---

## 5. Datenbank-Modell

### Tabelle `notes`

| Feld | Typ | Pflicht | Beschreibung |
|---|---|---|---|
| `id` | `uuid` | ja | Primärschlüssel, Default `gen_random_uuid()` |
| `created_at` | `timestamptz` | ja | Erstellungszeitpunkt, Default `now()` |
| `author` | `text` | ja | Benutzername (simulierter Login) |
| `title` | `text` | ja | Titel, auch im gesperrten Zustand sichtbar |
| `content` | `text` | nein | Inhalt, nur vor Ort sichtbar |
| `latitude` | `float8` | ja | Breitengrad |
| `longitude` | `float8` | ja | Längengrad |
| `media_url` | `text` | nein | Link zur Datei im Storage-Bucket `note-media` |
| `media_type` | `text` | nein | `image`, `video` oder `audio` |

Jede Zeile ist eine Erinnerung. Distanz und Richtung berechnet die App selbst aus den Koordinaten (Haversine-Formel und Peilung). Die App lädt nur die Erinnerungen des eigenen Benutzernamens.

Zusätzliche Regeln in der Datenbank (Check-Constraints):

- `author` 1–50 Zeichen, `title` 1–100 Zeichen
- `latitude` zwischen -90 und 90, `longitude` zwischen -180 und 180
- `media_type` nur `image`, `video` oder `audio`
- Index auf `author`, weil die App immer nach Benutzername lädt

Das komplette Schema (Tabelle, Bucket, Berechtigungen und Policies) liegt im Repository unter `supabase/schema.sql` und kann im Supabase SQL Editor ausgeführt werden.

### Storage

| Bucket | Inhalt | Öffentlich | Max. Grösse | Erlaubte Dateitypen |
|---|---|---|---|---|
| `note-media` | Fotos, Videos und Sprachnachrichten der Erinnerungen | ja | 50 MB | `image/*`, `video/*`, `audio/*` |

Dateien werden unter `image/`, `video/` bzw. `audio/` mit einer zufälligen UUID als Namen gespeichert. In der Tabelle steht die öffentliche URL der Datei (`media_url`). Wird eine Erinnerung gelöscht, wird auch ihre Datei aus dem Bucket entfernt.

### CRUD-Aktionen

| Aktion | Wo in der App |
|---|---|
| Create | Erinnerung erstellen («+» auf dem Kompass, «Hier hinterlassen») |
| Read | Kompass und «Meine Erinnerungen» laden die eigenen Erinnerungen; die Detailseite lädt eine einzelne |
| Update | Erinnerung bearbeiten (Detailseite oder Wischen in der Liste) |
| Delete | Erinnerung löschen in «Meine Erinnerungen» (Wischen, mit Bestätigung) |

### Row Level Security (RLS)

RLS ist für die Tabelle `notes` aktiviert. Die App greift mit der Rolle `anon` zu. Diese Rolle hat nur die Rechte `select`, `insert`, `update` und `delete` auf `notes`, und nur über die folgenden Policies:

| Tabelle | Policy | Aktion | Rolle | Regel |
|---|---|---|---|---|
| `notes` | `notes_select` | SELECT | anon | alle Zeilen |
| `notes` | `notes_insert` | INSERT | anon | `author` darf nicht leer sein |
| `notes` | `notes_update` | UPDATE | anon | alle Zeilen, `author` darf nicht leer sein |
| `notes` | `notes_delete` | DELETE | anon | alle Zeilen |
| `storage.objects` | `note_media_select` | SELECT | anon | nur Bucket `note-media` |
| `storage.objects` | `note_media_insert` | INSERT | anon | nur Bucket `note-media` |
| `storage.objects` | `note_media_update` | UPDATE | anon | nur Bucket `note-media` |
| `storage.objects` | `note_media_delete` | DELETE | anon | nur Bucket `note-media` |

Da es keinen echten Login gibt, kann RLS die Erinnerungen nicht pro Benutzer trennen. Wer denselben Benutzernamen eingibt, sieht dieselben Erinnerungen. Eine echte Trennung wäre mit Supabase Auth und RLS-Regeln auf `auth.uid()` möglich.

---

## 6. Selbstdeklaration zur Nutzung von KI

Für dieses Projekt habe ich folgende KI-Werkzeuge verwendet:

| Werkzeug | Wofür |
|---|---|
| Claude (Anthropic), über Claude Code | Programmier-Assistent, siehe unten |

In der Planungsphase habe ich Claude genutzt, um die Auftragsunterlagen zusammenzufassen. Für die Umsetzung habe ich Claude über Claude Code als Programmier-Assistenten verwendet. Ich habe jeweils beschrieben, was ich möchte (z.B. Seiten, Funktionen, Design-Änderungen), Claude hat Vorschläge gemacht und Code geschrieben, und ich habe das Ergebnis im Browser und im Emulator getestet, Rückmeldungen gegeben und die Änderungen geprüft und selbst committet. Generiert wurden vor allem der Code unter `src/app/` (Seiten, Komponenten, Services, Hilfsfunktionen und deren Tests), die Styles (`src/theme/`, `*.scss`), die Skripte (`scripts/`), das Datenbank-Schema (`supabase/schema.sql`) sowie Entwürfe für diese Dokumentation, das README und `docs/theme.md`. Ausserdem habe ich Claude für Erklärungen (z.B. zu Ionic, Capacitor und Angular Signals), für die Fehlersuche (z.B. langsame Standort-Updates auf Android, nicht geladene Styles im Dev-Server, abstürzender Emulator) und für Design-Reviews der einzelnen Seiten genutzt. Ideen, Entscheide zum Design und die Abnahme jedes Schritts kamen von mir.

