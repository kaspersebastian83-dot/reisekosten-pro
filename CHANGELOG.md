# Release Notes

## 1.22.0 – 31. Dezember 2026

Feinschliff bei der Eingabe, am PC und in Handygröße geprüft (nur erfundene Daten). Berechnung (`buildStatement`),
Speicherformat und Exporte unverändert.
- **Beträge bleiben wie getippt:** „1.234,50“ wurde im deutschen Browser zu 234,50, „12.50“ zu 50; das Mausrad über dem Feld
  änderte den Betrag mit. Betrags- und Kilometerfelder sind jetzt Textfelder wie in der Bürokasse (`app/number-field.tsx`,
  `lib/number-input.ts`). Punkt und Komma gehen, „1.234“ ist 1234. Unlesbares wird gemeldet und nie gespeichert. „Brutto“ ist
  anfangs leer statt „0“. Beim Kurs gilt der Punkt als Komma („1.085“ = 1,085).
- **Verwerfen fragt nach:** ✕ und der Klick neben das Fenster fragen „Eingaben verwerfen?“, wenn etwas eingegeben oder ein
  Belegfoto gewählt ist (Kosten, Reise, Beleg, Bürokasse). „Abbrechen“ schließt weiterhin sofort.
- **Einstellungen:** neuer Knopf „Änderungen verwerfen“; bisher ließ sich die Seite nur mit Speichern verlassen.
- **Schneller zweiter Klick:** Kommt innerhalb einer halben Sekunde an derselben Stelle ein zweiter Klick und hat sich die Seite
  darunter geändert, zählt er nicht (`lib/second-click.ts`). Bisher buchte ein Doppelklick bei „Nacheinander zuordnen“ den
  nächsten Beleg ungesehen, „Neue Version erstellen“ legte zwei Versionen an, und am Handy öffnete sich hinter „Speichern &
  fertig“ die Kamera oder eine neue Reise. Die Tastatur ist nicht betroffen.
- **Meldungen:** stehen über den Knöpfen statt auf ihnen. Fehler tragen ein Warnzeichen statt eines Hakens und bleiben 7 s. Fehlt
  etwas, steht der Grund bei den Knöpfen, und das Feld ist markiert. Bei der Reise steht der Grund am Handy neben dem grauen
  Speichern-Knopf.
- **Abgeschlossene Abrechnung:** „ausgezahlt“ und „storniert“ fragen erst nach; bisher galt die Auswahl sofort, auch mit der
  Pfeiltaste.

## 1.21.3 – 29. Dezember 2026

App am PC und in Handygröße durchgeklickt (nur erfundene Daten). Berechnung (`buildStatement`), Speicherformat und Exporte
unverändert, außer der Einzahl in der PDF-Übersicht („1 Reise“).
- **Beleg lesen, Betrag:** Stand unter der Summe „inkl. 7 % MwSt 1,40“, wurde die enthaltene Steuer als Betrag übernommen
  (1,40 € statt 21,40 €). Jetzt zählt die Summe (`findGross`, `lib/receipt-ocr.ts`).
- **Beleg lesen, Rechnungsnummer:** „Rechnung Nr. RE-4711“ und „Beleg-Nr: 5512“ werden gelesen. Aus „Rechnungsdatum“ wurde bisher
  die Nummer „datum“; ein zweiter Beleg desselben Händlers ließ sich dann nicht speichern („bereits als Ausgabe erfasst“).
- **Beleg lesen, Datum:** Tage, die es nicht gibt (31.02.), werden übersprungen.
- **Kosten bearbeiten:** Ein anderer USt.-Satz rechnet Netto und Umsatzsteuer neu; bisher blieben beide auf dem alten Satz. Bei
  Fremdwährung steht an Netto und Umsatzsteuer die Währung des Belegs statt „€“.
- **Sicherung wiederherstellen, Fahrtenbuch importieren:** Dieselbe Datei lässt sich nach „Abbrechen“ oder einem Fehler erneut
  wählen; bisher passierte nichts.
- **Änderungen nach dem Abschluss:** Datum und Zahlen deutsch, Prüfhinweise und Fahrzeug als Text statt als Programmcode
  (nur Anzeige, `lib/statement-comparison.ts`). Datum und Monat deutsch auch in „Berechnung anzeigen“, Kilometer mit Komma.
- **Import:** „… Feldern erkannt“ zählt „Nicht importieren“ nicht mehr mit; „Automatisch zuordnen“ wirkt auch nach der Wahl eines
  Profils; vier Knöpfe sehen wie Knöpfe aus. Eine defekte Excel-Datei wird auf Deutsch gemeldet statt mit einem englischen
  Programmfehler.
- **Einzahl:** „1 Hinweis“, „1 Reisetag“, „1 Fahrt importieren“ statt „1 Hinweise“ usw.

## 1.21.2 – 27. Dezember 2026

Durchsicht der Spektron-Apps: zwei Korrekturen am Import allgemeiner Fahrtenbücher (`lib/importer.ts`). Berechnung und
Vimcar-Import unverändert.
- **Datum mit Uhrzeit oder Wochentag:** „01.12.2026 08:15“ wurde als 12. Januar gelesen, „2026-12-01 00:00:00“ als Vortag.
  Jetzt zählt der richtige Tag. Ein Datum, das die App nicht kennt, wird nicht mehr geraten, sondern in der Vorschau gemeldet.
- **Kilometerstand mit Punkt:** „45.100“ wurde als 45,1 km gelesen, jetzt als 45.100 km.
- Schon importierte Fahrten ändern sich nicht.

## 1.21.1 – 23. Dezember 2026

