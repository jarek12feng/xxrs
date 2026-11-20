<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ opened: boolean; casting: boolean }>();
const state = computed(() => props.casting ? "casting" : props.opened ? "open" : "waiting");
const descriptions = {
  waiting: "旧关石旁一辆药车被横雪堵住，上道和远处关门下的药工也握着车辕候行。",
  casting: "你凌空出剑。雪浪由脚下分向远山，近处药工先牵车起步，上道与远关的药车随即过关。",
  open: "雪廊从旧关石一直通到远山。两道车辙穿过雪脊，末辆药车已经驶过关门。",
};
const roads = ["gate", "upper", "lower"] as const;
</script>

<template>
  <div class="snow-pass-vista" :data-pass-state="state" role="img" :aria-label="descriptions[state]">
    <div class="wheel-ruts" aria-hidden="true"><i/><i/></div>
    <div class="snow-drift drift-upper" aria-hidden="true"><i/><b/></div>
    <div class="snow-drift drift-lower" aria-hidden="true"><i/><b/></div>
    <div v-for="road in roads" :key="road" class="medicine-wagon" :data-road="road" aria-hidden="true">
      <div class="wagon-bed">
        <img class="wood-cart" src="/art/escort/cart.webp" alt="">
        <img class="herb-load" src="/art/items/herbs.webp" alt="">
        <i class="cart-lamp"/>
      </div>
      <div class="wagon-porter"/>
    </div>
    <template v-if="casting">
      <div class="sword-wake" aria-hidden="true"></div>
      <div class="summit-spindrift" aria-hidden="true"></div>
    </template>
  </div>
</template>

