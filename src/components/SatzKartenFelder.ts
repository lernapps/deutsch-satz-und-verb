// K-04 Satzglied-Karten, Modus `felder` (Feldermodell). Zuerst gebaut in lernapps/deutsch-satz-und-verb
// (src/components/SatzKartenFelder.ts), nach docs/konzepte/K-04-satzkarten.md. Kopien nennen diese Herkunft.
//
// Aufgabe: ein Satz als Karten in Satzreihenfolge, darunter fünf Felder. Die Antwort ist je Karte ein Feld
// (0 Vorfeld … 4 Nachfeld, -1 ohne Feld). Die Sätze setzt `generate` aus kuratierten Satzteilen zusammen
// (src/data/saetze.yaml), damit Haupt- und Nebensatz zusammenpassen; die Felder stehen damit vorher fest.
import { zufall } from "./Satzbaukasten.ts";
import { type Grundaufgabe, type Props, t } from "./SatzKartenKern.ts";

export const FELDER = ["vorfeld", "linkeKlammer", "mittelfeld", "rechteKlammer", "nachfeld"] as const;
const [VF, LK, MF, RK, NF] = [0, 1, 2, 3, 4];

export interface Satzteile {
  id: string;
  absurd?: boolean | undefined;
  karten: string[];
  praesens: string[];
  perfekt: string[];
  modal: string[];
  befehl?: string[] | undefined;
  befehlKarten?: string[] | undefined;
  ns: { konj: string; karten: string[]; praesens: string[]; perfekt: string[] };
}

/** Ein fest vorgegebener Satz (variante „fest“): jede Karte mit ihrem Feld. */
export interface FesterSatz {
  id: string;
  art?: string | undefined;
  /** In Satzreihenfolge. feld: 0 Vorfeld … 4 Nachfeld. Genau ein Teil hat finit (das gebeugte Verb). */
  teile: { text: string; feld: number; verb?: boolean | undefined; finit?: boolean | undefined }[];
  /** Satzzeichen am Ende, sonst „.“. */
  ende?: string | undefined;
  auftrag?: string | undefined;
}

export interface FelderProps extends Props {
  saetze?: Satzteile[] | undefined;
  /** klammer, alle, leer, nebensatz, gefuege, gemischt, fest. */
  variante?: string | undefined;
  /** variante „fest“: die Sätze. */
  feste?: FesterSatz[] | undefined;
  /** variante „fest“: nur Sätze dieser Art. */
  art?: string | undefined;
}

export interface Aufgabe extends Grundaufgabe {
  modus: "felder";
  variante: string;
  /** Der ganze Satz als Text. */
  satz: string;
  /** Feld je Karte (-1: die Karte bleibt ohne Feld). */
  soll: number[];
  /** Das Feld je Karte nach dem Feldermodell, auch für Karten, die liegen bleiben dürfen. */
  feld: number[];
  /** Karten, die Teile des Prädikats sind (im Nebensatz auch die Konjunktion nicht). */
  verbteile: number[];
  /** Die Karte mit dem gebeugten Verb. */
  finit: number;
  /** Die Karte, die ein ganzer Nebensatz ist (nur gefuege). */
  neben?: number | undefined;
}
export type Antwort = number[];

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);

type Stueck = { text: string; feld: number; verb?: boolean; finit?: boolean; neben?: boolean };

/** Die Karten eines Satzes in der Reihenfolge des Satzes, jede mit ihrem Feld. */
function hauptsatz(karten: string[], klammer: string[], vorn: string | undefined): Stueck[] {
  const rest = karten.filter((k) => k !== vorn);
  const out: Stueck[] = [];
  if (vorn !== undefined) out.push({ text: vorn, feld: VF });
  out.push({ text: klammer[0] ?? "", feld: LK, verb: true, finit: true });
  out.push(...rest.map((text) => ({ text, feld: MF })));
  if (klammer[1]) out.push({ text: klammer[1], feld: RK, verb: true });
  return out;
}

