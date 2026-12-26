---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

## Curriculum

Deutsch, Sprache, für die Sekundarstufe (Lernlandkarte: Bausteine `deutsch/sprache`). Orientierung: KMK-Bildungsstandards
(Sprache und Sprachgebrauch) und Lehrpläne aus HE, BY, NRW laut `.vibe/research-deutsch.md` in lernapps/apps; die
Lehrpläne selbst sind nicht am Original geprüft. Auftrag: Issue lernapps/apps#1492. In App-Texten steht keine Klassenstufe.

## Competencies

Die Sätze „Ich kann …“ sind eigene Formulierungen; die Namen kommen von der Karte. In Klammern: der Wert für
`competencies` in den Seiten.

- Feldermodell (`feldermodell`): Ich kann Sätze in Vorfeld, Klammern, Mittelfeld und Nachfeld einteilen.
  Seiten `felder/klammer`, `vorfeld-mittelfeld`, `nebensatz`.
- Adverbialsätze (`adverbialsaetze`): Ich kann Bedeutung und Frage eines Adverbialsatzes bestimmen und ihn umformen.
  Sechs Bedeutungen: Zeit, Grund, Bedingung, Einräumung, Zweck, Gegensatz (adversativ, „während“).
  Seiten `gliedsaetze/adverbialsaetze`, `adverbiale-umformen`.
- Subjekt- und Objektsatz (`subjektsatz-und-objektsatz`): Ich kann erkennen, welches Satzglied ein Nebensatz ersetzt.
  Seiten `gliedsaetze/subjekt-objektsatz`, `satzglied-umformen`.
- Infinitiv- und Partizipgruppen (`infinitiv-und-partizipgruppen`): Ich kann Gruppen erkennen und in Nebensätze
  umbauen und zurück. Seiten `gruppen/infinitivgruppen`, `partizipgruppen`.
- Textzusammenhang (`textzusammenhang`): Ich kann Bezüge finden, Sätze passend verknüpfen und unklare Bezüge
  verbessern. Seiten `zusammenhang/verweiswoerter`, `verknuepfen`, `klarer-bezug`.
- Aktiv und Passiv (`aktiv-und-passiv`): Ich kann Sätze umbauen, Zeitformen erkennen und sagen, was das Passiv
  verschweigt. Seiten `passiv/umbauen`, `zeitformen`, `gebrauch`.
- Modalverben (`modalverben`): Ich kann Bedeutung und Sicherheit von Modalverben unterscheiden.
  Seite `konjunktiv/modalverben`.
- Konjunktiv II (`konjunktiv-zwei`): Ich kann Formen bilden und Wunsch, Bedingung, Bitte ausdrücken.
  Seiten `konjunktiv/konjunktiv-bilden`, `wunsch-bedingung-bitte`.
- Indirekte Rede (`indirekte-rede`): Ich kann wiedergeben, was jemand gesagt hat.
  Seiten `konjunktiv/indirekte-rede`, `rede-anpassen`.

Die Übungen je Seite stehen mit ihren ids in den Seitendateien `src/<kapitel>/<seite>.yaml`.

## Content structure

- Kapitelordner: `felder`, `gliedsaetze`, `gruppen`, `zusammenhang`, `passiv`, `konjunktiv` (`src/app.yaml`, `chapters`).
- Jedes Kapitel: `chapter.yaml` mit `pages` (zuerst `wiederholung`) und `selfAssessment`.
- `wiederholung`: `recap` (Baustein der Karte), kurzer Text, ein bis drei Auswahlfragen.
- Jede Seite (außer Wiederholung): `title`, `description`, `competencies`, `scope`, dann
  1. ein Textblock ohne Abschnitt: Anschluss an die vorige Seite und ein Satz Wozu an einer Lage aus dem Leben;
  2. Abschnitt `einstieg` (Fund): ausgedachtes Material als `example` und eine Auswahlfrage, an der man etwas bemerkt;
  3. Abschnitt `erklaerung`: Fließtext, der genau diesen Fund erklärt, ein fett gesetzter **Merke:**-Satz,
     Definitionskarte nur für ein neues Fachwort, Tabelle nur, wenn sie selbst die Erklärung ist. Keine Merke-Box
     und keine zweite Box mit demselben Inhalt;
  4. Abschnitt `uebung`: zuerst eine Frage zum Begründen, dann die Werkzeuge von leicht nach schwer.
