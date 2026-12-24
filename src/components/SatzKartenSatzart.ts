// K-04 Satzglied-Karten, Modus `satzart` (offener Punkt 1 von K-04, mit dem Orchestrator entschieden 2026-12-13).
// Zuerst gebaut in lernapps/deutsch-saetze-bauen (src/components/SatzKartenSatzart.ts). Kopien nennen diese Herkunft.
//
// Variante „erkennen“: Der Satz liegt als Karten da, ohne Satzzeichen am Ende (es soll nichts verraten). Das Kind wählt
// die Satzart. Prop `arten`: die Satzarten zur Wahl (Standard alle vier). check: gegen die Satzart des Satzes.
// Variante „umbauen“: Ein Aussagesatz und eine Ziel-Satzart; das Kind wählt unter drei Fassungen die richtig gebaute.
// Die falschen Fassungen sind typische Fehler: nur das Satzzeichen geändert, der Pfosten am falschen Platz, das
// Subjekt bei der Aufforderung behalten. Antwort: [Index der Wahl].
import { type Satzart, SATZARTEN, inSatzart } from "./SatzbaukastenSatzarten.ts";
import { haupt, praesens, type Satz } from "./Satzbaukasten.ts";
import {
  einheitenAus,
  genDatMehrdeutig,
  type Grundaufgabe,
  karteText,
  nomAkkMehrdeutig,
  type Props,
  satzDerAufgabe,
  satzMitGrenzen,
  satzText,
  t,
  wahlFuer,
} from "./SatzKartenKern.ts";
import { lexikon, mische } from "./Wortarten.ts";
import { gefuege, nomAkkIrgendwo, verbindungVon } from "./SatzKartenTeilsaetze.ts";

export interface SatzartProps extends Props {
  /** erkennen (Standard), umbauen oder verbindung (einfacher Satz, Satzreihe, Satzgefüge). */
  variante?: string | undefined;
  /** Die Satzarten zur Wahl (aussage, entscheidungsfrage, ergaenzungsfrage, aufforderung). */
  arten?: string[] | undefined;
}

export interface Aufgabe extends Grundaufgabe {
  modus: "satzart";
  variante: "erkennen" | "umbauen" | "verbindung";
  /** erkennen: die Satzarten zur Wahl; umbauen: die Fassungen zur Wahl (Text). */
  optionen: string[];
  /** Index der richtigen Option. */
  richtig: number;
  /** Die Satzart des gezeigten Satzes (erkennen), die Ziel-Satzart (umbauen) oder die Verbindung. */
  art: string;
  /** Die Pfosten aller Teilsätze (verbindung). */
  pfostenAlle?: number[];
  /** Wo der Pfosten steht: 1 (vorn), 2 (an zweiter Stelle). */
  pfostenStelle: number;
}
export type Antwort = number[];

const ENDE: Record<Satzart, string> = {
  aussage: ".",
  entscheidungsfrage: "?",
  ergaenzungsfrage: "?",
  aufforderung: "!",
};

/** Ein Satz, der in alle gewünschten Satzarten passt. */
function grundsatz(seed: number, d: SatzartProps, arten: Satzart[], mindestens = 2): Satz {
  const lex = lexikon(d);
  return satzDerAufgabe(
    seed,
    d,
    (s) =>
      s.teilsaetze.length === 1 &&
      s.karten.length >= mindestens &&
      !nomAkkMehrdeutig(s) &&
      !genDatMehrdeutig(s) &&
      arten.every((a) => inSatzart(s, a, seed, lex) !== undefined),
  );
}

const VERBINDUNGEN = ["einfach", "satzreihe", "satzgefuege"];

