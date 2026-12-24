// Herkunft: Kopie aus lernapps/deutsch-wortarten, Branch work, Commit ba3b727, src/components/WortProbe.ts. Erweiterungen dieser App (E02) sind markiert.
// K-03 Proben: die Logik von WortProbe.vue. Zuerst gebaut in lernapps/deutsch-wortarten
// (src/components/WortProbe.ts), nach docs/konzepte/K-03-proben.md im Branch konzepte/deutsch von
// lernapps/app-templates. Kopien nennen diese Herkunft. Neue Proben kommen als neuer Zweig in `probeBauen` dazu;
// Props `probe`, `plaene`, `woerter`, die Antwort { ergebnis, schluss } und die Kernproben bleiben.
// Erweiterung E04 (Konjunktiv): probe „konjunktiv“ nimmt keine Baupläne, sondern Datensätze (`formen`): Form wählen,
// Schluss „eindeutig“ oder „gleich dem Indikativ, also Ersatzform“. Bei „gleich“ wählt das Kind danach die Ersatzform;
// mit `eingabe` schreibt es die Form selbst, statt sie zu wählen.
//
// Ein Wort in seinem Satz (aus dem Satzbaukasten, K-15) und eine Probe. Das Kind führt die Probe aus (ergebnis)
// und zieht den Schluss (schluss). check vergleicht mit dem Satz, reason zeigt die richtig ausgeführte Probe.
import { adjektivForm, haupt, type Satz, type Wort, zufall } from "./Satzbaukasten.ts";
import {
  artikelVon,
  type Daten,
  fallEindeutig,
  finitVon,
  fragbar,
  gruppenIndizes,
  gruppeVon,
  ichDu,
  lexikon,
  mische,
  satzFuer,
  text,
} from "./Wortarten.ts";

export interface Props extends Daten {
  /** Die Probe: artikel, konjugation, steigerung, beugen, fall, konjunktiv. */
  probe: string;
  /** Nur konjunktiv: die Formen, ihre Teilmenge (k1, k2) und eine eigene Folge für den Block. */
  formen?: KonjForm[] | undefined;
  art?: string | undefined;
  runde?: number | undefined;
  /** Nur konjunktiv: die Form selbst schreiben statt wählen. */
  eingabe?: boolean | undefined;
  /** Welche Wortarten befragt werden dürfen; ohne: je nach Probe. */
  woerter?: string[] | undefined;
  /** Die Schlüsse zur Wahl (Wortarten); ohne: je nach Probe. */
  schluesse?: string[] | undefined;
  /** Den Satz klein schreiben, damit die Großschreibung das Nomen nicht verrät. */
  klein?: boolean | undefined;
}
export type Option = { id: string; text: string };
/** Eine Verbform für die Konjunktivprobe (src/data/konjunktiv-formen.yaml). */
export interface KonjForm {
  /** Regelmäßiges Verb: eigener Hinweis beim Konjunktiv II. */
  schwach?: boolean | undefined;
  id: string;
  art: string;
  satz: string;
  /** Die markierte Form im Satz. */
  stelle: string;
  inf: string;
  person: string;
  /** Die Indikativform derselben Person: Präsens (k1) oder Präteritum (k2). */
  vergleich: string;
  konj: string;
  /** Alle richtigen Schreibungen beim Selberschreiben („du kämest“, „du kämst“). */
  gilt: string[];
  ablenker: string[];
  /** Die Ersatzform; nur bedeutsam, wenn `konj` gleich `vergleich` ist. */
  ersatz: string;
  /** Konjunktiv II und Indikativ Präsens: Angebote bei der Wahl der Ersatzform. */
  kii: string;
  praesens: string;
}
export interface Task {
  probe: string;
  satz: Satz;
  /** Index des befragten Wortes und die hervorgehobenen Wörter (bei fall die ganze Nominalgruppe). */
  wort: number;
  markiert: number[];
  auftrag: string;
  frage: string;
  ergebnisse: Option[];
  schluesse: Option[];
  ergebnis: string;
  schluss: string;
  /** Die richtig ausgeführte Probe mit dem Schluss, als Text. */
  erklaerung: string;
  /** Die Frage an das Wort, ohne Ergebnis und Schluss: die Meldung, wenn die Probe nicht stimmt. */
  hinweis: string;
  /** Der Satz wird klein geschrieben gezeigt. */
  klein?: boolean;
  /** Konjunktiv: Die Form wird geschrieben; `gilt` sind die richtigen Schreibungen ohne Pronomen. */
  eingabe?: boolean;
  gilt?: string[];
  pronomen?: string;
  /** Konjunktiv: die Angebote für die Ersatzform und die richtige (nur beim Schluss „gleich“). */
  ersatzformen?: Option[];
  ersatz?: string;
  /** Sonderfall: Die Steigerungsprobe gelingt, das Wort ist trotzdem ein Adverb. */
  adverbSteigerbar?: boolean;
}
export interface Answer {
  ergebnis: string;
  schluss: string;
  /** Nur konjunktiv, bei „gleich“ oder „trotzdem Ersatzform“. */
  ersatz?: string;
}
/** Die Schlüsse, nach denen noch die Ersatzform gefragt wird. */
export const mitErsatz = (schluss: string) => schluss === "gleich" || schluss === "doppelt";