- Kategorien zum Zuordnen liegen auf einer Ebene. „Vermutung“ gehört deshalb nicht zu den Modalbedeutungen, sondern
  zu „Wie sicher?“.
- Kapitelende (letzte Seite): eine `open-task`, Abschnitt `rueckblick`. Die Aufgabe hat eine Lage mit Adressat und
  abgedrucktem Material, verlangt Urteil oder Unterscheiden, ihre 3 bis 4 Punkte nennen den Inhalt an diesem
  Material (mit `source`), die Musterlösung erfüllt genau diese Punkte.
- Die Einstiegs-Datensätze (`art` `einstieg` oder mit `-einstieg`, `einstieg-`, `-start`) sind die leichte erste
  Runde in `uebung`.
- Steigerung: jedes Kapitel bis zu einer gemischten Runde: `felder/nebensatz#alles-gemischt`,
  `gliedsaetze/satzglied-umformen#ersatzprobe-gemischt`, `gruppen/partizipgruppen#alles-umbauen`,
  `zusammenhang/klarer-bezug#misch-text`, `passiv/gebrauch#alles-gemischt`, `konjunktiv/rede-anpassen#alles-gemischt-k6`.
- Einfachauswahl: die richtige Option nicht allein die längste, ihre Stelle wechselt (`Antworten.test.ts`).

- Die letzte geschlossene Übung jeder Seite ist die schwerste: ein Grenzfall oder eine Begründung.
- Einordnen zu Bedeutung (außer der ersten, leichten Runde) und Modalverben: Das Einleitungswort oder Modalverb fehlt (`___`), der Zusammenhang im Satz davor entscheidet eindeutig.
- Ein Konjunktiv II steht erst ab der Seite, die ihn einführt (`konjunktiv/konjunktiv-bilden`).

## Terminology

„du“, Einfache Sprache, Fachwörter beim ersten Auftreten erklärt. KMK-Begriffe: Nomen (nicht Substantiv), Verb,
Satzglied, Hauptsatz, Nebensatz, Prädikat, Subjekt, Objekt, adverbiale Bestimmung. Feldermodell: Vorfeld, linke
Klammer, Mittelfeld, rechte Klammer, Nachfeld. Rechtschreibung nach dem Amtlichen Regelwerk.

## Exercise patterns

Komponenten in `src/components/` (`type: vue-component`). Daten in `src/data/`, im Block als `{ data: <dateiname> }`.
`art` wählt die Datensätze eines Blocks, `runde` gibt ihm eine eigene Folge (bei Feldersätzen `fest` wirkt nur `art`:
je Block eine eigene `art`). Jeder Block hat `examples` (`accepted`, `rejected`).

| Komponente und Props | Kind | Daten (Feld `art`) | `texte` |
|---|---|---|---|
| `SatzKarten` `modus: felder`, `variante` klammer, alle, leer, nebensatz, gefuege, gemischt | Karten in Felder legen, Sätze zusammengesetzt | Prop `saetze`: `saetze.yaml` | `meldungen` |
| `SatzKarten` `modus: felder`, `variante: fest`, `art`, Prop `feste` | dasselbe mit fest geschriebenen Sätzen | `felder.yaml` (nachfeld, neben, gemischt), `<kapitel>-felder.yaml` | `meldungen` |
| `SatzKarten` `modus: umstellen`, `plaene: [proben]` | Umstellprobe | Wortlisten und `bauplaene.yaml` | `meldungen` |
| `SatzKarten` `modus: gliedsatz`, Prop `proben` | Ersatzprobe | `gliedsaetze-ersatz.yaml` (adverbial, subjekt, objekt, schwer) | `gliedsaetze-texte` |
| `Einordnen` `frage`, `kategorien` | markierte Stelle einer Kategorie zuordnen | `*-einordnen.yaml`, `passiv.yaml` | `meldungen` |
| `Umbau` | Satz nach Auftrag aus Karten bauen | `*-umbau.yaml` | `meldungen` |
| `Finden`, `keine: true` für „Nichts davon“ | alle gesuchten Teile antippen | `*-finden.yaml` | `meldungen` |
| `Textfaden` `modus` bezug, wahl, luecken, Prop `aufgaben` | Bezugswort antippen, Lücke oder 3–4 Lücken füllen | `zusammenhang.yaml` | `zusammenhang-meldungen` |
| `WortProbe` `probe: konjunktiv`, Prop `formen`, `eingabe: true` zum Selberschreiben | Form bilden, Schluss ziehen, Ersatzform wählen | `konjunktiv-formen.yaml` (k1, k2, k1-start, k2-start) | `konjunktiv-texte` |

