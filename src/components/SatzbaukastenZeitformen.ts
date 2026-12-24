// Herkunft: Kopie aus lernapps/deutsch-zeitformen, Branch work, Commit e3a76c4, src/components/SatzbaukastenZeitformen.ts.
// Erweiterung des Satzbaukastens (K-15) um die Zeitformen. Zuerst gebaut in lernapps/deutsch-zeitformen
// (src/components/SatzbaukastenZeitformen.ts), E03 Zeitformen. Kopien nennen diese Herkunft im Dateikopf.
//
// Der Kern (Satzbaukasten.ts) baut Sätze im Präsens. Dieses Modul nimmt einen gebauten `Satz` und ändert ihn, ohne
// den Kern anzufassen:
// - `inZeitform` setzt jeden Teilsatz in eine der sechs Zeitformen. Mehrteilige Prädikate bekommen eine zweite
//   Prädikatskarte (Partizip II, Infinitiv): im Hauptsatz am Ende, im Nebensatz vor dem finiten Verb. Trennbare
//   Verben (Feld `trennbar`) stehen im Hauptsatz getrennt („schlief … ein“), im Nebensatz zusammen.
// - `mitZeitangabe` stellt eine Zeitangabe an den Satzanfang (oder ein Signalwort hinter das finite Verb).
// - `gefuege` verbindet zwei Sätze mit einer unterordnenden Konjunktion; der Nebensatz steht hinten.
// - `fehlertext` setzt in einem Text aus Sätzen einer Zeitform einzelne Sätze in eine andere und kennt die Stellen.
// - `praedikat`, `praeteritum`, `hilfsForm`, `verbformen` bilden die Formen aus den Feldern des Lexikons (`praet`,
//   `partizip2`, `hilfsverb`, `klasse`, `trennbar`, `praeteritum`).
// Wörter und Karten bleiben im Format des Kerns; Indizes, Lücken und Text werden neu berechnet.

import {
  haupt,
  type Karte,
  type KonjEintrag,
  type Lexikon,
  type Luecke,
  type Merkmale,
  type Numerus,
  type Person,
  praesens,
  type Satz,
  type Teilsatz,
  type VerbEintrag,
  varianten,
  type Wort,
  type Zeitform,
  zufall,
} from "./Satzbaukasten.ts";

// ---------- Zeitformen und Plätze ----------
export const ZEITFORMEN: Zeitform[] = ["praesens", "praeteritum", "perfekt", "plusquamperfekt", "futur1", "futur2"];
export type Platz = "vorvergangen" | "vergangen" | "jetzt" | "vorzukunft" | "zukunft" | "immer";
/** Die Plätze auf dem Zeitstrahl von links nach rechts; `immer` ist das Band über den ganzen Strahl. */
export const PLAETZE: Platz[] = ["vorvergangen", "vergangen", "jetzt", "vorzukunft", "zukunft", "immer"];
export type Zeitangabe = {
  id: string;
  text: string;
  woerter: string[];
  platz: string;
  dann?: boolean | undefined;
  signal?: boolean | undefined;
};
export type Hilfsverb = "haben" | "sein" | "werden";

const PERSONEN: [Person, Numerus][] = [
  [1, "sg"],
  [2, "sg"],
  [3, "sg"],
  [1, "pl"],
  [2, "pl"],
  [3, "pl"],
];
const index = (p: Person, n: Numerus) => PERSONEN.findIndex(([a, b]) => a === p && b === n);
const HILFSVERBEN: Record<Hilfsverb, { praesens: string[]; praeteritum: string[]; partizip2: string }> = {
  haben: {
    praesens: ["habe", "hast", "hat", "haben", "habt", "haben"],
    praeteritum: ["hatte", "hattest", "hatte", "hatten", "hattet", "hatten"],
    partizip2: "gehabt",
  },
  sein: {
    praesens: ["bin", "bist", "ist", "sind", "seid", "sind"],
    praeteritum: ["war", "warst", "war", "waren", "wart", "waren"],
    partizip2: "gewesen",
  },
  werden: {
    praesens: ["werde", "wirst", "wird", "werden", "werdet", "werden"],
    praeteritum: ["wurde", "wurdest", "wurde", "wurden", "wurdet", "wurden"],
    partizip2: "geworden",
  },
};