Drei Korrekturen am Vimcar-Import aus 1.21.0 (Codex-Hinweise zu PR #66). Berechnung (`buildStatement`) unverändert.
- **Rückkehr nach Mitternacht:** Kam die letzte Fahrt einer mehrtägigen Reise erst am Folgetag an, stand als Rückkehrdatum ihr
  Abfahrtstag; ein Reisetag fehlte. Jetzt gilt der Ankunftstag (`refineVimcar`, `lib/vimcar.ts`).
- **Doppelte Zeilen:** Stand eine Fahrt einer mehrtägigen Reise zweimal in der Datei, zählten ihre Kilometer und ihre Fahrzeit
  doppelt. Doppelte Zeilen werden jetzt vor dem Zusammenfassen aussortiert und in der Vorschau als „Duplikat“ gezeigt.
- **Zwischenhalt:** Die Abwesenheit ohne Zwischenhalt wird auf angefangene Minuten aufgerundet wie überall sonst. 8:00:01
  Std. gilt damit als mehr als 8 Stunden (bisher 8:00, keine Pauschale).
- Schon importierte Reisen ändern sich nicht. Ein erneuter Import erkennt sie als bereits gespeichert; betroffene Reisen
  (Rückkehr nach Mitternacht, doppelte Kilometer) bitte von Hand berichtigen.

## 1.21.0 – 3. Dezember 2026

Vimcar-Import: Aus Bastis Jahresimport 2026 (560 Zeilen) blieben 14 blockierende Fehler und 777 Hinweise, obwohl alles
Nötige in der Datei stand. Der Import leitet es jetzt selbst ab; mit derselben Datei bleiben 0 Fehler, 238 von 250 Reisen
kommen als „geprüft“ an. Berechnung (`buildStatement`) unverändert.
- **Projekt:** „26.0123 Ort“ aus „Geschäftspartner/in“ oder „Firma“ landet im Feld „Projekt“ (bisher unter „Kunde“, „Firma“
  wurde nicht gelesen). Zwei verschiedene Projektangaben in einer Zeile: die aus „Firma“ gilt, die Reise bekommt einen
  Hinweis (`vimcarProject`, `lib/vimcar.ts`).
- **Mehrtägige Reisen:** Aufeinanderfolgende Betriebsfahrten mit derselben Angabe über einen Datumswechsel, bei dem das
  Auto nicht zu Hause oder im Büro stand (Flughafen, P+R, Hotel), werden zu einer Reise mit Rückkehrdatum und bestätigter
  Übernachtung zusammengefasst. Die einzelnen Fahrten stehen in den Notizen; die Reise bleibt mit dem Hinweis
  „Übernachtung und Mahlzeiten prüfen“ offen. In der Vorschau erscheinen die übrigen Zeilen als „Teil der mehrtägigen
  Reise ab Zeile …“.
- **Zwischenhalt:** Liegt zwischen zwei Betriebsfahrten eines Tages ein Halt zu Hause oder an der ersten Tätigkeitsstätte,
  trägt der Import die Abwesenheit ohne diese Zeit als „Manuelle Abwesenheit (Min.)“ an der ersten Reise des Tages ein
  (mit Notiz). Wohnung und erste Tätigkeitsstätte erkennt er an den zwei häufigsten Enden der Arbeitsweg-Fahrten, am
  häufigsten Nacht-Standort und an den Adressen aus den Einstellungen.
- **Bestätigt und geprüft:** Die Abwesenheit läuft von der ersten bis zur letzten Betriebsfahrt, auch nach einer
  Privatfahrt am Morgen – ohne Rückfrage (bisher „Abwesenheitsbeginn bitte bestätigen“, beim Abschluss blockierend).
  Vimcar-Fahrten ohne Hinweis kommen als „geprüft“ an.
- **Ohne Projekt:** Neues Kästchen „Gehört zu keinem Projekt (z. B. Werkstatt, Reifenwechsel, Laborfahrt)“ an der
  Dienstreise; das Projekt ist dann kein Pflichtfeld und der Abschluss meldet keine unklare Projektzuordnung. Der
  Vimcar-Import setzt es für Fahrten ohne Projektnummer und ohne „…schaden…“ in der Angabe. Freiwilliges Feld
  `Trip.noProject`; ältere Stände und Sicherungen bleiben gültig.
- **Speichern & geprüft:** Neuer Knopf beim Bearbeiten einer vorhandenen Reise. Er speichert sie als „geprüft“; es bleiben
  nur Hinweise, die an den Daten selbst liegen. „Speichern & fertig“ verhält sich wie bisher.
- Nicht enthalten: Projektnummer oder Frühstück aus einem Beleg der Reise übernehmen; Auslandssätze.

## 1.20.2 – 30. November 2026

Nachtrag zum Sweep (1.20.1), nur Vorschläge beim Import und in der Belegerkennung – Berechnung unverändert.
- **Import, Kilometerstände:** Stand in der Datei nur „Kilometerstand Start“/„Kilometerstand Ende“ und keine Spalte für die
  Strecke, schlug der Import weiter 45.100 dienstliche Kilometer vor (Teiltreffer „kilometer“) und stufte die Zeile als
  bereit ein. Kilometerstände (auch „Km-Stand“, „Tacho…“) werden jetzt nur noch als Kilometerstand Start/Ende
  zugeordnet – nicht als Strecke, nicht über „start“ als Startort und nicht über „ende“ als Rückkehrzeit. Genaue
  Spaltennamen wie „km“ oder „Kilometer“ gelten weiter (`suggestMapping`, `lib/importer.ts`).
- **Import, Hinweis bei 0 km:** Ist keine Spalte für dienstliche Kilometer zugeordnet (z. B. Datei nur mit
  Kilometerständen), zeigt die Vorschau oben „Keine Spalte für „dienstliche Kilometer“ zugeordnet – die Fahrten kommen
  mit 0 km an“ mit Knopf „Zur Zuordnung“, und jede betroffene Zeile nennt es in der Erklärung. Die Zeilen bleiben
  übernehmbar; der Hinweis wird nicht an der Fahrt gespeichert (`KEINE_STRECKE`, `app/import-wizard.tsx`).
- **Belegfoto:** Auch „15/07.2026“ und „15-07.2026“ ergeben keine Projektnummer „07.2026“ mehr – Daten mit allen
  Trennzeichen, die die Datumserkennung kennt, zählen nicht als Projektnummer (`lib/receipt-ocr.ts`, Hinweis aus dem
  Codex-Review zu #64).

## 1.20.1 – 30. November 2026

Einmal wie ein Kollege durchgeklickt (Demo-Daten, PC 1920/1366 px, Handy 412 px). Kleine Korrekturen, Berechnung unverändert.
- **Import:** Der Spaltenvorschlag nahm für „dienstliche Kilometer“ die Spalte „Kilometerstand Start“, wenn sie weiter links
  stand (auch beim mitgelieferten `BEISPIEL-FAHRTENBUCH.csv`: 45.100 km statt 68 km). Jetzt zuerst genaue Treffer, dann
  Teiltreffer in der Reihenfolge der Aliase (`suggestMapping`, `lib/importer.ts`).
- **Belegfoto:** Aus „Datum: 15.07.2026“ wurde „07.2026“ als Projektnummer vorgeschlagen. Die Projektnummer JJ.NNNN zählt
  nicht mehr, wenn sie Teil eines Datums oder einer längeren Zahl ist (`lib/receipt-ocr.ts`).
- **Abrechnung:** Spalte „Kürzungen“ zeigt „0,00 €“ statt „-0,00 €“. Abschlussprüfung: Datum der Einträge als „12.07.2026“
  statt „2026-07-12“, „1 blockierender Fehler“ (Einzahl), „ungültig“ statt „nicht valide“.
- **Bürokasse:** PDF ohne Ausgaben zeigt „- Ausgaben 0,00 €“ statt „-0,00 €“.
- **Auswertungen:** Einzahl bei 1 („1 Monat mit Einträgen“, „1 Reisetag“ …).
- **Datensicherung:** Revisionsprotokoll „1 Eintrag“, Bereich deutsch („Reise“, „Kosten“, „Einstellungen“ …) statt
  `trip`/`settings`; Feld `tripId` als „Reisezuordnung“.
- **Handy ohne Ordner-Funktion (Chrome auf Android, iPhone):** statt „Bitte in Edge oder Chrome öffnen“ jetzt „Auf Handy und
  Tablet gibt es keinen SpesenKit-Ordner. Einträge gehen mit „An den PC senden“ an den PC“; Seitenleiste „Ordner nur am PC“.
- **„du“ überall:** die letzten rund 20 Texte mit „Sie/Ihre“ (Ordner-Hinweis, Datensicherung, Import, Abschlussprüfung,
  Übergabe, Update-Hinweis, Startseite) sprechen jetzt wie der Rest der Suite mit „du“ an.
- **CSV mit Dezimalkomma:** `Reisekosten_<Monat>_<Version>.csv` und `Belegverzeichnis.csv` (im ZIP) schreiben Beträge als
  „27,60“ und Kilometer als „12,5“ statt „27.6“ – deutsches Excel machte daraus ein Datum. Spalten, Reihenfolge und
  Datumsformat bleiben; der Excel-Export hatte schon echte Zahlen. Test in `tests/exports.test.ts`.
- **PDF-Fußzeile:** „Juli 2026“ statt „2026-07“.

## 1.20.0 – 27. November 2026

Die Belegfotos vom Handy auf den PC oder zu jemand anderem zu bringen, ging bisher nur in der JSON-Sicherung (für Menschen
nicht lesbar) oder als „ZIP + Belege“ einer Monatsabrechnung (braucht einen Entwurf, ohne Fotos im Beleg-Eingang).
- **Datensicherung → „Belegfotos als ZIP“:** alle Belegfotos dieses Geräts als normale Bilddateien in einer ZIP-Datei
  (`SpesenKit-Belege_alle_<Datum>.zip`), wahlweise nur ein Monat (`SpesenKit-Belege_<JJJJ-MM>_<Datum>.zip`).
  - `Kosten/<JJJJ-MM>/<Datum>_<Kostenart>_<Betrag>_<Händler>.jpg` – das Foto jeder Kostenposition (ohne stornierte);
  - `Beleg-Eingang/<Datum>_<Dateiname>` – Fotos im Beleg-Eingang, die (noch) keiner Kostenposition gehören;
  - `Belegliste.csv` – eine Zeile je Foto (Datum, Kostenart, Betrag, Händler, Zahlungsart, Projekt, Status).
  Dasselbe Foto steht nur einmal darin. Die Bilder werden unverändert abgelegt. Am Bestand ändert sich nichts.
- Fehlt ein Bild auf dem Gerät, steht es mit Hinweis in der Belegliste; die ZIP entsteht trotzdem.
- Auf Handy und Tablet geht die ZIP an das Teilen-Menü. Teilt das Gerät keine ZIP-Dateien (Chrome auf Android), wird sie wie
  andere solche Dateien unter „Downloads“ gespeichert; die Karte sagt das.
- Regeln in `lib/belege-zip.ts`, Karte in `app/backup.tsx`.
- Tests: `tests/belege-zip.test.ts` (6 Fälle), Browserprüfung `belege-zip-browser-check.mjs` (PC lädt herunter und prüft den
  Inhalt der ZIP, Zeitraum; Handy teilt bzw. lädt bei Android herunter).

## 1.19.0 – 27. November 2026

Wer vom Handy nur die JSON-Sicherung auf den PC bekommen hat, musste bisher „Sicherung wiederherstellen“ nehmen – das
**ersetzt** den Bestand am PC. „Vom Handy übernehmen“ lehnte eine Sicherung ab.
- **PC – „Vom Handy übernehmen“ nimmt auch die JSON-Sicherung des Handys an** (`Reisekosten_Backup_<Datum>.json` aus
  „Sicherung herunterladen“ bzw. „Sicherung teilen“). Reisen, Kosten, Belege im Eingang und die in der Sicherung enthaltenen
  Belegfotos werden **hinzugefügt, nichts wird ersetzt** – nach denselben Regeln wie bei „An den PC senden“: neue Einträge
  kommen als „ungeprüft“ an, vorhandene werden übersprungen, Abweichungen und mögliche Doppelte werden genannt, Fahrzeuge
  zugeordnet oder angelegt, abgeschlossene Monate bleiben eingefroren. Eine Extra-Datei für die Belegfotos ist nicht nötig.
- **Nicht übernommen** werden Einstellungen, Tarife, Abrechnungen, Regeln und das Protokoll der Sicherung; die Vorschau sagt
  das und nennt, wie viele Abrechnungsversionen die Sicherung enthält. Auf dem Handy abgeschlossene Monate werden am PC neu
  geprüft und abgeschlossen. Wer den Bestand ersetzen will, nimmt weiterhin „Sicherung wiederherstellen“.
- **Fehlendes Belegbild nachtragen:** Fehlte in einer Datei ein Belegbild, kam der Eintrag ohne Bild an – und eine zweite,
  vollständige Datei half nicht, weil der Eintrag dann „schon vorhanden“ war. Jetzt trägt „Vom Handy übernehmen“ ein Bild
  nach, das am PC fehlt (weder im Browser noch im SpesenKit-Ordner), auch wenn der Eintrag schon da ist; die Vorschau nennt
  es. Gilt für die JSON-Sicherung und für „Alles erneut senden“.
- Hinweis an beiden Karten unter Datensicherung (PC). Die Datei aus dem SpesenKit-Ordner (`spesenkit.json`) wird weiter
  abgelehnt: sie enthält keine Belegbilder.
- `spesenkit.json` und das Format der Übergabe bleiben unverändert. Regeln in `lib/uebergabe.ts` (`sicherungLesen`).
- Tests: `tests/uebergabe.test.ts` (8 Fälle), Browserprüfung `uebergabe-browser-check.mjs` (Sicherung vom Handy, zweiter PC
  übernimmt samt Belegbild, zweites Übernehmen „Nichts Neues“, dritter PC: Bild wird nachgetragen).

## 1.18.3 – 25. November 2026

Nur intern, keine Änderung an Bedienung, Darstellung oder Berechnung.
- **`app/page.tsx` aufgeteilt** (3.662 → 513 Zeilen): Jede Seite und jedes Fenster liegt in einer eigenen Datei –
  `statements.tsx` (Abrechnung, Prüfen), `trips.tsx`, `expenses.tsx`, `receipt-capture.tsx`, `import-wizard.tsx`,
  `settings-panel.tsx`, `backup.tsx`, `reports.tsx`; gemeinsame Hilfen (`Modal`, `uid`, `blankTrip` …) in `shared.tsx`.
  Der Code ist unverändert verschoben; `page.tsx` enthält nur noch den Rahmen (Navigation, Zustand, Speichern).

## 1.18.2 – 25. November 2026

Aufräumen aus der Durchsicht vom 25.11.2026; keine Änderung an der Berechnung.
- **Abrechnung auf dem Handy:** Auf Geräten mit Fingerbedienung stehen die Summen zuerst; „Einzelaufstellung und Rechenweg“
  (die breite Tabelle je Reisetag und die Rechenwege) ist zugeklappt und öffnet sich auf Antippen. Am PC unverändert.
- **Netzwerkgrenze:** Die veröffentlichte App darf nur noch die eigene Adresse und die zwei Quellen für den
  Fremdwährungskurs erreichen (EZB, frankfurter.dev). Alles andere lehnt der Browser ab (`Content-Security-Policy`
  mit `connect-src`, beim Build in `index.html` eingesetzt). Skripte, Stile, Bilder und PDF-Vorschauen sind nicht begrenzt.
- **Datum in Ortszeit:** Dateiname der JSON-Sicherung sowie „gültig ab“/„geprüft am“ eines neuen Tarifs nehmen den
  Kalendertag des Geräts statt UTC (zwischen 0 und 1 bzw. 2 Uhr war es der Vortag).
- **dompurify 3.5.0** (über jsPDF eingebunden): behebt den Hinweis aus `npm audit` (niedrig).
- Tests: Build-Prüfung „Netzwerkgrenze“.

## 1.18.1 – 25. November 2026

- **Zeitleiste auf dem Handy:** Jede Reise und Kostenposition nennt in ihrer Detailzeile den Stand der Übergabe an den PC –
  „gesendet“, „geändert – noch nicht gesendet“ oder „noch nicht gesendet“ (in 1.18.0 noch offen). Am PC erscheint das nicht.
- Tests: `uebergabe-browser-check.mjs` ergänzt.

## 1.18.0 – 25. November 2026

Handy und PC nebeneinander nutzen: Bisher führte der einzige Weg vom Handy zum PC über die vollständige JSON-Sicherung,
deren Wiederherstellung den Bestand am PC **ersetzt**.
- **Handy – „An den PC senden“:** unter Datensicherung und in der Zeile über der Kopfzeile. Schickt die noch nicht gesendeten
  Reisen, Kosten und Belegfotos als eine Datei (`SpesenKit-Uebergabe_<Datum>_<Zeit>.txt`) an das Teilen-Menü – zum Beispiel
  OneDrive oder Mail an sich selbst. Die Einträge bleiben auf dem Handy und gelten danach als gesendet; wer einen Eintrag
  später ändert, sieht ihn wieder als offen. „Alles erneut senden“ schickt alles noch einmal. Ein abgebrochenes Teilen
  vermerkt nichts.
- **PC – „Vom Handy übernehmen“:** unter Datensicherung. Datei wählen, Vorschau lesen, übernehmen. Es wird **hinzugefügt,
  nichts ersetzt:** neue Einträge kommen als „ungeprüft“ an; schon vorhandene werden übersprungen (doppelt senden schadet
  nicht); weicht ein Eintrag ab, bleibt der Stand am PC und die Abweichung wird genannt; mögliche Doppelte werden gemeldet.
- **Fahrzeuge** werden über Kennung, Kennzeichen oder Name zugeordnet, sonst am PC angelegt – die Kilometererstattung bleibt
  dieselbe wie auf dem Handy. Ist ein Fahrzeug am PC anders eingestellt, gilt der PC und die Vorschau sagt es.
- **Abgeschlossene Monate bleiben eingefroren;** bekommt ein abgeschlossener Monat neue Einträge, nennt die Vorschau ihn
  (Korrektur wie bisher über eine neue Version). Auf dem Handy gelöschte Einträge werden am PC nicht gelöscht.
- **Abgeschlossen wird am PC:** Auf Geräten mit Fingerbedienung steht im Abschlussbereich ein Hinweis; gesperrt ist nichts.
- Mit verbundenem SpesenKit-Ordner legt der PC vor dem Übernehmen eine Sicherung „Vor Übernahme vom Handy“ an.
- Nicht übertragen werden Einstellungen, Tarife und Abrechnungen. `spesenkit.json` bleibt unverändert (Format 2). Der Vermerk
  „gesendet“ liegt je Gerät im Browser (`localStorage` `spesenkit-uebergabe-gesendet`, `-zuletzt`, `spesenkit-geraet`).
- Noch offen: Kennzeichnung „gesendet“ an den einzelnen Zeilen der Zeitleiste.
- Tests: `tests/uebergabe.test.ts`, Browserprüfung `uebergabe-browser-check.mjs` (Handy sendet, PC übernimmt).

## 1.17.1 – 25. November 2026

Erfassungsfenster auf dem Handy (bis 760 px Breite); am PC unverändert.
- **Speicherleiste bündig:** „Abbrechen“, „Speichern & nächste“ und „Speichern & fertig“ schließen am unteren Fensterrand
  ab. Vorher blieb darunter ein Streifen, in dem der Fensterinhalt durchlief, und das Fenster stand 8 px über (die Höhe des
  Fensterkopfs war fest mit 65 px angenommen). Knöpfe 48 px hoch, Abstand für die Gestenleiste des Handys.
- **Brutto:** Die vorbelegte 0 wird beim Antippen markiert – die erste Ziffer ersetzt sie; Zifferntastatur mit Komma.
- Tests: `handy-kopf-browser-check.mjs` ergänzt.

## 1.17.0 – 25. November 2026

Bedienung auf dem Handy; am PC ist alles unverändert.
- **Schnellleiste unten (bis 760 px Breite):** In der Monatsübersicht stehen **Belegfoto** und **Neue Reise** fest am unteren
  Rand, in Daumenreichweite. Bisher war „Beleg fotografieren“ der vierte von fünf Knöpfen, mehr als einen Bildschirm
  tiefer. Die Knöpfe im Monatsarbeitsbereich bleiben; die Leiste weicht jedem geöffneten Fenster.
- **Sicherungshinweis statt Ordner-Hinweis (Handy, Tablet):** Ohne verbundenen SpesenKit-Ordner erscheint auf Geräten mit
  Fingerbedienung eine Zeile „Ihre Spesen liegen nur auf diesem Gerät.“ mit „Letzte Sicherung: …“ bzw. „Noch keine
  Sicherung erstellt.“ und dem Knopf **Sichern** (führt zur Datensicherung). Bisher: auf Android der große Hinweis mit
  „Terminalserver“ und „Ordner einrichten“, auf dem iPhone gar kein Hinweis. Ohne erfasste Daten erscheint nichts. Der
  Ordner lässt sich weiterhin unter „Datensicherung“ einrichten, wo der Browser das kann.
- Der Tag der letzten JSON-Sicherung wird je Gerät gemerkt (`localStorage` `spesenkit-letzte-sicherung`, gesetzt beim
  Erstellen der Sicherung – ob eine geteilte Datei ihr Ziel erreicht hat, kann die App nicht wissen).
- Tests: Browserprüfung `handy-leiste-browser-check.mjs`.

## 1.16.0 – 25. November 2026

Bedienung auf dem Handy (bis 760 px Breite); am PC ist alles unverändert.
- **Schlanke Kopfzeile:** eine Zeile mit Menü, Titel und Abrechnungsmonat (rund 56 px statt 206 px – vorher ein Viertel des
  Bildschirms) und deckend statt durchscheinend. Die Beschriftung „Abrechnungsmonat“ bleibt für Vorlesehilfen erhalten.
- **Arbeitsbereich (Außendienst · Innendienst · Bürokasse)** steht auf dem Handy einmal oben im Inhalt und läuft nicht mehr
  mit. Das Status-Symbol neben dem Monat entfällt dort (nur ein Symbol ohne Text; der Weg zur Monatsübersicht steht im Menü).
- **Formularfelder in Handygröße:** 16 px Schrift und 48 px Höhe in Reise-, Kosten- und Belegfenstern – dieselben Maße wie
  in der Bürokasse. Unter 16 px zoomt das iPhone beim Antippen eines Felds in die Seite; das entfällt damit.
- Nur Darstellung (`app/globals.css`, Abschnitt „Handy“), zwei zusätzliche Hüllen um den Arbeitsbereich in `app/page.tsx`.
- Tests: Browserprüfung `handy-kopf-browser-check.mjs` (390 und 360 px, PC unverändert).

## 1.15.0 – 25. November 2026

Rückmeldung aus dem Einsatz: Der Export vom Handy (an den Laptop, per Mail) war umständlich.
- **Exporte teilen statt herunterladen (Handy, Tablet):** In „Abrechnung weitergeben“ und bei der JSON-Sicherung steht auf
  Geräten mit Fingerbedienung die Wahl **Teilen / Herunterladen** (Vorgabe: Teilen, je Gerät gemerkt). „Teilen“ übergibt
  PDF, Excel, CSV, Buchungsliste, ZIP bzw. Sicherung an das Teilen-Menü des Geräts – also direkt an Mail, OneDrive usw.,
  statt in den Download-Ordner des Handys. Dateinamen und Inhalte sind dieselben wie beim Herunterladen.
- **Was ein Gerät nicht teilt, wird wie bisher heruntergeladen** (mit Hinweis) – welche Dateiarten das Teilen-Menü annimmt,
  entscheidet der Browser je Datei. Dauert das Erstellen länger (große PDF oder ZIP mit Belegen), verlangt der Browser
  einen zweiten Fingertipp: Dann erscheint **„Datei ist fertig“** mit „Teilen“ und „Herunterladen“.
- **Notfall-Sicherung bleibt ein Download:** „JSON-Sicherung herunterladen“ in der Meldung bei einem Speicherfehler lädt
  immer auf das Gerät, auch wenn Exporte sonst geteilt werden.
- **Am PC ändert sich nichts** (Maus: weiterhin Download, keine neue Wahl). Ein Empfänger lässt sich nicht vorbelegen –
  das Teilen-Menü gehört dem Gerät.
- **Abgeschlossene Abrechnung: „Abrechnung weitergeben“ steht direkt unter dem Kopf** statt am Ende der Seite (auf dem
  Handy lag sie rund neun Bildschirme tiefer). Entwürfe behalten die bisherige Reihenfolge.
- Technik: `lib/share-file.ts` (Web Share API), `app/export-share.tsx`, Geräteeinstellung `localStorage`
  `spesenkit-export-teilen`; alle Exporte in `lib/exports.ts` laufen über `setExportDelivery`. Kein neues Datenfeld.
- Tests: `tests/share-file.test.ts`, Browserprüfung `export-teilen-browser-check.mjs` (nachgebildetes Teilen-Menü).

## 1.14.0 – 25. November 2026

- **„DATEV-CSV“ heißt jetzt „Buchungsliste (CSV)“** (Dateiname `Buchungsliste_Reisekosten_<Monat>_<Version>.csv` statt
  `DATEV_…`). Inhalt und Spalten sind unverändert (Belegdatum, Buchungstext, Betrag, Währung, Kostenstelle). Der alte Name
  versprach zu viel: Die Datei ist kein DATEV-Buchungsstapel (kein EXTF-Kopf, keine Konten/Gegenkonten) und lässt sich in
  DATEV nicht einlesen. Ein echter Buchungsstapel bräuchte Berater-/Mandantennummer und Konten vom Steuerbüro.
- **Mehrtägige Reise ohne bestätigte Übernachtung:** Für jede Reise mit Rückkehr an einem späteren Tag setzt die Berechnung
  An- und Abreisetag (und volle Zwischentage) an – auch ohne den Haken „Auswärtige Übernachtung … tatsächlich erfolgt“. Diese
  Pauschalen gibt es nur mit Übernachtung (§ 9 Abs. 4a Satz 3 Nr. 2 EStG). SpesenKit nennt das jetzt in „Weg zum Abschluss“
  und im Abschluss; abschließen geht erst, wenn die Übernachtung bestätigt oder die Reise in einzelne Tage aufgeteilt ist.
  Betrifft zwei und mehr Datumswechsel sowie einen Datumswechsel mit eingetragener „Manueller Abwesenheit (Min.)“ (dort
  greift die Regel „über Mitternacht ohne Übernachtung“ nicht). **Die Berechnung selbst ist unverändert;** gespeicherte und
  abgeschlossene Abrechnungen ändern sich nicht. Kein neues Datenfeld (`overnightUnconfirmed` in `lib/calculations.ts`).
- **Belegerkennung ohne fremden Server:** Arbeitsskript, Rechenkern und Sprachdateien (Deutsch, Englisch) der Texterkennung
  liegen jetzt in der App selbst unter `./tesseract/` (rund 12 MB, aus den npm-Paketen beim Build kopiert) und werden nicht
  mehr von cdn.jsdelivr.net geladen. Der Service Worker merkt sie sich beim ersten Lesen eines Belegs in einem eigenen
  Cache, der App-Updates übersteht (wechselt nur mit einer neuen tesseract-Version); danach liest die App Belege auch
  ohne Netz. Fremde Server ruft SpesenKit damit nur noch für den Fremdwährungskurs auf (EZB, frankfurter.dev).
- Tests: `tests/uebernachtung.test.ts`, `tests/service-worker.test.ts` (OCR-Cache), Build-Prüfung (`dist/tesseract/`),
  neue Browserprüfung `ocr-lokal-browser-check.mjs` (liest einen Bon bei gesperrten fremden Adressen). Die Browserprüfungen,
  die eine ausgefallene Texterkennung brauchen, liefern `./tesseract/` in ihrem Testserver bewusst nicht aus.

## 1.13.0 – 20. November 2026

Audit Lauf 3 (Spektron-Büro-Apps), C18 Teil 1 und C19.
- **Zwischenhalt im Büro oder zu Hause:** Liegt an einem eintägigen Reisetag zwischen zwei Dienstfahrten eine Fahrt, die an
  der ersten Tätigkeitsstätte (Fahrtart „erste Tätigkeitsstätte“ oder Ziel = Adresse aus den Einstellungen) oder an der
  Wohnadresse endet, zählt die Zeit dort in der Berechnung bisher als Abwesenheit. SpesenKit nennt das jetzt in „Weg zum
  Abschluss“ und im Abschluss mit Uhrzeiten und der Dauer ohne den Zwischenhalt (z. B. „12:00 Std.; ohne sie 6:45 Std.“).
  Abschließen geht erst, wenn an einer Reise dieses Tages „Manuelle Abwesenheit (Min.)“ eingetragen ist – auch wenn die
  angezeigte Dauer stimmt. Nur bei Tagen mit Verpflegungspauschale.
- **Die Berechnung selbst ist unverändert** (offener Punkt: Regel wird mit dem Steuerbüro bestätigt). Gespeicherte und
  abgeschlossene Abrechnungen ändern sich nicht; der Hinweis entsteht nur in der Abschlussprüfung. Kein neues Datenfeld.
- **Veröffentlichen nur noch aus `main`:** Der alte Zweig `bugfix/startup-and-workflows` ist aus dem Pages-Workflow entfernt.
- Tests: `tests/zwischenhalt.test.ts`.

## 1.12.1 – 30. Oktober 2026

- **„Demo-Daten laden“ aus der normalen App entfernt.** Der Knopf unter „Datensicherung“ ersetzte ohne Rückfrage alle
  echten Daten – auch abgeschlossene Monate – und speicherte das sofort in den SpesenKit-Ordner. Er erscheint jetzt
  nur noch, wenn die Adresse den Test-Schalter `?demo` trägt (z. B. `…/reisekosten-pro/?demo=1`), und ist dort als
  „nur Test“ gekennzeichnet. Die erfundenen Demo-Fahrten werden erst beim Klick nachgeladen (`lib/demo-switch.ts`).
- Tests: `demo-switch.test.ts`, Build-Prüfung (Demo-Daten nur im nachgeladenen Teil), Browserprüfung „kein Demo-Knopf
  ohne Schalter“; die Browserprüfungen, die Demo-Daten nutzen, öffnen die App mit `?demo=1`.
- Browserprüfung `folder-storage`: Der nachgebildete Speicherkandidat des „anderen Terminalservers“ trug das feste
  Datum 20.10.2026 und wurde seit dem 28.10. von der 7-Tage-Aufräumregel entfernt; er trägt jetzt das heutige Datum.

## 1.12.0 – 27. Oktober 2026

Rückmeldungen aus dem Einsatz zur Belegerkennung und zu Dollar-Belegen.
- **Bruttobetrag statt Netto:** Oft wurde die Nettosumme gelesen – gewonnen hatte der größte Betrag in irgendeiner
  „Summe“-Zeile, auch „Nettosumme“ oder „Zwischensumme“. Jetzt zählen Netto, Zwischensumme, Steuerzeilen (ohne
  „inkl.“), gegeben/Rückgeld, Trinkgeld und Rabatt nie als Betrag. „Zu zahlen“, „Brutto“, „Endbetrag“, „Gesamtbetrag“,
  „Rechnungsbetrag“ und „Summe inkl. MwSt“ werden bevorzugt; stehen Netto und Steuer lesbar da, gilt Netto + Steuer.
  Gilt für Beleg-Eingang und Bürokasse.
- **Schneller lesen:** Belege werden nur noch so gelesen, wie sie fotografiert sind (ein Durchgang). Fehlen Betrag
  oder Datum, erscheint **„Beleg liegt quer – gedreht lesen“** (probiert 90°, 270°, 180°; übernommen wird nur ein
  besseres Ergebnis). Einstellung je Gerät: **„Belege automatisch in allen Richtungen lesen“** (wie bisher, langsamer).
- **Fremdwährung:** Neues Feld **Währung** im Kostenfenster und im Beleg-Eingang (EUR, USD, GBP, CHF u. a.); die
  Belegerkennung erkennt $, USD, £ und CHF. Kurs = EUR je 1 Einheit: automatisch der **EZB-Referenzkurs zum
  Belegdatum** (Wochenende/Feiertag: letzter Kurs davor), überschreibbar mit dem Kurs oder dem **Euro-Betrag laut
  Kartenabrechnung**. Kurs und Quelle werden an der Kostenposition gespeichert (`exchangeRateSource`, neu, freiwillig)
  und erscheinen in der Abrechnungs-PDF („× Kurs = Euro-Betrag“) und im Belegverzeichnis des ZIP. Ohne Kurs keine
  Speicherung. Abgefragt werden nur Währung und Datum (EZB, sonst frankfurter.dev mit denselben EZB-Kursen).
- Tests: `receipt-ocr.test.ts` (Brutto in sechs Belegformen, Währung), `exchange-rates.test.ts` (EZB-Antwort,
  Wochenende, zweiter Weg, Richtungen), Browsercheck `fremdwaehrung-browser-check.mjs`.

## 1.11.1 – 27. Oktober 2026

- **Haken „Ich führe die Bürokasse“ ließ sich nicht mehr entfernen:** Gab es auf dem Gerät schon ein Kassenbuch, schaltete
  SpesenKit die Bürokasse sofort wieder ein. Jetzt bleibt der Haken weg (auch nach dem Neuladen); das Kassenbuch bleibt
  gespeichert und ist nach erneutem Anhaken wieder da.
- Browsercheck `buerokasse-browser-check.mjs`: Haken wegnehmen, neu laden, wieder anhaken.

## 1.11.0 – 27. Oktober 2026

Rückmeldung aus dem Einsatz: Innendienst/Außendienst war nur in den Einstellungen zu finden, und die Büro-Barkasse
soll mit Belegfoto auf dem Handy geführt werden.
- **Auswahl oben: Außendienst · Innendienst (· Bürokasse).** Ein Tipp schaltet um, auf dem Handy über die ganze Breite.
  Außendienst/Innendienst ist dieselbe Einstellung „Tätigkeit“ wie bisher. „Bürokasse“ erscheint, wenn in den
  Einstellungen „Ich führe die Bürokasse“ angehakt ist (je Gerät, sofort).
- **Bürokasse – Kassenbuch der Büro-Barkasse.** Anfangsbestand (gezählt), Ausgabe mit Belegfoto (Betrag, Datum,
  Geschäft, MwSt und Rechnungsnummer werden lokal gelesen), Einnahme (z. B. Bankabhebung), Kasse zählen mit Zählhilfe
  (Scheine und Münzen). Jede Buchung bekommt eine fortlaufende Nummer je Jahr (2026-0001 …); der Bestand kann nie
  negativ werden. Nichts wird geändert oder gelöscht: Fehler werden storniert (Gegenbuchung mit Grund, beide bleiben
  sichtbar). Ausgabe ohne Beleg nur als Eigenbeleg mit Begründung. Eine Zähldifferenz wird als „Kassendifferenz“ gebucht.
  **Monatsabschluss** mit Zählung, der Reihe nach; danach keine Buchungen in diesem oder früheren Monaten.
  Kassenbuch je Monat als PDF (mit Belegbildern im Anhang) und Excel-CSV. Große Schrift und Knöpfe.
- **Sicherung vom Handy:** „Sicherung senden“ teilt eine Datei (`Buerokasse-Sicherung_….txt`) – OneDrive wählen.
  Anzeige oben, wie viele Einträge noch nicht gesichert sind (gelb, ab 3 Tagen rot). Enthalten sind alle Einträge und die
  Belegbilder der offenen Monate und des zuletzt abgeschlossenen; „Vollständige Sicherung“ mit allen Bildern.
- **Am PC: „Vom Handy übernehmen“** liest die Datei ein und legt alles im **Bürokasse-Ordner** auf dem Laufwerk ab:
  `Bürokasse/Buchungen/<Jahr>/` (jeder Eintrag eine eigene Datei, wird nie überschrieben), `Bürokasse/Belege/`,
  `Bürokasse/Abschlüsse/<Jahr>/<Monat>/Kassenbuch_<Monat>.pdf|.csv`. Doppelt übernehmen schadet nicht (gleiche Einträge
  werden übersprungen). Gebucht wird nur auf dem Gerät, auf dem das Kassenbuch begonnen wurde; andere Geräte zeigen
  „Nur Ansicht und Ablage“ („Hier weiterbuchen“ z. B. für ein neues Handy).
- **Bürokasse als Zahlungsart** bei den eigenen Kosten („Aus der Bürokasse bezahlt“, zählt wie vom Unternehmen bezahlt,
  keine Erstattung). Kosten, die schon in SpesenKit erfasst sind, lassen sich mit Belegbild in die Bürokasse übernehmen;
  sie stehen danach mit dieser Zahlungsart in den eigenen Spesen.
- Speicher: Die Bürokasse hat eine eigene Browser-Datenbank `spesenkit-buerokasse`; der persönliche Bestand
  (`reisekosten-pro`, `spesenkit.json`) und sein Format sind unverändert. Eine DATEV-Übergabe der Kasse folgt nach dem
  ersten Monat mit echten Daten (alle nötigen Angaben werden schon erfasst).
- Tests: `buerokasse.test.ts` (Nummern, Bestand, Storno, Zählung, Abschluss, CSV, Sicherung, Ordner) und
  `tests/buerokasse-browser-check.mjs` (Handy und PC).

## 1.10.1 – 26. Oktober 2026

Fehlerbehebungen aus einer Durchsicht der Suite:
- **Über Mitternacht ohne Übernachtung:** Die Reise zählt als ein Tag mit einer Pauschale (am Tag mit dem überwiegenden
  Teil). Mahlzeiten wurden aber je Kalendertag gekürzt: ein am anderen Tag angekreuztes Abendessen oder Frühstück ging
  verloren bzw. wurde gegen 0 € gekürzt. Jetzt kürzen die Mahlzeiten beider Tage diese eine Pauschale (gleiche Beträge
  je Mahlzeit, nie unter 0 €). Pauschalen und übrige Regeln unverändert.
- **Händler-Regel erst bei feststehendem Namen:** Kategorie und Steuersatz eines bekannten Händlers wurden schon beim
  Tippen übernommen, sobald der Text einem kürzeren Händler entsprach, und blieben dann stehen („Star“ auf dem Weg zu
  „Starbucks“ → Tanken). Jetzt gilt die Regel bei Auswahl aus der Liste oder beim Verlassen des Felds.
- **Belegbilder im Ordner:** Eine leere Datei unter `SpesenKit/Belege/` (abgebrochener Schreibvorgang) galt als
  vorhanden und wurde nie nachgeschrieben. Jetzt gilt sie als fehlend und wird beim nächsten Speichern geschrieben.
- **Heutiges Datum nach Ortszeit:** Neue Kosten und Belege bekamen zwischen 0 und 1 Uhr (Sommerzeit: 2 Uhr) das Datum
  des Vortags (UTC). Speicherformat unverändert.
- Tests: `calculations.test.ts` (Mahlzeiten bei Nachtfahrten), `receipt-images.test.ts` (leere Belegdatei),
  `regressions.test.ts` (Datum nach Ortszeit), Browsercheck `haendler-browser-check.mjs` („Star“ → „Starbucks“,
  Auswahl aus der Liste).

## 1.10.0 – 26. Oktober 2026

Rückmeldung aus dem Einsatz: Belegfotos sollen wiederkehrende Händler und Tankstellen erkennen.
- **Auswahlliste im Feld „Händler“** (Beleg-Eingang und Kostenfenster): alle bisher verwendeten Händler, häufigste zuerst,
  gleiche Namen nur einmal. Freie Eingabe bleibt möglich. Wird ein bekannter Händler gewählt, kommen Kategorie und
  Steuersatz aus seiner gelernten Regel – außer, sie wurden im Formular schon selbst geändert.
- **Wiedererkennen im Belegfoto:** Bekannte Händler werden im erkannten Text gefunden, auch bei kleinen Lesefehlern
  („SHEL1“ → Shell, „Muller“ → Müller) und unabhängig von Rechtsform oder Zusätzen („ARAL AG Tankstelle 4711“ → Aral).
  Der Händler erhält dann seinen gewohnten Namen, die Regel greift. Ein Name aus einem Wort gilt für die ganze Marke
  („Aral“ = jede Aral-Station), „Shell Würselen“ nur für diese Station. Ist schon ein Händler erkannt, zählen einzelne
  Markennamen nur in den Kopfzeilen (z. B. nicht „Parkhaus Aral Center“ auf einer Hotelrechnung). Händler, deren Name
  zugleich ein übliches Belegwort ist („Netto“, „Total“), zählen nur in einer Kopfzeile ohne Betrag (Codex-Review).
- Vorgaben eines gewählten Händlers gelten nicht als eigene Eingabe: ein anderer Händler darf sie wieder ändern
  (Codex-Review).
- **Lernen bei jeder gespeicherten Kostenposition** mit Händler (bisher nur im Beleg-Eingang): Kategorie, Steuersatz und
  Zahlungsart werden zum Händler gemerkt.
- Tests: `merchants.test.ts` (Auswahlliste, Lesefehler, genau vor allgemein, keine Zufallstreffer, Kopfzeilen, Lernen),
  Browsercheck `haendler-browser-check.mjs` (Liste, Regel übernehmen, eigene Wahl bleibt, neuer Händler gelernt; 1440 und 390 px).

## 1.9.0 – 26. Oktober 2026

Rückmeldung aus dem Einsatz: Nach dem Monatsabschluss hing die App 10–15 Sekunden.
- **Ursache:** Jedes Belegbild stand als Text im Datenbestand, meist dreifach (Kosten, Beleg-Eingang, eingefrorene
  Abrechnungsversion). Gemessen mit 3 Monaten × 25 Belegen: rund 90 MB, die beim Speichern mehrfach geschrieben,
  zurückgelesen und geprüft wurden – beim Abschluss zusätzlich Sicherungskopie und PDF/ZIP.
- **Neu: Belegbilder als eigene Dateien.** Jedes Bild wird genau einmal gespeichert, benannt nach dem Fingerabdruck
  seines Inhalts: im Browser in einer eigenen Bilddatenbank, im SpesenKit-Ordner unter `SpesenKit/Belege/` (echte
  Bilddateien, nie automatisch gelöscht). Datenbestand, `spesenkit.json` und Sicherungen enthalten nur den Verweis.
  Gemessen: Bestand 89 MB → 0,2 MB; Speichern im Ordner 8 s → 0,06 s; Sicherung nach dem Abschluss 1,4 s → 0,01 s.
  Im Browser mit verbundenem Ordner (25 Belege im Monat): App beim Monatsabschluss gesperrt 21 s → 1,5 s.
- **Umstellung automatisch:** Beim ersten Öffnen werden vorhandene Daten im Browser und die Datei im Ordner ins neue
  Format übernommen (Format 2). Der erste Abgleich nach dem Update übersetzt den gespeicherten Fingerabdruck, damit
  kein Scheinkonflikt erscheint. Ältere Sicherungen und JSON-Sicherungen bleiben wiederherstellbar.
- **Ältere Versionen:** Eine noch nicht aktualisierte SpesenKit-Version lehnt die neue Datei ab („bitte SpesenKit
  aktualisieren“) und überschreibt nichts.
- **Andere Rechner:** Bilder, die nur im Ordner liegen, werden beim Abgleich im Hintergrund in den Browser übernommen
  und sonst beim Anzeigen direkt aus dem Ordner gelesen.
- „JSON-Sicherung herunterladen“ enthält weiterhin alle Bilder (für sich allein vollständig).
- Fehlt ein Belegbild auf diesem Gerät und im Ordner, entstehen keine unvollständigen Dateien: PDF, ZIP und JSON-Sicherung
  brechen mit klarer Meldung ab; in den Ordner wird nichts geschrieben, das auf ein fehlendes Bild verweist (Codex-Review).
- Ablage nach dem Abschluss: die PDF wird nur noch einmal erzeugt (das ZIP verwendet dieselbe).
- Nicht mehr verwendete Bilder im Browser werden nach 7 Tagen entfernt; im Ordner bleiben sie.
- Tests: `receipt-images.test.ts` (Fingerabdruck, einmal speichern, Ordnerdateien, anderer Rechner, ZIP, JSON-Sicherung,
  Größe, Übergang von 1.8 ohne Scheinkonflikt); angepasst: Format 2 in `folder-store`/`folder-concurrency`.
  Neuer Browsercheck `belege-dateien-browser-check.mjs` (1.8-Bestand umstellen, Anzeige, JSON-Sicherung, Ordner Format 2,
  Format-1-Datei ohne Konflikt, Bilder vom Ordner holen). Browserchecks lesen den Bestand über
  `tests/helpers/browser-state.mjs` (Bilder wieder eingesetzt). Für Sandbox-Chromium, das beim Zurücklesen eines
  OPFS-Ordners aus IndexedDB abstürzt: `SANDBOX_HANDLE_SHIM=1` (`tests/helpers/folder-harness.mjs`).

## 1.8.7 – 26. Oktober 2026

- **Rückmeldung:** neuer Link „Rückmeldung – Fehler oder Wunsch melden“ in der Seitenleiste unter „Handbuch“. Öffnet das
  Rückmeldeformular der Suite in einem eigenen Fenster; Programm (SpesenKit) und Version sind schon eingetragen. Es
  werden keine Abrechnungsdaten übergeben.
- Tests: `workflow-browser-check.mjs` prüft den Link.

## 1.8.6 – 26. Oktober 2026

Restpunkte aus der Durchsicht vor dem Einsatz:
- **Fremdwährung:** Summen nach Kostenart (Tanken, Übernachtung, Sonstige, Gesamtkosten, vom Unternehmen bezahlt,
  erstattet, privat vorgestreckt) rechnen mit dem gespeicherten Kurs in Euro – auf dem Bildschirm, in Excel, CSV und
  den Auswertungen (auch „Reisekosten nach Projekt“ in der Jahresauswertung), wie schon im PDF und beim
  Erstattungsbetrag. Einzelbeträge in der Monatsübersicht stehen mit ihrer Währung statt immer mit €. Bei EUR (Kurs 1) ändert sich nichts. Hinweis: In der
  App lässt sich derzeit keine Fremdwährung erfassen; betroffen wären nur eingespielte ältere Daten.
- **DATEV-CSV:** keine 0,00-Zeilen mehr; Buchungstext ohne leere Teile („Auslagen Parken“ an Tagen ohne Reise).
- **Excel:** Beträge mit Euro-Format, Kilometer mit einer Nachkommastelle; Summen im Blatt „Übersicht“ (das Blatt
  „Reisekosten“ bleibt reine Datentabelle).
- **Texte:** Einstellungen nennen jetzt beide Speicherorte (Browser und, sobald verbunden, SpesenKit-Ordner) statt
  „bleiben lokal in diesem Browser“. Ordner- und Abschlusstexte durchgehend mit „Sie“.
- Gelöschte Belege im Änderungsprotokoll: seit 1.8.3 erledigt (Protokoll ohne Belegbilder).
- Tests: drei neue Fälle in `exports.test.ts` (Fremdwährungssummen, DATEV, Excel).

## 1.8.5 – 26. Oktober 2026

Rückmeldungen aus dem Einsatz:
- **„Gehört zu keiner Reise und keinem Projekt (z. B. Büromaterial)“** – neuer Haken bei Kosten (Kostenfenster und
  Beleg-Eingang). Angehakt: keine Reiseauswahl, kein Projektfeld, und weder Erfassung noch Abschlussprüfung melden
  eine fehlende Reise oder ein fehlendes Projekt. Ohne Haken bleibt der Hinweis, damit vergessene Zuordnungen
  auffallen. Wird doch eine Reise gesetzt, wird sie wie bisher geprüft. Gespeichert als `noTrip` an der Kostenposition.
- **Tätigkeit: Außendienst / Innendienst** (Einstellungen). Innendienst: nur Kosten und Belege – kein „Dienstreise
  erfassen“, kein Fahrtenbuch-Import, keine Verpflegungsvorschau; Kosten ohne Reise- und Projektzuordnung und ohne
  Hinweise darauf, Projekt freiwillig. Vorhandene Reisen bleiben erhalten und sichtbar. Standard: Außendienst.
- Monatsübersicht: Kosten mit Haken zeigen „ohne Reise“ statt „keiner Reise zugeordnet“.
- Tests: `innendienst.test.ts` (Abschlussprüfung, Übernahme aus dem Eingang, Standard, Speicherprüfung) und
  `tests/innendienst-browser-check.mjs` (beide Abläufe, Desktop und Handy).

## 1.8.4 – 26. Oktober 2026

Rückmeldungen aus dem Einsatz zur Belegerkennung („Beleg fotografieren / OCR“):
- **Quer oder auf dem Kopf liegende Belege werden erkannt.** Liefert der erste Durchgang keinen sicheren Text mit
  Betrag, liest SpesenKit den Beleg um 90°, 270° und 180° gedreht und nimmt das beste Ergebnis. Aufrechte Belege
  kosten keine Zeit extra; quer liegende brauchen ein paar Sekunden länger („Beleg liegt quer … lese gedreht“).
  Das gespeicherte Foto wird dabei aufrecht gedreht.
- **Händler zuverlässiger:** Statt der ersten Zeile mit Buchstaben werden die Kopfzeilen bewertet. Logo-Zeichensalat,
  Adresse, Telefon, Internetadresse, Kasse und Bon-Nummer zählen nicht; Rechtsform (GmbH, KG …) und bekannte Marken
  (Tankstellen, Bahn, Märkte, Hotels, Parkhausbetreiber …) sprechen für den Händler. Einmal bestätigte Händler
  (gelernte Regeln) werden auch dann gefunden, wenn die Kopfzeile unleserlich ist.
- **Speichern wartet auf die Texterkennung** („Nur im Eingang speichern“ ist währenddessen gesperrt), damit erkannte
  Felder und das aufrecht gedrehte Foto nicht verloren gehen. Hängt die Erkennung, lässt sie sich abbrechen.
- **Datum und Uhrzeit sind keine Beträge mehr** („Ausfahrt 26.10.2026“ ergab bisher 26,10 €, wenn die Summenzeile
  schlecht lesbar war).
- Tests: `receipt-ocr.test.ts` (Händler, Datum vs. Betrag, gelernter Händler). Mit echter Texterkennung geprüft
  (tesseract.js 7, deu+eng): drei Testbelege je aufrecht, 90°, 180°, 270° – alle zwölf mit Händler, Datum und Betrag.

## 1.8.3 – 26. Oktober 2026

Weniger Kopien – auf dem Handy füllte SpesenKit den Speicher schnell.
- **Belegfotos werden beim Erfassen verkleinert:** längste Seite höchstens 2000 Pixel, JPEG (Qualität 0,75).
  Ein Handyfoto von 3–5 MB wird meist 0,2–0,6 MB groß und bleibt lesbar; die Originalbelege gehen an die
  Steuerberatung. PDFs bleiben unverändert. Ist ein Bild nicht lesbar oder wäre es nicht kleiner, bleibt das Original.
  Der Fingerabdruck kommt weiter von der Originaldatei, Duplikate werden erkannt. Bereits gespeicherte Belege
  bleiben, wie sie sind (abgeschlossene Abrechnungen dürfen sich nicht ändern).
- **Änderungsprotokoll ohne Belegbilder:** Jede Bearbeitung einer Kostenposition speicherte das Belegbild zweimal
  (vorher/nachher). Jetzt steht der Beleg im Protokoll nur mit Name, Typ, Größe und Fingerabdruck. Vorhandene
  Protokolleinträge werden beim nächsten Öffnen einmalig verschlankt. Format unverändert.
- **SpesenKit-Ordner (PC):** Speicherkandidat und Vorgänger eines Speicherns werden beim nächsten eigenen Speichern
  gelöscht, wenn die Datei noch genau diesen Stand enthält; hat jemand anderes dazwischen gespeichert, bleiben sie.
  Liegengebliebene Kopien entfernt die Tagessicherung nach 7 Tagen. Tages-, Monats-, Abschluss- und manuelle
  Sicherungen unverändert. Die Tagessicherung listet den Ordner nur noch einmal am Tag statt bei jedem Speichern.
- Tests: `storage-copies.test.ts` (Protokoll, Kopien, Aufbewahrung, Bildgrößen) und
  `tests/beleg-verkleinern-browser-check.mjs` (12-MB-Testfoto → 2000 × 1500 JPEG, PDF unverändert).

## 1.8.2 – 26. Oktober 2026

- Über Mitternacht ohne Übernachtung (§ 9 Abs. 4a Satz 3 Nr. 3 EStG): Beginnt eine Dienstreise an einem Tag und endet
  am Folgetag, ohne dass „Auswärtige Übernachtung … tatsächlich erfolgt“ bestätigt ist, zählt die gesamte Abwesenheit
  als ein Tag. Die Teilpauschale (Schwelle wie eingestellt, gesetzlich mehr als 8 Stunden) gibt es einmal, am
  Kalendertag mit dem überwiegenden Teil; bei gleichen Teilen am Abfahrtstag mit Hinweis. Vorher bekam jede
  Fahrt über Mitternacht An- und Abreisetag, auch eine Nachtfahrt 22:00–01:00.
  Mit bestätigter Übernachtung, bei mehr als einem Datumswechsel oder mit manueller Abwesenheitskorrektur wie bisher.
  Auch bei 24 Stunden und mehr bleibt es bei der Teilpauschale. Am nicht angesetzten Tag stehen die echten Zeiten
  (Abfahrt bis Tagesende bzw. Tagesbeginn bis Rückkehr), nicht 00:00–23:59.
  Andere Fahrten am selben Tag zählen dazu. Beträge kommen weiter aus den hinterlegten Tarifen.
- Begründung je Tag nennt die Regel; Hinweis in der Vorschau beim Erfassen. Haken bei genau einer Nacht:
  „Auswärtige Übernachtung zwischen Abfahrt und Rückkehr tatsächlich erfolgt“.
- Bereits abgeschlossene Monatsabrechnungen bleiben eingefroren; bei einer Korrektur zeigt der Vergleich die Änderung.
- Tests: elf Fälle in `calculations.test.ts` (Nachtfahrt unter der Schwelle, überwiegend vor/nach Mitternacht,
  Gleichstand, mit Übernachtung, zwei Datumswechsel, manuelle Korrektur, 24 Stunden und mehr, Zeiten am anderen Tag,
  mit Tagesfahrt am selben Tag, Monatswechsel).

## 1.8.1 – 26. Oktober 2026

- Speichern im selben Tab: „Bisher: …“ im Feld „Verwendetes Fahrzeug“ (Dienstreise → Weitere Angaben) ließ das
  Fahrzeug der Fahrt leer. Danach meldete schon ein einzelner Tab „Die Daten wurden in einem anderen Tab geändert“,
  und nichts wurde mehr gespeichert. Jetzt lässt „Bisher: …“ das Fahrzeug unverändert, und der Vergleich mit dem
  gespeicherten Stand prüft beide Seiten gleich aufbereitet. Echte Änderungen aus einem anderen Tab werden weiterhin
  erkannt. Speicherformat unverändert.
- Link „Handbuch“ (Buch-Symbol) in der Seitenleiste unter „Projektzentrale“: öffnet AidKit „SpesenKit Schritt für Schritt“
  (`../aidkit/#app-spesenkit`) im eigenen Fenster.
- Tests: Regression für den Vergleich (Vitest), Prüfung der festen Handbuch-Adresse im Build und
  `tests/fahrzeug-speichern-browser-check.mjs` (zwei Fahrten nacheinander, einmal mit „Bisher: …“).

## Noch nicht veröffentlicht – Buchhaltungs-PDF

- Corporate Identity der Spektron-Suite: blaue App-Palette, mitgeliefertes Firmenlogo als dezentes
  Wasserzeichen auf allen Seiten und Firmenname „Dr. Schiffers & Partner“ in der Fußzeile.

- A4-Abrechnung mit hervorgehobenen Stammdaten und Erstattungsbetrag, Reisen, Tagespauschalen,
  Zahlungshinweisen und nummerierter Belegzuordnung; wiederholte Tabellenköpfe und durchgehende Seitenzahlen.
- PNG/JPEG, lange Bons mit Überlappung und sämtliche Seiten lesbarer Original-PDFs als Anlagen;
  fehlende oder nicht einbettbare Dateien werden ausdrücklich gekennzeichnet.
- Gleiche Belegreihenfolge und zusätzliche Zuordnungsliste im ZIP. Berechnungsregeln und eingefrorene
  Monatsstände bleiben unverändert. Reproduzierbare Musterabrechnung und gezielte Regressionstests.

## Noch nicht veröffentlicht – konkurrierende Ordnerspeicherung

- Vor jedem Ersetzen von `spesenkit.json`: geprüfte Kopien des Speicherkandidaten und des gelesenen
  Vorgängers mit UUID im Namen. Sie bleiben dauerhaft in `Sicherungen`, auch bei Fehlern oder konkurrierenden
  Terminalservern, und lassen sich unter Datensicherung wiederherstellen.
- Revisions- und Inhaltsvergleich sowie erneute Dateivergleiche vor dem Ersetzen; erkannte fremde Stände
  führen zur Konfliktentscheidung. Abweichender Inhalt mit gleicher/älterer Revision wird nicht automatisch geladen.
- Kopien werden zurückgelesen; Fehler beim Sichern oder Prüfen stoppen das Ersetzen. Vorhandene Abschlüsse,
  Datenformat 1 und ältere Sicherungsnamen bleiben kompatibel.
- Keine globale Dateisperre: zwei getrennte Sitzungen können im letzten Rennfenster weiterhin beide ihren
  eigenen Dateistand bestätigen. Bei aktualisierten Schreibern bleiben beide Stände als Kopien erhalten;
  Erfolg bedeutet Rücklesebestätigung zum Prüfzeitpunkt, keine dauerhafte Exklusivität.

## 1.8.0 – Abschlussdurchlauf

Zusammenfassung der Version: Ordnerablage und Sicherungen, Erfassen und Prüfen in der Monatsübersicht, Monatsleiste,
Stapelerfassung, kompakte Formulare, Beleg-Eingang der Reihe nach, Löschen im Fenster, ohne die Reiter „Reisen“ und
„Kosten & Belege“.

- Reise löschen löst die Reisezuordnung zugeordneter Kosten und Belege (mit Protokolleintrag) statt sie auf eine
  gelöschte Reise zeigen zu lassen; die Rückfrage nennt die Anzahl.
- Monatswechsel während des Fahrtenbuch-Imports behält „Zurück zum Monatsarbeitsbereich“ (führt in den neuen Monat).
- Versionsnummer 1.8.0; Browserchecks simulieren App-Updates unabhängig von der Versionsnummer.

## Reiter „Reisen“ und „Kosten & Belege“ entfernt (Schritt 2 von 2)

- Menü: Monatsübersicht, Auswertungen, Einstellungen, Datensicherung.
- Import kehrt nach Abschluss in die Monatsübersicht zurück („Zur Monatsübersicht“).
- Schnellerfassung „Ausgabe“ und schwebende Beleg-/Ausgabe-Knöpfe entfallen; Kosten über „Sonstige Kosten“ bzw.
  „Beleg fotografieren“ in der Monatsübersicht.
- „Prüfen“ zeigt Belege im Eingang mit „Belege nacheinander zuordnen“.
- Browserchecks auf die Monatsübersicht umgestellt (Zeitleiste statt Listen).
- Daten, Speicherformat, Berechnung und Exporte unverändert.

## Alles aus der Monatsübersicht (Schritt 1 von 2)

- Fahrtenbuch-Import in der Werkzeugleiste; Werkzeugleiste mit kürzeren Beschriftungen.
- Beleg-Eingang der Reihe nach zuordnen („Nacheinander zuordnen“, „Beleg 2 von 5“).
- Reise und Kostenposition im Bearbeitungsfenster löschen (mit Rückfrage, Änderungsprotokoll; Beleg geht zurück in
  den Eingang).
- Rechenweg je Tag in der Zeitleiste; Prüfzeilen filtern die Zeitleiste.
- Die Reiter „Reisen“ und „Kosten & Belege“ bleiben in diesem Schritt noch erhalten.

## Kostenformular ohne Scrollen

- „Kosten & Beleg“ zweispaltig im breiten Fenster: Betrag und Beleg links, Projekt und Reisezuordnung rechts.
- Belegauswahl als eine kompakte Zeile; Hotelzeitraum und Frühstück nebeneinander.
- Feste Erläuterungen aufklappbar, Warnungen weiterhin sichtbar. Prüfungen und Speicherlogik unverändert.

## Reiseformular ohne Scrollen

- „Neue Dienstreise“ zweispaltig im breiteren Fenster: Eingaben links, Abwesenheit, Bestätigung und
  Verpflegungsvorschau rechts. Abfahrt/Rückkehr in einer Zeile, Erklärtexte gekürzt bzw. aufklappbar.
- Speichern-Knöpfe bleiben in allen Fenstern unten sichtbar, auch wenn gescrollt werden muss.
- Prüfungen, Pflichtfelder und Berechnung unverändert.

## Veraltete Browserchecks repariert (nur Tests)

- `browser-check`, `feature-browser-check`, `receipt-linking-browser-check`: Freigabe über den bestätigten Abschluss
  statt über das Statusfeld; synthetische Fahrten mit bestätigter Abwesenheit; Beleg-Knopf im Monatsarbeitsbereich;
  Rückfrage vor dem Wiederherstellen einer Sicherung bestätigen; gespeicherte Entwürfe bleiben eingefroren – neue
  Einstellungen werden mit „Neue Version erstellen“ geprüft.
- `branding-browser-check`: Wiederherstellungsrückfrage bestätigen. Läuft mit einem Build von `be44696` als
  `LEGACY_DIST`.
- Damit laufen alle Browserchecks wieder vollständig. Keine Änderung an der App.

## Neues Layout der Monatsübersicht

- Monatsleiste oben (alle zwölf Monate in einer Zeile) statt einer langen Liste links; die Seite gewinnt die volle Breite.
- Kopfzeile mit Monat, Status und schlanker Werkzeugleiste statt des großen blauen Balkens und sechs gleichrangiger Knöpfe.
- Rechts eine mitlaufende Spalte mit Erstattung, Beträgen und „Erfassen · Prüfen · Abschließen“; links die Zeitleiste.
- Doppelte Monatsplakette oben in der Monatsübersicht entfernt; Erläuterungen zu kleinen Hinweisen bzw. aufklappbar.
- Browserchecks an die neue Anordnung angepasst.

## Stapelerfassung am Monatsende

- Reise- und Kostenformular: „Speichern & nächste“ (Strg+Enter) und „Speichern & fertig“. Das Fenster bleibt offen,
  der nächste Entwurf ist vorbelegt (Reise: Folgetag, Fahrzeug, Startort, Uhrzeiten; Kosten: Datum, Zahlungsart,
  Reise-/Projektzuordnung), Inhaltliches bleibt leer. Fokus springt ins erste Feld.
- Zähler „N … in dieser Runde erfasst“; Prüfungen und Doppelerfassungs-Hinweise unverändert, die Zeitleiste
  aktualisiert sich im Hintergrund.
- Browserchecks auf „Speichern & fertig“ umgestellt, neuer `batch-entry-browser-check`.

## Prüfen und Abschließen (Fluss, Schritt 3)

- Abschlussprüfung gruppiert gleichartige Hinweise (z. B. „Projektzuordnung ist unklar · 11 Einträge“); große Gruppen
  eingeklappt, blockierende Fehler immer offen; Bearbeiten-Knopf je Eintrag in einer Zeile.
- Monatsabrechnung zeigt den Weg „1 Erfassen · 2 Prüfen · 3 Abschließen“ mit Stand; die Zahlen stammen aus derselben
  Prüfung wie der Abschluss (Vorschau ohne Entwurf, nichts wird angelegt).
- Oben steht jetzt der Status des gewählten Monats (wie in der Jahresleiste) statt einer monatsübergreifenden Zahl.
- Abschlussdialog fasst verbleibende Hinweise als Gruppen zusammen.

## Monats-Zeitleiste (Fluss, Schritt 2)

- Neuer Abschnitt „Monat im Überblick“ in der Monatsübersicht: je Tag Datum und Verpflegungspauschale (aus der
  Monatsberechnung), darunter je Reise und Kostenposition eine Zeile mit Hinweis- und Belegmarkierung.
- Mehrtägige Reisen erscheinen an Folgetagen als Fortsetzung, Kosten nach Rechnungsdatum.
- Klick auf eine Zeile öffnet sie direkt dort zum Bearbeiten.

## Erfassen direkt in der Monatsübersicht (Fluss, Schritt 1)

- Dienstreise, Hotelrechnung und sonstige Kosten öffnen sich als Formular über dem Monat – kein Wechsel in „Reisen“
  bzw. „Kosten & Belege“; nach Speichern oder Abbrechen geht es im Monat weiter.
- Hinweise aus der Abschlussprüfung werden ebenfalls dort bearbeitet; die Prüfung bleibt sichtbar.
- Keine doppelten „Beleg“/„Ausgabe“-Knöpfe mehr oben in der Monatsübersicht.
- Reiseformular: vor der ersten Eingabe ein ruhiger Hinweis statt roter Fehler.
- Kostenformular: Händler, Rechnungsnummer, Steuer, Erstattungsstatus und Anteil unter „Weitere Angaben“
  (automatisch geöffnet, wenn dort Werte stehen).
- Browserchecks an den neuen Ablauf angepasst; `workflow-browser-check` läuft wieder vollständig,
  `review-browser-check` bestätigt die Wiederherstellungsrückfrage aus 3.3c.

## Sicherungsstände im SpesenKit-Ordner (Schritt 3.3c)

- Tägliche Sicherung des Stands vor der ersten Änderung des Tages; Aufbewahrung 14 Tage + 12 Monatsstände.
- Sicherung nach jedem Monatsabschluss, manuelle Sicherung, Sicherung vor jeder Wiederherstellung.
- Liste unter Datensicherung mit Wiederherstellen (Bestätigung, Warnung bei wegfallenden Abschlüssen).
- „JSON auswählen“ fragt vor dem Ersetzen nach und sichert den aktuellen Stand.

## Ablage abgeschlossener Abrechnungen (Schritt 3.3b)

- Nach dem Abschluss: PDF und ZIP (optional Excel) automatisch in `SpesenKit/Spesen/Jahr/Monat`, gleiche Inhalte und
  Namen wie die Export-Knöpfe; nie überschreiben, Korrekturen als V02 daneben.
- Abrechnungsansicht: Ablagestand, „Im SpesenKit-Ordner ablegen“, „Abrechnung drucken“.
- Ablagefehler ändern den Abschluss nicht; Hinweis mit „Erneut ablegen“.

## Persönlicher SpesenKit-Ordner (Schritt 3.3a)

- Einmal den persönlichen Mitarbeiterordner wählen; jede Änderung wird zusätzlich in
  `SpesenKit/Daten/spesenkit.json` gespeichert (Revision, Rücklesekontrolle, Vorgängerstand).
- Beim Start Abgleich Browser ↔ Datei: eindeutige Fälle automatisch, sonst Entscheidungsdialog mit Sicherungskopie.
- Monatsabschluss/Korrektur melden Erfolg erst nach dem Schreiben in den Ordner.
- Speicherstatus in der Seitenleiste, Hinweise bei fehlendem Ordner, Zugriff, Schreibfehler, fehlender/unlesbarer Datei.
- Unverändert: Datenbankidentität, Datenformat, Berechnung, Abschlusslogik, Exporte, Service Worker.

## Suite-Einbindung und neues Icon

- Neues App-Icon (Koffer mit Euro-Zeichen, Amber) für Startbildschirm, Browser-Tab und Seitenleiste; im Stil der übrigen Apps.
- Seitenleiste: Rückweg „Projektzentrale · Spektron · alle Apps“ (`../Projektzentrale/`).
- Unverändert: Datenbank, Berechnung, Abschluss, Service Worker, Manifest-Identität (Name, id, scope), Exporte.


## Fehlerbehebung: App startete nach einem Update nicht mehr

- Ursache: Bei der Installation einer neuen Version holte der Service Worker die
  `index.html` aus dem HTTP-Cache des Browsers (GitHub Pages erlaubt 10 Minuten).
  Wer die App kurz vor einem Deploy geöffnet hatte, bekam die alte `index.html`
  neben den neuen Programmdateien gespeichert. Die alten Dateien gibt es nach dem
  Deploy nicht mehr (404) – Anzeige „Die Anwendung konnte nicht geladen werden“,
  dauerhaft, auch nach „Erneut laden“ (gesehen in Safari nach PR #9).
- Die Installation lädt die App-Shell jetzt immer frisch vom Server (`cache: "reload"`)
  und prüft, dass jede in der `index.html` genannte Programmdatei mitgespeichert ist;
  sonst wird die Installation verworfen und beim nächsten Start wiederholt.
- Selbstreparatur: Findet die neue Version eine laufende kaputte Version (Shell ohne
  ihre Dateien), ersetzt sie diese sofort und lädt die betroffenen Tabs neu. Ein
  „Erneut laden“ genügt. Intakte Versionen werden wie bisher erst nach Zustimmung
  aller Tabs („Jetzt aktualisieren“) ersetzt. Gespeicherte Daten bleiben unberührt.

## SpesenKit – sichtbare Umbenennung

- Produktname und Untertitel: SpesenKit · Dienstreisen · Spesen · Abrechnungen.
- Branding, Start-/Fehleranzeigen, PWA-Name, SK-Icons und Excel-Ersteller aktualisiert.
- Repository `reisekosten-pro`, Pages-URL, Installationsidentität, Datenbank,
  Backups, Abrechnungen und Berechnungen unverändert; keine Migration oder Rücksetzung.
- Der dienstreiseorientierte Workflow aus PR #3 bleibt erhalten.

## 1.7.0 – zur Prüfung, noch nicht veröffentlicht

- Importprüfung zeigt alle CSV/XLSX-Fahrten mit echten Quellzeilen, Status,
  Ausschlussgründen und Warnungen. Filter und Auswahl bestimmen die Übernahme.
  Ungültige Daten sind gesperrt; Cancel verändert keine gespeicherten Daten.
- Bestätigung prüft Dateiduplikate und aktuellen IndexedDB-Stand erneut und
  speichert Fahrten/Profil atomar; Doppelklicks sind abgefangen. Privat- und
  Arbeitsweg-Fahrten bleiben ohne Erstattung und werden vor Import ausgeschlossen.
- Tages-/Fahrt-/Monatsdetails erklären dieselben Berechnungsergebnisse inklusive
  Mahlzeiten (auch null Prozent), Kilometer, Ausgaben und Cent-Rundungen.
  Neue eingefrorene Abrechnungen behalten den Erklärungsstand; historische
  Lücken alter Snapshots werden ausdrücklich angezeigt.
- Laufende App-Version aus package.json plus Build-Commit unter Einstellungen.
  Wartende Updates lassen sich verschieben oder ausdrücklich aktivieren;
  offene Eingaben/Importe und andere App-Tabs schützen vor unbeabsichtigtem Reload.
  Aktive HTML-Shell und Assets bleiben konsistent, einschließlich Offline-Start.
- Header bei Tabletbreite und Fahrzeugfelder auf schmaleren Desktopfenstern
  umbrechen, ohne die Seite horizontal zu verbreitern.
- PR-CI prüft Tests/TypeScript/Build ohne Veröffentlichung. Erst eine spätere
  freigegebene Übernahme nach main löst das Pages-Deployment aus.

Korrekturen aus dem PR-Review:
- Veraltete Tabs überschreiben neuere Fahrten, Belege oder Abschlüsse nicht mehr:
  Vergleich mit dem zuletzt gespeicherten Stand innerhalb der Schreibtransaktion,
  mit sichtbarer Konfliktmeldung und Sicherungsmöglichkeit.
- Suchfilter ändern nur die sichtbaren Tage, nicht die Berechnungsgrundlage.
  Fahrten, die im Vormonat beginnen, erscheinen auch an ihren Folgetagen.
- Zustimmende Tabs bleiben bis Update-Aktivierung/Abbruch gesperrt; die Reload-
  Bereitschaft besteht vor der Antwort. Ein währenddessen neu geöffneter Tab
  verhindert die Aktivierung. Datei-/Sicherungslesen blockiert Updates; ältere
  Dateilese-Ergebnisse können eine neuere Auswahl nicht ersetzen.
- CSV-Quellzeilen folgen den tatsächlichen Parser-Datensätzen; Quote-Fehler
  sperren den betroffenen Datensatz. Uhrzeiten müssen vollständig gültig sein,
  numerische Excel-Bruchteile werden vor formatierten Zeitstrings erkannt.
- Kilometerdetails zeigen den verwendeten Satz mit seiner tatsächlichen
  Genauigkeit statt einer irreführenden Rundung auf zwei Dezimalstellen.
- Der explizite Daten-Reset verwendet ebenfalls die geschützte Schreibtransaktion.

Keine neuen Abhängigkeiten, Speicherkeys oder Schema-Migrationen. Bestehende
Daten und Belege bleiben erhalten. Erklärungsfelder sind optionale Ergänzungen
in Abrechnungssnapshots. Keine Änderung von Tarifen oder Erstattungsformeln.

Verifikation: npm test (87 Unit-/Regressionstests, TypeScript, Produktionsbuild,
1 statischer Buildtest); vorhandene Chromium-Workflows (14 Checks); neue
Chromium-Features (8 Checks) und PR-Review-Regressionen (6 Checks) unter /reisekosten-pro/, 390px und 820px.
Mit synthetischen Daten und isolierten Browserprofilen geprüft: keine Writes
vor Bestätigung, Cancel/Selektion/Duplikate/Doppelklick/Transaktionsfehler,
aktueller Speicher bei Bestätigung, eingefrorene Erklärung, verzögertes und
angenommenes Update, mehrere Tabs, laufende vs. simulierte neue Version,
IndexedDB/localStorage-Erhalt und Offline-Start. Reale iPhone-/iPad-Geräte,
Safari/WebKit und eine Veröffentlichung dieses Releases sind nicht geprüft.

Kein CSV/XLSX-Ausgabenimport vorhanden: vorhandene Belegprüfung/OCR und
JSON-Sicherung/Wiederherstellung bleiben die unterstützten Wege für Ausgaben.
Der bestehende Vite-Hinweis auf große Export-/OCR-Bundles bleibt bestehen.
