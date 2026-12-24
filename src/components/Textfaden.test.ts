// Test von Textfaden: jeder Datensatz ist vollständig, die Lösung besteht, typische Fehler nicht, Meldungen sind fertig.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import roh from "../data/zusammenhang.yaml?raw";
import rohTexte from "../data/zusammenhang-meldungen.yaml?raw";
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
  zerlege,
} from "./Textfaden.ts";

const aufgaben = parse(roh) as Props["aufgaben"];
const texte = parse(rohTexte) as Props["texte"];
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}[\]_]|^tf\./);
};

test("jeder Datensatz", () => {
  for (const a of aufgaben) {
    expect(a.text.trim().split(/(?<=[.!?“])\s+/).length, a.id).toBeGreaterThanOrEqual(3);
    if (a.luecken) {
      expect(a.luecken.length, a.id).toBeGreaterThanOrEqual(3);
      expect(a.luecken.length, a.id).toBeLessThanOrEqual(4);
      expect(a.text.split("___").length, a.id).toBe(a.luecken.length + 1);
      for (const l of a.luecken) {
        expect(new Set(l.angebote).size, a.id).toBe(l.angebote.length);
        expect(l.angebote, a.id).toContain(l.loesung);
      }
    } else if (a.angebote) {
      expect(a.angebote.length, a.id).toBe(4);
      expect(new Set(a.angebote).size, a.id).toBe(4);
      expect(a.angebote, a.id).toContain(a.loesung);
      expect(a.text.split("___").length, a.id).toBe(2);
    } else {
      const w = zerlege(a.text);
      expect(w.filter((x) => x.marke).length, a.id).toBe(1);
      expect(w.filter((x) => x.ziel).length, a.id).toBeGreaterThanOrEqual(1);
    }
  }
});

test("über viele Seeds", () => {
  for (const modus of ["bezug", "wahl"] as const) {
    const props: Props = { modus, aufgaben, texte };
    for (let seed = 1; seed <= 200; seed++) {
      const task = generate(seed, props);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      fertig(reason(task, wrong(task), props));
      fertig(show(solution(task), task, props));
      fertig(describe(task, props).task);
      fertig(unanswered(props));
    }
    expect(passende(props).length).toBeGreaterThanOrEqual(6);
  }
});

test("Meldungen nennen den Irrtum", () => {
  const props: Props = {
    modus: "wahl",
    texte,
    aufgaben: [
      {
        id: "a",
        text: "Er übt. ___ kann er es. Gut.",
        angebote: ["Deshalb", "Trotzdem", "Vorher", "Dagegen"],
        loesung: "Deshalb",
        hinweis: "Probe.",
      },
    ],
  };
  expect(reason(generate(1, props), "Trotzdem", props)).toContain("keinen Grund");
  const bezug: Props = {
    modus: "bezug",
    texte,
    aufgaben: [{ id: "b", text: "Der {Hund} bellt laut. [Er] ist wach. Gut.", hinweis: "Probe." }],
  };
  const task = generate(1, bezug);
  expect(reason(task, 3, bezug)).toContain("kein Nomen");
  expect(check(task, 1)).toBe(true);
});

const mehrere: Props = {
  modus: "luecken",
  texte,
  aufgaben: [
    {
      id: "l",
      text: "Ben übt jeden Tag. ___ spielt er gut. ___ ist er nervös. Im Saal wartet Mia. ___ sitzt auch Tom.",
      luecken: [
        { angebote: ["Deshalb", "Trotzdem", "Vorher"], loesung: "Deshalb" },
        { angebote: ["Trotzdem", "Deshalb", "Dort"], loesung: "Trotzdem", hinweis: "Passt das zum Üben?" },
        { angebote: ["Dort", "Darum", "Er"], loesung: "Dort" },
      ],
      hinweis: "Lies den Satz davor.",
    },
  ],
};

test("mehrere Lücken über viele Seeds", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, mehrere);
    expect(task.luecken).toHaveLength(3);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(check(task, ["Deshalb", "Trotzdem"])).toBe(false);
    expect(reason(task, solution(task), mehrere)).toBeUndefined();
    fertig(reason(task, wrong(task), mehrere));
    fertig(show(solution(task), task, mehrere));
    expect(describe(task, mehrere).task).toContain("(3) ……");
    fertig(unanswered(mehrere));
  }
});

test("die Meldung nennt die erste falsche Lücke ohne Lösung", () => {
  const meldung = reason(generate(1, mehrere), ["Deshalb", "Dort", "Er"], mehrere);
  expect(meldung).toContain("Lücke 2");
  expect(meldung).toContain("Passt das zum Üben?");
  expect(meldung).not.toContain("Trotzdem");
});
