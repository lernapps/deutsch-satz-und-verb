// K-15 Satzbaukasten, Erweiterung „Stellung des Nebensatzes“ (E02, für E02 und E04). Zuerst gebaut in
// lernapps/deutsch-saetze-bauen (src/components/SatzbaukastenNebensatz.ts). Kopien nennen diese Herkunft. Der Kern
// bleibt unverändert: `baue` liefert ein Satzgefüge mit dem Nebensatz hinten. Dieses Modul stellt ihn um:
//
// - vorn:   „Weil das Sofa schnarcht, liest die Kuh die Zeitung.“ Der Nebensatz steht im Vorfeld, der Pfosten des
//           Hauptsatzes direkt dahinter, dann Subjekt und Rest.
// - mitte:  „Die Kuh liest, weil das Sofa schnarcht, die Zeitung.“ Der Nebensatz steht hinter dem Pfosten des
//           Hauptsatzes; das geht nur, wenn hinter dem Pfosten noch eine Karte folgt.
// - hinten: der Satz, wie `baue` ihn liefert.
//
// Wörter, Karten, beide Teilsätze und Lücken passen danach wieder zusammen: Komma vor und hinter dem Nebensatz
// (Pflicht nach dem Amtlichen Regelwerk), Punkt am Ende. `satz.extra.nebensatz` nennt die Stellung.
import type { Karte, Luecke, Satz, Teilsatz, Wort } from "./Satzbaukasten.ts";

export type Stellung = "vorn" | "mitte" | "hinten";

const gross = (s: string) => (s ? (s[0] ?? "").toUpperCase() + s.slice(1) : s);
const klein = (s: string) => (s ? (s[0] ?? "").toLowerCase() + s.slice(1) : s);

/** Ob der Satz ein Satzgefüge aus Hauptsatz und angehängtem Nebensatz mit Konjunktion ist. */
export function istSatzgefuege(satz: Satz): boolean {
  const [h, n] = satz.teilsaetze;
  return (
    satz.teilsaetze.length === 2 &&
    h?.art === "haupt" &&
    n?.art === "neben" &&
    n.bezug === undefined &&
    n.einleitung !== undefined
  );
}

/** Das Satzgefüge mit dem Nebensatz an der gewünschten Stelle, oder undefined, wenn das nicht geht. */
export function nebensatzStellung(satz: Satz, stellung: Stellung): Satz | undefined {
  if (!istSatzgefuege(satz)) return undefined;
  if (stellung === "hinten") return { ...satz, extra: { ...satz.extra, nebensatz: "hinten" } };
  const [h, n] = satz.teilsaetze as [Teilsatz, Teilsatz];
  const p = h.karten.findIndex((k) => satz.karten[k]?.woerter.includes(h.finit));
  const s = h.karten.findIndex((k) => satz.karten[k]?.rolle === "subjekt");
  if (p < 0) return undefined;
  let haupt: number[];
  let vor: number[] = [];
  let nach: number[] = [];
  if (stellung === "vorn") {
    // Nebensatz vorn, dann Pfosten, dann Subjekt, dann der Rest des Hauptsatzes
    const rest = h.karten.filter((_, i) => i !== p && i !== s);
    haupt = [h.karten[p] as number, ...(s >= 0 ? [h.karten[s] as number] : []), ...rest];
    nach = haupt;
  } else {
    if (p + 1 >= h.karten.length) return undefined;
    vor = h.karten.slice(0, p + 1);
    nach = h.karten.slice(p + 1);
    haupt = [...vor, ...nach];
  }
  const folge = stellung === "vorn" ? [...n.karten, ...nach] : [...vor, ...n.karten, ...nach];
  const woerter: Wort[] = [];
  const karten: Karte[] = [];
  const alt2neu = new Map<number, number>();
  const wortAlt2neu = new Map<number, number>();
  folge.forEach((ka, ki) => {
    const k = satz.karten[ka] as Karte;
    alt2neu.set(ka, ki);
    const ws: number[] = [];
    for (const wi of k.woerter) {
      const w = satz.woerter[wi] as Wort;
      const i = woerter.length;
      const basis = w.i === 0 && w.wortart !== "nomen" ? klein(w.text) : w.text;
      wortAlt2neu.set(wi, i);
      woerter.push({ ...w, i, text: i === 0 ? gross(basis) : basis, karte: ki });
      ws.push(i);
    }
    karten.push({ ...k, woerter: ws });
  });
  for (const w of woerter) if (w.bezug !== undefined) w.bezug = wortAlt2neu.get(w.bezug) ?? w.bezug;
  const teil = (t: Teilsatz, ks: number[]): Teilsatz => ({
    ...t,
    karten: ks.map((k) => alt2neu.get(k) ?? k),
    finit: wortAlt2neu.get(t.finit) ?? t.finit,
    ...(t.einleitung !== undefined ? { einleitung: wortAlt2neu.get(t.einleitung) ?? t.einleitung } : {}),
  });
  const teilsaetze = [teil(h, haupt), teil(n, n.karten)];
  // Lücken hinter jeder Karte; Komma vor und hinter dem Nebensatz, Punkt am Ende
  const nebenKarten = new Set(n.karten.map((k) => alt2neu.get(k)));
  const luecken: Luecke[] = karten.map((k, ki) => {
    const letzte = ki === karten.length - 1;
    const nebenEnde = nebenKarten.has(ki) && !nebenKarten.has(ki + 1);
    const vorNeben = !nebenKarten.has(ki) && nebenKarten.has(ki + 1);
    return {
      nach: k.woerter[k.woerter.length - 1] ?? 0,
      muss: letzte ? "." : nebenEnde || vorNeben ? "," : "",
      darf: [],
    };
  });
  const zeichen = new Map(luecken.map((l) => [l.nach, l.muss]));
  const text = woerter.map((w) => w.text + (zeichen.get(w.i) ?? "")).join(" ");
  return { ...satz, text, woerter, karten, teilsaetze, luecken, extra: { ...satz.extra, nebensatz: stellung } };
}
