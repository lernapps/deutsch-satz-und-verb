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

Die Sätze „Ich kann …“ sind eigene Formulierungen; die Namen kommen von der Karte.

- Feldermodell (`felder`): Ich kann Sätze in Vorfeld, Klammern, Mittelfeld und Nachfeld einteilen.
  Seiten `klammer`, `vorfeld-mittelfeld`, `nebensatz`.
- Adverbialsätze (`gliedsaetze`): Ich kann Bedeutung und Frage eines Adverbialsatzes bestimmen und ihn umformen.
  Seiten `adverbialsaetze`, `adverbiale-umformen`.
- Subjekt- und Objektsatz (`gliedsaetze`): Ich kann erkennen, welches Satzglied ein Nebensatz ersetzt.
  Seiten `subjekt-objektsatz`, `satzglied-umformen`.
- Infinitiv- und Partizipgruppen (`gruppen`): Ich kann Gruppen erkennen und in Nebensätze umbauen und zurück.
  Seiten `infinitivgruppen`, `partizipgruppen`.
- Textzusammenhang (`zusammenhang`): Ich kann Bezüge finden, Sätze passend verknüpfen und unklare Bezüge verbessern.
  Seiten `verweiswoerter`, `verknuepfen`, `klarer-bezug`.
- Aktiv und Passiv (`passiv`): Ich kann Sätze umbauen, Zeitformen erkennen und sagen, was das Passiv verschweigt.
  Seiten `umbauen`, `zeitformen`, `gebrauch`.
- Modalverben (`konjunktiv/modalverben`): Ich kann Bedeutung und Sicherheit von Modalverben unterscheiden.
- Konjunktiv II (`konjunktiv-bilden`, `wunsch-bedingung-bitte`): Ich kann Formen bilden und Wunsch, Bedingung, Bitte
  ausdrücken.
- Indirekte Rede (`indirekte-rede`, `rede-anpassen`): Ich kann wiedergeben, was jemand gesagt hat.

Die Übungen je Seite stehen mit ihren ids in den Seitendateien `src/<kapitel>/<seite>.yaml`.

## Content structure

- Kapitelordner: `felder`, `gliedsaetze`, `gruppen`, `zusammenhang`, `passiv`, `konjunktiv` (`src/app.yaml`).
- Jedes Kapitel: `wiederholung` (recap, ein bis zwei Fragen), dann die Seiten, `selfAssessment` in `chapter.yaml`.
- Jede Seite: `scope`, Abschnitte `einstieg` (Aufgabe am Werkzeug vor der Erklärung), `erklaerung`, `merke`, `uebung`.
- Kapitelende: letzte Kartenrunde mischt alles, dann eine `open-task` mit Checkliste und Musterlösung und `rueckblick`.

## Terminology

„du“, Einfache Sprache, Fachwörter beim ersten Auftreten erklärt. KMK-Begriffe: Nomen (nicht Substantiv), Verb,
Satzglied, Hauptsatz, Nebensatz, Prädikat, Subjekt, Objekt, adverbiale Bestimmung. Feldermodell: Vorfeld, linke
Klammer, Mittelfeld, rechte Klammer, Nachfeld. Rechtschreibung nach dem Amtlichen Regelwerk.

## Exercise patterns

- Karten in Felder legen: `SatzKarten` `modus: felder`, `variante` klammer, alle, leer, nebensatz, gefuege, gemischt.
  Daten `src/data/saetze.yaml`. Beispiel: `felder/klammer`, `klammer-ueben`.
- Ersatzprobe: `SatzKarten` `modus: gliedsatz`. Daten `src/data/gliedsaetze-ersatz.yaml`.
- Einordnen (markierte Stelle, feste Kategorien): `Einordnen`; Daten `*-einordnen.yaml`, `passiv.yaml`.
- Umbau (Karten in eine Zeile legen, Ablenker bleiben übrig): `Umbau`; Daten `*-umbau.yaml`; alle richtigen
  Reihenfolgen stehen in `auch`. `klammer` nennt die Verbkarten (Meldung zur Satzklammer), `fehler` eigene Meldungen
  zu Ablenkern.
- Teile antippen: `Finden` (`teile`, `gesucht`, Knopf „Nichts davon“ mit `keine: true`).
- Eigene Sätze in Felder legen: `SatzKarten` `modus: felder`, `variante: fest`, Prop `feste`.
- Textzusammenhang: `Textfaden` (`modus` bezug, wahl, luecken mit 3–4 Lücken); Daten `zusammenhang.yaml`.
- Konjunktivprobe: `WortProbe` `probe: konjunktiv`; Daten `konjunktiv-formen.yaml`.
- Fragen: jede mit `info` je Option und `explanation`; jede Seite hat eine Frage nach der Wirkung (Deuten).
- Regeln: Ohne die Seite nicht lösbar; gleich viele Optionen; Ablenker sind echte Fehler aus demselben Satz; keine
  Rückmeldung und keine Karte verrät die Lösung.

## Figures

Keine Bilder. Das Feldermodell steht als Tabelle, höchstens drei Spalten (passt auf 360 px).

## Sources

grammis (IDS) zur Felderstruktur und zu den Ersatzformen der indirekten Rede (nur Auszüge gelesen), Wiktionary für die
Konjunktivformen, Amtliches Regelwerk für Kommas (nur teilweise nachgeschlagen). Was ungeprüft ist, steht in den
„Notes“ des Plans.

## Adding a chapter or round

1. Baustein auf der Karte suchen, „Ich kann …“ oben ergänzen.
2. Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten nach „Content structure“; in `src/app.yaml` eintragen,
   `scope` dort und je Seite.
3. Sätze als Datensätze in `src/data/<kapitel>-….yaml`, jeden selbst prüfen; Übungen nach „Exercise patterns“.
4. 1 bis 3 ihrer Übungen in `selfAssessment` aufnehmen, wie Skill `lernapps-explainer-self-assessment` sagt.
5. `npx vp check --fix`, `npx vp test run`, `npx --no -- lernapps check`, dann committen.

## Rules learned from mistakes

- Richtig gelegte Karten, nach denen nicht gefragt war, dürfen nicht als falsch gelten (Modus `felder`, `klammer`).
- Bei Eigennamen als Akkusativ eindeutige Formen nehmen („ihren Opa“, nicht „ihre Oma“).
- Befehlssätze brauchen eigene Karten („dein Zimmer“ statt „sein Zimmer“).
- `examples` mit `seed: 1`: eine nicht erreichbare Aufgabennummer lässt den Browsertest scheitern.
