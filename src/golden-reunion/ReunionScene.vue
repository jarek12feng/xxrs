<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import SceneNotes from "../presentation/SceneNotes.vue";
import { gifts, publicThanks, privateThanks, knotEffect, knotVoice, giftVoice, surveyHerbs } from "./gifts";
import { materialStock } from "../economy/realm";
import { formatStones } from "../economy/stones";
import SuChartFigure from "../nascent-journey/SuChartFigure.vue";
import { suSounding } from "./rope-signal";
import { suAttire } from "../presentation/su-attire";
import HandoffActor from '../presentation/handoff/HandoffActor.vue';
import HandoffReceiver from '../presentation/handoff/HandoffReceiver.vue';
import { useHandoffFeedback } from '../presentation/handoff/use-handoff-feedback';
import { handoffContent } from '../presentation/handoff/content';
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { heroArt } from "../presentation/art";
import { useSceneScore } from "../presentation/scene-score";
import { goldenStoryQuote } from "../golden-story/rules";
import { reunionDialogue, reunionGreeting, reunionRuler } from './dialogue';
import {
  reunionAvailable,
  reunionAnchorPlan,
  reunionCapability,
  reunionTeaching,
  reunionAbility,
  approachNames,
  hasPublicReunionChart,
  type ReunionAction,
} from "./index";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const selected = ref("");
const r = computed(() => props.game.goldenStory.reunion);
const capability = computed(() => reunionCapability(props.game, r.value.approach));
const publicChart = computed(() => hasPublicReunionChart(props.game));
const measurement = ref("");
const paid = ref("");
const skill = computed(() => suSounding(props.game));
const signal = computed(() => r.value.stage === "planned" && r.value.approach === skill.value?.approach ? skill.value : undefined);
const signalFeedback = ref("");
const speech = computed(() => {
  if (r.value.stage === "met" && skill.value) return [skill.value.proposal];
  if (signal.value) return [signal.value.assignment];
  if (r.value.stage === "resolved" && signalFeedback.value && skill.value)
    return [skill.value.answer, ...reunionDialogue(r.value)];
  if (r.value.stage === "shared" && r.value.given) return [giftVoice(props.game,gifts[r.value.given].reply),knotVoice(props.game)];
  return reunionDialogue(r.value);
});
const fieldTopic = computed(() => reunionTeaching(props.game));
const fieldLesson = { ground: "护持", spirit: "护神", method: "运法" };
const present = computed(
  () =>
    reunionAvailable(props.game) &&
    !["none", "invited", "departed"].includes(r.value.stage),
);
const greeting = ref<'knot' | 'ruler' | null>(r.value.stage === 'met' ? 'knot' : null);
// Reopening the dike can show the greeting again, but only a new meeting earns the score.
const newMeeting = ref(false);
useSceneScore(() => newMeeting.value && greeting.value && present.value
  ? { chapter: "sea", music: "long-reunion", dialogue: true }
  : undefined);
