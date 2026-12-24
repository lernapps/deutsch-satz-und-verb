// K-04 Satzglied-Karten, Modus `ersetzen` (Ersatzprobe). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzKartenErsetzen.ts). Kopien nennen diese Herkunft.
//
// Aufgabe: der Satz als Karten, eine Nominalgruppe ist markiert, dazu Angebote. Prop `ersatz`: „pronomen“ (Standard)
// ersetzt die Karte durch ein Personalpronomen; „fragewort“ fragt nach ihr (die Frage steht mit Lücke vorn).
// „verbform“ (Übereinstimmungsprobe, Fund der Fable-Prüfung): Der Pfosten ist eine Lücke, das Kind wählt die Form, die
// zum Subjekt passt; eine andere Karte steht im anderen Numerus, damit die Form nicht am nächsten Nomen hängt.
// Antwort: [Index des Angebots]. check (K-04): Das Angebot passt in Fall, Genus und Numerus (Verbform: in Person und
// Numerus zum Subjekt).
import { type Kasus, haupt, praesens, type Satz } from "./Satzbaukasten.ts";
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
  wahlFuer,
} from "./SatzKartenKern.ts";

export interface ErsetzenProps extends Props {
  /** pronomen (Standard), fragewort oder verbform. */
  ersatz?: string | undefined;
}

export interface Aufgabe extends Grundaufgabe {
  modus: "ersetzen";
  ersatz: "pronomen" | "fragewort" | "verbform";
  /** Die markierte Karte (Index in `karten`). */
  ziel: number;
  angebote: string[];
  /** Die richtigen Angebote (Text). */
  richtig: string[];
  /** Kasus der Karte, für die Rückmeldung. */
  fall: Kasus;
}
export type Antwort = number[];

// 3. Person: nom, gen, dat, akk
const PERSONAL: Record<string, string[]> = {
  m: ["er", "seiner", "ihm", "ihn"],
  f: ["sie", "ihrer", "ihr", "sie"],
  n: ["es", "seiner", "ihm", "es"],
  pl: ["sie", "ihrer", "ihnen", "sie"],
};
const KASUS: Kasus[] = ["nom", "gen", "dat", "akk"];
const BELEBT = ["person", "tier"];
const FRAGE: Record<Kasus, [string, string]> = {
  nom: ["wer", "was"],
  gen: ["wessen", "wessen"],
  dat: ["wem", "wem"],
  akk: ["wen", "was"],
};

/** Kern der Karte: Nomen (bei einer Präpositionalgruppe nicht gefragt). */
function kern(satz: Satz, karteImSatz: number) {
  const k = satz.karten[karteImSatz];
  if (!k || k.form !== "nominalgruppe" || !k.fall) return undefined;
  const w = k.woerter.map((i) => satz.woerter[i]).find((x) => x?.wortart === "nomen");
  return w ? { k, w } : undefined;
}

/** Numerus des Kerns einer Karte (Nomen oder Pronomen), oder undefined. */
function numerusVon(satz: Satz, karteImSatz: number) {
  const k = satz.karten[karteImSatz];
  const w = k?.woerter.map((i) => satz.woerter[i]).find((x) => x?.wortart === "nomen" || x?.wortart === "pronomen");
  return w?.merkmale.numerus;
}

