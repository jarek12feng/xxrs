<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { State } from "../world";
import { qiPower } from "./rules";
import { passagePlan } from "./passage";
import { springCrossingForecast } from "./battle-forecast";
import { weirActions, weirClue, weirInlet, weirNames, type WeirAction } from "./spring-weir";

const props = defineProps<{ game: State; busy: boolean; active: string }>();
const emit = defineEmits<{ inspect: []; choose: [channel: WeirAction] }>();
const fish = ref<HTMLButtonElement>();
const detail = ref<HTMLElement>();
const open = ref(false);
const fingers = ref<number[]>([]);
const missed = ref(false);
const inlet = computed(() => weirInlet(props.game));
const clue = computed(() => weirClue(props.game));
const release = computed(() => {
  if (fingers.value.length !== 2) return;
  const channel = weirActions.find((_, i) => !fingers.value.includes(i))!;
  const plan = passagePlan(props.game, channel, qiPower(props.game).hp);
  if (plan.error) return;
  return { channel, vigor:plan.vigor, risk:springCrossingForecast(props.game, plan)?.outcome === 'loss' };
});
function press(i: number) {
  if (props.busy || release.value) return;
  missed.value = false;
  if (fingers.value.includes(i)) {
    fingers.value = [];
    return;
  }
  fingers.value = [...fingers.value, i];
  if (release.value) {
    void nextTick(() => detail.value?.focus({ preventScroll: true }));
  } else if (fingers.value.length === 2) {
    missed.value = true;
    fingers.value = [];
  }
}
function close() {
  open.value = false;
  fingers.value = [];
  missed.value = false;
}
function dismiss() {
  close();
  fish.value?.focus({ preventScroll: true });
}
async function inspect() {
  if (open.value) return dismiss();
  if (props.busy) return;
  emit("inspect");
  open.value = true;
  await nextTick();
  detail.value?.focus({ preventScroll: true });
}
watch(() => props.active, id => { if (id) close(); });
watch(() => props.game, close);
</script>

<template>
  <button ref="fish" type="button" class="spring-fish" aria-label="查看石桥边的石鱼" :aria-expanded="open"
    :disabled="busy" @click="inspect">
    <svg viewBox="0 0 118 74" aria-hidden="true">
      <ellipse cx="57" cy="58" rx="49" ry="9" fill="#1b1b17" opacity=".68"/>
      <path d="M10 61L20 44L64 37L99 45L106 58L87 64Z" fill="#45483b" stroke="#99927a"/>
      <path d="M5 21Q17 37 34 38Q56 19 79 27L93 23L89 32L107 39L99 45L109 48Q84 60 56 53Q45 52 34 44Q16 46 5 56L12 39Z"
        fill="#466259" stroke="#1e302b" stroke-width="2"/>
      <path d="M6 24Q26 44 40 36Q62 19 84 30L103 39M75 29Q64 44 81 51M34 41L17 42M45 42Q51 50 58 42Q63 51 69 43"
        fill="none" stroke="#c6ba83" stroke-width="2.4"/>
      <circle cx="88" cy="38" r="4" fill="#172626" stroke="#ebd79e" stroke-width="2"/>
      <circle :cx="release ? 109 : 104" cy="45" r="4" fill="#d4b273" stroke="#594932"/>
      <g v-for="(hole,i) in weirNames" :key="hole" :transform="'translate('+(42+12*i)+' 32)'">
        <ellipse cy="4" rx="5" ry="3.5" fill="#153e37" stroke="#e3cc90"/>
        <g v-if="i !== inlet && !fingers.includes(i) && !fingers.includes(inlet)" fill="#dcffff" stroke="#cef6ff" class="spray">
          <path :d="fingers.length ? 'M0 4Q3 -9 -2 -22' : 'M0 4Q3 -3 -2 -11'" fill="none" stroke-width="2.2"/>
          <circle cx="-3" :cy="fingers.length ? -26 : -15" r="2.2"/>
        </g>
      </g>
      <g v-if="!open" class="drift" :transform="'translate('+(42+12*inlet)+' 36)'">
        <g class="leaf">
          <path d="M-10 -6Q-1 -10 6 1Q0 7 -10 -6" fill="#d0ad5f" stroke="#624a26" stroke-width=".8"/>
          <path d="M-7 -4L7 2" stroke="#ffe6a2"/>
        </g>
        <ellipse class="eddy" rx="12" ry="5" stroke="#d1fffb" stroke-width="1.5" fill="none"/>
      </g>
      <path v-if="release" d="M105 44Q140 11 196 20Q148 6 104 40" fill="#ceffff"/>
    </svg>
    <span>石鱼</span>
  </button>
  <section v-if="open" ref="detail" class="weir-detail" aria-label="石鱼背上的水孔" tabindex="-1" @keydown.esc.stop="dismiss">
    <div class="weir-title"><strong>石鱼衔珠</strong><button type="button" aria-label="放开石鱼" @click="dismiss">×</button></div>
    <template v-if="!release">
      <p>鱼嘴朝着深潭，衔一颗石珠。背上留着两枚指印，水孔却有三个。</p>
      <p class="weir-clue">{{ clue }}</p>
      <div class="holes">
        <button v-for="(name,i) in weirNames" :key="name" type="button" :disabled="busy"
          :aria-pressed="fingers.includes(i)" @click="press(i)">
          <i aria-hidden="true"></i>{{ fingers.includes(i) ? "松开" : "按住" }}{{ name }}
        </button>
      </div>
      <small role="status">{{ missed ? '来水断了，石珠沉了回去。你松开手，水声又起。'
        : fingers[0] === inlet ? '指腹被吸住了。鱼嘴越咬越紧。'
        : fingers.length ? '水顶着指腹，另一股喷得更高了。石珠动了一下。' : '鱼唇上结着一圈薄冰。' }}</small>
    </template>
    <template v-else>
      <p role="status">鱼嘴张了。石珠顶在齿间，一线寒泉擦过手背，凉意直透肩井。潭底的青影停了一瞬。</p>
      <button class="release" type="button" :disabled="busy" @click="emit('choose', release.channel)">
        击落石珠，借寒泉过水
        <small>不耗材 · 迎战青蟒 · 气势 {{ release.vigor }}</small>
      </button>
      <small v-if="release.risk">气势低，首合有败退风险。</small>
    </template>
  </section>
