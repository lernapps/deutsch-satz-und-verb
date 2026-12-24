// Test des Modus `felder`: alle Varianten mit vielen Seeds. Die Lösung besteht, die typische falsche Antwort nicht,
// jede Meldung ist ein fertiger Text, und die Felder passen zum Feldermodell.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import saetze from "../data/saetze.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./SatzKarten.ts";
import type { Aufgabe } from "./SatzKartenFelder.ts";

const basis = { saetze: parse(saetze), texte: parse(meldungen) };
const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^sk\./);
};

for (const variante of ["klammer", "alle", "leer", "nebensatz", "gefuege", "gemischt"]) {
  const props = { ...basis, modus: "felder", variante } as unknown as Props;
  test(`felder ${variante}`, () => {
    for (const seed of SEEDS) {
      const task = generate(seed, props) as Aufgabe;
      expect(task.soll.length).toBe(task.einheiten.length);
      expect(task.satz).toMatch(/^[A-ZÄÖÜ].*[.?!]$/);
      expect(task.satz).not.toMatch(/ {2}|,,|, *[.?!]/);
      // Höchstens eine Karte im Vorfeld und in der linken Klammer.
      expect(task.soll.filter((f) => f === 0).length).toBeLessThanOrEqual(1);
      expect(task.soll.filter((f) => f === 1).length).toBe(1);
      expect(task.variante).not.toBe("gemischt");
      expect(check(task, solution(task))).toBe(true);
      expect(reason(task, solution(task), props)).toBeUndefined();
      const falsch = wrong(task);
      expect(check(task, falsch)).toBe(false);
      fertig(reason(task, falsch, props));
      fertig(unanswered(props));
      fertig(show(solution(task), task, props, "de"));
      fertig(describe(task, props, "de").task);
    }
  });
}

test("felder klammer: die anderen Karten dürfen liegen bleiben oder richtig liegen", () => {
  const props = { ...basis, modus: "felder", variante: "klammer" } as unknown as Props;
  for (const seed of SEEDS) {
    const task = generate(seed, props) as Aufgabe;
    expect(check(task, [...task.feld])).toBe(true);
  }
});
