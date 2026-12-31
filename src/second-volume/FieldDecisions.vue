<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { fieldTreasures, type Site } from "./field-treasures";
import type { State } from "../world";
import { memoryFigure } from "../threshold/echo";
import { sceneFigure } from "./attire";
import { bladeLead } from "../high-realms/tide-blade";
import { risingSign } from "../high-realms/water-signs";
import { heartMemory } from "../high-realms/heart-mirror";

type Action = { months?: number; id: string; text: string; hint: string; blocked: string };
const props = defineProps<{
  game: State;
  alone?: boolean;
  actions: readonly Action[];
  locked: boolean;
}>();
defineEmits<{ take: [id: string] }>();
const picked = ref("");
const field = ref<HTMLElement>();
function close() {
  const previous = field.value?.querySelector<HTMLButtonElement>('.prop[aria-expanded="true"]');
  picked.value = "";
  previous?.focus({ preventScroll: true });
}
function inspect(id: string) {
  if (picked.value === id) return close();
  picked.value = id;
  void nextTick(() => field.value?.querySelector<HTMLButtonElement>(".confirm button:enabled")?.focus({ preventScroll: true }));
}
watch(
  () => props.game.qiJourney.volume!.step,
  () => {
    picked.value = "";
  },
);
const stage = computed(
  () => props.game.high?.scene ?? props.game.second!.scene,
);
const lead = computed(() => bladeLead(props.game));
const up = computed(() => risingSign(props.game.high?.started ?? 0, stage.value === "test"));
const turns = computed(() => props.game.foundationJourney.cliff?.turns ?? []);
const he = computed(() => sceneFigure(props.game, "贺崇"));
const split = computed(() => !props.game.high && stage.value === "split");
const echo = computed(() => {
  if (
    stage.value !== "heart" ||
    !props.game.high ||
    props.game.high.marks.includes("storm")
  )
    return;
  return memoryFigure(props.game,heartMemory(props.game).id);
});
const sampled = computed(() => props.game.high?.marks.includes("sample"));
const sites = computed<Site[]>(() => {
  const treasures = fieldTreasures(props.game);
  if (treasures.length) return treasures;
  if (split.value)
    return [
      ["scroll", "捞古卷", "manual-blade", 31, 58 + turns.value.length * 5],
      ["he", "托贺崇右臂", "", 50, 71],
      ["rope", "接腕绳", "", 70, 56],
    ];
  if (!props.game.high) {
    if (stage.value === "roads")
      return [
        ["estate", "晴川灵药谷", "", 22, 44],
        ["snow", "雪岭剑冢", "", 69, 38],
        ["frontier", "云外古阵", "", 84, 61],
      ];
    if (stage.value === "spring")
      return [
        ["inspect-blade", "剑痕", "sword", 40, 61],
        ["inspect-spring", "药香", "ziyun-root", 50, 43],
        ["inspect-breath", "回流", "route-map", 60, 61],
        ["liftFlag","揭苔","route-map",50,61],
        ["shareSpring","分旗","route-map",43,59],
        ["buySpring","换契","spirit-stone",57,59],
      ];
    if (stage.value === "letter")
      return [
        ["return", "还图", "route-map", 65, 57],
        ["reprint", "赔药重印", "route-map", 36, 48],
        ["silence", "不作解释", "family-letter", 65, 59],
      ];
    return [];
  }
  switch (stage.value) {
    case "return":
      return [["home", "青岳传剑", "sword", 71, 48]];
    case "lamp":
      return [["light", "七符灯", "spirit-lantern", 55, 52, ["fire"]]];
    case "moon":
      return [["share", "双月", "", props.alone ? 72 : 53, 60, ["own"]]];
    case "seals":
      return [
        ["seek-undercurrent-0", "上痕", "", 75, 39],
        ["seek-undercurrent-1", "下痕", "", 75, 64],
        ["follow-undercurrent", "潮隙", "route-map", 74, 55],
      ];
    case "test":
      return [
        ["seek-inkstone-0", "东峰", "", 80, 63],
        ["seek-inkstone-1", "西峰", "", 51, 63],
        ["follow-inkstone", "潜入砚池", "route-map", 70, 55],
      ];
    case "seal":
      return [["seal", "镇潮印", "/art/outer-sea/seal", 53, 52], ["manual", "澄息篇", "manual-breath", 78, 52]];
    case "afterbolt":
      return [["divideThunder", "分念护渡", "", 71, 74],["keepThunder","借雷击钟","",52,48]];
    case "one":
      return [
        ["follow-pear", "寻梨香", "family-letter", 76, 48],
        ["writeBack", "纸背", "family-letter", 49, 49],
        ["leaveSpace", "递笔", "", 49, 68],
      ];
    case "ford":
      return [
        ["follow-ruler", "拓岸边旧刻", "route-map", 47, 62],
        ["wake", "入水夺尺", "", 69, 74],
      ];
    case "oldCourt":
      return [["tryOldForm", "接剑", "", 49, 70]];
    case "oldHome":
      return [
        ["traceDoor", "拓府门", "family-letter", 65, 42],
        ["measurePear", "添一笔", "route-map", 79, 56],
        ["measure", "抚旧刻", "medicine-tag", 68, 66],
      ];
    case "oldFerry":
      return [
        ["pour", "斟茶", "/art/nascent-crossing/ceremony-tea-v1", 49, 68],
        ["oldKnot", "渡边旧物", "family-letter", 61, 38],
        ["oldPact", "旧药签", "medicine-tag", 65, 66],
      ];
    case "pool":
      return [
        ["embryo", "取剑胚", "tide-embryo", 43, 43],
        ["sword", "温剑", "tide-blade", 41, 43],
        ["fireBlade", "引地火", "spirit-lantern", 50, 51],
        ["lotus", "守首采", "/art/golden-artifact/dew-lotus", 60, 46],
        ["pool", "潜入毒池", "ziyun-root", 51, 69],
      ];
    case "assay":
      return [
        ["divide", "分半盏", "vial", 42, 48],
        ["redeem", "退订金", "spirit-stone", 60, 48],
        ["breakPact", "斩契印", "medicine-tag", 51, 69],
        ["sample", "蘸取旧液", "vial-refined", 60, 50],
        ["coldTest", "引冷泉", "vial", 48, 60],
        ["warmTest", "近火口", "spirit-lantern", 74, 60],
      ];
    case "root":
      return [
        ["returnPage", "还残页", "manual-breath", 42, 50],
        ["sellPage", "换护炉玉", "spirit-stone", 60, 50],
        ["cut", "断母茎", "ziyun-root", 46, 52],
        ["save", "分活根", "herbs", 68, 52],
        ["keep", "收根", "herbs", 61, 55],
      ];
    case "heart":
      return [
        [
          "break",
          props.game.high.marks.includes("storm") ? "再引雷" : "认下旧事",
          heartMemory(props.game).art,
          53,
          55,
        ],
        ["severHeart", "斩幻影", "sword", 86, 58],
      ];
    case "north":
      return [
        ["north", "切磋帖", "family-letter", 41, 46],
        ["pledgeBlades", "生死帖", "medicine-tag", 61, 46],
        ["oath", "邀阮芷", "spirit-lantern", 39, 68],
        ["practiceCut", "试收刀", "sword", 59, 68],
      ];
    case "release":
      return [
        ["trial", "镇三峰", "", 68, 52],
        ["fourthCut", "第四刀", "", 68, 32],
        ["edgeMark", "循刀痕", "", 52, 42],
        ["pin", "反穿阵钉", "", 84, 42],
        ["pull", "回第七针", "", 82, 66],
        ["decree", "遣门人", "", 54, 66],
      ];
    case "verdict":
      return [["restore", "显针纹", "", 68, 52]];
    default:
      return [];
  }
});
const objects = computed(() =>
  sites.value.flatMap(([id, label, art, x, y, alternatives]) => {
    const act = props.actions.find((a) => a.id === id);
    if (!act) return [];
    const options = alternatives
      ? props.actions.filter(a => a === act || alternatives.includes(a.id))
      : [act];
    return [{ act, label, art, x, y, options }];
  }),
);
const child = computed(() => stage.value === "one" && props.actions.some(a => a.id === "sign"));
const student = computed(() => objects.value.some(o => o.act.id === "tryOldForm"));
const focus = computed(() => objects.value.find(o => o.act.id === picked.value));
function escape(event: KeyboardEvent) {
  if (!picked.value) return;
  event.stopPropagation();
  close();
}
</script>
<template>
  <div
    v-if="lead || objects.length || child || stage === 'verdict'"
    ref="field"
    class="field"
    @keydown.esc="escape"
  >
    <button v-if="lead" type="button" class="prop blade-trace" data-artifact="tideBlade"
      :disabled="locked" :aria-expanded="picked === 'bladeTrace'"
      @click="picked = picked === 'bladeTrace' ? '' : 'bladeTrace'">
      <img src="/art/golden-artifact/tide-blade.webp" alt=""><span>{{ lead.clue }}</span>
    </button>
    <div v-if="lead && picked==='bladeTrace'" class="confirm blade-reading">
      <strong>离照法宝 · 潮纹剑</strong>
      <span>{{ lead.art }}</span>
      <span>{{ lead.path }}{{ lead.fire }}</span>
      <button type="button" @click="picked = ''">收起剑影</button>
    </div>
    <i v-if="student || child" class="pupil" :class="{ junior: student, bow: child && !objects.length }" role="img" :aria-label="student ? '剑院后学' : '持帖少年'"></i>
    <svg v-if="objects.some(o => o.act.id.startsWith('seek-'))"
      class="water-mirror" viewBox="0 0 320 180" aria-hidden="true">
      <template v-if="stage === 'test'">
        <defs>
          <linearGradient id="rain-peaks" x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="#123433" stop-opacity=".35"/><stop offset="1" stop-color="#9dd8cf" stop-opacity=".83"/>
          </linearGradient>
        </defs>
        <path fill="url(#rain-peaks)" d="M5 25l22 12 9-4 9 13 10 1 8 19 6-3 7 24 10-27 8 4 11-16 9 4 20-18 17 9 19-16 14 12 13-6 10 18 11 5 7 15 8-5 10 29 8-12 5-19 8 2 9-20 16-4 19-17Z"/>
        <path fill="none" d="M9 26q130-6 300 0M12 34h106m26 0h93M34 46h21m14 0h42m62-2h88M42 57h52m105 1h55m8 0h24M56 69h33m128 5h47m-42 6h23"/>
        <g fill="none" opacity=".7">
          <ellipse cx="83" cy="39" rx="52" ry="8"/><ellipse cx="83" cy="39" rx="37" ry="5"/>
          <ellipse cx="220" cy="55" rx="50" ry="6"/><ellipse cx="220" cy="55" rx="28" ry="3"/>
        </g>
      </template>
      <g v-else fill="none" stroke="#fff1c0">
        <path d="M30 22q46 4 59 0t65 3l15-2 9 4 17-3 27 2M51 29q50-7 109 2l34-1M33 119l43-5 65 3 23-6 29 5 20-2 9 3M60 121l54-1 44 2 24-4 13 3"/>
        <path v-for="i in 12" :key="i" :d="'M'+(48+i*12)+' 26v'+(i%3 ? 5 : 11)" />
      </g>
      <g v-for="i in [0,1]" :key="i" :transform="stage==='test' ? 'translate('+(i?78:245)+' 70)' : 'translate(122 '+(i?119:24)+')'">
        <g v-if="up===i" class="rising">
          <path d="M-22 7Q0 -5 22 7M-14 -2Q0 -11 14 -2M-7 -10Q0 -16 7 -10" stroke="#e5fff8" stroke-width="2"/>
          <circle cy="-21" r="3" fill="#defbf8"/>
        </g>
        <g v-else class="settling"><ellipse rx="33" ry="7"/><ellipse rx="21" ry="4"/></g>
      </g>
    </svg>
    <div v-if="echo" class="mirror-life">
      <img :src="echo.src" :class="{ reverse: echo.mirror }" alt="旧日幻影" />
    </div>
    <template v-if="split">
      <svg
        class="fault"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M238 469 L303 428 407 426 378 454 476 433 607 428 644 398 705 405 746 390"
          fill="none"
          stroke="#071919"
          :stroke-width="6 + turns.length * 4"
        />
        <path
          d="M252 460 L296 425 401 425 370 450 469 431 607 425 644 397 705 402 733 393"
          fill="none"
          stroke="#b9eeea"
          stroke-width="2"
        />
        <path
          :d="
            turns.includes('rope')
              ? 'M239 345 Q540 386 795 337'
              : 'M795 337 Q698 457 532 464 T204 476'
          "
          fill="none"
          stroke="#782d20"
          stroke-width="6"
        />
        <path
          :d="
            turns.includes('rope')
              ? 'M239 345 Q540 386 795 337'
              : 'M795 337 Q698 457 532 464 T204 476'
          "
          fill="none"
          stroke="#f7a258"
          stroke-dasharray="3 4"
          stroke-width="3"
        />
      </svg>
      <img
        v-if="he"
        class="rival"
        :class="{ reverse: he.mirror, safe: turns.includes('he') }"
        :src="he.src"
        alt="贺崇"
      />
      <svg
        class="wave"
        :style="{ height: 19 + turns.length * 6 + '%' }"
        viewBox="0 0 960 210"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="foam" x1="0" y1="0" x2="0" y2="1">
            <stop stop-color="#adede7" stop-opacity=".8" />
            <stop offset=".3" stop-color="#286370" stop-opacity=".74" />
            <stop offset="1" stop-color="#10313f" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path
          v-for="dy in [0, 23]"
          :key="dy"
          :transform="'translate(' + -dy * 2 + ' ' + dy + ')'"
          d="M-50 60 Q30 102 140 32 Q124 60 102 65 Q179 90 239 48 T359 21 Q313 27 310 57 Q386 91 498 47 T635 16 Q613 26 588 57 Q687 86 801 40 T1040 48 V245 H-50Z"
          fill="url(#foam)"
          stroke="#d9fffd99"
          stroke-width="3"
        />
      </svg>
      <span v-if="turns.includes('he')" class="saved hand">右臂稳住了</span>
      <span v-if="turns.includes('rope')" class="saved rope">腕绳已紧</span>
      <span v-if="turns.includes('scroll')" class="saved scroll">古卷入怀</span>
    </template>
    <div
      v-if="stage === 'assay' && sampled"
      class="copper"
      :class="{ poisoned: game.high?.marks.includes('poisoned') }"
    ></div>
    <svg
      v-if="stage === 'release' || stage === 'verdict'"
      class="needle-wheel"
      :class="{ open: stage === 'verdict' }"
      viewBox="-150 -150 300 300"
      aria-hidden="true"
    >
      <circle r="122" />
      <circle r="116" />
      <circle r="54" />
      <g
        v-for="n in 7"
        :key="n"
        :transform="'rotate(' + ((n - 1) * 360) / 7 + ')'"
      >
        <path d="M0 -134 L5 -110 L0 -68 L-5 -110Z" fill="#ffe5a1" />
        <path d="M0 -114 L89 -71 M0 -105 L45 -32" />
        <path
          v-if="stage === 'release'"
          d="M0 -108 Q-16 -65 0 -20"
          stroke="#ff7037"
          stroke-width="3"
        />
      </g>
    </svg>
    <svg v-if="stage==='spring' && game.second?.claim" class="claim-flag" viewBox="0 0 90 150" aria-hidden="true">
      <path d="M13 147L23 4" stroke="#5a3921" stroke-width="5"/>
      <path d="M21 12Q41 20 77 10L62 37L78 64Q45 72 18 64Z" fill="#29504b" stroke="#ecce8c" stroke-width="2"/>
      <path d="M24 40L45 24L61 40L42 56Z M37 40L44 32L51 40L43 48Z" fill="none" stroke="#e4c47a" stroke-width="2"/>
      <path d="M12 146Q26 120 7 106M14 126Q33 124 30 111M16 121Q0 120 6 108" stroke="#63834c" stroke-width="6" fill="none"/>
    </svg>
    <button
      v-for="{ act, label, art, x, y } in objects"
      :key="act.id"
      type="button"
      class="prop"
      :style="{ left: x + '%', top: y + '%' }"
      :data-field="act.id"
      :title="act.text + '　' + (act.blocked || act.hint)"
      :class="{ danger: ['pledgeBlades', 'breakPact', 'cut'].includes(act.id),
        relic: art.startsWith('/art/golden-artifact/') || act.id === 'prizeArt',
        vista: stage === 'lands' }"
      :disabled="locked"
      :aria-expanded="picked === act.id"
      @click="inspect(act.id)"
    >
      <svg v-if="stage === 'moon' && act.id === 'share'" class="moon-echo" viewBox="0 0 180 90" aria-hidden="true">
        <defs>
          <radialGradient id="moonlight" cx=".45" cy=".44">
            <stop stop-color="#ffffec"/>
            <stop offset=".52" stop-color="#ffffd2"/>
            <stop offset=".56" stop-color="#fdedac" stop-opacity=".68"/>
            <stop offset="1" stop-color="#fff2ce" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g v-for="i in 2" :key="i" :transform="i===1 ? 'translate(54 40)' : 'translate(123 50)'">
          <g class="tide" :class="{echo: i===2}">
            <circle r="42" fill="url(#moonlight)"/>
            <path stroke="#7299ac" opacity=".62" d="M-33 7h18m9 0h35M-32 16h28m6 0h13M-29 20h32" />
            <path stroke="#fff8d3" fill="none" d="M-45 16q33 9 85 0M-35 22q33 6 62 1M-21 26q18 3 40 0" />
          </g>
        </g>
      </svg>
      <img v-else-if="art" :src="(art.startsWith('/') ? '' : art.startsWith('tide-') ? '/art/golden-artifact/' : '/art/items/') + art + '.webp'" alt="" /><span>{{
        label
      }}</span>
    </button>
    <div v-if="focus" class="confirm" :class="{ alternatives: focus.options.length > 1 }">
      <template v-for="a in focus.options" :key="a.id">
        <button type="button" :data-commit="a.id" :disabled="locked || !!a.blocked" @click="$emit('take', a.id)">
          {{ a.text }}
        </button>
        <span><template v-if="a.months && (focus.art.startsWith('/') || a.id.startsWith('follow-') || stage==='moon' || ['home','sword','embryo','fireBlade','lotus'].includes(a.id))">{{ a.months }} 月 · </template>{{ a.hint || a.text }}<template v-if="a.blocked"> · {{ a.blocked }}</template></span>
      </template>
      <button type="button" @click="close">再看</button>
    </div>
  </div>
