// Test von SatzKarten (K-04): jeder Modus mit vielen Seeds. Die Lösung besteht, die typische falsche Antwort nicht,
// jede Meldung ist ein fertiger Text aus den Daten (kein Platzhalter, keine fehlende id); andere richtige Antworten,
// die der Auftrag erlaubt, bestehen.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import adjektive from "../data/adjektive.yaml?raw";
import adverbien from "../data/adverbien.yaml?raw";
import bauplaene from "../data/bauplaene.yaml?raw";
import konjunktionen from "../data/konjunktionen.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import nomen from "../data/nomen.yaml?raw";
import praepositionen from "../data/praepositionen.yaml?raw";
import verben from "../data/verben.yaml?raw";
import { check, describe, generate, type Props, reason, show, solution, unanswered, wrong } from "./SatzKarten.ts";
import { nomAkkMehrdeutig } from "./SatzKartenKern.ts";
import { satzFuer } from "./Wortarten.ts";
import type { Aufgabe as Umstellen } from "./SatzKartenUmstellen.ts";
import type { Aufgabe as Attribut } from "./SatzKartenAttribut.ts";
import type { Aufgabe as Bauen } from "./SatzKartenBauen.ts";
import type { Aufgabe as Ersetzen } from "./SatzKartenErsetzen.ts";
import type { Aufgabe as Erweitern } from "./SatzKartenErweitern.ts";
import type { Aufgabe as Pfosten } from "./SatzKartenPfosten.ts";
import type { Aufgabe as Rolle } from "./SatzKartenRolle.ts";
import type { Aufgabe as Satzart } from "./SatzKartenSatzart.ts";
import type { Aufgabe as Schneiden } from "./SatzKartenSchneiden.ts";
import type { Aufgabe as Weglassen } from "./SatzKartenWeglassen.ts";

const basis = {
  nomen: parse(nomen),
  verben: parse(verben),
  adjektive: parse(adjektive),
  adverbien: parse(adverbien),
  praepositionen: parse(praepositionen),
  konjunktionen: parse(konjunktionen),
  bauplaene: parse(bauplaene),
  texte: parse(meldungen),
};
const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]|^sk\./);
};

