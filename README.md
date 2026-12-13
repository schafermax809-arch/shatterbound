# SHATTERBOUND · Vessels & Souls · 0.17

[Auf GitHub Pages spielen](https://schafermax809-arch.github.io/shatterbound/?v=17) · [Bossanimationen ansehen](frames.html)

### Angriffe in Version 0.17

96 gezeichnete Ganzkörperbilder für Ritter, Berserker und Jäger. Jede Hülle hat zwei Großschwertfolgen sowie einen Lanzenstoß und einen Schuss mit dem Kanalisator. Der dritte Hieb der Kombo ist ein Überkopfschlag. Die Seitenansichten werden horizontal gespiegelt. Effekte und Trefferberechnung folgen der freien Zielrichtung. Die Kerne und die Waffen in Ruhestellung werden aus Kurven und Farbverläufen gezeichnet.

## Einen Run vorbereiten

Du startest in der Rüstkammer der Halle der Siegel als AZUR. Bewege dich zum gewünschten Sockel. Unten stehen die Eigenschaften und die angebotene Aktion. Drücke **E** oder tippe auf den Schild neben dem rechten Stick.

1. Links kannst du den Kern wechseln. AZUR ist bereits aktiv.
2. In der Mitte übernimmst du eine leere Hülle. Jede Hülle hat anfangs einen Plasmakanalisator. Du kannst direkt am nächsten Sockel die Hülle wechseln. Jede behält ihre eigene Waffe. Die gemeinsame Wechselpause läuft weiter.
3. Rechts nimmst du eine Waffe vom Ständer. Feuere auf die Zielscheibe ganz rechts. Sie ist unzerstörbar, zeigt Treffer und Gesamtschaden an und nimmt auch Elementareffekte an. Der Wechsel setzt die Übungswerte zurück. Training erzeugt weder Beute noch Run-Fortschritt.
4. Gehe mit deiner Hülle zum oberen Durchgang. In der Halle kannst du über den Ausgang unten zur Rüstkammer zurückkehren. **Am Tor von Vorath wird deine Kombination festgelegt** und die Spielzeit beginnt.

## Steuerung

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Bewegen | WASD | Linker Stick |
| Angreifen | Mit der Maus zielen und linke Taste halten | Rechten Stick mittig für Autoziel halten oder zum Zielen ziehen |
| Dash | Leertaste oder Umschalttaste | » |
| Übernehmen, aussteigen, wählen oder Tor öffnen | E | Schildsymbol |
| Pause und Werte | Esc | Ⅱ |

Der Dash folgt der Bewegung, im Stand der Zielrichtung. Er macht dich **nicht unverwundbar**. Die Pause zeigt aktuelle Werte und Relikte. Dort lassen sich Bodenwarnungen einblenden. Bei einer Drehung zwischen Hoch- und Querformat pausiert das Spiel.

## Drei Kerne

Alle starten mit zwei Kernleben. Der Kern bestimmt Element und passive Wirkung in beiden Formen. Bei Hüllenverlust greifst du automatisch mit dem freien Kern an.

| Kern | Tempo | Freier Angriff | Passive Wirkung |
| --- | ---: | --- | --- |
| AZUR | 210 | Plasma, 5 Schaden alle 265 ms | Jeder fünfte Treffer entlädt 6 zusätzlichen Schaden. |
| IGNIS | 200 | Zwei Feuerbälle zu je 4 alle 380 ms, Reichweite 200 | Bis zu drei Brandstapel. Jeder verursacht viermal 0,8 Schaden im Abstand von 0,5 s. Ein neuer Stapel ersetzt den ältesten. |
| VOLT | 242 | Blitz, 2,55 alle 175 ms, Reichweite 560 | 6 Ladungen lösen einen Blitz für 7 Schaden aus. Die Lanze gibt 1,5 Ladungen pro Treffer, andere Angriffe eine. |

Es gibt pro Raum nur ein gültiges feindliches Ziel. Der Blitz trifft dieses Ziel direkt. Bei Phasenwechseln verfallen laufende Brände und ausstehende Treffer. Jeder Kampf beginnt mit leeren Ladungen.

## Drei Hüllen

| Hülle | LP | Tempo | Radius | Schaden | Angriffsrate | Dashpause |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ritter | 5 | 170 | 11 | 100 % | 100 % | 1,15 s |
| Berserker | 6 | 143 | 14 | 116 % | 82 % | 1,27 s |
| Jäger | 3 | 201 | 9 | 83 % | 116 % | 0,90 s |

Kampfeswut gibt dem Berserker je fehlendem Hüllenleben weitere 4 % Schaden. Momentum erhöht beim Jäger den Schaden bei fortlaufender Bewegung um bis zu 14 % und klingt im Stand ab. Der Ritter hat ausgeglichene Basiswerte.

Die Hülle fängt Treffer für den Kern ab. Außerhalb der Hülle gelten die Werte des freien Kerns. Eine verlassene Hülle bleibt im Kampf verwundbar und behält ihre Waffe. Zum Wiedereinstieg musst du bis auf 68 Einheiten heran. Die Wechselpause beträgt 1,55 s. Ein Wechsel heilt nicht und setzt Angriff oder Dash nicht zurück. Bei Zerstörung fliegt der Kern heraus und ist während des erzwungenen Auswurfs insgesamt 1,38 s geschützt.

## Drei Waffen

| Waffe | Basiswert | Intervall | Anwendung |
| --- | ---: | ---: | --- |
| Plasmakanalisator | 6 | 320 ms | Direkte Elementargeschosse quer durch die Arena |
| Großschwert | 21 | 715 ms | Bogen von etwa 152° mit Reichweite 132. Gedrückt halten für Hieb, Gegenhieb und Abschluss mit 18 % Bonus. |
| Energielanze | 7,25 | 305 ms | Gerader Stoß bis 263 Einheiten mit Halbbreite 9. Die Spitze muss das Ziel erreichen. |

Reichweiten und Tempo sind in logischen Arenaeinheiten angegeben. Die Trefferprüfung berücksichtigt den Zielradius. Jeder Nahkampfangriff kann dasselbe Ziel nur einmal treffen.

## Ablauf und Belohnungen

Nach Vorath kehrst du in die Halle zurück. Die Hülle wird vollständig repariert und mit ihrer Waffe wieder übernommen. Fehlende Kernleben bleiben verloren. Wähle am Altar genau eines von drei zufälligen Relikten oder heile stattdessen ein fehlendes Kernleben. In der Halle bleiben die Angebote bis zur Entscheidung gleich. Nach dem Sieg über Kharos kehrst du zur Halle zurück und siehst deine Bilanz. Fünf Tore und das letzte Siegel bleiben verschlossen.

Bei null Kernleben ist der Run beendet. Neustart oder Neuladen löscht temporäre Verbesserungen. Nur die Bodenwarnungen werden nach Möglichkeit gespeichert.

| Relikt | Wirkung |
| --- | --- |
| Plasmasplitter | Zwei kurze Folgegeschosse mit je 28 % Schaden nach einem primären Treffer |
| Überladung | +40 % direkter Schaden und −20 % Angriffsrate, auch bei Nahkampf |
| Eisenherz | +1 Hüllenleben |
| Phasensplitter | 25 % kürzere Dashpause |
| Instabiler Kern | +50 % Schaden in freier Kernform |
| Vergeltung | Nach Schaden eine Welle mit Basiswert 30 im Radius 165, interne Pause 3 s |
| Elementarresonanz | +50 % Schaden der Kernpassive |
| Seelenfragment | +35 % Schaden in freier Kernform |
| Hüllenanker | +1 Hüllenleben und −8 % Hüllentempo |
| Glaskanone | +32 % direkter Schaden und −1 maximales Hüllenleben, mindestens 1 |
| Nachhall | Jeder dritte Treffer erzeugt nach 280 ms 45 % Zusatzschaden |
| Letzter Funke | Bei Hüllenbruch einmal je Kampf 55 Schaden im Radius 205 um den Kern |

Aktuell gibt es eine Belohnungsentscheidung pro Run. Mehrere Relikte gleichzeitig sind durch Tests abgedeckt.

## Vorath lesen

Vorath hat weiterhin 640 Lebenspunkte. Er wählt unter anderem nach Abstand, Randnähe, vorangegangenen Aktionen und Abklingzeiten. In Phase I dämpft sein Schild während BLOCK frontale Treffer auf einen Punkt. Umkreise ihn oder nutze die Pause nach dem Angriff.

- **Sturm** – Vorath duckt sich und zieht Funken hinter sich her. Er verfolgt deine Bewegung zuerst kurz, dann steht die Richtung fest.
- **Stich** – Eine schmale Lichtspur zeigt die Richtung. Weiche quer zur Klinge aus.
- **Schwung** – Die Klinge blitzt auf. Weiche zurück oder bewege dich hinter ihn.
- **Bodenhieb** – Funken sammeln sich am Schwert. Verlasse den Nahbereich.
- **Schockwelle** – Glutpunkte zeigen die Flugrichtungen der Geschosse.

Bei halber Lebensenergie bricht der Schild. In Phase II kann Vorath nach einer kurzen Verzögerung einen zweiten Angriff ansetzen. Er kündigt ihn erneut an. Nach einer Schockwelle, bei aktiven Feindgeschossen und nahe dem Rand sind keine direkten Ketten vorgesehen.

## Kharos · Der Verwachsene

Der Zorn hat Kharos’ Arm zur Klaue verformt. Seine Kammer ist frei begehbar. Er besitzt 680 Lebenspunkte. Seine Angriffsauswahl berücksichtigt Abstand, Randnähe, vorige Angriffe, Phase und Abklingzeiten.

- Beim **Klauenhieb** gefährdet er den Halbkreis vor sich. Der Rückhieb einer Kombination hat eine eigene Ausholbewegung. Halte den Dash für den Richtungswechsel bereit.
- Beim **Überkopfschlag** hebt er den Arm lange an. Verlasse den Umkreis. Ab Phase II folgt nach 560 ms eine zweite, größere Erschütterung.
- Beim **Raubtiersprung** steht die Landestelle ab dem Absprung fest. Verlasse den Schatten. Kharos kann in der Luft von Projektilen nicht getroffen werden.
- Beim **Wutstoß** läuft er auf einer geraden Linie. Weiche quer aus.
- Bei halber Lebensenergie beginnt **Entfesselter Zorn**. Sprünge werden kürzer angekündigt, Kombinationen haben bis zu drei Hiebe, auch Landungen beben nach. Die Raserei verbindet Vorstoß, Hieb, Rückhieb und Bodenschlag. Danach ruht Kharos 1,66 Sekunden.

## Installation und Architektur

ZIP entpacken und index.html öffnen oder den kompletten Inhalt mit seinen Unterordnern über GitHub Pages bereitstellen. Das Spiel benötigt keinen Build und keine externen Laufzeitbibliotheken. Die Dateien in game werden als klassische Skripte geladen.

- **build.js** definiert Kerne, Hüllen und Waffen, berechnet Werte, verwaltet Sockel und setzt das Trainingsziel zurück. Der interne Name azur bezeichnet aus Kompatibilitätsgründen den aktuellen Kern aller drei Varianten.
- **entities.js** verwaltet die Körper, den Auswurf und die Übernahme. **run.js** verwaltet Szenen, Build-Sperre, Bossauswahl und Wiederherstellung. **hall.js** und **workshop.js** zeichnen die beiden Räume.
- **weapons.js** prüft Geschosswege, Schwertwinkel und Lanzenspitze. Es zählt Aufladungen, erneuert maximal drei Brandstapel und arbeitet verzögerte Treffer ab. **items.js** leitet Modifikatoren aus eindeutigen IDs ab.
- Die Reihenfolge ist Basiswert, Hüllenfaktor oder freie Kernboni, Hüllenpassive, direkte Reliktboni und Kombo. Hüllenleben werden addiert und auf mindestens eins begrenzt. Die Angriffsrate teilt das Basisintervall. Der Angriff speichert seinen Schaden beim Auslösen. **combat.js** prüft Schutz und Block vor Elementar- und Reliktereignissen. Folgegeschosse, Brand, Nachhall und Entladungen starten keine neue Wirkungskette.
- **boss.js** und **kharos.js** enthalten die Boss-KI. **frames.js** spielt die Ganzkörperzeichnungen ab. **vessel-art.js** zeichnet die zusätzlichen Figuren, Waffen und Elementeffekte und speichert eingefärbte Posen zwischen. **soul-art.js** zeichnet die zerfallende Rüstung. **render.js**, **report.js** und **main.js** steuern Anzeige, Pause und Eingaben bei 120 Simulationsschritten pro Spielsekunde.

## Tests und Grenzen

Im Spielordner mit Node.js ausführbar

```sh
node tests/builds.cjs
node tests/soulbound.cjs
node tests/runs.cjs
node tests/mobile.cjs
```

- **builds.cjs** prüfte alle 27 Kombinationen, die Trainingspuppe, Kernpassiven, Hüllenbruch, freie Angriffe, Wiederaufbau, Ausrüstung, Reichweiten, Modifikatoren und begrenzte Folgeeffekte. Die Tests setzen Positionen und Treffer gezielt.
- **soulbound.cjs** prüfte unter anderem Hüllenwechsel, verwundbaren Dash, Belohnungen, Phasenwechsel, Niederlagen und 96 simulierte Einzelkämpfe.
- **runs.cjs** steuerte alle 27 Kombinationen mit fester Zufallsfolge und automatischem Zielen und Ausweichen durch beide Kämpfe. Torpositionen und Belohnungswahl wurden automatisiert. 27 Siege über Vorath, 22 über Kharos. Das ist eine Funktionsprüfung und keine menschliche Gewinnquote.
- **mobile.cjs** benötigt Playwright, Chrome und Playwright-WebKit. Simulierte Tests unter Windows prüften Übernahme, Torwechsel, Belohnung, Pause und Neustart. Torpositionen und entscheidende Treffer wurden gesetzt. In Chrome kamen simultane Touch-Eingaben für Bewegung, Angriff und Dash zum Einsatz, in WebKit auch Tastatureingaben. Ein weiterer Chrome-Test zeichnete alle 27 Kombinationen mit Training und Hüllenbruch.
- Kurze Desktop-Messungen von jeweils etwa 1,4 Sekunden während Kharos’ zweiter Phase ergaben in Chrome bei 844 × 390 rund 57, bei 390 × 844 rund 58 und bei 1194 × 834 rund 50 Bilder pro Sekunde. WebKit unter Windows lag bei 1024 × 768 bei rund 6 Bildern pro Sekunde. Kein Test auf einem physischen iPad oder Smartphone. Die Auflösung kann unter Last sinken.
- Auf kleinen Bildschirmen können Bedienelemente Teile der Spielwelt überlagern. Im lokalen Dateimodus verhindern Browser Pixelzugriff auf einige Bilder. Dort wird für die Einfärbung ein vereinfachter Filter verwendet. Die neuen Hüllen verwenden eigene gezeichnete Animationen, seitliche Ansichten sind gespiegelt. Die Trefferflächen sind geometrisch vereinfacht.

*Choose your soul. Claim your vessel. Forge your fate.*
