// K-04 Satzglied-Karten, Modus `attribut` (Unterkarten: Attribute und Relativsatz). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKartenAttribut.ts). Kopien nennen diese Herkunft.
//
// Varianten (Prop `variante`):
// - markieren: Der Satz liegt als Karten aus Wörtern da. Das Kind tippt die Wörter an, die Attribut sind (Unterkarten):
//   Adjektiv-, Genitiv-, Präpositionalattribut, Relativsatz. Antwort: die gewählten Wörter. check: genau die Attribute.
//   Prop `praep: ja` setzt manchmal ein Präpositionalattribut an das Subjekt vorn.
// - ergaenzen: Eine Nominalgruppe ohne Attribut und eine neue Unterkarte (Adjektiv, Genitiv oder „mit …“). Das Kind
//   wählt die Stelle in der Nominalgruppe. Antwort: [Stelle]. check: Adjektiv zwischen Begleiter und Nomen, die anderen
//   hinter dem Nomen.
// - relativpronomen: Ein Satz mit Relativsatz, das Relativpronomen fehlt. Antwort: [Index des Angebots].
//   check: das Relativpronomen des Satzes (Genus und Numerus vom Nomen, Fall aus dem Relativsatz).
import { adjektivForm, artikelForm, nomenForm, type Satz } from "./Satzbaukasten.ts";
import { attributeVon, mitPraepAttribut } from "./SatzbaukastenAttribute.ts";
import { genDatMehrdeutig, type Props, satzDerAufgabe, t, wahlFuer } from "./SatzKartenKern.ts";
import { type Gefuege, gefuege, nomAkkIrgendwo } from "./SatzKartenTeilsaetze.ts";
import { lexikon } from "./Wortarten.ts";

export interface AttributProps extends Props {
  /** markieren (Standard), ergaenzen oder relativpronomen. */
  variante?: string | undefined;
  /** markieren: ja setzt manchmal ein Präpositionalattribut an das Subjekt. */
  praep?: string | undefined;
}

export interface Aufgabe extends Gefuege {
  modus: "attribut";
  einheit: "wort";
  variante: "markieren" | "ergaenzen" | "relativpronomen";
  auftrag: string;
  absurd: boolean;
  /** markieren: die Attribut-Wörter; ergaenzen: die Wörter der Nominalgruppe; relativpronomen: die Lücke. */
  ziel: number[];
  /** ergaenzen: die neue Unterkarte und die richtige Stelle (0 vor dem ersten Wort der Gruppe). */
  neu: string;
  /** Angebote (relativpronomen) oder Stellen (ergaenzen). */
  angebote: string[];
  richtig: number;
  /** Relativsatz: Relativpronomen und Nomen, auf das es sich bezieht (für den Pfeil nach „Prüfen“). */
  pfeil?: { von: string; zu: string };
}
export type Antwort = number[];

const RELATIV = ["der", "die", "das", "den", "dem", "denen"];

function pfeilVon(satz: Satz): Aufgabe["pfeil"] {
  const t1 = satz.teilsaetze[1];
  if (!t1 || t1.bezug === undefined) return undefined;
  const von = satz.woerter.find((w) => w.merkmale.pronomenart === "relativ");
  const zu = satz.woerter[t1.bezug];
  if (!von || !zu) return undefined;
  return { von: von.text, zu: zu.text };
}

/**
 * Ein Relativsatz ist ein Attribut, also Teil der Karte seines Nomens. Für „markieren“ wandern seine Wörter in diese
 * Karte; nur der Pfosten des Hauptsatzes bekommt den Rahmen.
 */
function mitRelativsatzInKarte(satz: Satz, g: Gefuege): Gefuege {
  const ti = satz.teilsaetze.findIndex((t) => t.bezug !== undefined);
  const bezug = satz.teilsaetze[ti]?.bezug;
  if (ti < 0 || bezug === undefined) return g;
  const ziel = g.karten.findIndex((k) => k.teilsatz !== ti && k.einheiten.includes(bezug));
  const zielKarte = g.karten[ziel];
  if (!zielKarte) return g;
  const rel = g.karten.filter((k) => k.teilsatz === ti).flatMap((k) => k.einheiten);
  const karten = g.karten
    .map((k, i) => (i === ziel ? { ...k, einheiten: [...k.einheiten, ...rel].sort((a, b) => a - b) } : k))
    .filter((k) => k.teilsatz !== ti);
  const neuIndex = new Map<number, number>();
  karten.forEach((k, i) => k.einheiten.forEach((e) => neuIndex.set(e, i)));
  const einheiten = g.einheiten.map((e, i) => ({ ...e, karte: neuIndex.get(i) ?? e.karte }));
  return { ...g, karten, einheiten, pfostenAlle: [g.pfosten] };
}