const FAELLE: Props[] = [
  { ...basis, modus: "umstellen", einheit: "wort", plaene: ["proben"] },
  { ...basis, modus: "umstellen", plaene: ["proben"] },
  { ...basis, modus: "schneiden", plaene: ["proben"] },
  { ...basis, modus: "ersetzen", plaene: ["proben"] },
  { ...basis, modus: "ersetzen", ersatz: "fragewort", plaene: ["proben"] },
  { ...basis, modus: "weglassen", plaene: ["weglassen-akk", "weglassen-dat", "weglassen-ort"] },
  {
    ...basis,
    modus: "weglassen",
    plaene: ["weglassen-akk-mitte", "weglassen-dat-mitte", "weglassen-ort-mitte", "weglassen-ort"],
  },
  {
    ...basis,
    modus: "ersetzen",
    ersatz: "verbform",
    plaene: ["rollen-subjekt-vorn", "rollen-subjekt-hinten", "rollen-objekt-vorn"],
  },
  { ...basis, modus: "erweitern", plaene: ["erweitern"] },
  { ...basis, modus: "erweitern", mehrteilig: "beide", plaene: ["erweitern", "erweitern-objekt-vorn"] },
  { ...basis, modus: "satzart", plaene: ["satzarten"] },
  { ...basis, modus: "satzart", variante: "umbauen", plaene: ["satzarten"] },
  {
    ...basis,
    modus: "rolle",
    rollen: ["subjekt", "praedikat", "anderes"],
    plaene: ["rollen-subjekt-vorn", "rollen-subjekt-hinten", "rollen-objekt-vorn"],
  },
  {
    ...basis,
    modus: "rolle",
    rollen: ["subjekt", "praedikat", "anderes"],
    mehrteilig: "beide",
    plaene: ["rollen-subjekt-vorn", "rollen-subjekt-hinten"],
  },
  {
    ...basis,
    modus: "rolle",
    rollen: [
      "subjekt",
      "praedikat",
      "akkusativobjekt",
      "dativobjekt",
      "adverbiale-zeit",
      "adverbiale-ort",
      "adverbiale-art",
      "adverbiale-grund",
    ],
    angabe: "beide",
    plaene: ["rollen-objekte", "rollen-dativ", "rollen-adverbiale"],
  },
  {
    ...basis,
    modus: "rolle",
    rollen: ["subjekt", "praedikat", "genitivobjekt", "anderes"],
    plaene: ["rollen-genitiv"],
  },
  { ...basis, modus: "ersetzen", ersatz: "fragewort", plaene: ["rollen-genitiv"] },
  { ...basis, modus: "pfosten", plaene: ["satzreihe", "satzgefuege", "rollen-objekte"] },
  { ...basis, modus: "pfosten", mehrteilig: "beide", plaene: ["satzgefuege", "rollen-objekte", "rollen-dativ"] },
  { ...basis, modus: "satzart", variante: "verbindung", plaene: ["satzreihe", "satzgefuege", "rollen-objekte"] },
  { ...basis, modus: "bauen", plaene: ["satzreihe", "satzgefuege"] },
  { ...basis, modus: "bauen", stelle: "wechselnd", plaene: ["satzgefuege"] },
  { ...basis, modus: "umstellen", nebensatz: "karte", plaene: ["satzgefuege"] },
  { ...basis, modus: "attribut", praep: "ja", plaene: ["attribute"] },
  {
    ...basis,
    modus: "attribut",
    plaene: ["relativsatz-akk", "relativsatz-dat", "relativsatz-objekt", "relativsatz-dativ"],
  },
  { ...basis, modus: "attribut", variante: "ergaenzen", plaene: ["attribute-ohne"] },
  {
    ...basis,
    modus: "attribut",
    variante: "relativpronomen",
    plaene: ["relativsatz-akk", "relativsatz-dat", "relativsatz-objekt", "relativsatz-dativ"],
  },
  {
    ...basis,
    modus: "bauen",
    plaene: ["relativsatz-akk", "relativsatz-dat", "relativsatz-objekt", "relativsatz-dativ"],
  },
];

test.each(
  FAELLE.map(
    (p) =>
      [
        `${p.modus} ${p.einheit ?? p.ersatz ?? p.variante ?? p.mehrteilig ?? p.angabe ?? p.nebensatz ?? p.praep ?? p.plaene.join("+")}`,
        p,
      ] as const,
  ),
)("%s: 300 Seeds", (_, props) => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props);
    expect(generate(seed, props)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, solution(task), props)).toBeUndefined();
    fertig(reason(task, wrong(task), props));
    fertig(task.auftrag);
    const d = describe(task, props, "de");
    fertig(d.task);
    fertig(d.solution);
    expect(show(solution(task), task, props, "de")).toMatch(/^[A-ZÄÖÜ]/);
  }
  fertig(unanswered(props));
});

test("umstellen: Pfosten bleibt, die übrigen Karten dürfen in anderer Reihenfolge stehen", () => {
  const props = FAELLE[0] as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Umstellen;
    const soll = task.karten[task.zielKarte]?.einheiten ?? [];
    const rest = task.karten.filter(
      (_, i) => i !== task.zielKarte && !task.karten[i]?.einheiten.includes(task.pfosten),
    );
    if (rest.length < 2) continue;
    // andere Reihenfolge der Karten hinter dem Pfosten
    const umgedreht = [...soll, task.pfosten, ...[...rest].reverse().flatMap((k) => k.einheiten)];
    expect(check(task, umgedreht)).toBe(true);
    // zwei Satzglieder vor dem Pfosten
    const zwei = [...soll, ...(rest[0]?.einheiten ?? []), task.pfosten, ...rest.slice(1).flatMap((k) => k.einheiten)];
    expect(check(task, zwei)).toBe(false);
    fertig(reason(task, zwei, props));
    expect(reason(task, zwei, props)).toContain("zwei Wortgruppen");
  }
});

