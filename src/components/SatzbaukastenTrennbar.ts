// K-15 Satzbaukasten, Erweiterung „mehrteiliges Prädikat mit trennbarem Verb“ (E02). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzbaukastenTrennbar.ts). Kopien nennen diese Herkunft. Der Kern
// bleibt unverändert: Aus einem fertigen Aussagesatz (ein Teilsatz) wird derselbe Satz mit einem trennbaren Verb.
// Die Verbpartikel steht als eigene Karte (Rolle Prädikat, Rest des Prädikats) am Satzende: „Der Opa holt das Kind ab.“
//
// Welche Partikel zu einem Verb passt, ohne seine Ergänzungen zu ändern, steht im Lexikon am Verb (Feld `partikel`,
// eine Liste: holen → ab, kaufen → ein). Das Feld `trennbar` des Kerns bleibt frei: Es meint ein Verb, das immer
// trennbar ist. `satz.extra.infinitiv` nennt den Infinitiv des trennbaren Verbs („abholen“).
import { type Lexikon, type Satz, zufall } from "./Satzbaukasten.ts";
import { type Teil, teileVon, zusammen } from "./SatzbaukastenSatzarten.ts";

/** Die Partikeln eines Verbs aus dem Lexikon. */
export const partikelVon = (lex: Lexikon, verbId: string | undefined): string[] =>
  (lex.verben.find((v) => v.id === verbId) as { partikel?: string[] } | undefined)?.partikel ?? [];

/** Derselbe Satz mit trennbarem Verb, oder undefined, wenn das Verb keine Partikel hat. */
export function mitPartikel(satz: Satz, seed: number, lex: Lexikon): Satz | undefined {
  const t0 = satz.teilsaetze[0];
  if (!t0 || satz.teilsaetze.length !== 1) return undefined;
  const verb = satz.woerter[t0.finit];
  const partikel = partikelVon(lex, verb?.lex);
  if (!verb || partikel.length === 0) return undefined;
  const p = zufall(seed * 69621 + 9).wahl(partikel);
  const inf = lex.verben.find((v) => v.id === verb.lex)?.inf ?? verb.grund;
  const rest: Teil = {
    rolle: "praedikat",
    form: "verb",
    pflicht: true,
    woerter: [{ text: p, grund: p + inf, wortart: "verb", merkmale: { finit: false }, extra: { verbzusatz: true } }],
  };
  const ende = satz.luecken[satz.luecken.length - 1]?.muss || ".";
  return zusammen(satz, [...teileVon(satz), rest], ende, { infinitiv: p + inf, partikel: p });
}
