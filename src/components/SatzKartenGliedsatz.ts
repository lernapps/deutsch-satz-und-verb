// K-04 Satzglied-Karten, Modus `gliedsatz` (Ersatzprobe am Gliedsatz). Zuerst gebaut in lernapps/deutsch-satz-und-verb
// (src/components/SatzKartenGliedsatz.ts), nach docs/konzepte/K-04-satzkarten.md. Kopien nennen diese Herkunft.
//
// Aufgabe: ein Satz mit einem markierten Gliedsatz. Darunter Satzglieder zur Wahl (immer gleich viele). Eines kann an die
// Stelle des Gliedsatzes treten: Es hat dieselbe Rolle und antwortet auf dieselbe Frage. Die Antwort ist der Index
// des gewählten Angebots. Die Sätze sind kuratiert (src/data/gliedsaetze-ersatz.yaml).
import { zufall } from "./Satzbaukasten.ts";
import { type Grundaufgabe, type Props, t } from "./SatzKartenKern.ts";

export interface Ersatzprobe {
  id: string;
  /** Teilmenge, die ein Block zeigt (Prop `art`): adverbial, subjekt, objekt. */
  art: string;
  satz: string;
  /** Der Gliedsatz, ein Teil von `satz`. */
  stelle: string;
  /** Der Satz mit `{x}` an der Stelle des Gliedsatzes (ohne Komma). */
  muster: string;
  /** Das Satzglied, das an die Stelle passt. */
  loesung: string;
  /** Satzglieder, die nicht passen. */
  falsch: string[];
  /** Je falschem Angebot, warum: frage (andere Frage), fall (anderer Fall), sinn (anderer Inhalt). */
  grund: string[];
}

export interface GliedsatzProps extends Props {
  proben?: Ersatzprobe[] | undefined;
  /** Nur Datensätze dieser Art; ohne: alle gemischt. */
  art?: string | undefined;
}

export interface Aufgabe extends Grundaufgabe {
  modus: "gliedsatz";
  satz: string;
  stelle: string;
  vor: string;
  nach: string;
  muster: string;
  angebote: string[];
  /** Grund je Angebot; "" beim richtigen. */
  warum: string[];
  richtig: number;
}
export type Antwort = number[];

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);

/** Der Satz mit dem Angebot (oder „___“) an der Stelle des Gliedsatzes. */
export const mitSatzglied = (a: Pick<Aufgabe, "muster">, angebot: string | undefined) =>
  gross(a.muster.replace("{x}", angebot ?? "___"));

export function generate(seed: number, d: GliedsatzProps): Aufgabe {
  const z = zufall(seed * 5431 + 17);
  const pool = (d.proben ?? []).filter((p) => d.art === undefined || p.art === d.art);
  const p = z.wahl(pool);
  if (!p) throw new Error("keine Ersatzproben");
  const paare = [{ text: p.loesung, warum: "" }, ...p.falsch.map((text, i) => ({ text, warum: p.grund[i] ?? "sinn" }))];
  for (let i = paare.length - 1; i > 0; i--) {
    const j = z.ganz(i + 1);
    [paare[i], paare[j]] = [paare[j] as (typeof paare)[number], paare[i] as (typeof paare)[number]];
  }
  const at = p.satz.indexOf(p.stelle);
  return {
    modus: "gliedsatz",
    einheit: "karte",
    einheiten: [],
    karten: [],
    pfosten: -1,
    ende: "",
    auftrag: t(d, "sk.auftrag.gliedsatz"),
    absurd: false,
    satz: p.satz,
    stelle: p.stelle,
    vor: p.satz.slice(0, Math.max(at, 0)),
    nach: at < 0 ? "" : p.satz.slice(at + p.stelle.length),
    muster: p.muster,
    angebote: paare.map((x) => x.text),
    warum: paare.map((x) => x.warum),
    richtig: paare.findIndex((x) => x.warum === ""),
  };
}

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  Array.isArray(answer) && answer.length === 1 && answer[0] === task.richtig;
export const solution = (task: Aufgabe): Antwort => [task.richtig];
export const wrong = (task: Aufgabe): Antwort => [(task.richtig + 1) % task.angebote.length];

export function reason(task: Aufgabe, answer: Antwort | undefined, d: GliedsatzProps): string | undefined {
  if (!Array.isArray(answer) || check(task, answer)) return undefined;
  const i = answer[0] ?? -1;
  return t(d, `sk.gliedsatz.r.${task.warum[i] || "sinn"}`, { angebot: task.angebote[i] ?? "" });
}

export const describe = (task: Aufgabe, d: GliedsatzProps) => ({
  task: `${task.auftrag}\n\n${t(d, "sk.gliedsatz.satz", { satz: `${task.vor}**${task.stelle}**${task.nach}` })}\n\n${task.angebote.join(" · ")}`,
  solution: t(d, "sk.gliedsatz.loesung", { satz: mitSatzglied(task, task.angebote[task.richtig]) }),
});
export const show = (answer: Antwort, task: Aufgabe, _d: GliedsatzProps) => task.angebote[answer[0] ?? -1] ?? "";
export const template = (_d: GliedsatzProps) =>
  "{Auftrag} Satz: „{Satz}“, Gliedsatz: „{Gliedsatz}“ Angebote: {Angebote}";
export const params = (task: Aufgabe) => ({
  Auftrag: task.auftrag,
  Satz: task.satz,
  Gliedsatz: task.stelle,
  Angebote: task.angebote.join(" · "),
});

/** Der Fehler 15 in `about.mistakes` (SatzKarten.ts). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const out: (Antwort | undefined)[] = Array.from({ length: 14 }, () => undefined);
  return [...out, wrong(task)];
}
