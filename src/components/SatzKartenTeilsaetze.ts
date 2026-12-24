// K-04 Satzglied-Karten: Hilfen für Sätze aus zwei Teilsätzen (Satzreihe, Satzgefüge, Relativsatz). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzKartenTeilsaetze.ts). Kopien nennen diese Herkunft. Ergänzt den Kern
// (SatzKartenKern.ts, der nur den Hauptsatz kennt), ohne ihn zu ändern.
import type { Satz } from "./Satzbaukasten.ts";
import type { Einheit, Grundaufgabe, KarteDerAufgabe } from "./SatzKartenKern.ts";

export interface KarteImGefuege extends KarteDerAufgabe {
  /** Index des Teilsatzes (0: Hauptsatz). */
  teilsatz: number;
}
export interface Gefuege extends Pick<Grundaufgabe, "einheiten" | "pfosten" | "ende"> {
  karten: KarteImGefuege[];
  /** Die Pfosten (gebeugten Verben) aller Teilsätze, als Index in `einheiten`. */
  pfostenAlle: number[];
}

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
const klein = (s: string) => (s ? (s[0] ?? "").toLowerCase() + s.slice(1) : s);

/**
 * Alle Karten aller Teilsätze in der Reihenfolge des Satzes, als Wörter oder Karten. Ein Komma aus den Lücken hängt am
 * Text der Einheit davor („liest,“), damit man die Grenze der Teilsätze sieht.
 */
export function gefuege(satz: Satz, einheit: "wort" | "karte"): Gefuege {
  const einheiten: Einheit[] = [];
  const karten: KarteImGefuege[] = [];
  const finit = new Set(satz.teilsaetze.map((t) => t.finit));
  const komma = new Set(satz.luecken.filter((l) => l.muss === ",").map((l) => l.nach));
  const pfostenAlle: number[] = [];
  let pfosten = -1;
  satz.karten.forEach((k, ki) => {
    const ids: number[] = [];
    const textVon = (wi: number) => {
      const w = satz.woerter[wi];
      if (!w) return "";
      const t = w.i === 0 && w.wortart !== "nomen" ? klein(w.text) : w.text;
      return komma.has(wi) ? `${t},` : t;
    };
    const istPfosten = k.woerter.some((wi) => finit.has(wi));
    const kern =
      k.woerter.map((i) => satz.woerter[i]).find((w) => w?.wortart === "nomen") ?? satz.woerter[k.woerter[0] ?? -1];
    if (einheit === "karte") {
      const s = k.woerter.map(textVon).join(" ");
      ids.push(einheiten.length);
      if (istPfosten) {
        pfostenAlle.push(einheiten.length);
        if (k.teilsatz === 0) pfosten = einheiten.length;
      }
      einheiten.push({ text: s, gross: gross(s), karte: ki, pfosten: istPfosten, wortart: kern?.wortart ?? "" });
    } else {
      for (const wi of k.woerter) {
        const w = satz.woerter[wi];
        if (!w) continue;
        const s = textVon(wi);
        ids.push(einheiten.length);
        if (finit.has(wi)) {
          pfostenAlle.push(einheiten.length);
          if (k.teilsatz === 0) pfosten = einheiten.length;
        }
        einheiten.push({ text: s, gross: gross(s), karte: ki, pfosten: finit.has(wi), wortart: w.wortart });
      }
    }
    karten.push({ einheiten: ids, rolle: k.rolle, pflicht: k.pflicht, teilsatz: k.teilsatz });
  });
  const ende = satz.luecken[satz.luecken.length - 1]?.muss || ".";
  return { einheiten, karten, pfosten, pfostenAlle, ende };
}

/** Die Art der Verbindung eines Satzes: einfach (ein Teilsatz), Satzreihe (zwei Hauptsätze) oder Satzgefüge. */
export function verbindungVon(satz: Satz): "einfach" | "satzreihe" | "satzgefuege" {
  if (satz.teilsaetze.length < 2) return "einfach";
  return satz.teilsaetze.some((t) => t.art === "neben") ? "satzgefuege" : "satzreihe";
}

/** Ob in einem Teilsatz Subjekt und Akkusativobjekt gleich aussehen (dann meidet die Aufgabe den Satz). */
export function nomAkkIrgendwo(satz: Satz): boolean {
  return satz.teilsaetze.some((_, ti) => {
    const gleich = (rolle: string, fall: string) =>
      satz.karten.some((k) => {
        if (k.rolle !== rolle || k.fall !== fall || k.teilsatz !== ti) return false;
        const kern = k.woerter
          .map((i) => satz.woerter[i])
          .find((w) => w?.wortart === "nomen" || w?.wortart === "pronomen");
        const m = kern?.merkmale;
        return !!m && (m.numerus === "pl" || m.genus === "f" || m.genus === "n");
      });
    return gleich("subjekt", "nom") && gleich("objekt", "akk");
  });
}