Felder eines Datensatzes (vorhandene Einträge als Vorlage nehmen):

- Feldersatz (`fest`): `id`, `art`, `teile` in Satzreihenfolge je `{ text, feld, verb?, finit? }` (feld 0 Vorfeld … 4
  Nachfeld, genau ein `finit`), `ende?`, `auftrag?`. Ein ganzer Gliedsatz oder eine Gruppe ist eine Karte.
- `Einordnen`: `id`, `art`, `satz`, `stelle` (wörtlich aus `satz`), `loesung` (wörtlich eine Kategorie), `hinweis`.
  Jede Kategorie wird gleich oft gezogen.
- Adverbialsatz-Kategorien: „Zeit (temporal)“, „Grund (kausal)“, „Bedingung (konditional)“, „Einräumung (konzessiv)“,
  „Zweck (final)“; „Gegensatz (adversativ)“ als sechste nur in `bedeutung-schwer`.
- `Umbau`: `id`, `art`, `ausgang`, `auftrag`, `ziel` (Karten), `ablenker`, `auch` (alle weiteren richtigen
  Reihenfolgen), `ende?`, `hinweis`, `klammer` (Verbkarten des Ziels, für die Meldung zur Satzklammer), `fehler`
  (`{ karte, meldung }` je Ablenker, der eine eigene Meldung braucht). Ein Komma hängt an der Karte davor und wird
  als eigene Karte gelegt. Ohne Prop `art` zieht der Block aus der ganzen Datei.
- Generierte Runden (`Bausteine.ts`, nur `Umbau`): Ein Datensatz mit `bausteine` ist ein Bauplan. Je Eintrag
  `{ felder: [p.n, p.pro], werte: [[Ben, er], …] }`; die Platzhalter `{p.n}` dürfen in allen Texten stehen. Was
  zueinander passen muss (Fall, Form, Begleiter), gehört in denselben Baustein; verschiedene Bausteine müssen in jeder
  Kombination richtig und sinnvoll sein (`Bausteine.test.ts` erzeugt alle, mindestens 40 je Bauplan; danach lesen).
  Die Aufgabennummer läuft durch alle Kombinationen
  (`ziehen`), deshalb gibt jeder Block eine eigene `runde` an. Eigene `art` mit `neu-`. Vorhanden: `umform-neu`, `zur-gruppe-neu`, `verbinden-neu`, `passiv-neu`, `rede-neu`; jede
  Runde steht vor der geschriebenen Runde desselben Formats (sie ist der leichtere Anfang). Jedes Kapitel ab 2 hat mindestens eine.
- `Finden`: `id`, `art?`, `teile` (meist ein Wort je Teil), `gesucht` (Nummern ab 0, leer nur mit `keine`), `auftrag`,
  `hinweis`, `fehler?` (`{ teil, meldung }`).
- `Textfaden`: `id`, `art`, `text` (mindestens 3 Sätze), `hinweis`. bezug: `[Wort]` markiert, `{Wort}` richtiges
  Bezugswort. wahl: ein `___`, 4 `angebote`, `loesung`. luecken: 3–4 `___`, `luecken` je `{ angebote, loesung,
  hinweis? }`. Eigene Meldung je falschem Wort: `tf.w.<wort>` in `zusammenhang-meldungen.yaml`.
- Ersatzprobe: `id`, `art`, `satz`, `stelle`, `muster` (mit `{x}`), `loesung`, drei `falsch`, je ein `grund` (frage,
  fall, sinn).
- Konjunktivform: `id`, `art`, `satz`, `stelle`, `inf`, `person`, `vergleich` (Indikativ), `konj`, `gilt` (alle
  richtigen Schreibungen), `ablenker`, `ersatz` (zählt nur, wenn `konj` gleich `vergleich`), `kii`, `praesens`.

Sonst Standardübungen der Vorlage (single-choice, multiple-choice, matching, ordering, number, open-task).

