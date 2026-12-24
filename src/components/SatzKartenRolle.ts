// K-04 Satzglied-Karten, Modus `rolle` (Satzglieder bestimmen). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzKartenRolle.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Karten. Prop `rollen`: die Rollen zur Wahl (ids unten). Eine Karte, deren Rolle nicht zur
// Wahl steht, bekommt „anderes“ (wenn es zur Wahl steht). Antwort: je Karte der Index ihrer Rolle in `rollen`
// (-1: noch keine). check (K-04): vergleicht mit dem Bauplan. `reason` nennt jede falsche Karte und die Frage oder
// Probe, mit der das Kind die Rolle findet, nicht die Rolle selbst.
import type { Lexikon, Satz } from "./Satzbaukasten.ts";
import { mitPartikel } from "./SatzbaukastenTrennbar.ts";
import { mitAngabe } from "./SatzbaukastenAngaben.ts";
import { inZeitform } from "./SatzbaukastenZeitformen.ts";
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
  t,
  wahlFuer,
} from "./SatzKartenKern.ts";
import { lexikon } from "./Wortarten.ts";

/** Die Rollen, die zur Wahl stehen können. */
export const ROLLEN = [
  "subjekt",
  "praedikat",
  "akkusativobjekt",
  "dativobjekt",
  "genitivobjekt",
  "adverbiale-zeit",
  "adverbiale-ort",
  "adverbiale-art",
  "adverbiale-grund",
  "attribut",
  "konjunktion",
  "nebensatz",
  "anderes",
] as const;

export interface RolleProps extends Props {
  /** Mehrteiliges Prädikat (Rest am Satzende): trennbar („holt … ab“), perfekt („hat … geholt“), beide; ohne: nie. */
  mehrteilig?: string | undefined;
  /** Eine freie Angabe dazu: zeit-akk („jeden Abend“), art („laut“) oder beide; ohne: keine. */
  angabe?: string | undefined;
}

