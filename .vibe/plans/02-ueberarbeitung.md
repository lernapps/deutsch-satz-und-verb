---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 1 }
---

# Increment: ueberarbeitung

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-26. Explore, Plan, Code, Commit.*

## Goal

Jede Inhaltsseite sagt, wozu sie da ist, führt über einen Fund zu einer zusammenhängenden Erklärung, und jedes Kapitel endet mit einer konkreten offenen Aufgabe (Nachtrag 7 der Epic-Regeln).

## Key decisions

- Umbau von 21 Inhaltsseiten; die 6 Wiederholungen bekommen nur einen Satz Wozu.
- Kompetenzen, Daten, Komponenten und Quellen bleiben; keine neuen Fachfakten, alle neuen Texte sind ausgedacht.
- Branch `ueberarbeitung` statt `increment/…` (Auftrag der Orchestrator-Sitzung).
- PR #2 (lernapps-updater, nur Skills) wird nicht übernommen; er kann getrennt gemergt werden.

## Notes

Bestand (27 Seiten): Anschluss und Wozu fehlen fast überall; jede Inhaltsseite hat eine eigene Box „Worauf du achten musst“, die die Erklärung wiederholt; die Einstiege sind oft Etiketten raten vor der Erklärung; 6 offene Aufgaben ohne Adressat oder Material oder mit Form-Checkliste; richtige Option in 23 von 58 Einfachfragen allein die längste, nur 7-mal an dritter Stelle.

Aufbau je Seite (Vorbild `deutsch-sprache-und-wirkung`, `src/wandel/`):
1. Erster Absatz: Anschluss an die vorige Seite und ein Satz Wozu an einer Lage aus dem Leben.
2. Abschnitt Fund: ein abgedrucktes Material (Nachricht, Zettel, Szene) und eine Frage, an der man etwas bemerkt.
3. Abschnitt Erklärung: ein Fließtext, der diesen Fund erklärt, ein fett gesetzter Merksatz, Definitionskarte nur für neue Fachwörter. Die Merke-Box entfällt, eine Tabelle bleibt nur, wenn sie selbst die Erklärung ist.
4. Üben: zuerst eine Begründen-Frage, dann die vorhandenen Werkzeuge; Einstiegs-Datensätze werden leichte erste Runde.

Kategorien: Bei Modalverben liegt „Vermutung“ nicht auf einer Ebene mit Fähigkeit, Erlaubnis, Zwang, Auftrag, Wunsch. Sie fliegt aus dieser Zuordnung und bleibt bei „Wie sicher?“. Die übrigen Zuordnungen sind sauber.

Offene Aufgaben (je Kapitelende, ausgedacht, Checkliste mit Inhalt, Musterlösung):
1. Feldermodell: Nachricht an den Trainer mit „weil ich habe“ und zwei Karten im Vorfeld; neu schreiben, so dass die Antwort auf die Frage des Trainers vorn steht, und begründen.
2. Gliedsätze: Aushang im Amtsstil („Bei Regen…“, „Wegen…“, „Nach…“) für neue Mitschüler in Gliedsätze umschreiben, Bedeutung nennen.
3. Gruppen: Entwurf eines Freundes für die Schülerzeitung mit zwei missverständlichen und einer richtigen Gruppe; entscheiden, was bleibt, und begründen.
4. Textzusammenhang: Nachricht an Opa mit unklarem „sie“ und falschem Verknüpfungswort; Notizzettel sagt, was wirklich war.
5. Passiv: Brief an den Hausmeister über eine zerbrochene Scheibe, lauter Passiv; entscheiden, wo Aktiv nötig ist und wo Passiv passt.
6. Konjunktiv: Mitschrift eines Interviews; Bericht eine Woche später in indirekter Rede und eine höfliche Bitte.

Sonst: Ein Test prüft über alle Einfachfragen, dass die richtige Option nicht systematisch die längste ist und die Stellen verteilt sind.

