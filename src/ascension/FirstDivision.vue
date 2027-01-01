<script setup lang="ts">
import { heroPoseArt } from "../presentation/art";
import type { State } from "../world";
import BraidedRope from "../presentation/BraidedRope.vue";
defineProps<{ game: State; paused?: boolean }>();
</script>

<template>
  <svg class="division" :class="{ paused }" viewBox="0 0 1060 528" fill="none" role="img" aria-label="分念千里，雷台上余雷正落，青石渡钟索已断。">
    <defs>
      <radialGradient id="river-light"><stop offset=".55" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="river-cliff">
        <ellipse cx="745" cy="268" rx="345" ry="268" fill="url(#river-light)"/>
      </mask>
      <radialGradient id="remnant"><stop stop-color="#fffee6"/><stop offset=".15" stop-color="#bdf7ff"/><stop offset="1" stop-color="#84adff" stop-opacity="0"/></radialGradient>
      <image id="fork-bolt" href="/art/nascent-tribulation/lightning-strike-v1.webp"
        x="-90" y="-65" width="180" height="360" preserveAspectRatio="none"/>
    </defs>
    <g mask="url(#river-cliff)">
      <image href="/art/outer-sea/ferry.webp" x="349" y="25" width="721" height="493" preserveAspectRatio="xMidYMid slice"/>
      <rect x="349" y="25" width="720" height="490" fill="#162238" opacity=".23"/>
      <ellipse cx="748" cy="435" rx="54" ry="9" fill="#101412" opacity=".55"/>
      <image href="/art/foundation-journey/frontier-boatman.webp" x="700" y="311" width="96" height="132"/>
      <BraidedRope d="M824 25C821 73 794 68 791 108" :width="13" fray="end"/>
      <g class="bell">
        <image href="/art/treasures/bell.webp" x="651" y="145" width="186" height="173" transform="rotate(16 744 231)"/>
        <BraidedRope d="M767 169Q753 173 756 154L738 141" :width="12" fray="end"/>
        <image href="/art/oath-cinema/cord.webp" x="739" y="140" width="45" height="45"/>
      </g>
    </g>
    <g class="fork">
      <use href="#fork-bolt" transform="translate(409 3) rotate(35)"/>
      <use href="#fork-bolt" transform="translate(371 51) rotate(-78) scale(1.15 1.7)"/>
      <circle cx="277" cy="189" r="55" fill="url(#remnant)"/>
      <circle cx="762" cy="131" r="49" fill="url(#remnant)"/>
    </g>
    <image :href="heroPoseArt(game, 'meditate')" x="76" y="45" width="399" height="399" preserveAspectRatio="xMidYMax meet"/>
  </svg>
</template>

<style scoped>
.division {position:absolute;top:53%;left:0;width:100%;height:64%;transform:translateY(-50%);pointer-events:none}
@media(prefers-reduced-motion:no-preference) {
  .bell { transform-origin:744px 231px;animation:fall .65s .18s ease-in both }
  .fork { animation:split .48s ease-out both, brilliance 2.7s .48s ease-in-out infinite alternate }
  .paused :is(.bell,.fork) { animation-play-state:paused }
}
@keyframes split {from{opacity:0}}
@keyframes fall {from{transform:translate(52px,-32px) rotate(-8deg)}}
@keyframes brilliance {to{opacity:.46}}
</style>
