// Test von Finden: die Lösung besteht, typische Fehler nicht, jede Meldung ist ein fertiger Text ohne die Lösung.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import {
  check,
  describe,
  generate,
  passende,
  type Props,
  reason,
  show,
  solution,
  unanswered,
  wrong,
} from "./Finden.ts";

const texte = parse(meldungen) as Props["texte"];
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^fi\./);
};
const saetze: Props["saetze"] = [
  {
    id: "a",
    art: "gs",
    teile: ["Wir", "bleiben", "drinnen,", "weil", "es", "regnet."],
    gesucht: [3, 4, 5],
    auftrag: "Tippe alle Teile des Gliedsatzes an.",
    hinweis: "Wo steht das gebeugte Verb am Ende?",
    fehler: [{ teil: 1, meldung: "„bleiben“ ist das Verb im Hauptsatz." }],
  },
  {
    id: "b",
    art: "gs",
    teile: ["Wir", "bleiben", "heute", "drinnen."],
    gesucht: [],
    auftrag: "Tippe alle Teile des Gliedsatzes an.",
    hinweis: "Gibt es zwei gebeugte Verben?",
  },
  { id: "c", teile: ["Ja", "gut."], gesucht: [0, 1], auftrag: "Alles.", hinweis: "Probe." },
];

test("Finden über viele Seeds", () => {
  for (const keine of [false, true]) {
    const props: Props = { saetze, texte, keine };
    const gesehen = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const task = generate(seed, props);
      expect(generate(seed, props)).toEqual(task);
      gesehen.add(task.gesucht.length);
      expect(check(task, solution(task))).toBe(true);
      expect(reason(task, solution(task), props)).toBeUndefined();
      expect(check(task, wrong(task))).toBe(false);
      fertig(reason(task, wrong(task), props));
      fertig(show(solution(task), task, props));
      fertig(describe(task, props).task);
      fertig(describe(task, props).solution);
      fertig(unanswered(props));
    }
    // Ohne „keine“ gibt es keine leere Lösung.
    expect(gesehen.has(0)).toBe(keine);
  }
});

test("Meldungen je Fehler", () => {
  const props: Props = { saetze: saetze.slice(0, 1), texte };
  const task = generate(1, props);
  expect(passende(props)).toHaveLength(1);
  expect(check(task, [5, 4, 3])).toBe(true);
  expect(reason(task, [3, 4], props)).toContain("fehlt");
  expect(reason(task, [2, 3, 4, 5], props)).toContain("„drinnen,“");
  expect(reason(task, [1, 3], props)).toBe("„bleiben“ ist das Verb im Hauptsatz.");
  expect(reason(task, [], props)).toContain("gehört etwas dazu");
  expect(check(task, undefined)).toBe(false);
});

test("Finden-Daten: jede gesuchte oder gemeldete Nummer zeigt auf ein Teil", () => {
  const dateien = import.meta.glob("../data/*-finden.yaml", { query: "?raw", import: "default", eager: true });
  expect(Object.keys(dateien).length).toBeGreaterThanOrEqual(4);
  for (const [datei, roh] of Object.entries(dateien)) {
    for (const s of parse(roh as string) as Props["saetze"]) {
      for (const i of [...s.gesucht, ...(s.fehler ?? []).map((f) => f.teil)]) {
        expect(s.teile[i], `${datei} ${s.id}: ${i}`).toBeDefined();
      }
    }
  }
});