</template>

<style scoped>
.spring-fish {
  position:absolute; left:51%; top:66%; width:clamp(70px,8%,122px);
  transform:translate(-50%,-50%) rotate(-7deg); padding:0; border:0;
  background:transparent; cursor:pointer; pointer-events:auto;
}
.spring-fish svg { width:100%; display:block; overflow:visible; filter:drop-shadow(1px 3px 2px #162622ab); }
.eddy { opacity:0; }
.spring-fish span { position:absolute; left:50%; top:98%; transform:translateX(-50%) rotate(7deg);
  background:#10251fe8; color:#f8e0b7; padding:2px 8px; white-space:nowrap; visibility:hidden; }
.spring-fish:is(:hover,:focus-visible) span { visibility:visible; }
.spring-fish:is(:hover,:focus-visible) svg { filter:drop-shadow(0 0 6px #cfebe0); }
.weir-detail {
  position:absolute; width:min(335px,30%); left:3%; bottom:12%; z-index:2; pointer-events:auto;
  color:#f1eac9; background:#112b25f5; border:1px solid #c1a76d; box-shadow:0 8px 28px #141c17a6;
  padding:12px 15px; line-height:1.48; text-shadow:none; box-sizing:border-box;
}
.weir-title,.holes { display:flex; gap:5px; align-items:center; justify-content:space-between; }
.weir-detail strong { color:#f5d69f; font-size:1.13em; }
.weir-detail button { border:1px solid #ad985e; background:#213e36; color:#f7edce; padding:5px; cursor:pointer; }
.weir-title button { width:30px; padding:1px; }
.weir-detail p { margin:5px 0 9px; }
.weir-detail .weir-clue { color:#aeebdc; }
.weir-detail small { display:block; margin-top:6px; color:#e5c795; line-height:1.4; font-size:14px; }
.weir-detail > small { min-height:2.8em; }
.weir-detail .release { width:100%; }
.weir-detail .holes button { flex:1; font-size:clamp(13px,1.2vw,16px); padding-inline:1px; }
.weir-detail button:is(:hover,:focus-visible,[aria-pressed=true]) { background:#346253; border-color:#f1cc8a; }
.holes i { display:block; width:24px; height:12px; margin:4px auto 6px; border:2px solid #b19f72; background:#0b1919; box-shadow:0 2px #8ec5ba; border-radius:50%; }
.holes [aria-pressed=true] i { background:#e3c387; box-shadow:none; }
@media(prefers-reduced-motion:no-preference) {
  .leaf { animation:float-back 4.8s ease-in-out 3; }
  .eddy { animation:circle 4.8s ease-out 3; }
  @keyframes float-back {
    0%,12% { transform:translate(52px,16px) rotate(-20deg); }
    38% { transform:translate(30px,-24px) rotate(-120deg); }
    65%,90% { transform:translate(0,0) rotate(20deg); }
    95%,100% { opacity:0; }
  }
  @keyframes circle { 0%,51%,90%,100% { opacity:0; } 55% { opacity:1; transform:scale(2.6); } 72% { transform:scale(.55); } }
  .spray { animation:weir-spray 1.55s ease-out infinite; transform-origin:0 4px; }
  @keyframes weir-spray { 0%,100% { transform:scaleY(.55);opacity:.6 } 34% { transform:scaleY(1.45);opacity:1 } }
}
@media(max-width:900px) {
  .weir-detail { width:min(325px,95%); bottom:4%; max-height:92%; overflow:auto; font-size:14px; }
}
</style>
