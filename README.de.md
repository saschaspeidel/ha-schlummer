# Schlummer

[English](README.md)

Schlummer erfasst den Schlaf deiner Kinder in Home Assistant, empfiehlt den nächsten
Schlafzeitpunkt und zeigt alles in einer Karte. Alle Daten bleiben bei dir zu Hause.

- Ein Tippen für Einschlafen, Unterbrechung und Aufstehen, nachts mit einer Hand bedienbar
- Mehrere Kinder und mehrere Bezugspersonen, live auf allen Geräten
- Voraussichtliche Aufwachzeit, für Nickerchen und für die Nacht
- Empfehlung für den nächsten Schlaf und die Bettzeit, gelernt aus den letzten 14 Tagen,
  anfangs abhängig vom Alter
- Nachricht, bevor ein Kind müde wird, und Einschlafgeräusch mit Timer
- Gewicht und Größe mit den Perzentilen der WHO, Export als CSV
- Ein Binärsensor **Schläft** für eigene Automationen

Die empfohlenen Schlafzeiten sind grobe Orientierungswerte und kein medizinischer Rat.

<img src="docs/card-de.png" alt="Die Karte mit Zustand, großen Schaltflächen und den letzten 7 Tagen" width="390">

## Installation

Schlummer braucht Home Assistant 2026.12.2 oder neuer.

