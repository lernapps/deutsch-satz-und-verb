// Umbau (neu in lernapps/deutsch-satz-und-verb, lernapps/apps#1492): einen Satz nach Auftrag neu aus Karten bauen.
// Aufgaben als Datensätze in src/data/: Zielkarten in richtiger Reihenfolge, Ablenker, die übrig bleiben, und weitere
// richtige Reihenfolgen. `check` nimmt jede davon; die Meldung nennt den Fehlertyp, nie das Ziel.
import { type Bausteine, ziehen } from "./Bausteine.ts";
import { zufall } from "./Satzbaukasten.ts";
import { t } from "./SatzKartenKern.ts";

export interface Umbauten {
  id: string;
  art?: string | undefined;
  /** Macht den Datensatz zum Bauplan, siehe Bausteine.ts. */
  bausteine?: Bausteine | undefined;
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
  /** Die Verbkarten des Zielsatzes (ohne Komma): Steht eine davon falsch, nennt die Meldung die Satzklammer. */
  klammer?: string[] | undefined;
  /** Eigene Meldungen zu Ablenkern (statt „… brauchst du nicht“). */
  fehler?: { karte: string; meldung: string }[] | undefined;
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
  klammer: string[];
  fehler: { karte: string; meldung: string }[];
}
/** Die gelegten Karten als Indizes in `karten`. */
export type Antwort = number[];

// Ein Komma an einer Karte verriete, womit ein Teilsatz endet: Es wird eine eigene Karte, die das Kind legt.
const teile = (folge: string[]) =>
  folge.flatMap((k) => (k.length > 1 && k.endsWith(",") ? [k.slice(0, -1), ","] : [k]));

const ohneKomma = (k: string) => (k.length > 1 && k.endsWith(",") ? k.slice(0, -1) : k);

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
export const alsSatz = (karten: string[], ende: string) => gross(karten.join(" ").replaceAll(" ,", ",")) + ende;

export function generate(seed: number, d: Props): Aufgabe {
  const z = zufall(seed * 4447 + (d.runde ?? 0) * 613 + 5);
  const pool = d.saetze.filter((s) => d.art === undefined || s.art === d.art);
  // Baupläne: Die Aufgabennummer läuft durch die Kombinationen, statt jedes Mal neu zu würfeln.
  const s = pool.every((p) => p.bausteine) ? ziehen(pool, seed * 104729 + (d.runde ?? 0) * 613) : z.wahl(pool);
  const ziel = teile(s.ziel);
  const karten = [...ziel, ...teile(s.ablenker)];
  // Braucht eine weitere richtige Reihenfolge mehr Kommas, liegen auch die Karten dafür da.
  const kommas = (l: string[]) => l.filter((k) => k === ",").length;
  const loesungen = [ziel, ...(s.auch ?? []).map(teile)];
  for (let i = kommas(karten); i < Math.max(...loesungen.map(kommas)); i++) karten.push(",");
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
    loesungen,
    ende: s.ende ?? ".",
    hinweis: s.hinweis,
    klammer: (s.klammer ?? []).map(ohneKomma),
    fehler: (s.fehler ?? []).map((f) => ({ karte: ohneKomma(f.karte), meldung: f.meldung })),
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

/** Die Karten aus `a`, die `b` nicht (oder nicht so oft) enthält. */
function uebrig(a: string[], b: string[]): string[] {
  const rest = [...b];
  return a.filter((k) => {
    const i = rest.indexOf(k);
    if (i < 0) return true;
    rest.splice(i, 1);
    return false;
  });
}
/** Die erste Stelle, an der sich zwei Folgen unterscheiden. */
const abweichung = (a: string[], b: string[]) => {
  const i = a.findIndex((k, j) => k !== b[j]);
  return i < 0 ? a.length : i;
};

// Die Meldung richtet sich nach dem Fehler: Komma, Ablenker, fehlende Karte, Reihenfolge (mit Klammer beim Verb). Sie
// nennt nur Karten, die das Kind selbst gelegt hat, nie die richtige.
export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (!Array.isArray(answer) || check(task, answer)) return undefined;
  const ohne = (folge: string[]) => folge.filter((k) => k !== ",");
  const meine = ohne(gelegt(task, answer));
  const loesungen = task.loesungen.map(ohne);
  if (loesungen.some((l) => l.join("|") === meine.join("|"))) return t(d, "um.komma-fehlt");
  // Verglichen wird mit der richtigen Reihenfolge, die der Antwort am nächsten ist.
  const naehe = (l: string[]) => [uebrig(meine, l).length, uebrig(l, meine).length, -abweichung(meine, l)];
  const beste = [...loesungen].sort((a, b) => {
    const [x, y] = [naehe(a), naehe(b)];
    return x.map((v, i) => v - (y[i] ?? 0)).find((v) => v !== 0) ?? 0;
  })[0] as string[];
  const zuviel = uebrig(meine, beste);
  if (zuviel.length > 0) {
    const eigene = task.fehler.find((f) => zuviel.includes(f.karte));
    return eigene?.meldung ?? `${t(d, "um.r.ablenker", { karte: zuviel[0] as string })} ${task.hinweis}`;
  }
  if (uebrig(beste, meine).length > 0) return `${t(d, "um.r.fehlt")} ${task.hinweis}`;
  const i = abweichung(meine, beste);
  const karte = meine[i] as string;
  const verb = task.klammer.includes(karte) || task.klammer.includes(beste[i] as string);
  return `${t(d, verb ? "um.r.klammer" : "um.r.reihenfolge", { karte })} ${task.hinweis}`;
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