const nsText = (s: Satzteile, form: "praesens" | "perfekt") => [s.ns.konj, ...s.ns.karten, ...s.ns[form]].join(" ");

function satzAus(teile: Stueck[], ende: string): string {
  return (
    teile
      .map((x, i) => {
        const text = i === 0 ? gross(x.text) : x.text;
        // Komma vor und nach dem Nebensatz als Karte
        const komma = i < teile.length - 1 && (x.neben || teile[i + 1]?.neben);
        return text + (komma ? "," : "");
      })
      .join(" ") + ende
  );
}

interface Gebaut {
  variante: string;
  teile: Stueck[];
  ende: string;
  satz: string;
  auftrag: string;
  absurd: boolean;
}

// Ein Komma am Ende eines Teils steht im Satz, nicht auf der Karte: Es verriete, wo ein Teilsatz endet.
function baueFest(seed: number, d: FelderProps): Gebaut {
  const pool = (d.feste ?? []).filter((s) => d.art === undefined || s.art === d.art);
  if (pool.length === 0) throw new Error("keine festen Sätze");
  const s = zufall(seed * 7727 + 3).wahl(pool);
  const ende = s.ende ?? ".";
  const satz = s.teile.map((x, i) => (i === 0 ? gross(x.text) : x.text)).join(" ") + ende;
  const teile = s.teile.map((x) => ({
    text: x.text.replace(/,$/, ""),
    feld: x.feld,
    verb: !!(x.verb || x.finit),
    finit: !!x.finit,
    // Ein Teil im Nachfeld bekommt bei einem Fehler die Meldung zum Nachfeld.
    neben: x.feld === NF,
  }));
  const auftrag = s.auftrag ?? t(d, "sk.auftrag.felder.alle");
  return { variante: "fest", teile, ende, satz, auftrag, absurd: false };
}

function baue(seed: number, d: FelderProps): Gebaut {
  if (d.variante === "fest") return baueFest(seed, d);
  const z = zufall(seed * 7727 + 3);
  // „gemischt“: die letzte Runde, jede Aufgabe aus einer anderen Variante.
  const variante =
    d.variante === "gemischt" ? z.wahl(["alle", "leer", "gefuege", "nebensatz"] as const) : (d.variante ?? "alle");
  const alle = d.saetze ?? [];
  // Verrückte Sätze nur zur Auflockerung: etwa einer von sieben.
  const absurd = z.zahl() < 0.14;
  const pool = alle.filter((s) => !!s.absurd === absurd && (variante !== "leer" || !!s.befehl));
  const s = z.wahl(pool.length > 0 ? pool : alle);
  if (!s) throw new Error("keine Sätze");
  const form = z.wahl(["praesens", "perfekt", "modal"] as const);
  if (variante === "nebensatz") {
    const zf = form === "perfekt" ? "perfekt" : "praesens";
    const haupt = hauptsatz(s.karten, s[zf], s.karten[z.ganz(2)]);
    const verb = s.ns[zf];
    const teile: Stueck[] = [
      { text: s.ns.konj, feld: LK },
      ...s.ns.karten.map((text) => ({ text, feld: MF })),
      ...verb.map((text, i) => ({ text, feld: RK, verb: true, finit: i === verb.length - 1 })),
    ];
    const satz = `${satzAus(haupt, "").trim()}, ${nsText(s, zf)}.`;
    return {
      variante,
      teile,
      ende: "",
      satz,
      auftrag: t(d, "sk.auftrag.felder.nebensatz", { neben: nsText(s, zf) }),
      absurd: !!s.absurd,
    };
  }
  if (variante === "gefuege") {
    const zf = form === "perfekt" ? "perfekt" : "praesens";
    const vorn = z.zahl() < 0.5;
    const ns: Stueck = { text: nsText(s, zf), feld: vorn ? VF : NF, neben: true };
    const teile = vorn
      ? [ns, ...hauptsatz(s.karten, s[form], undefined)]
      : [...hauptsatz(s.karten, s[form], z.wahl(s.karten)), ns];
    return {
      variante,
      teile,
      ende: ".",
      satz: satzAus(teile, "."),
      auftrag: t(d, "sk.auftrag.felder.gefuege"),
      absurd: !!s.absurd,
    };
  }
  let art = "aussage";
  if (variante === "leer") art = z.wahl(["aussage", "frage", "befehl", "frage", "befehl"]);
  if (variante === "klammer" && z.zahl() < 0.25) art = "frage";
  if (variante === "alle") art = z.wahl(["aussage", "aussage", "aussage", "frage", "befehl"]);
  let teile: Stueck[];
  let ende = ".";
  if (art === "befehl" && s.befehl) {
    teile = hauptsatz(s.befehlKarten ?? s.karten.slice(1), s.befehl, undefined);
    ende = "!";
  } else {
    // In der Variante „leer“ bleibt bei einer Aussage auch die rechte Klammer leer.
    const klammer = variante === "leer" && art === "aussage" ? [s.praesens[0] ?? "", ""] : s[form];
    const f = variante === "leer" && art === "aussage" && s.praesens[1] ? s.modal : klammer;
    teile = hauptsatz(s.karten, f, art === "frage" ? undefined : z.wahl(s.karten));
    if (art === "frage") ende = "?";
  }
  const auftrag = t(d, `sk.auftrag.felder.${variante === "klammer" || variante === "leer" ? variante : "alle"}`);
  return { variante, teile, ende, satz: satzAus(teile, ende), auftrag, absurd: !!s.absurd };
}

