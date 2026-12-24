// Jede Aufgabe, die ein Bauplan ergeben kann: alles eingesetzt, lösbar, Ablenker nie zugleich nötig.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import gliedsaetze from "../data/gliedsaetze-umbau.yaml?raw";
import gruppen from "../data/gruppen-umbau.yaml?raw";
import konjunktiv from "../data/konjunktiv-umbau.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import passiv from "../data/passiv-umbau.yaml?raw";
import zusammenhang from "../data/zusammenhang-umbau.yaml?raw";
import { kombinationen } from "./Bausteine.ts";
import { check, generate, solution, type Umbauten, wrong } from "./Umbau.ts";

const texte = parse(meldungen);

test.each([gliedsaetze, gruppen, konjunktiv, passiv, zusammenhang])("Alle Kombinationen der Baupläne", (datei) => {
  const plaene = (parse(datei) as Umbauten[]).filter((s) => s.bausteine);
  expect(plaene.length).toBeGreaterThan(0);
  for (const plan of plaene) {
    const alle = kombinationen(plan);
    expect(alle.length).toBeGreaterThanOrEqual(40);
    for (const s of alle) {
      expect(JSON.stringify(s)).not.toMatch(/\{[\w.]+\}/);
      for (const a of s.ablenker) expect(s.ziel).not.toContain(a);
      const task = generate(1, { texte, saetze: [s] });
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
    }
  }
});
