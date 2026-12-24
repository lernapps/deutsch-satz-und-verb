// K-04 Satzglied-Karten: die Logik von SatzKarten.vue, verteilt nach `modus`. Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKarten.ts), nach docs/konzepte/K-04-satzkarten.md im Branch
// konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft. Ein neuer Modus ist eine Datei
// SatzKarten<Modus>.ts mit generate, check, solution, wrong, reason, describe, show und eine Zeile in MODI.
// Props (mit dem Orchestrator entschieden, 2026-12-13): modus, einheit, rollen, plaene, Daten-Props, texte; den Satz
// baut generate aus dem Seed, weil ein YAML-Block keinen gebauten Satz übergeben kann.
import { t } from "./SatzKartenKern.ts";
import * as ersetzen from "./SatzKartenErsetzen.ts";
import * as attribut from "./SatzKartenAttribut.ts";
import * as bauen from "./SatzKartenBauen.ts";
import * as erweitern from "./SatzKartenErweitern.ts";
import * as felder from "./SatzKartenFelder.ts";
import * as gliedsatz from "./SatzKartenGliedsatz.ts";
import * as pfosten from "./SatzKartenPfosten.ts";
import * as rolle from "./SatzKartenRolle.ts";
import * as satzart from "./SatzKartenSatzart.ts";
import * as schneiden from "./SatzKartenSchneiden.ts";
import * as umstellen from "./SatzKartenUmstellen.ts";
import * as weglassen from "./SatzKartenWeglassen.ts";

import type { Props as KernProps } from "./SatzKartenKern.ts";

/** Die Props aller Modi: der Kern und die Props einzelner Modi. */
export interface Props extends KernProps {
  /** ersetzen: pronomen (Standard) oder fragewort. */
  ersatz?: string | undefined;
  /** satzart: erkennen (Standard) oder umbauen. */
  variante?: string | undefined;
  /** satzart: die Satzarten zur Wahl. */
  arten?: string[] | undefined;
  /** rolle, erweitern: mehrteiliges Prädikat (trennbar, perfekt, beide). */
  mehrteilig?: string | undefined;
  /** rolle: eine freie Angabe dazu (zeit-akk, art, beide). */
  angabe?: string | undefined;
  /** umstellen: karte (der Nebensatz eines Satzgefüges ist eine Karte des Hauptsatzes). */
  nebensatz?: string | undefined;
  /** attribut: ja setzt manchmal ein Präpositionalattribut an das Subjekt. */
  praep?: string | undefined;
  /** Eine eigene Folge von Sätzen je Block: verschiebt den Seed, damit zwei Blöcke nicht dieselben Sätze zeigen. */
  runde?: number | undefined;
  /** bauen (Satzgefüge): wo der Nebensatz stehen soll: vorn, mitte oder wechselnd (je Aufgabe); ohne: frei. */
  stelle?: string | undefined;
  /** felder: die Satzteile (src/data/saetze.yaml). */
  saetze?: felder.Satzteile[] | undefined;
  /** gliedsatz: die Ersatzproben (src/data/gliedsaetze-ersatz.yaml). */
  proben?: gliedsatz.Ersatzprobe[] | undefined;
  /** gliedsatz: nur Datensätze dieser Art (adverbial, subjekt, objekt). */
  art?: string | undefined;
  /** rolle, satzart: verdeckt zeigt den Pfosten erst nach „Prüfen“ (nur Anzeige). */
  pfosten?: string | undefined;
}
export type Task =
  | umstellen.Aufgabe
  | schneiden.Aufgabe
  | ersetzen.Aufgabe
  | weglassen.Aufgabe
  | erweitern.Aufgabe
  | satzart.Aufgabe
  | rolle.Aufgabe
  | pfosten.Aufgabe
  | bauen.Aufgabe
  | attribut.Aufgabe
  | felder.Aufgabe
  | gliedsatz.Aufgabe;
export type Answer = number[];

interface Modus {
  generate(seed: number, d: Props): Task;
  check(task: Task, answer: Answer | undefined): boolean;
  solution(task: Task): Answer;
  wrong(task: Task): Answer;
  reason(task: Task, answer: Answer | undefined, d: Props): string | undefined;
  describe(task: Task, d: Props): { task: string; solution: string };
  show(answer: Answer, task: Task, d: Props): string;
  template(d: Props): string;
  params(task: Task): Record<string, string>;
  mistakes(task: Task): (Answer | undefined)[];
}

const MODI: Record<string, Modus> = {
  umstellen: umstellen as unknown as Modus,
  schneiden: schneiden as unknown as Modus,
  ersetzen: ersetzen as unknown as Modus,
  weglassen: weglassen as unknown as Modus,
  erweitern: erweitern as unknown as Modus,
  satzart: satzart as unknown as Modus,
  rolle: rolle as unknown as Modus,
  pfosten: pfosten as unknown as Modus,
  bauen: bauen as unknown as Modus,
  attribut: attribut as unknown as Modus,
  felder: felder as unknown as Modus,
  gliedsatz: gliedsatz as unknown as Modus,
};