const STANDARD: Record<string, { woerter: string[]; schluesse: string[] }> = {
  artikel: { woerter: ["nomen", "verb", "adjektiv", "adverb"], schluesse: ["nomen", "verb", "adjektiv", "adverb"] },
  konjugation: { woerter: ["verb", "nomen", "adjektiv"], schluesse: ["nomen", "verb", "adjektiv"] },
  steigerung: { woerter: ["adjektiv", "nomen", "verb", "adverb"], schluesse: ["nomen", "verb", "adjektiv", "adverb"] },
  beugen: { woerter: ["adjektiv", "adverb"], schluesse: ["adjektiv", "adverb"] },
  fall: { woerter: ["nomen"], schluesse: ["nom", "gen", "dat", "akk"] },
};
const FALL_FRAGE: Record<string, string> = { nom: "frage.nom", gen: "frage.gen", dat: "frage.dat", akk: "frage.akk" };

/** Ob die Probe an diesem Wort etwas entscheidet. */
function befragbar(probe: string, satz: Satz, w: Wort, d: Props): boolean {
  if (!fragbar(w)) return false;
  const lex = lexikon(d);
  if (probe === "fall") {
    const k = satz.karten[w.karte];
    if (w.wortart !== "nomen" || !k || k.form !== "nominalgruppe") return false;
    // nicht an einem Genitivattribut: dessen Frage („Wessen Kiste?“) geht vom Nomen aus, nicht vom Verb
    const erstes = k.woerter.find((i) => satz.woerter[i]?.wortart === "nomen");
    return (k.rolle === "subjekt" || k.rolle === "objekt") && erstes === w.i && fallEindeutig(satz, w, lex);
  }
  if (probe === "beugen") {
    if (w.wortart === "adverb") return !lex.adverbien.find((a) => a.id === w.lex)?.verwandt;
    // nur Adjektive, die nicht schon zwischen Artikel und Nomen stehen: sonst zeigt der Satz die Probe schon
    return w.wortart === "adjektiv" && w.merkmale.stufe === "positiv" && satz.karten[w.karte]?.rolle === "praedikativ";
  }
  if (probe === "steigerung" && w.wortart === "adjektiv") return w.merkmale.stufe === "positiv";
  // „sein“ befragt die Steigerungsprobe nicht („seiner, am seinsten“ verwirrt)
  if (probe === "steigerung" && w.wortart === "verb" && w.lex === "sein") return false;
  if (probe === "artikel") {
    // Nomen: nur in der Grundform oder im Plural (Nominativ, Akkusativ), damit der Artikel eindeutig ist
    if (w.wortart === "nomen")
      return w.merkmale.numerus === "pl"
        ? w.merkmale.kasus === "nom" || w.merkmale.kasus === "akk"
        : w.text === w.grund;
    // Verben nicht in der Form des Infinitivs: „das Putzen“ ist eine echte Nominalisierung
    if (w.wortart === "verb" && w.text.toLowerCase() === lex.verben.find((v) => v.id === w.lex)?.inf) return false;
    // andere Wörter: nie direkt hinter einem Begleiter („die kalten Suppen“) und nie großgeschrieben am Satzanfang
    const vorher = satz.woerter[w.i - 1];
    if (vorher && (vorher.wortart === "artikel" || vorher.merkmale.begleiter)) return false;
    return w.i !== 0;
  }
  return true;
}

