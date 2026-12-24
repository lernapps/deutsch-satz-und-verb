// Test der Erweiterung „Stellung des Nebensatzes“ (K-15, E02): jedes Satzgefüge aus `verbunden-unter` mit 300 Seeds
// in allen drei Stellungen. Prüft, dass Wörter, Karten, Teilsätze und Lücken zusammenpassen.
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
import { istSatzgefuege, nebensatzStellung, type Stellung } from "./SatzbaukastenNebensatz.ts";

const lex: Lexikon = {
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
};
const plaene: Bauplan[] = parse(bauplaene);
const plan = plaene.find((p) => p.id === "verbunden-unter") as Bauplan;

test.each(["vorn", "mitte", "hinten"] as Stellung[])("Nebensatz %s", (stellung) => {
  let gebaut = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const satz = baue(plan, seed, lex, plaene);
    expect(istSatzgefuege(satz)).toBe(true);
    const neu = nebensatzStellung(satz, stellung);
    if (!neu) {
      expect(stellung).toBe("mitte");
      continue;
    }
    gebaut++;
    expect(neu.woerter.map((w) => w.grund).sort()).toEqual(satz.woerter.map((w) => w.grund).sort());
    expect(neu.woerter.every((w, i) => w.i === i)).toBe(true);
    expect(neu.text).toMatch(/^[A-ZÄÖÜ]/);
    expect(neu.text).toMatch(/\.$/);
    const [h, n] = neu.teilsaetze;
    expect(h && n).toBeTruthy();
    if (!h || !n) continue;
    // Pfosten: im Nebensatz am Ende, im Hauptsatz direkt hinter dem Nebensatz (vorn) oder an zweiter Stelle
    const nLetzte = neu.karten[n.karten[n.karten.length - 1] ?? -1];
    expect(nLetzte?.woerter).toContain(n.finit);
    const pfostenKarte = neu.woerter[h.finit]?.karte ?? -1;
    if (stellung === "vorn") expect(pfostenKarte).toBe(n.karten.length);
    else expect(h.karten.indexOf(pfostenKarte)).toBe(1);
    // Kommas: genau eines vor und eines hinter dem Nebensatz (vorn: nur hinter ihm)
    const kommas = neu.luecken.filter((l) => l.muss === ",").length;
    expect(kommas).toBe(stellung === "mitte" ? 2 : 1);
    expect(neu.text, neu.text).toMatch(new RegExp(`(^|, )${neu.woerter[n.einleitung ?? -1]?.text}`, "i"));
  }
  expect(gebaut).toBeGreaterThan(stellung === "mitte" ? 50 : 299);
});
