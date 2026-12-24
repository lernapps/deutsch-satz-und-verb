// Test der Erweiterung „Satzarten“ (K-15, E02): Ergänzungsfragen nach dem Subjekt. Nach „wer“ und „was“ steht der
// Pfosten in der 3. Person Singular, auch wenn das Subjekt im Plural stand („Wer trägt die Eier?“). Fund aus E04.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import verben from "../data/verben.yaml?raw";
import { baue, type Bauplan, type Lexikon } from "./Satzbaukasten.ts";
import { inSatzart } from "./SatzbaukastenSatzarten.ts";

const lex: Lexikon = {
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
};
const plaene: Bauplan[] = parse(bauplaene);
let plural = 0;

test.each(["satzarten", "proben", "rollen-subjekt-vorn", "rollen-objekte"])(
  "Ergänzungsfrage nach dem Subjekt (%s): Pfosten in der 3. Person Singular",
  (id) => {
    const plan = plaene.find((p) => p.id === id) as Bauplan;
    for (let seed = 1; seed <= 400; seed++) {
      let satz;
      try {
        satz = baue(plan, seed, lex, plaene);
      } catch {
        continue;
      }
      const s = satz.karten.findIndex((k) => k.rolle === "subjekt");
      const vorher = satz.woerter[satz.teilsaetze[0]?.finit ?? -1];
      const frage = inSatzart(satz, "ergaenzungsfrage", seed, lex);
      if (!frage || frage.extra?.["gefragt"] !== s) continue;
      const pf = frage.woerter[frage.teilsaetze[0]?.finit ?? -1];
      expect(pf?.merkmale.person, frage.text).toBe(3);
      expect(pf?.merkmale.numerus, frage.text).toBe("sg");
      if (vorher?.merkmale.numerus === "pl") plural++;
    }
  },
);

test("es kommen Fragen vor, deren Subjekt vorher im Plural stand", () => {
  expect(plural).toBeGreaterThan(10);
});