/**
 * Ob „der“ und „den“ beide passen: Das Bezugsnomen ist maskulin im Singular, und im Relativsatz steht eine
 * Nominalgruppe, die im Nominativ und Akkusativ gleich aussieht („den Esel, der/den eine Lehrerin findet“).
 */
export function relativMehrdeutig(satz: Satz): boolean {
  const ti = satz.teilsaetze.findIndex((t) => t.bezug !== undefined);
  const bezug = satz.woerter[satz.teilsaetze[ti]?.bezug ?? -1];
  if (ti < 0 || !bezug || bezug.merkmale.genus !== "m" || bezug.merkmale.numerus !== "sg") return false;
  return satz.karten.some((k) => {
    if (k.teilsatz !== ti || k.form !== "nominalgruppe") return false;
    const nomen = k.woerter.map((i) => satz.woerter[i]).find((w) => w?.wortart === "nomen");
    if (!nomen || nomen.merkmale.pronomenart === "relativ") return false;
    const fall = nomen.merkmale.kasus;
    return (fall === "nom" || fall === "akk") && !(nomen.merkmale.genus === "m" && nomen.merkmale.numerus === "sg");
  });
}

export function generate(seed: number, d: AttributProps): Aufgabe {
  const lex = lexikon(d);
  const variante =
    d.variante === "ergaenzen" ? "ergaenzen" : d.variante === "relativpronomen" ? "relativpronomen" : "markieren";
  const ok = (s: Satz) => !nomAkkIrgendwo(s) && !genDatMehrdeutig(s);
  if (variante === "markieren") {
    const z = wahlFuer(seed);
    const mitPraep = d.praep === "ja" && z.zahl() < 0.5;
    const umbau = (s: Satz) => (mitPraep ? (mitPraepAttribut(s, seed, lex) ?? s) : s);
    const satz = umbau(satzDerAufgabe(seed, d, (s) => ok(s) && attributeVon(umbau(s)).size > 0));
    const g = mitRelativsatzInKarte(satz, gefuege(satz, "wort"));
    const attr = [...attributeVon(satz).keys()].sort((a, b) => a - b);
    // Wortindex des Satzes = Index der Einheit (einheit „wort“, alle Wörter in Reihenfolge)
    const pfeil = pfeilVon(satz);
    return {
      modus: "attribut",
      einheit: "wort",
      variante,
      ...g,
      auftrag: t(d, "sk.auftrag.attribut.markieren"),
      absurd: satz.absurd,
      ziel: attr,
      neu: "",
      angebote: [],
      richtig: -1,
      ...(pfeil ? { pfeil } : {}),
    };
  }
  if (variante === "relativpronomen") {
    const satz = satzDerAufgabe(seed, d, (s) => ok(s) && s.teilsaetze[1]?.bezug !== undefined && !relativMehrdeutig(s));
    const g = gefuege(satz, "wort");
    const p = satz.woerter.findIndex((w) => w.merkmale.pronomenart === "relativ");
    const richtig = RELATIV.indexOf(satz.woerter[p]?.text ?? "");
    const pfeil = pfeilVon(satz);
    return {
      modus: "attribut",
      einheit: "wort",
      variante,
      ...g,
      auftrag: t(d, "sk.auftrag.attribut.relativpronomen"),
      absurd: satz.absurd,
      ziel: [p],
      neu: "",
      angebote: RELATIV,
      richtig,
      ...(pfeil ? { pfeil } : {}),
    };
  }
  // ergaenzen: Nominalgruppe (Subjekt oder Objekt) mit Begleiter und ohne Attribut
  const z = wahlFuer(seed);
  // alle passenden Karten; gewählt wird per Zufall, nicht immer das Subjekt (Fund der Fable-Prüfung)
  const alleKarten = (s: Satz) =>
    s.karten
      .map((k, i) => ({ k, i }))
      .filter(
        ({ k }) =>
          k.teilsatz === 0 &&
          k.form === "nominalgruppe" &&
          (k.rolle === "subjekt" || k.rolle === "objekt") &&
          k.woerter.length === 2 &&
          s.woerter[k.woerter[0] ?? -1]?.wortart === "artikel" &&
          s.woerter[k.woerter[1] ?? -1]?.merkmale.numerus === "sg",
      )
      .map(({ i }) => i);
  const passend = (s: Satz) => {
    const alle = alleKarten(s);
    return alle.length === 0 ? -1 : (alle[wahlFuer(seed + 17).ganz(alle.length)] ?? -1);
  };
  const satz = satzDerAufgabe(seed, d, (s) => s.teilsaetze.length === 1 && ok(s) && passend(s) >= 0);
  const g = gefuege(satz, "wort");
  const k = satz.karten[passend(satz)];
  const [ai, ni] = [k?.woerter[0] ?? 0, k?.woerter[1] ?? 1];
  const artikel = satz.woerter[ai];
  const nomen = satz.woerter[ni];
  const kasus = nomen?.merkmale.kasus ?? "nom";
  const genus = nomen?.merkmale.genus ?? "m";
  const art = z.zahl();
  let neu: string;
  let richtig: number;
  if (art < 0.4) {
    const adj = lex.adjektive.filter((a) => a.attributiv !== false && a.id !== "viel");
    const a = z.wahl(adj);
    const beugung = artikel?.merkmale.artikelart === "unbestimmt" ? "gemischt" : "schwach";
    neu = a ? (adjektivForm(a, beugung, kasus, genus, "sg").split("|")[0] ?? "kleine") : "kleine";
    richtig = 1;
  } else if (art < 0.7) {
    // Präpositionalattribut mit „mit“: „der Hut mit der Feder“
    const benutzt = new Set(satz.woerter.map((w) => w.lex));
    const kandidat = lex.nomen.filter((n) => n.gruppe === "ding" && !benutzt.has(n.id));
    const n = z.wahl(kandidat);
    neu = n
      ? `mit ${artikelForm("bestimmt", "dat", n.genus as "m" | "f" | "n", "sg")} ${nomenForm(n, "dat", "sg").split("|")[0] ?? ""}`
      : "mit der Feder";
    richtig = 2;
  } else {
    const benutzt = new Set(satz.woerter.map((w) => w.lex));
    const kandidat = lex.nomen.filter((n) => n.gruppe === "person" && !benutzt.has(n.id) && n.genus !== "f");
    const n = z.wahl(kandidat);
    // nomenForm kann Varianten liefern („Freundes|Freunds“): die erste nehmen
    neu = n
      ? `${artikelForm("bestimmt", "gen", n.genus as "m" | "n", "sg")} ${nomenForm(n, "gen", "sg").split("|")[0] ?? ""}`
      : "des Opas";
    richtig = 2;
  }
  const stellen = [
    `${t(d, "sk.stelle.vor")} „${artikel?.text.toLowerCase() ?? ""}“`,
    `${t(d, "sk.stelle.zwischen")} „${artikel?.text.toLowerCase() ?? ""}“ – „${nomen?.text ?? ""}“`,
    `${t(d, "sk.stelle.hinter")} „${nomen?.text ?? ""}“`,
  ];
  return {
    modus: "attribut",
    einheit: "wort",
    variante,
    ...g,
    auftrag: t(d, "sk.auftrag.attribut.ergaenzen", {
      neu,
      gruppe: `${artikel?.text.toLowerCase() ?? ""} ${nomen?.text ?? ""}`,
    }),
    absurd: satz.absurd,
    ziel: [ai, ni],
    neu,
    angebote: stellen,
    richtig,
  };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) &&
  a.every(
    (x) =>
      typeof x === "number" &&
      x >= 0 &&
      x < (task.variante === "markieren" ? task.einheiten.length : task.angebote.length),
  );

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (!gueltig(task, answer)) return false;
  if (task.variante === "markieren") {
    const s = new Set(answer);
    return s.size === task.ziel.length && task.ziel.every((i) => s.has(i));
  }
  return answer.length === 1 && answer[0] === task.richtig;
}

