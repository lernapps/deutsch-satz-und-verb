// Die richtige Antwort einer Einfachauswahl darf sich nicht an Länge oder Stelle erraten lassen.
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";

interface Option {
  text: string;
  correct: boolean;
}
interface Block {
  type: string;
  blocks?: Block[];
  options?: Option[];
}

// Alle Seiten: die Yaml-Dateien in den Kapitelordnern.
const seiten = import.meta.glob(["../*/*.yaml", "!../data/*.yaml"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const flach = (blocks: Block[]): Block[] => blocks.flatMap((b) => [b, ...flach(b.blocks ?? [])]);
const fragen: Option[][] = Object.values(seiten)
  .flatMap((yaml) => flach((parse(yaml) as { blocks?: Block[] }).blocks ?? []))
  .filter((b) => b.type === "single-choice")
  .map((b) => b.options ?? []);

describe("Einfachauswahl", () => {
  it("richtig ist nicht öfter allein am längsten als bei zufälliger Wahl", () => {
    const laengste = fragen.filter((o) =>
      o.every((x) => x.correct || x.text.length < o.find((r) => r.correct)!.text.length),
    );
    expect(laengste.length / fragen.length).toBeLessThan(1 / 3);
  });

  it("richtig steht an jeder der ersten drei Stellen etwa gleich oft", () => {
    for (const stelle of [0, 1, 2]) {
      const anteil = fragen.filter((o) => o[stelle]?.correct).length / fragen.length;
      expect(anteil).toBeGreaterThan(0.2);
      expect(anteil).toBeLessThan(0.4);
    }
  });
});