/** Die Aufgabe zum Seed: ein Satz, ein Wort, das die Probe sinnvoll befragt, Angebote und Lösung. */
export function generate(seed: number, d: Props): Task {
  if (d.probe === "konjunktiv") return konjunktivAufgabe(seed, d);
  const std = STANDARD[d.probe] ?? STANDARD["artikel"];
  const woerter = d.woerter ?? std?.woerter ?? [];
  const schluesse = d.probe === "fall" ? (std?.schluesse ?? []) : (d.schluesse ?? std?.schluesse ?? []);
  for (let versuch = 0; versuch < 50; versuch++) {
    const satz = satzFuer(seed + versuch * 1009, d);
    const kandidaten = satz.woerter.filter(
      (w) =>
        woerter.includes(w.wortart) &&
        (d.probe === "fall" || schluesse.includes(w.wortart) || schluesse.includes("rest")) &&
        befragbar(d.probe, satz, w, d),
    );
    if (kandidaten.length === 0) continue;
    // erst eine Wortart wählen, dann ein Wort: so kommen alle Wortarten dran
    const z = zufall(seed * 13 + versuch);
    const arten = [...new Set(kandidaten.map((w) => w.wortart))];
    const art = z.wahl(arten);
    const wort = z.wahl(kandidaten.filter((w) => w.wortart === art));
    return probeBauen(d, satz, wort, schluesse, seed);
  }
  throw new Error(`WortProbe: kein Wort für die Probe ${d.probe}`);
}

const WUERDE: Record<string, string> = { ich: "würde", du: "würdest", wir: "würden" };
const WERDEN: Record<string, string> = { ich: "werde", du: "wirst", er: "wird", wir: "werden" };

/** „würde“-Form und Futur zu Person und Infinitiv. */
function umschreibungen(f: KonjForm): { pronomen: string; wuerde: string; futur: string } {
  const pronomen = f.person.split(" ")[0] ?? "";
  const mehrere = f.person.includes("mehrere");
  const wuerde = mehrere ? "würden" : (WUERDE[pronomen] ?? "würde");
  const werden = mehrere ? "werden" : (WERDEN[pronomen] ?? "wird");
  return { pronomen, wuerde: `${pronomen} ${wuerde} ${f.inf}`, futur: `${pronomen} ${werden} ${f.inf}` };
}