/** Eine Form von haben, sein oder werden im Präsens oder Präteritum. */
export function hilfsForm(hv: Hilfsverb, zeit: "praesens" | "praeteritum", p: Person, n: Numerus): string {
  return HILFSVERBEN[hv][zeit][index(p, n)] ?? "";
}

/** Das Verb ohne seinen trennbaren Teil (für Präsens und Präteritum). */
function stammVerb(v: VerbEintrag): VerbEintrag {
  if (!v.trennbar || !v.inf.startsWith(v.trennbar)) return v;
  return { ...v, inf: v.inf.slice(v.trennbar.length) };
}

/**
 * Präteritum einer Person, aus `praet` (1. und 3. Person Singular) nach Regel; Varianten mit |. Schwach (endet auf
 * -e): du strickte-st, wir strickte-n. Stark: du sang-st, wir sang-en; Stamm auf d, t: du fand-est, ihr fand-et;
 * Stamm auf s, ß, z, x, sch: du las-est. Bei trennbaren Verben ohne den trennbaren Teil.
 */
export function praeteritum(v: VerbEintrag, p: Person, n: Numerus): string {
  const liste = v.extra?.["praeteritum"];
  if (Array.isArray(liste)) return String(liste[index(p, n)] ?? "");
  const x = v.praet;
  if (!x) throw new Error(`Verb ${v.id}: praet fehlt`);
  if (p === 1 && n === "sg") return x;
  if (p === 3 && n === "sg") return x;
  if (x.endsWith("e")) return x + (n === "pl" ? (p === 2 ? "t" : "n") : "st");
  const dt = /[dt]$/.test(x);
  const zisch = /(s|ß|z|x|sch)$/.test(x);
  if (n === "pl") return p === 2 ? x + (dt ? "et" : "t") : `${x}en`;
  return x + (dt || zisch ? "est" : "st");
}

/** Die erlaubten Hilfsverben des Perfekts (haben, sein, beide). „schwankt“: keins, der Bauplan meidet das Verb. */
export function hilfsverbe(v: VerbEintrag): ("haben" | "sein")[] {
  const h = v.hilfsverb ?? "";
  if (h === "schwankt" || h === "") return [];
  return varianten(h).filter((x): x is "haben" | "sein" => x === "haben" || x === "sein");
}

/** Taugt das Verb für Sätze in allen Zeitformen? */
export const zeitfaehig = (v: VerbEintrag) =>
  !!v.praet && !!v.partizip2 && hilfsverbe(v).length > 0 && !v.satz && v.id !== "sein";

/** Ein Teil des Prädikats als Wort (ohne Index und Karte). */
export type Teil = { text: string; grund: string; merkmale: Merkmale; form: string; lex?: string };

/**
 * Das Prädikat eines Verbs in einer Zeitform, für Person und Numerus des Subjekts. `finit` ist die Personalform
 * (mit Varianten), `rest` die übrigen Teile in der Reihenfolge des Hauptsatzes („gegossen haben“). Im Hauptsatz
 * steht der trennbare Teil im Präsens und Präteritum im Rest; im Nebensatz hängt er vorn am finiten Verb.
 */
