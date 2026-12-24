<script setup lang="ts">
// K-04 Satzglied-Karten: SatzKarten. Zuerst gebaut in lernapps/deutsch-saetze-bauen (src/components/SatzKarten.vue),
// nach docs/konzepte/K-04-satzkarten.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese
// Herkunft. Ein Satz liegt als Kartenfolge da, das gebeugte Verb ist ein fester Pfosten. Bedienung für alle Modi:
// antippen, dann die Stelle antippen; Knöpfe „nach vorn“ und „nach hinten“; Tab und Pfeiltasten. Die Logik ist in
// SatzKarten.ts; „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.
import { computed, nextTick, ref, watch } from "vue";
import { check, generate, type Answer, type Props } from "./SatzKarten.ts";
import { satzText } from "./SatzKartenKern.ts";
import { mitAngebot } from "./SatzKartenErsetzen.ts";
import { mitNeu } from "./SatzKartenErweitern.ts";
import { FELDER } from "./SatzKartenFelder.ts";
import { mitSatzglied } from "./SatzKartenGliedsatz.ts";
import { ohne } from "./SatzKartenWeglassen.ts";
import { satzAus } from "./SatzKartenBauen.ts";
import { mitUnterkarte, satzText as attributSatz } from "./SatzKartenAttribut.ts";

