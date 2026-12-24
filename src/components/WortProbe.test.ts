// Herkunft: Kopie aus lernapps/deutsch-wortarten, Branch work, Commit ba3b727, src/components/WortProbe.test.ts. Erweiterungen dieser App (E02) sind markiert.
// Test von WortProbe (K-03): jede Probe mit vielen Seeds. Die Lösung besteht, ein falscher Schluss nicht; jede
// Meldung ist ein fertiger Text aus den Daten (kein Platzhalter, keine fehlende id).
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import konjFormen from "../data/konjunktiv-formen.yaml?raw";
import konjTexte from "../data/konjunktiv-texte.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import { lexikon, plaene } from "./Satzbaukasten.test.ts";
import {
  check,
  describe,
  generate,
  reason,
  satzMitMarke,
  solution,
  wrong,
  type KonjForm,
  type Props,
} from "./WortProbe.ts";

const texte: { id: string; text: string }[] = parse(meldungen);
const basis = { ...lexikon, bauplaene: plaene, texte };
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]/);
  expect(s).not.toMatch(/^[a-z-]+\.[a-z.-]+$/);
};
const faelle: Props[] = [
  { ...basis, probe: "artikel", plaene: ["nominal", "adjektiv-attribut", "adverb"] },
  { ...basis, probe: "konjugation", plaene: ["konjugation", "adjektiv-attribut"] },
  { ...basis, probe: "steigerung", plaene: ["adjektiv-attribut", "adverb", "adjektiv-sein"] },
  { ...basis, probe: "beugen", plaene: ["adverb", "adverb-mitte", "adjektiv-sein"] },
  { ...basis, probe: "fall", plaene: ["faelle", "nominal"] },
];

test("jede Probe: Lösung richtig, falscher Schluss falsch, Meldungen fertig", () => {
  for (const props of faelle) {
    const woerter = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const task = generate(seed, props);
      expect(generate(seed, props)).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(task.ergebnisse.map((o) => o.id)).toContain(task.ergebnis);
      expect(task.schluesse.map((o) => o.id)).toContain(task.schluss);
      fertig(reason(task, wrong(task), props));
      fertig(
        reason(
          task,
          { ergebnis: task.ergebnisse.find((o) => o.id !== task.ergebnis)?.id ?? "", schluss: task.schluss },
          props,
        ),
      );
      fertig(task.frage);
      fertig(task.auftrag);
      for (const o of [...task.ergebnisse, ...task.schluesse]) fertig(o.text);
      const d = describe(task, props, "de");
      fertig(d.task);
      fertig(d.solution);
      woerter.add(task.satz.woerter[task.wort]?.wortart ?? "");
    }
    // die Probe befragt mehr als eine Wortart (oder bei fall: Nomen)
    expect(woerter.size).toBeGreaterThanOrEqual(props.probe === "fall" ? 1 : 2);
  }
});

test("Artikelprobe am Nomen: der Artikel im Nominativ Singular", () => {
  const props = faelle[0] as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    const w = task.satz.woerter[task.wort];
    if (w?.wortart === "nomen") expect(["der", "die", "das"]).toContain(task.ergebnis);
    else expect(task.ergebnis).toBe("nein");
  }
});

test("Steigerungsprobe an „gern“: gelingt, der Schluss Adjektiv bekommt den Hinweis auf die Beugeprobe", () => {
  const props: Props = { ...basis, probe: "steigerung", plaene: ["adverb"], woerter: ["adverb"] };
  let gefunden = false;
  for (let seed = 1; seed <= 300 && !gefunden; seed++) {
    const task = generate(seed, props);
    if (!task.adverbSteigerbar) continue;
    gefunden = true;
    expect(reason(task, { ergebnis: "ja", schluss: "adjektiv" }, props)).toContain("Beugeprobe");
    expect(reason(task, { ergebnis: "nein", schluss: "adverb" }, props)).not.toContain(
      task.ergebnisse.find((o) => o.id === "ja")?.text ?? "x",
    );
  }
  expect(gefunden).toBe(true);
});

