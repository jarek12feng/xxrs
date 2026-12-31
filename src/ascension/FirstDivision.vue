<script setup lang="ts">
import { heroPoseArt } from "../presentation/art";
import type { State } from "../world";
defineProps<{ game: State; paused?: boolean }>();
</script>

<template>
  <svg class="division" :class="{ paused }" viewBox="0 0 1060 528" fill="none" role="img" aria-label="分念千里，雷台上余雷正落，青石渡钟索已断。">
    <defs>
      <linearGradient id="river-light"><stop stop-color="white" stop-opacity="0"/><stop offset=".24" stop-color="white"/><stop offset=".83" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <mask id="river-cliff">
        <path fill="url(#river-light)" d="M406 295 504 189 472 209 631 82 567 104 758 42 724 60 1021 45 993 62 1060 59 1060 439 936 470 970 445 729 505 781 472 505 501 564 475 373 480 465 429 412 428 539 302 420 353 469 286Z"/>
      </mask>
      <radialGradient id="remnant"><stop stop-color="#fffee6"/><stop offset=".15" stop-color="#bdf7ff"/><stop offset="1" stop-color="#84adff" stop-opacity="0"/></radialGradient>
      <path id="flash" d="M414 1 375 38 382 39 303 83 325 90 290 118 307 121 272 158M363 51 389 55 404 73 448 83M314 75 286 70 251 96 237 89 207 93M295 118 351 137 372 168"/>
      <path id="branch" d="M376 39 483 87 459 87 545 148 577 128 671 155 658 165 737 157 756 175"/>
    </defs>
    <g mask="url(#river-cliff)">
      <image href="/art/outer-sea/ferry.webp" x="349" y="25" width="721" height="493" preserveAspectRatio="xMidYMid slice"/>
      <rect x="349" y="25" width="720" height="490" fill="#162238" opacity=".23"/>
      <path d="M1021 37 943 73 895 72 851 107 852 124 824 115 811 139" stroke="#2b1b15" stroke-width="14"/>
      <path d="M1021 33 943 69 895 68 851 103 852 120 824 111 811 135" stroke="#dab873" stroke-width="4" stroke-dasharray="7 3"/>
      <path d="M811 134 797 141M809 133 808 153M805 132 787 126" stroke="#efc780" stroke-width="3"/>
      <g class="bell">
        <path d="M732 165 756 191 779 180 782 198" stroke="#392a1a" stroke-width="12"/>
        <path d="M732 162 756 188 779 177 782 195" stroke="#ffcf7d" stroke-width="3" stroke-dasharray="4 3"/>
        <image href="/art/treasures/bell.webp" x="613" y="168" width="300" height="254" transform="rotate(16 760 289)"/>
      </g>
    </g>
    <g class="fork" stroke-linejoin="bevel">
      <g stroke="#aeccff" stroke-width="14" style="filter:blur(9px)">
        <use href="#flash"/><use href="#branch"/>
      </g>
      <g stroke="#e9faff" stroke-width="3"><use href="#flash"/><use href="#branch"/></g>
      <circle cx="276" cy="159" r="79" fill="url(#remnant)"/>
      <circle cx="746" cy="166" r="67" fill="url(#remnant)"/>
    </g>
    <image :href="heroPoseArt(game, 'meditate')" x="76" y="45" width="399" height="399" preserveAspectRatio="xMidYMax meet"/>
    <path class="stream" d="M279 206Q384 447 622 247T956 231" stroke="#fcedac" stroke-width="3" stroke-dasharray="2 13 56 172" opacity=".82"/>
  </svg>
</template>

<style scoped>
.division {position:absolute;top:53%;left:0;width:100%;height:64%;transform:translateY(-50%);pointer-events:none}
@media(prefers-reduced-motion:no-preference) {
  .bell { transform-origin:760px 300px;animation:fall 1.25s .38s cubic-bezier(.36,0,.19,1) both }
  .fork { animation:split .48s ease-out both, brilliance 2.7s .48s ease-in-out infinite alternate }
  .stream { animation:follow 3s linear infinite }
  .paused :is(.bell,.fork,.stream) { animation-play-state:paused }
}
@keyframes split {from{opacity:0}}
@keyframes fall {from{transform:translate(100px,-37px) rotate(-9deg)}}
@keyframes brilliance {to{opacity:.46}}
@keyframes follow {to{stroke-dashoffset:-486}}
</style>
