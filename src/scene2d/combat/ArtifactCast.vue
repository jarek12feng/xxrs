<script setup lang="ts">
import type { ArtifactEffect } from './artifact-effects';
import type { CombatPhase } from './sequence';
defineProps<{ effect: ArtifactEffect; phase: CombatPhase; reflected?: boolean }>();
</script>

<template>
  <div class="artifact-flight" :data-shape="effect.shape" :class="phase" aria-hidden="true">
    <svg class="relic-wake" viewBox="0 0 100 100" preserveAspectRatio="none">
      <g v-if="effect.shape === 'seal'">
        <g class="pressure">
          <ellipse cx="97" cy="54" rx="18" ry="3.3" />
          <path d="M74 54q8-2 9-5m26 1q3 4 11 4" />
        </g>
        <path v-if="phase === 'impact'" class="seal-fall" d="M92 10v22m9-25v28" />
      </g>
      <g v-else-if="effect.shape === 'sword'">
        <path v-if="phase === 'strike' || phase === 'impact'" class="blade-wake" pathLength="1" d="M9 52 Q48 25 95 45" />
        <path v-if="phase === 'return'" class="blade-return" pathLength="1" d="M95 45 Q53 76 9 52" />
      </g>
      <g v-else>
        <ellipse v-if="phase === 'impact' && !reflected" class="pearl-ward" cx="12" cy="47" rx="5" ry="13" />
        <path v-if="phase === 'strike'" class="incoming" pathLength="1" d="M96 36 Q61 32 12 47" />
        <g v-if="phase === 'impact'" v-show="reflected" class="reflection">
          <path class="light-bloom" d="M12 47 Q51 38 96 34 Q56 46 12 47Z" />
          <path class="reflected" pathLength="1" d="M12 47 Q59 40 96 34" />
        </g>
      </g>
    </svg>
    <div class="relic-position">
      <img :src="effect.image" alt="" class="relic" />
    </div>
  </div>
</template>

<style scoped>
.artifact-flight {
  position:absolute; left:32%; right:32%; top:25%; bottom:27%;
  pointer-events:none;
}
@supports (left: anchor(--caster center)) {
  .artifact-flight {
    left:anchor(--caster center,32%); right:anchor(--foe center,32%);
    top:anchor(--caster top,25%); bottom:anchor(--foe bottom,27%);
  }
}
.relic-wake {position:absolute;width:100%;height:100%;overflow:visible;fill:none;stroke-linecap:round;}
.relic-wake path,.relic-wake ellipse {vector-effect:non-scaling-stroke;}
.relic-position {position:absolute;left:9%;top:52%;width:clamp(38px,18%,96px);aspect-ratio:1;translate:-50% -50%;}
.relic {display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(1px 3px 2px #192319aa);}
[data-shape="seal"] .relic-position {width:clamp(38px,15%,85px);transition:left 210ms ease-out,top 170ms ease-in,scale 170ms;}
[data-shape="seal"].approach .relic-position {top:30%;animation:lift 180ms ease-out;}
[data-shape="seal"].strike .relic-position {left:97%;top:8%;scale:1.35;}
[data-shape="seal"].impact .relic-position {left:97%;top:34%;scale:1.45;transition-duration:105ms;}
[data-shape="seal"].return .relic-position {scale:.55;opacity:0;transition:opacity 190ms,scale 190ms;}
.pressure {opacity:0;stroke:#ead39c;stroke-width:2;transform-origin:97% 54%;}
.strike .pressure {opacity:.58;scale:.65;}
.impact .pressure {animation:pressure-wave 300ms ease-out both;}
.seal-fall {stroke:#fbdf9a;stroke-width:2;animation:fade 240ms ease-out both;}
[data-shape="sword"] .relic-position {width:clamp(48px,21%,115px);offset-rotate:0deg;left:0;top:0;translate:none;offset-path:shape(from 9% 52%,curve to 95% 45% with 48% 25%);}
[data-shape="sword"] .relic {rotate:56deg;}
[data-shape="sword"].strike .relic-position,[data-shape="sword"].impact .relic-position {offset-distance:100%;transition:offset-distance 225ms ease-in;}
[data-shape="sword"].return .relic-position {offset-path:shape(from 95% 45%,curve to 9% 52% with 53% 76%);animation:fly-back 220ms ease-out both;}
[data-shape="sword"].return .relic {rotate:224deg;}
.blade-wake,.blade-return,.incoming,.reflected {stroke-dasharray:1;animation:trace 220ms both;}
.blade-wake {stroke:#b8f5e5;stroke-width:3;filter:drop-shadow(0 2px 2px #388780);}
.blade-return {stroke:#82c9b9;stroke-width:2;}
[data-shape="pearl"] .relic-position {left:12%;top:47%;width:clamp(25px,9%,48px);transition:scale 140ms,opacity 180ms;}
[data-shape="pearl"].strike .relic-position {scale:.84;}
[data-shape="pearl"].impact .relic {filter:drop-shadow(0 0 7px #effff3) brightness(1.3);}
[data-shape="pearl"].return .relic-position {scale:.65;opacity:0;}
.pearl-ward {stroke:#cee5cf;stroke-width:2;animation:fade 300ms both;}
.incoming {stroke:#c3b1a4;stroke-width:2;}
.light-bloom {fill:#ddfce496;stroke:none;}
.reflected {stroke:#f1ffeb;stroke-width:2.5;animation-duration:120ms;}
@keyframes lift {from {transform:translateY(50%) scale(.65);}}
@keyframes pressure-wave {from {opacity:.95;scale:.55;}to {opacity:.15;scale:1.35;}}
@keyframes fade {to {opacity:0;}}
@keyframes fly-back {from {offset-distance:0%;}to {offset-distance:100%;}}
@keyframes trace {from {stroke-dashoffset:1;}to {stroke-dashoffset:0;}}
@supports not (offset-path:shape(from 9% 52%,curve to 95% 45% with 48% 25%)) {
  [data-shape="sword"] .relic-position {left:9%;top:52%;translate:-50% -50%;transition:left 220ms,top 220ms;}
  [data-shape="sword"].strike .relic-position,[data-shape="sword"].impact .relic-position {left:95%;top:45%;}
}
@media(prefers-reduced-motion:reduce) {
  .artifact-flight * {animation:none!important;transition:none!important;}
}
</style>