export function generate(seed: number, d: FelderProps): Aufgabe {
  const g = baue(seed, d);
  const variante = g.variante;
  const einheiten = g.teile.map((x, i) => ({
    text: x.text,
    gross: i === 0 ? gross(x.text) : x.text,
    karte: i,
    pfosten: !!x.finit,
    wortart: x.verb ? "verb" : "",
  }));
  const verbteile = g.teile.flatMap((x, i) => (x.verb ? [i] : []));
  const finit = g.teile.findIndex((x) => x.finit);
  const neben = g.teile.findIndex((x) => x.neben);
  return {
    modus: "felder",
    einheit: "karte",
    einheiten,
    karten: g.teile.map((_, i) => ({ einheiten: [i], rolle: "", pflicht: true })),
    pfosten: finit,
    ende: g.ende,
    auftrag: g.auftrag,
    absurd: g.absurd,
    variante,
    satz: g.satz,
    soll: g.teile.map((x) => (variante === "klammer" && !x.verb ? -1 : x.feld)),
    feld: g.teile.map((x) => x.feld),
    verbteile,
    finit,
    neben: neben >= 0 ? neben : undefined,
  };
}

const gueltig = (task: Aufgabe, answer: unknown): answer is Antwort =>
  Array.isArray(answer) && answer.length === task.soll.length;

// Bei „nur die Klammer“ darf eine andere Karte liegen bleiben (-1) oder in ihrem richtigen Feld liegen.
const passt = (task: Aufgabe, i: number, f: number | undefined) =>
  f === task.soll[i] || (task.soll[i] === -1 && f === task.feld[i]);

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && task.soll.every((_, i) => passt(task, i, answer[i]));

export const solution = (task: Aufgabe): Antwort => [...task.soll];