export function praedikat(
  v: VerbEintrag,
  zeitform: Zeitform,
  p: Person,
  n: Numerus,
  opt: { hilfsverb?: "haben" | "sein"; nebensatz?: boolean } = {},
): { finit: Teil; rest: Teil[] } {
  const hv = opt.hilfsverb ?? hilfsverbe(v)[0] ?? "haben";
  const m: Merkmale = { person: p, numerus: n, zeitform, modus: "indikativ", finit: true };
  const infinit = (text: string, grund: string, form: string, lex?: string): Teil => ({
    text,
    grund,
    merkmale: { finit: false },
    form,
    ...(lex ? { lex } : {}),
  });
  const partizip = () => infinit(v.partizip2 ?? "", v.inf, "partizip2", v.id);
  const hilfs = (h: Hilfsverb, zeit: "praesens" | "praeteritum"): Teil => ({
    text: hilfsForm(h, zeit, p, n),
    grund: h,
    merkmale: m,
    form: "hilfsverb",
  });
  if (zeitform === "praesens" || zeitform === "praeteritum") {
    const s = stammVerb(v);
    let text = zeitform === "praesens" ? praesens(s, p, n) : praeteritum(s, p, n);
    const rest: Teil[] = [];
    if (v.trennbar && s !== v) {
      if (opt.nebensatz)
        text = varianten(text)
          .map((t) => v.trennbar + t)
          .join("|");
      else rest.push(infinit(v.trennbar, v.inf, "verbzusatz", v.id));
    }
    return { finit: { text, grund: v.inf, merkmale: m, form: "finit", lex: v.id }, rest };
  }
  if (zeitform === "perfekt") return { finit: hilfs(hv, "praesens"), rest: [partizip()] };
  if (zeitform === "plusquamperfekt") return { finit: hilfs(hv, "praeteritum"), rest: [partizip()] };
  if (zeitform === "futur1")
    return { finit: hilfs("werden", "praesens"), rest: [infinit(v.inf, v.inf, "infinitiv", v.id)] };
  return { finit: hilfs("werden", "praesens"), rest: [partizip(), infinit(hv, hv, "infinitiv")] };
}

/**
 * Alle richtigen Fassungen des Prädikats als Text, in der Stellung des Satzes: Hauptsatz „ist geflogen“ (finit, dann
 * Rest), Nebensatz „geflogen ist“. Varianten (Hilfsverb haben|sein, Formvarianten) sind alle dabei.
 */
export function praedikatTexte(v: VerbEintrag, zeitform: Zeitform, p: Person, n: Numerus, nebensatz = false): string[] {
  const r = new Set<string>();
  const hvs = hilfsverbe(v);
  for (const hv of hvs.length > 0 ? hvs : ["haben" as const]) {
    const pr = praedikat(v, zeitform, p, n, { hilfsverb: hv, nebensatz });
    for (const f of varianten(pr.finit.text)) {
      const rest = pr.rest.map((t) => t.text);
      r.add((nebensatz ? [...rest, f] : [f, ...rest]).join(" "));
    }
  }
  return [...r];
}

/** Die Formen eines Verbs als flache Tabelle (Schlüssel wie `formen` des Kerns, dazu Präteritum und Stammformen). */
export function verbformen(v: VerbEintrag): Record<string, string> {
  const s = stammVerb(v);
  const r: Record<string, string> = { inf: v.inf };
  for (const [p, n] of PERSONEN) {
    r[`praesens.${p}.${n}`] = praesens(s, p, n);
    if (v.praet) r[`praeteritum.${p}.${n}`] = praeteritum(s, p, n);
  }
  if (v.praet) r["praet"] = v.praet;
  if (v.partizip2) r["partizip2"] = v.partizip2;
  if (v.hilfsverb) r["hilfsverb"] = v.hilfsverb;
  if (v.klasse) r["klasse"] = v.klasse;
  if (v.trennbar) r["trennbar"] = v.trennbar;
  return r;
}

// ---------- Satz zerlegen und neu zusammensetzen ----------
type W = Omit<Wort, "i" | "karte" | "bezug"> & { bezug?: W | undefined };
type K = Omit<Karte, "woerter" | "teilsatz"> & { woerter: W[]; luecke: { muss: string; darf: string[] } };
type T = { art: "haupt" | "neben"; karten: K[]; finit: W; einleitung?: W | undefined; bezug?: W | undefined };
type Bau = { satz: Satz; teile: T[] };

