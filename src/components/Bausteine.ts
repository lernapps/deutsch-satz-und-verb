// Bausteine (neu in lernapps/deutsch-satz-und-verb): Ein Datensatz wird zum Bauplan, wenn er `bausteine` hat. Je
// Baustein wird ein Eintrag gewählt und in alle Texte des Datensatzes eingesetzt: `{person.name}`. Was zueinander passen
// muss (Form, Fall, Begleiter), steht im selben Eintrag; verschiedene Bausteine passen beliebig zusammen.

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

const anzahl = (b: Bausteine) => b.reduce((n, x) => n * x.werte.length, 1);

/**
 * Die Aufgabe Nummer `nr` aus allen Kombinationen aller Baupläne. Verschiedene Nummern im Abstand einer großen
 * Primzahl treffen verschiedene Kombinationen, solange es genug gibt: So wiederholt sich keine Aufgabe zu früh.
 */
export function ziehen<T extends { bausteine?: Bausteine | undefined }>(plaene: T[], nr: number): T {
  let k = nr % plaene.reduce((n, p) => n + anzahl(p.bausteine ?? []), 0);
  for (const plan of plaene) {
    const b = plan.bausteine ?? [];
    if (k >= anzahl(b)) {
      k -= anzahl(b);
      continue;
    }
    const wahl: Wahl = {};
    for (const x of b) {
      Object.assign(wahl, eintrag(x, x.werte[k % x.werte.length] ?? []));
      k = Math.floor(k / x.werte.length);
    }
    return einsetzen({ ...plan, bausteine: undefined }, wahl) as T;
  }
  throw new Error("Kein Bauplan");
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