<style scoped>
.snow-pass-vista {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.wheel-ruts {
  position: absolute;
  inset: 0;
  opacity: 0;
}
.wheel-ruts i {
  position: absolute;
  left: 30%;
  top: 74%;
  width: 59%;
  height: 10%;
  border-radius: 50%;
  border-bottom: 2px solid #54637194;
  box-shadow: 0 2px 1px #f0f6ff93, 0 4px 1px -1px #6877877a;
  transform: rotate(4deg);
}
.wheel-ruts i + i {
  left: 39%;
  top: 55%;
  width: 27%;
  transform: rotate(-18deg);
}
.snow-drift {
  position: absolute;
  pointer-events: none;
  height: 12%;
  width: 40%;
  left: 15%;
  bottom: 18%;
  transform: rotate(-7deg);
}
.drift-upper {
  left: 42%;
  bottom: 34%;
  width: 29%;
  height: 7%;
  transform: rotate(-13deg);
}
.snow-drift i, .snow-drift b {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(174deg, #f6faffdf 5%, #dce8f4b3 42%, transparent 69%),
    55% 99% / 410% auto url("/art/foundation-journey/snow-gates.webp");
  mask-image: radial-gradient(ellipse at 52% 65%, black 24%, #000a 45%, transparent 65%);
  clip-path: polygon(0 62%, 10% 52%, 20% 55%, 28% 39%, 37% 47%, 43% 33%, 50% 43%, 56% 30%, 68% 36%, 79% 26%, 89% 37%, 100% 34%, 100% 100%, 0 100%);
  opacity: .93;
}
.snow-drift b {
  inset: 5% -4% -4% 4%;
  transform: scaleY(-.8);
  opacity: .85;
}
.medicine-wagon {
  position: absolute;
  left: var(--start-x);
  bottom: var(--start-y);
  width: var(--size);
  transform: translateX(-50%);
  transform-origin: center bottom;
}
.medicine-wagon[data-road="lower"] {
  --start-x: 36%; --start-y: 19%; --end-x: 111%; --end-y: 13%;
  --size: 16%; --end-scale: 1.12; --wait: 1.5s; --travel: 2.65s;
}
.medicine-wagon[data-road="upper"] {
  --start-x: 43%; --start-y: 31%; --end-x: 60%; --end-y: 42%;
  --size: 8.5%; --end-scale: .49; --wait: 2.15s; --travel: 2.35s;
}
.medicine-wagon[data-road="gate"] {
  --start-x: 60%; --start-y: 38%; --end-x: 64%; --end-y: 47%;
  --size: 5%; --end-scale: .50; --wait: 2.75s; --travel: 2s;
}
.wagon-bed {
  position: relative;
  transform: scaleX(-1);
  filter: drop-shadow(0 2px 1px #25344070);
}
.wagon-porter {
  position: absolute;
  left: 74%;
  bottom: 0;
  width: 65%;
  aspect-ratio: 1;
  background: left center / 200% 100% no-repeat url("/art/escort/snow-porter.webp");
  filter: drop-shadow(0 1px 1px #28344066);
}
[data-pass-state="casting"] .wagon-porter {
  animation: porter-stride .54s var(--wait) steps(1, end) 5;
}
@keyframes porter-stride {
  50% { background-position: right center; }
}
.wood-cart { display: block; width: 100%; }
.herb-load { position: absolute; right: 11%; top: -5%; width: 23%; }
.cart-lamp {
  position: absolute;
  left: 46%;
  bottom: 15%;
  width: 5%;
  height: 24%;
  border-radius: 42%;
  background: linear-gradient(#68502e 0 16%, #f2b35f 18% 80%, #7b4423 84%);
  box-shadow: 0 0 5px #ffe3a8;
}
.sword-wake {
  position: absolute;
  inset: 0;
  opacity: 0;
  filter: drop-shadow(0 0 3px #e6fafa) drop-shadow(0 0 6px #ffd88499);
  animation: cross-pass .95s .55s ease-out both;
}
.sword-wake::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, #e3fffc 38%, #fffdef 48%, #ffdc9a 57%, #fffffb 66%, #f0fcff 77%);
  clip-path: polygon(50.6% 53%, 53.1% 49.6%, 59.9% 43.5%, 66.7% 35.3%, 86.8% 13.3%, 68% 34.9%, 60.25% 44.15%, 53.4% 50.2%);
}
.summit-spindrift {
  position: absolute;
  left: 78%;
  top: 10%;
  width: 18%;
  height: 12%;
  opacity: 0;
  background:
    radial-gradient(ellipse at 30% 73%, #f0f6ffd9 3%, transparent 34%),
    radial-gradient(ellipse at 56% 62%, #e9eef9d9 2%, transparent 30%),
    radial-gradient(ellipse at 77% 44%, #f7fcffb3 0%, transparent 26%);
  transform-origin: 47% 65%;
  animation: lift-spindrift 1.15s 1.06s ease-out both;
}
[data-pass-state="open"] .medicine-wagon {
  opacity: 0;
  left: var(--end-x);
  bottom: var(--end-y);
  transform: translateX(-50%) scale(var(--end-scale));
}
[data-pass-state="open"] .wheel-ruts { opacity: .85; }
[data-pass-state="open"] .snow-drift i { opacity: .62; transform: translateY(-36%) scaleY(.55); }
[data-pass-state="open"] .snow-drift b { opacity: .65; transform: translateY(34%) scaleY(.52); }
[data-pass-state="casting"] .medicine-wagon {
  animation: move-wagon var(--travel) var(--wait) cubic-bezier(.4,.04,.4,1) both;
}
[data-pass-state="casting"] .wheel-ruts { animation: show-ruts 2s 1.4s both; }
[data-pass-state="casting"] .snow-drift i { animation: part-upper 1.15s .58s both; }
[data-pass-state="casting"] .snow-drift b { animation: part-lower 1.15s .58s both; }
[data-pass-state="casting"] .drift-upper i, [data-pass-state="casting"] .drift-upper b { animation-delay: .96s; }
@keyframes move-wagon {
  0%, 83% { opacity: 1; }
  to { opacity: 0; left: var(--end-x); bottom: var(--end-y); transform: translateX(-50%) scale(var(--end-scale)); }
}
@keyframes show-ruts { from { opacity: 0; } to { opacity: .85; } }
@keyframes part-upper { to { opacity: .62; transform: translateY(-36%) scaleY(.55); } }
@keyframes part-lower { to { opacity: .65; transform: translateY(34%) scaleY(.52); } }
@keyframes lift-spindrift {
  0% { opacity: 0; transform: scale(.25); }
  35% { opacity: .95; }
  100% { opacity: 0; transform: translate(10%, -22%) scale(1.14); }
}
@keyframes cross-pass {
  0% { opacity: 0; clip-path: circle(0% at 51% 52%); }
  18% { opacity: 1; }
  65% { opacity: .95; clip-path: circle(52% at 51% 52%); }
  100% { opacity: 0; clip-path: circle(58% at 51% 52%); }
}
@media (prefers-reduced-motion: reduce) {
  [data-pass-state="casting"] * { animation-delay: 0s !important; animation-duration: 1ms !important; }
  .sword-wake, .summit-spindrift { display: none; }
}
</style>
