// K-15 Satzbaukasten, Erweiterung „Attribute“ (E02). Zuerst gebaut in lernapps/deutsch-saetze-bauen
// (src/components/SatzbaukastenAttribute.ts). Kopien nennen diese Herkunft. Der Kern bleibt unverändert.
//
// - `attributeVon(satz)`: die Wörter, die Attribut sind, je Art: Adjektivattribut (Adjektiv in einer Nominalgruppe),
//   Genitivattribut (Nominalgruppe im Genitiv hinter dem Kern), Präpositionalattribut (mit `extra.attribut`),
//   Relativsatz (der Teilsatz mit `bezug`).
// - `mitPraepAttribut(satz, seed, lex)`: ein Präpositionalattribut mit „mit“ hinter dem Kern des Subjekts, nur wenn
//   das Subjekt vor dem Pfosten steht. Dort ist es eindeutig ein Attribut: Vor dem Pfosten steht nur ein Satzglied,
//   „Der Hut mit der Feder singt.“ (Eine Präpositionalgruppe hinter dem Pfosten könnte auch Adverbiale sein.)
import { artikelForm, type Lexikon, nomenForm, type Satz, zufall } from "./Satzbaukasten.ts";
import { type Teil, teileVon, zusammen } from "./SatzbaukastenSatzarten.ts";

export type Attributart = "adjektiv" | "genitiv" | "praep" | "relativ";

/** Je Wort (Index) die Art des Attributs, zu dem es gehört. */
export function attributeVon(satz: Satz): Map<number, Attributart> {
  const r = new Map<number, Attributart>();
  for (const k of satz.karten) {
    if (k.form !== "nominalgruppe") continue;
    const kern = k.woerter.find((i) => satz.woerter[i]?.wortart === "nomen");
    if (kern === undefined) continue;
    for (const i of k.woerter) {
      const w = satz.woerter[i];
      if (!w) continue;
      if (w.extra?.["attribut"] === "praep") r.set(i, "praep");
      else if (i < kern && w.wortart === "adjektiv") r.set(i, "adjektiv");
      // Hinter dem Kern einer Nominalgruppe steht im Kern nur ein Genitivattribut („die Lampe des Lehrers“).
      else if (i > kern) r.set(i, "genitiv");
    }
  }
  satz.teilsaetze.forEach((t) => {
    if (t.art !== "neben" || t.bezug === undefined) return;
    for (const ki of t.karten) for (const i of satz.karten[ki]?.woerter ?? []) r.set(i, "relativ");
  });
  return r;
}

/** Derselbe Satz mit einem Präpositionalattribut („mit der Feder“) am Subjekt vorn, oder undefined. */
export function mitPraepAttribut(satz: Satz, seed: number, lex: Lexikon): Satz | undefined {
  const t0 = satz.teilsaetze[0];
  if (!t0 || satz.teilsaetze.length !== 1) return undefined;
  const erste = satz.karten[0];
  if (!erste || erste.rolle !== "subjekt" || erste.form !== "nominalgruppe") return undefined;
  if (erste.woerter.some((i) => satz.woerter[i]?.merkmale.kasus === "gen")) return undefined;
  const z = zufall(seed * 9973 + 21);
  const benutzt = new Set(satz.woerter.map((w) => w.lex));
  const kandidaten = lex.nomen.filter((n) => n.gruppe === "ding" && !benutzt.has(n.id));
  const n = z.wahl(kandidaten.length > 0 ? kandidaten : lex.nomen.filter((x) => x.gruppe === "ding"));
  if (!n) return undefined;
  const genus = n.genus as "m" | "f" | "n";
  const teile = teileVon(satz);
  const subjekt = teile[0] as Teil;
  const attr = { attribut: "praep" };
  const neu: Teil = {
    ...subjekt,
    woerter: [
      ...subjekt.woerter,
      { text: "mit", grund: "mit", wortart: "praeposition", lex: "mit", merkmale: { regiert: "dat" }, extra: attr },
      {
        text: artikelForm("bestimmt", "dat", genus, "sg"),
        grund: "der",
        wortart: "artikel",
        merkmale: { kasus: "dat", genus, numerus: "sg", artikelart: "bestimmt" },
        extra: attr,
      },
      {
        text: nomenForm(n, "dat", "sg").split("|")[0] ?? "",
        grund: n.grund,
        wortart: "nomen",
        lex: n.id,
        merkmale: { kasus: "dat", genus, numerus: "sg" },
        extra: attr,
      },
    ],
  };
  const ende = satz.luecken[satz.luecken.length - 1]?.muss || ".";
  return zusammen(satz, [neu, ...teile.slice(1)], ende, { attribut: "praep" });
}
