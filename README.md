# SHATTERBOUND · SOULBOUND 0.9

[Im Browser spielen](https://schafermax809-arch.github.io/shatterbound/?v=9)

Du steuerst AZUR, eine frei schwebende Plasmaflamme. Fliege zur leeren Rüstung im Lichtkreis. Drücke **E** oder tippe auf den Schild mit dem Pfeil. Erst wenn die Augen des Helms leuchten und sich der Ritter aufgerichtet hat, beginnt der Kampf gegen Vorath.

## Steuerung

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD | Linker Stick |
| Feuern | Maus zum Zielen, linke Taste halten | Rechten Stick mittig halten für Autoziel oder zum Zielen ziehen |
| Dash | Leertaste oder Umschalttaste | » antippen |
| Übernehmen, verlassen, wieder einsteigen | E | Schild mit Pfeil neben dem rechten Stick |
| Pause | Esc | Ⅱ |
| Neustart nach Sieg oder Niederlage | Erneut kämpfen | Erneut kämpfen |

Der Dash folgt der Bewegung, im Stand der Zielrichtung. Er dauert 155 ms und lädt 1,15 Sekunden auf. Der dünne violette Balken unter den Lebensanzeigen zeigt den Fortschritt. **Während des Dashs bist du verwundbar.** Weiche dem Sturm seitlich aus und suche bei Schockwellen die Lücken. Bodenwarnungen sind im Pausenmenü zuschaltbar.

## Zwei Körper, ein Spieler

| Eigenschaft | AZUR | Ritterhülle |
| --- | --- | --- |
| Lebenspunkte | 2 | 5 |
| Bewegungsrate in Arenaeinheiten pro Sekunde | 210 | 170 |
| Trefferradius | 7 | 11 |
| Angriff | Plasmakugel, 5 Schaden | Armschiene, 6 Schaden |
| Schussintervall | 265 ms | 320 ms |

AZUR ist in der Hülle geschützt. Die Rüstung bekommt bei vier Punkten Risse und wird bei zwei Punkten kritisch. Beim letzten Treffer fliegt AZUR aus der Rüstung und erhält 1,38 Sekunden Schutz einschließlich der Auswurfanimation. Die Teile bleiben am Boden und blockieren niemanden. AZUR behält genau die Lebenspunkte, die er zuvor hatte.

Beim freiwilligen Verlassen fliegt AZUR ein kurzes Stück in Zielrichtung. Die leere Hülle bleibt angreifbar. Zum Wiedereinstieg musst du bis auf 68 Arenaeinheiten heran. Die Wechselpause beträgt 1,55 Sekunden. Schuss- und Dashzeiten laufen über den Wechsel hinweg weiter. Beide Körper bleiben während freiwilliger Übergänge verwundbar. Ein Wechsel heilt keinen von beiden. Eine zerstörte Rüstung kann nicht übernommen werden.

## Vorath lesen

Vorath hat weiterhin 640 Lebenspunkte. Er wählt unter anderem nach Abstand, Randnähe, vorangegangenen Aktionen und Abklingzeiten. In Phase I dämpft sein Schild während BLOCK frontale Treffer auf einen Punkt. Umkreise ihn oder nutze die Pause nach dem Angriff.

- **Sturm** – Vorath duckt sich und zieht Funken hinter sich her. Er verfolgt deine Bewegung zuerst kurz, dann steht die Richtung fest.
- **Stich** – Eine schmale Lichtspur zeigt die Richtung. Weiche quer zur Klinge aus.
- **Schwung** – Die Klinge blitzt auf. Weiche zurück oder bewege dich hinter ihn.
- **Bodenhieb** – Funken sammeln sich am Schwert. Verlasse den Nahbereich.
- **Schockwelle** – Glutpunkte zeigen die Flugrichtungen der Geschosse.

Bei halber Lebensenergie bricht der Schild. In Phase II kann Vorath nach einer kurzen Verzögerung einen zweiten Angriff ansetzen. Er kündigt ihn erneut an. Nach einer Schockwelle, bei aktiven Feindgeschossen und nahe dem Rand sind keine direkten Ketten vorgesehen.

## Installation und Aufbau

ZIP vollständig entpacken und **index.html** öffnen. Für GitHub Pages den Inhalt des Spielordners samt Unterordnern im veröffentlichten Verzeichnis belassen. Auf iPad und Smartphone den Weblink verwenden. Das Spiel benötigt keinen Build und keine externen Laufzeitbibliotheken.

| Datei | Aufgabe |
| --- | --- |
| index.html, style.css | Menüs, Hilfetexte und Touch-Bedienung |
| main.js | Eingaben, Zoomschutz, Pause, Ausrichtung und Hauptschleife |
| game/entities.js | Core, Shell, Übernahme, freiwilliger Wechsel, Schaden und Auswurf |
| game/weapons.js | Eigene Angriffsfunktionen und gemeinsame Projektilsimulation |
| game/combat.js | 120 Simulationsschritte pro Sekunde, Bewegung, Kollisionen und Phasenwechsel |
| game/boss.js | Gewichtete Auswahl, Schild, Vorwarnung, Kombinationen und Erholung |
| game/soul-art.js | Leblose Hülle, Aktivierung, Visierlicht, Schäden und Trümmer |
| game/azur.js | Freie Flammenbewegung, Blickrichtung, Blinzeln, Funken und Plasmaspur. In der Hülle ist AZUR unsichtbar. |
| game/sprites.js | Zwischengespeicherte Posen, Laufschritte, Atmung |
| game/effects.js, game/render.js | Effekte, Darstellung, HUD und Interaktionshinweise |
| game/audio.js | Synthetische Klänge mit Web Audio |
| assets/ | Bestehende Illustrationen, Bewegungsposen, Arena und Titelmotiv |
| tests/soulbound.cjs | Wiederholbare Simulationstests ohne Browser |

In **game/entities.js** schaltet `soulConfig.allowExit = false` den freiwilligen Wechsel ab. Die erste Übernahme und der Auswurf bei Zerstörung bleiben aktiv. Die klassischen Skripte laden in der Reihenfolge aus index.html. Weitere Körpertypen können eigene Werte und Angriffsfunktionen erhalten.

## Tests und Grenzen

Mit Node.js im Spielverzeichnis ausführen

```sh
node tests/soulbound.cjs
```

- Zustandsprüfungen für den sicheren Einstieg, getrennte Lebenspunkte, Wechselpause, Reichweite, Beschädigung der leeren Hülle, Abbruch des Wiedereinstiegs bei Zerstörung, Dash-Treffer, Auswurf, Tod und Reset. Einzelne Treffer, Positionen und Timer wurden hierfür gezielt gesetzt.
- 48 automatisierte Kämpfe mit festen Zufallsfolgen, zwei Arenaformaten und vier Verhaltensweisen. Siege als Hülle und als Kern sowie Folgeangriffe in Phase II traten auf. Diese Ergebnisse sind keine menschlichen Gewinnquoten.
- Chrome unter Windows mit Tastatur und simulierter Touch-Eingabe. Übernahme, Ausstieg, Wiedereinstieg, gleichzeitige Sticks und Dash, Pause, Ausrichtungswechsel und Neustart wurden geprüft. Für den separaten Test des Siegdialogs wurden Voraths Lebenspunkte gezielt abgesenkt.
- WebKit mit simuliertem Tablet bei 1024 × 768. Annäherung per Tastatur, Übernahmen, freiwilliger Ausstieg, Dash und Pause über Touch. Doppeltipp ließ den Zoom bei 100 Prozent.
- Kurze Messungen bei gehaltenem Feuer in Chrome mit simulierten 390 × 844 und 1194 × 834 ergaben jeweils rund 52 Bilder pro Sekunde. Das sind Desktop-Messungen über etwa zwei Sekunden. Es gab keinen Test auf physischer iPad- oder Smartphone-Hardware und keinen Langzeittest.

Die vorhandenen gezeichneten Ansichten und Laufzyklen sind erhalten. Seitenansichten sind gespiegelt. Die Trefferflächen sind geometrisch vereinfacht. Auf kleinen Displays können die transparenten Bedienelemente Teile der Arena verdecken. Beim Orientierungswechsel pausiert das Spiel. Nur die Einstellung für Bodenwarnungen wird nach Möglichkeit gespeichert.