const greetingButton = ref<HTMLButtonElement>();
const rulerLine = ref<HTMLButtonElement>();
const stage = ref<InstanceType<typeof NarrativeStage>>();
onMounted(() => greetingButton.value?.focus({ preventScroll: true }));
async function receiveRuler() {
  select('person');
  await nextTick();
  const scene = stage.value?.$el as HTMLElement | undefined;
  scene?.querySelector<HTMLElement>('.speech-content')?.focus({ preventScroll: true });
}
async function loosenKnot() {
  greeting.value = 'ruler';
  await nextTick();
  rulerLine.value?.focus({ preventScroll: true });
}
watch(() => props.game, (game, previous) => {
  const current = game.goldenStory.reunion;
  const earlier = previous.goldenStory.reunion;
  if (current === earlier) return;
  const { stage } = current, before = earlier.stage;
  if (current.last !== earlier.last) signalFeedback.value = "";
  if (current.mistakes > earlier.mistakes && signal.value) signalFeedback.value = current.last;
  if (stage === before) return;
  if (stage === 'shared') paid.value = current.sharing === "public" ? publicThanks+" 株" : privateThanks;
  newMeeting.value = before === 'invited' && stage === 'met';
  greeting.value = stage === 'met' ? 'knot' : null;
  if (signal.value && selected.value === 'rope') select('rope');
  if (stage === 'met') {
    selected.value = '';
    void nextTick(() => greetingButton.value?.focus({ preventScroll: true }));
  }
  if (stage === 'resolved' && (before === 'planned' || before === 'anchored')) {
    const spent = previous.herbs - game.herbs;
    measurement.value = "实测完成 · 用时一月" + (spent ? "，耗灵草 " + spent : "");
    if (before === "planned" && !spent && skill.value) signalFeedback.value = skill.value.success;
    if (selected.value !== 'person') select('person');
  } else measurement.value = '';
});
const handoff=useHandoffFeedback(()=>props.game,()=>present.value && selected.value==='person');
const handoffFrame=handoff.frame;
const rulerPoses = {
  offer: { src: "/art/reunions/su-offer.webp", label: "苏婉宁笑着将水尺递到你面前" },
  calm: { src: "/art/reunions/su-calm.webp", label: "苏婉宁并起两指，掌心向下压住侧浪" },
  measure: { src: "/art/reunions/su-measure.webp", label: "苏婉宁一手挽绳，一手将水尺垂向桩底" },
};
const failedPose = ref<keyof typeof rulerPoses>();
const rulerPose = computed(() => {
  if (handoffFrame.value) return;
  const key = greeting.value === "ruler" ? "offer"
    : selected.value === "rope" && signal.value
      ? signal.value.approach === "survey" ? "calm" : "measure"
      : undefined;
  return key !== failedPose.value ? key : undefined;
});
const pose = computed(() => {
  if (handoffFrame.value || greeting.value || rulerPose.value) return;
  if (r.value.stage === "shared" || r.value.stage === "anchored") return "close";
  if (r.value.stage === "resolved") return "unfold";
  if (selected.value === "rope" || (selected.value === "person" && signal.value?.approach === "ward")) return "close";
  if (selected.value === "tide" || r.value.stage === "planned") return "trace";
  return skill.value?.approach === "ward" ? "trace" : "unfold";
});
const poseLabel = {
  unfold: "苏婉宁双手展开测图",
  trace: "苏婉宁俯身指着图上的潮线",
  close: "苏婉宁收拢图卷，腾手接绳",
};
function act(action: ReunionAction) {
  if(props.busy || goldenStoryQuote(props.game,{kind:'reunion',action}).error)return;
  if(action.kind==='share' && action.sharing==='public') {
    handoff.arm('su-tide-work',(before,after)=>before.goldenStory.reunion.stage==='resolved' &&
      after.goldenStory.reunion.stage==='shared' && after.goldenStory.reunion.sharing==='public' &&
      materialStock(after,2)===materialStock(before,2)+surveyHerbs && after.seen.at(-1)!==before.seen.at(-1));
  } else handoff.cancel();
  emit('act',{type:'goldenStory',action:{kind:'reunion',action}});
}
const goal = computed(
  () =>
    ({
      none: "托驿使约在古渡相见，手头的事可先做妥。",
      invited: "循绳尺上的新记号，到古渡石台与苏婉宁会面。",
      met: "听苏婉宁说说，或到水尺和归绳旁看看。",
      planned: "完成约定的侧堤实测。水下落点被侧浪遮住，绳尺和已学本领各有用处。",
      anchored: "归绳已系紧，侧浪正在回落。你们可以分头接住这一段潮势。",
      resolved: "实测已成。安全落点和完整底图，公开到哪一步，由两人商议。",
      shared: "实测批注已经分定，你们还有各自的下一程。",
      departed: "苏婉宁已往下游复测。古渡信路仍通，此处留下你们共同的测读。",
    })[r.value.stage],
);
const walkReady=ref(false);
const approach=useSceneApproach({animated:()=>walkReady.value,initial:{x:25,y:83}});
function select(id:string) {
 greeting.value = null;
 handoff.cancel();
 approach.cancel();
 if(id==='exit'){emit('close');return;}
 selected.value=id;
 const target=id==='rope' ? {x:signal.value?71:53,y:85,face:52}
   : id==='tide' ? {x:79,y:85,face:88} : {x:27,y:84,face:39};
 approach.walkTo({x:target.x,y:target.y},undefined,target.face);
}
watch(present,()=>{approach.cancel();});
const rows = computed(() => {
  const list: { label: string; action: ReunionAction }[] = [];
  const add = (label: string, action: ReunionAction) =>
    list.push({ label, action });
  if (selected.value === "person") {
    if (r.value.stage === "none")
      add("托驿使回信 · 约在古渡", { kind: "invite" });
    if (r.value.stage === "invited") add("循新记号相见", { kind: "meet" });
    if (r.value.stage === "resolved") {
      add("公开安全落点 · 得"+publicThanks+" 株，私修批注自留", {
        kind: "share",
        sharing: "public",
      });
      add("暂留完整底图 · 得"+privateThanks+"，先告知险点", {
        kind: "share",
        sharing: "private",
      });
    }
    if (r.value.stage === "shared")
      add("互留信路，各赴前程 · 收下归潮结", { kind: "depart" });
  }
  const focus = selected.value;
  if (r.value.stage === 'met' || (r.value.stage === 'planned' && focus === 'person')) {
    for (const approach of ['ward', 'survey', 'edge'] as const) {
      if (approach === r.value.approach && signal.value) continue;
      if (focus === 'person' || (focus === 'tide' && approach === 'survey') || (focus === 'rope' && approach !== 'survey'))
        add(approachNames[approach], { kind: 'plan', approach });
    }
  }
  if (signal.value && focus === "rope") {
    add("收紧半尺", {kind:"cross",signal:"draw"});
    add("放出半尺", {kind:"cross",signal:"ease"});
  }
  if (r.value.stage === 'planned' && focus === 'rope')
    add("先系归绳，合力布锚", { kind: "anchor" });
  if (r.value.stage === 'planned' && focus === 'tide')
    add(reunionAbility[r.value.approach!].label, { kind: "useAbility" });
  if (r.value.stage === 'anchored' && (focus === 'tide' || focus === 'rope'))
    add("沿侧堤实测 · 先确认归绳已稳", { kind: "cross" });
  return list.map((row) => ({
    ...row,
    quote: goldenStoryQuote(props.game, {
      kind: "reunion",
      action: row.action,
    }),
  }));
});
</script>
<template>
  <NarrativeStage
    ref="stage" class="reunion-scene"
    compact-inspector
    image="/art/world-story/golden/tide-dike-council.webp"
    title="古渡侧堤 · 故人重逢"
    stage-key="golden-reunion"
    :goal="greeting && present ? '' : goal"
    :active="selected"
    :hotspots="[
      {
        id: 'person',
        kind: present ? 'person' : undefined,
        hitArea: present ? { x: 39, y: 55, width: 15, height: 54 } : undefined,
        speaker: '苏婉宁',
        speechTurns: present ? speech : undefined,
        speechAnchor: { x: 43, y: 32 },
        label: present
          ? (r.stage === 'met' ? '苏婉宁' : '苏婉宁 · 潮隙灵脉')
          : r.stage === 'departed'
            ? '留下的共同批注'
            : '绳尺与古渡信路',

        x: 38,
        y: 64,
      },
      ...(['met','planned','anchored'].includes(r.stage) ? [
        { id: 'rope', label: '侧堤归绳', labelOnly: true, x: signal ? 58 : 52, y: signal ? 46 : 69 },
        { id: 'tide', label: '水尺', labelOnly: true, x: 88, y: 61 },
      ] : []),
      { id: 'exit', label: '回古渡', labelOnly: true, x: 14, y: 65 },
    ]"
    @select="select"
    @close="selected = ''; approach.cancel(); handoff.cancel()"
  >
    <template #world>
      <div v-if="greeting && present" class="reunion-opening" :class="{ unbound: greeting === 'ruler' }">
        <div class="ruler-detail" aria-hidden="true"><i></i><i></i></div>
        <button v-if="greeting === 'knot'" ref="greetingButton" class="reunion-line" type="button" @click="loosenKnot">
          <span>{{ reunionGreeting(game, !!skill) }}</span><small>下一句</small>
        </button>
        <button v-else ref="rulerLine" class="reunion-line" type="button" @click="receiveRuler">
          <small>{{ skill ? skill.elapsed + skill.gesture : "她按住尺身，抽出绳头，把尺递到你面前。" }}</small>
          <span>{{ reunionRuler }}</span>
          <small>接过水尺，商量分工</small>
        </button>
      </div>
