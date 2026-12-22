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
  '--worker-x': `${-142 * progress.value}px`,
  '--worker-y': `${77 * progress.value}px`,
}));
const stairAnchor = { x: 654, y: 603 };
const cord = computed(() => {
  const x = 889 - 142 * progress.value;
  const y = 429 + 77 * progress.value;
  const { x: ax, y: ay } = stairAnchor;
  // The spare length settles on the step as the worker comes closer.
  const slack = progress.value;
  return `M${ax} ${ay} c13 6 22 2 34 4
    C${ax + 77} ${ay + 16 + 12 * slack} ${x - 57 + 24 * slack} ${y + 117} ${x} ${y}
    m0 0 c7 2 11 7 9 15 s-9 8 -6 -1 q2 -5 -3 -14
    M${ax - 6} ${ay} q4 7 13 1 m-4 -3 l-3 7 m-2 -6 l-3 6
    q-6 6 -13 4 t-11 5`;
});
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
      <g v-if="fieldStep !== undefined" aria-hidden="true">
        <defs><pattern id="shrine-stone" patternUnits="userSpaceOnUse" width="1536" height="1024"><image href="/scenes/shrine-relit.jpg" x="465" y="0" width="1536" height="1024"/></pattern></defs>
        <path class="lintel" d="M794 314 H1070 L1066 422 L1040 437 L1003 421 L987 437 L962 423 L944 431 L907 416 L890 426 L868 412 L847 426 L801 418 Z" />
        <path class="fault" d="M798 329H1064 M936 318l-22 30 14 27-28 45 M1017 325l-22 45 12 27-18 37"/>
        <g v-if="fieldStep >= 0 && method === 'medicine'" class="stream">
          <path v-for="i in 3" :key="i" :transform="'translate(0 '+i*9+')'" d="M605 693 Q742 702 834 584 T949 539"/>
        </g>
        <path v-if="fieldStep >= 0 && method === 'guide'" class="pull" :d="fieldStep ? 'M324 510 Q554 598 732 590 L777 512' : 'M324 510 Q545 676 732 590 Q820 549 889 429'"/>
        <path v-if="fieldStep >= 0 && method === 'ward'" class="lift" d="M796 409 L823 380 L854 401 M802 420L827 397L854 414"/>
      </g>
      <g class="bracing-guardian" role="img" :aria-label="escaped ? '守祠妖修放下撑门的肩' : '守祠妖修在右侧用肩撑住断门'">
        <image href="/art/scene2d/shrine-guardian-brace-v1.webp" x="975" y="448" width="141" height="158" />
      </g>
      <g class="trapped-worker" role="img" :aria-label="escaped ? '药工已越过门槛，提着药篓到了祠外' : '药工仍在门内，循红绳朝石阶移动'" :style="workerTravel">
        <ellipse cx="894" cy="578" rx="30" ry="6" />
        <svg x="825" y="330" width="128" height="256" viewBox="627 0 627 1254">
          <image href="/art/scene2d/opening-people-v1.png" width="1254" height="1254" />
        </svg>
      </g>
      <g v-if="fieldStep === undefined || fieldStep < 0" aria-hidden="true">
        <ellipse class="cord-anchor" :cx="stairAnchor.x" :cy="stairAnchor.y" rx="7" ry="4" />
        <path class="guide-cord" :d="cord" />
        <path class="cord-weave" :d="cord" />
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
.guide-cord,.cord-weave,.cord-fiber { transition:d .36s ease-out; }
.guide-cord { stroke:#421e18; stroke-width:4.7; filter:drop-shadow(0 1.5px 1.2px #241510a6); }
.cord-weave { stroke:#9a4230; stroke-width:3.2; }
.cord-fiber { stroke:#df9060; stroke-width:1.25; stroke-dasharray:2 4 1 3 3 5; opacity:.72; transform:translateY(-.75px); }
.trapped-worker {
  transform:translate(var(--worker-x), var(--worker-y)); transition:transform .36s ease-out;
  filter:brightness(.86) drop-shadow(0 4px 4px #17170cb3);
}
.trapped-worker ellipse { fill:#141810; opacity:.43; filter:blur(3px); }
.threshold-lines .lintel { fill:url(#shrine-stone) #514c40;stroke:#342d25;stroke-width:6;filter:drop-shadow(0 6px 5px #130f08); }
.fault {stroke:#cca774;stroke-width:2}
[data-field] .bracing-guardian {transform:translate(-71px,-35px) scale(1.13)}
[data-field="-1"] .lintel,[data-field="-1"] .fault {animation:weight 2.9s ease-in-out infinite alternate}
[data-way="ward"]:is([data-field="0"],[data-field="1"]) :is(.lintel,.fault){transform:translateY(-28px);transition:transform .55s}
.stream path,.lift {stroke:#aefbef;stroke-width:5;stroke-dasharray:39 21 9 29;animation:run .85s linear infinite;filter:drop-shadow(0 0 7px #7ff)}
.lift {stroke:#ffdf8f;stroke-dasharray:none}
.pull {stroke:#b63825;stroke-width:6;filter:drop-shadow(0 2px 2px #2a160b);transition:d .4s}
@keyframes weight {to{transform:translateY(12px)}}
@keyframes run {to{stroke-dashoffset:-98}}
@media(prefers-reduced-motion:reduce) {
  .trapped-worker, .bracing-guardian, .guide-cord, .cord-weave, .cord-fiber { transition:none; }
  .shrine-threshold * { animation:none!important; transition:none!important; }
}
</style>
