<script setup lang="ts">
defineProps<{ art: "wind" | "cord" }>();
</script>
<template>
  <svg
    class="practice-sign"
    viewBox="0 0 780 440"
    preserveAspectRatio="none"
    aria-hidden="true"
    :data-art="art"
    fill="none"
  >
    <g v-if="art === 'wind'" class="gust">
      <path
        fill="#a6efeb"
        fill-opacity=".62"
        d="M282 241Q221 219 148 221Q214 221 282 241M253 240Q207 216 202 185Q219 222 253 240M251 243Q204 262 162 310Q208 272 251 243"
      />
      <path
        stroke="#feffe6"
        stroke-width="1.4"
        d="M259 232Q201 220 194 172M235 255Q182 275 159 315M277 241Q185 215 143 223"
      />
      <path
        class="current"
        stroke="#e8ffeb"
        stroke-width="3"
        stroke-dasharray="19 8 4 2"
        d="M273 238Q175 219 146 223"
      />
    </g>
    <g v-else stroke-linecap="round">
      <path
        stroke="#522e15"
        stroke-width="3.4"
        d="M229 224Q205 220 201 249T144 245Q116 234 116 246T144 247Q191 275 218 248"
      />
      <path
        stroke="#dfbf87"
        stroke-width="1.8"
        stroke-dasharray="3 1"
        d="M229 224Q205 220 201 249T144 245Q116 234 116 246T144 247Q191 275 218 248"
      />
      <path stroke="#5b2921" stroke-width="6" d="M235 221L184 264" />
      <path
        stroke="#d0a668"
        stroke-width="6.4"
        stroke-linecap="butt"
        stroke-dasharray="5 12 2 42 5"
        d="M235 221L184 264"
      />
      <path
        stroke="#e0bd82"
        stroke-width="2"
        d="M211 246L204 232M208 249L200 236"
      />
    </g>
  </svg>
</template>
<style scoped>
.practice-sign {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  filter: drop-shadow(0 1px 2px #25241188);
}
@media (prefers-reduced-motion: no-preference) {
  .current {
    animation: wind-pass 1.2s linear 2;
  }
  .gust {
    animation: split-wind 0.25s ease-out;
    transform-origin: 35% 55%;
  }
}
@keyframes wind-pass {
  to {
    stroke-dashoffset: -99;
  }
}
@keyframes split-wind {
  from {
    opacity: 0.4;
    transform: scale(0.15);
  }
}
</style>