function modus(name: string): Modus {
  const m = MODI[name];
  if (!m) throw new Error(`SatzKarten: unbekannter Modus ${name}`);
  return m;
}

export const generate = (seed: number, props: Props): Task =>
  modus(props.modus).generate(seed + (props.runde ?? 0) * 100003, props);
export const check = (task: Task, answer: Answer | undefined): boolean => modus(task.modus).check(task, answer);
export const solution = (task: Task): Answer => modus(task.modus).solution(task);
export const wrong = (task: Task): Answer => modus(task.modus).wrong(task);
export const reason = (task: Task, answer: Answer | undefined, props: Props, _lang?: string) =>
  modus(task.modus).reason(task, answer, props);
export const unanswered = (props: Props, _lang?: string): string => t(props, `sk.unanswered.${props.modus}`);
export const describe = (task: Task, props: Props, _lang: string) => modus(task.modus).describe(task, props);
export const show = (answer: Answer, task: Task, props: Props, _lang: string) =>
  modus(task.modus).show(answer, task, props);

export const template = (props: Props, _lang: string) => modus(props.modus).template(props);
export const params = (task: Task, _props: Props, _lang: string) => modus(task.modus).params(task);
export const mistakes = (task: Task, _props: Props) => {
  const m = modus(task.modus).mistakes(task);
  return about.mistakes.map((_, i) => m[i]);
};

export const about = {
  task: "Ein generierter Satz liegt als Reihe von Wort- oder Satzglied-Karten da. Das gebeugte Verb ist ein fester Pfosten. Je nach Modus stellt das Kind Wörter um (Umstellprobe), setzt Grenzen zwischen die Satzglieder, ersetzt eine Karte durch ein Pronomen oder Fragewort (Ersatzprobe), lässt Karten weg (Weglassprobe) oder legt eine neue Karte an eine Stelle (Erweiterungsprobe) oder wählt das Satzglied, das an die Stelle eines Gliedsatzes treten kann. Danach drückt es „Prüfen“.",
  answer:
    "Umstellen: die neue Reihenfolge. Schneiden: die gesetzten Grenzen. Ersetzen: ein Angebot. Weglassen: die weggelassenen Karten. Erweitern: die Stelle der neuen Karte. Gliedsatz: ein Satzglied zur Wahl.",
  correct:
    "Umstellen: Vor dem Pfosten steht genau das gesuchte Satzglied, ganz; die übrigen Karten sind nicht zerrissen. Schneiden: genau die Grenzen der Satzglieder. Ersetzen: Das Angebot passt in Fall, Genus und Numerus. Weglassen: Alle freien Angaben sind weg, keine Karte, die das Verb braucht (ein freies Objekt darf bleiben oder weg). Erweitern: Die neue Karte steht irgendwo hinter dem Pfosten. Gliedsatz: das Satzglied mit derselben Rolle, das auf dieselbe Frage antwortet.",
  mistakes: [
    "Nur ein Wort eines Satzglieds nach vorn geholt, zum Beispiel das Nomen ohne seinen Artikel (die Karte ist zerrissen).",
    "Zwei Satzglieder vor dem Pfosten gelassen: Vor dem gebeugten Verb hat im Aussagesatz nur ein Satzglied Platz.",
    "Beim Schneiden eine Wortgruppe getrennt, die beim Umstellen zusammen wandert.",
    "Beim Ersetzen den Fall verwechselt, zum Beispiel „ihn“ statt „ihm“ oder „wen“ statt „wem“.",
    "Eine Karte weggelassen, die das Verb braucht: Der Satz ist dann nicht mehr vollständig.",
    "Eine freie Angabe (Zeit, Ort) stehen gelassen, obwohl der Satz ohne sie vollständig ist.",
    "Die Satzart nach dem Sinn oder nach dem Satzzeichen bestimmt, nicht nach der Stellung des Pfostens.",
    "Die erste Karte für das Subjekt gehalten, statt mit „Wer oder was?“ zu fragen.",
    "Nur einen Pfosten gefunden, obwohl der Satz zwei Teilsätze hat.",
    "Im Nebensatz den Pfosten an die zweite Stelle gelegt wie im Hauptsatz; er gehört ans Ende.",
    "Ein Attribut für ein eigenes Satzglied gehalten oder übersehen; es wandert immer mit seinem Nomen.",
    "Feldermodell: das Partizip oder den Infinitiv nicht in die rechte Klammer gelegt oder die Klammerteile vertauscht.",
    "Feldermodell: zwei Karten ins Vorfeld gelegt; vor dem gebeugten Verb hat nur eine Karte Platz.",
    "Feldermodell: im Nebensatz das gebeugte Verb an die linke Stelle gelegt; dort steht die Konjunktion.",
    "Ersatzprobe am Gliedsatz: ein Satzglied gewählt, das auf eine andere Frage antwortet, den falschen Fall hat oder etwas anderes sagt.",
  ],
};
