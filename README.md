# Multisplit Explorer

Animierte Home-Assistant-Karte für ein Außengerät und ein oder mehrere Innengeräte. Sie zeigt Betriebszustände, Ist- und Solltemperaturen, elektrische Leistung, Wärmeleistung und COP. Die Karte liest vorhandene Entitäten und öffnet beim Antippen den zugehörigen Home-Assistant-Dialog. Sie sendet keine Gerätebefehle.

![Raumansicht mit vier Innengeräten im Kühlbetrieb](docs/raeume.png)

**[Kartenmodul herunterladen](https://github.com/thezepter/ms-explorer-card/releases/download/v1.0.0/ms-explorer-card.js)** · **[Offline-Demo herunterladen](https://github.com/thezepter/ms-explorer-card/releases/download/v1.0.0/Designvorschlaege.html)** · [Beispiel mit zwei Räumen](examples/raeume.yaml)

Die Demo läuft nach dem Download per Doppelklick. Probiere verschiedene Wetterlagen, die beiden Ansichten oder ein eigenes Foto aus. Raumname und Motiv lassen sich getrennt ändern. Die Simulation nutzt Beispieldaten und hat keine Verbindung zu Home Assistant.

## Installation

1. Lade `ms-explorer-card.js` aus dem Release herunter. Kopiere nur diese Datei in den Ordner `www` neben `configuration.yaml`, üblicherweise nach `/config/www/ms-explorer-card.js`. Wenn du `www` erstmals angelegt hast, starte Home Assistant einmal neu. [Ressourcen in Home Assistant](https://contributors.home-assistant.io/frontend/custom-ui/resources/)
2. Öffne **Einstellungen → Dashboards → ⋮ → Ressourcen**. Registriere `/local/ms-explorer-card.js?v=1.0.0` einmal als **JavaScript-Modul**. Falls das Menü fehlt, prüfe den erweiterten Modus im Profil und die Art der Ressourcenverwaltung.
3. Lade die Dashboard-Seite neu. Wähle **Karte hinzufügen → Multisplit Explorer**. Wähle im [visuellen Editor](https://contributors.home-assistant.io/frontend/custom-ui/card-editor/) die Ansicht und die Entitäten für dein System aus.
4. Öffne den ersten Raum und wähle mindestens das Klimagerät oder einen Statussensor. Ergänze weitere Räume über **Innengerät hinzufügen**. Vergleiche die Werte in der Vorschau mit den Zuständen in Home Assistant.

Bei YAML-verwalteten Ressourcen gehört dieser Eintrag in die bestehende Liste unter `lovelace.resources`.

```yaml
- url: /local/ms-explorer-card.js?v=1.0.0
  type: module
```

Für ein Update ersetzt du die JS-Datei, passt den Versionsparameter der vorhandenen Ressource an und lädst die Seite neu. Die mitgelieferten Grafiken sind im Modul eingebettet. Du brauchst keine zusätzlichen Karten oder externen Schriftarten.

## Ansichten

### Raumansicht

Im Heizbetrieb zeigt die Karte die Winterlandschaft. Im Kühlbetrieb wechselt sie zur schneefreien Sommeransicht. Die [Wetter-Entität](https://contributors.home-assistant.io/core/entities/weather/) bestimmt, ob etwa Wolken, Sonne, Mond, Regen, Nebel oder Schnee erscheinen. Fehlt das Wettersignal, bleibt die Landschaft ohne aktuelle Wettereffekte sichtbar.

![Zwei Räume bei Nacht im Winter](docs/winter.png)

### Wärmefluss

Die Leitungen zeigen, welche Innengeräte aktiv sind. Die Detailansicht zeigt die Temperaturen am Ein- und Auslass, die Temperaturdifferenz, die Lüfterstufe und den Luftdurchsatz.

![Wärmefluss in der Detailansicht](docs/waermefluss.png)

### Kompakt

Beide Designs sind in den Formaten **Detail** und **Kompakt** verfügbar. Bei mehr als zwei Innengeräten wächst die Kachel nach rechts. Auf schmalen Bildschirmen kannst du die Zeile seitlich verschieben.

![Wärmefluss in der Kompaktansicht](docs/kompakt.png)

## Eigene Konfiguration

Ersetze die Beispiel-IDs durch deine Entitäten. Die [kompakte Konfiguration](examples/kompakt.yaml) und die [Detailkonfiguration](examples/raeume.yaml) sind direkt im visuellen Editor bearbeitbar. Dies ist ein Beispiel mit einem Innengerät.

```yaml
type: custom:ms-explorer-card
design: rooms
variant: detail
entity: weather.forecast_home
outdoor:
  status: sensor.multisplit_status
  ambient: sensor.multisplit_aussen
  watts: sensor.multisplit_strom
rooms:
  - name: Kino
    climate: climate.klima_raum_1
    motif: cinema
```

| Einstellung | Bedeutung |
|---|---|
| `design` | `rooms` für Raumansicht oder `flow` für Wärmefluss |
| `title` | Anlagenname im Wärmefluss, standardmäßig „Multisplit“. Bis zu 13 Zeichen sind sichtbar. |
| `variant` | `detail` oder `compact` |
| `entity` | Wetter-Entität, standardmäßig `weather.forecast_home` |
| `animation` | Standardmäßig aktiv. Die Systemeinstellung für reduzierte Bewegung hat Vorrang. |
| `outdoor` | Die Felder `model`, `status`, `ambient`, `watts`, `power`, `cool_power` und `cop` beschreiben das Außengerät. |
| `rooms` | Eine Liste mit je einem Eintrag pro Innengerät. Beim Verschieben eines Geräts bleiben Name, Motiv und Entitäten zusammen. |

### Angaben je Innengerät

| Feld | Inhalt |
|---|---|
| `name`, `model` | Raumname und Modellbezeichnung |
| `climate` | Klimagerät mit den Attributen `temperature`, `fan_mode` und optional `hvac_action` |
| `status` | Separater Sensor für den tatsächlichen Betrieb |
| `temperature` | Temperaturfühler oder Thermostat mit `current_temperature`. Ohne Zuordnung wird das Klimagerät verwendet. |
| `inlet`, `outlet` | Ansaug- und Auswurftemperatur |
| `delta` | Temperaturdifferenz in K |
| `power`, `cool_power` | Wärmeleistung und optionale Kälteleistung in W oder kW |
| `flow` | Luftmenge in m³/h |
| `motif` | `office`, `kitchen`, `bedroom`, `living`, `dining`, `bath` oder `cinema` |
| `image` | Eigenes Bild, beispielsweise `/local/multisplit/kino.webp`. Bei Auswahl eines mitgelieferten Motivs wird der eigene Pfad entfernt. |

Für eigene Bilder eignet sich ein quadratisches Foto mit einer freien Wand in der oberen Hälfte. Verwende nur Bilder, die du freigeben möchtest. Dateien unter `www` sind für Personen mit Zugriff auf die Adresse ohne Anmeldung abrufbar. [Hinweise zu lokalen Ressourcen](https://contributors.home-assistant.io/frontend/custom-ui/resources/)

### Verhalten bei fehlenden Werten

- Ein konfigurierter Statussensor hat Vorrang. Die Karte kennt etwa Heizen, Kühlen, Läuft, Abtauen, Bereit und Aus. Ohne Statussensor verwendet sie beim Innengerät zuerst `hvac_action` und sonst den Klimamodus. Der gewählte Modus allein belegt keinen laufenden Verdichter.
- Das Außengerät verwendet seinen eigenen Status. Ohne Zuordnung leitet die Karte den Betrieb aus den Räumen ab. Der Außenfühler hat für die angezeigte Temperatur Vorrang vor den Wetterdaten.
- Im Stillstand erscheint ab 15 °C die Sommerlandschaft, bei Schneefall die Winterlandschaft. Fehlt zusätzlich die Temperatur, dient Mai bis September als Sommer.
- Sobald ein Gerät eine Zuordnung für `cool_power` hat, zeigt die Karte beim Kühlen die Kälteleistung. Geräte ohne passenden Sensor zeigen dann einen Strich. Fehlt `cool_power` überall, bleiben die Heizwerte mit ihrer Bezeichnung sichtbar. COP, Leistungen und Temperaturdifferenzen stammen aus den jeweiligen Sensoren.
- Rotor, Klappen, Luftströme und Leitungen illustrieren den Betriebsstatus. Der Rotor steht beim Abtauen in dieser Darstellung still. Die Anzahl der darstellbaren Räume sagt nichts über die technische Anschlussgrenze eines Geräts aus.

## Entwicklung

Unter `src/` liegen die Quellen und die eingebetteten WebP-Grafiken. Mit `node src/projekt.cjs` im Projektordner erzeugst du das Modul und die eigenständige Demo ohne zusätzliche Pakete neu. Öffne [tests.html](tests.html) im lokalen Checkout für die Browserprüfungen mit simulierten Zuständen. Sie decken unter anderem Editor, Raumzuordnung, Wetter, beide Designs und beide Formate ab.

Die Geräte sind eigene animierte Illustrationen nach den Baureihen SCM und SRK-ZSX. Die Raumkulissen wurden mit Imagegen gestaltet. Die Produktnamen und Markenzeichen gehören ihren jeweiligen Inhabern. Dies ist ein unabhängiges Community-Projekt.
