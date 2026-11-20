<script setup lang="ts">
defineProps<{ form: "body" | "mind" | "unity"; illusion?: boolean }>();
</script>
<template>
  <div class="thunder-horizon" :class="[form, { illusion }]" aria-hidden="true">
    <i class="cloud-bank near"/><i class="cloud-bank far"/>
    <i v-if="!illusion" class="sea-swell"/>
    <svg v-else class="sky-echo" viewBox="0 0 1000 440" preserveAspectRatio="none">
      <path d="M28 14 120 58 182 47 225 89 265 84 337 146 379 150"/>
      <path d="m915 4-101 64-79-8-45 45-67-3-83 73-72 7"/>
    </svg>
  </div>
</template>
<style scoped>
/* Move only the painted cloud and swell bands. The shoreline and stone dais stay anchored. */
.thunder-horizon {position:absolute;inset:0;overflow:hidden;pointer-events:none;}
.cloud-bank,.sea-swell {
  position:absolute;inset:0;
  background:url('/art/nascent-tribulation/tribulation-platform-v1.webp') center/cover no-repeat;
}
.cloud-bank {
  mask-image:linear-gradient(to bottom,#000 18%,transparent 49%);
  animation:cloud-load 1.3s ease-out both;
  --drift:1.8%;
}
.cloud-bank.near {clip-path:polygon(0 0,53% 0,30% 47%,0 55%);}
.cloud-bank.far {clip-path:polygon(53% 0,100% 0,100% 50%,30% 47%);--drift:-1.8%;}
.sea-swell {
  mask-image:linear-gradient(to bottom,transparent 48%,#000 57%,#000 62%,transparent 70%);
  transform-origin:40% 52%;
  animation:swell 1.3s ease-out both;
}
.unity .cloud-bank {--drift:3.2%;}
.unity .cloud-bank.far {--drift:-3.2%;}
.unity .sea-swell {--crest:1.36;}
.mind .cloud-bank {--drift:-2%;}
.mind .cloud-bank.far {--drift:2.4%;}
.sky-echo {position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#dcc8f5;stroke-width:1.6;opacity:0;animation:echo 1.3s ease-out both;}
@keyframes cloud-load {
  0% {opacity:0;transform:scale(1.04);}
  30% {opacity:.92;}
  70% {opacity:.9;transform:translateX(var(--drift)) scale(1.07);}
  100% {opacity:0;transform:translateX(var(--drift)) scale(1.07);}
}
@keyframes swell {
  0%,23% {opacity:0;transform:scale(1.02,1);}
  52% {opacity:.95;transform:scale(1.035,var(--crest,1.23));filter:brightness(1.32);}
  76% {opacity:.82;transform:scale(1.05,1.10);}
  100% {opacity:0;transform:scale(1.06,1);}
}
@keyframes echo {0%,12%,100% {opacity:0;} 32% {opacity:.8;} 67% {opacity:.25;}}
@media(prefers-reduced-motion:reduce) {.thunder-horizon {display:none;}}
</style>
