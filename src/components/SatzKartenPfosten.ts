// K-04 Satzglied-Karten, Modus `pfosten` (die gebeugten Verben finden und zählen). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKartenPfosten.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: ein Satz aus einem oder zwei Teilsätzen als Wortreihe; die Pfosten sind nicht hervorgehoben. Das Kind tippt
// jedes gebeugte Verb an. Antwort: die Indizes der gewählten Wörter. check: genau die gebeugten Verben aller Teilsätze.
// Zwei Pfosten heißen zwei Teilsätze; steht ein Pfosten am Ende, ist es ein Nebensatz.
// Prop `mehrteilig` (trennbar, perfekt, beide): Ein Satz aus einem Teilsatz bekommt einen Rest des Prädikats
// („hat … gespielt“, „holt … ab“); das nicht gebeugte Verb ist kein Pfosten (Fund der Fable-Prüfung).
import type { Satz } from "./Satzbaukasten.ts";
import { genDatMehrdeutig, type Props, satzDerAufgabe, t } from "./SatzKartenKern.ts";
import { mehrteiligVon } from "./SatzKartenRolle.ts";
import { lexikon } from "./Wortarten.ts";
import { type Gefuege, gefuege, nomAkkIrgendwo } from "./SatzKartenTeilsaetze.ts";

export interface Aufgabe extends Gefuege {
  modus: "pfosten";
  einheit: "wort";
  auftrag: string;
  absurd: boolean;
  /** Die Wörter des Prädikats, die keine Pfosten sind (Rest am Satzende). */
  rest: number[];
}
export type Antwort = number[];

export function generate(seed: number, d: Props & { mehrteilig?: string | undefined }): Aufgabe {
  const art = d.mehrteilig ?? "";
  const lex = lexikon(d);
  const mehr = (s: Satz) => (art && s.teilsaetze.length === 1 ? mehrteiligVon(s, art, seed, lex) : s);
  let satz = satzDerAufgabe(seed, d, (s) => !nomAkkIrgendwo(s) && !genDatMehrdeutig(s) && mehr(s) !== undefined);
  satz = mehr(satz) ?? satz;
  const g = gefuege(satz, "wort");
  const rest = g.einheiten
    .map((e, i) => ({ e, i }))
    .filter(({ e, i }) => !g.pfostenAlle.includes(i) && g.karten[e.karte]?.rolle === "praedikat")
    .map(({ i }) => i);
  return { modus: "pfosten", einheit: "wort", ...g, auftrag: t(d, "sk.auftrag.pfosten"), absurd: satz.absurd, rest };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.every((x) => typeof x === "number" && x >= 0 && x < task.einheiten.length);

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  const a = new Set(answer);
  return a.size === task.pfostenAlle.length && task.pfostenAlle.every((p) => a.has(p));
}
export const solution = (task: Aufgabe): Antwort => [...task.pfostenAlle];
/** Typischer Fehler: den Rest des Prädikats mitgetippt, sonst nur den ersten Pfosten gefunden. */
export const wrong = (task: Aufgabe): Antwort =>
  (task.rest ?? []).length > 0
    ? [...task.pfostenAlle, ...task.rest]
    : task.pfostenAlle.length > 1
      ? task.pfostenAlle.slice(0, 1)
      : [task.pfostenAlle[0] === 0 ? 1 : 0];

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const falsch = answer
    .filter((x) => !task.pfostenAlle.includes(x))
    .map((x) => task.einheiten[x]?.text.replace(",", "") ?? "");
  const rest = answer.filter((x) => (task.rest ?? []).includes(x));
  if (rest.length > 0 && rest.length === falsch.length)
    return t(d, "sk.pfosten.rest", {
      woerter: rest.map((x) => task.einheiten[x]?.text.replace(",", "") ?? "").join("“, „"),
    });
  if (falsch.length > 0) return t(d, "sk.pfosten.kein-verb", { woerter: falsch.join("“, „") });
  return t(d, "sk.pfosten.fehlt", { n: String(task.pfostenAlle.length - answer.length) });
}

const satzText = (task: Aufgabe) =>
  task.einheiten
    .map((e, i) => (i === 0 ? e.gross : e.text))
    .join(" ")
    .replace(/,$/, "") + task.ende;

export function describe(task: Aufgabe): { task: string; solution: string } {
  const p = task.pfostenAlle.map((i) => `„${task.einheiten[i]?.text.replace(",", "")}“`);
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(task)}“`,
    solution: `${p.length === 1 ? "Ein Pfosten" : `${p.length} Pfosten`}: ${p.join(", ")}.`,
  };
}
export const show = (answer: Antwort, task: Aufgabe) =>
  `Pfosten: ${answer.map((i) => task.einheiten[i]?.text.replace(",", "") ?? "").join(", ")}`;
export const template = (d: Props) => `Satz: „{Satz}“. ${t(d, "sk.auftrag.pfosten")}`;
export const params = (task: Aufgabe) => ({ Satz: satzText(task) });
/** Je Fehler aus `about.mistakes`: nur einen Pfosten gefunden (8). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  if (task.pfostenAlle.length > 1) m[8] = wrong(task);
  return m;
}