- Fragen: jede mit `info` je Option und `explanation`; jede Seite hat eine Frage nach der Wirkung (Deuten).
- Regeln: Ohne die Seite nicht lösbar; gleich viele Optionen; Ablenker sind echte Fehler aus demselben Satz; keine
  Rückmeldung, kein `hinweis` und keine Karte verrät die Lösung.

## Figures

Keine Bilder. Das Feldermodell steht als Tabelle, höchstens drei Spalten (passt auf 360 px).

## Sources

grammis (IDS) zur Felderstruktur und zu den Ersatzformen der indirekten Rede (nur Auszüge gelesen), Wiktionary für die
Konjunktivformen, Amtliches Regelwerk für Kommas (nur teilweise nachgeschlagen). Was ungeprüft ist, steht in den
„Notes“ des Plans.

## Adding a chapter or round

Runde auf einer vorhandenen Seite:

1. Komponente und Datei nach „Exercise patterns“ wählen; Datensätze mit neuer oder passender `art` ergänzen (bei den
   vorhandenen Arten meist 12 oder mehr), jeden selbst prüfen.
2. Block in die Seite setzen (eigene `id`, eigene `runde`, `texte`, `examples`), an die Stelle, die zur Steigerung
   passt. Vorhandene `scope`-Texte ergänzen, wenn etwas Neues erklärt wird.
3. Neue Datensätze ändern, was `seed: 1` zieht: die `examples` aller Blöcke mit dieser Datei und `art` nachführen.

Neues Kapitel:

1. Baustein auf der Karte suchen, „Ich kann …“ oben ergänzen.
2. Ordner `src/<kapitel>/` mit `chapter.yaml`, `wiederholung.yaml` und Seiten nach „Content structure“; in
   `src/app.yaml` unter `chapters` eintragen, `scope` dort und je Seite.
3. Daten als `src/data/<kapitel>-einordnen|finden|felder|umbau.yaml`; Einstieg mit eigener `art`.
4. 1 bis 3 ihrer Übungen in `selfAssessment` aufnehmen, wie Skill `lernapps-explainer-self-assessment` sagt:
   2 bis 3 je abgefragter Seite. Bisher je Kapitel zwei Seiten, jede Komponenten-Übung zweimal gelistet.

Danach: `npx vp check --fix`, `npx vp test run`, `npx --no -- lernapps check`, dann committen. Die Unit-Tests lesen von
den Inhalten nur `saetze.yaml`, die Wortlisten, `zusammenhang.yaml`, `gliedsaetze-ersatz.yaml`, `konjunktiv-formen.yaml` und die
Textdateien; Datensätze für `Einordnen`, `Umbau`, `Finden` und `fest` sorgfältig von Hand prüfen.

## Rules learned from mistakes

- Richtig gelegte Karten, nach denen nicht gefragt war, dürfen nicht als falsch gelten (Modus `felder`, `klammer`).
- Bei Eigennamen als Akkusativ eindeutige Formen nehmen („ihren Opa“, nicht „ihre Oma“).
- Befehlssätze brauchen eigene Karten („dein Zimmer“ statt „sein Zimmer“).
- `examples` mit `seed: 1`: eine nicht erreichbare Aufgabennummer lässt den Browsertest scheitern.
- Einstieg und Übung brauchen getrennte Datensätze, und die Vorräte groß genug, damit sich Sätze nicht schnell
  wiederholen.
- Kommas, die nach dem Amtlichen Regelwerk freigestellt sind, muss `Umbau` in beiden Fassungen annehmen (`auch`).

## Feinheiten bei Rückmeldungen

- Einordnen: je Kategorie eine Meldung `ein.k.<Kategorie>` in `src/data/meldungen.yaml`; eine neue Kategorie braucht eine.
- Finden mit Fehlersuche: Prop `suche: fehler` (Hilfe und Meldung sprechen dann von „falsch“).
- Konjunktivformen regelmäßiger Verben: `schwach: true` (eigener Hinweis beim Konjunktiv II).
- Umbau: Braucht eine Reihenfolge in `auch` mehr Kommas als `ziel`, legt die Komponente weitere Kommakarten dazu.
- Finden-Daten: Ein Test prüft, dass `gesucht` und `fehler.teil` auf vorhandene Teile zeigen.
