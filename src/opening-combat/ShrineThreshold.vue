<script setup lang="ts">
import { computed } from 'vue';
import type { Move } from '../combat';
import type { CombatBeat } from '../scene2d/combat/sequence';

const props = defineProps<{
  tell: Move;
  remaining: number;
  maximum: number;
  beat?: CombatBeat | null;
  outcome?: 'escaped' | 'blocked' | 'withdrawn';
}>();
const preparing = computed(() => props.beat?.phase === 'approach' || props.beat?.phase === 'strike');
const visibleTell = computed(() => props.beat && props.beat.phase !== 'return' ? props.beat.incomingTell ?? props.tell : props.tell);
const visibleOutcome = computed(() => preparing.value ? undefined : props.outcome);
const escaped = computed(() => visibleOutcome.value === 'escaped');
const move = computed(() => props.beat?.snapshot.effect);
const progress = computed(() => {
  const remaining = props.remaining + (preparing.value ? props.beat?.enemyLost ?? 0 : 0);
  return escaped.value ? 1 : Math.min(.76, 1 - remaining / props.maximum);
});
const workerTravel = computed(() => ({
  '--worker-x': `${-142 * progress.value}px`,
  '--worker-y': `${77 * progress.value}px`,
}));
const stairAnchor = { x: 654, y: 603 };
const cord = computed(() => {
  const x = escaped.value ? 823 : 892 - 142 * progress.value;
  const y = escaped.value ? 621 : 428 + 77 * progress.value;
  const midX = (stairAnchor.x + x) / 2;
  const midY = escaped.value ? 631 : (stairAnchor.y + y) / 2 + 37;
  return `M${stairAnchor.x} ${stairAnchor.y} C${stairAnchor.x + 27} ${stairAnchor.y + 9} ${midX - 19} ${midY + 13} ${midX} ${midY} Q${x - 28} ${y + 37} ${x} ${y}`;
});
</script>

<template>
  <div class="shrine-threshold" :data-current="tell" :data-visible-tell="visibleTell" :data-rescue="visibleOutcome" :data-phase="beat?.phase || 'ready'" :data-response="move">
    <!-- Match the center-cover crop used by the opening scene backdrop. -->
    <svg class="threshold-lines" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
      <foreignObject v-if="!escaped || beat?.phase === 'impact'" class="ward-active" x="801" y="289" width="246" height="330" aria-hidden="true">
        <div class="doorway-ward">
          <template v-if="!escaped">
            <span class="ward-falling" />
            <span class="ward-crossing" />
            <span class="ward-exposed" />
          </template>
          <span v-if="beat?.phase === 'impact'" class="ward-response" :class="move" :data-answered="move === beat.incomingTell ? '' : undefined" />
        </div>
      </foreignObject>
      <g class="bracing-guardian" role="img" :aria-label="escaped ? '守祠妖修放下撑门的肩' : '守祠妖修在右侧用肩撑住断门'">
        <image href="/art/scene2d/shrine-guardian-brace-v1.webp" x="975" y="448" width="141" height="158" />
      </g>
      <g class="trapped-worker" role="img" :aria-label="escaped ? '药工已越过门槛，提着药篓到了祠外' : '药工仍在门内，循红绳朝石阶移动'" :style="workerTravel">
        <ellipse cx="894" cy="578" rx="30" ry="6" />
        <svg x="825" y="330" width="128" height="256" viewBox="627 0 627 1254">
          <image href="/art/scene2d/opening-people-v1.png" width="1254" height="1254" />
        </svg>
      </g>
      <g aria-hidden="true">
        <ellipse class="cord-anchor" :cx="stairAnchor.x" :cy="stairAnchor.y" rx="7" ry="4" />
        <path class="guide-cord" :d="cord" />
        <path class="cord-fiber" :d="cord" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.shrine-threshold { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
.threshold-lines { display:block; width:100%; height:100%; }
.threshold-lines path { fill:none; stroke-linejoin:round; stroke-linecap:round; }
.doorway-ward { position:relative; width:100%; height:100%; overflow:hidden; }
.doorway-ward > span { position:absolute; inset:0; display:none; }
[data-visible-tell="guard"] .ward-falling,
[data-visible-tell="discern"] .ward-crossing,
[data-visible-tell="strike"] .ward-exposed { display:block; }
.ward-falling {
  background:
    radial-gradient(ellipse 56% 48% at 50% 18%, #f8c68061, #c7864828 58%, transparent 94%),
    radial-gradient(ellipse 44% 50% at 52% 57%, #dfac573b, transparent 98%),
    radial-gradient(ellipse 47% 13% at 50% 93%, #f3b96288, transparent 95%);
}
.ward-crossing::before,.ward-crossing::after {
  position:absolute;
  inset:10% -18%;
  transform:rotate(-31deg);
  background:radial-gradient(ellipse 55% 14%, #b4e9dd83, #7db8b336 52%, transparent 96%);
  content:"";
}
.ward-crossing::after {
  transform:translateY(-13%) rotate(26deg);
  background:radial-gradient(ellipse 55% 15%, #9da79a4a, transparent 95%);
}
.ward-exposed {
  background:
    radial-gradient(ellipse 29% 11% at 48% 90%, #f7d39e9e, #c888533d 64%, transparent 97%),
    radial-gradient(ellipse 49% 15% at 50% 94%, #b1774933, transparent 90%);
}
.doorway-ward > .ward-response { display:block; opacity:.52; animation:ward-bloom .3s ease-out both; }
.ward-response[data-answered] { opacity:1; }
.ward-response.guard { background:radial-gradient(ellipse 14% 43% at 9% 35%, #fff0c0de, #e9b26355 48%, transparent 90%); }
.ward-response.discern { background:radial-gradient(ellipse 29% 17% at 78% 36%, #c6ffeed2, #8fc8b335 58%, transparent 95%); }
.ward-response.strike { background:radial-gradient(ellipse 31% 12% at 51% 89%, #ffe6b8e6, #d29a5944 62%, transparent 95%); }
@keyframes ward-bloom { from { filter:brightness(1.2); } to { filter:brightness(.45); } }
.bracing-guardian {
  filter:brightness(.9) drop-shadow(-2px 4px 4px #191c16);
  transform-origin:1040px 607px; transition:transform .3s ease-out;
}
[data-rescue="escaped"] .bracing-guardian { transform:translate(12px, 3px) rotate(7deg); }
.cord-anchor { fill:#272a24; stroke:#9b8764; stroke-width:1.5; rotate:-18deg; transform-box:fill-box; transform-origin:center; }
.guide-cord,.cord-fiber { transition:d .36s ease-out; }
.guide-cord { stroke:#733b2d; stroke-width:4.5; filter:drop-shadow(0 1px 1px #211b16); }
.cord-fiber { stroke:#ba7056; stroke-width:1.6; }
.trapped-worker {
  transform:translate(var(--worker-x), var(--worker-y)); transition:transform .36s ease-out;
  filter:brightness(.86) drop-shadow(0 4px 4px #17170cb3);
}
.trapped-worker ellipse { fill:#141810; opacity:.43; filter:blur(3px); }
@media(prefers-reduced-motion:reduce) {
  .trapped-worker, .bracing-guardian, .guide-cord, .cord-fiber { transition:none; }
  .ward-response { animation:none; }
}
</style>