export const solution = (task: Aufgabe): Antwort => (task.variante === "markieren" ? [...task.ziel] : [task.richtig]);

/** Typischer Fehler: ein Attribut als eigenes Satzglied übersehen (das letzte fehlt), oder eine falsche Stelle/Form. */
export function wrong(task: Aufgabe): Antwort {
  if (task.variante === "markieren")
    return task.ziel.length > 1 ? task.ziel.slice(0, -1) : [task.ziel[0] === 0 ? 1 : 0];
  if (task.variante === "ergaenzen") return [task.richtig === 1 ? 2 : 1];
  const tausch: Record<string, string> = { der: "den", den: "der", die: "der", das: "die", dem: "den", denen: "die" };
  return [RELATIV.indexOf(tausch[RELATIV[task.richtig] ?? ""] ?? "der")];
}

const wortText = (task: Aufgabe, i: number) => (task.einheiten[i]?.text ?? "").replace(/,$/, "");

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  if (task.variante === "markieren") {
    const zuviel = answer.filter((i) => !task.ziel.includes(i)).map((i) => wortText(task, i));
    if (zuviel.length > 0) return t(d, "sk.attribut.zuviel", { woerter: zuviel.join("“, „") });
    return t(d, "sk.attribut.fehlt");
  }
  if (task.variante === "ergaenzen") return t(d, "sk.attribut.stelle", { neu: task.neu });
  return t(d, "sk.attribut.relativpronomen", { nomen: task.pfeil?.zu ?? "" });
}

