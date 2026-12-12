# YouTube Paradise – Entwicklungsroadmap

## Phase 01 – Projektgrundlage

- [x] Vorhandenen Projektstand erfassen
- [x] Entwicklungsumgebung prüfen
- [x] Git-Repository prüfen
- [x] Projektstruktur erstellen
- [x] Entwicklungsregeln definieren
- [x] Produktspezifikation erstellen
- [x] Technische Architektur definieren
- [x] Git-Ausschlussregeln erstellen

## Phase 02 – Benutzeroberfläche und Design

- [ ] Eigenständiges YouTube-Paradise-Logo
- [ ] Animierte Anmeldeoberfläche
- [ ] Responsives iPhone- und iPad-Layout
- [ ] Helles Design
- [ ] Dunkles Design
- [ ] Hauptansicht
- [ ] Einnahmenkarten
- [ ] Offene Zahlungen
- [ ] Mitgliederauswahl
- [ ] Mitgliederdetails
- [ ] Einstellungsoberfläche
- [ ] Dialogsystem
- [ ] Meldungssystem
- [ ] Barrierearme Bedienung

## Phase 03 – Sicherheit und Datenbank

- [x] IndexedDB-Grundsystem
- [x] Verschlüsseltes Datenmodell
- [x] Passwort-Schlüsselableitung
- [x] Authentifizierte AES-GCM-Verschlüsselung
- [x] Ersteinrichtung
- [x] Passwortbestätigung
- [x] Anmeldung
- [x] Abmeldung
- [x] Sitzungssperre
- [x] Sichere Fehlerbehandlung
- [x] Datenbankrevisionen
- [x] Datenbankidentität
- [x] Konflikterkennung
- [x] Atomare Speicherung

## Phase 04 – Mitgliederverwaltung

- [ ] Mitgliederauswahl
- [ ] Mitgliederdetails
- [ ] Schrittweiser Eingabeassistent
- [ ] Validierung der Mitgliederdaten
- [ ] Mitglied speichern
- [ ] Mitglied bearbeiten
- [ ] Änderungen dauerhaft speichern
- [ ] Leere Datenbank korrekt darstellen

## Phase 05 – Zahlungen und Einnahmen

- [ ] Erkennung überfälliger Zahlungen
- [ ] Zahlungsbestätigung
- [ ] Jährliche Datumsfortschreibung
- [ ] Behandlung von Schaltjahren
- [ ] Schutz vor doppelten Zahlungen
- [ ] Behandlung mehrjähriger Rückstände
- [ ] Zahlungshistorie
- [ ] Einnahmen des aktuellen Jahres
- [ ] Einnahmen des vorherigen Jahres
- [ ] Automatische Aktualisierung der Hauptansicht

## Phase 06 – PWA und Offlinebetrieb

- [ ] Web App Manifest
- [ ] App-Symbole
- [ ] iOS-Home-Bildschirm-Unterstützung
- [ ] Service Worker
- [ ] Vollständiger Offlinecache
- [ ] Versionsverwaltung
- [ ] Update-Erkennung
- [ ] Kontrollierte Update-Aktivierung
- [ ] Schutz vorhandener Daten bei Updates

## Phase 07 – GitHub Pages

- [ ] Veröffentlichungsworkflow
- [ ] Prüfung des öffentlichen Dateibestands
- [ ] GitHub-Pages-Konfiguration
- [ ] Erste Veröffentlichung
- [ ] Installation auf einem iPhone
- [ ] Praktischer Offlinebetrieb
- [ ] Prüfung der Update-Funktion

## Phase 08 – Geräteübertragung

- [ ] Übertragungsoberfläche
- [ ] Lokale QR-Code-Erzeugung
- [ ] Lokaler QR-Code-Scanner
- [ ] iOS-Kamerakompatibilität
- [ ] Verschlüsseltes Übertragungsformat
- [ ] Segmentierte Datenübertragung
- [ ] Fortschrittsanzeige
- [ ] Erkennung fehlender Segmente
- [ ] Erkennung beschädigter Segmente
- [ ] Passwortprüfung
- [ ] Prüfung der Datenbankidentität
- [ ] Prüfung der Datenrevision
- [ ] Erkennung paralleler Änderungen
- [ ] Atomare Datenübernahme
- [x] Anmeldung mit dem bisherigen Passwort
- [ ] Übertragung zwischen zwei iOS-Geräten
- [ ] Übertragung ohne Windows-PC