</template>
<style scoped>
.pupil {
  position:absolute; height:39%; aspect-ratio:1; left:69%; bottom:21%;
  background:url("/art/sect-return/disciples.webp") 50% 0 / 300% 200%;
  transform:translateX(-50%) scaleX(-1);
  filter:drop-shadow(2px 5px 4px #08181390);
}
.pupil.bow {background-position:100% 0; left:70%}
.pupil.junior {left:50%;bottom:36%;height:30%;background-position:0 0}
.field .prop:is([data-field=seal],[data-field=manual]) img {width:min(14vw,20vh);filter:drop-shadow(0 7px 9px #111) drop-shadow(0 0 17px #e5efb8b0)}
.field .prop[data-field=pour] img {width:min(14vw,22vh);aspect-ratio:1.7; filter:drop-shadow(0 6px 5px #09212d)}
.moon-echo {width:min(16vw,24vh);overflow:visible;filter:drop-shadow(0 2px 6px #193e5a)}
.moon-echo .echo {opacity:.86}
@media (prefers-reduced-motion:no-preference) {
  .moon-echo .tide {animation: moon-tide 4s ease-in-out infinite}
  .moon-echo .echo {animation-delay:.58s}
  .prop[data-field="home"] img {animation: return-blade 1.3s cubic-bezier(.17,.71,.26,1) both}
  .prop[data-field="light"] img {animation: lamp-wick 2.1s ease-in-out infinite alternate}
  .rising {animation:swell 2s ease-in-out infinite}
  .settling {animation:scatter 2s ease-out infinite}
}
@keyframes moon-tide {
  0%,100% {transform:translateY(5px) scaleY(.66);opacity:.72}
  45% {transform:translateY(-5px) scaleY(.9);opacity:1}
}
@keyframes return-blade {
  0% {opacity:0;transform: translate(190%,-65%) rotate(45deg) scale(.3)}
  58% {opacity:1;transform: translate(-22%,6%) rotate(-28deg)}
  100% {transform: rotate(-14deg);filter: drop-shadow(0 2px 7px #92fff5)}
}
@keyframes lamp-wick {to {filter: drop-shadow(0 0 17px #ffe18a)}}
@keyframes swell {0%{transform:translateY(5px);opacity:.5}75%,100%{transform:translateY(-14px)}}
@keyframes scatter {to{transform:scaleX(1.8);opacity:.06}}
.water-mirror {
  position:absolute; width:48%; left:41%; top:41%;
  fill:none; stroke:#b9f6ef; stroke-width:1.25;
  filter:drop-shadow(0 0 5px #6cdbc3); pointer-events:none;
}
.claim-flag {position:absolute;left:60%;bottom:24%;height:27%;filter:drop-shadow(0 4px 5px #06131688);}
.mirror-life {
  position: absolute;
  top: 28%;
  left: 57%;
  width: 26%;
  height: 48%;
  background: radial-gradient(ellipse, #d4f4ec5c, transparent 67%);
  mask-image: linear-gradient(
    transparent,
    black 14%,
    black 70%,
    transparent 96%
  );
}
.mirror-life img {
  width: 100%;
  height: 90%;
  object-fit: contain;
  object-position: center bottom;
  opacity: 0.76;
  filter: saturate(0.45) brightness(1.2) drop-shadow(0 0 12px #72c4c4);
}
.field,
.wave,
.fault {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.wave {
  mask-image: linear-gradient(
    to right,
    transparent,
    #000 12%,
    #000 58%,
    transparent 83%
  );
  top: auto;
  bottom: 4%;
  transition: height 0.65s ease;
  z-index: 1;
  animation: surge 3s ease-in-out infinite alternate;
}
.rival {
  position: absolute;
  left: 40%;
  bottom: 29%;
  width: 19%;
  height: 37%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(2px 6px 5px #031817bf);
  transform-origin: bottom;
  rotate: -7deg;
  transition: rotate 0.4s;
}
.reverse {
  transform: scaleX(-1);
}
.rival.safe {
  rotate: 0deg;
}
.prop,
.saved {
  position: absolute;
  z-index: 3;
  transform: translate(-50%, -50%);
  color: #ffedbd;
  font-size: clamp(14px, 1.17vw, 21px);
  white-space: nowrap;
}
.field .prop {
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 0;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
}
.field .prop span,
.saved {
  padding: 0.32em 0.75em;
  border-radius: 2em;
  border: 1px solid #cdb273;
  background: #0e2726ec;
  box-shadow: 0 0 14px #061b20;
}
.field .danger span {
  background: #542522ed;
  color: #ffcfac;
}
.field .prop:hover span,
.field .prop[aria-expanded="true"] span,
.field .prop:focus-visible span {
  background: #624725;
  border-color: #ffeda7;
}
.prop img {
  width: clamp(48px, 8vh, 115px);
  aspect-ratio: 1;
  object-fit: contain;
  filter: drop-shadow(0 0 10px #ffde80aa);
}
.prop.relic img {
  width: min(12vw, 16vh);
  margin-bottom: .3em;
  filter: drop-shadow(0 6px 5px #03141499) drop-shadow(0 0 9px #fce5a270);
}
.prop.relic[data-field="lotus"] img { width: min(10vw, 12vh); }
.prop.vista img {
  width: min(15vw, 22vh);
  aspect-ratio: 1.45;
  object-fit: cover;
  mask-image: radial-gradient(ellipse, black 44%, transparent 73%);
}
.prop.vista span { margin-top: -1em; z-index: 1; }
.prop:is(.relic,.vista):is(:hover,:focus-visible,[aria-expanded=true]) img {
  filter: drop-shadow(0 3px 4px #251c0d) drop-shadow(0 0 10px #ffe29a);
}
.hand {
  top: 71%;
  left: 49%;
}
.rope {
  top: 56%;
  left: 70%;
}
.scroll {
  top: 60%;
  left: 32%;
}
.saved {
  color: #c1f5e4;
  border-color: #97c4bc;
}
.confirm {
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: 3%;
  z-index: 6;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45em;
  padding: 0.7em;
  background: #0b211ffc;
  border: 1px solid #ac905f;
  font-size: clamp(14px, 1.1vw, 19px);
  pointer-events: auto;
}
.confirm button {
  cursor: pointer;
  color: #fee4b3;
  padding: 0.5em 0.8em;
  background: #1d4340;
  border: 1px solid #bfa878;
  border-radius: 4px;
}
.confirm.alternatives {
  display:grid;
  grid-template-columns:auto 1fr auto;
  text-align:left;
  line-height:1.35;
  max-height:33%;
  overflow:auto;
}
.confirm.alternatives button:last-child { grid-area:1 / 3; }
.confirm.alternatives [data-commit] { grid-column:1; padding:.36em .72em; }
.blade-trace { top: 49%; left: 50% }
.blade-trace img { width: 12vh; filter: drop-shadow(0 0 8px #adffed) }
@media (max-height: 620px), (max-width: 1050px) {
  .prop:is([data-field="fireBlade"], [data-field="pool"], [data-field="sword"], [data-field="lotus"]) img {
    width: 6vh;
  }
  .field .prop:is([data-field="fireBlade"], [data-field="sword"], [data-field="lotus"]) span {
    padding-inline: .45em;
  }
}
.field .blade-reading {
  left: 15%; right: 15%; gap: .25em .9em;
  color: #fff1ce; line-height: 1.55;
}
.blade-reading strong { color: #f7d080 }
.blade-reading span:last-of-type { text-wrap: pretty }
.needle-wheel {
  position: absolute;
  left: 47%;
  top: 26%;
  width: 42%;
  height: 54%;
  fill: #5f230e55;
  stroke: #e6ba71;
  stroke-width: 1.8;
  filter: drop-shadow(0 0 7px #ff873a);
  animation: kindle 2.1s ease-in-out infinite alternate;
}
.needle-wheel.open {
  filter: grayscale(0.9);
  opacity: 0.75;
  animation: none;
}
.copper {
  position: absolute;
  top: 40%;
  left: 60%;
  width: 2%;
  height: 17%;
  border-radius: 1em 0.3em;
  rotate: 30deg;
  background: linear-gradient(#ffec9f, #b67139, #181717);
  border: 1px solid #e1bc75;
  box-shadow: 0 0 24px #ffe49c85;
}
.poisoned {
  background: #151814;
}
@keyframes surge {
  to {
    transform: translateY(5%);
  }
}
@keyframes kindle {
  to {
    filter: drop-shadow(0 0 13px #fa5b25);
  }
}
@media (prefers-reduced-motion: reduce) {
  .wave,
  .needle-wheel,
  .rival {
    animation: none;
    transition: none;
  }
}
</style>
