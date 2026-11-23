<script setup lang="ts">
import type { Mist } from "../mist";
defineProps<{ mist: Mist; garden: boolean; detail?: boolean }>();
</script>

<template>
  <figure v-if="detail" class="trace-detail">
    <img :src="garden ? '/art/scene2d/spring-crack-herb.webp' : '/art/items/family-letter.webp'" alt="" />
    <figcaption v-if="garden">
      <strong>{{ mist.garden ? '石角留下的引灯叶' : '石渠里的引灯草' }}</strong>
      <p>{{ mist.garden ? '陈渡和那位陆姓修士折回来接过人。石角亲眼见过他们。' : '根须底下还有一点湿意。堵在渠口的泥，已经干得开裂。' }}</p>
      <small v-if="mist.garden">{{ mist.station ? '叶尖一明一暗，正合你抄下的归阵节拍。' : '叶尖遇雾仍亮，可以系在归绳上。' }}</small>
    </figcaption>
    <figcaption v-else>
      <strong>{{ mist.station ? '抄下的归阵节拍' : '旧信与两道阵槽' }}</strong>
      <p>{{ mist.station ? '这封信早已写好。归路一通，旧阵才把它送出去。' : '檐水打湿了地砖，阵心那封信却还是干的。纸角每过一息便轻轻掀起。' }}</p>
      <small v-if="mist.station">{{ mist.garden ? '腰间的引灯叶也跟着发亮，石角的证言有了印证。' : '长、短两道灵脉的应答，可以带到回声阵里。' }}</small>
    </figcaption>
  </figure>
  <div v-else-if="garden" class="trace-garden" aria-hidden="true" :class="{ watered:mist.garden }">
    <img v-for="n in 3" :key="n" src="/art/scene2d/spring-crack-herb.webp" alt="" />
  </div>
  <div v-else class="trace-station" role="img" :aria-label="mist.station ? '归线与送信的阵槽已依次接通' : '旧信压在两道断续的阵槽之间'" :class="{ decoded:mist.station }">
    <svg viewBox="0 0 250 64" aria-hidden="true"><path class="inward" d="M5 43 Q45 19 98 26 L119 30"/><path class="outward" d="M136 34 Q166 48 226 24"/><circle cx="126" cy="32" r="6"/></svg>
    <img src="/art/items/family-letter.webp" alt="" />
  </div>
</template>

<style scoped>
.trace-detail{margin:0;display:flex;align-items:center;gap:14px;border-block:1px solid #ab8f5940;background:linear-gradient(100deg,#443b2a77,transparent);padding:8px 12px}
.trace-detail img{width:clamp(54px,6.3vw,88px);height:70px;object-fit:contain;filter:drop-shadow(0 3px 3px #121a1680)}
.trace-detail strong{font:600 1rem/1.5 'Songti SC',serif;color:#eddbaf}
.trace-detail p{color:#e4ddca;margin:.2em 0;line-height:1.5}
.trace-detail small{display:block;color:#c1d1b7;line-height:1.45}
.trace-garden,.trace-station{position:absolute;pointer-events:none}
.trace-garden{left:47%;bottom:22%;width:13%;display:flex;align-items:end}
.trace-garden img{width:55%;margin-left:-9%;filter:saturate(.3) brightness(.76);transform:rotate(9deg) scaleY(.62);transform-origin:center bottom}
.trace-garden img:nth-child(2){width:37%;margin-bottom:4%}.trace-garden img:nth-child(3){width:28%;margin-bottom:7%}
.trace-garden.watered img{filter:saturate(.78);transform:none}
.trace-station{left:42%;bottom:20%;width:24%;max-width:350px}
.trace-station svg{display:block;width:100%;stroke:#a5b2a783;stroke-width:1.8;stroke-dasharray:11 5;fill:none}
.trace-station .outward{stroke:#a58e68a8}
.trace-station.decoded svg{stroke:#c3dcd5;stroke-dasharray:none;filter:drop-shadow(0 1px 2px #396f66)}
.trace-station.decoded .outward{stroke:#dcc28f}
.trace-station img{position:absolute;width:28%;left:34%;bottom:36%;transform:rotate(-11deg) scaleY(.64);filter:drop-shadow(0 3px 2px #192125)}
@media(max-width:650px){.trace-detail{gap:7px;padding:7px}.trace-detail img{width:45px;height:52px}.trace-detail p,.trace-detail small{font-size:.83rem}}
</style>