const props = defineProps<{
  /** Der Modus: umstellen, schneiden. @verbatim */
  modus: string;
  /** Was das Kind bewegt: wort oder karte (Standard). @verbatim */
  einheit?: string;
  /** Die Rollen, die in diesem Kapitel zur Wahl stehen. @verbatim */
  rollen?: string[];
  /** ersetzen: pronomen (Standard) oder fragewort. @verbatim */
  ersatz?: string;
  /** satzart: erkennen (Standard) oder umbauen; felder: klammer, alle, leer, nebensatz, gefuege, gemischt, fest. @verbatim */
  variante?: string;
  /** gliedsatz: die Ersatzproben (src/data/gliedsaetze-ersatz.yaml). */
  proben?: {
    id: string;
    art: string;
    satz: string;
    stelle: string;
    muster: string;
    loesung: string;
    falsch: string[];
    grund: string[];
  }[];
  /** gliedsatz, felder „fest“: nur Datensätze dieser Art. @verbatim */
  art?: string;
  /** felder „fest“: fest vorgegebene Sätze, jede Karte mit ihrem Feld. */
  feste?: {
    id: string;
    art?: string;
    teile: { text: string; feld: number; verb?: boolean; finit?: boolean }[];
    ende?: string;
    auftrag?: string;
  }[];
  /** satzart: die Satzarten zur Wahl. @verbatim */
  arten?: string[];
  /** rolle, erweitern: mehrteiliges Prädikat: trennbar, perfekt oder beide. @verbatim */
  mehrteilig?: string;
  /** rolle: eine freie Angabe dazu: zeit-akk, art oder beide. @verbatim */
  angabe?: string;
  /** umstellen: karte (der Nebensatz ist eine Karte des Hauptsatzes). @verbatim */
  nebensatz?: string;
  /** attribut: ja setzt manchmal ein Präpositionalattribut an das Subjekt. @verbatim */
  praep?: string;
  /** felder: Satzteile für das Feldermodell (src/data/saetze.yaml). */
  saetze?: {
    id: string;
    absurd?: boolean;
    karten: string[];
    praesens: string[];
    perfekt: string[];
    modal: string[];
    befehl?: string[];
    befehlKarten?: string[];
    ns: { konj: string; karten: string[]; praesens: string[]; perfekt: string[] };
  }[];
  /** Eine eigene Folge von Sätzen für diesen Block (verschiebt den Seed). */
  runde?: number;
  /** bauen (Satzgefüge): vorn, mitte oder wechselnd: wo der Nebensatz stehen soll. @verbatim */
  stelle?: string;
  /** rolle, satzart: „verdeckt“ zeigt den Pfosten erst nach „Prüfen“ (das Kind findet ihn selbst). @verbatim */
  pfosten?: string;
  /** Die ids der Baupläne, aus denen die Sätze kommen. @verbatim */
  plaene?: string[];
  /** Wortlisten und Baupläne des Satzbaukastens (src/data/). */
  nomen?: { id: string; grund: string; genus: string; plural?: string; genSg: string; obl?: string; gruppe: string }[];
  verben?: {
    id: string;
    inf: string;
    du?: string;
    er?: string;
    praesens?: string[];
    valenz: string[];
    subjekt: string[];
    akk?: string[];
    dat?: string[];
    lage?: string;
    satz?: string;
    /** Befehlsform (du), für Aufforderungssätze. */
    imperativ?: string;
    /** Verbpartikeln für trennbare Verben („holt … ab“). */
    partikel?: string[];
    /** Formen für die Zeitformen (aus E03): Präteritum, Partizip II, Hilfsverb, Klasse, trennbarer Teil. */
    praet?: string;
    partizip2?: string;
    hilfsverb?: string;
    klasse?: string;
    praeteritum?: string[];
    trennbar?: string;
  }[];
  adjektive?: {
    id: string;
    grund: string;
    komp: string;
    sup: string;
    attr?: string;
    attributiv?: boolean;
    gruppen: string[];
  }[];
  adverbien?: { id: string; wort: string; art: string; komp?: string; sup?: string; verwandt?: boolean }[];
  praepositionen?: {
    id: string;
    wort: string;
    fall: string;
    gruppen: string[];
    verschmilzt?: string[];
    plural?: boolean;
  }[];
  konjunktionen?: { id: string; wort: string; art: string; bedeutung: string; meiden?: boolean; braucht?: string }[];
  bauplaene?: {
    id: string;
    satzart: string;
    verbstellung: string;
    zeitform: string;
    verb?: { ids?: string[]; lage?: string; satz?: string };
    verbunden?: { art: string; bedeutung?: string[]; teile: string[] };
    relativ?: { an: string; teil: string };
    absurd?: number;
    glieder: {
      rolle: string;
      form: string[];
      fall?: string;
      praep?: string[];
      genitiv?: number;
      begleiter?: string[];
      adjektiv?: number;
      numerus?: string[];
      person?: number[];
      gruppe?: string[];
      adverbart?: string[];
      vielleicht?: number;
      stufe?: string[];
      vergleich?: number;
      pronomen?: string;
      bezug?: string;
      infinitiv?: number;
    }[];
  }[];
  /** Die Texte der App für Kinder (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();
/** Die zuletzt gemeldete Antwort (für den Pfeil, der erst nach einer richtigen Antwort erscheint). */
const letzte = ref<Answer | undefined>(undefined);
function gib(a: Answer | undefined): void {
  letzte.value = a;
  emit("answer", a);
}

// Die Wortlisten braucht nicht jeder Modus (felder nimmt nur `saetze`); die Logik liest sie nur, wo sie gebraucht sind.
const task = computed(() => generate(props.seed, props as unknown as Props));
const t = (key: string, werte: Record<string, string> = {}) =>
  (props.texte.find((x) => x.id === key)?.text ?? key).replace(/\{(\w+)\}/g, (_, k: string) => werte[k] ?? "");

// ---------- umstellen: Reihenfolge und Auswahl ----------
const reihe = ref<number[]>([]);
const auswahl = ref<number[]>([]);
const ansage = ref("");
const wurzel = ref<HTMLElement | null>(null);

// ---------- schneiden: gesetzte Grenzen ----------
const grenzen = ref<number[]>([]);
// ---------- ersetzen, erweitern: eine Wahl; weglassen: weggelassene Karten ----------
const wahl = ref<number | undefined>(undefined);
// ---------- rolle: Rolle je Karte, gewählte Karte ----------
const rollenWahl = ref<number[]>([]);
const karteGewaehlt = ref(0);
// ---------- bauen: gelegte Reihe ----------
const gelegt = ref<number[]>([]);
const weg = ref<number[]>([]);
// ---------- felder: Feld je Karte (-1 ohne), gewählte Karte ----------
const felderWahl = ref<number[]>([]);
const feldKarte = ref<number | undefined>(undefined);
const name = `sk-${Math.round(props.seed)}-${props.modus}`;

function zuruecksetzen(): void {
  reihe.value = task.value.einheiten.map((_, i) => i);
  auswahl.value = [];
  grenzen.value = [];
  wahl.value = undefined;
  weg.value = [];
  rollenWahl.value = task.value.karten.map(() => -1);
  gelegt.value = [];
  karteGewaehlt.value = 0;
  felderWahl.value = task.value.karten.map(() => -1);
  feldKarte.value = undefined;
  ansage.value = "";
}
zuruecksetzen();
// nur eine neue Aufgabe (neuer Seed) leert die Wahl, nicht „Prüfen“ (task kann dabei neu berechnet werden)
watch(
  () => props.seed,
  () => {
    zuruecksetzen();
    gib(undefined);
  },
);

const anzeige = (id: number, pos: number) => {
  const e = task.value.einheiten[id];
  return e ? (pos === 0 ? e.gross : e.text) : "";
};
/** Komma hinter der Einheit an `pos`: an der Grenze zu einer Nebensatz-Karte. */
const kommaNach = (pos: number) => {
  const neben = (p: number) => task.value.einheiten[reihe.value[p] ?? -1]?.wortart === "nebensatz";
  return pos < reihe.value.length - 1 && (neben(pos) || neben(pos + 1));
};
const stelle = (pos: number) =>
  t(task.value.einheit === "wort" ? "sk.stelle.wort" : "sk.stelle.karte", {
    n: String(pos + 1),
    m: String(reihe.value.length),
  });

function waehle(id: number): void {
  if (id === task.value.pfosten) return;
  auswahl.value = auswahl.value.includes(id) ? auswahl.value.filter((x) => x !== id) : [...auswahl.value, id];
}

/** Legt die gewählten Einheiten (in ihrer Reihenfolge im Satz) so, dass `vorPos` Einheiten des Rests davor stehen. */
function lege(vorPos: number): void {
  const gewaehlt = reihe.value.filter((x) => auswahl.value.includes(x));
  if (gewaehlt.length === 0) return;
  const rest = reihe.value.filter((x) => !auswahl.value.includes(x));
  const p = Math.max(0, Math.min(rest.length, vorPos));
  reihe.value = [...rest.slice(0, p), ...gewaehlt, ...rest.slice(p)];
  ansage.value = t("sk.ansage", { satz: satzText(task.value, reihe.value) });
  gib([...reihe.value]);
  const erster = gewaehlt[0];
  void nextTick(() => wurzel.value?.querySelector<HTMLElement>(`[data-einheit="${erster}"]`)?.focus());
}

/** Ablegen vor der Einheit an Position `pos` der Anzeige (oder am Ende). */
function ablegen(pos: number): void {
  const davor = reihe.value.slice(0, pos).filter((x) => !auswahl.value.includes(x)).length;
  lege(davor);
  // Nach dem Ablegen ist nichts mehr gewählt: Ein neues Antippen beginnt eine neue Wahl.
  auswahl.value = [];
}

function schiebe(richtung: -1 | 1): void {
  const erste = reihe.value.findIndex((x) => auswahl.value.includes(x));
  if (erste < 0) return;
  const davor = reihe.value.slice(0, erste).filter((x) => !auswahl.value.includes(x)).length;
  lege(davor + richtung);
}

function taste(e: KeyboardEvent, id: number): void {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    if (!auswahl.value.includes(id)) auswahl.value = [id];
    schiebe(e.key === "ArrowLeft" ? -1 : 1);
  } else if (e.key === "Escape") {
    auswahl.value = [];
  }
}

