<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import ShrineThreshold from "../opening-combat/ShrineThreshold.vue";
import type { Adventure } from "../adventure";

defineProps<{
  step: number;
  method: Exclude<Adventure["method"], "none">;
  caption: string;
}>();
defineEmits<{ skip: [] }>();
const screen = ref<HTMLDialogElement>();
onMounted(() => screen.value?.showModal());
onBeforeUnmount(() => screen.value?.close());

const action = {
  guide: "陆迟在外阶攥紧绳头，向门里喊话",
  medicine: "你捻开药包，把甜叶揉碎在门缝前",
  ward: "你屈膝沉肩，抵住往下压的石门",
};
</script>

<template>
  <dialog ref="screen" @cancel.prevent="$emit('skip')" class="shrine-rescue" aria-label="山祠救人" :data-shot="step">
    <!-- Start loading the chosen intervention and the exit while we hold on the door. -->
    <ShrineThreshold v-if="step === 0" close-up :method="method" tell="guard" :remaining="1" :maximum="1" />
    <img v-show="step === 1" class="intervention" :class="method" :alt="action[method]"
      :src="'/art/scene2d/shrine-' + method + '-v2.webp'" />
    <svg v-show="step === 2" class="departure" viewBox="220 395 990 460" preserveAspectRatio="xMidYMid slice"
      role="img" aria-label="药工的手臂搭在你肩上，你扶着他走下外阶">
      <image href="/scenes/shrine-relit.jpg" width="1536" height="1024" />
      <image href="/art/old-friends/lintel.webp" x="780" y="342" width="302" height="92" preserveAspectRatio="none" />
      <g class="pair">
        <ellipse cx="706" cy="721" rx="107" ry="12" fill="#110e08" opacity=".56" style="filter:blur(6px)" />
        <image href="/art/scene2d/shrine-support-v2.webp" x="563" y="446" width="286" height="286" />
      </g>
    </svg>
    <div class="shade"></div>
    <p role="status">{{ caption }}</p>
    <button type="button" @click="$emit('skip')">跳过</button>
  </dialog>
</template>

<style scoped>
.shrine-rescue {
  position:fixed; inset:0; margin:0; padding:0; border:0; width:100%; height:100%;
  max-height:none; max-width:none; isolation:isolate; overflow:hidden;
  color:#fff2d5; background:#16170f;
}
.shrine-rescue::backdrop {background:#14170e}
.intervention,.departure {position:absolute; inset:0; display:block; width:100%; height:100%; object-fit:cover}
.intervention {object-position:40% 40%}
.intervention.guide {object-position:34% 37%}
.pair {filter:drop-shadow(1px 3px 3px #25170666)}
.shade {
  position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(#0e100a42,transparent 15% 68%,#0c0d09da),radial-gradient(ellipse,transparent 46%,#120f095c);
}
p {
  position:absolute; margin:0; inset:auto 5% 5%; text-align:center;
  font:600 clamp(16px,1.65vw,29px)/1.55 'Songti SC','SimSun',serif; letter-spacing:.05em;
  text-shadow:0 2px 3px #110b04,0 0 13px #090600; text-wrap:balance;
}
button {position:absolute; right:2%; top:3%; background:#0b1f1b99; color:inherit; padding:.32em .9em; border:1px solid #e9d9af6b}
@media (prefers-reduced-motion:no-preference) {
  [data-shot="1"] .intervention {animation:cut-in 2.1s ease-out both}
  [data-shot="2"] .departure {transform-origin:50% 38%; animation:follow 2.35s ease-out both}
  @keyframes cut-in { to {scale:1.055} }
  @keyframes follow { from {scale:1.125} }
}
</style>