## Phase 09 – Qualitätsprüfung

- [ ] Vollständiger Anmeldeablauf
- [ ] Vollständiger Mitgliederablauf
- [ ] Vollständiger Zahlungsablauf
- [ ] Prüfung der Jahreseinnahmen
- [ ] Prüfung des Hell-Dunkel-Modus
- [ ] Prüfung fehlerhafter Eingaben
- [ ] Prüfung falscher Passwörter
- [ ] Prüfung abgebrochener Übertragungen
- [ ] Prüfung veralteter Datenstände
- [ ] Prüfung paralleler Datenänderungen
- [ ] Prüfung fehlgeschlagener Updates
- [ ] Prüfung des Offline-Neustarts
- [ ] Prüfung der lokalen Datenpersistenz
- [ ] Prüfung auf unbeabsichtigte Netzwerkzugriffe

## Phase 10 – Fertigstellung

- [ ] Fehlerbehebung
- [ ] Optimierung der Benutzeroberfläche
- [ ] Optimierung der Startgeschwindigkeit
- [ ] Sicherheitsprüfung
- [ ] Benutzeranleitung
- [ ] Gerätewechselanleitung
- [ ] Aktualisierungsanleitung
- [ ] Abschaltverfahren für GitHub Pages
- [ ] Praktischer Test bei deaktivierten GitHub Pages
- [ ] Wiederaktivierung für Updates prüfen
- [ ] Veröffentlichung der stabilen Version 1.0.0
- [ ] Abschließende Benutzerfreigabe

## Ergänzung – Manuelle Update-Verwaltung

- [x] Eigene Update-Sektion in den Einstellungen
- [x] Anzeige der installierten Version
- [x] Anzeige der verfügbaren Version
- [x] Manuelle Versionsabfrage
- [x] Zeitpunkt der letzten Update-Suche
- [x] Status der Servererreichbarkeit
- [x] Behandlung nicht erreichbarer Update-Server
- [x] Numerischer Versionsvergleich
- [x] Verhinderung angebotener Downgrades
- [ ] Service-Worker-Netzwerkausnahme für Versionsabfragen
- [ ] Kontrollierter Download einer neuen Version
- [ ] Funktionale Schaltfläche zur Update-Installation
- [ ] Schutz ungespeicherter Eingaben
- [ ] Prüfung bei deaktivierten GitHub Pages
- [ ] Prüfung bei erneuter Aktivierung von GitHub Pages
- [ ] Prüfung des Datenerhalts nach einer Aktualisierung
- [ ] Praktischer Update-Test auf iOS


## Ergänzung – Sicherheitsabnahme

- [x] Kryptografische Laufzeitprüfung unter Node.js
- [x] Prüfung falscher Passwörter
- [x] Prüfung manipulierter verschlüsselter Daten
- [x] Prüfung manipulierter Verschlüsselungsmetadaten
- [x] Prüfung des Revisionsvergleichs
- [ ] Praktische IndexedDB-Prüfung im Browser
- [ ] Praktische Passwortanmeldung auf iOS
- [ ] Praktische Sitzungssperre auf iOS
- [ ] Prüfung konkurrierender Browserzugriffe
- [ ] Prüfung der Speicherpersistenz
- [ ] Abschließende Sicherheitsabnahme


## Ergänzung – Mitgliederverwaltung Phase 04

- [x] Mitgliederdatenmodell angebunden
- [x] Eingabeassistent
- [x] Mitglied hinzufügen
- [x] Mitglied auswählen
- [x] Mitgliederdetails anzeigen
- [x] Mitglied bearbeiten
- [x] Alphabetische Sortierung
- [x] Betragsvalidierung
- [x] Datumsvalidierung
- [x] Schalttagbehandlung
- [x] Verschlüsselte Speicheranbindung
- [x] Offene Zahlungen anzeigen
- [x] Zahlungshistorie anzeigen
- [x] Fachliche Laufzeitprüfungen
- [ ] Praktische Browserabnahme
- [ ] Praktische iOS-Abnahme
- [ ] Zahlungsbuchung in Phase 05
- [ ] Einnahmenberechnung in Phase 05
