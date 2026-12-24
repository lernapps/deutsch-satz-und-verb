<!-- Textfaden: Bezugswort antippen oder Lücke füllen. Nichts ist vormarkiert außer dem Wort, nach dem gefragt wird. -->
<script setup lang="ts">
// Logik in Textfaden.ts.
import { computed, ref, watch } from "vue";
import { type Antwort, auftrag, generate, LUECKE } from "./Textfaden.ts";
import { t } from "./SatzKartenKern.ts";

const props = defineProps<{
  seed: number;
  modus: "bezug" | "wahl" | "luecken";
  aufgaben: {
    id: string;
    art?: string;
    text: string;
    angebote?: string[];
    loesung?: string;
    luecken?: { angebote: string[]; loesung: string; hinweis?: string }[];
    hinweis: string;
  }[];
  art?: string;
  runde?: number;
  texte: { id: string; text: string }[];
  checked?: boolean;
}>();
const emit = defineEmits<{ answer: [number | string | string[] | undefined] }>();

const task = computed(() => generate(props.seed, props));
const wahl = ref<Antwort | undefined>(undefined);
/** Modus luecken: je Lücke das gewählte Wort, "" ohne Wahl. */
const gefuellt = ref<string[]>([]);
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    gefuellt.value = [];
    emit("answer", undefined);
  },
);
function waehle(a: Antwort): void {
  wahl.value = a;
  emit("answer", a);
}
function fuelle(i: number, a: string): void {
  const neu = task.value.luecken.map((_, n) => (n === i ? a : (gefuellt.value[n] ?? "")));
  gefuellt.value = neu;
  // Gemeldet wird erst, wenn jede Lücke gefüllt ist.
  emit("answer", neu.every(Boolean) ? [...neu] : undefined);
}
</script>

<template>
  <div class="textfaden">
    <p class="tf-auftrag">{{ auftrag(task, props) }}</p>
    <div v-if="task.modus === 'bezug'" class="tf-text" role="group" :aria-label="t(props, 'tf.name.text')">
      <span v-for="(w, i) in task.woerter" :key="i" class="tf-einheit">
        {{ w.vor }}<strong v-if="w.marke" class="tf-marke">{{ w.wort }}</strong>
        <button v-else type="button" class="tf-wort" :aria-pressed="wahl === i" @click="waehle(i)">
          {{ w.wort }}</button
        >{{ w.nach }}
      </span>
    </div>
    <template v-else-if="task.modus === 'luecken'">
      <p class="tf-luecktext">
        <template v-for="(s, i) in task.stuecke" :key="i"
          ><template v-if="i > 0"
            >({{ i }}) <span class="tf-luecke">{{ gefuellt[i - 1] || LUECKE }}</span></template
          >{{ s }}</template
        >
      </p>
      <fieldset v-for="(l, i) in task.luecken" :key="i" class="tf-gruppe">
        <legend>{{ t(props, "tf.name.luecke", { nr: String(i + 1) }) }}</legend>
        <div class="tf-wahl">
          <button
            v-for="a in l.angebote"
            :key="a"
            type="button"
            class="tf-angebot"
            :aria-pressed="gefuellt[i] === a"
            @click="fuelle(i, a)"
          >
            <span v-if="gefuellt[i] === a" aria-hidden="true">➜ </span>{{ a }}
          </button>
        </div>
      </fieldset>
    </template>
    <template v-else>
      <p class="tf-luecktext">
        {{ task.vor }}<span class="tf-luecke">{{ wahl ?? LUECKE }}</span
        >{{ task.nach }}
      </p>
      <div class="tf-wahl" role="group" :aria-label="t(props, 'tf.name.angebote')">
        <button
          v-for="a in task.angebote"
          :key="a"
          type="button"
          class="tf-angebot"
          :aria-pressed="wahl === a"
          @click="waehle(a)"
        >
          <span v-if="wahl === a" aria-hidden="true">➜ </span>{{ a }}
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.tf-auftrag {
  font-weight: 700;
}
.tf-text {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.25rem;
  font-size: 1.15rem;
}
.tf-einheit {
  display: inline-flex;
  align-items: center;
}
.tf-marke {
  padding: 0 0.3rem;
  border: 3px double var(--page-text);
  border-radius: 0.3rem;
}
.tf-wort,
.tf-angebot {
  min-height: 44px;
  min-width: 2rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-surface);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.tf-wort {
  padding: 0 0.3rem;
}
.tf-angebot {
  padding: 0.3rem 0.8rem;
}
.tf-wort[aria-pressed="true"],
.tf-angebot[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  text-decoration: underline;
  font-weight: 700;
}
.tf-wort:focus-visible,
.tf-angebot:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.tf-luecktext {
  font-size: 1.15rem;
  line-height: 1.8;
}
.tf-luecke {
  display: inline-block;
  min-width: 4rem;
  padding: 0 0.4rem;
  border-bottom: 3px solid var(--page-text);
  text-align: center;
  font-weight: 700;
}
.tf-gruppe {
  min-width: 0;
  margin: 0 0 0.5rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
}
.tf-wahl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
</style>