/** Eine geschriebene Form ohne Satzzeichen, Großschreibung und das richtige Pronomen davor. */
export function nurVerb(eingabe: string, pronomen: string): string {
  const woerter = eingabe
    .toLowerCase()
    .replace(/[„“".!?,]/g, " ")
    .trim()
    .split(/\s+/);
  if (woerter.length > 1 && woerter[0] === pronomen) woerter.shift();
  return woerter.join(" ");
}

/** Erst „gleich“ oder „eindeutig“ wählen, dann die Form: So kommen beide Schlüsse oft genug dran. */
function konjunktivAufgabe(seed: number, d: Props): Task {
  const t = (id: string, werte: Record<string, string> = {}) => text(d, id, werte);
  const z = zufall(seed * 6007 + (d.runde ?? 0) * 859 + 3);
  const alle = (d.formen ?? []).filter((f) => d.art === undefined || f.art === d.art);
  if (alle.length === 0) throw new Error("WortProbe: keine Formen für die Konjunktivprobe");
  const gleich = (f: KonjForm) => f.konj === f.vergleich;
  const klasse = z.wahl([...new Set(alle.map(gleich))]);
  const f = z.wahl(alle.filter((x) => gleich(x) === klasse));
  const woerter: { i: number; text: string }[] = [];
  const luecken: { nach: number; muss: string }[] = [];
  let markiert: number[] = [];
  f.satz.split(" ").forEach((teil, i) => {
    const zeichen = /[,.!?“:]+$/.exec(teil)?.[0] ?? "";
    const wort = teil.slice(0, teil.length - zeichen.length);
    woerter.push({ i, text: wort });
    if (zeichen) luecken.push({ nach: i, muss: zeichen });
    if (markiert.length === 0 && wort.replace(/^„/, "") === f.stelle) markiert = [i];
  });
  const werte = { inf: f.inf, person: f.person, konj: f.konj, vergleich: f.vergleich, ersatz: f.ersatz };
  const kind = f.art.startsWith("k2") ? "k2" : "k1";
  const { pronomen, wuerde, futur } = umschreibungen(f);
  const optionen = (formen: string[]) => [...new Set(formen)].slice(0, 4).map((x) => ({ id: x, text: x }));
  // Immer dabei: die richtige Form, der Indikativ und die „würde“-Form.
  const ergebnisse = optionen([f.konj, f.vergleich, wuerde, ...f.ablenker]);
  const ersatzformen = optionen(
    kind === "k1" ? [f.vergleich, f.kii, wuerde, futur] : [f.vergleich, f.praesens, wuerde, futur],
  );
  return {
    probe: d.probe,
    satz: { woerter, luecken } as unknown as Satz,
    wort: markiert[0] ?? 0,
    markiert,
    auftrag: t(d.eingabe ? "auftrag.eingabe" : "auftrag.probe.konjunktiv"),
    frage: t(`frage.probe.${kind}`, werte),
    ergebnisse: d.eingabe ? [] : mische(ergebnisse, seed),
    schluesse: ["eindeutig", "gleich", "doppelt"].map((s) => ({ id: s, text: t(`schluss.${s}`) })),
    ergebnis: f.konj,
    schluss: gleich(f) ? "gleich" : "eindeutig",
    erklaerung: t(`ergebnis.konjunktiv.${gleich(f) ? "gleich" : "eindeutig"}`, werte),
    hinweis: t(`hinweis.probe.${kind}${f.schwach && kind === "k2" ? "-schwach" : ""}`, werte),
    ersatzformen: mische(ersatzformen, seed + 1),
    ...(gleich(f) ? { ersatz: f.ersatz } : {}),
    ...(d.eingabe ? { eingabe: true, pronomen, gilt: f.gilt.map((g) => nurVerb(g, pronomen)) } : {}),
  };
}

function probeBauen(d: Props, satz: Satz, w: Wort, schluesse: string[], seed: number): Task {
  const lex = lexikon(d);
  const t = (id: string, werte: Record<string, string> = {}) => text(d, id, werte);
  const wort = w.text;
  const anzeige = (s: string) => (d.klein ? s.toLowerCase() : s);
  const klein = w.wortart === "nomen" ? anzeige(wort) : wort.toLowerCase();
  const nein: Option = { id: "nein", text: t("geht-nicht") };
  let markiert = [w.i];
  let ergebnisse: Option[] = [];
  let ergebnis = "nein";
  let erklaerung = "";
  let frage = t(`frage.probe.${d.probe}`, { wort: klein });
  let adverbSteigerbar = false;
  const hinweisWerte: Record<string, string> = { wort: klein };
  const schluss = d.probe === "fall" ? (w.merkmale.kasus ?? "nom") : schluesse.includes(w.wortart) ? w.wortart : "rest";

  if (d.probe === "artikel") {
    ergebnisse = ["der", "die", "das"].map((a) => ({ id: a, text: a }));
    ergebnisse.push({ id: "nein", text: t("keiner") });
    if (w.wortart === "nomen") {
      ergebnis = w.merkmale.numerus === "pl" ? "die" : artikelVon(lex, w);
      erklaerung = t("ergebnis.artikel.ja", { wort: anzeige(w.text), artikel: ergebnis });
    } else erklaerung = t("ergebnis.artikel.nein", { wort: klein });
  } else if (d.probe === "konjugation") {
    if (w.wortart === "verb") {
      const { ich, du } = ichDu(lex, w);
      const v = lex.verben.find((x) => x.id === w.lex);
      ergebnisse = [{ id: "ja", text: `ich ${ich}` }];
      if (v && v.inf !== ich) ergebnisse.push({ id: "inf", text: `ich ${v.inf}` });
      const er = haupt(v?.er ?? "") || "";
      if (er && er !== ich) ergebnisse.push({ id: "er", text: `ich ${er}` });
      ergebnis = "ja";
      erklaerung = t("ergebnis.konjugation.ja", { wort: klein, ich, du });
    } else {
      ergebnisse = [{ id: "x", text: `ich ${klein}` }];
      erklaerung = t("ergebnis.konjugation.nein", { wort: klein });
    }
    ergebnisse.push(nein);
  } else if (d.probe === "steigerung") {
    const adj = w.wortart === "adjektiv" ? lex.adjektive.find((a) => a.id === w.lex) : undefined;
    const adv = w.wortart === "adverb" ? lex.adverbien.find((a) => a.id === w.lex) : undefined;
    const formen = adj
      ? { grund: adj.grund, komp: adj.komp, sup: adj.sup }
      : adv?.komp && adv.sup
        ? { grund: adv.wort, komp: adv.komp, sup: adv.sup }
        : undefined;
    if (formen) {
      const komp = haupt(formen.komp);
      const sup = haupt(formen.sup);
      // Ablenker: ein typischer Fehler (ohne Umlaut, regelmäßig statt unregelmäßig, falsches -esten)
      const regel = `${formen.grund}er, am ${formen.grund}sten`;
      const alt = /(d|t|s|ß|x|z)$/.test(formen.grund)
        ? `${komp}, am ${formen.grund}sten`
        : `${komp}, am ${formen.grund}esten`;
      ergebnisse = [{ id: "ja", text: `${komp}, ${sup}` }];
      const ablenker = [regel, alt].find((x) => x !== `${komp}, ${sup}` && !x.includes(sup.replace("am ", "")));
      if (ablenker) ergebnisse.push({ id: "x", text: ablenker });
      ergebnis = "ja";
      erklaerung = t("ergebnis.steigerung.ja", { grund: formen.grund, komp, sup });
      if (adv) {
        adverbSteigerbar = true;
        erklaerung = `${erklaerung} ${t("ergebnis.steigerung.adverb", { wort: klein })}`;
      }
    } else {
      const g = w.grund.toLowerCase().replace(/e$/, "");
      ergebnisse = [{ id: "x", text: `${g}er, am ${g}sten` }];
      erklaerung = t("ergebnis.steigerung.nein", { wort: klein });
    }
    ergebnisse.push(nein);
  } else if (d.probe === "beugen") {
    const nomen =
      satz.woerter.find((x) => x.wortart === "nomen" && x.merkmale.numerus === "sg") ??
      satz.woerter.find((x) => x.wortart === "nomen");
    const n = lex.nomen.find((x) => x.id === nomen?.lex);
    const genus = (n?.genus ?? "f") as "m" | "f" | "n";
    const artikel = { m: "der", f: "die", n: "das" }[genus];
    const nomenText = n?.grund ?? "Katze";
    frage = t("frage.probe.beugen", { wort: klein, artikel, nomen: nomenText });
    Object.assign(hinweisWerte, { artikel, nomen: nomenText });
    const adj = w.wortart === "adjektiv" ? lex.adjektive.find((a) => a.id === w.lex) : undefined;
    if (adj) {
      const gebeugt = `${artikel} ${adjektivForm(adj, "schwach", "nom", genus, "sg")} ${nomenText}`;
      ergebnisse = [{ id: "ja", text: gebeugt }, nein];
      ergebnis = "ja";
      erklaerung = t("ergebnis.beugen.ja", { wort: klein, gebeugt });
    } else {
      ergebnisse = [{ id: "x", text: `${artikel} ${klein}e ${nomenText}` }, nein];
      erklaerung = t("ergebnis.beugen.nein", { wort: klein, artikel, nomen: nomenText });
    }
  } else if (d.probe === "fall") {
    const gruppe = gruppeVon(satz, w);
    markiert = gruppenIndizes(satz, w);
    frage = t("frage.probe.fall", { gruppe });
    ergebnisse = ["nom", "gen", "dat", "akk"].map((f) => ({ id: f, text: t(FALL_FRAGE[f] ?? f) }));
    ergebnis = schluss;
    const verb = finitVon(satz, w)?.text.toLowerCase() ?? "";
    Object.assign(hinweisWerte, { verb, gruppe });
    erklaerung = t("ergebnis.fall", {
      frage: t(FALL_FRAGE[schluss] ?? "").replace("?", ""),
      verb,
      gruppe,
      fall: t(`wert.${schluss}`),
    });
  }
  const schlussOptionen = schluesse.map((s) => ({
    id: s,
    text: t(d.probe === "fall" ? `wert.${s}` : s === "rest" ? "schluss.rest" : `wortart.${s}`),
  }));
  return {
    probe: d.probe,
    satz,
    wort: w.i,
    markiert,
    auftrag: t(`auftrag.probe.${d.probe}`),
    frage,
    ergebnisse: d.probe === "fall" || d.probe === "artikel" ? ergebnisse : mische(ergebnisse, seed),
    schluesse: schlussOptionen,
    ergebnis,
    schluss,
    erklaerung,
    hinweis: t(`hinweis.probe.${d.probe}`, hinweisWerte),
    ...(adverbSteigerbar ? { adverbSteigerbar } : {}),
    ...(d.klein ? { klein: true } : {}),
  };
}

const formStimmt = (task: Task, ergebnis: string) =>
  task.eingabe ? (task.gilt ?? []).includes(nurVerb(ergebnis, task.pronomen ?? "")) : ergebnis === task.ergebnis;

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer?.ergebnis) return false;
  return (
    formStimmt(task, answer.ergebnis) &&
    answer.schluss === task.schluss &&
    (task.ersatz === undefined || answer.ersatz === task.ersatz)
  );
}

