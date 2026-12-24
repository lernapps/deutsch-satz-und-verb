// Textfaden (neu in lernapps/deutsch-satz-und-verb, lernapps/apps#1492): ein kurzer Text mit einem Faden, der die Sätze
// verbindet. Modus „bezug“: Ein Wort ist markiert, das Kind tippt im Text das Bezugswort an. Modus „wahl“: In eine Lücke
// gehört ein Verweis- oder Verknüpfungswort (oder die richtige Fortsetzung). Modus „luecken“: 3–4 Lücken in einem Text,
// je Lücke eine eigene Auswahl. Das Antippen der Wörter folgt der Idee von
// TextMarker (lernapps/deutsch-lesestrategien, src/components/TextMarker.vue, Commit 259b2e5); der Code ist neu.
import { zufall } from "./Satzbaukasten.ts";
import { t } from "./SatzKartenKern.ts";

export interface Faden {
  id: string;
  art?: string | undefined;
  /**
   * 3–5 Sätze. Modus bezug: `[Wort]` ist das markierte Wort, `{Wort}` ist ein richtiges Bezugswort. Modus wahl: `___`
   * ist die Lücke.
   */
  text: string;
  /** Nur im Modus wahl: die Angebote und das richtige. */
  angebote?: string[] | undefined;
  loesung?: string | undefined;
  /** Nur im Modus luecken: je `___` im Text eine Auswahl, in Textreihenfolge (3–4). */
  luecken?: Luecke[] | undefined;
  /** Die Probe für diesen Text; sie verrät die Lösung nicht. */
  hinweis: string;
}
export interface Luecke {
  angebote: string[];
  loesung: string;
  /** Probe für diese Lücke; ohne sie gilt die des Textes. */
  hinweis?: string | undefined;
}
export interface Props {
  seed?: number | undefined;
  modus: "bezug" | "wahl" | "luecken";
  aufgaben: Faden[];
  art?: string | undefined;
  /** Eine eigene Folge von Texten für diesen Block. */
  runde?: number | undefined;
  texte: { id: string; text: string }[];
}

export interface Wort {
  vor: string;
  wort: string;
  nach: string;
  marke: boolean;
  ziel: boolean;
}
export interface Aufgabe {
  modus: "bezug" | "wahl" | "luecken";
  /** Nur Modus bezug. */
  woerter: Wort[];
  marke: string;
  ziele: number[];
  /** Nur Modus wahl: der Text mit Lücke, geteilt an der Lücke. */
  vor: string;
  nach: string;
  angebote: string[];
  loesung: string;
  /** Nur Modus luecken: die Textstücke zwischen den Lücken (eines mehr als Lücken) und die Lücken. */
  stuecke: string[];
  luecken: { angebote: string[]; loesung: string; hinweis: string }[];
  hinweis: string;
}
/** Modus bezug: Nummer des angetippten Wortes. Modus wahl: das gewählte Angebot. Modus luecken: je Lücke eines. */
export type Antwort = number | string | string[];

export const LUECKE = "……";

export function zerlege(text: string): Wort[] {
  return text
    .trim()
    .split(/\s+/)
    .map((roh) => {
      const m = /^([„(]*)(.*?)([.,!?:;“)]*)$/.exec(roh);
      const kern = m?.[2] ?? roh;
      return {
        vor: m?.[1] ?? "",
        wort: kern.replace(/[[\]{}]/g, ""),
        nach: m?.[3] ?? "",
        marke: kern.startsWith("["),
        ziel: kern.startsWith("{"),
      };
    });
}

// Am Satzanfang sind auch diese Wörter groß, aber keine Nomen.
const KEINE_NOMEN = new Set(
  "am an auf aus bei da dann das dem den der des die ein eine einen einem einer er es im in ins mit nach sie um und vom von vor zu zum zur".split(
    " ",
  ),
);

