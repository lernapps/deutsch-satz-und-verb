// K-04 Satzglied-Karten, Modus `bauen` (Sätze selbst bauen; offener Punkt 2 von K-04, mit dem Orchestrator entschieden
// 2026-12-13). Zuerst gebaut in lernapps/deutsch-saetze-bauen (src/components/SatzKartenBauen.ts). Kopien nennen diese
// Herkunft.
//
// Aufgabe: die Karten eines Satzes aus zwei Teilsätzen, gemischt. Das Kind legt sie in eine Reihe. Antwort: die Karten
// in der gelegten Reihenfolge. check prüft den Bau, nicht eine feste Lösung:
// - alle Karten benutzt, jede Karte einmal;
// - Satzreihe: die beiden Hauptsätze in beliebiger Reihenfolge, die Konjunktion zwischen ihnen; in jedem Hauptsatz
//   genau eine Karte vor dem Pfosten (die Konjunktion zählt nicht mit);
// - Satzgefüge: Nebensatz am Stück, mit der Konjunktion vorn und dem Pfosten am Ende: vor dem Hauptsatz (dann folgt
//   dessen Pfosten direkt), hinter ihm oder mitten in ihm hinter seinem Pfosten; im Hauptsatz sonst genau eine Karte
//   vor dem Pfosten.
// - Relativsatz (Kapitel 6): wie ein Nebensatz, mit dem Relativpronomen vorn, direkt hinter dem Nomen, auf das er sich
//   bezieht, auch vor dem Pfosten des Hauptsatzes („Den Hund, der schläft, malt der Opa.“).
// Die übrige Reihenfolge prüft check nicht; Sätze, in denen sie den Sinn ändert (Nominativ und Akkusativ gleich),
// meidet der Generator.
// Karten mit gleichem Tauschschlüssel (Rolle, Fall, Numerus, Person) dürfen den Teilsatz wechseln: „Ein Bett rollt und
// das Fahrrad spielt.“ ist so richtig wie die Fassung des Generators (Fund der Fable-Prüfung). Fest bleiben Pfosten,
// Konjunktion, Relativpronomen und das Nomen, auf das sich der Relativsatz bezieht.
import type { Satz } from "./Satzbaukasten.ts";
import { mische } from "./Wortarten.ts";
import { genDatMehrdeutig, type Props, satzDerAufgabe, t } from "./SatzKartenKern.ts";
import { type Gefuege, gefuege, nomAkkIrgendwo, verbindungVon } from "./SatzKartenTeilsaetze.ts";

export interface Aufgabe extends Gefuege {
  modus: "bauen";
  einheit: "karte";
  auftrag: string;
  absurd: boolean;
  verbindung: "satzreihe" | "satzgefuege";
  /** Die Karten gemischt, so wie sie im Vorrat liegen. */
  vorrat: number[];
  /** Die Reihenfolge des Generators (eine richtige Lösung). */
  loesung: number[];
  /** Relativsatz statt Nebensatz mit Konjunktion. */
  relativ: boolean;
  /** Relativsatz: die Karte mit dem Nomen, auf das er sich bezieht. */
  bezugKarte: number;
  /** Satzgefüge: wo der Nebensatz stehen soll (vorn, mitte), sonst frei. */
  stelle?: "vorn" | "mitte" | undefined;
  /** Je Karte ihr Tauschschlüssel; Karten mit gleichem Schlüssel dürfen den Teilsatz wechseln, „“ = fest. */
  tausch: string[];
}
export type Antwort = number[];

