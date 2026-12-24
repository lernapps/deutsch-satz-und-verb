// K-04 Satzglied-Karten, Modus `erweitern` (Erweiterungsprobe). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzKartenErweitern.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Karten und eine neue Karte (eine Angabe der Zeit oder des Ortes). Das Kind legt sie an eine
// Stelle. Antwort: [Stelle] (0 = vor der ersten Karte, n = hinter der letzten). check (K-04): Die Stelle ist erlaubt.
// Erlaubt im Aussagesatz: jede Stelle hinter dem Pfosten, auch ganz am Ende. Nicht erlaubt: vor dem Pfosten (dort steht
// schon eine Karte). Ganz am Ende war zuerst verboten; „Ein Freund kauft dem Kind das Bild bald.“ ist aber richtig.
// Prop `mehrteilig` (trennbar, perfekt, beide): Das Prädikat hat einen Rest am Satzende; hinter ihm ist kein Platz
// („Der Opa hat dem Kind heute ein Eis gekauft.“, nicht „… gekauft heute.“). Die neue Karte ist eine Zeit- oder
// Ortsangabe (Fund der Fable-Prüfung: nicht immer dieselben Stellen, nicht immer ein Zeitadverb).
import { type Satz, zufall } from "./Satzbaukasten.ts";
import { mehrteiligVon } from "./SatzKartenRolle.ts";
import { lexikon } from "./Wortarten.ts";
import {
  einheitenAus,
  endeVon,
  genDatMehrdeutig,
  type Grundaufgabe,
  karteText,
  nomAkkMehrdeutig,
  type Props,
  satzDerAufgabe,
  satzText,
  t,
} from "./SatzKartenKern.ts";

export interface Aufgabe extends Grundaufgabe {
  modus: "erweitern";
  /** Die neue Karte. */
  neu: string;
  /** Erlaubte Stellen (0 bis Anzahl der Karten). */
  erlaubt: number[];
  /** Stelle des Pfostens unter den Karten. */
  pfostenKarte: number;
  /** Stelle des Rests des Prädikats unter den Karten, oder -1. */
  restKarte: number;
}
export type Antwort = number[];

export function generate(seed: number, d: Props & { mehrteilig?: string | undefined }): Aufgabe {
  const art = d.mehrteilig ?? "";
  const lex = lexikon(d);
  const mehr = (s: Satz) => (art ? mehrteiligVon(s, art, seed, lex) : s);
  let satz = satzDerAufgabe(seed, d, (s) => {
    if (art && mehr(s) === undefined) return false;
    const t0 = s.teilsaetze[0];
    if (!t0 || s.teilsaetze.length !== 1 || nomAkkMehrdeutig(s) || genDatMehrdeutig(s)) return false;
    const p = t0.karten.findIndex((ki) => s.karten[ki]?.woerter.includes(t0.finit));
    // hinter dem Pfosten mindestens zwei Karten, damit es mehr als eine erlaubte Stelle gibt
    return p === 1 && t0.karten.length - p - 1 >= 2 && !t0.karten.some((ki) => s.karten[ki]?.rolle === "adverbiale");
  });
  satz = mehr(satz) ?? satz;
  const g = einheitenAus(satz, "karte");
  const z = zufall(seed * 2654435761 + 5);
  // die neue Karte: ein Adverb der Zeit oder des Ortes
  const arten = ["zeit", "ort"];
  const adv = d.adverbien.filter((a) => arten.includes(a.art) && !["leider", "gern"].includes(a.id));
  const neu = z.wahl(adv)?.wort ?? "heute";
  const n = g.karten.length;
  const pfostenKarte = g.karten.findIndex((k) => k.einheiten.includes(g.pfosten));
  const restKarte = g.karten.findIndex((k, i) => i !== pfostenKarte && k.rolle === "praedikat");
  const erlaubt: number[] = [];
  for (let s = pfostenKarte + 1; s <= (restKarte >= 0 ? restKarte : n); s++) erlaubt.push(s);
  const auftrag = t(d, "sk.auftrag.erweitern", { neu, pfosten: g.einheiten[g.pfosten]?.text ?? "" });
  return {
    modus: "erweitern",
    einheit: "karte",
    ...g,
    ende: endeVon(satz),
    auftrag,
    absurd: satz.absurd,
    neu,
    erlaubt,
    pfostenKarte,
    restKarte,
  };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.length === 1 && typeof a[0] === "number" && a[0] >= 0 && a[0] <= task.karten.length;

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && task.erlaubt.includes(answer[0] ?? -1);

export const solution = (task: Aufgabe): Antwort => [task.erlaubt[0] ?? task.pfostenKarte + 1];
/** Typischer Fehler: die neue Karte vor den Pfosten gelegt, zu der Karte, die schon dort steht. */
export const wrong = (_task: Aufgabe): Antwort => [0];

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  if (task.restKarte >= 0 && (answer[0] ?? 0) > task.restKarte)
    return t(d, "sk.erweitern.rest", { rest: karteText(task, task.restKarte), pfosten });
  return t(d, "sk.erweitern.vorfeld", { pfosten, erste: karteText(task, 0), neu: task.neu });
}

/** Der Satz mit der neuen Karte an Stelle `s`. */
export function mitNeu(task: Aufgabe, s: number): string {
  const teile = task.karten.map((_, i) => karteText(task, i));
  teile.splice(s, 0, task.neu);
  const text = teile.join(" ") + task.ende;
  // Groß am Anfang; die alte erste Karte ist schon klein, außer sie beginnt mit einem Nomen
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(
      task,
      task.einheiten.map((_, i) => i),
    )}“`,
    solution: `Zum Beispiel: „${mitNeu(task, solution(task)[0] ?? 0)}“ „${task.neu}“ passt hinter den Pfosten${task.restKarte >= 0 ? ` und vor den Rest des Prädikats „${karteText(task, task.restKarte)}“` : ""}, nicht davor.`,
  };
}

export const show = (answer: Antwort, task: Aufgabe) => mitNeu(task, answer[0] ?? 0);

export const template = (d: Props) =>
  `Satz: „{Satz}“. ${t(d, "sk.auftrag.erweitern", { neu: "{Neu}", pfosten: "{Pfosten}" })}`;
export const params = (task: Aufgabe) => ({
  Satz: satzText(
    task,
    task.einheiten.map((_, i) => i),
  ),
  Neu: task.neu,
  Pfosten: task.einheiten[task.pfosten]?.text ?? "",
});
/** Je Fehler aus `about.mistakes`: zwei Satzglieder vor dem Pfosten (1). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  m[1] = wrong(task);
  return m;
}