/** Übereinstimmungsprobe: der Pfosten als Lücke, die Formen des Verbs zur Wahl. */
function verbform(seed: number, d: ErsetzenProps): Aufgabe {
  const passt = (s: Satz) => {
    const t0 = s.teilsaetze[0];
    if (!t0 || s.teilsaetze.length !== 1 || nomAkkMehrdeutig(s) || genDatMehrdeutig(s)) return false;
    const fin = s.woerter[t0.finit];
    if (!fin || fin.merkmale.zeitform !== "praesens" || !d.verben.some((v) => v.id === fin.lex)) return false;
    const subj = t0.karten.find((ki) => s.karten[ki]?.rolle === "subjekt");
    if (subj === undefined || s.karten[subj]?.form === "pronomen") return false;
    // mit Begleiter: „Onkel“ allein ist Singular oder Plural, erst „der Onkel“/„die Onkel“ entscheidet
    if (s.woerter[s.karten[subj]?.woerter[0] ?? -1]?.wortart !== "artikel") return false;
    const n = numerusVon(s, subj);
    // eine andere Nominalgruppe im anderen Numerus, damit die Form nicht am nächsten Nomen hängt
    return t0.karten.some((ki) => ki !== subj && s.karten[ki]?.rolle === "objekt" && numerusVon(s, ki) !== n);
  };
  // weitersuchen, bis ein Satz passt (satzDerAufgabe gibt nach 40 Versuchen den letzten zurück)
  let satz = satzDerAufgabe(seed, d, passt);
  for (let r = 1; r < 20 && !passt(satz); r++) satz = satzDerAufgabe(seed + r * 1000003, d, passt);
  const g = einheitenAus(satz, "karte");
  const t0 = satz.teilsaetze[0];
  const fin = satz.woerter[t0?.finit ?? -1];
  const v = d.verben.find((x) => x.id === fin?.lex);
  const richtigForm = haupt(fin?.text ?? "").toLowerCase();
  const formen = v
    ? (
        [
          [3, "sg"],
          [3, "pl"],
        ] as const
      ).map(([p, n]) => haupt(praesens(v, p, n)))
    : [richtigForm];
  const angebote = [...new Set([richtigForm, ...formen])].sort((a, b) => a.localeCompare(b, "de"));
  const ziel = g.karten.findIndex((k) => k.einheiten.includes(g.pfosten));
  return {
    modus: "ersetzen",
    einheit: "karte",
    ...g,
    ende: endeVon(satz),
    auftrag: t(d, "sk.auftrag.ersetzen.verbform"),
    absurd: satz.absurd,
    ersatz: "verbform",
    ziel,
    angebote,
    richtig: [richtigForm],
    fall: "nom",
  };
}

export function generate(seed: number, d: ErsetzenProps): Aufgabe {
  if (d.ersatz === "verbform") return verbform(seed, d);
  const ersatz = d.ersatz === "fragewort" ? "fragewort" : "pronomen";
  const passt = (s: Satz) =>
    s.teilsaetze.length === 1 &&
    !nomAkkMehrdeutig(s) &&
    !genDatMehrdeutig(s) &&
    (s.teilsaetze[0]?.karten ?? []).some((ki, i) => i > 0 && kern(s, ki));
  const satz = satzDerAufgabe(seed, d, passt);
  const g = einheitenAus(satz, "karte");
  const z = wahlFuer(seed);
  const t0 = satz.teilsaetze[0]?.karten ?? [];
  // bevorzugt ein Objekt (Dativ und Akkusativ verwechseln Kinder), sonst das Subjekt
  const kandidaten = t0.map((ki, i) => ({ i, x: kern(satz, ki) })).filter((c) => c.x);
  const objekte = kandidaten.filter((c) => c.x?.k.rolle === "objekt");
  const wahl = z.wahl(objekte.length > 0 && z.zahl() < 0.75 ? objekte : kandidaten);
  if (!wahl?.x) throw new Error("keine Karte zum Ersetzen");
  const { k, w } = wahl.x;
  const fall = k.fall as Kasus;
  const gn = w.merkmale.numerus === "pl" ? "pl" : (w.merkmale.genus ?? "m");
  let angebote: string[];
  let richtig: string[];
  if (ersatz === "pronomen") {
    const r = PERSONAL[gn]?.[KASUS.indexOf(fall)] ?? "";
    richtig = [r];
    // Ablenker: dieselbe Person in anderen Fällen (ohne Genitiv), dazu dasselbe Fall in anderem Genus
    const kandidat = [
      ...["nom", "dat", "akk"].map((f) => PERSONAL[gn]?.[KASUS.indexOf(f as Kasus)] ?? ""),
      ...["m", "f", "n", "pl"].map((x) => PERSONAL[x]?.[KASUS.indexOf(fall)] ?? ""),
    ];
    angebote = [...new Set(kandidat)].filter(Boolean);
  } else {
    const lex = d.nomen.find((n) => n.id === w.lex);
    const belebt = BELEBT.includes(lex?.gruppe ?? "");
    const r = FRAGE[fall][belebt ? 0 : 1];
    richtig = [r];
    angebote = ["wer", "was", "wen", "wem", "wessen"];
  }
  angebote = [...angebote].sort((a, b) => a.localeCompare(b, "de"));
  const ende = ersatz === "fragewort" ? "?" : endeVon(satz);
  const ziel = karteText(g, wahl.i);
  const auftrag =
    ersatz === "pronomen"
      ? t(d, "sk.auftrag.ersetzen.pronomen", { ziel })
      : t(d, "sk.auftrag.ersetzen.fragewort", { ziel });
  return {
    modus: "ersetzen",
    einheit: "karte",
    ...g,
    ende,
    auftrag,
    absurd: satz.absurd,
    ersatz,
    ziel: wahl.i,
    angebote,
    richtig,
    fall,
  };
}