export function generate(seed: number, d: Props & { stelle?: string | undefined }): Aufgabe {
  const stelle =
    d.stelle === "vorn" || d.stelle === "mitte"
      ? d.stelle
      : d.stelle === "wechselnd"
        ? seed % 2 === 0
          ? "mitte"
          : "vorn"
        : undefined;
  // „mitte“: hinter dem Pfosten des Hauptsatzes steht ein Objekt, vor das der Nebensatz rücken kann
  const mitteGeht = (s: Satz) => {
    const t0 = s.teilsaetze[0]?.karten ?? [];
    const p = t0.findIndex((ki) => s.karten[ki]?.woerter.includes(s.teilsaetze[0]?.finit ?? -1));
    return t0.slice(p + 1).some((ki) => s.karten[ki]?.rolle === "objekt");
  };
  const satz = satzDerAufgabe(
    seed,
    d,
    (s) =>
      s.teilsaetze.length === 2 && !nomAkkIrgendwo(s) && !genDatMehrdeutig(s) && (stelle !== "mitte" || mitteGeht(s)),
  );
  const g = gefuege(satz, "karte");
  // ohne Komma in den Karten: Das Kind baut den Satz, die Zeichen sind nicht gefragt
  const einheiten = g.einheiten.map((e) => ({
    ...e,
    text: e.text.replace(/,$/, ""),
    gross: e.gross.replace(/,$/, ""),
  }));
  let loesung = g.karten.map((_, i) => i);
  if (stelle && verbindungVon(satz) === "satzgefuege" && satz.teilsaetze[1]?.bezug === undefined) {
    const haupt = loesung.filter((k) => g.karten[k]?.teilsatz === 0);
    const neben = loesung.filter((k) => g.karten[k]?.teilsatz === 1);
    const p = haupt.findIndex((k) => g.karten[k]?.einheiten.some((e) => g.pfostenAlle.includes(e)));
    loesung =
      stelle === "vorn"
        ? [...neben, ...haupt.slice(p, p + 1), ...haupt.slice(0, p), ...haupt.slice(p + 1)]
        : [...haupt.slice(0, p + 1), ...neben, ...haupt.slice(p + 1)];
  }
  const vorrat = mische(loesung, seed);
  const verbindung = verbindungVon(satz) === "satzgefuege" ? "satzgefuege" : "satzreihe";
  const relativ = satz.teilsaetze[1]?.bezug !== undefined;
  const bezugKarte = relativ ? (satz.woerter[satz.teilsaetze[1]?.bezug ?? -1]?.karte ?? -1) : -1;
  const mitStelle = stelle && verbindung === "satzgefuege" && !(satz.teilsaetze[1]?.bezug !== undefined);
  const auftrag = t(
    d,
    relativ
      ? "sk.auftrag.bauen.relativ"
      : mitStelle
        ? `sk.auftrag.bauen.satzgefuege-${stelle}`
        : `sk.auftrag.bauen.${verbindung}`,
  );
  const finit = new Set(satz.teilsaetze.map((x) => x.finit));
  const pronomen = relativ ? satz.teilsaetze[1]?.karten[0] : undefined;
  const tausch = satz.karten.map((k, ki) => {
    if (!["subjekt", "objekt", "adverbiale"].includes(k.rolle)) return "";
    if (k.woerter.some((w) => finit.has(w)) || ki === pronomen || ki === bezugKarte) return "";
    if (k.rolle === "adverbiale") return "adverbiale";
    const kern = k.woerter.map((i) => satz.woerter[i]).find((w) => w?.wortart === "nomen" || w?.wortart === "pronomen");
    const m = kern?.merkmale;
    return `${k.rolle}:${k.fall ?? ""}:${m?.numerus ?? ""}:${m?.person ?? 3}`;
  });
  return {
    modus: "bauen",
    einheit: "karte",
    ...g,
    einheiten,
    auftrag,
    absurd: satz.absurd,
    verbindung,
    vorrat,
    loesung,
    relativ,
    bezugKarte,
    tausch,
    ...(mitStelle ? { stelle } : {}),
  };
}

/**
 * Alle erlaubten Zuordnungen der Karten zu den Teilsätzen: die des Generators zuerst, dann jede, in der Karten mit
 * gleichem Tauschschlüssel den Teilsatz wechseln (je Teilsatz bleiben gleich viele Karten jedes Schlüssels).
 */
