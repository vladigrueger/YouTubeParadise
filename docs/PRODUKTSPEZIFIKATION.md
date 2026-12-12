# YouTube Paradise – Produktspezifikation

## Produktziel

Eine private, lokal arbeitende iOS-PWA zur Verwaltung der
Mitglieder und jährlichen Zahlungen eines YouTube-Premium-Kontos.

Die Anwendung ist eine eigenständige Verwaltungsanwendung.
Eine Verbindung zur YouTube-API ist nicht erforderlich.

## Anmeldung

- Beim Öffnen erscheint unmittelbar die Anmeldemaske.
- Animiertes YouTube-Paradise-Logo.
- Passwortgeschützter Zugriff.
- Bei der ersten Einrichtung wird ein Passwort festgelegt.
- Bei einem Gerätewechsel kann stattdessen eine vorhandene
  Datenbank übernommen werden.
- Nach erfolgreicher Übernahme gilt das bisherige Passwort.
- Keine Speicherung des Passworts im Klartext.
- Automatische Sperrung nach einem vollständigen Neustart.
- Manuelle Abmeldung über die Einstellungen.

## Hauptansicht

- Optimiert für iPhone und iPad.
- Unterstützung der iOS-Sicherheitsabstände.
- Bedienung über Touch.
- Einnahmen des aktuellen Kalenderjahres.
- Einnahmen des vorherigen Kalenderjahres.
- Beide Einnahmenwerte bleiben in der Hauptansicht sichtbar.
- Liste der überfälligen Zahlungen.
- Dropdown-Menü zur Mitgliederauswahl.
- Plus-Schaltfläche zum Hinzufügen eines Mitglieds.
- Einstellungen für Darstellung und Geräteübertragung.

## Mitgliederdaten

Pflichtfelder:

- Name
- Eintrittsdatum
- Jährlicher Zahlungsbetrag
- Nächstes Bezahldatum

Optional:

- Zusatzinformationen

Interne Daten:

- Eindeutige Mitglieds-ID
- Erstellungszeitpunkt
- Änderungszeitpunkt
- Zahlungshistorie

## Mitglieder hinzufügen

Die Eingabe erfolgt schrittweise:

1. Name
2. Eintrittsdatum
3. Jährlicher Zahlungsbetrag
4. Nächstes Bezahldatum
5. Zusatzinformationen
6. Zusammenfassung und Speicherung

Das nächste Bezahldatum kann aus dem Eintrittsdatum
vorgeschlagen werden, bleibt aber frei editierbar.

## Mitglieder bearbeiten

- Auswahl über das Dropdown-Menü.
- Anzeige sämtlicher Mitgliederdaten.
- Bearbeitung über eine Edit-Schaltfläche.
- Änderungen werden validiert und verschlüsselt gespeichert.
- Änderungen des Jahresbetrags verändern keine historischen Zahlungen.

## Zahlungsverwaltung

- Zahlungsintervall: einmal jährlich.
- Eine Zahlung ist überfällig, wenn das Bezahldatum
  vor dem aktuellen lokalen Kalenderdatum liegt.
- Die Hauptansicht zeigt alle überfälligen Mitglieder.
- Eine Schaltfläche bestätigt den Zahlungseingang.
- Die Zahlung wird mit Betrag und tatsächlichem Zahlungsdatum erfasst.
- Das bisherige Bezahldatum wird um ein Kalenderjahr verschoben.
- Der Vorgang wird atomar gespeichert.
- Eine doppelte Zahlungsbestätigung wird verhindert.
- Ist das neue Datum nicht mehr überfällig, verschwindet
  das Mitglied aus der Liste offener Zahlungen.
- Bei mehrjährigem Zahlungsrückstand bleiben weitere
  tatsächlich überfällige Jahreszahlungen sichtbar.

## Einnahmen

- Einnahmen basieren auf tatsächlich bestätigten Zahlungen.
- Keine Berechnung aus lediglich erwarteten Mitgliedsbeiträgen.
- Beträge werden intern als ganze Centbeträge gespeichert.
- Anzeige in Euro.
- Jahreszuordnung anhand des tatsächlichen Zahlungsdatums.
- Historische Zahlungen behalten ihren ursprünglichen Betrag.
- Kalenderjahreswechsel werden automatisch berücksichtigt.

## Darstellung

- Heller Modus.
- Dunkler Modus.
- Gespeicherte Darstellungseinstellung.
- Moderne, kompakte Benutzeroberfläche.
- Eigenständiges Logo.
- Gut lesbare Typografie.
- Keine externen Schriftarten im regulären Betrieb.

## Offlinebetrieb