const gueltig = (task: Aufgabe, a: unknown): a is Antwort =>
  Array.isArray(a) && a.length === 1 && typeof a[0] === "number" && a[0] >= 0 && a[0] < task.angebote.length;

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  gueltig(task, answer) && task.richtig.includes(task.angebote[answer[0] ?? -1] ?? "");

export const solution = (task: Aufgabe): Antwort => [task.angebote.findIndex((a) => task.richtig.includes(a))];

/** Typischer Fehler: Dativ und Akkusativ vertauscht (ihm/ihn, wem/wen), sonst ein anderes Angebot. */
export function wrong(task: Aufgabe): Antwort {
  if (task.ersatz === "verbform") {
    // typischer Fehler: die Form nach der anderen Nominalgruppe (anderer Numerus) gewählt; nimm die erste falsche
    return [task.angebote.findIndex((a) => !task.richtig.includes(a))];
  }
  const tausch: Record<string, string> = {
    ihm: "ihn",
    ihn: "ihm",
    wem: "wen",
    wen: "wem",
    ihnen: "sie",
    ihr: "sie",
    sie: "ihr",
    er: "ihn",
    es: "ihm",
    wer: "wen",
    was: "wem",
    wessen: "wem",
  };
  const r = task.richtig[0] ?? "";
  const i = task.angebote.indexOf(tausch[r] ?? "");
  return [
    i >= 0 && !task.richtig.includes(task.angebote[i] ?? "")
      ? i
      : task.angebote.findIndex((a) => !task.richtig.includes(a)),
  ];
}

const FRAGE_FALL: Record<Kasus, string> = { nom: "Wer oder was?", gen: "Wessen?", dat: "Wem?", akk: "Wen oder was?" };

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props): string | undefined {
  if (!gueltig(task, answer) || check(task, answer)) return undefined;
  const pfosten = task.einheiten[task.pfosten]?.text ?? "";
  if (task.ersatz === "verbform") return t(d, "sk.ersetzen.verbform", { wahl: task.angebote[answer[0] ?? -1] ?? "" });
  return t(d, task.ersatz === "pronomen" ? "sk.ersetzen.pronomen" : "sk.ersetzen.fragewort", {
    ziel: karteText(task, task.ziel),
    wahl: task.angebote[answer[0] ?? -1] ?? "",
    frage: FRAGE_FALL[task.fall],
    pfosten,
  });
}

