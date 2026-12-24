<script setup lang="ts">
// Herkunft: Kopie aus lernapps/deutsch-wortarten, Branch work, Commit ba3b727, src/components/WortProbe.vue.
// K-03 Proben: WortProbe. Zuerst gebaut in lernapps/deutsch-wortarten (src/components/WortProbe.vue), nach
// docs/konzepte/K-03-proben.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft.
// Oben der Satz mit dem befragten Wort (Rahmen und fett), darunter erst die Probe, dann der Schluss. Die Logik ist
// in WortProbe.ts; „Prüfen“, Rückmeldung und „Lösung zeigen“ zeichnet die Runtime.
import { computed, ref, useId, watch } from "vue";
import { generate, mitErsatz, type Answer, type Props } from "./WortProbe.ts";

const props = defineProps<{
  /** Die Probe: artikel, konjugation, steigerung, beugen, fall, konjunktiv. @verbatim */
  probe: string;
  /** Die ids der Baupläne, aus denen die Sätze kommen (nicht bei konjunktiv). @verbatim */
  plaene?: string[];
  /** Nur konjunktiv: die Verbformen. */
  formen?: {
    id: string;
    art: string;
    satz: string;
    stelle: string;
    inf: string;
    person: string;
    vergleich: string;
    konj: string;
    gilt: string[];
    ablenker: string[];
    ersatz: string;
    kii: string;
    praesens: string;
    schwach?: boolean;
  }[];
  /** Nur konjunktiv: die Form selbst schreiben. */
  eingabe?: boolean;
  /** Nur konjunktiv: k1 oder k2. @verbatim */
  art?: string;
  /** Eine eigene Folge für diesen Block. */
  runde?: number;
  /** Welche Wortarten befragt werden dürfen. @verbatim */
  woerter?: string[];
  /** Die Schlüsse zur Wahl (Wortarten). @verbatim */
  schluesse?: string[];
  /** Den Satz klein schreiben, damit die Großschreibung das Nomen nicht verrät. */
  klein?: boolean;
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

const task = computed(() => generate(props.seed, props as Props));
const ergebnis = ref("");
const schluss = ref("");
const ersatz = ref("");
const id = useId();
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;
const zeige = (s: string) => (props.klein ? s.toLowerCase() : s);
watch(
  () => props.seed,
  () => {
    ergebnis.value = "";
    schluss.value = "";
    ersatz.value = "";
    emit("answer", undefined);
  },
);
const nach = computed(() => new Map(task.value.satz.luecken.map((l) => [l.nach, l.muss])));

function melde(): void {
  if (!ergebnis.value.trim() && !schluss.value) return emit("answer", undefined);
  const antwort: Answer = { ergebnis: ergebnis.value.trim(), schluss: schluss.value };
  if (mitErsatz(schluss.value) && ersatz.value) antwort.ersatz = ersatz.value;
  emit("answer", antwort);
}
</script>

<template>
  <div class="wortprobe">
    <p class="wortprobe-auftrag">{{ task.auftrag }}</p>
    <p class="wortprobe-satz">
      <template v-for="w in task.satz.woerter" :key="w.i">
        <span v-if="task.markiert.includes(w.i)" class="wortprobe-befragt"
          ><span class="wortprobe-sr">{{ t("probe.befragt") }}: </span>{{ zeige(w.text) }}</span
        ><span v-else>{{ zeige(w.text) }}</span
        >{{ nach.get(w.i) ?? "" }}{{ " " }}
      </template>
    </p>
    <div class="wortprobe-schritte">
      <fieldset class="wortprobe-feld">
        <legend>{{ t("probe.titel") }}</legend>
        <p class="wortprobe-frage">{{ task.frage }}</p>
        <label v-if="task.eingabe" class="wortprobe-eingabe">
          <span>{{ t("eingabe.name") }}</span>
          <input
            v-model="ergebnis"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            @input="melde"
          />
        </label>
        <div v-else class="wortprobe-wahl">
          <label v-for="o in task.ergebnisse" :key="o.id" class="wortprobe-option">
            <input v-model="ergebnis" type="radio" :name="`${id}-e`" :value="o.id" @change="melde" />
            <span>{{ o.text }}</span>
          </label>
        </div>
      </fieldset>
      <fieldset class="wortprobe-feld">
        <legend>{{ t("schluss.titel") }}</legend>
        <div class="wortprobe-wahl">
          <label v-for="o in task.schluesse" :key="o.id" class="wortprobe-option">
            <input v-model="schluss" type="radio" :name="`${id}-s`" :value="o.id" @change="melde" />
            <span>{{ o.text }}</span>
          </label>
        </div>
      </fieldset>
      <fieldset v-if="task.ersatzformen && mitErsatz(schluss)" class="wortprobe-feld">
        <legend>{{ t("ersatz.titel") }}</legend>
        <div class="wortprobe-wahl">
          <label v-for="o in task.ersatzformen" :key="o.id" class="wortprobe-option">
            <input v-model="ersatz" type="radio" :name="`${id}-x`" :value="o.id" @change="melde" />
            <span>{{ o.text }}</span>
          </label>
        </div>
      </fieldset>
    </div>
  </div>
</template>

<style scoped>
.wortprobe-satz {
  font-size: 1.15rem;
  overflow-wrap: anywhere;
}
.wortprobe-befragt {
  font-weight: 700;
  border: 2px solid var(--page-accent);
  border-radius: 0.3rem;
  padding: 0 0.25rem;
}
.wortprobe-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.wortprobe-schritte {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
@media (max-width: 30rem) {
  .wortprobe-schritte {
    grid-template-columns: 1fr;
  }
}
.wortprobe-feld {
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  margin: 0;
  padding: 0.5rem 0.7rem 0.7rem;
  min-width: 0;
}
.wortprobe-feld legend {
  font-weight: 700;
  padding: 0 0.3rem;
}
.wortprobe-frage {
  margin: 0 0 0.5rem;
}
.wortprobe-eingabe {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.wortprobe-eingabe input {
  min-height: 44px;
  font: inherit;
  padding: 0 0.5rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  min-width: 0;
}
.wortprobe-eingabe input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.wortprobe-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.wortprobe-option {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 0.7rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.wortprobe-option:has(input:checked) {
  border-color: var(--page-accent);
  font-weight: 700;
}
.wortprobe-option input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
</style>