function schalte(i: number): void {
  grenzen.value = grenzen.value.includes(i)
    ? grenzen.value.filter((x) => x !== i)
    : [...grenzen.value, i].sort((a, b) => a - b);
  gib([...grenzen.value]);
}
function waehleAngebot(i: number): void {
  wahl.value = i;
  const tk = task.value;
  if (tk.modus === "ersetzen") ansage.value = t("sk.ansage", { satz: mitAngebot(tk, tk.angebote[i]) });
  if (tk.modus === "gliedsatz") ansage.value = t("sk.ansage", { satz: mitSatzglied(tk, tk.angebote[i]) });
  if (tk.modus === "erweitern") ansage.value = t("sk.ansage", { satz: mitNeu(tk, i) });
  gib([i]);
}
function gibRolle(r: number): void {
  const tk = task.value;
  if (tk.modus !== "rolle") return;
  const neu = [...rollenWahl.value];
  neu[karteGewaehlt.value] = r;
  rollenWahl.value = neu;
  ansage.value = t("sk.rolle.ansage", {
    karte: karteText(karteGewaehlt.value),
    rolle: t(`sk.rolle.${tk.rollen[r] ?? ""}`),
  });
  gib([...neu]);
  // weiter zur nächsten Karte ohne Rolle
  const naechste = neu.findIndex((x, i) => x < 0 && i > karteGewaehlt.value);
  const erste = neu.findIndex((x) => x < 0);
  karteGewaehlt.value = naechste >= 0 ? naechste : erste >= 0 ? erste : karteGewaehlt.value;
}
const rollenArt = (r: string | undefined) =>
  !r
    ? ""
    : r === "subjekt"
      ? "subjekt"
      : r === "praedikat"
        ? "praedikat"
        : r.endsWith("objekt")
          ? "objekt"
          : r.startsWith("adverbiale")
            ? "adverbiale"
            : r === "attribut"
              ? "attribut"
              : "anderes";

function schalteWeg(k: number): void {
  weg.value = weg.value.includes(k) ? weg.value.filter((x) => x !== k) : [...weg.value, k].sort((a, b) => a - b);
  const tk = task.value;
  if (tk.modus === "weglassen") ansage.value = t("sk.ansage", { satz: ohne(tk, weg.value) });
  gib([...weg.value]);
}
/** Text einer Karte; am Satzanfang groß, außer etwas Neues steht davor (`klein`). */
const karteText = (k: number, klein = false) => {
  const tk = task.value;
  const ids = tk.karten[k]?.einheiten ?? [];
  return ids.map((id) => (id === 0 && !klein ? tk.einheiten[id]?.gross : tk.einheiten[id]?.text) ?? "").join(" ");
};
/** Pfosten zeigen: nicht, solange er verdeckt ist und noch nicht geprüft wurde. */
const zeigePfosten = (k: number) => istPfostenKarte(k) && (props.pfosten !== "verdeckt" || props.checked);
const istPfostenKarte = (k: number) => {
  const tk = task.value;
  const alle = "pfostenAlle" in tk && tk.pfostenAlle ? tk.pfostenAlle : [tk.pfosten];
  return tk.karten[k]?.einheiten.some((e) => alle.includes(e)) ?? false;
};
function lege2(k: number): void {
  gelegt.value = gelegt.value.includes(k) ? gelegt.value.filter((x) => x !== k) : [...gelegt.value, k];
  const tk = task.value;
  if (tk.modus === "bauen") {
    ansage.value = t("sk.ansage", { satz: gelegt.value.map((x) => karteText(x, true)).join(" ") });
    gib(gelegt.value.length === tk.karten.length ? [...gelegt.value] : undefined);
  }
}
function schiebeGelegt(pos: number, r: -1 | 1): void {
  const neu = [...gelegt.value];
  const z = pos + r;
  if (z < 0 || z >= neu.length) return;
  [neu[pos], neu[z]] = [neu[z] as number, neu[pos] as number];
  gelegt.value = neu;
  const tk = task.value;
  ansage.value = t("sk.ansage", { satz: neu.map((x) => karteText(x, true)).join(" ") });
  if (tk.modus === "bauen" && neu.length === tk.karten.length) gib([...neu]);
}

