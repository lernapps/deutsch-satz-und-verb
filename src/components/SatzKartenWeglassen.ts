// K-04 Satzglied-Karten, Modus `weglassen` (Weglassprobe). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzKartenWeglassen.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Karten. Das Kind lässt Karten weg, bis der Satz gerade noch vollständig ist.
// Antwort: die Indizes der weggelassenen Karten. check (K-04): vergleicht mit den Pflichtangaben aus der Valenz. Ein
// freies Objekt („Der Igel isst einen Apfel.“, Valenz mit ?) darf bleiben oder weg; freie Adverbiale müssen weg.
import {
  einheitenAus,
  endeVon,
  genDatMehrdeutig,
  type Grundaufgabe,
  karteText,
  nomAkkMehrdeutig,
  type Props,
  satzDerAufgabe,
  satzMitGrenzen,
  satzText,
  t,
} from "./SatzKartenKern.ts";

export interface Aufgabe extends Grundaufgabe {
  modus: "weglassen";
  /** Karten, die weg müssen (freie Angaben). */
  weg: number[];
  /** Karten, die bleiben oder weg dürfen (freie Objekte). */
  frei: number[];
}
export type Antwort = number[];

export function generate(seed: number, d: Props): Aufgabe {
  const satz = satzDerAufgabe(seed, d, (s) => {
    const t0 = s.teilsaetze[0];
    if (!t0 || s.teilsaetze.length !== 1 || nomAkkMehrdeutig(s) || genDatMehrdeutig(s)) return false;
    const k = t0.karten.map((i) => s.karten[i]);
    // mindestens eine freie Angabe, die weg muss
    return k.some((x) => x && !x.pflicht && x.rolle === "adverbiale") && k.length >= 3;
  });
  const g = einheitenAus(satz, "karte");
  const weg: number[] = [];
  const frei: number[] = [];
  g.karten.forEach((k, i) => {
    if (k.pflicht || k.einheiten.includes(g.pfosten)) return;
    if (k.rolle === "objekt") frei.push(i);
    else weg.push(i);
  });
  const auftrag = t(d, "sk.auftrag.weglassen");
  return { modus: "weglassen", einheit: "karte", ...g, ende: endeVon(satz), auftrag, absurd: satz.absurd, weg, frei };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.every((x) => typeof x === "number" && x >= 0 && x < task.karten.length);

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  const a = new Set(answer);
  return task.weg.every((i) => a.has(i)) && [...a].every((i) => task.weg.includes(i) || task.frei.includes(i));
}

export const solution = (task: Aufgabe): Antwort => [...task.weg, ...task.frei].sort((a, b) => a - b);

/** Typischer Fehler: eine Pflichtkarte weggelassen, sonst eine freie Angabe stehen gelassen. */
export function wrong(task: Aufgabe): Antwort {
  const pflicht = task.karten.findIndex(
    (k, i) => !task.weg.includes(i) && !task.frei.includes(i) && !k.einheiten.includes(task.pfosten),
  );
  if (pflicht >= 0) return [...solution(task), pflicht].sort((a, b) => a - b);
  return task.weg.slice(1);
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const a = new Set(answer);
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  const zuviel = [...a].find((i) => !task.weg.includes(i) && !task.frei.includes(i));
  if (zuviel !== undefined) return t(d, "sk.weglassen.pflicht", { karte: karteText(task, zuviel), pfosten });
  const fehlt = task.weg.find((i) => !a.has(i));
  return t(d, "sk.weglassen.kann-weg", { karte: karteText(task, fehlt ?? 0), pfosten });
}

/**
 * Der Satz ohne die weggelassenen Karten. Fällt die Karte vor dem Pfosten weg, rückt die nächste Karte vor den Pfosten
 * („Eine Blume gehört dem Nachbarn.“), damit es ein Aussagesatz bleibt.
 */
export function ohne(task: Aufgabe, answer: Antwort): string {
  const bleibt = task.karten.map((_, i) => i).filter((k) => !answer.includes(k));
  const p = bleibt.findIndex((k) => task.karten[k]?.einheiten.includes(task.pfosten));
  if (p === 0 && bleibt.length > 1) bleibt.splice(0, 2, bleibt[1] ?? 0, bleibt[0] ?? 0);
  return satzText(
    task,
    bleibt.flatMap((k) => task.karten[k]?.einheiten ?? []),
  );
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  const loesung = solution(task);
  const frei =
    task.frei.length > 0 ? ` „${task.frei.map((i) => karteText(task, i)).join("“, „")}“ darf auch bleiben.` : "";
  return {
    task: `${task.auftrag}\n\nDie Karten: ${satzMitGrenzen(task)}`,
    solution: `„${ohne(task, loesung)}“ Weg können: „${loesung.map((i) => karteText(task, i)).join("“, „")}“.${frei}`,
  };
}

export const show = (answer: Antwort, task: Aufgabe) => ohne(task, answer);

export const template = (d: Props) => `Die Karten: {Karten}. ${t(d, "sk.auftrag.weglassen")}`;
export const params = (task: Aufgabe) => ({ Karten: satzMitGrenzen(task) });
/** Je Fehler aus `about.mistakes`: Pflichtkarte weg (4), freie Angabe stehen gelassen (5). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  const pflicht = task.karten.findIndex(
    (k, i) => !task.weg.includes(i) && !task.frei.includes(i) && !k.einheiten.includes(task.pfosten),
  );
  m[4] = pflicht >= 0 ? [...solution(task), pflicht].sort((a, b) => a - b) : undefined;
  m[5] = task.weg.length > 0 ? task.weg.slice(1).concat(task.frei) : undefined;
  return m;
}
