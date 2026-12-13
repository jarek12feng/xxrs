<script setup lang="ts">
import { computed, useId } from "vue";
import type { CombatPhase } from "./sequence";
import type { comboFor } from "./combo";

const props = defineProps<{ kind: NonNullable<ReturnType<typeof comboFor>>; phase: CombatPhase }>();
const guarded = computed(() => ["breath","sheltered","counter"].includes(props.kind));
const ink = useId();
</script>

<template>
  <div class="cast-space link" :data-combo="kind" :data-phase="phase" aria-hidden="true">
    <svg viewBox="0 0 600 280" preserveAspectRatio="none">
      <defs>
        <linearGradient :id="ink">
          <stop stop-color="currentColor" stop-opacity="0" />
          <stop offset=".48" stop-color="currentColor" stop-opacity=".85" />
          <stop offset=".78" stop-color="#fffad7" />
          <stop offset="1" stop-color="currentColor" />
        </linearGradient>
      </defs>
      <!-- A guarded turn folds in towards the caster. A read marks the opening ahead. -->
      <g v-if="phase === 'approach'" class="gather">
        <g v-if="guarded">
          <path d="M42 53Q211 102 70 213Q176 106 42 53ZM30 198Q156 196 131 70Q174 177 30 198Z"/>
          <path class="hair" d="M64 62Q211 145 46 212M17 195Q87 202 123 154"/>
          <path class="glint" d="M115 131l7-30 4 28 33 4-34 5-5 26-5-25-23-5Z"/>
        </g>
        <g v-else>
          <path d="M417 91Q538 193 606 162Q547 210 417 91ZM424 183Q484 170 571 86Q503 172 424 183Z"/>
          <path class="glint" d="M510 149l6-42 5 42 32 3-32 5-7 28-3-28-31-3Z"/>
        </g>
      </g>
      <g v-else-if="phase === 'strike'" class="release">
        <g :fill="'url(#'+ink+')'">
          <template v-if="guarded">
            <path d="M10 173C200 246 307 66 573 151C316 105 198 257 10 173Z"/>
            <path d="M20 106C168 29 242 235 558 149C224 260 195 46 20 106Z" opacity=".68"/>
            <path class="hair" d="M85 90C176 66 367 230 530 132M126 203C264 189 358 74 514 128"/>
          </template>
          <template v-else>
            <path d="M12 205Q284 107 574 150Q278 131 12 205Z"/>
            <path d="M56 54Q298 211 566 148Q281 235 56 54Z" opacity=".64"/>
            <path class="hair" d="M8 190Q235 102 475 134M139 112Q330 211 550 142"/>
          </template>
          <path class="edge" d="M34 151L391 143L451 139L424 144L581 150L492 156L522 160L375 154Z"/>
        </g>
        <path v-if="kind === 'breath'" class="blade" d="M459 49Q620 148 459 241Q570 147 459 49ZM474 34Q657 138 510 221Q637 137 474 34Z"/>
      </g>
      <g v-else class="afterglow" :fill="'url(#'+ink+')'">
        <path d="M85 180Q359 86 577 150Q369 108 85 180ZM211 153Q374 203 560 151Q407 213 211 153Z"/>
        <path class="glint" d="M301 130l25-3-7 3ZM454 157l38 4-32 2ZM366 157l29 2-14 2ZM480 134l19-2-8 4Z"/>
      </g>
    </svg>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.link { color:#ffbd61; }
[data-combo="sheltered"],[data-combo="released"] { color:#84cfff; }
[data-combo="breath"],[data-combo="counter"] { color:#69f3da; }
[data-combo="counter"],[data-combo="opening"] { opacity:.72; }
svg { width:100%; height:100%; overflow:visible; fill:currentColor; filter:drop-shadow(0 1px 2px #09232c90) drop-shadow(0 0 5px currentColor); }
.hair { fill:none; stroke:currentColor; stroke-width:1.5; }
.edge,.glint { fill:#fffee7; }
.blade { fill:#edffff; }
@media(prefers-reduced-motion:no-preference) {
  .gather { transform-origin:22% 54%; animation:fold var(--beat-time) ease-out both; }
  :is([data-combo="opening"],[data-combo="released"],[data-combo="pursuit"]) .gather { transform-origin:86% 54%; }
  .release { animation:unfurl var(--beat-time) cubic-bezier(.24,.62,.42,1) both; }
  .blade { animation:cut var(--beat-time) ease-out both; }
  .afterglow { animation:scatter var(--impact-time) ease-out both; }
  @keyframes fold {
    from { opacity:0; transform:scale(1.45) rotate(-28deg); }
    52% { opacity:1; }
    to { opacity:.9; transform:scale(.76) rotate(8deg); }
  }
  @keyframes unfurl {
    from { clip-path:inset(-15% 94% -15% 0); }
    67% { clip-path:inset(-15% 1% -15% 0); }
    to { clip-path:inset(-15% -8% -15% 42%); }
  }
  @keyframes cut { from { translate:-50% 0; } to { translate:3% 0; } }
  @keyframes scatter {
    from { opacity:.86; clip-path:inset(0); }
    58%,100% { opacity:0; clip-path:inset(0 0 0 98%); }
  }
}
</style>
