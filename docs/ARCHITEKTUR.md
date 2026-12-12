# YouTube Paradise – Technische Architektur

## Grundaufbau

Die Anwendung verwendet native Webtechnologien:

- HTML5
- CSS
- JavaScript mit ES-Modulen
- IndexedDB
- Web Crypto API
- Service Worker
- Web App Manifest

Ein Framework und ein verpflichtender Build-Prozess sind
für diese Anwendung zunächst nicht erforderlich.

## Verzeichnisstruktur

public/
    index.html
    manifest.webmanifest
    sw.js
    version.json
    assets/
        icons/
        images/
    css/
    js/
        core/
        security/
        database/
        members/
        payments/
        transfer/
        ui/
        vendor/

docs/
    diagnostics/

scripts/

.github/
    workflows/

## Datenmodell

Die verschlüsselte Nutzdatenbank enthält:

- Datenbank-ID
- Schemaversion
- Revisionsnummer
- Revisionsidentität
- Revisionsvorgänger beziehungsweise Abstammungsinformationen
- Erstellungszeitpunkt
- Änderungszeitpunkt
- Mitglieder
- Zahlungen
- Einstellungen

Die technische IndexedDB-Version und die fachliche
Schemaversion werden getrennt verwaltet.

## Verschlüsselung

- AES-GCM mit 256-Bit-Schlüssel.
- PBKDF2-SHA-256 für die Passwort-Schlüsselableitung.
- Zufälliges Salt.
- Zufälliger 96-Bit-IV für jeden Verschlüsselungsvorgang.
- Authentifizierte Verschlüsselung.
- Schlüssel ausschließlich während einer aktiven Sitzung im Speicher.
- Keine Klartextkopie der Nutzdaten in Local Storage.
- Passwortprüfung durch authentifizierte Entschlüsselung.
- Die Iterationszahl wird in der Implementierungsphase festgelegt
  und anhand der iOS-Leistung geprüft.

## Speicherung

IndexedDB enthält den verschlüsselten Datenbestand und die
für dessen Entschlüsselung erforderlichen technischen Metadaten.

Die Anwendung speichert Mitglieder, Zahlungen und Einstellungen
als konsistenten Datenbestand.

Zahlungsbestätigung, Aktualisierung des Bezahldatums und
Erhöhung der Revision bilden einen gemeinsamen Speichervorgang.

## Geräteübertragung

Bevorzugte Architektur:

- Integrierter QR-Code-Übertragungsassistent.
- Lokal gebündelte QR-Code-Bibliotheken.
- Verschlüsseltes Übertragungspaket.
- Bei Bedarf segmentierte beziehungsweise animierte QR-Codes.
- Vollständige Prüfung vor der Datenbankübernahme.
- Keine Übertragung an einen externen Vermittlungsserver.

Die endgültige optische Übertragungstechnik wird nach
praktischer Prüfung der iOS-Kamerakompatibilität festgelegt.

Eine einzelne QR-Code-Grafik reicht nicht zuverlässig für
beliebig große Datenbanken aus.

Die Datenbank wird nicht durch einen bloßen Vergleich
von Zeitstempeln oder Revisionsnummern überschrieben.

Auch die gemeinsame Abstammung der Datenstände muss
überprüft werden, damit parallele Änderungen erkannt werden.

## Service Worker

- Versionsgebundener Anwendungscache.
- Vollständiges Zwischenspeichern aller erforderlichen Dateien.
- Keine externen Laufzeitabhängigkeiten.
- Offlinefähige Navigation.
- Kontrollierte Aktivierung neuer Anwendungsversionen.
- Keine Löschung der IndexedDB durch Cache-Aktualisierungen.
- Relative Pfade für GitHub-Projektseiten.
- Erhaltung des bisherigen Caches bei fehlgeschlagenen Updates.

## GitHub Pages

GitHub Actions veröffentlicht ausschließlich den Ordner public.

Der Veröffentlichungsworkflow wird in einer späteren Phase
erstellt und aktiviert, sobald die PWA-Kernfunktionen vorliegen.

## Nicht vorgesehen

- Externe Datenbank
- Benutzerkonten bei Drittanbietern
- Cloud-Synchronisierung
- Automatische Änderungen am YouTube-Premium-Konto
- Manuelle Datenbankexporte
- Manuelle Datenbankimporte
- Dauerhaft notwendiger Windows-PC
- Kostenpflichtiger Anwendungsserver

## Manuelle Update-Verwaltung

Die installierte Version wird durch das lokal ausgelieferte
JavaScript-Modul core/version.js bestimmt.

Die veröffentlichte Version wird über version.json abgefragt.

Die Update-Abfrage verwendet:

- Dieselbe Herkunft wie die installierte Anwendung
- Einen eindeutigen Abfrageparameter
- Fetch mit cache: no-store
- Eine begrenzte Wartezeit
- Validierung des Versionsformats
- Vergleich numerischer Versionsbestandteile

Der Service Worker muss später ausdrücklich gewährleisten,
dass manuelle Versionsabfragen ausschließlich über das
Netzwerk erfolgen und niemals aus einem alten Cache
beantwortet werden.

Ein Update wird erst installiert, wenn sämtliche benötigten
Anwendungsdateien erfolgreich heruntergeladen wurden.

