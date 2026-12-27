<script setup lang="ts">
import { computed, useId } from "vue";
import type { Shadow } from "../../field-signs/shadow-record";
import type { CombatBeat } from "./sequence";

const props = defineProps<{
  beat?: CombatBeat;
  arrayTarget?: boolean;
  realmLead?: number;
  shadow?: Shadow;
  turn?: number;
}>();
const ink = useId();
const kind = computed(() => {
  if (props.shadow) return "shadow";
  const b = props.beat;
  if (!b || (b.phase !== "impact" && b.phase !== "return") || !b.enemyLost) return;
  const s = b.snapshot;
  if (s.fieldwork || s.enemy !== 0 || s.player <= 0) return;
  // Only dissolve known creatures and formations. A person, even one using an array, steps back.
  if (props.arrayTarget || /golem|corridor-guardian|platform-guardian|spirit-array/.test(s.enemyImage ?? "") ||
      (!s.enemyImage && /^(rescue(-\d+)?|steady|estate|snow|application|culmination)$/.test(s.id))) return "stone";
  if (/bestiary\/(wind|echo|pearl|root)|badger|marten|python|serpent|frost-antler-deer|darkscale-salamander/.test(s.enemyImage ?? "")) return "beast";
  return "retreat";
});
const crush = computed(() => {
  if ((props.realmLead ?? 0) <= 0) return false;
  if (props.shadow) return props.turn === 1;
  const b = props.beat;
  return b?.snapshot.turn === 1 && (b.snapshot.enemyMax === undefined || b.enemyLost === b.snapshot.enemyMax);
});
</script>

<template>
  <div v-if="kind" :data-combat-finish="kind" :data-overwhelm="crush || undefined" aria-hidden="true">
    <svg viewBox="-120 -115 240 230" preserveAspectRatio="none">
      <defs>
        <linearGradient :id="ink" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="currentColor" stop-opacity="0"/>
          <stop offset=".86" stop-color="currentColor" stop-opacity=".26"/>
          <stop offset="1" stop-color="#fffecc" stop-opacity=".62"/>
        </linearGradient>
      </defs>
      <!-- A higher realm bears down in one movement. The outer ring reaches the ground first. -->
      <g v-if="crush" class="weight">
        <g class="seal" fill="none" stroke="currentColor">
          <path :fill="'url(#'+ink+')'" stroke="none"
            d="M-117 -194L-110 1L-88 9L-90 -141L-94 -79L-97 -170Z M-77 -158L-75 13L-33 20L-25 -235L-44 -113L-48 -181L-58 -92Z
               M-16 19L-6 -192L17 -155L12 19Z M28 18L23 -221L51 -98L62 -190L78 12Z M86 9L96 -149L112 -174L109 0Z"/>
          <ellipse rx="113" ry="23" stroke-width="3"/>
          <ellipse rx="99" ry="19" stroke="#fffde0" stroke-width="4" stroke-dasharray="43 9 10 4"/>
          <ellipse rx="82" ry="14" stroke-width="2"/>
          <path stroke-width="3" d="M-108 -4V-17L-104 -19V-26M108 -4V-17L104 -19V-26
            M-71 12V-9L-74 -11V-30M71 12V-9L74 -11V-30M-28 16V-22M28 16V-22"/>
          <path fill="#ffffdf" d="M0 -49L6 0L0 25L-6 0ZM-95 -44L-90 -2L-95 8L-99 -2ZM95 -44L90 -2L95 8L99 -2Z"/>
        </g>
        <path class="break" fill="#fff7cd" d="M-5 82L-65 76L-106 55L-87 74L-172 62L-119 81L-146 84L-70 91Z
          M8 88L64 78L132 46L107 69L177 57L143 73L155 73L92 88Z"/>
      </g>
      <g v-if="kind === 'retreat'" class="dust">
        <path d="M-49 101Q5 100 26 95Q-10 90 -16 71Q7 89 57 84L38 93L101 89Q82 108 -49 101Z"/>
        <path fill="#fff8d8" d="M-83 107Q-3 91 69 99Q-9 99 -83 107Z M37 107Q97 99 119 88Q103 105 37 107Z
          M-30 85L-46 77L-38 83Z M79 87L99 69L91 83Z M90 93L123 82L114 88Z"/>
      </g>
      <g v-else>
        <path v-if="kind === 'stone'" class="fracture" fill="none" stroke="#fffbcd" stroke-width="3"
          d="M-12 -87L-29 -51L2 -35L-6 -8L26 14L13 43L32 96M-6 -8L-37 7L-42 32L-89 55M26 14L59 -21L59 -42L79 -55"/>
        <g v-for="n in 15" :key="n" :transform="'translate(' + ((n * 37) % 97 - 47) + ' ' + ((n * 51) % 145 - 58) + ')'">
          <g class="shard" :style="{ '--dx': ((n * 13) % 41 - 12) + '%', '--dy': -(n % 5 * 7 + 23) + '%' }">
            <g :transform="'rotate(' + (n * 49) + ')scale(' + (.3 + n % 4 * .23) + ')'">
              <path v-if="kind === 'stone'" d="M-7 1L-2 -13L8 -5L7 2L-1 9Z"/>
              <path v-else d="M-9 9Q-1 4 0 -6L13 -13Q8 5 -9 9Z"/>
              <path fill="#ffffdf" d="M-5 4L2 -6L8 -8Z"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
