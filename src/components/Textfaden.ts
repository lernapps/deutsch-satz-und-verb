// Textfaden (neu in lernapps/deutsch-satz-und-verb, lernapps/apps#1492): ein kurzer Text mit einem Faden, der die Sätze
// verbindet. Modus „bezug“: Ein Wort ist markiert, das Kind tippt im Text das Bezugswort an. Modus „wahl“: In eine Lücke
// gehört ein Verweis- oder Verknüpfungswort (oder die richtige Fortsetzung). Das Antippen der Wörter folgt der Idee von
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
  /** Die Probe für diesen Text; sie verrät die Lösung nicht. */
  hinweis: string;
}
export interface Props {
  seed?: number | undefined;
  modus: "bezug" | "wahl";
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
  modus: "bezug" | "wahl";
  /** Nur Modus bezug. */
  woerter: Wort[];
  marke: string;
  ziele: number[];
  /** Nur Modus wahl: der Text mit Lücke, geteilt an der Lücke. */
  vor: string;
  nach: string;
  angebote: string[];
  loesung: string;
  hinweis: string;
}
/** Modus bezug: Nummer des angetippten Wortes. Modus wahl: das gewählte Angebot. */
export type Antwort = number | string;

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

export const passende = (d: Props): Faden[] =>
  d.aufgaben.filter((a) => (d.modus === "wahl") === Boolean(a.angebote) && (d.art === undefined || a.art === d.art));

export function generate(seed: number, d: Props): Aufgabe {
  const z = zufall(seed * 5279 + (d.runde ?? 0) * 811 + 3);
  const f = z.wahl(passende(d));
  const leer = { woerter: [], marke: "", ziele: [], vor: "", nach: "", angebote: [], loesung: "" };
  if (d.modus === "bezug") {
    const woerter = zerlege(f.text);
    return {
      ...leer,
      modus: "bezug",
      woerter,
      marke: woerter.find((w) => w.marke)?.wort ?? "",
      ziele: woerter.flatMap((w, i) => (w.ziel ? [i] : [])),
      hinweis: f.hinweis,
    };
  }
  const angebote = [...(f.angebote ?? [])];
  for (let i = angebote.length - 1; i > 0; i--) {
    const j = z.ganz(i + 1);
    [angebote[i], angebote[j]] = [angebote[j] as string, angebote[i] as string];
  }
  const [vor = "", nach = ""] = f.text.trim().split("___");
  return { ...leer, modus: "wahl", vor, nach, angebote, loesung: f.loesung ?? "", hinweis: f.hinweis };
}

export const check = (task: Aufgabe, answer: Antwort | undefined): boolean =>
  task.modus === "bezug" ? typeof answer === "number" && task.ziele.includes(answer) : answer === task.loesung;

export const solution = (task: Aufgabe): Antwort => (task.modus === "bezug" ? (task.ziele[0] ?? 0) : task.loesung);

/** Typischer Fehler: das Nomen oder der Name, der dem markierten Wort am nächsten steht. */
export function wrong(task: Aufgabe): Antwort {
  if (task.modus === "wahl") return task.angebote.find((a) => a !== task.loesung) ?? "";
  const m = task.woerter.findIndex((w) => w.marke);
  const andere = task.woerter.map((_, i) => i).filter((i) => i !== m && !task.ziele.includes(i));
  const nomen = andere.filter((i) => /^[A-ZÄÖÜ]/.test(task.woerter[i]?.wort ?? ""));
  return nomen.sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0] ?? andere[0] ?? 0;
}

export function reason(task: Aufgabe, answer: Antwort | undefined, d: Props, _lang?: string): string | undefined {
  if (answer === undefined || check(task, answer)) return undefined;
  if (task.modus === "wahl") {
    // Eine eigene Meldung je Wort („trotzdem“ nennt keinen Grund), sonst die Probe des Textes.
    const eigene = d.texte.find((x) => x.id === `tf.w.${String(answer).toLowerCase()}`)?.text;
    return eigene ? `${eigene} ${task.hinweis}` : task.hinweis;
  }
  const getippt = task.woerter[Number(answer)]?.wort ?? "";
  const satzanfang = Number(answer) === 0 || /[.!?]/.test(task.woerter[Number(answer) - 1]?.nach ?? "");
  const id = !satzanfang && /^[a-zäöü]/.test(getippt) ? "tf.r.kein-nomen" : "tf.r.bezug";
  return `${t(d, id, { getippt, wort: task.marke })} ${task.hinweis}`;
}
export const unanswered = (d: Props, _lang?: string) => t(d, `tf.unanswered.${d.modus}`);

const satz = (w: Wort, fett: boolean) => `${w.vor}${fett && w.marke ? `**${w.wort}**` : w.wort}${w.nach}`;
const text = (task: Aufgabe, fett = false) =>
  task.modus === "bezug" ? task.woerter.map((w) => satz(w, fett)).join(" ") : `${task.vor}${LUECKE}${task.nach}`;

export const auftrag = (task: Aufgabe, d: Props) =>
  task.modus === "bezug" ? t(d, "tf.auftrag.bezug", { wort: task.marke }) : t(d, "tf.auftrag.wahl");

export const show = (answer: Antwort, task: Aufgabe, _d: Props, _lang?: string) =>
  task.modus === "bezug" ? (task.woerter[Number(answer)]?.wort ?? "") : String(answer);

export const describe = (task: Aufgabe, d: Props, _lang?: string) => ({
  task: [auftrag(task, d), text(task, true), task.angebote.join(" · ")].filter(Boolean).join("\n\n"),
  solution: t(d, "tf.loesung", { loesung: show(solution(task), task, d) }),
});

export const template = (d: Props, _lang?: string) =>
  d.modus === "bezug"
    ? "Worauf bezieht sich „{Wort}“? Tippe das Bezugswort an. Text: „{Text}“"
    : "Welches Angebot passt in die Lücke? Text: „{Text}“ Zur Wahl: {Angebote}";
export const params = (task: Aufgabe, d: Props, _lang?: string): Record<string, string> =>
  d.modus === "bezug"
    ? { Wort: task.marke, Text: text(task) }
    : { Text: text(task), Angebote: task.angebote.join(" · ") };
export const mistakes = (task: Aufgabe, _d?: Props): (Antwort | undefined)[] => [wrong(task)];

export const about = {
  task: "Ein kurzer Text. Das Kind tippt das Bezugswort zum markierten Wort an oder wählt, was in die Lücke passt, und drückt „Prüfen“.",
  answer: "Das angetippte Wort oder das gewählte Angebot.",
  correct: "Das Wort, auf das sich das markierte Wort bezieht, oder das Angebot, das zum Sinn und zum Satzbau passt.",
  mistakes: ["Ein anderes Nomen in der Nähe angetippt oder ein Angebot gewählt, das eine andere Beziehung ausdrückt."],
};