const modusVon = (a: Faden): Props["modus"] => (a.luecken ? "luecken" : a.angebote ? "wahl" : "bezug");
export const passende = (d: Props): Faden[] =>
  d.aufgaben.filter((a) => modusVon(a) === d.modus && (d.art === undefined || a.art === d.art));

export function generate(seed: number, d: Props): Aufgabe {
  const z = zufall(seed * 5279 + (d.runde ?? 0) * 811 + 3);
  const f = z.wahl(passende(d));
  const leer = { woerter: [], marke: "", ziele: [], vor: "", nach: "", angebote: [], loesung: "" };
  const ohne = { ...leer, stuecke: [], luecken: [] };
  const mische = (liste: string[]) => {
    const a = [...liste];
    for (let i = a.length - 1; i > 0; i--) {
      const j = z.ganz(i + 1);
      [a[i], a[j]] = [a[j] as string, a[i] as string];
    }
    return a;
  };
  if (d.modus === "bezug") {
    const woerter = zerlege(f.text);
    return {
      ...ohne,
      modus: "bezug",
      woerter,
      marke: woerter.find((w) => w.marke)?.wort ?? "",
      ziele: woerter.flatMap((w, i) => (w.ziel ? [i] : [])),
      hinweis: f.hinweis,
    };
  }
  if (d.modus === "luecken") {
    return {
      ...ohne,
      modus: "luecken",
      stuecke: f.text.trim().split("___"),
      luecken: (f.luecken ?? []).map((l) => ({
        angebote: mische(l.angebote),
        loesung: l.loesung,
        hinweis: l.hinweis ?? f.hinweis,
      })),
      hinweis: f.hinweis,
    };
  }
  const [vor = "", nach = ""] = f.text.trim().split("___");
  return {
    ...ohne,
    modus: "wahl",
    vor,
    nach,
    angebote: mische(f.angebote ?? []),
    loesung: f.loesung ?? "",
    hinweis: f.hinweis,
  };
}

export function check(task: Aufgabe, answer: Antwort | undefined): boolean {
  if (task.modus === "bezug") return typeof answer === "number" && task.ziele.includes(answer);
  if (task.modus === "wahl") return answer === task.loesung;
  return (
    Array.isArray(answer) &&
    answer.length === task.luecken.length &&
    task.luecken.every((l, i) => answer[i] === l.loesung)
  );
}

export const solution = (task: Aufgabe): Antwort =>
  task.modus === "bezug"
    ? (task.ziele[0] ?? 0)
    : task.modus === "wahl"
      ? task.loesung
      : task.luecken.map((l) => l.loesung);

/** Typischer Fehler: das Nomen oder der Name, der dem markierten Wort am nächsten steht. */
export function wrong(task: Aufgabe): Antwort {
  if (task.modus === "wahl") return task.angebote.find((a) => a !== task.loesung) ?? "";
  if (task.modus === "luecken")
    return task.luecken.map((l, i) => (i === 0 ? (l.angebote.find((a) => a !== l.loesung) ?? "") : l.loesung));
  const m = task.woerter.findIndex((w) => w.marke);
  const andere = task.woerter.map((_, i) => i).filter((i) => i !== m && !task.ziele.includes(i));
  const nomen = andere.filter((i) => /^[A-ZÄÖÜ]/.test(task.woerter[i]?.wort ?? ""));
  return nomen.sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0] ?? andere[0] ?? 0;
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (answer === undefined || check(task, answer)) return undefined;
  // Eine eigene Meldung je Wort („trotzdem“ nennt keinen Grund), sonst die Probe des Textes.
  const eigene = (wort: string) => d.texte.find((x) => x.id === `tf.w.${wort.toLowerCase()}`)?.text;
  if (task.modus === "wahl") return [eigene(String(answer)), task.hinweis].filter(Boolean).join(" ");
  if (task.modus === "luecken") {
    const gewaehlt = Array.isArray(answer) ? answer : [];
    const i = task.luecken.findIndex((l, n) => gewaehlt[n] !== l.loesung);
    return [
      t(d, "tf.r.luecke", { nr: String(i + 1) }),
      eigene(gewaehlt[i] ?? ""),
      task.luecken[i]?.hinweis ?? task.hinweis,
    ]
      .filter(Boolean)
      .join(" ");
  }
  const getippt = task.woerter[Number(answer)]?.wort ?? "";
  const satzanfang = Number(answer) === 0 || /[.!?]/.test(task.woerter[Number(answer) - 1]?.nach ?? "");
  const keinNomen = (!satzanfang && /^[a-zäöü]/.test(getippt)) || KEINE_NOMEN.has(getippt.toLowerCase());
  const id = keinNomen ? "tf.r.kein-nomen" : "tf.r.bezug";
  return `${t(d, id, { getippt, wort: task.marke })} ${task.hinweis}`;
}
export const unanswered = (d: Props, _lang?: string) => t(d, `tf.unanswered.${d.modus}`);

