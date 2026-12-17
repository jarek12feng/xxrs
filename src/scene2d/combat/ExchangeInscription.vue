<script setup lang="ts">
import { linkNames } from "./combo";
defineProps<{ link?: keyof typeof linkNames; reversal: boolean; burst?: boolean; technique?: string; landed: boolean }>();
</script>

<template>
  <div v-if="(reversal || burst) && landed" class="turning" data-reversal aria-hidden="true">
    <svg class="sweep" viewBox="0 0 800 300" preserveAspectRatio="none">
      <path d="M26 228Q120 272 321 225T759 45Q420 196 303 211T26 228" />
      <path d="M73 249Q286 282 652 108Q261 274 73 249 M313 201L631 95 695 63 607 99Z" />
      <path class="light" d="M44 235Q208 282 609 112Q247 284 44 235 M477 182L676 94 570 147Z" />
    </svg>
    <strong>{{ reversal ? '绝境逆转' : '背水一斩' }}</strong>
  </div>
  <div v-else-if="link || technique" :data-link="technique ? 'release' : link" aria-hidden="true">
    <strong>{{ technique || (link && linkNames[link]) }}</strong>
  </div>
</template>

<style scoped>
div {
  position:absolute;
  inset:0;
  pointer-events:none;
  color:#ffdf96;
  z-index:2;
}
[data-link="counter"], [data-link="breath"] { color:#95ffea; }
[data-link="sheltered"], [data-link="released"] { color:#b1ecff; }
strong {
  position:absolute;
  top:14%;
  left:50%;
  translate:-50% -50%;
  font:700 clamp(19px,1.9vw,31px)/1.45 "Kaiti SC",KaiTi,STKaiti,serif;
  letter-spacing:.16em;
  white-space:nowrap;
  text-shadow:0 2px 3px #060e10;
  isolation:isolate;
}
strong::before {
  content:"";
  position:absolute;
  z-index:-1;
  inset:-.15em -1.75em -.18em -1.9em;
  background:linear-gradient(100deg,transparent,#10201ef2 20% 80%,transparent);
  clip-path:polygon(0 31%,22% 16%,9% 15%,70% 3%,64% 8%,100% 5%,92% 40%,99% 51%,89% 53%,98% 75%,72% 92%,85% 92%,23% 88%,8% 100%,15% 78%,0 79%);
}
strong::after {
  content:"";
  position:absolute;
  left:-24%;
  width:145%;
  bottom:5%;
  height:2px;
  background:linear-gradient(90deg,transparent,currentColor 37% 56%,transparent);
}
.turning strong {
  color:#ffedbc;
  font-size:clamp(26px,2.6vw,42px);
  rotate:-4deg;
}
.turning strong::before { background:linear-gradient(100deg,transparent,#712210 22%,#451b13 75%,transparent); }
.sweep {
  position:absolute;
  top:24%;
  left:25%;
  width:53%;
  height:37%;
  fill:#ffc052;
  filter:drop-shadow(0 0 6px #fc902fcc);
}
.light { fill:#fff8d5; }
@media (prefers-reduced-motion:no-preference) {
  [data-link] strong { animation:write min(155ms,var(--beat-time)) ease-out both; }
  .turning strong { animation:stamp var(--impact-time) ease-out both; }
  .sweep { animation:cut var(--impact-time) ease-out both; }
  @keyframes write { from { clip-path:inset(-30% 125% -30% -60%); } to { clip-path:inset(-30% -60%); } }
  @keyframes stamp {
    from { transform:scale(1.33); opacity:0; }
    18%, 84% { transform:scale(1); opacity:1; }
    to { transform:scale(.96); opacity:0; }
  }
  @keyframes cut {
    from { clip-path:inset(0 100% 0 0); }
    22% { clip-path:inset(0); }
    78%,to { clip-path:inset(0 0 0 100%); }
  }
}
</style>