- Vollständige lokale Benutzeroberfläche.
- Lokale verschlüsselte Datenbank.
- Keine Internetverbindung für den regulären Betrieb.
- Keine externe Datenbank.
- Keine laufenden Serverkosten.
- Keine Abhängigkeit von externen CDN-Diensten.

## Geräteübertragung

- Integrierter Übertragungsassistent.
- QR-Code-basierte Übertragung oder Kopplung.
- Passwortgeschützte Datenübernahme.
- Übernahme sämtlicher Mitglieder, Zahlungen und Einstellungen.
- Übernahme der bestehenden Anmeldegrundlage.
- Keine manuellen Datenbankdateien.
- Prüfung der Datenbankidentität.
- Prüfung der Datenrevision.
- Erkennung auseinanderlaufender Datenstände.
- Keine automatische Überschreibung neuerer Daten.
- Atomare Übernahme nach erfolgreicher Prüfung.

## Aktualisierungen

- Veröffentlichung über GitHub Pages.
- Installation über Safari und den iOS-Home-Bildschirm.
- Offlinebetrieb nach erfolgreicher Installation.
- Aktualisierung über dieselbe HTTPS-Adresse.
- GitHub Pages kann nach erfolgreicher Abnahme deaktiviert werden.
- Für neue Installationen und Updates kann eine erneute
  Aktivierung von GitHub Pages erforderlich sein.

## Plattformgrenzen

Eine PWA kann sich unter iOS nicht selbst auf einem anderen
Gerät installieren. Ein neues Gerät benötigt zunächst eine
funktionsfähige Installation der Anwendung.

Lokale Browserdaten können durch Benutzeraktionen,
Betriebssystementscheidungen oder Geräteverlust verloren gehen.

Das Abschalten von GitHub Pages setzt erfolgreiche praktische
Offlineprüfungen voraus und garantiert keine unbegrenzte
Verfügbarkeit der lokalen Installation.

## Manuelle Update-Verwaltung

Die Einstellungen enthalten eine eigene Update-Sektion.

Angezeigt werden:

- Tatsächlich installierte Anwendungsversion
- Verfügbare Anwendungsversion auf GitHub Pages
- Zeitpunkt der letzten Update-Suche
- Erreichbarkeit des Update-Servers

Die Schaltfläche „Nach Updates suchen“ startet eine gezielte
Netzwerkabfrage der veröffentlichten Versionsdatei.

Ist eine neuere Version verfügbar, erscheint nach Anbindung
des Service Workers die Schaltfläche „Update installieren“.

Bei deaktivierten GitHub Pages bleibt die lokale Anwendung
weiterhin nutzbar, sofern ihr Offlinecache erhalten ist.

Eine fehlgeschlagene Update-Suche verändert weder die
Mitgliederdaten noch das Passwort oder die lokale Datenbank.

Es erfolgt kein automatisches Downgrade.

Die manuelle Update-Suche ist keine Voraussetzung für die
Anmeldung oder die Nutzung der Anwendung.


## Konkretisierte Passwortregeln

- Mindestpasswortlänge: 8 Zeichen.
- Passwortbestätigung bei der Ersteinrichtung.
- Kein Passwort im Klartext gespeichert.
- Automatische Sperrung nach 5 Minuten Inaktivität.
- Automatische Sperrung nach 60 Sekunden im Hintergrund.
- Manuelle Abmeldung über die Einstellungen.
- Ersteinrichtung ist bei vorhandener Datenbank nicht möglich.
- Keine automatische Löschung bei falscher Passworteingabe.
- Kein automatisches Zurücksetzen eines vergessenen Passworts.
- Bestehendes Passwort bleibt beim Gerätewechsel erhalten.

Ein langes, einzigartiges Passwort wird empfohlen.


## Konkretisierte Mitgliederverwaltung

- Mitglieder werden alphabetisch angezeigt.
- Gleichnamige Mitglieder sind zulässig.
- Jahresbeiträge werden in Euro eingegeben.
- Beträge werden intern als ganze Centbeträge gespeichert.
- Das erste Bezahldatum wird mit Eintrittsdatum plus einem
  Kalenderjahr vorgeschlagen.
- Das vorgeschlagene Bezahldatum kann geändert werden.
- Bei Schalttagen wird der letzte gültige Februartag verwendet.
- Zusatzinformationen sind freiwillig.
- Heute fällige und überfällige Zahlungen erscheinen im
  Bereich für offene Zahlungen.
- Alle Mitgliederdaten können bearbeitet werden.
- Historische Zahlungen werden getrennt gespeichert.
- Eine Löschfunktion ist derzeit nicht vorgesehen.