const klein = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function zerlege(satz: Satz): Bau {
  const ws: W[] = satz.woerter.map((w) => {
    const { i: _i, karte: _k, bezug: _b, ...rest } = w;
    return { ...rest, merkmale: { ...w.merkmale } };
  });
  satz.woerter.forEach((w, i) => {
    const neu = ws[i];
    if (neu && w.bezug !== undefined) neu.bezug = ws[w.bezug];
  });
  // Satzanfänge wieder klein (Nomen bleiben groß); zusammensetzen schreibt sie neu groß.
  let anfang = true;
  for (const w of satz.woerter) {
    const neu = ws[w.i];
    if (neu && anfang && w.wortart !== "nomen") neu.text = klein(neu.text);
    anfang = satz.luecken.some((l) => l.nach === w.i && l.muss === ".");
  }
  const lueckeNach = new Map(satz.luecken.map((l) => [l.nach, l]));
  const teile: T[] = satz.teilsaetze.map((t) => {
    const karten: K[] = t.karten.map((ki) => {
      const k = satz.karten[ki] as Karte;
      const { woerter, teilsatz: _t, ...rest } = k;
      const letzte = woerter[woerter.length - 1] ?? 0;
      const l = lueckeNach.get(letzte);
      return {
        ...rest,
        woerter: woerter.map((i) => ws[i] as W),
        luecke: { muss: l?.muss ?? "", darf: [...(l?.darf ?? [])] },
      };
    });
    return {
      art: t.art,
      karten,
      finit: ws[t.finit] as W,
      einleitung: t.einleitung !== undefined ? ws[t.einleitung] : undefined,
      bezug: t.bezug !== undefined ? ws[t.bezug] : undefined,
    };
  });
  return { satz, teile };
}

function setzeZusammen(b: Bau, extra: Record<string, unknown> = {}): Satz {
  const woerter: Wort[] = [];
  const karten: Karte[] = [];
  const teilsaetze: Teilsatz[] = [];
  const luecken: Luecke[] = [];
  const nummer = new Map<W, number>();
  const bezuege: [Wort, W][] = [];
  let anfang = true;
  b.teile.forEach((t, ti) => {
    const ks: number[] = [];
    for (const k of t.karten) {
      const ki = karten.length;
      const is: number[] = [];
      for (const w of k.woerter) {
        const { bezug, ...rest } = w;
        const neu: Wort = { ...rest, i: woerter.length, karte: ki, text: anfang ? gross(w.text) : w.text };
        if (bezug) bezuege.push([neu, bezug]);
        anfang = false;
        nummer.set(w, neu.i);
        woerter.push(neu);
        is.push(neu.i);
      }
      const { luecke, woerter: _w, ...rest } = k;
      karten.push({ ...rest, woerter: is, teilsatz: ti });
      ks.push(ki);
      luecken.push({ nach: is[is.length - 1] ?? 0, muss: luecke.muss, darf: [...luecke.darf] });
      if (luecke.muss === ".") anfang = true;
    }
    const ts: Teilsatz = { art: t.art, karten: ks, finit: nummer.get(t.finit) ?? 0 };
    const e = t.einleitung ? nummer.get(t.einleitung) : undefined;
    if (e !== undefined) ts.einleitung = e;
    const bz = t.bezug ? nummer.get(t.bezug) : undefined;
    if (bz !== undefined) ts.bezug = bz;
    teilsaetze.push(ts);
  });
  for (const [w, z] of bezuege) {
    const i = nummer.get(z);
    if (i !== undefined) w.bezug = i;
  }
  const nach = new Map(luecken.map((l) => [l.nach, l.muss]));
  const text = woerter
    .map((w) => w.text + (nach.get(w.i) ?? ""))
    .join(" ")
    .trim();
  const s: Satz = { ...b.satz, text, woerter, karten, teilsaetze, luecken };
  const alt = b.satz.extra ?? {};
  if (Object.keys(alt).length > 0 || Object.keys(extra).length > 0) s.extra = { ...alt, ...extra };
  return s;
}