Die Aktivierung erfolgt kontrolliert und darf keine
ungespeicherten Benutzereingaben verwerfen.

Die IndexedDB bleibt von Cache-Bereinigungen unberührt.

Bei nicht erreichbaren GitHub Pages wird kein vorhandener
Anwendungscache gelöscht.

Der Zeitpunkt der letzten Update-Suche und die Darstellung
dürfen als nicht vertrauliche Metadaten in Local Storage
gespeichert werden.

Die Darstellungseinstellung wird später zusätzlich in die
verschlüsselte Geräteübertragung aufgenommen.


## Implementierte Sicherheitsarchitektur

### Kryptografie

- AES-GCM mit 256-Bit-Schlüssel.
- PBKDF2-SHA-256 mit 600.000 Iterationen.
- 32 Byte zufälliges Salt.
- 12 Byte zufälliger Initialisierungsvektor pro Speicherung.
- 128 Bit Authentifizierungstag.
- Authentifizierte Verschlüsselungsmetadaten.
- Nicht exportierbarer CryptoKey.
- Mindestpasswortlänge von 8 Zeichen.
- Keine Speicherung des Klartextpassworts.

Die Leistung der Schlüsselableitung wird später auf einem
echten iPhone überprüft.

### Datenbank

IndexedDB:

- Datenbankname: YouTubeParadise
- Technische Version: 1
- Object Store: vault
- Datensatz: primary

Der Datensatz enthält ausschließlich das verschlüsselte
Datenpaket und einen zufälligen Speichertoken.

Der Speichertoken verhindert unbemerkte konkurrierende
Schreibzugriffe.

Die Datenbank enthält im verschlüsselten Bereich:

- Mitglieder
- Zahlungen
- Einstellungen
- Datenbankidentität
- Revisionsnummer
- Revisionsidentität
- Vollständigen Revisionsverlauf

### Sitzung

- Schlüssel und entschlüsselte Daten befinden sich während
  der Anmeldung im Arbeitsspeicher.
- Automatische Sperrung nach 5 Minuten Inaktivität.
- Automatische Sperrung nach 60 Sekunden im Hintergrund.
- Sperrung beim Verlassen des Dokuments.
- Entfernung sichtbarer privater Daten bei Abmeldung.

JavaScript kann keine vollständige physische Löschung aller
internen Speicherreste garantieren.

### Geräteübertragung

Die spätere Geräteübertragung verwendet das bestehende
verschlüsselte Datenpaket.

Das Klartextpasswort muss nicht übertragen werden.

Die empfangende Anwendung kann das Datenpaket mit dem
bisherigen Passwort entschlüsseln.

Eine Übernahme ist nur nach vollständiger Prüfung zulässig.

Revisionsvergleich:

- identical: identischer Datenbestand
- incoming-newer: neuerer gemeinsamer Datenbestand
- incoming-older: älterer gemeinsamer Datenbestand
- conflict: auseinanderlaufende Datenbestände
- different-database: unterschiedliche Datenbankidentität

Der Revisionsvergleich ersetzt nicht die notwendige
Authentifizierung und Validierung des empfangenen Pakets.

### Sicherheitsgrenzen

Eine PWA kann lokale Daten nicht gegen sämtliche Angriffe
auf ein kompromittiertes Betriebssystem schützen.

Ein kompromittierter Veröffentlichungsserver könnte
schädlichen Anwendungscode ausliefern.

Das GitHub-Konto muss daher besonders geschützt werden.

Die Implementierung wurde noch nicht unabhängig auditiert.


## Implementierte Mitgliederverwaltung

### Module

- members/member-format.js
- members/member-service.js
- members/member-ui.js

### Datenfelder

- Eindeutige Mitglieds-ID
- Name
- Eintrittsdatum
- Jahresbeitrag in ganzen Centbeträgen
- Nächstes Bezahldatum
- Zusatzinformationen
- Erstellungszeitpunkt
- Änderungszeitpunkt

### Speicherung

Mitgliederänderungen erfolgen ausschließlich über die
verschlüsselte Datenbankverwaltung.

Jede tatsächliche Änderung erzeugt eine neue Datenrevision.

Die vorhandene atomare Speicherung und der Schutz vor
konkurrierenden Schreibzugriffen bleiben erhalten.

### Darstellung

- Alphabetisch sortierte Mitgliederauswahl
- Unterscheidung gleichnamiger Mitglieder
- Mitgliederdetails
- Initialen
- Zahlungsstatus
- Zahlungshistorie
- Offene Zahlungen
- Automatische Aktualisierung nach Datenänderungen
- Aktualisierung beim Wechsel des Kalendertages

### Eingabeassistent

1. Name
2. Eintrittsdatum
3. Jahresbeitrag
4. Nächstes Bezahldatum
5. Zusatzinformationen
6. Zusammenfassung und Speicherung

Der Assistent wird sowohl zum Hinzufügen als auch zum
Bearbeiten von Mitgliedern verwendet.

Benutzereingaben werden über textContent beziehungsweise
sichere DOM-Elemente dargestellt.

### Abnahme

Fachliche Laufzeitprüfungen wurden unter Node.js durchgeführt.

Die praktische Browserprüfung einschließlich verschlüsselter
Speicherung und Wiederanmeldung steht weiterhin aus.