[![Repository im Marketplace öffnen.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=saschaspeidel&repository=ha-schlummer&category=integration)

1. Wähle die Schaltfläche oben. Oder öffne **Einstellungen > Marketplace**, wähle **Über
   Link hinzufügen** und gib `https://github.com/saschaspeidel/ha-schlummer` ein.
2. Installiere Schlummer und starte Home Assistant neu.

Ohne Marketplace kopierst du den Ordner `custom_components/schlummer` aus dem
[neuesten Release](https://github.com/saschaspeidel/ha-schlummer/releases/latest) in den
Ordner `custom_components` deiner Konfiguration und startest Home Assistant neu.

## Einrichtung

[![Schlummer einrichten.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=schlummer)

1. Öffne **Einstellungen > Geräte & Dienste**, wähle **Integration hinzufügen** und suche
   nach Schlummer.
2. Gib Name und Geburtsdatum deines ersten Kindes ein. Alles andere ist optional oder hat
   einen Standardwert, den du jederzeit ändern kannst.
3. Füge die [Karte](#karte) zu einem Dashboard hinzu.

Auf der Seite der Integration kannst du Kinder hinzufügen, bearbeiten und entfernen. Pro
Kind gibt es diese Einstellungen:

| Schritt | Einstellungen |
| --- | --- |
| Kind | Name, Geburtsdatum, errechneter Termin für Frühgeborene, Geschlecht für die Perzentilen |
| Schlaf | Beginn und Ende der Nacht (19:00 bis 07:00), eigenes Wachfenster, kein Mittagsschlaf mehr, Dauer einer Unterbrechung (5 Minuten) |
| Bezugspersonen | Personen aus Home Assistant mit eigener Bezeichnung oder nur Namen |
| Benachrichtigungen | Empfänger, Vorlauf (15 Minuten), Erinnerung an Gewicht und Größe (30 Tage), Ruhezeit |
| Einschlafgeräusch | Player, Geräusch, automatischer Start, Timer, Ausblenden, Lautstärken, Lampe dimmen |

## Karte

Die Karte kommt mit der Integration, bei den Dashboard-Ressourcen ist nichts einzutragen.
Füge einem Dashboard die Karte **Schlummer** hinzu und wähle ein Kind aus. Pro Kind
brauchst du eine Karte.

- Große Schaltflächen für das, was gerade passiert. Die Dauer einer Unterbrechung lässt
  sich mit einem Tippen ändern oder die Unterbrechung rückgängig machen, sofort oder später.
- Die Bezugsperson, die mit dem angemeldeten Benutzer verknüpft ist, ist vorausgewählt.
  Ein weiteres Tippen ändert sie.
- Wachzeit, Nickerchen, Nachtschlaf und Unterbrechungen von heute.
- Die letzten 7 Tage als Zeitleiste. Wähle einen Tag, um seine Einträge zu sehen, zu
  bearbeiten oder zu löschen.
- Gewicht und Größe als Graph mit den Perzentilen der WHO.
- Export eines Zeitraums als CSV, zum Beispiel für die Kinderarztpraxis.

Alle Zeiten gelten in der Zeitzone von Home Assistant. Jeder Bereich lässt sich im
grafischen Editor oder in YAML ausblenden:

```yaml
type: custom:schlummer-card
device_id: 0123456789abcdef0123456789abcdef # Trägt der grafische Editor ein
name: Kind A # Optional, statt des Gerätenamens
show_age: true
show_actions: true
show_caregiver: true
show_sound: true
show_suggestion: true
show_today: true
show_history: true
show_growth: true
show_export: true
```

## Entitäten

Jedes Kind ist ein Gerät mit diesen Entitäten:

- **Schläft**, ein Binärsensor für eigene Automationen. Er bleibt bei einer Unterbrechung
  an und geht aus, wenn das Kind aufsteht.
- Schaltflächen für **Eingeschlafen**, **Unterbrechung** und **Aufgestanden**.
- Sensoren für den Zustand, wach oder schläft seit, den nächsten empfohlenen Schlaf, den
  voraussichtlichen Nachtschlaf, das voraussichtliche Aufwachen, solange das Kind schläft,
  Wachzeit und Nickerchen von heute, die letzte Nacht und
  wer das Kind zuletzt ins Bett gebracht hat.
- Sensoren für das letzte **Gewicht** und die letzte **Größe**, mit dem Tag der Messung als
  Attribut. Ist das Geschlecht angegeben, gibt es auch Sensoren für beide Perzentilen.

## Aktionen

| Aktion | Zweck |
| --- | --- |
| `schlummer.start_sleep`, `add_interruption`, `undo_interruption`, `end_sleep` | Erfassen, was gerade passiert |
| `create_sleep`, `update_sleep`, `delete_sleep` | Schlafphasen nachtragen, ändern und löschen |
| `create_measurement`, `update_measurement`, `delete_measurement` | Gewicht und Größe verwalten |
| `start_sound`, `stop_sound` | Einschlafgeräusch steuern |
| `export_csv` | Gibt den CSV-Text eines Zeitraums als Antwort zurück |

Die Aktionen für Schlaf und Messwerte geben auf Wunsch den Eintrag als Antwort zurück.

## Beispiele

Die Entitäts-IDs hängen vom Namen des Kindes und von der Sprache von Home Assistant ab.
Hier heißen die Kinder „Kind A“ und „Kind B“, die Sprache ist Deutsch.

### Türklingel stumm, solange ein Kind schläft

```yaml
alias: Türklingel stumm, solange ein Kind schläft
mode: queued
triggers:
  - trigger: state
    entity_id:
      - binary_sensor.kind_a_schlaft
      - binary_sensor.kind_b_schlaft
    to: ["on", "off"]
actions:
  - if:
      - condition: state
        entity_id:
          - binary_sensor.kind_a_schlaft
          - binary_sensor.kind_b_schlaft
        match: any
        state: "on"
    then:
      - action: switch.turn_off
        target:
          entity_id: switch.turklingel
    else:
      - action: switch.turn_on
        target:
          entity_id: switch.turklingel
```

### Flurlicht gedimmt, solange ein Kind schläft

```yaml
alias: Flurlicht bei Bewegung
triggers:
  - trigger: state
    entity_id: binary_sensor.flur_bewegung
    to: "on"
actions:
  - action: light.turn_on
    target:
      entity_id: light.flur
    data:
      brightness_pct: "{{ 10 if is_state('binary_sensor.kind_a_schlaft', 'on') else 100 }}"
```

### Saugroboter startet nur, wenn niemand schläft

Er wartet bis zu vier Stunden, danach fällt der Tag aus.

```yaml
alias: Saugroboter, wenn niemand schläft
triggers:
  - trigger: time
    at: "10:00:00"
actions:
  - wait_template: >
      {{ is_state('binary_sensor.kind_a_schlaft', 'off')
         and is_state('binary_sensor.kind_b_schlaft', 'off') }}
    timeout: "04:00:00"
    continue_on_timeout: false
  - action: vacuum.start
    target:
      entity_id: vacuum.saugroboter
```

### Dashboard

[examples/dashboard.yaml](examples/dashboard.yaml) ist ein vollständiges Dashboard für zwei
Kinder. Lege ein neues Dashboard an, öffne den Raw-Konfigurationseditor und füge die Datei
ein. Passe die IDs an, die Datei verwendet die englischen.

## Benachrichtigungen

Schlummer kann mehreren Empfängern vor dem empfohlenen Schlaf Bescheid geben. Pro
Empfehlung kommt höchstens eine Nachricht. In der Companion App hat sie eine Schaltfläche
**Eingeschlafen** und verschwindet, sobald das Kind schläft. In der Ruhezeit kommt nichts.
Gilt die Empfehlung danach noch, folgt die Nachricht.

Gleichzeitig wird das Ereignis `schlummer_tired` ausgelöst, auch ohne Empfänger und in der
Ruhezeit. Es enthält `device_id`, `name`, `type` (`nap` oder `night`), `earliest`,
`suggested` und `latest`.

### Erinnerung an Gewicht und Größe

Dieselben Empfänger können eine Erinnerung bekommen, wenn die letzte Messung zu lange her
ist, voreingestellt nach 30 Tagen. Die Zahl der Tage stellst du beim Kind ein, 0 schaltet
die Erinnerung aus. Sie kommt zwischen 9:00 und 19:00 Uhr und außerhalb der Ruhezeit. In der
Companion App verschwindet sie nach dem nächsten Eintrag. Bleibt sie unbeachtet, kommt sie
nach derselben Zeit wieder. Ohne eine erste Messung gibt es keine Erinnerung.

## Einschlafgeräusch

Wähle in den Einstellungen des Kindes einen Media Player und eine Audiodatei aus den
Medien von Home Assistant. Geräusche werden nicht mitgeliefert.

- Das Geräusch startet aus der Karte, mit der Aktion `start_sound` oder automatisch, wenn
  das Kind einschläft. Der Timer stoppt es, auch nach einem Neustart von Home Assistant.
- Schlummer stellt die Lautstärke ein, bevor etwas abgespielt wird, und nie über das
  Maximum. Dreht jemand den Player während des Geräuschs lauter, wird er zurückgestellt.
  Ein Player, dessen Lautstärke sich nicht einstellen lässt, wird nicht verwendet.
- Danach kehrt die vorherige Lautstärke zurück, aber erst, wenn der Player wirklich steht.
- Kann der Player wiederholen, wird die Datei wiederholt. Sonst nimm eine Datei, die so
  lang ist wie der Timer.
- Nachts gilt eine geringere Lautstärke, und eine eingeschaltete Lampe lässt sich dimmen.
  Eine ausgeschaltete Lampe bleibt aus.
- Probleme mit dem Player verhindern nie, dass der Schlaf erfasst wird. Die Karte zeigt
  den Grund.

## Gewicht und Größe

Erfasse Gewicht in Kilogramm, Größe in Zentimetern oder beides, einmal pro Tag. Der Graph
zeigt die Perzentilen P3, P15, P50, P85 und P97 der
[WHO-Wachstumsstandards](https://www.who.int/tools/child-growth-standards/standards) von
der Geburt bis zum Alter von fünf Jahren. Das Perzentil eines Werts sagt, wie viel Prozent
aller Kinder gleichen Alters und Geschlechts bei oder unter diesem Wert liegen. Ohne
Angabe des Geschlechts gibt es keine Perzentilen.

- Für Kinder, die mindestens drei Wochen zu früh geboren wurden, gilt bis 24 Monate das
  korrigierte Alter, wie bei den Wachfenstern.
- Die WHO-Standards gelten für Kinder, die vor dem zweiten Geburtstag im Liegen und danach
  im Stehen gemessen werden. Deshalb sinken die Linien für die Größe dort leicht.
- Ein einzelnes Perzentil sagt wenig aus. Wende dich bei Sorgen an die Kinderarztpraxis.

Die Werte stammen aus dem Paket
[anthro](https://github.com/WorldHealthOrganization/anthro) der Weltgesundheitsorganisation,
Commit `b776d8a`, © World Health Organization, unter der GPL-3.0. Sie liegen unverändert in
`custom_components/schlummer/data/who_growth.json`. Die Tests vergleichen die Ergebnisse
mit den Perzentiltabellen, die die WHO veröffentlicht. Die WHO unterstützt Schlummer nicht.

## CSV-Format

Der Export enthält eine Zeile pro Schlafphase und danach eine Zeile pro Messwert des
Zeitraums. Eine Nacht gehört zu dem Tag, an dem das Kind aufsteht. Die Datei ist in UTF-8
kodiert und mit Kommas getrennt. Landet in der Tabellenkalkulation alles in einer Spalte,
nutze deren Importfunktion und wähle das Komma aus.

| Spalte | Inhalt |
| --- | --- |
| `record` | `sleep` oder `measurement` |
| `type` | `nap` oder `night`, nur bei Schlaf |
| `start` | Beginn des Schlafs wie `2026-12-01 19:30:00+01:00` oder Tag der Messung wie `2026-12-01` |
| `end` | Ende des Schlafs, leer, solange er läuft |
| `net_minutes`, `awake_minutes` | Berechnet, leer, solange der Schlaf läuft |
| `interruption_count` | Anzahl der Unterbrechungen |
| `interruptions` | Beginn und Minuten jeder Unterbrechung wie `2026-12-01 23:15:00+01:00/5`, getrennt mit `; ` |
| `location` | `bed`, `stroller`, `car`, `carrier` oder `other` |
| `caregiver`, `note` | Freier Text. Ein Apostroph vor `=`, `+`, `-` oder `@` verhindert, dass eine Tabellenkalkulation ihn als Formel ausführt |
| `weight_kg`, `height_cm` | Messwerte mit Dezimalpunkt |
| `weight_percentile`, `height_percentile` | Berechnet, leer ohne Geschlecht oder nach fünf Jahren |

Die Karte bietet die Datei als Download an. Der Link gilt nur für den angemeldeten Benutzer
und läuft nach 30 Sekunden ab. Schlummer speichert nie einen Export auf dem Server.

### Import

Die Karte liest dasselbe Format. Wähle **CSV importieren**, such eine Datei aus und prüfe
die Vorschau. Sie zeigt, was ergänzt wird und welche Zeilen Probleme haben. Gespeichert
wird erst, wenn du bestätigst.

- Lege vorher ein Backup von Home Assistant an. Ein Import lässt sich nicht in einem Schritt
  rückgängig machen.
- Ein Import ergänzt nur. Vorhandene Einträge werden nie geändert, schon erfasste werden
  übersprungen. Du kannst dieselbe Datei also noch einmal importieren.
- Pflicht sind nur die Spalten `record` und `start` und bei jedem Schlaf `end`. Berechnete
  Spalten werden ignoriert. Fehlt `type`, ergibt er sich aus dem Beginn und der Nacht des
  Kindes.
- Zeiten ohne Zeitverschiebung gelten in der Zeitzone von Home Assistant.
- Getrennt wird mit Komma oder Semikolon, kodiert in UTF-8.

Für den Umzug aus einer anderen App wandelst du deren Export in dieses Format um. Eine
minimale Datei:

```csv
record,start,end,type,interruptions,weight_kg
sleep,2026-12-01 19:30,2026-12-02 06:45,night,2026-12-01 23:15/5; 2026-12-02 03:00/10,
sleep,2026-12-02 12:15,2026-12-02 13:40,nap,,
measurement,2026-12-02,,,,11.4
```

## So rechnet Schlummer

- Nettoschlaf ist die Zeit zwischen Einschlafen und Aufstehen, abzüglich aller
  Unterbrechungen.
- Schlaf, der in der Nacht des Kindes oder bis zu 30 Minuten davor beginnt, ist
  Nachtschlaf. Er zählt zu dem Tag, an dem das Kind aufsteht. Ein Nickerchen zählt zu dem
  Tag, an dem es beginnt.
- Steht ein Kind nachts auf und schläft wieder ein, zählt die Zeit dazwischen als
  nächtliche Wachzeit.
- Den nächsten Schlaf lernt Schlummer aus den letzten 14 Tagen. Es betrachtet, wie lange
  das Kind nach genauso vielen Nickerchen wie heute wach war und ob danach ein Nickerchen
  oder die Nacht folgte. Empfohlen wird die Mitte dieser Zeiten. Für die Nacht zählt die
  übliche Uhrzeit genauso viel wie die Wachzeit, ein spätes Nickerchen verschiebt die
  Bettzeit also nur um die Hälfte. Der Zeitraum lässt das früheste und das späteste
  Fünftel der Tage weg.
- Bei weniger als fünf vergleichbaren Tagen gilt das Wachfenster für das Alter aus der
  Tabelle. Für Kinder, die mindestens drei Wochen zu früh geboren wurden, gilt bis 24
  Monate das korrigierte Alter.
- Stellst du ein eigenes Wachfenster ein, gilt es immer, vor Nickerchen und vor der Nacht,
  und es wird nichts gelernt. Die Karte zeigt, worauf die Empfehlung beruht.
- Auch das voraussichtliche Aufwachen lernt Schlummer aus den letzten 14 Tagen. Ein
  Nickerchen vergleicht es mit dem gleichen Nickerchen der anderen Tage, bei weniger als
  fünf mit allen. Für die Nacht zählt die übliche Uhrzeit am Morgen genauso viel wie die
  Dauer. Schläft das Kind länger als sonst, zählen nur Tage mit noch längerem Schlaf,
  sofern es mindestens drei gibt. Bei weniger als fünf Nickerchen oder Nächten gibt es keine
  Prognose.
- Der voraussichtliche Nachtschlaf rechnet mit Nickerchen, die so lang sind wie die der
  letzten sieben Tage, oder mit einer Stunde, wenn weniger als drei erfasst sind. Steht noch
  ein Nickerchen an und ist noch nichts gelernt, liegt er höchstens eine Stunde nach Beginn
  der Nacht.

| Alter | Wachfenster |
| --- | --- |
| Unter 2 Monate | 45 bis 90 min |
| 2 bis unter 4 Monate | 75 bis 120 min |
| 4 bis unter 6 Monate | 105 bis 150 min |
| 6 bis unter 9 Monate | 135 bis 195 min |
| 9 bis unter 12 Monate | 180 bis 240 min |
| 12 bis unter 18 Monate | 210 bis 300 min |
| Ab 18 Monate | 300 bis 360 min |

Für diese Werte gibt es keinen einheitlichen medizinischen Standard und wenig Belege. Sie
wurden mit den Angaben der
[Cleveland Clinic](https://health.clevelandclinic.org/wake-windows-by-age), von
[Craig Canapari, MD](https://drcraigcanapari.com/wake-windows) und von
[Care.com](https://www.care.com/c/wake-windows-by-age/) verglichen.

## Fehlersuche

| Problem | Lösung |
| --- | --- |
| Die Karte zeigt „Konfigurationsfehler“ | Lade die Seite neu. Das passiert, wenn die Seite geöffnet wurde, während Home Assistant noch startete. Schließe die Companion App ganz, oder leere in ihren Einstellungen zur Fehlerbehebung den Frontend-Cache. |
| Die Karte meldet, dass sie veraltet ist | Wähle **Neu laden**. Der Browser hat noch die Karte der vorherigen Version. |
| Die Karte meldet, dass Schlummer nicht läuft | Sieh unter **Einstellungen > Geräte & Dienste > Schlummer** nach. Ein Fehler dort nennt den Grund. Wurde das Kind entfernt, wähle in den Einstellungen der Karte ein anderes. |
| Keine Bezugsperson ist vorausgewählt | Verknüpfe unter **Einstellungen > Personen** die Person mit dem Benutzer, und wähle diese Person bei einer Bezugsperson des Kindes aus. |
| Kein nächster Schlaf wird gezeigt | Es gibt keinen, solange das Kind schläft und bevor der erste Schlaf erfasst ist. |
| Keine Perzentilen werden gezeigt | Gib in den Einstellungen des Kindes das Geschlecht an. Die WHO-Tabellen enden bei fünf Jahren. |
| Es kommt keine Nachricht | Prüfe Empfänger und Ruhezeit. Es gibt keine Nachricht, wenn das Kind schläft oder die Empfehlung schon vorbei ist. |
| Das Geräusch startet nicht | Die Karte zeigt den Grund. Der Player muss erreichbar sein und seine Lautstärke von Home Assistant einstellen lassen. |
| „Die Aufzeichnungen stammen von einer neueren Version“ | Danach wurde eine ältere Version von Schlummer installiert. Installiere wieder die neuere, es ist nichts verloren. |

Melde Probleme als [Issue](https://github.com/saschaspeidel/ha-schlummer/issues) und hänge
die Diagnosedaten aus dem Menü der Integration an. Sie enthalten die Zeiten der letzten 20
Schlafphasen, aber keine Namen, Geburtsdaten, Notizen oder Messwerte.

## Daten

- Alle Daten bleiben in Home Assistant. Es gibt keine Cloud und keine Telemetrie.
- Die Aufzeichnungen liegen im Ordner `.storage` und sind Teil jedes Backups von Home
  Assistant.
- Entfernst du ein Kind, bleiben seine Aufzeichnungen erhalten. Unter „Reparaturen“ kannst
  du das Kind wiederherstellen oder die Aufzeichnungen endgültig löschen.
- Auch wenn du die Integration entfernst, bleiben die Aufzeichnungen erhalten. Richte sie
  wieder ein, um sie wiederherzustellen oder zu löschen.

## Entwicklung

Die Anleitung steht in der [englischen README](README.md#development).

## Lizenz

[GPL-3.0](LICENSE), von Sascha Speidel