test("umstellen: eine zerrissene Karte hinter dem Pfosten ist falsch", () => {
  const props = FAELLE[0] as Props;
  let gesehen = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Umstellen;
    const loesung = solution(task);
    const lang = task.karten.find(
      (k, i) => i !== task.zielKarte && k.einheiten.length > 1 && !k.einheiten.includes(task.pfosten),
    );
    if (!lang) continue;
    const [a, b] = lang.einheiten;
    const ohne = loesung.filter((x) => x !== a);
    const zerrissen = [...ohne, a ?? 0];
    if (zerrissen.indexOf(b ?? 0) === zerrissen.indexOf(a ?? 0) - 1) continue;
    expect(check(task, zerrissen)).toBe(false);
    fertig(reason(task, zerrissen, props));
    gesehen++;
  }
  expect(gesehen).toBeGreaterThan(10);
});

test("schneiden: eine Grenze zu viel oder zu wenig ist falsch und nennt die Stelle", () => {
  const props = FAELLE[2] as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Schneiden;
    expect(task.grenzen.length).toBeGreaterThan(0);
    const weniger = task.grenzen.slice(1);
    expect(check(task, weniger)).toBe(false);
    expect(reason(task, weniger, props)).toContain("zwischen");
    expect(check(task, [...task.grenzen].reverse())).toBe(true);
  }
});

test("nomAkkMehrdeutig erkennt Sätze, in denen die Umstellprobe den Sinn ändert", () => {
  const d = { ...basis, plaene: ["proben"] };
  let ja = 0;
  let nein = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const s = satzFuer(seed, d);
    const subjekt = s.karten.find((k) => k.rolle === "subjekt" && k.teilsatz === 0);
    const akk = s.karten.find((k) => k.rolle === "objekt" && k.fall === "akk");
    const zweideutig = (k: typeof subjekt) => {
      const kern = k?.woerter.map((i) => s.woerter[i]).find((w) => w?.wortart === "nomen");
      return !!kern && (kern.merkmale.numerus === "pl" || kern.merkmale.genus !== "m");
    };
    const erwartet = zweideutig(subjekt) && zweideutig(akk);
    expect(nomAkkMehrdeutig(s)).toBe(erwartet);
    if (erwartet) ja++;
    else nein++;
  }
  expect(ja).toBeGreaterThan(0);
  expect(nein).toBeGreaterThan(0);
});

test("genDatMehrdeutig: Genitivattribut und Dativobjekt mit „der“/„einer“ und doppelte Nomen kommen nicht vor", () => {
  for (const props of FAELLE) {
    for (let seed = 1; seed <= 200; seed++) {
      const task = generate(seed, props);
      const w = task.einheiten.map((e) => e.text);
      const text = w.join(" ");
      // kein „<Nomen> der/einer …“ (Nomen: großgeschrieben, nicht am Satzanfang)
      const treffer = w.some(
        (x, i) =>
          i > 1 &&
          /^[A-ZÄÖÜ]/.test(w[i - 1] ?? "") &&
          !(w[i - 1] ?? "").endsWith(",") &&
          /^(der|einer)$/.test(x) &&
          task.einheiten[i]?.wortart !== "pronomen",
      );
      expect(treffer, text).toBe(false);
      const nomen = w.filter((x, i) => i > 0 && /^[A-ZÄÖÜ]/.test(x));
      expect(new Set(nomen).size, text).toBe(nomen.length);
    }
  }
});

test("weglassen: ein freies Objekt darf bleiben oder weg, der Rest rückt vor den Pfosten", () => {
  const props = FAELLE.find((p) => p.modus === "weglassen") as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Weglassen;
    expect(task.weg.length).toBeGreaterThan(0);
    expect(check(task, task.weg)).toBe(true);
    expect(show(task.weg, task, props, "de")).not.toMatch(new RegExp(`^${task.einheiten[task.pfosten]?.gross} `));
  }
});

test("ersetzen: Dativ und Akkusativ vertauscht ist falsch und die Meldung nennt die Fragen", () => {
  const props = FAELLE.find((p) => p.modus === "ersetzen") as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Ersetzen;
    const r = reason(task, wrong(task), props);
    expect(r).toContain("Wen oder was?");
  }
});

