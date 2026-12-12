# YouTube Paradise – Entwicklungsregeln

## 1. Projektgrenze

- Sämtliche Projektarbeiten erfolgen in D:\YoutubeParadise.
- Keine Schreibzugriffe außerhalb dieses Ordners ohne Freigabe.
- Keine Verfolgung von Ordnerverknüpfungen.
- Keine zusätzlichen Programminstallationen ohne Notwendigkeit.
- Keine Änderungen an der Windows-Systemkonfiguration.
- Keine Änderungen an globalen Git-Einstellungen.

## 2. Arbeitsweise

- Umsetzung möglichst vollständig über das VS-Code-Terminal.
- PowerShell 5.1 muss unterstützt werden.
- Mehrere zusammengehörige Schritte werden gebündelt.
- Keine unnötigen Zwischenfreigaben.
- Freigabe durch j.
- Fehler oder Ablehnung durch n.
- Bei n folgt eine gezielte Fehleranalyse als TXT-Datei.
- Diagnoseberichte werden unter docs/diagnostics abgelegt.
- Keine unnötigen Backups.
- Keine temporären Testoberflächen als Ersatz für echte Funktionen.

## 3. Sprache

- Benutzeroberfläche vollständig auf Deutsch.
- Umlaute werden korrekt dargestellt.
- Dateien verwenden UTF-8.
- Technische Bezeichner dürfen englisch sein.

## 4. Sicherheit

- Mitgliederdaten werden ausschließlich lokal gespeichert.
- Keine Übertragung von Mitgliederdaten an GitHub.
- Keine Speicherung des Passworts im Klartext.
- Keine Protokollierung von Passwörtern oder Schlüsseln.
- Verschlüsselung über die Web Crypto API.
- Keine selbst entwickelten kryptografischen Algorithmen.
- Datenbankänderungen müssen atomar erfolgen.
- Keine vertraulichen Daten in Diagnoseberichten.
- Benutzereingaben dürfen nicht ungeprüft als HTML ausgegeben werden.
- Keine extern geladenen Skripte im regulären Betrieb.

## 5. Veröffentlichungen

- GitHub Pages enthält ausschließlich öffentliche Anwendungsdateien.
- Der veröffentlichte Ordner ist public.
- Dokumentationen und Diagnosen werden nicht veröffentlicht.
- Updates dürfen vorhandene Benutzerdaten nicht löschen.
- Datenbankmigrationen müssen vorhandene Daten erhalten.
- Der Service Worker muss einen vollständigen Offlinebetrieb ermöglichen.
- Veröffentlichungen werden durch tatsächliche Funktionsprüfungen abgesichert.

## 6. Gerätewechsel

- Keine manuellen Datenbankexporte oder Datenbankimporte.
- Die Übertragung erfolgt innerhalb der Anwendung.
- Die bestehende Passwortanmeldung bleibt erhalten.
- Übertragene Daten werden vor der Übernahme authentifiziert.
- Ältere Datenstände dürfen neuere nicht überschreiben.
- Abweichende Datenbankidentitäten werden nicht automatisch zusammengeführt.
- Konflikte werden ausdrücklich angezeigt.
- Ein abgebrochener Transfer darf keine vorhandenen Daten verändern.

## 7. Qualitätsanforderungen

- Keine Funktion gilt allein durch vorhandenen Quellcode als fertig.
- Relevante Prüfungen erfolgen anhand der tatsächlichen Implementierung.
- iOS-spezifische Funktionen werden auf einem echten iPhone geprüft.
- Keine Freigabe als fertig, solange kritische Fehler bestehen.