export function zuordnungen(task: Aufgabe): number[][] {
  const start = task.karten.map((k) => k.teilsatz);
  let alle = [start];
  const schluessel = [...new Set((task.tausch ?? []).filter((x) => x))];
  for (const s of schluessel) {
    const ks = task.karten.map((_, i) => i).filter((i) => task.tausch[i] === s);
    const n0 = ks.filter((k) => start[k] === 0).length;
    if (n0 === 0 || n0 === ks.length) continue;
    // alle Teilmengen von ks mit n0 Karten in Teilsatz 0
    const teil: number[][] = [];
    for (let m = 0; m < 1 << ks.length; m++) {
      const in0 = ks.filter((_, j) => m & (1 << j));
      if (in0.length === n0) teil.push(in0);
    }
    const neu: number[][] = [];
    for (const z of alle)
      for (const in0 of teil) {
        const y = [...z];
        for (const k of ks) y[k] = in0.includes(k) ? 0 : 1;
        neu.push(y);
      }
    alle = neu.slice(0, 256);
  }
  // die des Generators bleibt die erste
  const key = (z: number[]) => z.join();
  return [start, ...alle.filter((z) => key(z) !== key(start))];
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.length === task.karten.length && task.karten.every((_, i) => a.includes(i));

const istPfosten = (task: Aufgabe, k: number) =>
  task.karten[k]?.einheiten.some((e) => task.pfostenAlle.includes(e)) ?? false;
const istKonj = (task: Aufgabe, k: number) => task.karten[k]?.rolle === "konjunktion";

/** Der erste Fehler im Bau, als id einer Meldung, oder undefined, wenn alles stimmt. */
function fehlerBei(task: Aufgabe, a: Antwort, zu: number[]): string | undefined {
  const ts = (k: number) => zu[k] ?? 0;
  const pos = (k: number | undefined) => a.indexOf(k ?? -1);
  const haupt = a.filter((k) => ts(k) === 0);
  const zweiter = a.filter((k) => ts(k) === 1);
  const stueck = (ks: number[]) => {
    const p = ks.map((k) => pos(k)).sort((x, y) => x - y);
    return p.every((x, i) => i === 0 || x === (p[i - 1] ?? 0) + 1);
  };
  const vorPfosten = (ks: number[]) => ks.findIndex((k) => istPfosten(task, k));
  if (task.verbindung === "satzreihe") {
    // zwei Hauptsätze in beliebiger Reihenfolge, das Verbindungswort dazwischen
    const konj = zweiter.find((k) => istKonj(task, k));
    const rest = zweiter.filter((k) => !istKonj(task, k));
    if (!stueck(haupt) || !stueck(rest)) return "sk.bauen.getrennt";
    const kp = pos(konj);
    const zwischen =
      (pos(haupt[haupt.length - 1]) === kp - 1 && pos(rest[0]) === kp + 1) ||
      (pos(rest[rest.length - 1]) === kp - 1 && pos(haupt[0]) === kp + 1);
    if (!zwischen) return "sk.bauen.konjunktion";
    if (vorPfosten(haupt) !== 1 || vorPfosten(rest) !== 1) return "sk.bauen.hauptsatz-reihe";
    return undefined;
  }
  // Satzgefüge oder Relativsatz: Teilsatz 1 ist der Nebensatz, am Stück; der Hauptsatz darf ihn umschließen
  const neben = zweiter;
  const erstes = neben[0];
  if (!stueck(neben)) return "sk.bauen.getrennt";
  if (task.relativ) {
    if (pos(erstes) !== pos(task.bezugKarte) + 1) return "sk.bauen.relativ-stelle";
    const pronomen = task.loesung.find((k) => task.karten[k]?.teilsatz === 1);
    if (erstes !== pronomen) return "sk.bauen.einleitung-relativ";
  } else if (!istKonj(task, erstes ?? -1)) return "sk.bauen.einleitung";
  if (!istPfosten(task, neben[neben.length - 1] ?? -1)) return "sk.bauen.nebensatz";
  const p = vorPfosten(haupt);
  if (pos(erstes) < pos(haupt[0])) return p === 0 ? undefined : "sk.bauen.hauptsatz";
  if (p !== 1) return "sk.bauen.hauptsatz";
  // ein Nebensatz mit Konjunktion steht nicht zwischen der ersten Karte und dem Pfosten
  if (!task.relativ && pos(erstes) < pos(haupt[p])) return "sk.bauen.hauptsatz";
  return undefined;
}

const RANG = [
  "sk.bauen.getrennt",
  "sk.bauen.konjunktion",
  "sk.bauen.relativ-stelle",
  "sk.bauen.einleitung-relativ",
  "sk.bauen.einleitung",
  "sk.bauen.nebensatz",
  "sk.bauen.hauptsatz-reihe",
  "sk.bauen.hauptsatz",
  "sk.bauen.stelle-vorn",
  "sk.bauen.stelle-mitte",
];
/** Kein Fehler, wenn eine erlaubte Zuordnung passt; sonst der Fehler der Zuordnung, die am weitesten kommt. */
function fehler(task: Aufgabe, a: Antwort): string | undefined {
  let best: string | undefined;
  for (const zu of zuordnungen(task)) {
    let f = fehlerBei(task, a, zu);
    if (f === undefined && task.stelle) {
      const neben = a.filter((k) => zu[k] === 1);
      const erster = a.indexOf(neben[0] ?? -1);
      const letzter = a.indexOf(neben[neben.length - 1] ?? -1);
      const ort = erster === 0 ? "vorn" : letzter === a.length - 1 ? "hinten" : "mitte";
      if (ort !== task.stelle) f = `sk.bauen.stelle-${task.stelle}`;
    }
    if (f === undefined) return undefined;
    if (best === undefined || RANG.indexOf(f) > RANG.indexOf(best)) best = f;
  }
  return best;
}

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && fehler(task, answer) === undefined;

export const solution = (task: Aufgabe): Antwort => [...task.loesung];

/** Typischer Fehler: im Nebensatz den Pfosten an die zweite Stelle gelegt (wie im Hauptsatz). */
export function wrong(task: Aufgabe): Antwort {
  const a = [...task.loesung];
  const zweiter = a.filter((k) => (task.karten[k]?.teilsatz ?? 0) === 1);
  const p = zweiter.find((k) => istPfosten(task, k));
  if (p !== undefined && zweiter.length > 2) {
    const ohne = a.filter((k) => k !== p);
    ohne.splice(ohne.indexOf(zweiter[0] ?? 0) + 1, 0, p);
    if (!check(task, ohne)) return ohne;
  }
  return [...a].reverse();
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer)) return undefined;
  const f = fehler(task, answer);
  return f ? t(d, f) : undefined;
}

