# Konzept: Pirateninsel (taka-tuka.net)

> **Entwurf.** Dieses Dokument ist aus `src/index.html` rekonstruiert. Es beschreibt, was umgesetzt ist; Geplantes ist als solches gekennzeichnet. Begründungen, verworfene Alternativen und noch nicht umgesetzte Entscheidungen aus der ursprünglichen Diskussion fehlen.

## Idee

Eine animierte Pirateninsel als bildschirmfüllender Hintergrund, mit Tag-Nacht-Wechsel, gelegentlich auftauchenden Tieren und einem versteckten Piratenschädel.

## Technik

- Eine einzige HTML-Datei mit Inline-SVG, CSS und JavaScript, ohne externe Abhängigkeiten.
- Das Bild (`#pirateninsel`) liegt fixiert hinter `<main>`. Leere Flächen von `<main>` lassen Klicks zum Bild durch.
- Im Bild reagiert nur die Palme auf Eingaben.
- Das Bild ist dekorativ (`aria-hidden`).
- IDs und Klassen im Bild tragen das Präfix `pi-`. Bezeichner und Kommentare sind deutsch.

## Szene

Von hinten nach vorne:

1. Himmel mit Verlauf: am Horizont weiß, nach oben blauer.
2. Sonne bzw. Mond, beide hinter dem Wasser.
3. Meer aus 14 Wellenreihen.
4. Insel mit Palme und Kokosnüssen, zwischen Reihe 8 und Reihe 9.

### Wellen

- Eine Wellenform, als Muster gekachelt (Breite 318, dadurch nahtlose Schleife).
- Die Reihen bewegen sich abwechselnd nach links und rechts.
- Tiefenwirkung: Nach vorne werden die Reihen höher und schneller (14,0 s bis 6,3 s je Durchlauf).
- Zusätzlich leichtes Auf und Ab. Ausnahme ist Reihe 9, direkt vor der Insel.

## Tag und Nacht

- Maßgeblich ist die lokale Uhrzeit im Browser, aktualisiert wird jede Minute.
- Sonne von 6 bis 18 Uhr, sonst Mond. Beide wandern im Bogen von links nach rechts.
- Weiche Dämmerung von 5 bis 7 Uhr und von 17 bis 19 Uhr.
- Nachts werden Meer, Insel und Tiere zu 65 % Richtung `#031030` abgedunkelt. Himmel und Horizont haben eigene Nachtfarben (`data-nacht`). Sonne und Mond bleiben hell.
- Zum Testen: `index.html?zeit=21:30`.

## Mond

- Blasse Kraterstruktur: weiche dunkle Flecken (Mondmeere) und kleine Krater mit hellem Rand.
- Etwas kleiner als die Sonne.
- Er zeigt die aktuelle Phase, im Browser aus Datum und Uhrzeit berechnet, ohne Bibliothek und ohne Serveranfrage. Die Zeitzone ist dafür nicht nötig, weil die Phase weltweit gleich ist.
- Eine Näherung mit gleichmäßigem Mondzyklus (29,53 Tage) genügt.
- **Bei Neumond (etwa ein Tag davor und danach) erscheint ein sehr ausgebleichter Vollmond**, damit der Nachthimmel nicht leer ist.
- Ausrichtung immer wie auf der Nordhalbkugel.
- Die Schattengrenze ist weich, am stärksten beim Halbmond. Der Außenrand bleibt scharf.
- Zum Testen: `index.html?zeit=23:00&datum=2026-12-24`.

## Tiere

Sie erscheinen in zufälligen Abständen:

| Element | Bewegung | Dauer | Pause | Position |
|---|---|---|---|---|
| Fisch 1 | Sprung im Bogen | 1,6 s | 4–14 s | zufällig |
| Fisch 2 | Sprung im Bogen | 1,9 s | 7–22 s | zufällig |
| Haiflosse 1 | auftauchen, schwimmen, abtauchen | 5 s | 6–20 s | fest |
| Haiflosse 2 | auftauchen, schwimmen, abtauchen | 6 s | 12–30 s | fest |
| Hai | flacher Bogen, nur knapp über die Wellen | 3,2 s | 20–45 s | fest |

Hai und vordere Flosse (Haiflosse 2) erscheinen nie gleichzeitig: Zwischen dem Ende des einen und dem Beginn des anderen liegen mindestens 10 Sekunden.

In einem Hintergrund-Tab starten keine neuen Auftritte.

Der Hai ist in Seitenansicht gezeichnet, mit offenem Maul und im Bogen gekrümmtem Körper.

## Versteckter Pirat

- Ein Schädel mit Hut ist hinter dem Palmenstamm versteckt.
- Maus: Hover über der Palme lässt ihn nach rechts hervorrollen, Klick rollt ihn zurück.
- Touch und Stift: Jedes Antippen wechselt den Zustand.

## Barrierefreiheit

Bei `prefers-reduced-motion: reduce` stehen die Wellen still, die Tiere erscheinen nicht und der Pirat wechselt ohne Übergang die Position.

## Offene Punkte

Aus dem Code abgeleitet, noch zu bestätigen:

- `<main>` ist leer, der Seiteninhalt ist noch nicht festgelegt.
- Fische und Haiflossen sind im Code als `PLATZHALTER` markiert.
- Ist es Absicht, dass Reihe 9 nicht auf und ab wippt?