const satz = (w: Wort, fett: boolean) => `${w.vor}${fett && w.marke ? `**${w.wort}**` : w.wort}${w.nach}`;
function text(task: Aufgabe, fett = false): string {
  if (task.modus === "bezug") return task.woerter.map((w) => satz(w, fett)).join(" ");
  if (task.modus === "wahl") return `${task.vor}${LUECKE}${task.nach}`;
  return task.stuecke.map((s, i) => (i === 0 ? s : `(${i}) ${LUECKE}${s}`)).join("");
}
const zurWahl = (task: Aufgabe) =>
  task.modus === "luecken"
    ? task.luecken.map((l, i) => `(${i + 1}) ${l.angebote.join(" · ")}`).join(" | ")
    : task.angebote.join(" · ");

export const auftrag = (task: Aufgabe, d: Props) =>
  task.modus === "bezug" ? t(d, "tf.auftrag.bezug", { wort: task.marke }) : t(d, `tf.auftrag.${task.modus}`);

export const show = (answer: Antwort, task: Aufgabe, _d: Props, _lang?: string) =>
  task.modus === "bezug"
    ? (task.woerter[Number(answer)]?.wort ?? "")
    : Array.isArray(answer)
      ? answer.map((a, i) => `(${i + 1}) ${a}`).join(", ")
      : String(answer);

export const describe = (task: Aufgabe, d: Props, _lang?: string) => ({
  task: [auftrag(task, d), text(task, true), zurWahl(task)].filter(Boolean).join("\n\n"),
  solution: t(d, "tf.loesung", { loesung: show(solution(task), task, d) }),
});

export const template = (d: Props, _lang?: string) =>
  d.modus === "bezug"
    ? "Worauf bezieht sich „{Wort}“? Tippe das Bezugswort an. Text: „{Text}“"
    : d.modus === "wahl"
      ? "Welches Angebot passt in die Lücke? Text: „{Text}“ Zur Wahl: {Angebote}"
      : "Was passt in jede Lücke? Text: „{Text}“ Zur Wahl: {Angebote}";
export const params = (task: Aufgabe, d: Props, _lang?: string): Record<string, string> =>
  d.modus === "bezug" ? { Wort: task.marke, Text: text(task) } : { Text: text(task), Angebote: zurWahl(task) };
export const mistakes = (task: Aufgabe, _d?: Props): (Antwort | undefined)[] => [wrong(task)];

export const about = {
  task: "Ein kurzer Text. Das Kind tippt das Bezugswort zum markierten Wort an oder wählt, was in die Lücke oder in jede der Lücken passt, und drückt „Prüfen“.",
  answer: "Das angetippte Wort, das gewählte Angebot oder je Lücke ein Angebot.",
  correct: "Das Wort, auf das sich das markierte Wort bezieht, oder das Angebot, das zum Sinn und zum Satzbau passt.",
  mistakes: ["Ein anderes Nomen in der Nähe angetippt oder ein Angebot gewählt, das eine andere Beziehung ausdrückt."],
};