Quellen: unverändert (`src/app.yaml`). Ungeprüft bleiben die im Plan 01 genannten Punkte (Lehrpläne am Original, Regelwerk nur teilweise).

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] (skipped: Auftrag steht in Issue 1492, Nachtrag 7 und der Nachricht der Orchestrator-Sitzung) Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] (skipped: keine neuen Fakten oder Kompetenzen) Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Art von Inhalt, nur ein neuer Seitenaufbau) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Ja zu Recherche und Plan. (Orchestrator) 'Vermutung' bei 'Wie sicher?' lassen ist eine saubere Ordnung. Aufgabe 6: Checkliste nennt, wo Konjunktiv I steht und wo er mit dem Indikativ zusammenfällt und der Konjunktiv II nötig ist, mit Beispiel aus der Mitschrift. Weiter bis Fertig ohne Zwischenstopp.

### Answers

<!-- The creator's answers, in their words, one bullet each. -->

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] (skipped: keine neue Komponente oder Aufgabenart) Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Ja zu Recherche und Plan. Weiter bis Fertig ohne Zwischenstopp.

### Content method

Muster und Komponenten des Inhaltsleitfadens, unverändert; neu ist nur der Seitenaufbau oben. Arbeitsschritte: Musterseite `felder/klammer`, dann je Kapitel eine Scheibe (ich selbst, ohne parallele Schreiber), Test, Inhaltsleitfaden, Prüfer (Fable zuletzt).
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch heisst ueberarbeitung (Auftrag), schon angelegt) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] (skipped: PR 2 mit dem Update bleibt laut Orchestrator unberuehrt) Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite felder/klammer nach dem neuen Aufbau umbauen
- [x] Kapitel 1 und 2 umbauen
- [x] Kapitel 3 und 4 umbauen
- [x] Kapitel 5 und 6 umbauen, Wiederholungen mit Wozu-Satz
- [x] Test gegen längste und immer gleich stehende richtige Option
<!-- tasks: slices (5 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] Do the learner check of skill `lernapps-learner-check` on each new or changed chapter or round, with its
      whole-app brief. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Weiter bis „Fertig“ ohne Zwischenstopp. (Orchestrator, vorab mit dem Ja zum Plan; die Musterseite wurde nicht einzeln gezeigt)
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Verweise in den Selbsteinschätzungen unverändert und gültig) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: Gemergt (PR #4). (Orchestrator, mit dem stehenden Ja des Creators: „guck Dir die PRs an und merge, wenn es für Dich schlüssig ist“)
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: Katalogeintrag unverändert) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: nie auf main pushen: Plan geht als kleiner PR) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: Katalogeintrag unverändert) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [x] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
      Creator: Gemergt (PR #4). Leg noch Checkpoint und Rückschau als kleinen PR an, dann bist du fertig. Danke.
- [x] (skipped: nie auf main pushen: Plan geht als kleiner PR) If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

### Phases reached

Commit, veröffentlicht. Bestätigt: Recherche und Plan, Veröffentlichen. Die Musterseite wurde nicht einzeln gezeigt (Vorgabe: ohne Zwischenstopp).

### Creator turns after the plan

Alle Antworten kamen von der Orchestrator-Sitzung: nach einem Nutzungslimit weitermachen; drei Nachbesserungen nach „Fertig“ (Signalwörter, früher Konjunktiv II, leichte Schlussübungen); Merge und dieser Abschluss.

### Where I had to guess

- „Vermutung“ aus der Modalbedeutung genommen (bestätigt).
- Offene Aufgaben: Lagen, Personen und Material ausgedacht.
- Die ersten, leichten Zuordnungsrunden behalten Einleitungs- und Modalwort als Stufe davor.
- Die nach dem Blind-Durchgang geschärften Lückensätze und Grenzfälle wurden nicht erneut gegengelesen.
- Offen gelassen: „anstatt … zu“ fehlt bei den umbaubaren Sätzen; Modalverben fehlen in der offenen Aufgabe von Kapitel 6; einzelne du-Formen wirken künstlich.
