// Umbau (neu in lernapps/deutsch-satz-und-verb, lernapps/apps#1492): einen Satz nach Auftrag neu aus Karten bauen.
// Aufgaben als Datensätze in src/data/: Zielkarten in richtiger Reihenfolge, Ablenker, die übrig bleiben, und weitere
// richtige Reihenfolgen. `check` nimmt jede davon; die Meldung zeigt nur den Ausgangssatz, nie das Ziel.
import { zufall } from "./Satzbaukasten.ts";
import { t } from "./SatzKartenKern.ts";

export interface Umbauten {
  id: string;
  art?: string | undefined;
  ausgang: string;
  auftrag: string;
  /** Die Karten des Zielsatzes in Reihenfolge; das erste Wort klein, wenn es kein Nomen ist. */
  ziel: string[];
  /** Karten, die nicht gebraucht werden. */
  ablenker: string[];
  /** Weitere richtige Reihenfolgen, je als Kartenfolge. */
  auch?: string[][] | undefined;
  /** Satzzeichen am Ende, sonst „.“. */
  ende?: string | undefined;
  /** Wohin schauen? Verrät die Lösung nicht. */
  hinweis: string;
}
export interface Props {
  seed?: number | undefined;
  saetze: Umbauten[];
  art?: string | undefined;
  runde?: number | undefined;
  texte: { id: string; text: string }[];
}
export interface Aufgabe {
  ausgang: string;
  auftrag: string;
  /** Alle Karten, gemischt. */
  karten: string[];
  loesungen: string[][];
  ende: string;
  hinweis: string;
}
/** Die gelegten Karten als Indizes in `karten`. */
export type Antwort = number[];

// Ein Komma an einer Karte verriete, womit ein Teilsatz endet: Es wird eine eigene Karte, die das Kind legt.
const teile = (folge: string[]) =>
  folge.flatMap((k) => (k.length > 1 && k.endsWith(",") ? [k.slice(0, -1), ","] : [k]));

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
export const alsSatz = (karten: string[], ende: string) => gross(karten.join(" ").replaceAll(" ,", ",")) + ende;

export function generate(seed: number, d: Props): Aufgabe {
  const z = zufall(seed * 4447 + (d.runde ?? 0) * 613 + 5);
  const pool = d.saetze.filter((s) => d.art === undefined || s.art === d.art);
  const s = z.wahl(pool);
  const ziel = teile(s.ziel);
  const karten = [...ziel, ...teile(s.ablenker)];
  for (let i = karten.length - 1; i > 0; i--) {
    const j = z.ganz(i + 1);
    [karten[i], karten[j]] = [karten[j] as string, karten[i] as string];
  }
  // Nie schon fertig hinlegen.
  if (karten.join("|").startsWith(ziel.join("|"))) karten.reverse();
  return {
    ausgang: s.ausgang,
    auftrag: s.auftrag,
    karten,
    loesungen: [ziel, ...(s.auch ?? []).map(teile)],
    ende: s.ende ?? ".",
    hinweis: s.hinweis,
  };
}

const gelegt = (task: Aufgabe, answer: Antwort) => answer.map((i) => task.karten[i] ?? "");
export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  Array.isArray(answer) && task.loesungen.some((l) => l.join("|") === gelegt(task, answer).join("|"));

const indizes = (task: Aufgabe, folge: string[]): Antwort => {
  const frei = task.karten.map((k, i) => ({ k, i }));
  return folge.map(
    (w) =>
      frei.splice(
        Math.max(
          0,
          frei.findIndex((f) => f.k === w),
        ),
        1,
      )[0]?.i ?? 0,
  );
};
export const solution = (task: Aufgabe): Antwort => indizes(task, task.loesungen[0] ?? []);
/** Typischer Fehler: die letzte Karte steht vorn. */
export function wrong(task: Aufgabe): Antwort {
  const l = solution(task);
  const w = [...l.slice(-1), ...l.slice(0, -1)];
  return check(task, w) ? l.slice(1) : w;
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (!Array.isArray(answer) || check(task, answer)) return undefined;
  const ohne = (folge: string[]) => folge.filter((k) => k !== ",").join("|");
  if (task.loesungen.some((l) => ohne(l) === ohne(gelegt(task, answer)))) return t(d, "um.komma-fehlt");
  return `${task.hinweis} ${t(d, "um.ausgang", { satz: task.ausgang })}`;
}
export const unanswered = (d: Props, _lang?: string) => t(d, "um.unanswered");
export const describe = (task: Aufgabe, d: Props, _lang?: string) => ({
  task: `${task.auftrag}${task.karten.includes(",") ? ` ${t(d, "um.komma-hinweis")}` : ""}\n\n${t(d, "um.ausgang", { satz: task.ausgang })}\n\n${t(d, "um.karten", { karten: task.karten.join(" · ") })}`,
  solution: t(d, "um.loesung", { satz: task.loesungen.map((l) => alsSatz(l, task.ende)).join(" / ") }),
});
export const show = (answer: Antwort, task: Aufgabe, _d: Props, _lang?: string) =>
  alsSatz(gelegt(task, answer), task.ende);
export const template = (_d: Props, _lang?: string) => "{Auftrag} Satz: „{Satz}“ Karten: {Karten}";
export const params = (task: Aufgabe, _d?: Props, _lang?: string) => ({
  Auftrag: task.auftrag,
  Satz: task.ausgang,
  Karten: task.karten.join(" · "),
});
export const mistakes = (task: Aufgabe, _d?: Props): (Antwort | undefined)[] => [wrong(task)];

export const about = {
  task: "Das Kind baut einen Satz nach Auftrag neu: Es legt Karten in eine Zeile, manche bleiben übrig, und drückt „Prüfen“.",
  answer: "Die gelegten Karten in ihrer Reihenfolge.",
  correct: "Eine der richtigen Reihenfolgen mit genau den nötigen Karten.",
  mistakes: ["Karten in falscher Reihenfolge, zum Beispiel das gebeugte Verb an falscher Stelle."],
};
