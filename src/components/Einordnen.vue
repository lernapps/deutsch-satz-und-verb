<script setup lang="ts">
// Einordnen: Satz mit markierter Stelle, Kategorie wählen. Logik in Einordnen.ts.
import { computed, ref, watch } from "vue";
import { generate } from "./Einordnen.ts";

const props = defineProps<{
  seed: number;
  saetze: { id: string; art?: string; satz: string; stelle: string; loesung: string; hinweis: string }[];
  kategorien: string[];
  frage: string;
  art?: string;
  runde?: number;
  texte: { id: string; text: string }[];
  checked?: boolean;
}>();
const emit = defineEmits<{ answer: [string | undefined] }>();

const task = computed(() => generate(props.seed, props));
const wahl = ref<string | undefined>(undefined);
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    emit("answer", undefined);
  },
);
function waehle(k: string): void {
  wahl.value = k;
  emit("answer", k);
}
</script>

<template>
  <div class="einordnen">
    <p class="ein-frage">{{ task.frage }}</p>
    <p class="ein-satz">
      {{ task.vor }}<strong class="ein-stelle">{{ task.stelle }}</strong
      >{{ task.nach }}
    </p>
    <div class="ein-wahl" role="group" :aria-label="task.frage">
      <button
        v-for="k in task.kategorien"
        :key="k"
        type="button"
        class="ein-knopf"
        :aria-pressed="wahl === k"
        @click="waehle(k)"
      >
        <span v-if="wahl === k" aria-hidden="true">➜ </span>{{ k }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.ein-satz {
  font-size: 1.2rem;
}
.ein-stelle {
  border: 2px solid var(--page-text);
  border-radius: 0.3rem;
  padding: 0 0.2rem;
}
.ein-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.ein-knopf {
  min-height: 44px;
  padding: 0.3rem 0.8rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.ein-knopf[aria-pressed="true"] {
  border-color: var(--page-accent);
  border-width: 3px;
}
.ein-knopf:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
</style>
