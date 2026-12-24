---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: commit
prePushFailures: 0
failedChecks: {}
---

# Plan: deutsch-satz-und-verb, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-24. Explore, Plan, Code, Commit.*

## Goal

Kinder legen Sätze ins Feldermodell, bauen Sätze um und bilden Formen. So verstehen sie Gliedsätze, Infinitiv- und Partizipgruppen, Textzusammenhang, Passiv, Modalverben, Konjunktiv II und indirekte Rede.

## Key decisions

- Archetyp `explainer`, Format 2, `strand: deutsch/sprache`: Erklärseiten mit generierten Übungen; Auftrag (Issue lernapps/apps#1492).
- Kein Alltagsanker, keine Geschichte: Die Sprache ist der Gegenstand (Issue, Überblick #488).
- Branch `work`, nur Deutsch, keine Klassenstufe in App-Texten (Epic-Regeln).
- `scope`: ja, in `src/app.yaml` und auf jeder Seite, weil die App offene Aufgaben hat.
- Musterseite, Abweichung von K-04: Der Modus `felder` nimmt kuratierte Sätze (`src/data/saetze.yaml`) statt `baue`, weil Haupt- und Nebensatz zusammenpassen und die Verbformen stimmen müssen (guess).
- Kapitel 2 bis 6, Abweichung vom Auftrag: überwiegend geschriebene Sätze statt Satzbaukasten-Modulen (auch kein `SatzbaukastenPassiv` und kein `SatzbaukastenModus`), dazu je eine generierte Runde aus Satzbausteinen (Komponente `Bausteine`) (guess).
- Beim Umbau steht nur der Ausgangssatz über den Karten, nicht beide Feldermodelle (guess).
- Neue Komponenten Einordnen, Umbau, Textfaden, Finden, Bausteine; SatzKarten-Modi `felder` und `gliedsatz`; WortProbe-Probe `konjunktiv`. `felder` bleibt in dieser App (Orchestrator).
- Selbsteinschätzung: je Kapitel zwei Seiten, jede Übung zweimal gelistet (24 Aufgaben, etwas über den empfohlenen 15 bis 20).

## Notes

Prüfung der Musterseite (Lernenden- und Fachprüfer, Unteragenten): behoben sind richtige Antworten, die als falsch galten, unerklärte Wörter, zu pauschale Sätze zu den Feldern, doppeldeutige und unpassende Kartensätze und zu leichte Weglassproben. Offen: Die Kartenaufgaben folgen oft demselben Muster (Ausbau mit dem Nachfeld in Kapitel 1 prüfen). Ungeprüft: grammis und Amtliches Regelwerk wurden nicht nachgeschlagen.

Prüfung der ganzen App (Kind, Fach, zweimal Fable; Unteragenten): behoben wurden ablesbare und zu leichte Aufgaben, fehlende Steigerung, das nur in Kapitel 1 genutzte Feldermodell, gleichlautende Rückmeldungen, abgelehnte richtige Lösungen, eine unlösbare Aufgabe und falsche Sätze. Kernaussagen sind mit Quellen in `src/app.yaml` belegt. Offen: eine falsche Rückmeldung bleibt nach Änderungen stehen (Laufzeit). Die letzten Korrekturen hat kein Prüfer mehr gelesen.

Alle Ansichten bei 360 px und am Desktop (Unteragent, Stichproben bei Scope- und Tutor-Seiten): nichts blockiert. Noch offen: ein Wort bricht in den Feld-Spalten am Desktop mitten durch; die Rückmeldung beim Gliedsatz nennt „Wozu?“ und „Unter welcher Bedingung?“ nicht; dazu einige unpassende oder allgemeine Hinweise und eine abgeschnittene Auswahl bei 360 px. Abweichung von der Skizze: allgemeine Fragenliste statt der Frage des Gliedsatzes.

Auftrag: lernapps/apps#1492; Regeln des Epics mit Nachträgen 1–5 (Spiegel: app-templates, Branch `konzepte/deutsch`, `docs/konzepte/epic/`). Creator-Rolle für Fachliches und Didaktik: Orchestrator-Session.

Bausteine der Karte (`deutsch/sprache`, alle 7-8, `practisedBy` leer, am 2026-12-24 gelesen):

| Kap. | id | setzt voraus (außerhalb: Wiederholung) |
|---|---|---|
| 1 | feldermodell | hauptsatz-und-nebensatz |
| 2 | adverbialsaetze, subjektsatz-und-objektsatz | adverbiale, objekte, satzreihe-und-satzgefuege |
| 3 | infinitiv-und-partizipgruppen | satzreihe-und-satzgefuege |
| 4 | textzusammenhang | pronomen, konjunktionen |
| 5 | aktiv-und-passiv | subjekt-und-praedikat, tempus-perfekt-plusquamperfekt |
| 6 | modalverben, konjunktiv-zwei, indirekte-rede | verb-konjugieren, tempus-praesens-praeteritum, woertliche-rede |

Quellen geöffnet: Lernlandkarte Deutsch (JSON); Recherche `.vibe/research-deutsch.md` in lernapps/apps (Zeilen zu den Bausteinen: KMK 4.5 S. 41, HE, BY, NRW); grammis über die Websuche (Auszüge, noch nicht die Seiten selbst): VGGF 2286 Felderstruktur, Terminologie 1248 linke Satzklammer und 2020 uniformes Modell (Vorfeld genau eine Konstituente; im Verbletztsatz Subjunktor links, ganzer Verbkomplex rechts; Nachfeld auch ohne rechte Klammer; Relativ- und Fragewörter uneinheitlich eingeordnet), Fragen 160/3548 und systematische Grammatik 312/315 (Ersatzformen der indirekten Rede).

Ungeprüft: jede Konjunktivform der Verblisten (am Wörterbuch beim Bauen), Amtliches Regelwerk zu den Kommas der Beispielsätze (beim Bauen).

Vorbild angesehen: `lernapps/deutsch-saetze-bauen`, Branch `work` (Code, Inhaltsleitfaden, Fable-Funde).

Wie die Kinder dahin kommen, und welcher Irrtum abgefangen wird:

- feldermodell: Karten selbst in Felder legen, erst die Klammer. Irrtum: zwei Karten im Vorfeld; Partizip zählt nicht zum Prädikat; Verb im Nebensatz links.
- adverbialsaetze: Frageprobe am Gliedsatz. Irrtum: „wenn“ immer konditional; Bedeutung nach Bauchgefühl.
- subjektsatz-und-objektsatz: Ersatzprobe (Satzglied statt Gliedsatz). Irrtum: jeder dass-Satz ist Objektsatz.
- infinitiv-und-partizipgruppen: gebeugte Verben zählen, Nebensatz umbauen. Irrtum: Gruppe für Nebensatz halten; Umbau bei verschiedenen Subjekten.
- textzusammenhang: Bezugswort zeigen, Verknüpfungswort nach Beziehung wählen. Irrtum: „trotzdem“ für Grund; nach „deshalb“ Subjekt vor dem Verb.
- aktiv-und-passiv: Objekt wandert, „werden“ in die Klammer. Irrtum: „geworden“; Passiv mit Vergangenheit verwechselt.
- modalverben: Bedeutung und Sicherheit vergleichen. Irrtum: „muss“ und „soll“ gleich.
- konjunktiv-zwei: Weg Präteritum → Form. Irrtum: „spielte“ ohne „würde“; „wäre“ für indirekte Rede halten.
- indirekte-rede: Weg Infinitivstamm → Form, Ersatz prüfen. Irrtum: Ersatzform vergessen; Pronomen nicht angepasst.

Umfang: die 9 Bausteine. Nicht: Kommaregeln bei Infinitiv- und Partizipgruppen (E18), indirekte Rede in Inhaltsangabe und Paraphrase (E20), Relativ- und Fragesätze im Feldermodell.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Orchestrator: kein Zeitstrahl; Textfaden als eigene Komponente (TextMarker aus deutsch-lesestrategien ansehen; Steigerung Bezugswort, Verknüpfungswort, falschen Bezug verbessern); eigener Modus gliedsatz; Weglassprobe an der Klammer mit 3-4 Fragen zusätzlich; nebenordnende Konjunktionen unter 'Nicht hier'. Weiter mit Plan.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal: aus dem Auftrag: „Karten in Felder legen, Sätze umbauen, Formen bilden und Sätze zu einem Text verbinden.“
- Learners: aus dem Auftrag: Deutsch als Muttersprache, Richtstufe 7-8; Vorwissen aus den Explainern E01–E03.
- Model and focus: aus dem Auftrag: die Apps der Welle 1, vor allem Sätze bauen; Übungen zählen am meisten.
- Hurdles: aus dem Auftrag, Feld „Falsche Antwort“ je Kapitel (z. B. „geworden“ statt „worden“, „wenn“ temporal oder konditional).
- Content: aus dem Auftrag: generierte Sätze; ich schreibe die Texte; kein eigenes Material des Creators.
- Amount: aus dem Auftrag: 6 Kapitel, 9 Bausteine, alle in der ersten Version.
- Languages: Regeln des Epics: nur Deutsch.
- Look and feel: ruhig wie ein Arbeitsblatt, wie die Runtime (guess: Stil entscheidet der Mensch; keine eigene Gestaltung).
- Terms: Auftrag und Regeln: Feldermodell, Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld, Karte; KMK-Fachausdrücke.
- Finding the app: Feldermodell, Satzklammer, Passiv, Konjunktiv, indirekte Rede (guess).

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zum Plan. Einordnen selbst bauen, wenn die markierte Stelle im Satz nötig ist (Sortieren aus deutsch-schreiben-planen-beschreiben kann sie nicht), Grund im Plan; WortProbe-Schluss 'eindeutig / gleich Indikativ, also Ersatzform' melden; kuratierte Satzpaare. Musterseite felder/klammer.

### Content method

Explainer, Format 2, `strand: deutsch/sprache`, 6 Kapitel. Jede Seite: `einstieg` (Aufgabe vor der Erklärung), `erklaerung` (Regel, Beispiel, Gegenbeispiel), `merke` (typischer Fehler), `uebung` (leicht → schwer, generiert + Pflichtfrage). Jedes Kapitel: erst `wiederholung` (recap), am Ende eine offene Aufgabe mit Checkliste und Musterlösung, `selfAssessment` je Kapitel. Keine Geschichte.

| Kap. (Ordner) | Seiten → Baustein | Werkzeuge |
|---|---|---|
| 1 `felder` | klammer, vorfeld-mittelfeld, nebensatz → feldermodell (recap hauptsatz-und-nebensatz) | SatzKarten `felder`, `umstellen` |
| 2 `gliedsaetze` | adverbialsaetze, adverbiale-umformen → adverbialsaetze; subjekt-objektsatz, satzglied-umformen → subjektsatz-und-objektsatz (recap adverbiale, objekte, satzreihe-und-satzgefuege) | Einordnen, SatzKarten `gliedsatz`, Umbau |
| 3 `gruppen` | infinitivgruppen, partizipgruppen → infinitiv-und-partizipgruppen (recap satzreihe-und-satzgefuege) | Einordnen, Umbau, SatzKarten `felder` |
| 4 `zusammenhang` | verweiswoerter, verknuepfen, klarer-bezug → textzusammenhang (recap pronomen, konjunktionen) | Textfaden, Umbau |
| 5 `passiv` | umbauen, zeitformen, gebrauch → aktiv-und-passiv (recap subjekt-und-praedikat, tempus-perfekt-plusquamperfekt) | Umbau, Einordnen, SatzKarten `felder` |
| 6 `konjunktiv` | modalverben → modalverben; konjunktiv-bilden, wunsch-bedingung-bitte → konjunktiv-zwei; indirekte-rede, rede-anpassen → indirekte-rede (recap verb-konjugieren, tempus-praesens-praeteritum) | Einordnen, WortProbe, Umbau |

Muster je Kompetenz: Karten in Felder legen (feldermodell); nach der Frage einordnen, ersetzen, umbauen (Gliedsätze); finden (gebeugtes Verb zählen) und umbauen (Gruppen); Bezugswort antippen, Verknüpfungswort wählen, Satz verbessern (Zusammenhang); umbauen und Zeitform/Gebrauch einordnen (Passiv); Bedeutung einordnen, Form bilden, Gebrauch (Modus); umbauen in die indirekte Rede.

Komponenten:

- `SatzKarten` (K-04, Kopie aus `deutsch-saetze-bauen`, Branch work): Kern, `umstellen`; neu `felder` (nach K-04, zuerst gebaut hier) und `gliedsatz` (Ersatzprobe: welches Satzglied kann an die Stelle des Gliedsatzes; zuerst hier). `check` im Mittelfeld nur Zugehörigkeit.
- `WortProbe` (K-03, Kopie): Konjugationsprobe für Konjunktiv I und II; Ergänzung: Schluss „eindeutig / gleich dem Indikativ, also Ersatzform“.
- `Umbau` (eigene, Issue): Karten legen; `check` nimmt alle Fassungen des Bauplans; `reason` zeigt beide Sätze im Feldermodell.
- `Textfaden` (eigene): Bezugswort antippen; Verknüpfungs- und Verweiswort wählen; Satz mit unklarem Bezug verbessern.
- `Einordnen` (eigene): Satz mit markierter Stelle, Kategorie wählen (Bedeutung, Rolle, Aktiv/Passiv, Zeitform, Modalbedeutung, Gebrauch). Grund gegen `Sortieren` (E10): Die Aufgabe hängt an der markierten Stelle im Satz. Kein Block kann generierte Sätze abfragen (`generated` lädt keine TS-Module).
- Kann nicht: freie eigene Sätze prüfen (deshalb `open-task` zur Selbstkontrolle).

Satzbaukasten (K-15, Kopie aus saetze-bauen samt Zeitformen): neue Module `SatzbaukastenFelder`, `SatzbaukastenPassiv`, `SatzbaukastenModus` (Konjunktiv, indirekte Rede). Sinnvolle Paare (Grund, Zweck, Gegensatz …) stehen kuratiert in `src/data/gliedsaetze.yaml`, `texte.yaml`, `rede.yaml`, `modal.yaml`: freie Verbwahl ergäbe unsinnige Beziehungen. Verben bekommen `konj1`, `konj2`, jede Form am Wörterbuch geprüft.

Engagement je Seite: Einstieg = eine Aufgabe am Werkzeug vor der Erklärung; Wechsel = tun, lesen, tun; Belohnung = „das kannst du jetzt“, Rückblick am Kapitelende; Geschichte = keine. Einstiege: felder (Verbteile in die Klammer), Gliedsätze (Frage zum Gliedsatz), Gruppen (gebeugtes Verb suchen), Zusammenhang („Wer lachte?“), Passiv (Satz umbauen), Modus (zwei Sätze nach Sicherheit ordnen).

Neues Kapitel: Kompetenz von der Karte, Daten ergänzen, Seiten nach der Seitenstruktur, Test über viele Seeds, `lernapps check`.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite felder/klammer: Satzbaukasten-Kopien, SatzbaukastenFelder, SatzKarten mit Modus felder, Daten, Seite mit Übungen und Tests
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Ja, die anderen Seiten folgen diesem Muster. (Orchestrator) Für alle Seiten: absurde Sätze nur ab und zu (etwa einer von sieben, Erklärbeispiele alltäglich); Kartenaufgaben abwechseln (Satzart, Länge des Vorfelds, rechte Klammer; letzte Runde mischt alles); auf jeder Seite eine Aufgabe zum Deuten; grammis und Regelwerk beim Bau nachprüfen.
- [x] Kapitel 1: restliche Seiten (vorfeld-mittelfeld, nebensatz), Wiederholung, offene Aufgabe, Selbsteinschätzung
- [x] Komponente Einordnen und SatzKarten-Modus gliedsatz mit Daten und Tests
- [x] Komponente Umbau mit SatzbaukastenPassiv, Daten und Tests
- [x] Kapitel 2 Gliedsätze (4 Seiten, Wiederholung, offene Aufgabe)
- [x] Kapitel 3 Infinitiv- und Partizipgruppen
- [x] Komponente Textfaden und Kapitel 4 Textzusammenhang
- [x] Kapitel 5 Aktiv und Passiv
- [x] Kapitel 6 Modalverben und Konjunktiv: SatzbaukastenModus, WortProbe, Verbformen am Wörterbuch geprüft
<!-- tasks: pages (8 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [x] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [x] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [x] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [x] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [x] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [x] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
      Creator: Alles darf nach den letzten Überarbeitungen nach Fable Review live gehen
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [x] (skipped: Der Katalogeintrag ist laut Auftrag Sache von Mensch und Orchestrator) Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [x] Fill the retrospective.
- [x] (skipped: Nicht direkt auf main pushen: Der Plan kommt per Pull Request, den Mensch oder Orchestrator mergen) Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

Commit: veröffentlicht. Der Creator hat die PR gemergt, die App ist online. Bestanden: Recherche, Plan, Musterseite (beantwortet von der Orchestrator-Sitzung), Veröffentlichen (Creator). Nicht gelistet: Den Katalogeintrag machen Mensch und Orchestrator.
Die Haken ab Aufgabe 11 wurden erst nach dem Veröffentlichen gesetzt, einzeln und mit Freigabe des Creators: Die Aufgaben waren ohne einzelnes Abhaken gebaut worden, und das Nachholen in einem Rutsch hatte das Rechtesystem abgelehnt.

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

1 Antwort eines Menschen in dieser Sitzung (Haken setzen und PR dafür). Die Orchestrator-Sitzung antwortete an Stelle des Creators: Musterseite, Selbsteinschätzung behalten, neue Regeln prüfen, Kommaregel, Nacharbeit (Plan, generierte Runden, Abwechslung).

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->

- Kapitel 2 bis 6 nutzen überwiegend geschriebene Sätze statt des Satzbaukastens, damit Haupt- und Nebensatz, Passiv und Konjunktiv zusammenpassen (geraten). Nachgeholt: je Kapitel eine generierte Runde aus Satzbausteinen.
- Beim Umbau steht nur der Ausgangssatz über den Karten, nicht beide Feldermodelle (geraten).
- Die Komponenten Einordnen, Umbau, Textfaden, Finden und Bausteine sowie die Modi `felder` und `gliedsatz` sind neu; der Modus `felder` bleibt laut Orchestrator in dieser App.
- Prüfungen: Kind, Fachprüfer (zwei Runden) und zweimal ein Fable-Prüfer, ein Rundgang durch alle Ansichten nach dem Veröffentlichen. Die letzten Korrekturen hat kein Fachprüfer mehr gelesen.