test("erweitern: vor dem Pfosten ist falsch, hinter dem Pfosten und ganz am Ende richtig", () => {
  const props = FAELLE.find((p) => p.modus === "erweitern") as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Erweitern;
    expect(check(task, [0])).toBe(false);
    expect(check(task, [1])).toBe(false);
    expect(check(task, [2])).toBe(true);
    expect(check(task, [task.karten.length])).toBe(true);
  }
});

test("satzart umbauen: drei verschiedene Fassungen, die richtige hat den Pfosten am richtigen Platz", () => {
  const props = FAELLE.find((p) => p.variante === "umbauen") as Props;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Satzart;
    expect(new Set(task.optionen).size, task.optionen.join(" | ")).toBe(3);
    const r = task.optionen[task.richtig] ?? "";
    expect(r).toMatch(task.art === "aufforderung" ? /!$/ : /\?$/);
  }
});

test("rolle mehrteilig: der Rest des Prädikats steht am Ende und ist Prädikat", () => {
  const props = FAELLE.find((p) => p.modus === "rolle" && p.mehrteilig) as Props;
  let mehr = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Rolle;
    const praedikate = task.echt.filter((r) => r === "praedikat").length;
    if (praedikate === 2) {
      mehr++;
      expect(task.echt[task.echt.length - 1]).toBe("praedikat");
    }
  }
  expect(mehr).toBeGreaterThan(150);
});

test("bauen: im Satzgefüge darf der Nebensatz auch vorn stehen, im Nebensatz steht der Pfosten am Ende", () => {
  const props = FAELLE.find((p) => p.modus === "bauen") as Props;
  let vorn = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Bauen;
    if (task.verbindung !== "satzgefuege") continue;
    const haupt = task.loesung.filter((k) => task.karten[k]?.teilsatz === 0);
    const neben = task.loesung.filter((k) => task.karten[k]?.teilsatz === 1);
    const p = haupt.find((k) => task.karten[k]?.einheiten.some((e) => task.pfostenAlle.includes(e))) as number;
    const rest = haupt.filter((k) => k !== p);
    expect(check(task, [...neben, p, ...rest])).toBe(true);
    vorn++;
  }
  expect(vorn).toBeGreaterThan(50);
});

test("attribut: Relativsatz zeigt den Pfeil; bauen: Relativsatz nur direkt hinter seinem Nomen", () => {
  const props = FAELLE.find((p) => p.modus === "attribut" && p.variante === "relativpronomen") as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, props) as Attribut;
    expect(task.pfeil?.zu).toBeTruthy();
  }
  const b = FAELLE.find((p) => p.modus === "bauen" && p.plaene.includes("relativsatz-akk")) as Props;
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, b) as Bauen;
    const neben = task.loesung.filter((k) => task.karten[k]?.teilsatz === 1);
    const haupt = task.loesung.filter((k) => task.karten[k]?.teilsatz === 0);
    expect(check(task, [...neben, ...haupt])).toBe(false);
  }
});

