<script setup lang="ts">
import type { FerryPhase } from "./ferry-entrance";
defineProps<{ phase: FerryPhase; manual: boolean }>();
const emit = defineEmits<{ advance: [] }>();
</script>

<template>
  <div class="ferry-exchange">
    <img class="boatman" :class="{ answering: phase === 'answer' }"
      src="/art/foundation-journey/frontier-boatman.webp" alt="船头执篙的船家" draggable="false" />
    <img v-if="manual" class="quay-guide" src="/art/characters/luchi.webp" alt="岸边的背剑青年" draggable="false" />
    <p v-if="phase === 'call'" class="ferry-call" role="status">
      <strong>背剑青年</strong>船家！今儿可见着我爹了？
    </p>
    <p v-else-if="phase === 'answer'" class="ferry-answer" role="status">
      <strong>船家</strong>没见着！倒是上游漂来只药篓，喏，我捞上岸了。
    </p>
    <p v-else-if="phase === 'notice'" class="ferry-notice" role="status">
      <strong>背剑青年</strong>那块布……在发光？
    </p>
    <button v-if="manual" type="button" @click="emit('advance')">
      {{ phase === 'call' ? '听船家回话' : '看向岸边' }}
    </button>
  </div>
</template>

<style scoped>
.ferry-exchange {
  position:absolute; inset:0; pointer-events:none; container-type:size;
}
.quay-guide {
  position:absolute; left:38%; bottom:40%; transform:translateX(-50%);
  height:min(14.6cqw,23.1cqh); width:auto;
}
button {
  position:absolute; left:42%; top:61%; min-height:44px; padding:8px 16px;
  color:#fff3d2; border:1px solid #cbb483; background:#142822f2; pointer-events:auto;
}
/* Match the centered cover crop of the 1920 × 1080 ferry. The slanted
   lower edge hides the boatman's boots behind the bow rail. */
.boatman, .ferry-answer {
  --art-width:max(100cqw,177.778cqh);
  --bow-x:calc(50% - var(--art-width) * .177);
  --deck:calc(50% - var(--art-width) * .012);
}
.boatman {
  position:absolute; left:var(--bow-x); bottom:var(--deck);
  height:calc(var(--art-width) * .105); width:auto;
  transform:translateX(-50%); transform-origin:50% 90%;
  clip-path:polygon(0 0,100% 0,100% 75%,67% 87%,47% 92%,0 94%);
  filter:brightness(.89) saturate(.85);
}
/* Lu stands at (38%, 60%) beside the boat, at .78 of his full height. */
p {
  position:absolute; left:38%; bottom:calc(40% + min(14.6cqw,23.1cqh) + 12px);
  transform:translateX(-15%); max-width:min(23em,55%); box-sizing:border-box;
  margin:0; padding:7px 14px; color:#fff3d2; font-size:clamp(15px,1.25vw,20px); line-height:1.55;
  background:#142822f2; border:1px solid #cbb48394; border-radius:6px;
}
strong { margin-right:.8em; color:#eac684; }
p::after {
  content:""; position:absolute; top:100%; left:15%; transform:translateX(-50%);
  border:7px solid transparent; border-top-color:#142822f2;
}
.ferry-answer {
  left:var(--bow-x); bottom:calc(var(--deck) + var(--art-width) * .105 + 8px);
  transform:translateX(-60%); max-width:min(20em,45%);
}
.ferry-answer::after { left:60%; }
@media (prefers-reduced-motion:no-preference) {
  .answering { animation:shake .65s ease-in-out; }
  @keyframes shake {
    30% { transform:translateX(-50%) rotate(-3deg) }
    70% { transform:translateX(-50%) rotate(1deg) }
  }
}
@media (max-aspect-ratio: 4/3) {
  .ferry-answer { left:12px; transform:none; max-width:72%; }
  .ferry-answer::after { left:18%; }
}
</style>