[data-combat-finish] {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: #ffcf86;
  --end: var(--impact-time, 520ms);
}
[data-combat-finish="beast"] { color: #81e2d7; }
[data-combat-finish="shadow"] { color: #a7eaff; }
svg { width: 100%; height: 100%; fill: currentColor; overflow: visible; filter: drop-shadow(0 1px 3px #21302a); }
.weight { color: #ffd05d; filter: drop-shadow(0 0 4px #f4a543); }
@media (prefers-reduced-motion: reduce) {
  [data-combat-finish] { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .weight { animation: subside var(--end) ease-in both; }
  .seal { animation: fall var(--end) cubic-bezier(.58,.06,.79,.82) both; }
  .break { transform-origin: 50% 86%; animation: spread var(--end) ease-out both; }
  .shard { animation: disperse var(--end) ease-out both; }
  .dust { animation: skid var(--end) ease-out both; }
  .fracture { animation: crack var(--end) linear both; }
  @keyframes subside { 0%, 75% {opacity:1} to {opacity:0} }
  @keyframes fall {
    from { translate: 0 -31%; scale: 1.14 1; }
    40%, to { translate: 0 36%; scale: 1 .58; }
  }
  @keyframes spread {
    0%, 35% { opacity: 0; scale: .3 .2; }
    55% { opacity: 1; }
    to { opacity: 0; scale: 1.15 1; }
  }
  @keyframes disperse {
    0%, 22% { opacity: 0; translate: 0 0; }
    36% { opacity: 1; }
    65% { opacity: .86; }
    to { opacity: 0; translate: var(--dx) var(--dy); }
  }
  @keyframes skid {
    0%, 24% { opacity: 0; translate: -14% 2%; }
    56% { opacity: .87; }
    to { opacity: 0; translate: 21% -4%; }
  }
  @keyframes crack {
    0%, 19% { opacity: 0; clip-path: inset(50% 0); }
    41% { opacity: 1; clip-path: inset(0); }
    84%, to { opacity: 0; }
  }
}
</style>

<style>
/* Move only the actor, never the anchored damage, name, or a rival's dialogue. */
.combat-field .combat-enemy[data-defeated] > img { opacity: .28; translate: 10% 2%; }
@media (prefers-reduced-motion: no-preference) {
  .combat-field[data-phase] > .combat-enemy:has(> [data-combat-finish]) > img:not([hidden]) {
    animation: disperse-foe var(--impact-time) ease-out both;
  }
  .combat-field[data-phase] > .combat-enemy:has(> [data-combat-finish="retreat"]) > img:not([hidden]) {
    animation-name: retreat-foe;
  }
  @keyframes retreat-foe {
    0%, 9% { translate: 0 0; rotate: 0deg; }
    38% { translate: 18% -2%; rotate: 10deg; }
    67% { translate: 16% 3%; rotate: -4deg; opacity: .8; }
    to { translate: 10% 2%; rotate: 0deg; opacity: .28; }
  }
  @keyframes disperse-foe {
    0%, 9% { translate: 0 0; }
    36% { translate: 12% -2%; rotate: 8deg; filter: brightness(1.45); }
    77%, to { translate: 10% 2%; rotate: 0deg; opacity: .28; filter: saturate(.36); }
  }
}
</style>
