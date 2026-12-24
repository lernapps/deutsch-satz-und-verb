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

const feste = [
  {
    id: "deshalb",
    art: "a",
    teile: [
      { text: "deshalb", feld: 0 },
      { text: "ist", feld: 1, finit: true },
      { text: "das Brot", feld: 2 },
      { text: "gebacken", feld: 3, verb: true },
      { text: "worden", feld: 3, verb: true },
    ],
  },
  {
    id: "infinitiv",
    art: "a",
    teile: [
      { text: "Ben", feld: 0 },
      { text: "hofft,", feld: 1, finit: true },
      { text: "das Spiel zu gewinnen", feld: 4 },
    ],
  },
  {
    id: "ns",
    art: "b",
    teile: [
      { text: "weil", feld: 1 },
      { text: "er", feld: 2 },
      { text: "gehen", feld: 3, verb: true },
      { text: "würde", feld: 3, finit: true },
    ],
    auftrag: "Leg den Nebensatz ins Feldermodell.",
  },
  {
    id: "gs",
    art: "c",
    teile: [
      { text: "wenn es regnet,", feld: 0 },
      { text: "bleibt", feld: 1, finit: true },
      { text: "Mia", feld: 2 },
      { text: "drinnen", feld: 2 },
    ],
  },
];

test("felder fest über viele Seeds", () => {
  for (const art of ["a", "b", "c", undefined]) {
    const props = { ...basis, modus: "felder", variante: "fest", feste, art } as unknown as Props;
    for (const seed of SEEDS) {
      const task = generate(seed, props) as Aufgabe;
      expect(task.satz).toMatch(/^[A-ZÄÖÜ].*\.$/);
      expect(task.einheiten.every((e) => !e.text.endsWith(","))).toBe(true);
      expect(check(task, solution(task))).toBe(true);
      expect(reason(task, solution(task), props)).toBeUndefined();
      const falsch = wrong(task);
      expect(check(task, falsch)).toBe(false);
      fertig(reason(task, falsch, props));
      fertig(show(solution(task), task, props, "de"));
      fertig(describe(task, props, "de").task);
    }
  }
});

test("felder fest: Satz, Auftrag und Meldungen", () => {
  const props = (art: string) => ({ ...basis, modus: "felder", variante: "fest", feste, art }) as unknown as Props;
  const gs = generate(1, props("c")) as Aufgabe;
  expect(gs.satz).toBe("Wenn es regnet, bleibt Mia drinnen.");
  expect(gs.einheiten[0]?.text).toBe("wenn es regnet");
  const ns = generate(1, props("b")) as Aufgabe;
  expect(ns.auftrag).toBe("Leg den Nebensatz ins Feldermodell.");
  expect(reason(ns, [1, 2, 3, 1], props("b"))).toContain("Nebensatz");
});
