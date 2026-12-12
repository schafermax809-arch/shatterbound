# SHATTERBOUND · Vorath, der Eidbrecher

Spielbarer Bosskampf für einen Spieler. ZIP vollständig entpacken und **index.html** in einem aktuellen Browser öffnen. Die Ordnerstruktur beibehalten. Es gibt keinen Build-Schritt und keine externen Laufzeitabhängigkeiten.

Für GitHub Pages den Inhalt dieses Ordners einschließlich `assets/` und `game/` in das veröffentlichte Verzeichnis legen. Auf iPad und Smartphone die Seite über eine normale Webadresse öffnen. Eine ZIP-Vorschau führt das Spiel nicht aus.

## Steuerung

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD | Linker Stick |
| Zielen und feuern | Maus bewegen, linke Taste halten | Rechten Stick mittig halten für automatisches Zielen auf Vorath oder in die gewünschte Richtung ziehen |
| Dash | Leertaste oder Umschalttaste | » antippen |
| Pause und Fortsetzen | Esc oder Pause oben rechts | Ⅱ und dann Weiter |
| Neustart nach Kampfende | Erneut kämpfen | Erneut kämpfen |

Der Dash folgt der Bewegung, im Stand der Zielrichtung. Er dauert 155 ms und schützt währenddessen vor Schaden. Nach 1,15 Sekunden ist er wieder bereit. Der blaue Balken neben » zeigt die Aufladung. Ton und optionales Vollbild lassen sich auf dem Titelbildschirm umschalten.

Auf dem Spielfeld werden Doppeltipp und Zwei-Finger-Zoom abgefangen. Die Sticks und der Dash verwenden weiterhin unabhängige Zeiger.

## Kampf

- Bei gehaltenem Feuer schießt die Hülle etwa dreimal pro Sekunde für je 6 Schaden. AZUR feuert etwa 3,75-mal pro Sekunde für je 5 Schaden. Der erste Schuss kommt sofort.
- Die Ritterhülle hält fünf Treffer aus. Danach platzt sie in Fragmente. AZUR hat einen kurzen Schutzmoment, bewegt sich schneller und feuert kleinere, schnellere Salven. Ein weiterer Treffer beendet den Versuch.
- Vorath hat 640 Lebenspunkte. In Phase I dämpft sein Schild während BLOCK jeden Treffer auf einen Schadenspunkt. Bei halber Lebensenergie bricht der Schild. Während des Übergangs ist Vorath geschützt. Danach folgen schnellere Angriffe und Doppelstürme.
- Bodenwarnungen sind zunächst aus. Sie lassen sich im Pausenmenü umschalten. Vor dem Sturm geht Vorath in die Knie. Weiche seitlich aus. Ein Lichtblitz auf der Klinge kündigt einen Schwung an, ein Funkenwirbel am Schwert den Bodenhieb. Glutpunkte um die Rüstung zeigen die Flugrichtungen der Schockwelle.
- Ein Sieg ist auch als Kern möglich. Es gibt keinen Fortschrittsverlust außerhalb des aktuellen Versuchs.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| index.html, style.css | Deutsche Menüs, HUD-Umgebung, responsive Touchflächen |
| main.js | Titelgrafik, Zustandswechsel, Eingabegeräte und Hauptschleife |
| game/combat.js | Simulation in Schritten von 1/120 Sekunde, Kollisionsprüfung, Bossmuster, Effekte und Schaden |
| game/effects.js | Plasmaspuren, Vorzeichen, Schwertbögen, Einschläge und Funken |
| game/render.js | Canvas, Koordinaten, Warnflächen, Figuren und Lebensanzeigen |
| game/sprites.js | Illustrationen mit vier Blickrichtungen inklusive gespiegelter Seitenansicht, eigenen Lauf-, Dash- und Angriffsposen und einer in Canvas gezeichneten Plasmaflamme. |
| game/audio.js | Kurze synthetische Klänge über Web Audio |
| assets/ | Neu generierte Illustrationen für Titelmotiv, Arena und Figuren (cast.png und motion.webp) |

Die klassischen Skripte laden in der Reihenfolge aus index.html und teilen einen gemeinsamen Gültigkeitsbereich. So funktioniert auch der lokale Start ohne Server. Zum Abstimmen der Schwierigkeit stehen Lebenspunkte, Dash-Zeit und Angriffsmuster in game/combat.js. Die übergebenen Referenzbilder sind nicht enthalten und werden zur Laufzeit nicht benötigt.

## Animation

Die Wegstrecke steuert die Schrittfolge. Im Stand bewegen sich Helm und Brustpanzer mit der Atmung. Der Ritter läuft in Bewegungsrichtung, schießt unabhängig davon zum Ziel und geht beim Dash in eine tiefe Haltung. Vorath holt während der roten Vorwarnung aus und schlägt beim Zustandswechsel zu. Das Blatt motion.webp enthält je fünf Posen für drei Ansichten von Ritter, Vorath mit Schild und Vorath ohne Schild. Die rechte Seite ist gespiegelt. Die Laufzyklen sind stilisiert und nutzen pro Ansicht drei gezeichnete Laufposen mit einer wiederkehrenden Zwischenpose.

## Grenzen und Tests

Ein Kampf, eine Waffe und eine Arena. Nur die Einstellung für Bodenwarnungen wird nach Möglichkeit gespeichert. Keine Spielstandspeicherung, Musik, Gamepad-Unterstützung oder weiteren Run-Systeme. Trefferzonen sind geometrisch vereinfacht. Die Arena passt sich dem Seitenverhältnis an. Beim Wechsel zwischen Hoch- und Querformat pausiert der Kampf. Auf kleinen Displays können die transparenten Bedienelemente Teile des Spielfelds überdecken.

Geprüft in Chrome unter Windows mit Desktop-Eingaben, simulierter Touch-Bedienung, Smartphone- und Tablet-Auflösungen sowie automatisierten Kampfabläufen für Niederlage, Sieg und Neustart. Doppeltipp, Dash und Pause zusätzlich mit simuliertem iPad in WebKit getestet. Keine Tests auf physischen Mobilgeräten oder in echtem iPad-Safari. Vollbild hängt von der Browserunterstützung ab.