export function solution(task: Task): Answer {
  return { ergebnis: task.ergebnis, schluss: task.schluss, ...(task.ersatz ? { ersatz: task.ersatz } : {}) };
}

/** Eine falsche Antwort: richtige Probe, falscher Schluss. */
export function wrong(task: Task): Answer {
  const anderer = task.schluesse.find((s) => s.id !== task.schluss)?.id ?? "";
  return { ergebnis: task.ergebnis, schluss: anderer };
}

/**
 * Die Meldung zu einer falschen Antwort: die Frage an das Wort (nicht ihr Ergebnis), oder „Die Probe stimmt …“.
 * Die ausgeführte Probe mit dem Schluss zeigt erst „Lösung zeigen“ (Orchestrator, 2026-12-13).
 */
export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (!answer?.ergebnis) return text(props, "probe.fehlt");
  if (!answer.schluss) return text(props, "schluss.fehlt");
  if (!formStimmt(task, answer.ergebnis)) {
    const ohne = (s: string) => s.replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue");
    const getippt = nurVerb(answer.ergebnis, task.pronomen ?? "");
    const umlaut = task.eingabe && (task.gilt ?? []).some((g) => g !== getippt && ohne(g) === getippt);
    return umlaut ? text(props, "eingabe.umlaut") : task.hinweis;
  }
  if (answer.schluss !== task.schluss) {
    if (task.adverbSteigerbar && answer.schluss === "adjektiv") return text(props, "hinweis.steigerung.adverb");
    if (answer.schluss === "doppelt" && task.schluss === "eindeutig") return text(props, "schluss.doppelt-falsch");
    return text(props, "schluss.falsch");
  }
  if (task.ersatz !== undefined && answer.ersatz !== task.ersatz)
    return text(props, answer.ersatz ? "ersatz.falsch" : "ersatz.fehlt");
  return undefined;
}

