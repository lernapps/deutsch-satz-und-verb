// Bausteine (neu in lernapps/deutsch-satz-und-verb): Ein Datensatz wird zum Bauplan, wenn er `bausteine` hat. Je
// Baustein wird ein Eintrag gewählt und in alle Texte des Datensatzes eingesetzt: `{person.name}`. Was zueinander passen
// muss (Form, Fall, Begleiter), steht im selben Eintrag; verschiedene Bausteine passen beliebig zusammen.
import { zufall } from "./Satzbaukasten.ts";

/** Ein Baustein: die Namen der Platzhalter und je Eintrag ihre Werte in derselben Reihenfolge. */
export type Bausteine = { felder: string[]; werte: string[][] }[];
type Wahl = Record<string, string>;

function einsetzen(wert: unknown, wahl: Wahl): unknown {
  if (typeof wert === "string") return wert.replace(/\{([\w.]+)\}/g, (ganz, feld) => wahl[feld] ?? ganz);
  if (Array.isArray(wert)) return wert.map((w) => einsetzen(w, wahl));
  if (typeof wert !== "object" || wert === null) return wert;
  return Object.fromEntries(Object.entries(wert).map(([k, v]) => [k, einsetzen(v, wahl)]));
}

const eintrag = (b: Bausteine[number], werte: string[]): Wahl =>
  Object.fromEntries(b.felder.map((f, i) => [f, werte[i] ?? ""]));

export function fuellen<T extends { bausteine?: Bausteine | undefined }>(s: T, z: ReturnType<typeof zufall>): T {
  if (!s.bausteine) return s;
  const wahl = Object.assign({}, ...s.bausteine.map((b) => eintrag(b, z.wahl(b.werte)))) as Wahl;
  return einsetzen({ ...s, bausteine: undefined }, wahl) as T;
}

/** Alle Aufgaben, die ein Bauplan ergeben kann (für die Tests). */
export function kombinationen<T extends { bausteine?: Bausteine | undefined }>(s: T): T[] {
  if (!s.bausteine) return [s];
  const alle = s.bausteine.reduce<Wahl[]>(
    (bisher, b) => bisher.flatMap((w) => b.werte.map((e) => ({ ...w, ...eintrag(b, e) }))),
    [{}],
  );
  return alle.map((wahl) => einsetzen({ ...s, bausteine: undefined }, wahl) as T);
}