/** Der gelegte Satz als Text, mit Komma an der Grenze zum Nebensatz und vor „aber“ und „denn“. */
export const satzAus = (task: Aufgabe, answer: Antwort) => {
  // die Zuordnung der Karten zu den Teilsätzen, die zu diesem Bau passt (sonst die des Generators)
  const zu =
    zuordnungen(task).find((z) => fehlerBei(task, answer, z) === undefined) ?? task.karten.map((k) => k.teilsatz);
  const ts = (k: number | undefined) => zu[k ?? -1] ?? -1;
  // Komma nur am Anfang und am Ende des (ersten zusammenhängenden) Nebensatzes
  const ersterN = answer.findIndex((k) => ts(k) === 1);
  let letzterN = ersterN;
  while (letzterN >= 0 && ts(answer[letzterN + 1]) === 1) letzterN++;
  const s = answer
    .map((k, i) => {
      const txt = (task.karten[k]?.einheiten ?? []).map((e) => task.einheiten[e]?.text ?? "").join(" ");
      const anfang = i === 0 ? txt.charAt(0).toUpperCase() + txt.slice(1) : txt;
      const naechste = answer[i + 1];
      const grenze = naechste !== undefined && ts(naechste) !== ts(k);
      // Satzreihe: das Komma gehört vor „aber“ und „denn“, gleich in welcher Reihenfolge die Hauptsätze stehen
      const komma =
        task.verbindung === "satzgefuege"
          ? grenze && (i + 1 === ersterN || i === letzterN)
          : naechste !== undefined &&
            /^(aber|denn)$/.test(task.einheiten[task.karten[naechste]?.einheiten[0] ?? -1]?.text ?? "");
      return anfang + (komma ? "," : "");
    })
    .join(" ");
  return s + task.ende;
};

const kartenText = (task: Aufgabe, k: number) =>
  (task.karten[k]?.einheiten ?? []).map((e) => task.einheiten[e]?.text ?? "").join(" ");

export function describe(task: Aufgabe): { task: string; solution: string } {
  return {
    task: `${task.auftrag}\n\nDie Karten: ${task.vorrat.map((k) => `„${kartenText(task, k)}“`).join(" · ")}`,
    solution: `Zum Beispiel: „${satzAus(task, task.loesung)}“`,
  };
}
export const show = (answer: Antwort, task: Aufgabe) => satzAus(task, answer);
export const template = (_d: Props) => `Die Karten: {Karten}. {Auftrag}`;
export const params = (task: Aufgabe) => ({
  Karten: task.vorrat.map((k) => kartenText(task, k)).join(" · "),
  Auftrag: task.auftrag,
});
/** Je Fehler aus `about.mistakes`: Pfosten im Nebensatz an zweiter Stelle (9). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const m: (Antwort | undefined)[] = [];
  m[9] = wrong(task);
  return m;
}
