<script setup lang="ts">
import { computed } from 'vue';
import type { Move } from '../combat';
import type { CombatBeat } from '../scene2d/combat/sequence';

const props = defineProps<{
  fieldStep?: number;
  method?: string;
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
  if (props.fieldStep !== undefined) return props.fieldStep === 1 ? .87 : 0;
  const remaining = props.remaining + (preparing.value ? props.beat?.enemyLost ?? 0 : 0);
  return escaped.value ? 1 : Math.min(.76, 1 - remaining / props.maximum);
});
const workerTravel = computed(() => ({
  '--worker-x': `${-165 * progress.value}px`,
  '--worker-y': `${51 * progress.value}px`,
}));
const pose = computed(() => escaped.value ? 'free' : progress.value >= .45 ? 'step'
  : props.method === 'guide' || progress.value > 0 ? 'grip' : 'crouch');
</script>

<template>
  <div class="shrine-threshold" :data-field="fieldStep" :data-way="method" :data-current="tell" :data-visible-tell="visibleTell" :data-rescue="visibleOutcome" :data-phase="beat?.phase || 'ready'" :data-response="move">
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
      <image class="lintel" href="/art/old-friends/lintel.webp" x="791" y="324" width="269" height="105" preserveAspectRatio="none" />
      <g class="bracing-guardian" role="img" :aria-label="escaped ? '守祠妖修放下撑门的肩' : '守祠妖修在右侧用肩撑住断门'">
        <image href="/art/scene2d/shrine-guardian-brace-v1.webp" x="902" y="405" width="177" height="199" />
      </g>
      <g class="trapped-worker" role="img" :data-pose="pose" :aria-label="escaped ? '药工已越过门槛，在祠外弯腰喘息' : '药工仍在门内，低身避开断门'" :style="workerTravel">
        <ellipse cx="858" cy="617" rx="38" ry="6" />
        <image :href="'/art/old-friends/worker-' + pose + '.webp'" :x="pose==='step' ? 785 : 801" :y="pose==='step' || pose==='free' ? 463 : 493" :width="pose==='step' ? 146 : 114" :height="pose==='step' || pose==='free' ? 156 : 126" preserveAspectRatio="xMidYMax meet" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.shrine-threshold { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
.threshold-lines { display:block; width:100%; height:100%; }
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
  background:radial-gradient(ellipse 55% 14%, #e8c58c67, #b8946e32 52%, transparent 96%);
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
.ward-response.discern { background:radial-gradient(ellipse 29% 17% at 78% 36%, #f4dfb8ab, #c49f7535 58%, transparent 95%); }
.ward-response.strike { background:radial-gradient(ellipse 31% 12% at 51% 89%, #ffe6b8e6, #d29a5944 62%, transparent 95%); }
@keyframes ward-bloom { from { filter:brightness(1.2); } to { filter:brightness(.45); } }
.bracing-guardian {
  filter:brightness(.9) drop-shadow(-2px 4px 4px #191c16);
  transform-origin:996px 577px; transition:transform .3s ease-out;
}
[data-rescue="escaped"] .bracing-guardian { transform:translate(12px, 3px) rotate(7deg); }
.trapped-worker {
  transform:translate(var(--worker-x), var(--worker-y)); transition:transform .36s ease-out;
  filter:brightness(.86) drop-shadow(0 4px 4px #17170cb3);
}
.trapped-worker ellipse { fill:#141810; opacity:.43; filter:blur(3px); }
.lintel { filter:brightness(.84) drop-shadow(0 6px 5px #130f08); transition:transform .55s; }
[data-field="-1"] .lintel { animation:weight 2.9s ease-in-out infinite alternate; }
[data-way="ward"]:is([data-field="0"],[data-field="1"]) .lintel, [data-rescue="escaped"] .lintel { transform:translateY(-18px); }
@keyframes weight { to { transform:translateY(6px); } }
@media(prefers-reduced-motion:reduce) {
  .shrine-threshold * { animation:none!important; transition:none!important; }
}
</style>
