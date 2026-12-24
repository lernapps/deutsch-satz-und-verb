<!-- Finden: alle gesuchten Teile antippen; noch einmal antippen nimmt die Markierung weg. Nichts ist vormarkiert. -->
<script setup lang="ts">
// Logik in Finden.ts.
import { computed, ref, watch } from "vue";
import { generate } from "./Finden.ts";
import { t } from "./SatzKartenKern.ts";

const props = defineProps<{
  seed: number;
  saetze: {
    id: string;
    art?: string;
    teile: string[];
    gesucht: number[];
    auftrag: string;
    hinweis: string;
    fehler?: { teil: number; meldung: string }[];
  }[];
  art?: string;
  runde?: number;
  keine?: boolean;
  suche?: "fehler";
  texte: { id: string; text: string }[];
  checked?: boolean;
}>();
const emit = defineEmits<{ answer: [number[] | undefined] }>();

const task = computed(() => generate(props.seed, props));
/** undefined: noch nichts; leer: „Nichts davon“. */
const wahl = ref<number[] | undefined>(undefined);
function setze(neu: number[] | undefined): void {
  wahl.value = neu;
  emit("answer", neu ? [...neu] : undefined);
}
watch(
  () => props.seed,
  () => setze(undefined),
);
function tippe(i: number): void {
  const alt = wahl.value ?? [];
  const neu = alt.includes(i) ? alt.filter((x) => x !== i) : [...alt, i].sort((a, b) => a - b);
  setze(neu.length ? neu : undefined);
}
const istKeine = computed(() => wahl.value?.length === 0);
</script>

<template>
  <div class="finden">
    <p class="fi-auftrag">{{ task.auftrag }}</p>
    <p class="fi-hilfe">{{ t(props, props.suche === "fehler" ? "fi.hilfe.fehler" : "fi.hilfe") }}</p>
    <div class="fi-teile" role="group" :aria-label="t(props, 'fi.name')">
      <button
        v-for="(teil, i) in task.teile"
        :key="i"
        type="button"
        class="fi-teil"
        :aria-pressed="wahl?.includes(i) ?? false"
        @click="tippe(i)"
      >
        <span v-if="wahl?.includes(i)" aria-hidden="true">✓ </span>{{ teil }}
      </button>
    </div>
    <div v-if="props.keine || wahl" class="fi-knoepfe">
      <button
        v-if="props.keine"
        type="button"
        class="fi-teil"
        :aria-pressed="istKeine"
        @click="setze(istKeine ? undefined : [])"
      >
        <span v-if="istKeine" aria-hidden="true">✓ </span>{{ t(props, "fi.keine") }}
      </button>
      <button v-if="wahl" type="button" class="fi-teil" @click="setze(undefined)">
        {{ t(props, "fi.zurueck") }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.fi-auftrag {
  font-weight: 700;
}
.fi-teile,
.fi-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.fi-teil {
  min-height: 44px;
  min-width: 2.75rem;
  max-width: 100%;
  padding: 0.3rem 0.6rem;
  font: inherit;
  font-size: 1.1rem;
  text-align: left;
  overflow-wrap: anywhere;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.fi-teil[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  text-decoration: underline;
  font-weight: 700;
}
.fi-teil:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
</style>