/** Das Satzende eines Teilsatzes gehört an seine letzte Karte; alle anderen Karten haben keins. */
function letzteLuecke(t: T, muss: { muss: string; darf: string[] }): void {
  for (const k of t.karten) if (k.luecke.muss === "." || k.luecke.muss === ",") k.luecke = { muss: "", darf: [] };
  const l = t.karten[t.karten.length - 1];
  if (l) l.luecke = muss;
}
function satzende(t: T): { muss: string; darf: string[] } {
  const l = t.karten[t.karten.length - 1]?.luecke;
  return l ? { muss: l.muss, darf: [...l.darf] } : { muss: ".", darf: [] };
}

// ---------- Zeitform ----------
export type ZeitformOptionen = {
  /** Hilfsverb des Perfekts, wo beide erlaubt sind; Standard: das erste. */
  hilfsverb?: "haben" | "sein";
};

/**
 * Setzt einen Satz in eine Zeitform: eine für alle Teilsätze oder eine je Teilsatz. Das finite Verb jedes
 * Teilsatzes muss ein Verb des Lexikons sein, das `zeitfaehig` ist (außer im Präsens). Ein Prädikat mit einem
 * zweiten Verb im Infinitiv („geht schwimmen“) kann es nicht umsetzen: es wirft einen Fehler.
 */
export function inZeitform(
  satz: Satz,
  zeitform: Zeitform | Zeitform[],
  lex: Lexikon,
  opt: ZeitformOptionen = {},
): Satz {
  const b = zerlege(satz);
  const zeitformen: Zeitform[] = [];
  b.teile.forEach((t, ti) => {
    const zf = Array.isArray(zeitform) ? (zeitform[ti] ?? zeitform[zeitform.length - 1] ?? "praesens") : zeitform;
    zeitformen.push(zf);
    const lexId = t.finit.lex ?? (t.finit.extra?.["verb"] as string | undefined);
    const v = lex.verben.find((x) => x.id === lexId);
    if (!v) throw new Error(`inZeitform: kein Verb für „${t.finit.text}“`);
    const p = t.finit.merkmale.person ?? 3;
    const n = t.finit.merkmale.numerus ?? "sg";
    const neben = t.art === "neben";
    // Die alten Prädikatsteile entfernen: finites Verb, Teile desselben Verbs, Hilfsverben.
    const fremd = t.karten.some(
      (k) =>
        k.rolle === "praedikat" &&
        k.woerter.some((w) => w.wortart === "verb" && w !== t.finit && w.lex !== v.id && !w.extra?.["hilfsverb"]),
    );
    if (fremd) throw new Error(`inZeitform: Prädikat mit zweitem Verb („${satz.text}“) wird nicht unterstützt`);
    const ende = satzende(t);
    const finitKarte = t.karten.find((k) => k.woerter.includes(t.finit));
    if (!finitKarte) throw new Error("inZeitform: Karte des finiten Verbs fehlt");
    t.karten = t.karten.filter((k) => k === finitKarte || !(k.rolle === "praedikat" && k.extra?.["teil"] === "rest"));
    for (const k of t.karten)
      k.woerter = k.woerter.filter(
        (w) => w === t.finit || !(w.wortart === "verb" && w.lex === v.id && w.merkmale.finit === false),
      );
    t.karten = t.karten.filter((k) => k.woerter.length > 0);
    if (zf !== "praesens" && !zeitfaehig(v)) throw new Error(`inZeitform: Verb ${v.id} taugt nicht für ${zf}`);
    const pr = praedikat(v, zf, p, n, {
      ...(opt.hilfsverb && hilfsverbe(v).includes(opt.hilfsverb) ? { hilfsverb: opt.hilfsverb } : {}),
      nebensatz: neben,
    });
    const finit: W = {
      text: haupt(pr.finit.text),
      grund: pr.finit.grund,
      wortart: "verb",
      merkmale: pr.finit.merkmale,
      ...(pr.finit.lex ? { lex: pr.finit.lex } : {}),
      extra: { verb: v.id, form: pr.finit.form, ...(pr.finit.form === "hilfsverb" ? { hilfsverb: true } : {}) },
    };
    finitKarte.woerter = finitKarte.woerter.map((w) => (w === t.finit ? finit : w));
    t.finit = finit;
    if (pr.rest.length > 0) {
      const rest: K = {
        rolle: "praedikat",
        form: "verb",
        pflicht: true,
        woerter: pr.rest.map((r) => ({
          text: r.text,
          grund: r.grund,
          wortart: "verb" as const,
          merkmale: r.merkmale,
          ...(r.lex ? { lex: r.lex } : {}),
          extra: { verb: v.id, form: r.form, ...(r.lex ? {} : { hilfsverb: true }) },
        })),
        extra: { teil: "rest" },
        luecke: { muss: "", darf: [] },
      };
      if (neben) {
        const fi = t.karten.indexOf(finitKarte);
        t.karten.splice(fi, 0, rest);
      } else t.karten.push(rest);
    }
    letzteLuecke(t, ende);
  });
  return setzeZusammen(b, { zeitformen });
}