const feldName = (f: number) => t(`sk.feld.${FELDER[f] ?? ""}`);
function legeInFeld(k: number, f: number): void {
  const neu = [...felderWahl.value];
  neu[k] = f;
  felderWahl.value = neu;
  feldKarte.value = f < 0 ? undefined : k;
  ansage.value =
    f < 0
      ? t("sk.felder.zurueck", { karte: karteText(k) })
      : t("sk.felder.ansage", { karte: karteText(k), feld: feldName(f) });
  const tk = task.value;
  const klammer = tk.modus === "felder" && tk.variante === "klammer";
  const fertig = klammer ? neu.some((x) => x >= 0) : neu.every((x) => x >= 0);
  gib(fertig ? [...neu] : undefined);
}
// Bei „nur die Klammer“ gibt es nur die zwei Klammern: Die anderen Felder führt erst die nächste Seite ein.
const felderSicht = computed(() => {
  const tk = task.value;
  const alle = [...FELDER.keys()];
  return tk.modus === "felder" && tk.variante === "klammer" ? [1, 3] : alle;
});
function feldTaste(e: KeyboardEvent, k: number): void {
  const jetzt = felderWahl.value[k] ?? -1;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    const orte = [-1, ...felderSicht.value];
    const pos = orte.indexOf(jetzt) + (e.key === "ArrowRight" ? 1 : -1);
    const neu = orte[Math.max(0, Math.min(orte.length - 1, pos))] ?? -1;
    if (neu !== jetzt) legeInFeld(k, neu);
    void nextTick(() => wurzel.value?.querySelector<HTMLElement>(`[data-karte="${k}"]`)?.focus());
  } else if (e.key === "Escape") {
    feldKarte.value = undefined;
  }
}
/** Nach „Prüfen“ zeigt die Anzeige, wo die Klammer ist (nicht dort, wo sie gesucht ist). */
const zeigeKlammer = (k: number) => {
  const tk = task.value;
  return (
    props.checked &&
    tk.modus === "felder" &&
    tk.variante !== "klammer" &&
    tk.variante !== "nebensatz" &&
    tk.verbteile.includes(k) &&
    // Nur bei richtig liegenden Karten: Sonst wäre die Klammer nach dem ersten Prüfen verraten.
    felderWahl.value[k] === tk.soll[k]
  );
};

const grenzeName = (i: number) =>
  t("sk.grenze", { a: task.value.einheiten[i]?.text ?? "", b: task.value.einheiten[i + 1]?.text ?? "" });
const festeGrenze = (i: number) => i === task.value.pfosten || i + 1 === task.value.pfosten;
</script>

