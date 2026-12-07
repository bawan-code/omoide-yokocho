# Omoide Yokocho

*思い出横丁 – „Gasse der Erinnerungen“*

Eine Mobile Hybrid-App, mit der man persönliche Erinnerungen (Text, Foto, Video oder Sprachnachricht) an dem Ort hinterlegt, an dem sie entstanden sind. Ein Kompass zeigt Richtung und Distanz zu den eigenen Notizen. Öffnen lässt sich eine Notiz erst, wenn man wieder vor Ort ist (innerhalb von 25 m).

Projektarbeit Modul 335 – Bawan Mahmud

## Technologien

- [Ionic](https://ionicframework.com/) 9 mit [Angular](https://angular.dev/) 22
- [Capacitor](https://capacitorjs.com/) 9 für Android und Geräteschnittstellen
- [Supabase](https://supabase.com/) (Postgres-Datenbank und Storage)
- Läuft als PWA im Browser und als Android-App

## Voraussetzungen

- [Node.js](https://nodejs.org/) (entwickelt mit Version 26) und npm
- Ionic CLI: `npm install -g @ionic/cli`
- Ein Supabase-Projekt (kostenloser Plan reicht)
- Für Android: [Android Studio](https://developer.android.com/studio) mit Android SDK und Emulator

## Einrichtung

### 1. Repository klonen und Abhängigkeiten installieren

```bash
git clone https://github.com/bawan-code/omoide-yokocho.git
cd omoide-yokocho
npm install
```

### 2. Supabase einrichten

1. Im [Supabase Dashboard](https://supabase.com/dashboard) ein neues Projekt erstellen.
2. Unter **SQL Editor → New query** den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen und ausführen. Das Skript erstellt:
   - die Tabelle `notes`
   - Row Level Security mit Policies für die Rolle `anon`
   - den öffentlichen Storage-Bucket `note-media` für Fotos, Videos und Sprachnachrichten

> Die Zugangsdaten des bestehenden Projekts stehen in der Projektdokumentation (Kapitel «Sensitive Informationen»). Mit ihnen kann Schritt 2 übersprungen werden.

### 3. Zugangsdaten eintragen

`.env.example` nach `.env` kopieren und die Werte aus **Project Settings → API** eintragen:

```env
SUPABASE_URL=https://<projekt-id>.supabase.co
SUPABASE_ANON_KEY=<publishable/anon key>
```

Nur den öffentlichen Publishable bzw. Anon Key verwenden, nie den Service-Role-Key.

`.env` ist in `.gitignore` eingetragen. Vor jedem Start und Build liest das Skript [`scripts/set-env.mjs`](scripts/set-env.mjs) die Datei und erzeugt daraus `src/environments/supabase.config.ts` (ebenfalls nicht im Repository). Manuell ausführen: `npm run env`.

## Starten und Builden

### Im Browser (Entwicklung)

```bash
ionic serve
```

Die App läuft danach unter <http://localhost:8100>. Alternativ `npm start` (Port 4200).

Kompass und Vibration brauchen echte Sensoren. Im Browser auf dem Desktop zeigt die App deshalb einen festen Norden an. Standort und Ausrichtung lassen sich in den Chrome DevTools unter **More tools → Sensors** simulieren (Location bzw. Orientation). Eine Notiz lässt sich nur innerhalb von 25 m öffnen: zum Testen eine Notiz erstellen und danach den simulierten Standort verschieben.

### PWA

```bash
ionic build --prod
```

Das Ergebnis liegt in `www/` und kann auf einem beliebigen Webserver mit HTTPS bereitgestellt werden (HTTPS ist für Standort, Kamera und Sensoren nötig).

> ✏️ **TODO:** Ergänzen, sobald die PWA-Unterstützung (Service Worker, Manifest) eingerichtet ist.

### Android

```bash
ionic build
ionic cap sync android
ionic cap open android
```

In Android Studio:

- **Testen:** Emulator oder Gerät auswählen und auf **Run** klicken.
- **APK erstellen:** **Build → Generate Signed Bundle / APK → APK**, Keystore auswählen und Build-Variante `release` wählen. Die APK liegt danach unter `android/app/release/`.

Eine APK lässt sich per Drag & Drop auf den Emulator installieren.

> ✏️ **TODO:** Signierte APK erstellen und Ablauf prüfen (Schritt 4). Ein Debug-Build (`android/gradlew assembleDebug`) funktioniert bereits.

## npm-Skripte

| Skript | Beschreibung |
|---|---|
| `npm start` | Entwicklungsserver (`ng serve`) |
| `npm run build` | Produktions-Build nach `www/` |
| `npm run env` | Erzeugt `supabase.config.ts` aus `.env` |
| `npm run lint` | ESLint, Typprüfung und Prettier |
| `npm test` | Unit-Tests (Vitest) und End-to-End-Tests (Playwright) |

## Projektstruktur

```text
omoide-yokocho/
├── android/                     # Android-Projekt (Capacitor)
├── e2e/                         # End-to-End-Tests (Playwright)
├── scripts/
│   └── set-env.mjs              # .env → supabase.config.ts
├── supabase/
│   └── schema.sql               # Tabelle, Bucket, RLS-Policies
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── compass/         # Kompass (SVG) mit den Notizen als Punkte
│   │   │   └── media-capture/   # Foto (Kamera/Galerie), Video und Sprachnachricht aufnehmen
│   │   ├── models/              # Datenmodelle (Note)
│   │   ├── pages/
│   │   │   ├── compass/         # Startseite (Tab)
│   │   │   ├── notes/           # Meine Notizen (Tab): Liste, Bearbeiten, Löschen
│   │   │   ├── settings/        # Einstellungen (Tab): Benutzername, Vibration, Benachrichtigungen
│   │   │   ├── note-edit/       # Notiz erstellen (/note/new) und bearbeiten (/note/:id/edit)
│   │   │   └── note-detail/     # Notiz anzeigen (/note/:id)
│   │   ├── services/
│   │   │   ├── supabase.service.ts    # Supabase-Client
│   │   │   ├── notes.service.ts       # CRUD und Medien-Upload (Supabase)
│   │   │   ├── notes-store.service.ts # Notizen des aktuellen Benutzers, von allen Seiten geteilt
│   │   │   ├── settings.service.ts    # Einstellungen (Capacitor Preferences)
│   │   │   ├── media.service.ts       # Fotos (Capacitor Camera)
│   │   │   ├── proximity.service.ts   # Vibration (Capacitor Haptics) und Benachrichtigung bei Annäherung
│   │   │   ├── notification.service.ts # Lokale Benachrichtigungen (Capacitor Local Notifications)
│   │   │   ├── location.service.ts    # Standort (Capacitor Geolocation), pausiert im Hintergrund
│   │   │   └── heading.service.ts     # Blickrichtung (Magnetometer + Beschleunigungssensor)
│   │   ├── tabs/                # Tab-Leiste und Routen der Tabs
│   │   ├── utils/               # Hilfsfunktionen: geo.ts (Distanz, Richtung), media.ts, proximity.ts (Vibrationsmuster)
│   │   └── app.routes.ts        # Routen der Unterseiten
│   ├── environments/            # Konfiguration (inkl. generierter supabase.config.ts)
│   ├── testing/                 # Test-Hilfen (Fake-NotesService)
│   └── theme/                   # Farben und Dark Mode
├── capacitor.config.ts
└── .env.example                 # Vorlage für die Zugangsdaten
```

## Datenbank

Tabelle `notes`:

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | `uuid` | Primärschlüssel |
| `created_at` | `timestamptz` | Erstellungszeitpunkt |
| `author` | `text` | Benutzername (simulierter Login) |
| `title` | `text` | Titel, auch gesperrt sichtbar |
| `content` | `text` | Inhalt, nur vor Ort sichtbar |
| `latitude`, `longitude` | `float8` | Standort der Notiz |
| `media_url` | `text` | Öffentliche URL der Datei im Bucket `note-media` |
| `media_type` | `text` | `image`, `video` oder `audio` |

## Hinweise

- **Kein echter Login:** Der Benutzername in den Einstellungen bestimmt, welche Notizen geladen werden. Die RLS-Policies können die Daten deshalb nicht pro Benutzer trennen.
- **Benachrichtigungen** funktionieren nur, solange die App geöffnet ist oder im Vordergrund läuft.
- **GPS-Genauigkeit:** GPS ist oft 5 bis 20 m ungenau, deshalb liegt der Entsperr-Radius bei 25 m.