export function generate(seed: number, d: SatzartProps): Aufgabe {
  if (d.variante === "verbindung") {
    const satz = satzDerAufgabe(seed, d, (s) => !nomAkkIrgendwo(s) && !genDatMehrdeutig(s));
    const g = gefuege(satz, "karte");
    const art = verbindungVon(satz);
    return {
      modus: "satzart",
      variante: "verbindung",
      einheit: "karte",
      ...g,
      auftrag: t(d, "sk.auftrag.satzart.verbindung"),
      absurd: satz.absurd,
      optionen: VERBINDUNGEN,
      richtig: VERBINDUNGEN.indexOf(art),
      art,
      pfostenStelle: 0,
    };
  }
  const variante = d.variante === "umbauen" ? "umbauen" : "erkennen";
  const lex = lexikon(d);
  const z = wahlFuer(seed);
  const wahlArten = (d.arten ?? SATZARTEN).filter((a): a is Satzart => (SATZARTEN as string[]).includes(a));
  if (variante === "erkennen") {
    const art = z.wahl(wahlArten) as Satzart;
    const satz = inSatzart(grundsatz(seed, d, [art]), art, seed, lex, true) as Satz;
    const g = einheitenAus(satz, "karte");
    const pfostenStelle = g.karten.findIndex((k) => k.einheiten.includes(g.pfosten)) + 1;
    return {
      modus: "satzart",
      variante,
      einheit: "karte",
      ...g,
      ende: "",
      auftrag: t(d, "sk.auftrag.satzart.erkennen"),
      absurd: satz.absurd,
      optionen: wahlArten,
      richtig: wahlArten.indexOf(art),
      art,
      pfostenStelle,
    };
  }
  // umbauen: aus einem Aussagesatz in eine Ziel-Satzart
  const ziele = wahlArten.filter((a) => a !== "aussage");
  const art = z.wahl(ziele.length > 0 ? ziele : ["entscheidungsfrage"]) as Satzart;
  const grund = grundsatz(seed, d, [art], 3);
  const ziel = inSatzart(grund, art, seed, lex) as Satz;
  const g = einheitenAus(grund, "karte");
  const richtigText = ziel.text;
  const aussage = grund.text.replace(/[.!?]$/, "");
  const falsch1 = aussage + ENDE[art]; // nur das Satzzeichen geändert
  const zg = einheitenAus(ziel, "karte");
  let falsch2: string;
  if (art === "aufforderung") {
    // die du-Form des Präsens statt der Befehlsform: „Gibst dem Kind den Ball!“
    const verb = lex.verben.find((v) => v.id === grund.woerter[grund.teilsaetze[0]?.finit ?? 0]?.lex);
    const du = verb ? haupt(praesens(verb, 2, "sg")) : "";
    const rest = zg.karten.map((_, i) => (i === 0 ? du : karteText(zg, i)));
    falsch2 = rest.join(" ") + "!";
  } else {
    // Pfosten ans Ende, wie im Nebensatz
    const ohneP = zg.karten.map((_, i) => i).filter((i) => !zg.karten[i]?.einheiten.includes(zg.pfosten));
    falsch2 = [...ohneP.map((i) => karteText(zg, i)), zg.einheiten[zg.pfosten]?.text ?? ""].join(" ") + ENDE[art];
  }
  const gross = (s: string) => (s[0] ?? "").toUpperCase() + s.slice(1);
  const optionen = mische([richtigText, gross(falsch1), gross(falsch2)], seed);
  const gefragt = typeof ziel.extra?.["gefragt"] === "number" ? (ziel.extra["gefragt"] as number) : -1;
  const auftrag =
    art === "ergaenzungsfrage"
      ? t(d, "sk.auftrag.satzart.umbauen.frage", { karte: karteText(g, gefragt) })
      : t(d, `sk.auftrag.satzart.umbauen.${art}`);
  return {
    modus: "satzart",
    variante,
    einheit: "karte",
    ...g,
    ende: ".",
    auftrag,
    absurd: grund.absurd,
    optionen,
    richtig: optionen.indexOf(richtigText),
    art,
    pfostenStelle: 2,
  };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.length === 1 && typeof a[0] === "number" && a[0] >= 0 && a[0] < task.optionen.length;

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && answer[0] === task.richtig;
export const solution = (task: Aufgabe): Antwort => [task.richtig];
export const wrong = (task: Aufgabe): Antwort => [(task.richtig + 1) % task.optionen.length];

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  if (task.variante === "verbindung") return t(d, "sk.satzart.verbindung");
  if (task.variante === "erkennen") {
    const id = task.pfostenStelle === 1 ? "sk.satzart.vorn" : "sk.satzart.zweit";
    return t(d, id, { pfosten });
  }
  return t(d, `sk.satzart.umbauen.${task.art}`, { pfosten });
}

export function describe(task: Aufgabe, d: Props): { task: string; solution: string } {
  if (task.variante === "verbindung") {
    const namen = task.optionen.map((o) => t(d, `sk.art.${o}`));
    const p = (task.pfostenAlle ?? []).map((i) => `„${task.einheiten[i]?.text.replace(",", "")}“`);
    return {
      task: `${task.auftrag}\n\nDie Karten: ${task.karten.map((_, i) => karteText(task, i)).join(" | ")}${task.ende}\n\nZur Wahl: ${namen.join(" · ")}`,
      solution: `${namen[task.richtig] ?? ""}. Pfosten: ${p.join(", ")}.`,
    };
  }
  if (task.variante === "erkennen") {
    const namen = task.optionen.map((o) => t(d, `sk.art.${o}`));
    return {
      task: `${task.auftrag}\n\nDie Karten: ${satzMitGrenzen(task)}\n\nZur Wahl: ${namen.join(" · ")}`,
      solution: `${namen[task.richtig] ?? ""}. Der Pfosten „${task.einheiten[task.pfosten]?.text ?? ""}“ steht an ${task.pfostenStelle === 1 ? "erster" : "zweiter"} Stelle.`,
    };
  }
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(
      task,
      task.einheiten.map((_, i) => i),
    )}“\n\nZur Wahl: ${task.optionen.map((o) => `„${o}“`).join(" · ")}`,
    solution: `„${task.optionen[task.richtig] ?? ""}“`,
  };
}

export const show = (answer: Antwort, task: Aufgabe, d: Props) =>
  task.variante !== "umbauen"
    ? t(d, `sk.art.${task.optionen[answer[0] ?? -1] ?? ""}`)
    : (task.optionen[answer[0] ?? -1] ?? "");

export const template = (d: SatzartProps) =>
  d.variante === "verbindung"
    ? `Die Karten: {Karten}. ${t(d, "sk.auftrag.satzart.verbindung")}`
    : d.variante === "umbauen"
      ? `Satz: „{Satz}“. {Auftrag}`
      : `Die Karten: {Karten}. ${t(d, "sk.auftrag.satzart.erkennen")}`;
export const params = (task: Aufgabe) =>
  task.variante === "verbindung"
    ? { Karten: task.karten.map((_, i) => karteText(task, i)).join(" | ") }
    : task.variante === "umbauen"
      ? {
          Satz: satzText(
            task,
            task.einheiten.map((_, i) => i),
          ),
          Auftrag: task.auftrag,
        }
      : { Karten: satzMitGrenzen(task) };
/** Je Fehler aus `about.mistakes`: Satzart nach dem Sinn oder Satzzeichen (6). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  m[6] = wrong(task);
  return m;
}