/** Die Zeitform je Teilsatz, wie `inZeitform` sie gesetzt hat; sonst Präsens. */
export function zeitformenVon(satz: Satz): Zeitform[] {
  const z = satz.extra?.["zeitformen"];
  return Array.isArray(z) ? (z as Zeitform[]) : satz.teilsaetze.map(() => "praesens");
}

// ---------- Zeitangabe ----------
/**
 * Stellt eine Zeitangabe in den ersten Teilsatz (einen Hauptsatz mit Verbzweitstellung): an den Satzanfang, das
 * erste Glied rückt hinter das finite Verb („Gestern sang der Toaster.“). Ein Signalwort (`signal`) steht direkt
 * hinter dem finiten Verb („Der Igel wird wohl schlafen.“). Die Karte trägt `zeit.platz` (Index in PLAETZE).
 */
export function mitZeitangabe(satz: Satz, angabe: Zeitangabe): Satz {
  const b = zerlege(satz);
  const t = b.teile[0];
  if (!t || t.art !== "haupt") throw new Error("mitZeitangabe: der erste Teilsatz ist kein Hauptsatz");
  const ende = satzende(t);
  const teile = angabe.text.split(" ");
  const woerter: W[] = teile.map((text, i) => ({
    text,
    grund: text,
    wortart: (angabe.woerter[i] ?? "adverb") as Wort["wortart"],
    merkmale: {},
    extra: { zeitangabe: angabe.id },
  }));
  const karte: K = {
    rolle: "adverbiale",
    form: teile.length > 1 && angabe.woerter[0] === "praeposition" ? "praepositionalgruppe" : "adverb",
    pflicht: false,
    woerter,
    zeit: { platz: PLAETZE.indexOf(angabe.platz as Platz) },
    extra: {
      zeitangabe: angabe.id,
      ...(angabe.dann ? { dann: true } : {}),
      ...(angabe.signal ? { signal: true } : {}),
    },
    luecke: { muss: "", darf: [] },
  };
  const fi = t.karten.findIndex((k) => k.woerter.includes(t.finit));
  if (angabe.signal) t.karten.splice(fi + 1, 0, karte);
  else if (fi === 1) {
    const [erstes] = t.karten.splice(0, 1);
    t.karten.unshift(karte);
    if (erstes) t.karten.splice(2, 0, erstes);
  } else t.karten.unshift(karte);
  letzteLuecke(t, ende);
  return setzeZusammen(b);
}

/** Die Karte der Zeitangabe (oder des Signalworts) eines Satzes. */
export function zeitangabeVon(satz: Satz): Karte | undefined {
  return satz.karten.find((k) => k.extra?.["zeitangabe"] !== undefined);
}

// ---------- Satzgefüge ----------
/**
 * Verbindet zwei Sätze zu einem Satzgefüge: Hauptsatz, Komma, unterordnende Konjunktion, Nebensatz mit dem finiten
 * Verb am Ende. Beide Sätze haben je einen Teilsatz. Die Zeitform setzt man danach mit `inZeitform` je Teilsatz.
 */
