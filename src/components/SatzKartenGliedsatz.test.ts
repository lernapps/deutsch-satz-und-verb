// Test des Modus `gliedsatz`: alle Datensätze und viele Seeds. Die Lösung besteht, die falschen Angebote nicht, jede
// Meldung ist ein fertiger Text, immer gleich viele Angebote und das richtige steht an jeder Stelle etwa gleich oft.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import texte from "../data/gliedsaetze-texte.yaml?raw";
import proben from "../data/gliedsaetze-ersatz.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./SatzKarten.ts";
import { type Aufgabe, type Ersatzprobe, mitSatzglied } from "./SatzKartenGliedsatz.ts";

const basis = { modus: "gliedsatz", texte: parse(texte), proben: parse(proben) as Ersatzprobe[] };
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^sk\./);
};

test("jede Ersatzprobe: Gliedsatz steht im Satz, drei falsche Angebote mit Grund, kein Angebot doppelt", () => {
  for (const p of basis.proben) {
    expect(p.satz, p.id).toContain(p.stelle);
    expect(p.muster, p.id).toContain("{x}");
    expect(p.falsch.length, p.id).toBe(3);
    expect(p.grund.length, p.id).toBe(3);
    for (const g of p.grund) expect(["frage", "fall", "sinn"]).toContain(g);
    expect(new Set([p.loesung, ...p.falsch]).size, p.id).toBe(4);
  }
});

for (const art of [undefined, "adverbial", "subjekt", "objekt"]) {
  const props = { ...basis, art } as unknown as Props;
  test(`gliedsatz ${art ?? "gemischt"}`, () => {
    const stellen = [0, 0, 0, 0];
    const gezogen = new Set<string>();
    for (const seed of SEEDS) {
      const task = generate(seed, props) as Aufgabe;
      expect(generate(seed, props)).toEqual(task);
      expect(task.angebote.length).toBe(4);
      stellen[task.richtig] = (stellen[task.richtig] ?? 0) + 1;
      gezogen.add(task.satz);
      expect(check(task, solution(task))).toBe(true);
      expect(reason(task, solution(task), props)).toBeUndefined();
      for (let i = 0; i < 4; i++) {
        if (i === task.richtig) continue;
        expect(check(task, [i])).toBe(false);
        fertig(reason(task, [i], props));
      }
      expect(check(task, wrong(task))).toBe(false);
      const satz = mitSatzglied(task, task.angebote[task.richtig]);
      expect(satz).toMatch(/^[A-ZÄÖÜ].*\.$/);
      expect(satz).not.toContain(",");
      fertig(unanswered(props));
      fertig(show(solution(task), task, props, "de"));
      fertig(describe(task, props, "de").task);
      fertig(describe(task, props, "de").solution);
    }
    for (const n of stellen) expect(n).toBeGreaterThan(SEEDS.length / 8);
    expect(gezogen.size).toBeGreaterThanOrEqual(7);
  });
}
