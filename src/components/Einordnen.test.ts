// Test von Einordnen: die Lösung besteht, die typische falsche Antwort nicht, jede Meldung ist ein fertiger Text.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./Einordnen.ts";

const texte = parse(meldungen);
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^(ein|um)\./);
};
const props: Props = {
  texte,
  frage: "Was sagt der Nebensatz?",
  kategorien: ["Grund", "Zeit"],
  saetze: [
    {
      id: "a",
      satz: "Er bleibt, weil es regnet.",
      stelle: "weil es regnet",
      loesung: "Grund",
      hinweis: "Frag: Warum?",
    },
    { id: "b", satz: "Als er kam, war es spät.", stelle: "Als er kam", loesung: "Zeit", hinweis: "Frag: Wann?" },
  ],
};

test("Einordnen über viele Seeds", () => {
  const gezogen = new Set<string>();
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    gezogen.add(task.loesung);
    expect(task.vor + task.stelle + task.nach).toBe(task.satz);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), props));
    fertig(show(solution(task), task, props));
    fertig(describe(task, props).task);
    fertig(unanswered(props));
  }
  expect(gezogen.size).toBe(2);
});
