<script setup lang="ts">
defineProps<{ beam: boolean; opening: boolean; unstable: boolean }>();

const motes = [
  [14, 82, 3, 0], [32, 64, 2, 1], [22, 48, 4, 2], [42, 78, 3, 3],
  [48, 33, 2, 4], [56, 72, 3, 0], [64, 46, 3, 2], [73, 85, 2, 1],
  [82, 57, 4, 3], [92, 70, 2, 4], [60, 20, 2, 2], [36, 19, 3, 0],
] as const;
</script>

<template>
  <div class="sky-rift" :class="{ beam, opening, unstable }" role="img"
    :aria-label="beam ? '虚空裂缝在远空展开，接引光柱从天门落下' : '古闸上方裂开一道虚空缝隙，层层裂壁隐入远处的暗星'">
    <div class="rift-glow" />
    <div class="rift-opening">
      <div class="rift-rim" />
      <div class="rift-void">
        <div class="rift-stars" />
        <div class="rift-wall upper" />
        <div class="rift-wall lower" />
      </div>
      <div class="rift-mist" />
    </div>
    <template v-if="beam">
      <div class="beam-spill" />
      <div class="beam-core" />
      <div class="beam-foot" />
      <div class="beam-motes">
        <i v-for="[x, y, size, delay] in motes" :key="x"
          :style="{ left: x + '%', top: y + '%', width: size + 'px', '--delay': -delay * 210 + 'ms' }" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.sky-rift {
  --rift-center: 53%;
  --beam-origin: 54%;
  --beam-foot: 59%;
  --beam-lean: -5.5deg;
  --tear: polygon(0 48%, 8% 40%, 13% 41%, 19% 31%, 24% 35%, 29% 21%,
    36% 18%, 42% 14%, 45% 17%, 49% 18%, 53% 9%, 57% 6%, 66% 14%,
    68% 11%, 75% 5%, 83% 12%, 89% 6%, 100% 1%, 94% 16%, 92% 22%,
    85% 30%, 84% 38%, 81% 49%, 74% 51%, 71% 55%, 68% 70%, 63% 72%,
    59% 75%, 55% 92%, 48% 85%, 46% 83%, 39% 91%, 34% 75%, 29% 74%,
    25% 78%, 20% 64%, 16% 62%, 10% 61%);
  position: absolute;
  inset: 0;
  isolation: isolate;
  pointer-events: none;
}
.rift-glow, .rift-opening {
  position: absolute;
  left: var(--rift-center);
  top: 17%;
  width: 54%;
  height: 24%;
  transform: translate(-50%, -50%);
}
.rift-glow {
  width: 88%;
  height: 43%;
  background:
    radial-gradient(ellipse at 52% 44%, #62668b85 6%, #45527668 26%, transparent 65%),
    radial-gradient(ellipse at 31% 58%, #61788d3b, transparent 52%);
}
.rift-opening {
  filter: drop-shadow(0 2px 13px #6f8daf60);
  mask-image: radial-gradient(ellipse at 52% 39%, #000 45%, #000b 64%, transparent 83%);
  animation: rift-pressure 7s ease-in-out infinite alternate;
}
.rift-rim, .rift-void {
  position: absolute;
  inset: 0;
  clip-path: var(--tear);
}
.rift-rim {
  background:
    radial-gradient(ellipse at 54% 33%, #8caab8 10%, transparent 64%),
    linear-gradient(164deg, #68768b, #618492 30%, #425974 53%, #293246 66%, #788b9c);
}
.rift-void {
  overflow: hidden;
  transform: scale(.99, .973);
  background:
    radial-gradient(ellipse at 52% 44%, #030613 5%, #090f23 24%, transparent 56%),
    radial-gradient(ellipse at 37% 64%, #314561, #161b38 37%, #0b1426 71%);
}
.rift-stars, .rift-wall, .rift-mist { position: absolute; inset: 0; }
.rift-stars {
  background:
    radial-gradient(circle at 50% 45%, #d8e9ef 0 .65px, transparent 1.3px),
    radial-gradient(circle at 50.7% 43.7%, #b2b8df 0 .55px, transparent 1.1px),
    radial-gradient(circle at 48.3% 44.6%, #c9c4db 0 .6px, transparent 1.2px),
    radial-gradient(circle at 54.1% 45.3%, #99a8d8 0 .5px, transparent 1.1px),
    radial-gradient(circle at 49% 47.4%, #abb5cc 0 .6px, transparent 1.15px),
    radial-gradient(circle at 52.5% 42%, #abc0ed 0 .6px, transparent 1.1px),
    radial-gradient(circle at 55% 47%, #a8b6e0 0 .55px, transparent 1.3px),
    radial-gradient(circle at 47% 49%, #d1c5ef 0 .7px, transparent 1.5px),
    radial-gradient(circle at 58% 41%, #edf3ff 0 .7px, transparent 1.6px),
    radial-gradient(circle at 41% 46%, #b0bed5 0 .85px, transparent 1.9px),
    radial-gradient(circle at 65% 51%, #8ea6d0 0 .9px, transparent 2px),
    radial-gradient(circle at 32% 48%, #8d9cbb 0 1px, transparent 2px),
    radial-gradient(ellipse at 50% 44%, #517dc449, #47467c24 24%, transparent 38%),
    radial-gradient(ellipse at 45% 52%, #674f902d, transparent 39%);
}
.rift-wall.upper {
  clip-path: polygon(0 0, 100% 0, 89% 28%, 80% 23%, 72% 35%, 63% 30%,
    56% 42%, 51% 42%, 47% 38%, 41% 42%, 34% 33%, 25% 44%, 15% 35%, 0 53%);
  background:
    radial-gradient(ellipse at 78% 8%, #698aab80, transparent 38%),
    radial-gradient(ellipse at 8% -13%, #667989a6, transparent 49%),
    repeating-linear-gradient(168deg, transparent 0 4%, #7f9eb221 7%, #080c1a25 8%, transparent 10%),
    radial-gradient(ellipse at 52% 44%, #0c132a 14%, #263754 45%, #516c86 76%);
}
.rift-wall.lower {
  clip-path: polygon(0 51%, 19% 59%, 27% 54%, 35% 65%, 43% 53%, 50% 48%,
    54% 46%, 59% 55%, 65% 51%, 72% 58%, 85% 33%, 100% 36%, 100% 100%, 0 100%);
  background:
    radial-gradient(ellipse at 40% 91%, #8197b08a, transparent 52%),
    radial-gradient(ellipse at 90% 95%, #57698b9e, transparent 32%),
    repeating-linear-gradient(13deg, transparent 0 5%, #8295be21 6%, #080e221f 8%, transparent 11%),
    radial-gradient(ellipse at 54% 44%, #080f24 12%, #25334f 34%, #667e99 75%);
}
.rift-mist {
  inset: 12% -23% -45%;
  background:
    radial-gradient(ellipse at 22% 59%, #8096b15c 2%, #617c9438 27%, transparent 53%),
    radial-gradient(ellipse at 63% 63%, #6987a563, #6c8aa331 31%, transparent 61%);
  transform: rotate(-5deg) scaleY(.78);
  animation: drift-rift-mist 9s ease-in-out infinite alternate;
}
.unstable .rift-opening { opacity: .66; filter: drop-shadow(0 0 7px #817e97); }
.beam .rift-opening { width: 61%; height: 27%; }
.beam .rift-glow { opacity: 1; }
.beam .rift-stars::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 51.5% 43%, #edfff3 0 2px, #a1f0dbad 4px, transparent 15px),
    radial-gradient(ellipse at 52% 43%, #85cbb759 0, transparent 22%);
}
.beam-spill, .beam-core, .beam-motes {
  position: absolute;
  left: var(--beam-origin);
  top: 15%;
  height: 69%;
  transform: translateX(-50%) rotate(var(--beam-lean));
  transform-origin: 50% 0;
}
.beam-spill {
  width: 32%;
  background: radial-gradient(ellipse at 50% 68%, #9af2e457, #84e9e326 37%, transparent 71%);
  clip-path: polygon(49% 0, 51% 0, 100% 100%, 0 100%);
}
.beam-core {
  width: clamp(110px, 24%, 360px);
  background: linear-gradient(90deg, transparent 10%, #85cfda38 31%, #a4fcdb64 43%,
    #ebffe9b8 50%, #a5eada7d 56%, #817ce233 71%, transparent 90%);
  clip-path: polygon(49% 0, 51% 0, 91% 98%, 9% 98%);
  mask-image: linear-gradient(#0009 1%, #000 17%, #000 79%, #0006 99%);
}
.beam-foot {
  position: absolute;
  left: var(--beam-foot);
  top: 84%;
  width: 19%;
  height: 7%;
  transform: translate(-50%, -50%);
  background: radial-gradient(ellipse, #e7ffe5a6 3%, #83e7df42 34%, transparent 72%);
}
.beam-motes {
  top: 27%;
  left: 55%;
  width: 15%;
  height: 54%;
  clip-path: polygon(42% 0, 57% 0, 100% 100%, 0 100%);
}
.beam-motes i {
  position: absolute;
  height: 6px;
  border-radius: 50%;
  background: #e3ffef;
  box-shadow: 0 0 7px 1px #aaf8e29e;
  opacity: .55;
}
.opening .rift-opening { animation: spread-rift 2.8s ease-out both; }
.opening :is(.beam-core, .beam-spill) { animation: lower-beam 2.8s ease-out both; }
.opening .beam-foot { animation: light-stone 2.8s ease-out both; }
.opening .beam-motes i { animation: lift-mote 1.9s var(--delay) linear infinite; }
@keyframes rift-pressure {
  from { transform: translate(-50%, -50%) scaleY(.88); }
  to { transform: translate(-50%, -50%) scaleY(1); }
}
@keyframes drift-rift-mist {
  from { transform: translateX(-5%) rotate(-5deg) scaleY(.78); }
  to { transform: translateX(5%) rotate(-5deg) scaleY(.78); }
}
@keyframes spread-rift {
  0% { opacity: .68; transform: translate(-50%, -50%) scale(.9, .62); }
  40%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
@keyframes lower-beam {
  0%, 12% { opacity: 0; transform: translateX(-50%) rotate(var(--beam-lean)) scaleY(.06); }
  45%, 100% { opacity: 1; transform: translateX(-50%) rotate(var(--beam-lean)) scaleY(1); }
}
@keyframes light-stone {
  0%, 33% { opacity: 0; transform: translate(-50%, -50%) scale(.45); }
  57%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
@keyframes lift-mote {
  from { opacity: 0; transform: translateY(26px) scale(1); }
  30% { opacity: .7; }
  to { opacity: 0; transform: translateY(-70px) scale(.52); }
}
@media (prefers-reduced-motion: reduce) {
  .sky-rift * { animation: none !important; }
}
</style>
