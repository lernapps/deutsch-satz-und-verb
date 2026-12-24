<script setup lang="ts">
// Umbau: Karten antippen, sie wandern in die Satzzeile; dort antippen legt sie zurück. Logik in Umbau.ts.
import { computed, ref, watch } from "vue";
import { alsSatz, generate } from "./Umbau.ts";
import { t } from "./SatzKartenKern.ts";

const props = defineProps<{
  seed: number;
  saetze: {
    id: string;
    art?: string;
    bausteine?: { felder: string[]; werte: string[][] }[];
    ausgang: string;
    auftrag: string;
    ziel: string[];
    ablenker: string[];
    auch?: string[][];
    ende?: string;
    hinweis: string;
    klammer?: string[];
    fehler?: { karte: string; meldung: string }[];
  }[];
  art?: string;
  runde?: number;
  texte: { id: string; text: string }[];
  checked?: boolean;
}>();
const emit = defineEmits<{ answer: [number[] | undefined] }>();

const task = computed(() => generate(props.seed, props));
const reihe = ref<number[]>([]);
const ansage = ref("");
watch(
  () => props.seed,
  () => {
    reihe.value = [];
    ansage.value = "";
    emit("answer", undefined);
  },
);
function setze(neu: number[]): void {
  reihe.value = neu;
  ansage.value = neu.length
    ? alsSatz(
        neu.map((i) => task.value.karten[i] ?? ""),
        "",
      )
    : "";
  emit("answer", neu.length ? [...neu] : undefined);
}
</script>

<template>
  <div class="umbau">
    <p class="um-auftrag">
      {{ task.auftrag }}
      <template v-if="task.karten.includes(',')">{{ t(props, "um.komma-hinweis") }}</template>
    </p>
    <p class="um-ausgang">{{ t(props, "um.ausgang", { satz: task.ausgang }) }}</p>
    <p class="um-name">{{ t(props, "um.vorrat") }}</p>
    <ul class="um-reihe" :aria-label="t(props, 'um.vorrat')">
      <li v-for="(k, i) in task.karten" :key="i">
        <button type="button" class="um-karte" :disabled="reihe.includes(i)" @click="setze([...reihe, i])">
          {{ k === "," ? t(props, "um.komma") : k }}
        </button>
      </li>
    </ul>
    <p class="um-name">{{ t(props, "um.reihe") }}</p>
    <ol class="um-reihe um-satz" :aria-label="t(props, 'um.reihe')">
      <li v-for="(i, pos) in reihe" :key="i">
        <button type="button" class="um-karte" @click="setze(reihe.filter((_, p) => p !== pos))">
          {{
            task.karten[i] === ","
              ? t(props, "um.komma")
              : pos === 0
                ? alsSatz([task.karten[i] ?? ""], "")
                : task.karten[i]
          }}
        </button>
      </li>
      <li v-if="reihe.length" class="um-ende">{{ task.ende }}</li>
    </ol>
    <button v-if="reihe.length" type="button" class="um-karte" @click="setze([])">
      {{ t(props, "um.zurueck") }}
    </button>
    <p class="um-ansage" aria-live="polite">{{ ansage }}</p>
  </div>
</template>

<style scoped>
.um-reihe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
  margin: 0 0 0.5rem;
  min-height: 44px;
}
.um-satz {
  border-bottom: 2px solid var(--page-border);
  padding-bottom: 0.5rem;
  align-items: center;
}
.um-karte {
  min-height: 44px;
  padding: 0.3rem 0.7rem;
  font: inherit;
  font-size: 1.1rem;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.um-karte:disabled {
  color: var(--page-muted);
  border-style: dotted;
  cursor: default;
}
.um-karte:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.um-ansage {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