/** Der Satz mit dem Angebot an Stelle der Karte (bei einer Frage: vorn). */
export function mitAngebot(task: Aufgabe, angebot: string | undefined): string {
  const ids = task.einheiten.map((_, i) => i);
  const ziel = task.karten[task.ziel]?.einheiten[0] ?? -1;
  const ersatz = angebot ?? "___";
  if (task.ersatz === "verbform") {
    const teile = ids.map((id, pos) => {
      const e = task.einheiten[id];
      if (id === task.pfosten) return pos === 0 ? ersatz.charAt(0).toUpperCase() + ersatz.slice(1) : ersatz;
      return pos === 0 ? (e?.gross ?? "") : (e?.text ?? "");
    });
    return teile.join(" ") + task.ende;
  }
  if (task.ersatz === "pronomen") {
    // Ein Pronomen hinter dem Pfosten rückt direkt hinter ihn: „Ein Nachbar zeigt sie dem Kind.“
    const reihe = ziel > task.pfosten ? ids.filter((id) => id !== ziel) : ids;
    if (ziel > task.pfosten) reihe.splice(reihe.indexOf(task.pfosten) + 1, 0, ziel);
    const teile = reihe.map((id, pos) =>
      id === ziel ? ersatz : pos === 0 ? (task.einheiten[id]?.gross ?? "") : (task.einheiten[id]?.text ?? ""),
    );
    const s = teile.join(" ") + task.ende;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // Frage: Fragewort vorn, Pfosten danach, dann der Rest ohne die Karte
  const rest = ids.filter((id) => id !== ziel && id !== task.pfosten);
  const s =
    [ersatz, task.einheiten[task.pfosten]?.text ?? "", ...rest.map((id) => task.einheiten[id]?.text ?? "")].join(" ") +
    task.ende;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function describe(task: Aufgabe): { task: string; solution: string } {
  const r = task.angebote[solution(task)[0] ?? -1] ?? "";
  if (task.ersatz === "verbform")
    return {
      task: `${task.auftrag}\n\nSatz: „${mitAngebot(task, undefined)}“\n\nAngebote: ${task.angebote.join(" · ")}`,
      solution: `„${mitAngebot(task, r)}“ – der Pfosten „${r}“ passt in Person und Numerus zum Subjekt.`,
    };
  return {
    task: `${task.auftrag}\n\nSatz: „${satzText(
      { ...task, ende: "." },
      task.einheiten.map((_, i) => i),
    )}“\n\nAngebote: ${task.angebote.join(" · ")}`,
    solution: `„${mitAngebot(task, r)}“ – „${r}“ steht wie „${karteText(task, task.ziel)}“ im ${{ nom: "Nominativ", gen: "Genitiv", dat: "Dativ", akk: "Akkusativ" }[task.fall]}.`,
  };
}

export const show = (answer: Antwort, task: Aufgabe) => mitAngebot(task, task.angebote[answer[0] ?? -1]);

export const template = (d: ErsetzenProps) =>
  d.ersatz === "verbform"
    ? `Satz: „{Satz}“. ${t(d, "sk.auftrag.ersetzen.verbform")}`
    : `Satz: „{Satz}“. ${t(d, d.ersatz === "fragewort" ? "sk.auftrag.ersetzen.fragewort" : "sk.auftrag.ersetzen.pronomen", { ziel: "{Karte}" })}`;
export const params = (task: Aufgabe) => ({
  Satz:
    task.ersatz === "verbform"
      ? mitAngebot(task, undefined)
      : satzText(
          { ...task, ende: "." },
          task.einheiten.map((_, i) => i),
        ),
  Karte: karteText(task, task.ziel),
});
/** Je Fehler aus `about.mistakes`: nur der vierte (Fall verwechselt) passt zu diesem Modus. */
export const mistakes = (task: Aufgabe): (Antwort | undefined)[] =>
  task.ersatz === "verbform" ? [] : [undefined, undefined, undefined, wrong(task)];