<template>
  <div ref="wurzel" class="satzkarten">
    <p class="sk-auftrag">{{ task.auftrag }}</p>

    <template v-if="task.modus === 'umstellen'">
      <p class="sk-hilfe">{{ t(task.einheit === "wort" ? "sk.hilfe.umstellen.wort" : "sk.hilfe.umstellen.karte") }}</p>
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(id, pos) in reihe" :key="id" class="sk-platz">
          <button
            v-if="auswahl.length > 0 && !auswahl.includes(id)"
            type="button"
            class="sk-ablage"
            :aria-label="t('sk.ablegen.vor', { wort: anzeige(id, pos) })"
            @click="ablegen(pos)"
          >
            <span aria-hidden="true">▾</span>
          </button>
          <span
            v-if="id === task.pfosten"
            class="sk-karte sk-pfosten"
            :data-einheit="id"
            tabindex="-1"
            :aria-label="`${anzeige(id, pos)}, ${stelle(pos)}, ${t('sk.pfosten')}`"
            >{{ anzeige(id, pos) }}</span
          >
          <button
            v-else
            type="button"
            class="sk-karte"
            :class="{ 'sk-gewaehlt': auswahl.includes(id) }"
            :data-einheit="id"
            :aria-pressed="auswahl.includes(id)"
            :aria-label="`${anzeige(id, pos)}, ${stelle(pos)}`"
            @click="waehle(id)"
            @keydown="taste($event, id)"
          >
            <span v-if="auswahl.includes(id)" aria-hidden="true">➜ </span>{{ anzeige(id, pos) }}
          </button>
          <span v-if="kommaNach(pos)" class="sk-ende">,</span>
          <span v-if="pos === reihe.length - 1" class="sk-ende">{{ task.ende }}</span>
        </li>
        <li v-if="auswahl.length > 0" class="sk-platz">
          <button type="button" class="sk-ablage" :aria-label="t('sk.ablegen.ende')" @click="ablegen(reihe.length)">
            <span aria-hidden="true">▾</span>
          </button>
        </li>
      </ol>
      <div class="sk-knoepfe">
        <button type="button" class="sk-knopf" :disabled="auswahl.length === 0" @click="schiebe(-1)">
          ◀ {{ t("sk.nach-vorn") }}
        </button>
        <button type="button" class="sk-knopf" :disabled="auswahl.length === 0" @click="schiebe(1)">
          {{ t("sk.nach-hinten") }} ▶
        </button>
        <button
          type="button"
          class="sk-knopf"
          @click="
            zuruecksetzen();
            emit('answer', undefined);
          "
        >
          {{ t("sk.zuruecksetzen") }}
        </button>
      </div>
    </template>

    <template v-else-if="task.modus === 'schneiden'">
      <p class="sk-hilfe">{{ t("sk.hilfe.schneiden") }}</p>
      <div class="sk-schnitt" role="group" :aria-label="t('sk.schnitt')">
        <template v-for="(e, i) in task.einheiten" :key="i">
          <span class="sk-wort" :class="{ 'sk-pfosten': i === task.pfosten }"
            >{{ i === 0 ? e.gross : e.text
            }}<span v-if="i === task.pfosten" class="sk-sr">, {{ t("sk.pfosten") }}</span></span
          >
          <template v-if="i < task.einheiten.length - 1">
            <span v-if="festeGrenze(i)" class="sk-grenze sk-grenze-fest"
              ><span aria-hidden="true">|</span><span class="sk-sr">{{ t("sk.grenze.fest") }}</span></span
            >
            <button
              v-else
              type="button"
              class="sk-grenze"
              :class="{ 'sk-grenze-an': grenzen.includes(i) }"
              :aria-pressed="grenzen.includes(i)"
              :aria-label="grenzeName(i)"
              @click="schalte(i)"
            >
              <span aria-hidden="true">{{ grenzen.includes(i) ? "|" : "·" }}</span>
            </button>
          </template>
          <span v-else class="sk-ende">{{ task.ende }}</span>
        </template>
      </div>
    </template>

    <template v-else-if="task.modus === 'ersetzen'">
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(_, i) in task.karten" :key="i" class="sk-platz">
          <span class="sk-karte sk-fest" :class="{ 'sk-pfosten': istPfostenKarte(i), 'sk-markiert': i === task.ziel }"
            ><span v-if="i === task.ziel" class="sk-sr">{{ t("sk.markiert") }}: </span
            >{{ task.ersatz === "verbform" && i === task.ziel ? "___" : karteText(i) }}</span
          ><span v-if="i === task.karten.length - 1" class="sk-ende">{{ task.ende === "?" ? "." : task.ende }}</span>
        </li>
      </ol>
      <fieldset class="sk-feld">
        <legend>{{ t(`sk.angebote.${task.ersatz}`) }}</legend>
        <div class="sk-wahl">
          <label v-for="(a, i) in task.angebote" :key="a" class="sk-option">
            <input type="radio" :name="name" :checked="wahl === i" @change="waehleAngebot(i)" />
            <span>{{ a }}</span>
          </label>
        </div>
      </fieldset>
      <p class="sk-vorschau">{{ mitAngebot(task, wahl === undefined ? undefined : task.angebote[wahl]) }}</p>
    </template>

    <template v-else-if="task.modus === 'weglassen'">
      <p class="sk-hilfe">{{ t("sk.hilfe.weglassen") }}</p>
      <ul class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(_, i) in task.karten" :key="i" class="sk-platz">
          <span v-if="istPfostenKarte(i)" class="sk-karte sk-fest sk-pfosten"
            >{{ karteText(i) }}<span class="sk-sr">, {{ t("sk.pfosten") }}</span></span
          >
          <label v-else class="sk-karte sk-weg-wahl" :class="{ 'sk-ist-weg': weg.includes(i) }">
            <input type="checkbox" :checked="weg.includes(i)" @change="schalteWeg(i)" />
            <span>{{ karteText(i) }}</span>
            <span v-if="weg.includes(i)" class="sk-weg-text">({{ t("sk.weg") }})</span>
          </label>
        </li>
      </ul>
      <p class="sk-vorschau">{{ ohne(task, weg) }}</p>
    </template>

    <template v-else-if="task.modus === 'erweitern'">
      <p class="sk-neu">
        {{ t("sk.neue-karte") }} <span class="sk-karte sk-fest sk-markiert">{{ task.neu }}</span>
      </p>
      <p class="sk-hilfe">{{ t("sk.hilfe.erweitern") }}</p>
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="s in task.karten.length + 1" :key="s" class="sk-platz">
          <label class="sk-stelle" :class="{ 'sk-stelle-an': wahl === s - 1 }">
            <input type="radio" :name="name" :checked="wahl === s - 1" @change="waehleAngebot(s - 1)" />
            <span aria-hidden="true">{{ wahl === s - 1 ? task.neu : "▾" }}</span>
            <span class="sk-sr">{{ t("sk.stelle.neu", { n: String(s), m: String(task.karten.length + 1) }) }}</span>
          </label>
          <span
            v-if="s <= task.karten.length"
            class="sk-karte sk-fest"
            :class="{ 'sk-pfosten': istPfostenKarte(s - 1) }"
            >{{ karteText(s - 1, wahl === 0) }}</span
          ><span v-else class="sk-ende">{{ task.ende }}</span>
        </li>
      </ol>
      <p class="sk-vorschau">{{ wahl === undefined ? "" : mitNeu(task, wahl) }}</p>
    </template>

    <template v-else-if="task.modus === 'satzart'">
      <p v-if="props.pfosten === 'verdeckt'" class="sk-hilfe">{{ t("sk.hilfe.pfosten-verdeckt") }}</p>
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(_, i) in task.karten" :key="i" class="sk-platz">
          <span class="sk-karte sk-fest" :class="{ 'sk-pfosten': zeigePfosten(i) }"
            >{{ karteText(i) }}<span v-if="zeigePfosten(i)" class="sk-sr">, {{ t("sk.pfosten") }}</span></span
          ><span v-if="i === task.karten.length - 1 && task.ende" class="sk-ende">{{ task.ende }}</span>
        </li>
      </ol>
      <fieldset class="sk-feld">
        <legend>
          {{
            t(
              task.variante === "umbauen"
                ? "sk.fassungen"
                : task.variante === "verbindung"
                  ? "sk.verbindungen"
                  : "sk.satzarten",
            )
          }}
        </legend>
        <div class="sk-wahl" :class="{ 'sk-wahl-spalte': task.variante === 'umbauen' }">
          <label v-for="(o, i) in task.optionen" :key="o" class="sk-option">
            <input type="radio" :name="name" :checked="wahl === i" @change="waehleAngebot(i)" />
            <span>{{ task.variante === "umbauen" ? o : t(`sk.art.${o}`) }}</span>
          </label>
        </div>
      </fieldset>
    </template>

    <template v-else-if="task.modus === 'rolle'">
      <p class="sk-hilfe">{{ t("sk.hilfe.rolle") }}</p>
      <p v-if="props.pfosten === 'verdeckt'" class="sk-hilfe">{{ t("sk.hilfe.pfosten-verdeckt") }}</p>
      <ol class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(_, i) in task.karten" :key="i" class="sk-platz">
          <button
            type="button"
            class="sk-karte sk-rolle-karte"
            :class="[
              `sk-art-${rollenArt(task.rollen[rollenWahl[i] ?? -1])}`,
              { 'sk-gewaehlt-rahmen': karteGewaehlt === i, 'sk-pfosten': zeigePfosten(i) },
            ]"
            :aria-pressed="karteGewaehlt === i"
            :aria-label="`${karteText(i)}, ${t('sk.stelle.karte', { n: String(i + 1), m: String(task.karten.length) })}, ${(rollenWahl[i] ?? -1) >= 0 ? t(`sk.rolle.${task.rollen[rollenWahl[i] ?? -1]}`) : t('sk.rolle.keine')}`"
            @click="karteGewaehlt = i"
          >
            <span><span v-if="karteGewaehlt === i" aria-hidden="true">➜ </span>{{ karteText(i) }}</span>
            <span class="sk-etikett" aria-hidden="true">{{
              (rollenWahl[i] ?? -1) >= 0 ? t(`sk.rolle.${task.rollen[rollenWahl[i] ?? -1]}`) : "…"
            }}</span>
          </button>
          <span v-if="i === task.karten.length - 1" class="sk-ende">{{ task.ende }}</span>
        </li>
      </ol>
      <fieldset class="sk-feld">
        <legend>{{ t("sk.rolle.frage", { karte: karteText(karteGewaehlt) }) }}</legend>
        <div class="sk-wahl">
          <button
            v-for="(r, ri) in task.rollen"
            :key="r"
            type="button"
            class="sk-knopf sk-rollen-knopf"
            :class="`sk-art-${rollenArt(r)}`"
            :aria-pressed="rollenWahl[karteGewaehlt] === ri"
            @click="gibRolle(ri)"
          >
            {{ t(`sk.rolle.${r}`) }}
          </button>
        </div>
      </fieldset>
    </template>

    <template v-else-if="task.modus === 'pfosten'">
      <p class="sk-hilfe">{{ t("sk.hilfe.pfosten") }}</p>
      <ul class="sk-reihe" :aria-label="t('sk.liste')">
        <li v-for="(e, i) in task.einheiten" :key="i" class="sk-platz">
          <button
            type="button"
            class="sk-karte"
            :class="{ 'sk-gewaehlt': weg.includes(i) }"
            :aria-pressed="weg.includes(i)"
            @click="schalteWeg(i)"
          >
            <span v-if="weg.includes(i)" aria-hidden="true">➜ </span>{{ i === 0 ? e.gross : e.text }}
          </button>
          <span v-if="i === task.einheiten.length - 1" class="sk-ende">{{ task.ende }}</span>
        </li>
      </ul>
    </template>

    <template v-else-if="task.modus === 'bauen'">
      <p class="sk-hilfe">{{ t("sk.hilfe.bauen") }}</p>
      <p class="sk-feld-name">{{ t("sk.vorrat") }}</p>
      <ul class="sk-reihe" :aria-label="t('sk.vorrat')">
        <li v-for="k in task.vorrat" :key="k" class="sk-platz">
          <button type="button" class="sk-karte" :disabled="gelegt.includes(k)" @click="lege2(k)">
            {{ karteText(k, true) }}
          </button>
        </li>
      </ul>
      <p class="sk-feld-name">{{ t("sk.reihe") }}</p>
      <ol class="sk-reihe sk-gelegt" :aria-label="t('sk.reihe')">
        <li v-for="(k, pos) in gelegt" :key="k" class="sk-platz">
          <button
            type="button"
            class="sk-ablage"
            :aria-label="t('sk.nach-vorn')"
            :disabled="pos === 0"
            @click="schiebeGelegt(pos, -1)"
          >
            <span aria-hidden="true">◀</span>
          </button>
          <button
            type="button"
            class="sk-karte"
            :class="{ 'sk-pfosten': istPfostenKarte(k) }"
            :aria-label="`${karteText(k, true)}, ${t('sk.stelle.karte', { n: String(pos + 1), m: String(task.karten.length) })}, ${t('sk.zuruecklegen')}`"
            @click="lege2(k)"
          >
            {{
              pos === 0 ? karteText(k, true).charAt(0).toUpperCase() + karteText(k, true).slice(1) : karteText(k, true)
            }}
          </button>
          <button
            type="button"
            class="sk-ablage"
            :aria-label="t('sk.nach-hinten')"
            :disabled="pos === gelegt.length - 1"
            @click="schiebeGelegt(pos, 1)"
          >
            <span aria-hidden="true">▶</span>
          </button>
        </li>
      </ol>
      <p class="sk-vorschau">{{ gelegt.length === task.karten.length ? satzAus(task, gelegt) : "" }}</p>
    </template>

    <template v-else-if="task.modus === 'attribut'">
      <template v-if="task.variante === 'markieren'">
        <p class="sk-hilfe">{{ t("sk.hilfe.attribut") }}</p>
        <ul class="sk-reihe" :aria-label="t('sk.liste')">
          <li v-for="(k, ki) in task.karten" :key="ki" class="sk-platz">
            <span class="sk-karte sk-fest sk-gruppe" :class="{ 'sk-pfosten': istPfostenKarte(ki) }">
              <button
                v-for="e in k.einheiten"
                :key="e"
                type="button"
                class="sk-wortknopf"
                :class="{ 'sk-gewaehlt': weg.includes(e) }"
                :aria-pressed="weg.includes(e)"
                @click="schalteWeg(e)"
              >
                <span v-if="weg.includes(e)" aria-hidden="true">➜ </span
                >{{ e === 0 ? task.einheiten[e]?.gross : task.einheiten[e]?.text }}
              </button>
            </span>
            <span v-if="ki === task.karten.length - 1" class="sk-ende">{{ task.ende }}</span>
          </li>
        </ul>
      </template>
      <template v-else>
        <p class="sk-vorschau">
          {{
            task.variante === "relativpronomen"
              ? attributSatz(task, {
                  an: task.ziel[0] ?? -1,
                  text: wahl === undefined ? "___" : (task.angebote[wahl] ?? "___"),
                })
              : attributSatz(task)
          }}
        </p>
        <fieldset class="sk-feld">
          <legend>{{ t(task.variante === "relativpronomen" ? "sk.angebote.relativ" : "sk.stellen") }}</legend>
          <div class="sk-wahl">
            <label v-for="(a, i) in task.angebote" :key="a" class="sk-option">
              <input type="radio" :name="name" :checked="wahl === i" @change="waehleAngebot(i)" />
              <span>{{ a }}</span>
            </label>
          </div>
        </fieldset>
        <p v-if="task.variante === 'ergaenzen' && wahl !== undefined" class="sk-vorschau">
          {{ mitUnterkarte(task, wahl) }}
        </p>
      </template>
      <p v-if="checked && task.pfeil && check(task, letzte)" class="sk-pfeil">
        {{ t("sk.pfeil", { von: task.pfeil.von, zu: task.pfeil.zu }) }}
      </p>
    </template>

    <template v-else-if="task.modus === 'gliedsatz'">
      <p class="sk-satz">
        {{ task.vor }}<strong class="sk-gliedsatz">{{ task.stelle }}</strong
        >{{ task.nach }}
      </p>
      <fieldset class="sk-feld">
        <legend>{{ t("sk.gliedsatz.angebote") }}</legend>
        <div class="sk-wahl">
          <label v-for="(a, i) in task.angebote" :key="a" class="sk-option">
            <input
              type="radio"
              :name="`${name}-${props.runde ?? 0}`"
              :checked="wahl === i"
              @change="waehleAngebot(i)"
            />
            <span>{{ a }}</span>
          </label>
        </div>
      </fieldset>
      <p class="sk-vorschau">{{ mitSatzglied(task, wahl === undefined ? undefined : task.angebote[wahl]) }}</p>
    </template>

    <template v-else-if="task.modus === 'felder'">
      <p class="sk-satz">{{ t("sk.felder.satz", { satz: task.satz }) }}</p>
      <p class="sk-hilfe">
        {{ t("sk.hilfe.felder") }} <span class="sk-tasten">{{ t("sk.hilfe.felder.tasten") }}</span>
      </p>
      <p class="sk-feld-name">{{ t("sk.felder.vorrat") }}</p>
      <ul class="sk-reihe sk-vorrat" :aria-label="t('sk.felder.vorrat')">
        <template v-for="(_, k) in task.karten" :key="k">
          <li v-if="(felderWahl[k] ?? -1) < 0" class="sk-platz">
            <button
              type="button"
              class="sk-karte"
              :class="{ 'sk-gewaehlt': feldKarte === k, 'sk-klammer': zeigeKlammer(k) }"
              :data-karte="k"
              :aria-pressed="feldKarte === k"
              @click.stop="feldKarte = feldKarte === k ? undefined : k"
              @keydown="feldTaste($event, k)"
            >
              <span v-if="feldKarte === k" aria-hidden="true">➜ </span>{{ karteText(k) }}
            </button>
          </li>
        </template>
      </ul>
      <button
        v-if="feldKarte !== undefined && (felderWahl[feldKarte] ?? -1) >= 0"
        type="button"
        class="sk-ablage sk-hierher"
        @click="legeInFeld(feldKarte, -1)"
      >
        {{ t("sk.felder.hierher", { feld: t("sk.felder.vorrat") }) }}
      </button>
      <div class="sk-felder" :style="{ '--sk-spalten': felderSicht.length }">
        <section
          v-for="fi in felderSicht"
          :key="fi"
          class="sk-feldplatz"
          :aria-label="feldName(fi)"
          @click="feldKarte !== undefined && felderWahl[feldKarte] !== fi && legeInFeld(feldKarte, fi)"
        >
          <p class="sk-feld-name">{{ feldName(fi) }}</p>
          <ul class="sk-reihe">
            <template v-for="(_, k) in task.karten" :key="k">
              <li v-if="felderWahl[k] === fi" class="sk-platz">
                <button
                  type="button"
                  class="sk-karte"
                  :class="{ 'sk-gewaehlt': feldKarte === k, 'sk-klammer': zeigeKlammer(k) }"
                  :data-karte="k"
                  :aria-pressed="feldKarte === k"
                  @click.stop="feldKarte = feldKarte === k ? undefined : k"
                  @keydown="feldTaste($event, k)"
                >
                  <span v-if="feldKarte === k" aria-hidden="true">➜ </span>{{ karteText(k) }}
                  <span v-if="zeigeKlammer(k)" class="sk-etikett">{{ t("sk.felder.klammer-marke") }}</span>
                </button>
              </li>
            </template>
          </ul>
          <button
            v-if="feldKarte !== undefined && felderWahl[feldKarte] !== fi"
            type="button"
            class="sk-ablage sk-hierher"
            @click="legeInFeld(feldKarte, fi)"
          >
            {{ t("sk.felder.hierher", { feld: feldName(fi) }) }}
          </button>
        </section>
      </div>
      <div class="sk-knoepfe">
        <button
          type="button"
          class="sk-knopf"
          @click="
            zuruecksetzen();
            emit('answer', undefined);
          "
        >
          {{ t("sk.zuruecksetzen") }}
        </button>
      </div>
    </template>

    <p class="sk-sr" aria-live="polite">{{ ansage }}</p>
  </div>