<HandoffReceiver class="reunion-hero" profile="su-tide-work" :character="heroArt(game)" :label="game.name" :position="approach.position.value" :facing="approach.facing.value" :frame="handoffFrame" v-slot="{active}">
  <WalkingActor v-show="!active" :character="heroArt(game)" :label="game.name" :position="approach.position.value" :moving="approach.moving.value" :frame="approach.frame.value" :facing="approach.facing.value" @ready="walkReady=$event" />
</HandoffReceiver>

      <img v-if="present && rulerPose" :key="rulerPose" class="reunion-partner ruler-pose"
        :data-pose="rulerPose" :src="outfit('苏婉宁', 'brush') ?? rulerPoses[rulerPose].src" :alt="rulerPoses[rulerPose].label"
        @error="failedPose = rulerPose" />
      <SuChartFigure v-else-if="present && pose" class="reunion-partner chart-pose" :class="{seaward: selected === 'rope' || selected === 'tide'}"
        :pose="pose" :label="poseLabel[pose]" :data-pose="pose" />
      <HandoffActor
        v-if="present"
        v-show="!pose && !rulerPose"
        class="reunion-partner"
        profile="su-tide-work"
        :frame="outfit('苏婉宁') ? null : handoffFrame"
        :fallback="outfit('苏婉宁', 'brush') ?? suAttire.tide"
        label="苏婉宁在侧堤与你相对而立"
        :facing="-1" :fallback-facing="-1"
      />
      <img v-else-if="r.stage === 'departed'" class="reunion-chart-copy" src="/art/items/route-map.webp"
        :alt="r.sharing === 'public' ? '渡工留下的安全落点抄页' : '标着险点的薄页，完整底图已收走'"/>
      <div v-if="handoffFrame" class="handoff-caption" role="status">
        <span>{{handoffFrame.phase==='receive' ? '你托住灵草包，她松开手，目光仍落在你这边' : handoffFrame.phase==='settle' ? '你将灵草收回身前，两人点头作别' : handoffContent['su-tide-work'].labels[handoffFrame.index]}}</span>
        <button @click="handoff.cancel">略过交接</button>
      </div>
      <svg v-if="signal && selected === 'rope'" class="tide-signal" :class="{ lowered: signal.approach === 'ward' }" viewBox="0 0 200 95" fill="none" aria-hidden="true">
        <path v-if="signal.reply === 'draw'" d="M5 23Q77 126 193 31" />
        <path v-else d="M5 23L193 31" />
        <g v-if="signal.reply === 'draw'">
          <circle cx="74" cy="72" r="5" /><circle cx="97" cy="74" r="5" />
        </g>
        <g v-else><circle cx="101" cy="27" r="5" /><circle v-if="signal.approach === 'ward'" cx="126" cy="28" r="5" /></g>
      </svg>
      <div v-if="!signal || selected !== 'rope'"
        class="tide-mark"
        :class="{
          'crew-marked': publicChart && r.stage === 'planned',
          anchored: ['anchored', 'resolved', 'shared', 'departed'].includes(
            r.stage,
          ),
        }"
        aria-hidden="true"
      >
        <i></i><i></i><i></i>
      </div>
    </template>
    <template #status>
      <span v-if="r.approach && !measurement">分工：{{ approachNames[r.approach] }} ·
        {{
          r.sharing === "public"
            ? "安全落点已公开"
            : r.sharing === "private"
              ? "完整底图暂留"
              : r.stage === "resolved" ? "实测已成" : "成果待议"
        }}</span>
      <strong v-if="measurement" class="reunion-receipt" role="status">{{ measurement }}</strong>
      <strong v-if="r.stage === 'shared'" class="reunion-receipt" role="status">
        {{ r.given ? '婉宁已收下' + gifts[r.given].name + ' · 灵石 −' + formatStones(gifts[r.given].price) : r.sharing === 'public' ? '勘界堂已交酬谢' : '勘界堂已交勘路钱' }}{{ !r.given && paid ? ' · '+paid : '' }}
      </strong>
    </template>
    <p v-if="signalFeedback" role="status" class="reunion-response">{{ signalFeedback }}</p>
    <div v-if="signal && selected === 'person'" class="reunion-choice">
      <button :disabled="busy" @click="select('rope')">接过苏婉宁的尺绳</button>
    </div>
    <section v-if="signal && selected === 'rope'" class="rope-reading" aria-label="苏婉宁的尺绳">
      <p>{{ signal.sign }}</p>
      <small>合测一月，不耗灵草。失手退回石台，可再试。</small>
    </section>
    <p v-if="selected === 'tide' && r.stage === 'met'">前两处有尺数，侧堤这一栏还空着。两股回流撞在桩下，神识一触便散。</p>
    <p v-if="selected === 'rope' && r.stage === 'met'">
      {{ publicChart ? '外桩的白布对着合署图的墨圈。阵印已扣住头一道绳，可以从里侧量起。' : '外桩下有浪，绳还没系。沿桩往里走，涨潮前得回来。' }}
    </p>
    <p v-if="!signal && selected === 'rope' && r.stage === 'planned' && publicChart" class="crew-note">
      头一道归绳已绕在外桩上。旁边的白布条，正对着你们合署图上的墨圈。
    </p>
    <p v-else-if="!signal && selected === 'rope' && r.stage === 'planned' && capability">
      水尺前正好能用{{ capability.name }}直接实测；也可在这里布锚，留一条沿绳过堤的退路。
    </p>
    <p v-else-if="r.stage === 'anchored' && selected !== 'person'">
      归绳已稳。苏婉宁压着外桩，等你沿绳下去。
    </p>
    <p v-if="publicChart && rows.some(row => row.action.kind === 'plan')">
      外桩已有阵印。无论选哪处分工，沿绳布锚都只需一月。
    </p>
    <template v-if="selected === 'person' && r.stage === 'shared'">
      <SceneNotes v-if="!r.given" label="置办修行礼 · 可选一件" title="为苏婉宁置办修行礼">
        <div class="parting-gifts">
        <p>古渡器坊有两件镇舟之物。可送一件，或直接道别。现有 {{formatStones(game.stones)}}灵石。</p>
        <button v-for="(g,key) in gifts" :key="key"
          :disabled="busy || !!goldenStoryQuote(game,{kind:'reunion',action:{kind:'give',gift:key}}).error"
          @click="act({kind:'give',gift:key})">
          <img :src="g.art" alt="" />赠{{ g.name }} · {{ formatStones(g.price) }}灵石
          <small>{{ g.use }}{{ game.stones < g.price ? ' 还缺'+formatStones(g.price-game.stones)+'灵石。' : '' }}</small>
        </button>
      </div>
      </SceneNotes>
      <p class="crew-note">归潮结 · {{ knotEffect }}</p>
    </template>
    <div class="reunion-rows" :class="{paired: signal && selected === 'rope' || r.stage === 'resolved', planning: r.stage === 'met' && selected === 'person'}">
    <div
      v-for="row in rows"
      :key="row.label"
      :class="{wide: row.action.kind === 'anchor'}"
      class="reunion-choice"
    >
      <button
        :disabled="busy || !!row.quote.error"
        @click="act(row.action)"
      >
        {{ row.label }}
        <span v-if="row.action.kind === 'plan' && row.action.approach === skill?.approach"> · 尺绳合测</span>
        <span v-else-if="row.action.kind === 'plan' && !publicChart"> · 布锚 {{ reunionAnchorPlan(game, row.action.approach).months }} 月</span>
        <span v-if="row.action.kind === 'anchor'"> · {{ row.quote.months }} 月，实测另 1 月</span>
        <span v-else-if="row.quote.months && !('signal' in row.action)"> · {{ row.quote.months }} 月<template v-if="row.quote.herbs"> · 灵草 {{ row.quote.herbs }}</template></span>
      </button>
      <small v-if="row.quote.error">{{ row.quote.error }}</small>
    </div>
    </div>
    <details v-if="selected === 'person' && r.sharing && fieldTopic"><summary>侧堤批注 · {{fieldLesson[fieldTopic]}}</summary><p>
      {{ r.sharing === 'private' ? '勘界堂记下了险点，完整底图仍由苏婉宁收着。' : '勘界堂收到了安全落点，修行批注由你们各自留存。' }}
      你那份批注记着「{{ approachNames[r.approach!] }}」的经过。{{ game.goldenStory.teachings.includes(fieldTopic) ? '问法席上，这一法已经亲手试成。' : '带去问法席请教' + fieldLesson[fieldTopic] + '，可免去首段核验的一月，直接接着练。' }}
    </p></details>
    <details v-if="r.last" class="reunion-history"><summary>刚才的经过</summary><p>{{ r.last }}</p></details>

    <template #notes
      ><p>{{ r.last }}</p>
      <p>侧堤的约定只为同探潮隙。</p></template
    >
  </NarrativeStage>