export const satzText = (task: Aufgabe, ersatz?: { an: number; text: string }) =>
  task.einheiten
    .map((e, i) => {
      const s = ersatz && i === ersatz.an ? ersatz.text : e.text;
      return i === 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    })
    .join(" ")
    .replace(/,$/, "") + task.ende;

/** ergaenzen: die Nominalgruppe mit der neuen Unterkarte an Stelle `s`. */
export function mitUnterkarte(task: Aufgabe, s: number): string {
  const [a, n] = task.ziel.map((i) => wortText(task, i));
  const art = (a ?? "").toLowerCase();
  const teile = s === 0 ? [task.neu, art, n] : s === 1 ? [art, task.neu, n] : [art, n, task.neu];
  return teile.join(" ");
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  if (task.variante === "markieren") {
    return {
      task: `${task.auftrag}\n\nSatz: „${satzText(task)}“`,
      solution: `Attribute: ${task.ziel.map((i) => wortText(task, i)).join(" ")}${task.pfeil ? `. „${task.pfeil.von}“ → „${task.pfeil.zu}“` : ""}`,
    };
  }
  if (task.variante === "relativpronomen") {
    return {
      task: `${task.auftrag}\n\nSatz: „${satzText(task, { an: task.ziel[0] ?? -1, text: "___" })}“\n\nAngebote: ${task.angebote.join(" · ")}`,
      solution: `„${task.angebote[task.richtig] ?? ""}“, denn es bezieht sich auf „${task.pfeil?.zu ?? ""}“.`,
    };
  }
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(task)}“\n\nStellen: ${task.angebote.join(" · ")}`,
    solution: `„${mitUnterkarte(task, task.richtig)}“`,
  };
}

export function show(answer: Antwort, task: Aufgabe): string {
  if (task.variante === "markieren") return `Markiert: ${answer.map((i) => wortText(task, i)).join(" ")}`;
  if (task.variante === "ergaenzen") {
    const g = mitUnterkarte(task, answer[0] ?? 0);
    return g.charAt(0).toUpperCase() + g.slice(1);
  }
  return satzText(task, { an: task.ziel[0] ?? -1, text: task.angebote[answer[0] ?? -1] ?? "___" });
}

export const template = (_d: AttributProps) => `Satz: „{Satz}“. {Auftrag}`;
export const params = (task: Aufgabe) => ({
  Satz: task.variante === "relativpronomen" ? satzText(task, { an: task.ziel[0] ?? -1, text: "___" }) : satzText(task),
  Auftrag: task.auftrag,
});
/** Je Fehler aus `about.mistakes`: Attribut als eigenes Satzglied (10). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  m[10] = wrong(task);
  return m;
}