test("bauen: Nebensatz mitten im Hauptsatz, Hauptsätze vertauscht, Relativsatz vorn mit seinem Nomen", () => {
  const istP = (task: Bauen, k: number) => task.karten[k]?.einheiten.some((e) => task.pfostenAlle.includes(e));
  const teile = (task: Bauen) => ({
    haupt: task.loesung.filter((k) => task.karten[k]?.teilsatz === 0),
    zweiter: task.loesung.filter((k) => task.karten[k]?.teilsatz === 1),
  });
  const props = FAELLE.find((p) => p.modus === "bauen") as Props;
  let mitte = 0;
  let reihe = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Bauen;
    const { haupt, zweiter } = teile(task);
    if (task.verbindung === "satzgefuege") {
      const p = haupt.findIndex((k) => istP(task, k));
      if (haupt.length - p - 1 < 1) continue;
      // „Die Kuh liest, weil das Sofa schnarcht, die Zeitung.“
      expect(check(task, [...haupt.slice(0, p + 1), ...zweiter, ...haupt.slice(p + 1)])).toBe(true);
      // zwischen erster Karte und Pfosten ist falsch
      expect(check(task, [haupt[0] as number, ...zweiter, ...haupt.slice(1)])).toBe(false);
      mitte++;
    } else {
      const [konj, ...rest] = zweiter;
      expect(check(task, [...rest, konj as number, ...haupt])).toBe(true);
      reihe++;
    }
  }
  expect(mitte).toBeGreaterThan(30);
  expect(reihe).toBeGreaterThan(30);
  const b = FAELLE.find((p) => p.modus === "bauen" && p.plaene.includes("relativsatz-akk")) as Props;
  let vorn = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, b) as Bauen;
    const { haupt, zweiter } = teile(task);
    const p = haupt.findIndex((k) => istP(task, k));
    // Relativpronomen nicht vorn: falsch
    const [pron, ...relRest] = zweiter;
    const bi = task.loesung.indexOf(task.bezugKarte);
    const ohne = task.loesung.filter((k) => !zweiter.includes(k));
    const verdreht = [...ohne];
    verdreht.splice(ohne.indexOf(task.bezugKarte) + 1, 0, ...relRest, pron as number);
    expect(check(task, verdreht)).toBe(false);
    if (haupt.indexOf(task.bezugKarte) <= p || bi < 0) continue;
    // „Den Hund, der schläft, malt der Opa.“
    const vorfeld = haupt[0] as number;
    const andere = haupt.filter((k) => k !== task.bezugKarte && k !== vorfeld && !istP(task, k));
    const pf = haupt[p] as number;
    expect(check(task, [task.bezugKarte, ...zweiter, pf, vorfeld, ...andere])).toBe(true);
    vorn++;
  }
  expect(vorn).toBeGreaterThan(30);
});

test("rolle: jede Karte hat einen passenden Knopf (ihre Rolle oder „anderes“)", () => {
  for (const props of FAELLE.filter((p) => p.modus === "rolle")) {
    for (let seed = 1; seed <= 300; seed++) {
      const task = generate(seed, props) as Rolle;
      expect(
        task.soll.every((x) => x >= 0),
        `${JSON.stringify(props.rollen)} ${seed}`,
      ).toBe(true);
    }
  }
});

test("attribut relativpronomen: nie eine Lücke, in die „der“ und „den“ beide passen", () => {
  const props = FAELLE.find((p) => p.modus === "attribut" && p.variante === "relativpronomen") as Props;
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props) as Attribut;
    const satz = describe(task, props, "de").task;
    // im Relativsatz keine Nominalgruppe mit „eine“/„die“/„das“/„ein“, wenn die Lücke „der“ oder „den“ sein kann
    const rel = satz.split(", ___ ")[1] ?? "";
    // Dativ im Relativsatz (helfen, danken, winken): „der“ ist dann Femininum, „den“ passt nie
    const dativ = /\b(hilft|dankt|winkt|helfen|danken|winken)\b/.test(rel);
    if (["der", "den"].includes(task.angebote[task.richtig] ?? "") && /, ___ /.test(satz) && !dativ) {
      expect(/\b(eine|die|das|unsere|eure|meine|deine|ihre)\s+[A-ZÄÖÜ]/.test(rel.split(/[.?!]/)[0] ?? ""), satz).toBe(
        false,
      );
    }
  }
});

test("bauen: gleichwertige Karten dürfen den Teilsatz tauschen; Komma vor „aber“/„denn“ in jeder Reihenfolge", () => {
  const props = FAELLE.find((p) => p.modus === "bauen") as Props;
  let getauscht = 0;
  let komma = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Bauen;
    // „Ein Bett rollt und das Fahrrad spielt.“: die Subjekte (gleicher Schlüssel) tauschen die Plätze
    const subj = task.karten.map((_, i) => i).filter((i) => task.tausch[i]?.startsWith("subjekt"));
    const [a, b] = subj;
    if (subj.length === 2 && a !== undefined && b !== undefined && task.tausch[a] === task.tausch[b]) {
      const neu = task.loesung.map((k) => (k === a ? b : k === b ? a : k));
      expect(check(task, neu), describe(task, props, "de").task).toBe(true);
      getauscht++;
    }
    // Wie typische Fehler bleiben falsch: Pfosten im Nebensatz an zweiter Stelle
    expect(check(task, wrong(task) as number[])).toBe(false);
    if (task.verbindung === "satzreihe") {
      const zweiter = task.loesung.filter((k) => task.karten[k]?.teilsatz === 1);
      const haupt = task.loesung.filter((k) => task.karten[k]?.teilsatz === 0);
      const [konj, ...rest] = zweiter;
      const satz = show([...rest, konj as number, ...haupt], task, props, "de");
      if (/ (aber|denn) /.test(satz)) {
        expect(satz).toMatch(/, (aber|denn) /);
        komma++;
      }
    }
  }
  expect(getauscht).toBeGreaterThan(30);
  expect(komma).toBeGreaterThan(10);
});

