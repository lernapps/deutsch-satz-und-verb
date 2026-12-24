// Finden (neu in lernapps/deutsch-satz-und-verb, lernapps/apps#1492): Ein Satz (oder Text) ist in Teile zerlegt; das
// Kind tippt alle Teile an, die zum Gesuchten gehören (Gruppe, Gliedsatz, Passivform). Nichts ist vormarkiert. Mit
// `keine` kann die richtige Antwort auch sein, dass es nichts zu finden gibt. Die Meldung nennt nur angetippte Teile.
import { zufall } from "./Satzbaukasten.ts";
import { t } from "./SatzKartenKern.ts";

export interface Suche {
  id: string;
  art?: string | undefined;
  /** Die Teile in Satzreihenfolge, so wie sie gezeigt werden (mit Satzzeichen). */
  teile: string[];
  /** Die Nummern der gesuchten Teile ab 0; leer: nichts davon (nur mit `keine`). */
  gesucht: number[];
  /** Was soll das Kind antippen? */
  auftrag: string;
  /** Die Probe; sie verrät die Lösung nicht. */
  hinweis: string;
  /** Eigene Meldungen, wenn ein bestimmtes falsches Teil angetippt ist. */
  fehler?: { teil: number; meldung: string }[] | undefined;
}
export interface Props {
  seed?: number | undefined;
  saetze: Suche[];
  art?: string | undefined;
  runde?: number | undefined;
  /** Zeigt den Knopf „Nichts davon“. */
  keine?: boolean | undefined;
  /** „fehler“: Gesucht ist, was falsch steht; Hilfe und Meldung sprechen dann davon. */
  suche?: "fehler" | undefined;
  texte: { id: string; text: string }[];
}
export interface Aufgabe {
  teile: string[];
  gesucht: number[];
  auftrag: string;
  hinweis: string;
  fehler: { teil: number; meldung: string }[];
}
/** Die angetippten Teile, aufsteigend; leer heißt „Nichts davon“. */
export type Antwort = number[];

/** Die Datensätze dieses Blocks; ohne `keine` nur solche, bei denen es etwas zu finden gibt. */
export const passende = (d: Props): Suche[] =>
  d.saetze.filter((s) => (d.art === undefined || s.art === d.art) && (d.keine || s.gesucht.length > 0));

export function generate(seed: number, d: Props): Aufgabe {
  const s = zufall(seed * 6151 + (d.runde ?? 0) * 977 + 11).wahl(passende(d));
  return {
    teile: s.teile,
    gesucht: [...s.gesucht].sort((a, b) => a - b),
    auftrag: s.auftrag,
    hinweis: s.hinweis,
    fehler: s.fehler ?? [],
  };
}

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  Array.isArray(answer) &&
  answer.length === task.gesucht.length &&
  new Set(answer).size === answer.length &&
  task.gesucht.every((i) => answer.includes(i));

export const solution = (task: Aufgabe): Antwort => [...task.gesucht];

/** Typischer Fehler: ein Teil zu viel; gehört alles dazu, eines zu wenig. */
export function wrong(task: Aufgabe): Antwort {
  const dazu = task.teile.findIndex((_, i) => !task.gesucht.includes(i));
  return dazu < 0 ? task.gesucht.slice(1) : [...task.gesucht, dazu].sort((a, b) => a - b);
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (!Array.isArray(answer) || check(task, answer)) return undefined;
  const mit = (id: string, werte: Record<string, string> = {}) => `${t(d, id, werte)} ${task.hinweis}`;
  if (answer.length === 0) return mit("fi.r.keine");
  const zuviel = answer.filter((i) => !task.gesucht.includes(i));
  if (zuviel.length === 0) return mit("fi.r.fehlt");
  const eigene = task.fehler.find((f) => zuviel.includes(f.teil));
  return (
    eigene?.meldung ??
    mit(d.suche === "fehler" ? "fi.r.richtig-so" : "fi.r.zuviel", { teil: task.teile[zuviel[0] as number] ?? "" })
  );
}
export const unanswered = (d: Props, _lang?: string) => t(d, "fi.unanswered");

export const show = (answer: Antwort, task: Aufgabe, d: Props, _lang?: string) =>
  answer.length === 0 ? t(d, "fi.keine") : answer.map((i) => task.teile[i] ?? "").join(" · ");

export const describe = (task: Aufgabe, d: Props, _lang?: string) => ({
  task: [
    task.auftrag,
    t(d, "fi.teile", { teile: task.teile.join(" · ") }),
    ...(d.keine ? [t(d, "fi.hilfe.keine")] : []),
  ].join("\n\n"),
  solution: t(d, "fi.loesung", { loesung: show(solution(task), task, d) }),
});

export const template = (_d: Props, _lang?: string) => "{Auftrag} Teile: {Teile}";
export const params = (task: Aufgabe, _d?: Props, _lang?: string) => ({
  Auftrag: task.auftrag,
  Teile: task.teile.join(" · "),
});
export const mistakes = (task: Aufgabe, _d?: Props): (Antwort | undefined)[] => [wrong(task)];

export const about = {
  task: "Ein Satz oder Text ist in Teile zerlegt. Das Kind tippt alle gesuchten Teile an und drückt „Prüfen“.",
  answer: "Die angetippten Teile, oder „Nichts davon“.",
  correct: "Genau die gesuchten Teile: keines zu viel, keines zu wenig.",
  mistakes: ["Ein Teil zu viel angetippt oder einen Teil des Gesuchten vergessen."],
};