/** Die Meldung, wenn das Kind ohne Antwort prüft. */
export function unanswered(props: Props, _lang?: string): string {
  return text(props, "probe.fehlt");
}

/** Der Satz als Text mit den Satzzeichen, das befragte Wort fett. */
export function satzMitMarke(task: Task): string {
  const nach = new Map(task.satz.luecken.map((l) => [l.nach, l.muss]));
  return task.satz.woerter
    .map((w) => {
      const t = task.klein ? w.text.toLowerCase() : w.text;
      return (task.markiert.includes(w.i) ? `**${t}**` : t) + (nach.get(w.i) ?? "");
    })
    .join(" ");
}

export function describe(task: Task, _props: Props, _lang: string): { task: string; solution: string } {
  const angebote = task.ergebnisse.map((o) => o.text).join(" · ");
  const schluesse = task.schluesse.map((o) => o.text).join(" · ");
  const richtig = task.ergebnisse.find((o) => o.id === task.ergebnis)?.text ?? task.ergebnis;
  const schluss = task.schluesse.find((o) => o.id === task.schluss)?.text ?? "";
  const ersatz = task.ersatzformen?.map((o) => o.text).join(" · ");
  const nach = ersatz ? `\n\nBei „gleich“, Ersatzform: ${ersatz}` : "";
  return {
    task: `${task.auftrag}\n\n${satzMitMarke(task)}\n\n${task.frage}${angebote ? ` (${angebote})` : ""}\n\nSchluss: ${schluesse}${nach}`,
    solution: `Probe: ${richtig}${/[?!.]$/.test(richtig) ? "" : "."} Schluss: ${schluss.replace(/\.$/, "")}. ${task.erklaerung}`,
  };
}

export const about = {
  task: "Ein Satz mit einem markierten Wort. Das Kind macht eine Probe (Artikel davor, „ich“ davor, steigern, zwischen Artikel und Nomen beugen, nach dem Fall fragen oder den Konjunktiv bilden), wählt das Ergebnis der Probe (eine Konjunktivform je nach Aufgabe auch selbst geschrieben) und zieht dann den Schluss: die Wortart, den Fall oder ob die Konjunktivform eindeutig ist. Ist sie gleich dem Indikativ, wählt es noch die Ersatzform. Danach drückt es „Prüfen“.",
  answer: "Das Ergebnis der Probe, der Schluss daraus und beim Konjunktiv gegebenenfalls die Ersatzform.",
  correct: "Richtig, wenn das Ergebnis der Probe und der Schluss zum Wort im Satz passen.",
  mistakes: [
    "Die Probe falsch ausgeführt, zum Beispiel einen Artikel vor ein Verb gesetzt.",
    "Die Probe richtig, aber den falschen Schluss gezogen, oft nach dem Sinn des Wortes statt nach der Probe.",
  ],
};