/** Der Satz mit mehrteiligem Prädikat, oder undefined, wenn das bei diesem Verb nicht geht. */
export function mehrteiligVon(s: Satz, art: string, seed: number, lex: Lexikon): Satz | undefined {
  const welche = art === "beide" ? (wahlFuer(seed).zahl() < 0.5 ? "trennbar" : "perfekt") : art;
  if (welche === "trennbar") return mitPartikel(s, seed, lex);
  if (welche === "perfekt") {
    try {
      return inZeitform(s, "perfekt", lex);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export interface Aufgabe extends Grundaufgabe {
  modus: "rolle";
  rollen: string[];
  /** Je Karte die richtige Rolle (Index in `rollen`). */
  soll: number[];
  /** Je Karte die richtige Rolle als id (auch wenn sie nicht zur Wahl steht), für die Rückmeldung. */
  echt: string[];
}
export type Antwort = number[];

const FALL_ROLLE: Record<string, string> = { akk: "akkusativobjekt", dat: "dativobjekt", gen: "genitivobjekt" };

/** Die Rolle einer Karte als id, oder undefined, wenn sie unsicher ist (dann meidet der Generator den Satz). */
export function rolleVon(satz: Satz, karte: number): string | undefined {
  const k = satz.karten[karte];
  if (!k) return undefined;
  if (k.rolle === "subjekt" || k.rolle === "praedikat" || k.rolle === "konjunktion" || k.rolle === "nebensatz")
    return k.rolle;
  if (k.rolle === "objekt")
    return k.form === "nominalgruppe" || k.form === "pronomen" ? FALL_ROLLE[k.fall ?? ""] : undefined;
  if (k.rolle === "adverbiale") {
    const erstes = satz.woerter[k.woerter[0] ?? -1];
    if (k.form === "adverb") {
      const art = erstes?.merkmale.adverbart;
      return art === "zeit" || art === "ort" ? `adverbiale-${art}` : undefined;
    }
    if (k.form === "praepositionalgruppe") {
      if (erstes?.merkmale.lage) return "adverbiale-ort";
      if (erstes?.grund === "während" || erstes?.grund === "nach" || erstes?.grund === "seit") return "adverbiale-zeit";
      if (erstes?.grund === "wegen") return "adverbiale-grund";
      return undefined;
    }
    if (k.form === "nominalgruppe" && k.fall === "akk") return "adverbiale-zeit";
    if (k.form === "adjektiv") return "adverbiale-art";
  }
  return undefined;
}

export function generate(seed: number, d: RolleProps): Aufgabe {
  const lex: Lexikon = lexikon(d);
  const rollen = (d.rollen ?? ["subjekt", "praedikat", "anderes"]).filter((r) =>
    (ROLLEN as readonly string[]).includes(r),
  );
  const art = d.mehrteilig ?? "";
  const passt = (s: Satz) =>
    s.teilsaetze.length === 1 &&
    !nomAkkMehrdeutig(s) &&
    !genDatMehrdeutig(s) &&
    s.karten.every((_, i) => {
      // jede Karte hat einen Knopf: ihre Rolle steht zur Wahl, oder „anderes“
      const r = rolleVon(s, i);
      return r !== undefined && (rollen.includes(r) || rollen.includes("anderes"));
    }) &&
    (!art || mehrteiligVon(s, art, seed, lex) !== undefined);
  const angabe = d.angabe === "beide" ? (wahlFuer(seed + 1).zahl() < 0.5 ? "zeit-akk" : "art") : d.angabe;
  const mitA = (s: Satz) => (angabe === "zeit-akk" || angabe === "art" ? mitAngabe(s, angabe, seed, lex) : s);
  let satz = satzDerAufgabe(seed, d, (s) => passt(s) && mitA(s) !== undefined);
  if (art) satz = mehrteiligVon(satz, art, seed, lex) ?? satz;
  satz = mitA(satz) ?? satz;
  const g = einheitenAus(satz, "karte");
  const echt = satz.teilsaetze[0]?.karten.map((ki) => rolleVon(satz, ki) ?? "anderes") ?? [];
  const soll = echt.map((r) => (rollen.includes(r) ? rollen.indexOf(r) : rollen.indexOf("anderes")));
  return {
    modus: "rolle",
    einheit: "karte",
    ...g,
    ende: endeVon(satz),
    auftrag: t(d, "sk.auftrag.rolle"),
    absurd: satz.absurd,
    rollen,
    soll,
    echt,
  };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) &&
  a.length === task.karten.length &&
  a.every((x) => typeof x === "number" && x >= -1 && x < task.rollen.length);

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && task.soll.every((s, i) => answer[i] === s);

export const solution = (task: Aufgabe): Antwort => [...task.soll];

/** Typischer Fehler: die erste Karte für das Subjekt halten, sonst Objekt und Adverbiale tauschen. */
export function wrong(task: Aufgabe): Antwort {
  const a = [...task.soll];
  const sub = task.rollen.indexOf("subjekt");
  const s = task.echt.indexOf("subjekt");
  if (s > 0 && sub >= 0) {
    a[0] = sub;
    a[s] = task.soll[0] ?? 0;
    return a;
  }
  const i = a.findIndex((x, k) => x !== task.soll[k] || task.echt[k] !== "praedikat");
  a[i] = ((a[i] ?? 0) + 1) % task.rollen.length;
  return a;
}

const FRAGE: Record<string, string> = {
  subjekt: "Wer oder was?",
  akkusativobjekt: "Wen oder was?",
  dativobjekt: "Wem?",
  genitivobjekt: "Wessen?",
};

/** Die Frage, mit der das Kind die Rolle einer Karte findet (je Art der Rolle, ohne die Rolle zu nennen). */
function hinweis(task: Aufgabe, k: number, d: Props): string {
  const karte = karteText(task, k);
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  const r = task.echt[k] ?? "anderes";
  if (r === "praedikat") return t(d, "sk.rolle.hinweis.praedikat", { karte, pfosten });
  // nur die Fragen und Proben der Rollen, die zur Wahl stehen (auf frühen Seiten noch keine Objekte)
  const zurWahl = (x: string) => task.rollen.includes(x);
  if ((r === "subjekt" || r.endsWith("objekt")) && zurWahl(r)) {
    const fragen = (Object.entries(FRAGE) as [string, string][])
      .filter(([rolle]) => zurWahl(rolle))
      .map(([, f]) => `„${f}“`);
    const mitObjekt = task.rollen.some((x) => x.endsWith("objekt"));
    return (
      t(d, "sk.rolle.hinweis.ergaenzung", { karte, pfosten, fragen: fragen.join(t(d, "sk.oder")) }) +
      (mitObjekt ? ` ${t(d, "sk.rolle.hinweis.plural")}` : "")
    );
  }
  if (r.startsWith("adverbiale") && zurWahl(r)) return t(d, "sk.rolle.hinweis.angabe", { karte, pfosten });
  if (!zurWahl("subjekt")) return t(d, "sk.rolle.hinweis.kein-verb", { karte, pfosten });
  return t(d, "sk.rolle.hinweis.anderes", { karte, pfosten });
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  if (answer.some((x) => x < 0)) return t(d, "sk.rolle.offen-meldung");
  const falsch = task.soll.map((s, i) => (answer[i] === s ? -1 : i)).filter((i) => i >= 0);
  return falsch.map((k) => hinweis(task, k, d)).join(" ");
}

export function describe(task: Aufgabe, d: Props): { task: string; solution: string } {
  const namen = task.rollen.map((r) => t(d, `sk.rolle.${r}`));
  return {
    task: `${task.auftrag}\n\nDie Karten: ${satzMitGrenzen(task)}\n\nRollen zur Wahl: ${namen.join(" · ")}`,
    solution: task.karten.map((_, i) => `„${karteText(task, i)}“: ${namen[task.soll[i] ?? 0] ?? ""}`).join("; "),
  };
}

export function show(answer: Antwort, task: Aufgabe, d: Props): string {
  const s = task.karten
    .map((_, i) => `${karteText(task, i)} = ${t(d, `sk.rolle.${task.rollen[answer[i] ?? -1] ?? "offen"}`)}`)
    .join("; ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const template = (d: Props) => `Die Karten: {Karten}. ${t(d, "sk.auftrag.rolle")}`;
export const params = (task: Aufgabe) => ({ Karten: satzMitGrenzen(task) });
/** Je Fehler aus `about.mistakes`: Subjekt = erste Karte (7). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  const s = task.echt.indexOf("subjekt");
  if (s > 0 && task.rollen.includes("subjekt")) m[7] = wrong(task);
  return m;
}
