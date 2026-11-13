<script setup lang="ts">
import type { ArtifactEffect } from './artifact-effects';
import type { CombatPhase } from './sequence';
defineProps<{effect: ArtifactEffect; phase: CombatPhase}>();
</script>
<template>
    <div class="artifact-flight" :style="{color: effect.color}" aria-hidden="true">
      <svg viewBox="0 0 320 220" class="artifact-aura" :style="{transform: phase === 'impact' ? effect.impactAura : 'none', opacity: phase === 'impact' ? 1 : .3}">
        <ellipse class="air-ring ring-one" cx="160" cy="154" rx="112" ry="24" />
        <ellipse class="air-ring ring-two" cx="160" cy="154" rx="80" ry="17" />
        <path class="air-trail" d="M18 170 Q80 100 160 154 T302 128 M25 188 Q90 130 160 172 T296 146" />
      </svg>
      <svg v-if="effect.shape === 'seal'" class="flying-relic flying-seal" :style="{transform: effect.flight[phase]}" viewBox="0 0 120 120">
        <path d="M28 64V42L60 24 92 42V64M38 44Q60 8 82 44M49 35V19H71V35" />
        <path d="M20 61L60 48 100 61V91L60 108 20 91Z" />
        <path class="relic-engraving" d="M32 73L60 84 88 73M32 83L60 94 88 83M60 84V104" />
      </svg>
      <svg v-else-if="effect.shape === 'sword'" class="flying-relic flying-sword" :style="{transform: effect.flight[phase]}" viewBox="0 0 160 80">
        <path d="M43 34L135 30 153 40 135 50 43 46Z" />
        <path d="M38 20L46 20 46 60 38 60Z M12 35H38V45H12Z" />
        <path class="relic-engraving" d="M55 40H138" />
      </svg>
      <svg v-else class="flying-relic flying-pearl" :style="{transform: effect.flight[phase]}" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="27" />
        <circle class="relic-engraving" cx="50" cy="50" r="19" />
        <path class="relic-engraving" d="M35 50Q50 26 65 50Q50 74 35 50" />
      </svg>
      <div v-if="effect.ray" class="artifact-ray" :style="{opacity: phase === 'impact' ? 1 : 0}" />
    </div>
</template>
<style scoped>
/* Phase-driven flight shares the cancellable combat timeline; no independent timer. */
.artifact-flight {position:absolute;left:27%;top:23%;width:32%;height:38%;color:#b9f0ed;pointer-events:none;}
.flying-relic {position:absolute;left:0;top:35%;width:90px;height:90px;overflow:visible;fill:#30565d;stroke:#e4d29b;stroke-width:3;filter:drop-shadow(0 0 9px #a6e7e9);transition:transform 240ms ease-out;transform-origin:center;}
.relic-engraving {fill:none;stroke:#d4ffff;stroke-width:2;}
.artifact-aura {position:absolute;width:100%;height:100%;overflow:visible;opacity:.3;transition:transform 240ms,opacity 240ms;}
.air-ring,.air-trail {fill:none;stroke:currentColor;stroke-width:2;}
.ring-two {stroke-dasharray:14 12;}
.air-trail {stroke-width:3;opacity:.65;}
.artifact-ray {position:absolute;left:24%;top:50%;width:95%;height:12%;opacity:0;transform-origin:left; background:linear-gradient(90deg,#d6ffffbb,#8edcdb44,transparent);filter:blur(3px);transition:opacity 180ms;}
.flying-pearl {fill:#c5ede4;}
@media (prefers-reduced-motion: reduce) {.flying-relic,.artifact-aura,.artifact-ray {transition:none;}}
</style>
