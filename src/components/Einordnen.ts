// Einordnen (neu in lernapps/deutsch-satz-und-verb): ein Satz mit einer markierten Stelle, eine Frage, immer dieselben
// Kategorien als Knöpfe. Die Sätze stehen als Datensätze in src/data/. `generate` wählt zuerst die Kategorie, dann den
// Satz: So ist jede Kategorie gleich oft richtig.
import { zufall } from "./Satzbaukasten.ts";
import { t } from "./SatzKartenKern.ts";

export interface Satz {
  id: string;
  /** Teilmenge der Datensätze, die ein Block zeigt (Prop `art`). */
  art?: string | undefined;
  satz: string;
  /** Die markierte Stelle, ein Teil von `satz`. */
  stelle: string;
  /** Die richtige Kategorie, wörtlich eine aus `kategorien`. */
  loesung: string;
  /** Die Probe als Frage; sie verrät die Lösung nicht. */
  hinweis: string;
}
export interface Props {
  seed?: number | undefined;
  saetze: Satz[];
  kategorien: string[];
  frage: string;
  art?: string | undefined;
  /** Eine eigene Folge von Sätzen für diesen Block. */
  runde?: number | undefined;
  texte: { id: string; text: string }[];
}
export interface Aufgabe {
  satz: string;
  vor: string;
  stelle: string;
  nach: string;
  frage: string;
  kategorien: string[];
  loesung: string;
  hinweis: string;
}
export type Antwort = string;

export function generate(seed: number, d: Props): Aufgabe {
  const z = zufall(seed * 6151 + (d.runde ?? 0) * 977 + 11);
  const alle = d.saetze.filter((s) => d.art === undefined || s.art === d.art);
  const vorhanden = d.kategorien.filter((k) => alle.some((s) => s.loesung === k));
  const kategorie = z.wahl(vorhanden);
  const s = z.wahl(alle.filter((x) => x.loesung === kategorie));
  const i = s.satz.indexOf(s.stelle);
  return {
    satz: s.satz,
    vor: s.satz.slice(0, Math.max(i, 0)),
    stelle: s.stelle,
    nach: i < 0 ? "" : s.satz.slice(i + s.stelle.length),
    frage: d.frage,
    kategorien: d.kategorien,
    loesung: s.loesung,
    hinweis: s.hinweis,
  };
}

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean => answer === task.loesung;
export const solution = (task: Aufgabe): Antwort => task.loesung;
export const wrong = (task: Aufgabe): Antwort => task.kategorien.find((k) => k !== task.loesung) ?? "";
// Je gewählter Kategorie eine eigene Frage (`ein.k.<Kategorie>`), davor die Probe des Satzes.
export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (answer === undefined || check(task, answer)) return undefined;
  const eigene = d.texte.find((x) => x.id === `ein.k.${answer}`)?.text;
  return eigene ? `${eigene} ${task.hinweis}` : task.hinweis;
}
export const unanswered = (d: Props, _lang?: string) => t(d, "ein.unanswered");

const markiert = (task: Aufgabe) => `${task.vor}**${task.stelle}**${task.nach}`;
export const describe = (task: Aufgabe, d: Props, _lang?: string) => ({
  task: `${task.frage}\n\n${markiert(task)}\n\n${task.kategorien.join(" · ")}`,
  solution: t(d, "ein.loesung", { loesung: task.loesung }),
});
export const show = (answer: Antwort, _task: Aufgabe, _d: Props, _lang?: string) => answer;
export const template = (_d: Props, _lang?: string) => "{Frage} Satz: „{Satz}“, markiert: „{Stelle}“";
export const params = (task: Aufgabe, _d?: Props, _lang?: string) => ({
  Frage: task.frage,
  Satz: task.satz,
  Stelle: task.stelle,
});
export const mistakes = (task: Aufgabe, _d?: Props): (Antwort | undefined)[] => [wrong(task)];

export const about = {
  task: "Ein Satz hat eine markierte Stelle. Das Kind wählt die passende Kategorie und drückt „Prüfen“.",
  answer: "Die gewählte Kategorie.",
  correct: "Genau die Kategorie, die zur markierten Stelle passt.",
  mistakes: ["Eine andere Kategorie gewählt."],
};