</template>

<style scoped>
.sk-auftrag {
  font-weight: 700;
}
.sk-hilfe {
  color: var(--page-muted);
  margin-top: 0;
}
.sk-reihe {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  margin: 0.5rem 0;
}
.sk-platz {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
.sk-karte {
  min-height: 44px;
  padding: 0.3rem 0.7rem;
  font: inherit;
  font-size: 1.1rem;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}
.sk-pfosten {
  border: 4px solid var(--page-text);
  font-weight: 700;
  cursor: default;
}
.sk-gewaehlt {
  color: var(--page-on-accent);
  background: var(--page-accent);
  border: 3px solid var(--page-text);
  font-weight: 700;
}
.sk-karte:focus-visible,
.sk-knopf:focus-visible,
.sk-ablage:focus-visible,
.sk-grenze:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.sk-ablage {
  min-height: 44px;
  min-width: 1.6rem;
  font: inherit;
  color: var(--page-accent);
  background: transparent;
  border: 2px dashed var(--page-accent);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sk-ende {
  font-size: 1.1rem;
}
.sk-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.sk-knopf {
  min-height: 44px;
  padding: 0 0.8rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sk-knopf:disabled {
  color: var(--page-muted);
  cursor: default;
}
.sk-schnitt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem;
  font-size: 1.1rem;
  margin: 0.5rem 0;
}
.sk-wort {
  padding: 0.2rem 0.3rem;
}
.sk-wort.sk-pfosten {
  border-width: 3px;
  border-style: solid;
  border-radius: 0.4rem;
}
.sk-grenze {
  min-height: 44px;
  min-width: 1.75rem;
  font: inherit;
  font-weight: 700;
  color: var(--page-muted);
  background: transparent;
  border: 2px dotted var(--page-border);
  border-radius: 0.3rem;
  cursor: pointer;
}
.sk-grenze-an {
  color: var(--page-text);
  border: 2px solid var(--page-accent);
}
.sk-grenze-fest {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  color: var(--page-text);
  cursor: default;
}
.sk-fest {
  cursor: default;
}
.sk-markiert {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.sk-feld {
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  margin: 0.5rem 0;
  padding: 0.5rem 0.7rem 0.7rem;
  min-width: 0;
}
.sk-feld legend {
  font-weight: 700;
  padding: 0 0.3rem;
}
.sk-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.sk-wahl-spalte {
  flex-direction: column;
  align-items: flex-start;
}
.sk-option,
.sk-stelle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 0.6rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.sk-stelle {
  border: 2px dashed var(--page-accent);
  color: var(--page-accent);
  padding: 0 0.4rem;
}
.sk-stelle-an {
  border: 3px solid var(--page-accent);
  color: var(--page-text);
  font-weight: 700;
}
.sk-option:has(input:checked) {
  border-color: var(--page-accent);
  font-weight: 700;
}
.sk-option input:focus-visible,
.sk-stelle input:focus-visible,
.sk-weg-wahl input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.sk-weg-wahl {
  gap: 0.4rem;
  cursor: pointer;
}
.sk-ist-weg span:not(.sk-weg-text) {
  text-decoration: line-through;
  color: var(--page-muted);
}
.sk-weg-text {
  color: var(--page-muted);
  font-size: 0.9rem;
}
.sk-vorschau {
  font-size: 1.1rem;
  min-height: 1.5rem;
}
.sk-rolle-karte {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.1rem;
}
.sk-etikett {
  font-size: 0.8rem;
  color: var(--page-muted);
}
.sk-gewaehlt-rahmen {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}
.sk-art-subjekt {
  border-style: solid;
  border-width: 3px;
}
.sk-art-praedikat {
  border-style: solid;
  border-width: 5px;
}
.sk-art-objekt {
  border-style: dashed;
  border-width: 3px;
}
.sk-art-adverbiale {
  border-style: dotted;
  border-width: 3px;
}
.sk-art-attribut {
  border-style: double;
  border-width: 5px;
}
.sk-rollen-knopf[aria-pressed="true"] {
  font-weight: 700;
  outline: 3px solid var(--page-accent);
}
.sk-feld-name {
  font-weight: 700;
  margin: 0.5rem 0 0;
}
.sk-gelegt {
  min-height: 3rem;
  border: 2px dashed var(--page-border);
  border-radius: 0.4rem;
  padding: 0.4rem;
}
.sk-karte:disabled {
  color: var(--page-muted);
  border-style: dotted;
  cursor: default;
}
.sk-gruppe {
  gap: 0.25rem;
  flex-wrap: wrap;
  padding: 0.25rem;
}
.sk-wortknopf {
  min-height: 44px;
  padding: 0 0.4rem;
  font: inherit;
  color: var(--page-text);
  background: transparent;
  border: 2px solid transparent;
  border-radius: 0.3rem;
  cursor: pointer;
}
.sk-wortknopf.sk-gewaehlt {
  border: 3px double var(--page-text);
}
.sk-wortknopf:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.sk-pfeil {
  font-weight: 700;
}
.sk-satz {
  font-size: 1.1rem;
}
.sk-gliedsatz {
  border: 2px solid var(--page-text);
  border-radius: 0.3rem;
  padding: 0 0.2rem;
}
.sk-felder {
  display: grid;
  grid-template-columns: repeat(var(--sk-spalten, 5), minmax(0, 1fr));
  gap: 0.4rem;
  margin: 0.5rem 0;
}
@media (max-width: 40rem) {
  .sk-felder {
    grid-template-columns: 1fr;
  }
}
.sk-feldplatz {
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  padding: 0.3rem 0.4rem 0.4rem;
  min-width: 0;
}
.sk-feldplatz .sk-reihe {
  min-height: 3rem;
}
.sk-feldplatz .sk-karte {
  flex-direction: column;
  overflow-wrap: anywhere;
}
.sk-hierher {
  width: 100%;
}
.sk-klammer {
  border: 4px double var(--page-text);
}
.sk-gewaehlt .sk-etikett {
  color: inherit;
}
@media (pointer: coarse) {
  .sk-tasten {
    display: none;
  }
}
.sk-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