export function gefuege(hauptsatz: Satz, nebensatz: Satz, konj: KonjEintrag): Satz {
  const a = zerlege(hauptsatz);
  const c = zerlege(nebensatz);
  const h = a.teile[0];
  const n = c.teile[0];
  if (!h || !n || a.teile.length > 1 || c.teile.length > 1) throw new Error("gefuege: nur zwei einfache Sätze");
  letzteLuecke(h, { muss: ",", darf: [] });
  const kw: W = {
    text: konj.wort,
    grund: konj.wort,
    wortart: "konjunktion",
    lex: konj.id,
    merkmale: { konjart: "unterordnend", bedeutung: konj.bedeutung },
  };
  const fi = n.karten.findIndex((k) => k.woerter.includes(n.finit));
  const [fk] = n.karten.splice(fi, 1);
  if (fk) n.karten.push(fk);
  n.karten.unshift({
    rolle: "konjunktion",
    form: "konjunktion",
    pflicht: true,
    woerter: [kw],
    luecke: { muss: "", darf: [] },
  });
  n.art = "neben";
  n.einleitung = kw;
  letzteLuecke(n, { muss: ".", darf: [] });
  const satz: Satz = {
    ...hauptsatz,
    bauplan: `${hauptsatz.bauplan}+${nebensatz.bauplan}`,
    absurd: hauptsatz.absurd || nebensatz.absurd,
  };
  return setzeZusammen({ satz, teile: [h, n] });
}

// ---------- Fehlertext ----------
export type Fehlerstelle = { satz: number; woerter: number[]; richtig: string[]; zeitform: Zeitform };
/**
 * Ein Fehlertext: Alle Sätze stehen in `richtig` (z. B. Präteritum); `anzahl` Sätze (nie der erste) setzt es in
 * `falsch` (z. B. Präsens). Jede Stelle nennt den Satz, die Wörter des Prädikats, die abweichen, und die richtigen
 * Formen (alle Varianten). Die Sätze müssen Hauptsätze sein.
 */
export function fehlertext(
  saetze: Satz[],
  opt: { richtig: Zeitform; falsch: Zeitform; anzahl: number; seed: number },
  lex: Lexikon,
): { saetze: Satz[]; fehler: Fehlerstelle[] } {
  const z = zufall(opt.seed * 53 + 11);
  const kandidaten = saetze.map((_, i) => i).slice(1);
  const wahl: number[] = [];
  while (wahl.length < Math.min(opt.anzahl, kandidaten.length)) {
    const i = z.wahl(kandidaten.filter((k) => !wahl.includes(k)));
    wahl.push(i);
  }
  wahl.sort((a, b) => a - b);
  const fehler: Fehlerstelle[] = [];
  const neu = saetze.map((s, si) => {
    const richtig = inZeitform(s, opt.richtig, lex);
    if (!wahl.includes(si)) return richtig;
    const f = inZeitform(s, opt.falsch, lex);
    const richtigFinit = richtig.woerter[richtig.teilsaetze[0]?.finit ?? 0];
    const falschFinit = f.woerter[f.teilsaetze[0]?.finit ?? 0];
    if (!richtigFinit || !falschFinit) return richtig;
    const v = lex.verben.find((x) => x.id === falschFinit.lex || x.id === falschFinit.extra?.["verb"]);
    const p = richtigFinit.merkmale.person ?? 3;
    const n = richtigFinit.merkmale.numerus ?? "sg";
    const formen = v ? varianten(praedikat(v, opt.richtig, p, n).finit.text) : [richtigFinit.text];
    const gross0 = falschFinit.i === 0;
    fehler.push({
      satz: si,
      woerter: [falschFinit.i],
      richtig: formen.map((x) => (gross0 ? gross(x) : x)),
      zeitform: opt.richtig,
    });
    return f;
  });
  return { saetze: neu, fehler };
}
