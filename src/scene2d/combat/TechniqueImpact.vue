<script setup lang="ts">
defineProps<{ art: 'swordRush' | 'springBind' | 'qiWave' }>();
</script>

<template>
  <svg :data-technique-hit="art" aria-hidden="true" viewBox="-200 -120 400 240">
    <g v-if="art === 'swordRush'" class="edges">
      <path class="wake" d="M-232 97 Q-12 30 185-111 Q91 9-232 97Z"/>
      <path d="M-232 97 Q-15 34 185-111 Q32 22-232 97Z"/>
      <path d="M-140 85 Q35 13 100-40 Q46 16-140 85Z"/>
      <path class="cross" d="M-146-104 Q-37-15 160 69 Q-11 14-146-104Z M-115-62 L-53-24 L-82-38Z"/>
      <path d="M-58 5 L-9-4 L3-55 L6-7 L63-16 L7 2 L1 37 L-4 3Z"/>
    </g>
    <g v-else-if="art === 'springBind'" class="vines">
      <g class="vine">
        <path d="M-126 9 C-260 199 296-86 110-67" />
        <path d="M-110 12 C-243 178 268-70 124-61" />
        <path d="M-85 89 C-160 45 31-69 164-23 Q192-9 149 26" />
      </g>
      <path class="leaves" d="M-133 53Q-187 63-178 24Q-141 34-133 53 M-104 64Q-110 23-70 19Q-79 46-104 64 M78-13Q60-56 98-71Q101-31 78-13 M97-20Q135-40 151-11Q123 0 97-20 M-37 52Q-25 86 18 73Q-2 46-37 52 M140-52Q178-88 187-71Q173-50 140-52"/>
    </g>
    <g v-else>
      <g class="shock">
        <ellipse rx="47" ry="108" />
        <path d="M-14-114Q-84-29-25 97M32-86Q86 9 14 117"/>
      </g>
      <g class="wave">
        <path class="wake" d="M-156-109 Q170-6-153 116 Q29-2-156-109Z"/>
        <path d="M-156-109 Q136 0-153 116 Q100-1-156-109Z"/>
        <path d="M-76-102 Q160-13-59 91 Q138-13-76-102Z M-137-96 Q79 4-132 97 Q49 1-137-96Z"/>
        <path d="M-238-3 L-14-10 L0-67 L6-9 L148-1 L6 6 L0 54 L-9 6Z"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg {
  position:absolute; pointer-events:none; overflow:visible;
  left:var(--array-slot-x,45%); top:46%; width:min(122%,460px); translate:-50% -50%;
  color:#ffd07a; fill:#fffbd7; filter:drop-shadow(0 0 4px currentColor);
}
svg[data-technique-hit="springBind"] { color:#7bdb70; fill:#eaffaf; }
svg[data-technique-hit="qiWave"] { color:#54efd1; fill:#e1ffff; }
.wake { fill:currentColor; opacity:.48; }
.shock { fill:none; stroke:currentColor; stroke-width:2.4; }
.shock ellipse { stroke:#e2ffff; stroke-width:1.5; }
.vine { fill:none; stroke:#efffc4; stroke-width:4; stroke-linecap:round; }
.vine path+path { stroke:#a1ea6c; stroke-width:2; }
.leaves { stroke:#519f4c; stroke-width:1.5; }
@media (prefers-reduced-motion:no-preference) {
  svg { animation:dissolve var(--impact-time) ease-out both; }
  .edges,.wave { animation:draw var(--impact-time) ease-out both; }
  .shock { animation:burst var(--impact-time) ease-out both; }
  @keyframes burst {
    from { transform:scale(.08); opacity:0 }
    18% { opacity:1 }
    82%,100% { transform:translateX(42px) scale(1.6,1.28); opacity:0 }
  }
  .cross { animation:draw var(--impact-time) ease-out both; animation-delay:calc(var(--impact-time) * .09); }
  .vines { animation:close-vines var(--impact-time) cubic-bezier(.1,.75,.3,1) both; }
  @keyframes dissolve { 0%,47% { opacity:1 } 95%,100% { opacity:0 } }
  @keyframes draw {
    from { clip-path:inset(0 100% 0 -20%); }
    22%,48% { clip-path:inset(0 -10% 0 -20%); }
    to { clip-path:inset(0 -10% 0 92%); }
  }
  @keyframes close-vines {
    from { transform:scale(1.28,.62) rotate(-24deg); }
    50% { transform:scale(.93,1.05) rotate(1deg); }
    to { transform:scale(1.06) rotate(8deg); }
  }
}
</style>