/** Typischer Fehler: Klammerteile vertauscht, sonst eine zweite Karte ins Vorfeld. */
export function wrong(task: Aufgabe): Antwort {
  if (task.variante === "klammer" || task.variante === "nebensatz") {
    const a = [...task.soll];
    for (const i of task.verbteile) a[i] = task.soll[i] === LK ? RK : LK;
    return a;
  }
  const i = task.soll.findIndex((f) => f === MF);
  const a = [...task.soll];
  if (i >= 0) a[i] = VF;
  else a[task.finit] = MF;
  return a;
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const falsch = task.soll.map((_, i) => !passt(task, i, answer[i]));
  const text = (i: number) => task.einheiten[i]?.text ?? "";
  // Ein Nebensatz: als Variante, oder ein fester Satz mit dem gebeugten Verb in der rechten Klammer.
  const nebensatz = task.variante === "nebensatz" || (task.variante === "fest" && task.soll[task.finit] === RK);
  // Im Nebensatz spricht die Meldung nur den ersten Fehler an: Die ganze Regel wäre schon die Lösung.
  if (nebensatz) {
    const i = falsch.findIndex((f) => f);
    const id = i === task.finit ? "finit" : task.verbteile.includes(i) ? "verb" : task.soll[i] === LK ? "konj" : "rest";
    return t(d, `sk.felder.r.neben-${id}`, { karte: text(i) });
  }
  if (task.verbteile.some((i) => falsch[i])) {
    const infinit = task.verbteile.find((i) => i !== task.finit && answer[i] === LK);
    return infinit !== undefined
      ? t(d, "sk.felder.r.klammer-infinit", { wort: text(infinit) })
      : t(d, "sk.felder.r.klammer-finite");
  }
  const zuviel = falsch.findIndex((f, i) => f && !task.verbteile.includes(i) && (answer[i] === LK || answer[i] === RK));
  if (zuviel >= 0) return t(d, "sk.felder.r.klammer-zuviel", { karte: text(zuviel) });
  if (task.variante === "klammer" && !task.verbteile.some((i) => falsch[i])) {
    const i = falsch.findIndex((f) => f);
    return t(d, "sk.felder.r.klammer-rest", { karte: text(i) });
  }
  if (answer.filter((f) => f === VF).length > 1) return t(d, "sk.felder.r.vorfeld-zuviel");
  const erste = falsch.findIndex((f) => f);
  if (answer[erste] === -1) return t(d, "sk.felder.r.fehlt");
  if (task.neben !== undefined && falsch[task.neben]) return t(d, "sk.felder.r.nachfeld", { karte: text(task.neben) });
  return t(d, "sk.felder.r.seite", { karte: text(erste) });
}

const feldName = (d: Props, f: number) => t(d, `sk.feld.${FELDER[f]}`);
const liste = (task: Aufgabe, a: Antwort, d: Props) =>
  task.einheiten.flatMap((e, i) => ((a[i] ?? -1) >= 0 ? [`${e.text}: ${feldName(d, a[i] as number)}`] : [])).join("; ");

export const describe = (task: Aufgabe, d: Props) => ({
  task: `${task.auftrag}\n\n${t(d, "sk.felder.satz", { satz: task.satz })}`,
  solution: t(d, "sk.felder.loesung", { liste: liste(task, task.soll, d) }),
});
export const show = (answer: Antwort, task: Aufgabe, d: Props) => liste(task, answer, d);
export const template = (_d: Props) => "{Auftrag} Satz: „{Satz}“";
export const params = (task: Aufgabe) => ({ Auftrag: task.auftrag, Satz: task.satz });

/** Die Fehler 12 bis 14 in `about.mistakes` (SatzKarten.ts). */
export function mistakes(task: Aufgabe): (Antwort | undefined)[] {
  const out: (Antwort | undefined)[] = Array.from({ length: 11 }, () => undefined);
  const klammer = task.variante === "klammer" || task.variante === "nebensatz" ? wrong(task) : undefined;
  // Bei festen Sätzen nur, wenn wirklich eine zweite Karte ins Vorfeld kommt.
  const zweiVorn = task.soll.includes(VF) && task.soll.includes(MF);
  const vorfeld =
    task.variante === "alle" || task.variante === "leer" || (task.variante === "fest" && zweiVorn)
      ? wrong(task)
      : undefined;
  const neben = task.variante === "nebensatz" ? wrong(task) : undefined;
  return [...out, klammer, vorfeld, neben];
}
