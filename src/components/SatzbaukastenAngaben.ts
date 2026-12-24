// K-15 Satzbaukasten, Erweiterung „Adverbiale als Nominalgruppe im Akkusativ und als Adjektiv“ (E02). Zuerst gebaut
// in lernapps/deutsch-saetze-bauen (src/components/SatzbaukastenAngaben.ts). Kopien nennen diese Herkunft. Der Kern
// bleibt unverändert: In einen fertigen Aussagesatz (ein Teilsatz) kommt eine freie Angabe dazu.
//
// - zeit-akk: „jeden Abend“, „jede Woche“ (Nominalgruppe im Akkusativ, Adverbiale der Zeit). Sie steht direkt hinter
//   dem Pfosten. Grenzfall für Kinder: Akkusativ, aber kein Objekt; die Frage „Wann?“ entscheidet.
// - art: ein Adjektiv ohne Endung („laut“, „schnell“), Adverbiale der Art und Weise. Es steht vor dem
//   Akkusativobjekt, sonst am Satzende.
import { nomenForm, type Lexikon, type Satz, zufall } from "./Satzbaukasten.ts";
import { type Teil, teileVon, zusammen } from "./SatzbaukastenSatzarten.ts";

export type Angabe = "zeit-akk" | "art";

/** Nomen für „jeden …“ (Sachgruppe zeit) und Adjektive, die als Art und Weise zu vielen Verben passen. */
const ZEIT_NOMEN = ["abend", "sommer", "winter", "woche"];
const ART_ADJEKTIVE = ["laut", "leise", "schnell", "langsam"];
const JEDER: Record<string, string> = { m: "jeden", f: "jede", n: "jedes" };

/** Derselbe Satz mit einer freien Angabe, oder undefined, wenn das nicht geht. */
export function mitAngabe(satz: Satz, art: Angabe, seed: number, lex: Lexikon): Satz | undefined {
  const t0 = satz.teilsaetze[0];
  if (!t0 || satz.teilsaetze.length !== 1) return undefined;
  if (satz.karten.some((k) => k.rolle === "adverbiale" && (k.form === "adjektiv" || k.fall === "akk")))
    return undefined;
  const z = zufall(seed * 7537 + 13);
  const teile = teileVon(satz);
  const p = satz.karten.findIndex((k) => k.woerter.includes(t0.finit));
  if (p < 0) return undefined;
  const ende = satz.luecken[satz.luecken.length - 1]?.muss || ".";
  if (art === "zeit-akk") {
    // keine zweite Angabe der Zeit („Während des Frühstücks tanzen jeden Winter …“)
    const zeit = satz.karten.some((k) => {
      const w = satz.woerter[k.woerter[0] ?? -1];
      return (
        k.rolle === "adverbiale" &&
        (w?.merkmale.adverbart === "zeit" || ["während", "nach", "seit"].includes(w?.grund ?? ""))
      );
    });
    if (zeit) return undefined;
    const kandidaten = lex.nomen.filter((n) => ZEIT_NOMEN.includes(n.id));
    const n = z.wahl(kandidaten);
    if (!n) return undefined;
    const genus = n.genus as "m" | "f" | "n";
    const angabe: Teil = {
      rolle: "adverbiale",
      form: "nominalgruppe",
      pflicht: false,
      fall: "akk",
      woerter: [
        {
          text: JEDER[genus] ?? "jeden",
          grund: "jeder",
          wortart: "pronomen",
          merkmale: { kasus: "akk", genus, numerus: "sg", begleiter: true },
        },
        {
          text: nomenForm(n, "akk", "sg").split("|")[0] ?? "",
          grund: n.grund,
          wortart: "nomen",
          lex: n.id,
          merkmale: { kasus: "akk", genus, numerus: "sg" },
        },
      ],
    };
    const neu = [...teile.slice(0, p + 1), angabe, ...teile.slice(p + 1)];
    return zusammen(satz, neu, ende, { angabe: art });
  }
  const adj = lex.adjektive.filter((a) => ART_ADJEKTIVE.includes(a.id));
  const a = z.wahl(adj);
  if (!a) return undefined;
  const angabe: Teil = {
    rolle: "adverbiale",
    form: "adjektiv",
    pflicht: false,
    woerter: [{ text: a.grund, grund: a.grund, wortart: "adjektiv", lex: a.id, merkmale: { stufe: "positiv" } }],
  };
  // vor dem Akkusativobjekt („schenkt den Mädchen leise einen Schuh“), sonst am Ende; ein Prädikatsrest (trennbares
  // Verb, Partizip) bleibt hinter der Angabe
  const akk = teile.findIndex(
    (t, i) => i > p && t.rolle === "objekt" && t.fall === "akk" && t.form === "nominalgruppe",
  );
  const letzte = teile[teile.length - 1];
  const rest = letzte && letzte.rolle === "praedikat" && teile.length - 1 !== p ? 1 : 0;
  const stelle = akk >= 0 ? akk : teile.length - rest;
  const neu = [...teile.slice(0, stelle), angabe, ...teile.slice(stelle)];
  return zusammen(satz, neu, ende, { angabe: art });
}
