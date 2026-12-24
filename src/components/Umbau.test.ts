// Test von Umbau: die Lösung besteht, die typische falsche Antwort nicht, jede Meldung ist ein fertiger Text.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./Umbau.ts";

const texte = parse(meldungen);
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^(ein|um)\./);
};
const props: Props = {
  texte,
  saetze: [
    {
      id: "a",
      ausgang: "Tom malt ein Bild.",
      auftrag: "Bau den Satz ins Passiv um.",
      ziel: ["ein Bild", "wird", "von Tom", "gemalt"],
      auch: [["von Tom", "wird", "ein Bild", "gemalt"]],
      ablenker: ["ist"],
      hinweis: "Welches Hilfsverb bildet das Passiv?",
    },
  ],
};

test("Umbau über viele Seeds", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props);
    expect(task.karten.join("|")).not.toBe("ein Bild|wird|von Tom|gemalt|ist");
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), props));
    expect(reason(task, wrong(task), props)).not.toContain("wird von");
    fertig(show(solution(task), task, props));
    fertig(describe(task, props).task);
    fertig(unanswered(props));
  }
});