test("ersetzen verbform: der Pfosten ist eine Lücke, eine andere Karte steht im anderen Numerus", () => {
  const props = FAELLE.find((p) => p.ersatz === "verbform") as Props;
  let hinten = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Ersetzen;
    expect(task.ziel).toBe(task.karten.findIndex((k) => k.einheiten.includes(task.pfosten)));
    expect(task.angebote.length).toBe(2);
    expect(describe(task, props, "de").task).toContain("___");
    if (task.karten.findIndex((k) => k.rolle === "subjekt") > 0) hinten++;
  }
  expect(hinten).toBeGreaterThan(100);
});

test("weglassen: die Karte, die weg muss, steht nicht immer vorn", () => {
  const props = FAELLE.find((p) => p.modus === "weglassen" && p.plaene.includes("weglassen-akk-mitte")) as Props;
  let mitte = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Weglassen;
    if (!task.weg.includes(0)) mitte++;
  }
  expect(mitte).toBeGreaterThan(100);
});

test("bauen mit stelle: der Nebensatz muss vorn oder in der Mitte stehen, hinten ist falsch", () => {
  const props = FAELLE.find((p) => p.stelle === "wechselnd") as Props;
  const n = { vorn: 0, mitte: 0 };
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Bauen;
    if (!task.stelle) continue;
    n[task.stelle]++;
    expect(check(task, solution(task) as number[])).toBe(true);
    const haupt = task.loesung.filter((k) => task.karten[k]?.teilsatz === 0);
    const neben = task.loesung.filter((k) => task.karten[k]?.teilsatz === 1);
    // gleiche Karten, Nebensatz hinten: richtig gebaut, aber nicht an der verlangten Stelle
    const p = haupt.findIndex((k) => task.karten[k]?.einheiten.some((e) => task.pfostenAlle.includes(e)));
    const hauptGerade =
      task.stelle === "vorn" ? [haupt[p + 1] as number, haupt[p] as number, ...haupt.slice(p + 2)] : haupt;
    const hinten = [...(task.stelle === "vorn" ? hauptGerade : haupt), ...neben];
    expect(check(task, hinten), describe(task, props, "de").task).toBe(false);
    fertig(reason(task, hinten, props, "de"));
  }
  expect(n.vorn).toBeGreaterThan(50);
  expect(n.mitte).toBeGreaterThan(50);
});

test("erweitern mit mehrteiligem Prädikat: hinter dem Rest hat keine Karte Platz", () => {
  const props = FAELLE.find((p) => p.modus === "erweitern" && p.mehrteilig) as Props;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Erweitern;
    expect(task.restKarte).toBe(task.karten.length - 1);
    expect(check(task, [task.karten.length])).toBe(false);
    expect(check(task, [task.restKarte])).toBe(true);
    fertig(reason(task, [task.karten.length], props, "de"));
  }
});

test("pfosten mit mehrteiligem Prädikat: der Rest ist kein Pfosten", () => {
  const props = FAELLE.find((p) => p.modus === "pfosten" && p.mehrteilig) as Props;
  let mitRest = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props) as Pfosten;
    if (task.rest.length === 0) continue;
    mitRest++;
    expect(check(task, [...task.pfostenAlle, ...task.rest])).toBe(false);
    fertig(reason(task, [...task.pfostenAlle, ...task.rest], props, "de"));
  }
  expect(mitRest).toBeGreaterThan(60);
});