test("Konjunktivprobe (E04): beide Schlüsse, Lösung richtig, Meldungen fertig", () => {
  const eigene: Props = {
    ...basis,
    plaene: [],
    probe: "konjunktiv",
    texte: parse(konjTexte),
    formen: parse(konjFormen),
  };
  for (const art of ["k1", "k2", "k1-start", "k2-start"]) {
    const props: Props = { ...eigene, art };
    const schluesse = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const task = generate(seed, props);
      expect(generate(seed, props)).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(new Set(task.ergebnisse.map((o) => o.text)).size).toBe(4);
      expect(new Set(task.ersatzformen?.map((o) => o.text)).size).toBe(4);
      if (task.ersatz) expect(task.ersatzformen?.map((o) => o.id)).toContain(task.ersatz);
      expect(task.markiert).toHaveLength(1);
      expect(satzMitMarke(task)).toContain("**");
      fertig(task.frage);
      fertig(task.auftrag);
      for (const o of task.schluesse) fertig(o.text);
      const falsch = task.ergebnisse.find((o) => o.id !== task.ergebnis)?.id ?? "";
      const meldung = reason(task, { ergebnis: falsch, schluss: task.schluss }, props);
      fertig(meldung);
      expect(meldung).not.toContain(task.ergebnis);
      fertig(reason(task, wrong(task), props));
      fertig(describe(task, props, "de").solution);
      schluesse.add(task.schluss);
    }
    expect([...schluesse].sort()).toEqual(["eindeutig", "gleich"]);
  }
});

test("Konjunktivformen: Ersatz nur bei Gleichheit, markierte Form steht im Satz", () => {
  for (const f of parse(konjFormen) as KonjForm[]) {
    expect(f.satz).toContain(f.stelle);
    expect(f.ablenker).not.toContain(f.konj);
    expect(f.gilt).toContain(f.konj);
    if (f.konj !== f.vergleich) expect(f.ersatz).toBe(f.konj);
    else expect(f.ersatz).not.toBe(f.konj);
  }
});

const konj: Props = { ...basis, plaene: [], probe: "konjunktiv", texte: parse(konjTexte), formen: parse(konjFormen) };

test("Konjunktivprobe mit Eingabe: mit und ohne Pronomen richtig, fremdes Pronomen und Indikativ falsch", () => {
  for (const art of ["k1", "k2"]) {
    const props: Props = { ...konj, art, eingabe: true };
    for (let seed = 1; seed <= 200; seed++) {
      const task = generate(seed, props);
      expect(task.ergebnisse).toEqual([]);
      const richtig = solution(task);
      const verb = task.ergebnis.slice(task.ergebnis.indexOf(" ") + 1);
      for (const ergebnis of [task.ergebnis, verb, ` ${task.ergebnis.toUpperCase()}. `])
        expect(check(task, { ...richtig, ergebnis })).toBe(true);
      expect(check(task, { ...richtig, ergebnis: `man ${verb}` })).toBe(false);
      expect(check(task, { ...richtig, ergebnis: `${verb}x` })).toBe(false);
      expect(reason(task, { ...richtig, ergebnis: `${verb}x` }, props)).toBe(task.hinweis);
      fertig(describe(task, props, "de").task);
      fertig(describe(task, props, "de").solution);
    }
  }
});

test("Konjunktivprobe: bei „gleich“ gehört die Ersatzform dazu", () => {
  const props: Props = { ...konj, art: "k1" };
  let gefunden = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    if (!task.ersatz) continue;
    gefunden++;
    const richtig = solution(task);
    expect(check(task, { ergebnis: richtig.ergebnis, schluss: richtig.schluss })).toBe(false);
    fertig(reason(task, { ergebnis: richtig.ergebnis, schluss: "gleich" }, props));
    const falsch = task.ersatzformen?.find((o) => o.id !== task.ersatz)?.id ?? "";
    const meldung = reason(task, { ...richtig, ersatz: falsch }, props);
    fertig(meldung);
    expect(meldung).not.toContain(task.ersatz);
  }
  expect(gefunden).toBeGreaterThan(10);
});