</template>
<style scoped>
.reunion-partner.chart-pose { transform:scaleX(-1); width:17.25%; left:30.375%; }
.reunion-partner.chart-pose.seaward { transform:none; }
.reunion-partner.ruler-pose { width:28.4%; left:27%; }
.reunion-partner.ruler-pose[data-pose="offer"] { left:20.5%; }
.reunion-scene :deep(.scene-observation) { gap:6px; }
.reunion-rows { display:grid; gap:7px; }
.reunion-rows.paired { grid-template-columns: repeat(2,minmax(0,1fr)); }
.reunion-rows .wide {grid-column: 1/-1;}
@media (min-width: 1000px) {
  .reunion-rows.planning { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .reunion-rows.planning .reunion-choice button { width: 100%; min-height: 48px; white-space: normal; }
}
.reunion-scene :deep(.inspector-actions) { gap:6px; }
.reunion-scene :deep(.inspector-status) { padding-bottom:5px; }
.reunion-scene { --story-inspector-max-height:max(290px,calc(100dvh - 270px)); }
.tide-signal { position:absolute;left:47%;width:21%;top:54.5%;stroke:#f4d69c;stroke-width:3;filter:drop-shadow(1px 2px 2px #302313);pointer-events:none;z-index:1; }
.tide-signal.lowered { left:49%; width:19%; top:66%; transform:rotate(-20deg); transform-origin:2.5% 24%; }
.tide-signal circle {fill:#7e3328;stroke:#ffd896;stroke-width:2;}
.rope-reading small,.reunion-response {color:#efdaa6}
.reunion-chart-copy {position:absolute;left:35%;bottom:23%;width:7%;transform:rotate(-9deg) scaleY(.58);pointer-events:none}
.reunion-opening {
  position:absolute; left:42%; top:24%; width:min(420px,44%); z-index:3;
  color:#fff0d0; background:#102720f5; border-left:2px solid #cba971; pointer-events:auto;
}
.reunion-line {
  display:block; width:100%; padding:10px 14px; background:none; border:0;
  font:inherit; color:inherit; text-align:left; line-height:1.65;
}
.reunion-opening .reunion-line { font-size: clamp(16px, 1.1vw, 19px); }
:global(.large-reading .reunion-opening .reunion-line) { font-size: 20px; }
.reunion-line span { display:block; margin:4px 0 0; }
.reunion-line:focus-visible { outline:2px solid #f2d291; outline-offset:2px; }
.reunion-line small { display:block; color:#e5cca1; }
button.reunion-line { cursor:pointer; }
button.reunion-line:hover { background:#284438; }
button.reunion-line small:last-child { text-align:right; }
@media(prefers-reduced-motion:no-preference) {
  .reunion-opening, .unbound .reunion-line { animation:reunion-enter .22s ease-out; }
}
@keyframes reunion-enter { from { opacity:0; } to { opacity:1; } }
.ruler-detail {
  position:relative; width:110px; height:13px; margin:13px auto 0;
  border:1px solid #997146; border-radius:2px; transform:rotate(-7deg);
  background:repeating-linear-gradient(90deg,#68451f 0 1px,transparent 1px 8px) 4px 0/100% 5px no-repeat,
    linear-gradient(#d0aa6b,#ad7d44);
  transition:transform 360ms ease-out;
}
.ruler-detail i {
  position:absolute; top:-4px; left:30%; width:20px; height:17px;
  border:2px solid #e2c48e; border-radius:50%; transform:rotate(35deg);
  transition:transform 260ms ease-out, width 260ms ease-out, height 260ms ease-out;
}
.ruler-detail i+i { transform:translateX(8px) rotate(-35deg); }
.unbound .ruler-detail { transform:translateX(-16px) rotate(-2deg); }
.unbound .ruler-detail i { width:32px; height:2px; border-width:1px; transform:translate(28px,-5px) rotate(-12deg); }
.unbound .ruler-detail i+i { transform:translate(46px,-4px) rotate(14deg); }
@media(prefers-reduced-motion:reduce) {
  .ruler-detail,.ruler-detail i { transition:none; }
}
@media(max-width:650px) {
  .reunion-opening { left:30%; top:22%; width:65%; }
}

.reunion-hero,
.reunion-partner {
  position: absolute;
  bottom: 17%;
  height: 56%;
  width: 20%;
  object-fit: contain;
  object-position: bottom;
  pointer-events: none;
  filter: drop-shadow(0 10px 8px #0008);
}
.reunion-hero {
  left: 15%;
}
.reunion-partner {
  left: 29%;
}
.handoff-caption{position:absolute;left:16%;bottom:5%;max-width:60%;display:flex;gap:14px;align-items:center;padding:9px 14px;background:#102720ed;border:1px solid #baa77d;color:#f3e7cc;z-index:9;pointer-events:auto}
.handoff-caption button{padding:7px 10px;background:transparent;color:inherit;border:1px solid #baa77d;white-space:nowrap}
.tide-mark {
  position: absolute;
  left: 52%;
  top: 63%;
  width: 20%;
  height: 10%;
  border-bottom: 3px dashed #c9c393;
  transform: rotate(-10deg);
  pointer-events: none;
  display: flex;
  justify-content: space-between;
}
.tide-mark i {
  height: 100%;
  border-left: 4px solid #a5a17e;
}
.tide-mark.anchored {
  border-bottom-style: solid;
  border-color: #b5edd7;
}
.tide-mark.crew-marked i:first-child {
  border-left-color: #f2dfaf;
}
.tide-mark.crew-marked i:first-child::after {
  content: '';
  display: block;
  width: 13px;
  height: 8px;
  margin: 2px 0 0 -4px;
  background: #eee0bb;
  transform: rotate(16deg);
}
.reunion-choice {
  margin: 0;
}
.reunion-choice button {
  width: 100%;
  padding: 7px 9px;
  text-align: left;
  color: #fff1cf;
  background: #25443d;
  border: 1px solid #b8a777;
  border-radius: 4px;
}
.reunion-choice small {
  display: block;
  margin-top: 4px;
  color: #e0ceaa;
}
.reunion-choice button:disabled {
  opacity: 0.55;
}
.reunion-receipt { color: #eed69a; }
.reunion-hero { bottom:auto; width:20%; height:56%; transform:translate(-50%,-100%); }
.reunion-hero :deep(.character-sprite) { width:100%;height:100%;min-height:0; }
@media (min-width: 901px) {
  :global(body:has(.reunion-scene) .receipt-dock) {
    top: 60px;
    bottom: auto;
  }
  :global(body:has(.reunion-scene) .receipt-dock .action-feedback) {
    max-height: 150px;
  }
  .reunion-scene :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
    width: min(420px, 30%);
  }
}
</style>

<style scoped>
.parting-gifts {margin:8px 0;color:#f6db95}
.parting-gifts button:disabled {opacity:.65}
.parting-gifts button {background:#24453d;color:#ffebbf;border:1px solid #b39963;border-radius:4px;font-size:18px;width:100%;text-align:left;margin-top:6px;padding:8px 10px;line-height:1.45}
.parting-gifts img {float:left;width:42px;height:42px;object-fit:contain;margin:3px 10px 0 0}
.parting-gifts small {display:block;overflow:hidden}
</style>
