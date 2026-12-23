<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { State, Intent } from '../core';
import { chronicleFacts, type Fact } from './content';
import { homeMemory, homeYears } from './home-years';
import { pearGateMemory, proofGate } from './reflection';
import { reflectionMoments } from './reflection-lines';

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const proof = computed(() => proofGate(props.game));
const memory = computed(() => {
  const next = proof.value.next;
  if (!next) return '';
  const scene = homeMemory(props.game, next);
  if (!scene) return chronicleFacts[next.fact][2];
  return scene.detail + ' ' + (pearGateMemory(props.game) || homeYears(props.game).now);
});
const heading = ref<HTMLElement>();
const intention = {
  stay: '留在此岸，落款立传。',
  teach: '走一遍天门，把走过的路带回人间。',
  ascend: '三关若都过得去，就沿石阶往门外走。',
};
function answer(fact: Fact, keep: boolean) {
  const moment = proof.value.byIntent ? reflectionMoments[fact] : undefined;
  if (moment) return keep ? moment.keep : moment.entrust;
  return keep ? '这一笔，我仍认' : '这一笔，留在人间';
}
const answered = computed(() => proof.value.images.flatMap(({ fact }) => {
  const keep = props.game.proofChronicle?.reflections?.[fact];
  return keep === undefined ? [] : [{ fact, label: chronicleFacts[fact][0], response: answer(fact, keep) }];
}));
const reason = computed(() => {
  const { direction, byIntent, reason } = proof.value;
  if (!direction || !byIntent) return '';
  if (reason) return `你把这一页压在案上。「${answer(reason.fact, true)}。」`;
  return '旧物各有去处。你把最后一页折好，抬眼看门外的光。';
});
const nextCommitment = computed(() => proof.value.next && reflectionMoments[proof.value.next.fact]?.commitment);
watch(() => proof.value.next?.fact, () => {
  heading.value?.focus({ preventScroll: true });
  // This runs after the saved answer appears. Keep the next two choices in
  // sight when the player used the inspector scrollbar to review older pages.
  const inspector = heading.value?.closest<HTMLElement>('.narrative-inspector');
  if (inspector) inspector.scrollTop = 0;
}, { flush: 'post' });
function choose(keep: boolean) {
  if (props.busy || !proof.value.next) return;
  emit('act', { type: 'proofChronicle', action: { kind: 'reflect', fact: proof.value.next.fact, keep } });
}
</script>

<template>
  <section v-if="proof.images.length" class="heart-images" aria-label="天门心象">
    <div v-if="proof.next" :key="proof.next.fact" class="heart-page">
      <div class="heart-heading">
        <h3 ref="heading" tabindex="-1">{{ chronicleFacts[proof.next.fact][0] }}</h3>
        <small>心象 {{ answered.length + 1 }} / {{ proof.images.length }}</small>
      </div>
      <p class="heart-memory">{{ memory }}</p>
      <div class="heart-options">
        <button :disabled="busy" @click="choose(true)">{{ answer(proof.next.fact, true) }}</button>
        <button :disabled="busy" @click="choose(false)">{{ answer(proof.next.fact, false) }}</button>
      </div>
      <small v-if="proof.byIntent && nextCommitment" class="heart-rule">{{ nextCommitment === 'stay' ? '应下亲守，便留在此岸。' : '应下亲传，若无须留界亲守，过门后也会循索回来。' }}</small>
    </div>
    <div v-else-if="proof.direction" key="settled" class="heart-page heart-result">
      <h3 ref="heading" tabindex="-1">{{ intention[proof.direction] }}</h3>
      <p v-if="reason">{{ reason }}</p>
    </div>
    <details class="heart-account">
      <summary>回看答复与去留</summary>
      <p v-if="proof.byIntent">有一件答应亲手照看的事，便留在此岸。若只想亲传所学，走过三关也循归索回来。旧事都已托付妥当，才走向门外。三关失手也须归来。</p>
      <p v-else>一笔都未带走，便留界。只留一笔在人间或全数认下，可以求飞升。其余心象归作传法的手稿。叩门失手也须循归索回人间。</p>
      <dl v-if="answered.length">
        <template v-for="entry in answered" :key="entry.fact">
          <dt>{{ entry.label }}</dt><dd>{{ entry.response }}</dd>
        </template>
      </dl>
    </details>
  </section>
</template>

<style scoped>
.heart-images { padding-bottom: 10px; border-bottom: 1px solid #a48e5c66; }
.heart-page { animation: open-page 180ms ease-out both; }
.heart-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; }
h3 { margin: 0; color: #f3e3bb; }
h3:focus:not(:focus-visible) { outline: none; }
.heart-heading small { color: #d8c694; }
.heart-memory { margin-block: 7px 10px; padding-left: 9px; border-left: 2px solid #b29e6d; line-height: 1.65; }
.heart-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 8px; }
.heart-options button { min-height: 44px; white-space: normal; overflow-wrap: anywhere; text-align: left; }
.heart-rule { display: block; margin-top: 6px; color: #d8c694; }
.heart-account { margin-top: 8px; }
summary { cursor: pointer; }
dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 6px 10px; }
dt { color: #d8c694; }
dd { margin: 0; }
.heart-result p { margin-bottom: 0; }
@keyframes open-page { from { opacity: .7; } to { opacity: 1; } }
@media (max-width: 430px) { .heart-options { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .heart-page { animation: none; } }
</style>
