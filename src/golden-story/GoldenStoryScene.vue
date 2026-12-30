<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import { formatStones } from "../economy";
import {characterArt,heroArt} from "../presentation/art";
import { directionPapers } from "./direction";
import { seaQuote } from "../outer-sea/rules";
import { outerSeaDialogue } from "../outer-sea/dialogue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import {
  goldenStoryQuote,
  teachingText,
  companionNews,
  goldenCooperation,
  type GoldenStoryAction,
} from "./rules";
import { companionLetterArchive } from "./companion";
import { spiritChoices, spiritPracticeView } from "./spirit-practice";
import MethodPracticeScene from './practices/method/PracticeScene.vue';
import PillPracticeScene from './practices/pill/PracticeScene.vue';
import GroundPracticeScene from './practices/ground/PracticeScene.vue';
import { teachingProof, teachingGreeting, teachingSpeaker, type TeachingMove, type TeachingResult } from "./teaching";
const props = defineProps<{
  game: State;
  busy: boolean;
  place: "home" | "sea" | "conclave";
}>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const g = computed(() => props.game.goldenStory);
const source = computed(() => props.place === 'conclave' ? 'seat' : 'public');
const teacher = computed(() => teachingSpeaker(props.game, source.value));
const teacherHere = computed(() => props.place !== 'home' && teacher.value.available);
const practice = computed(() => teacherHere.value && g.value.practice?.source === source.value ? g.value.practice : null);
const selected = ref(practice.value ? "teaching" : "");
// Shared history remains in the notes; foreground receipts belong to this visit.
const receipt = ref("");
const finished = ref<TeachingResult>();
watch(practice, (current, previous) => {
  finished.value = !current && previous?.source === source.value
    ? g.value.teachingPracticeResults.find(r => r.topic === previous.topic) : undefined;
});
watch(() => g.value.last, text => { receipt.value = text; });
watch(selected, () => { finished.value = undefined; receipt.value = ""; });
watch(() => props.place, () => { receipt.value = ""; selected.value = practice.value ? "teaching" : ""; });
const paper = computed(() => g.value.direction === "none" ? undefined : directionPapers[g.value.direction]);
const paperElement = ref<HTMLElement>();
watch(paperElement, element => {
  if (element && window.matchMedia?.("(max-width: 700px)").matches)
    element.scrollIntoView?.({block:"center"});
}, {flush:"post"});
const materialActive = computed(() => !!practice.value && practice.value.topic !== 'spirit');
const materialScene = computed(() => ({ method: MethodPracticeScene, pill: PillPracticeScene, ground: GroundPracticeScene })[practice.value?.topic === 'spirit' ? 'method' : practice.value?.topic ?? 'method']);
function practiceMove(move: string) {
  const action = { kind: 'practice', move: move as TeachingMove } as const;
  if (!props.busy && !goldenStoryQuote(props.game, action).error) emit('act', { type: 'goldenStory', action });
}
const tide = computed(() => props.place === "sea" && !g.value.tideComplete && !practice.value);
const tideHandoff = computed(() => props.place === "sea" && g.value.tideComplete && props.game.outerSea.pact === "none" && !practice.value);
const tideScene = computed(() => tide.value || tideHandoff.value);
const firstAtDike = computed(() => tideScene.value && !props.game.outerSea.met);
const meetingError = computed(() => seaQuote(props.game, { kind: "meet" }).error);
const stageGoal = computed(() => {
  if (props.place === "home") {
    if (!paper.value) return "窗下的旧册里，凝婴篇只剩卷名。想找后篇，得先问清该去哪里。";
    return props.game.goldenCore.farShore
      ? "出门的来路已经记下。窗下还留着当初问路的凭据。"
      : "引荐已备。出门到云壁前，试试新成的丹元。";
  }
  if (tideHandoff.value) return "潮隙下的灵脉已经显形。回古渡找顾沧遥和叶问苓商议是否公开潮图。";
  if (firstAtDike.value) return "一人在以丹元镇住阵石，一人在用旧图比对水痕。";
  if (tide.value) return "查清灵脉为何逆流，找出潮隙的入口。";
  return "";
});
const teachingPoint = computed(() => {
  if (!teacherHere.value) return { id: 'teaching', label: '问法石案', labelOnly: true, x: 40, y: 48 };
  const { name, actor } = teacher.value;
  const foot = materialActive.value ? { x: 76.5, y: 57 } : { x: tideScene.value ? 16 : 28, y: 88 };
  return { id: 'teaching', label: name, kind: 'person' as const, actor, foot,
    speechTurns: teachingGreeting(props.game, source.value, finished.value), x: foot.x, y: foot.y };
});
const dikeWorkers = computed(() => [
  { id:"gu", label:firstAtDike.value ? "修堤者" : "顾沧遥", kind:"person" as const, actor:outfit("顾沧遥") ?? "/art/conclave/gu-cangyao-v1.webp", x:52, y:66, foot:{x:52,y:82},
    speechTurns: firstAtDike.value ? outerSeaDialogue(props.game.outerSea, "gu", props.game.goldenStory, props.game.month) : undefined,
    speech: tideHandoff.value ? g.value.duty === "survey"
      ? "你报的时辰分毫不差！我这头刚挪开阵石，潮隙就开了。"
      : "你松手试试。阵石下还在响，灵脉已经接上了。"
      : g.value.observations.includes("flow") ? "回流的深浅有数了。等潮再涨一回，看这道水线还靠不靠得住。" : "系船的桩还在颤。你到阵石背水那面，帮我看一眼水往哪里回。" },
  { id:"ye", label:firstAtDike.value ? "观潮阵修" : "叶问苓", kind:"person" as const, actor:outfit("叶问苓") ?? "/art/conclave/ye-wenling-v1.webp", x:38, y:66, foot:{x:38,y:82},
    speechTurns: firstAtDike.value ? outerSeaDialogue(props.game.outerSea, "ye", props.game.goldenStory, props.game.month) : undefined,
    speech: tideHandoff.value ? "我把灵脉显形的那一刻记下来了。喘匀了再走，我等你。" : g.value.observations.includes("gauge") ? "新刻的这一线我记下了。再看一回潮，要是对得上，才好往旧图上落笔。" : "看潮尺。旧痕上头还有一道湿线。待浪头退了，把今日那一线刻出来。" },
]);
const withWorker = computed(() => tideScene.value && (selected.value === "gu" || selected.value === "ye"));
const discussingDuty = computed(() => tide.value && (selected.value === "duty" ||
  (withWorker.value && (g.value.observations.length === 2 || g.value.duty !== "none"))));
const reading = computed(() => selected.value === "gauge" || (tide.value && selected.value === "ye") ? "gauge"
  : selected.value === "flow" || (tide.value && selected.value === "gu") ? "flow" : undefined);
const hotspots = computed(() =>
  materialActive.value ? [
    teachingPoint.value,
    {id:'exit',label:props.place === 'conclave' ? '回会谷石台' : '回古渡',x:92,y:88},
  ] : props.place === "home"
    ? [
        { id: "direction", label: paper.value?.title ?? "远行引荐与传承目录", x: 50, y: 55 },
        { id: "letters", label: "旧友来信", x: 79, y: 52 },
        { id: "exit", label: "回凝丹旧居", x: 90, y: 56 },
      ]
    : [
        ...(tideScene.value ? dikeWorkers.value : []),
        ...(tide.value
          ? [
              { id: "gauge", label: "潮尺 · 对照水位", labelOnly: true, x: 88, y: 61 },
              { id: "flow", label: "堤缘阵石 · 测回流", labelOnly: true, x: 69, y: 72 },
              { id: "duty", label: "图台 · 商议分工", labelOnly: true, x: 23, y: 65 },
            ]
          : []),
        teachingPoint.value,
        ...(props.game.outerSea.cleared === 2
          ? [{ id: "record", label: "退潮旧录", labelOnly: !tideScene.value, x: tideScene.value ? 26 : 45, y: 68 }]
          : []),
        ...(props.game.conclave.depth === 2
          ? [{ id: "rubbings", label: "归潮拓本 · 三方回执", labelOnly: !tideScene.value, x: 59, y: 73 }]
          : []),
        { id: "letters", label: "旧友来信", labelOnly: !tideScene.value, x: 76, y: 77 },
        {
          id: "exit",
          label: props.place === "conclave" ? "回会谷石台" : tideHandoff.value ? "回古渡商议潮图" : "回古渡",
          x: 92,
          y: 55,
        },
      ],
);
watch(hotspots, objects => {
  if (selected.value && !objects.some(object => object.id === selected.value)) selected.value = "";
});
const rows = computed(() => {
  const list: { label: string; action: GoldenStoryAction; proof?: string }[] = [];
  if (selected.value === "direction" && g.value.direction === "none")
    list.push(
      {
        label: "向青岳宗求教后篇目录",
        action: { kind: "direction", choice: "sect" },
      },
      {
        label: props.game.journey.branch === "none" ? "以散修身份请人引荐" : "托药路引荐人写信",
        action: { kind: "direction", choice: "independent" },
      },
    );
  if (reading.value && !firstAtDike.value && !g.value.observations.includes(reading.value))
    list.push({
      label: reading.value === "gauge" ? "刻下今日满潮线" : "测读堤后回流",
      action: {
        kind: "observe",
        point: reading.value,
      },
    });
  if (discussingDuty.value && !firstAtDike.value) {
    if (g.value.duty !== "none")
      list.push({ label: "按分工复测一个潮期", action: { kind: "measure" } });
    for (const duty of ["ward", "survey"] as const) {
      if (duty === g.value.duty) continue;
      const { stones, herbs } = goldenStoryQuote(
        { ...props.game, goldenStory: { ...g.value, duty } },
        { kind: "measure" },
      );
      list.push({
        label: duty === "ward" ? `我来护堤 · 复测耗灵草 ${herbs}` : `我来校图 · 复测耗灵石 ${formatStones(stones)}`,
        action: { kind: "duty", duty },
      });
    }
  }
  if (selected.value === "record" && !g.value.oldRecord)
    list.push({
      label: "用温养与研修所得核对旧录",
      action: { kind: "oldRecord" },
    });
  if (selected.value === "teaching" && practice.value?.topic === 'spirit')
    for (const choice of spiritChoices)
      list.push({
        label: choice.move === "close" && !practice.value.spirit?.echoes
          ? "收念稳心 · 清除识压与线索" : choice.label,
        action:{kind:"practice",move:choice.move},
      });
  if (selected.value === "teaching" && !g.value.practice)
    for (const [topic, label] of [
      ["method", "演示旧法滞涩，问接续之法"],
      ["spirit", "记录潮压散神，问护神之法"],
      ["pill", "摊开药性记录，问成丹缺口"],
      ["ground", "画出灵流缺口，问灵地与护持"],
    ] as const)
      if (!g.value.teachings.includes(topic)) {
        const action = { kind: "ask", topic, source: source.value } as const;
        const proof = teachingProof(props.game, topic);
        const ready = proof && !goldenStoryQuote(props.game, { ...action, demonstrate: true }).error;
        list.push({ label, action, proof: ready ? proof.name : undefined });
      }
  if (selected.value === "rubbings" && g.value.rubbings.length < 2)
    for (const [recipient, label] of [
      ["chengyuan", "交澄渊维护拓本 · 换护持批注"],
      ["hengxuan", "交衡璇测阵拓本 · 换勘路批注"],
      ["zhaoshuang", "交照霜原卷拓页 · 换传承核对"],
      ["retain", "自留药息拓本 · 问药理省一月核验"],
    ] as const)
      if (!g.value.rubbings.includes(recipient))
        list.push({ label, action: { kind: "rubbing", recipient } });
  if (selected.value === "letters")
    list.push({ label: "收阅驿使带来的消息", action: { kind: "companion" } });
  return list.map((row) => ({
    ...row,
    quote: goldenStoryQuote(props.game, row.action),
  }));
});
const exercise = computed(() => practice.value?.topic === 'spirit' ? spiritPracticeView(practice.value) : null);
const cooperation = computed(() => goldenCooperation(props.game));
</script>
<template>
  <NarrativeStage
    class="golden-story"
    :class="{'teacher-present':teacherHere,'material-active':materialActive,demonstrating:!!practice,responding:practice?.step===1,'choice-grid':selected === 'rubbings' || (selected === 'teaching' && !g.practice)}"
    :image="
      place === 'home' ? '/art/golden-core/wayfarer-study.webp' : tideScene
        ? '/art/world-story/golden/tide-dike-council.webp'
        : '/art/important-scenes/dao-demonstration.webp'
    "
    :title="
      place === 'home'
        ? '凝丹后 · 问路'
        : tideScene
          ? '古渡旁 · 潮堤议事'
          : place === 'conclave'
            ? '诸宗会 · 问法席'
            : '古渡 · 公开论法处'
    "
    :compact-inspector="place === 'home'"
    :show-inspector="!materialActive"
    :stage-key="`golden-story-${place}`"
    :hotspots="hotspots"
    :active="selected"
    :goal="stageGoal"
    @select="$event === 'exit' ? emit('close') : (selected = $event)"
    @close="selected = ''"
  >
    <template #world
      ><img v-if="place === 'home'" class="desk-reader" :src="characterArt(heroArt(game),'idle')" :alt="game.name" /><span v-if="place === 'home' && paper" class="desk-bookmark" aria-hidden="true"></span><img v-if="practice" class="teaching-hero" :src="characterArt(heroArt(game),'guard')" alt="你在石案旁演法" /><div v-if="practice?.topic === 'spirit'" class="practice-table" :class="[`practice-${practice.topic}`, `step-${practice.step}`]" aria-live="polite">
        <span class="practice-title">{{ exercise?.title }}</span>
        <div v-if="practice.spirit" class="spirit-state" :class="{'anchored':practice.spirit.anchored,'overloaded':practice.spirit.pressure===2}" aria-label="听潮试阵状态">
          <b>{{ practice.spirit.anchored ? '本念已稳' : '本念未稳' }}</b>
          <div class="echoes"><i v-for="n in 2" :key="n" :class="{'traced':practice.spirit.echoes>=n}">{{ practice.spirit.echoes>=n ? '回声已辨' : '回声未明' }}</i></div>
          <span>识压 {{ practice.spirit.pressure }}/2 · 已辨 {{ practice.spirit.echoes }}/2</span>
        </div>
        <span>{{ exercise?.visual }} · {{ practice.step === 0 ? '初试' : '续试' }}</span>
      </div>
      <div v-if="materialActive" class="material-apparatus" aria-label="石案试法状态">
        <component :is="materialScene" :game="game" :busy="busy" @move="practiceMove" />
      </div>
    </template>
    <template v-if="place !== 'home' && (!selected || discussingDuty || selected === 'record')" #status
      ><span v-if="tide"
        >测读 {{ g.observations.length }}/2 · 分工
        {{
          g.duty === "ward" ? "护堤" : g.duty === "survey" ? "校图" : "未定"
        }}</span
      ><span v-else-if="!tideHandoff"
        >问法 {{ g.teachings.length }}/4 · 已分拓本
        {{ g.rubbings.length }}/2</span
      ></template
    >
    <template v-if="selected === 'direction'">
      <article v-if="paper" ref="paperElement" class="direction-paper" :class="g.direction" :aria-label="paper.title">
        <h3>{{ paper.title }}</h3><p>{{ paper.entry }}</p><small>{{ paper.signature }}</small>
      </article>
      <p v-else>书页边上写着一个“缺”字。你可以照着青岳宗的目录抄下卷次，也可以把想问的事托药路上的熟人带到古渡。</p>
    </template>
    <template v-if="withWorker && tideHandoff">
      <button :disabled="busy" @click="emit('close')">回古渡商议潮图</button>
    </template>
    <template v-if="firstAtDike && withWorker">
      <button :disabled="busy || !!meetingError" @click="emit('act', { type: 'outerSea', action: { kind: 'meet' } })">与两人互通姓名</button>
      <small v-if="meetingError">{{ meetingError }}</small>
    </template>
    <p v-else-if="firstAtDike && (reading || discussingDuty)">尺和水图都有人照看。修堤者牵着船缆，观潮阵修就站在图旁。</p>
    <p v-if="reading && g.observations.includes(reading) && !withWorker && !receipt">
      {{ reading === 'gauge' ? '今日满潮线已刻下。' : '堤后的回流已记入图。' }}
    </p>
    <p v-if="discussingDuty && !firstAtDike">
      {{ g.duty === "none"
        ? "复测时要有人稳阵，也要有人校图。你来选一项，另两人会接手余下的活。"
        : g.duty === "ward"
          ? "你与顾沧遥照看堤线，叶问苓核对潮尺。可按分工复测，或改领另一项。"
          : "你与叶问苓校图，顾沧遥照看堤线。可按分工复测，或改领另一项。" }}
    </p>
    <p v-if="selected === 'record'">
      旧主人研究的是潮息与护体。你自己的修行经历，或许能与旧录互相印证。
    </p>
    <p v-if="selected === 'teaching' && g.practice && !practice" role="status">
      原来的试法还留在{{ g.practice.source === 'seat' ? '会谷问法席' : '古渡公开论法处' }}。回那边的石案便可续试。
    </p>
    <template v-if="selected === 'teaching' && practice?.topic === 'spirit'">
      <p>{{ exercise?.clue }}</p>
      <p role="status">{{ practice.feedback }}</p>
      <small>试阵不耗年月。若借灵草稳住心神，需用两株。</small>
    </template>
    <p v-if="selected === 'rubbings'">
      原页灵纹每拓一次便消退一层，只能留下两份完整印痕；抄字留不住其中药息与潮势。每方至多一份，分出后不追回。自留药息拓本可在问成丹缺口时省一月核验，仍须亲手试过药性。原有宝物、法门与灵髓由你收好。
    </p>
    <p v-if="selected === 'letters' && !companionNews(game)">
      尚无相识旧友的来信。
    </p>
    <details v-if="selected === 'letters' && companionLetterArchive(game).length">
      <summary>已收来信与旧笺落款</summary>
      <p v-for="letter in companionLetterArchive(game)" :key="letter.month">第{{ letter.month }}月 · {{ letter.text }}</p>
    </details>
    <div
      v-for="row in rows"
      :key="JSON.stringify(row.action)"
      class="story-choice"
    >
      <button
        :disabled="busy || !!row.quote.error"
        @click="emit('act', { type: 'goldenStory', action: row.action })"
      >
        {{ row.label }}</button
      >
      <button v-if="row.proof && row.action.kind === 'ask'" class="demonstrate" :disabled="busy"
        @click="emit('act', { type: 'goldenStory', action: { ...row.action, demonstrate: true } })">
        凭{{ row.proof }} · 直试变招
      </button>
      <small v-if="row.quote.months || row.quote.stones || row.quote.herbs">
        {{ row.quote.months }} 月<template v-if="row.quote.stones"> · 灵石 {{ formatStones(row.quote.stones) }}</template><template v-if="row.quote.herbs"> · 灵草 {{ row.quote.herbs }}</template>
      </small>
      <small v-if="row.quote.error">{{ row.quote.error }}</small>
    </div>
    <details v-if="selected === 'teaching' && !practice && g.teachings.length">
      <summary>已问过的批注 · {{ g.teachings.length }} 项，翻阅不耗年月</summary>
      <p v-for="topic in g.teachings" :key="topic">{{ teachingText[topic] }}</p>
    </details>
    <p v-if="receipt && !g.practice" role="status">{{ receipt }}</p>
    <template #notes
      ><p>
        潮堤：{{ g.tideComplete ? "已完成实测" : "未完成实测" }}；旧录：{{
          g.oldRecord ? "已以实际修行核对" : "尚未核对"
        }}。
      </p>
      <p>
        护持批注：{{ cooperation.harbor ? "已获" : "无" }}；勘路批注：{{
          cooperation.charts ? "已获" : "无"
        }}；照霜核对：{{ cooperation.frost ? "已约" : "无" }}。
      </p>
      <p v-if="g.rubbings.includes('retain')">自留药息拓本：问成丹缺口省一月核验。</p>
      <p>{{ g.last }}</p></template
    >
  </NarrativeStage>
</template>
<style scoped>
.desk-reader { position:absolute; left:11%; bottom:10%; width:21%; height:59%; object-fit:contain; object-position:bottom; pointer-events:none; filter:drop-shadow(1px 4px 3px #382c2640); }
.desk-bookmark { position:absolute; left:52%; top:54%; width:1%; height:5%; background:#875643; transform:rotate(14deg); pointer-events:none; }
.direction-paper { margin:8px 0; padding:12px 16px; background:#e4d7b7; color:#392e23; border-inline-start:3px solid #8d5642; font-family:serif; }
.direction-paper.independent { background:#d9cead; border-inline-start-color:#5f7261; }
.direction-paper h3,.direction-paper p { margin:.3em 0; color:#392e23; }
.direction-paper small { display:block; text-align:right; color:#70513b; }

@media (min-width: 920px) {
  .choice-grid :deep(.inspector-actions) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .choice-grid :deep(.inspector-actions > :not(.story-choice)) { grid-column: 1 / -1; }
  .choice-grid .story-choice { margin: 0; }
}
.story-choice {
  margin: 12px 0;
}
.story-choice button {
  padding: 10px 14px;
  display: block;
  background: #25443d;
  color: #fff1cf;
  border: 1px solid #b8a777;
  border-radius: 5px;
  text-align: left;
}
.story-choice button.demonstrate { margin-top: 4px; padding: 6px 12px; color: #ffe09c; background: #1b302c; }
.story-choice button:disabled {
  opacity: 0.55;
}
.story-choice small {
  display: block;
  color: #e0ceaa;
  margin-top: 5px;
}
.golden-story :deep(.scene-landscape) {
  background-size: 100% 100%;
}
.golden-story :deep(.narrative-inspector:not(.narrative-notes, .conversation-dock)) {
  width: min(430px, 36%);
  top: auto;
  bottom: 20px;
  height: auto;
  max-height: 54%;
}
.golden-story :deep(.scene-actor:is([data-hotspot="gu"],[data-hotspot="ye"])) {width:20%;height:48%;}
.golden-story :deep(.narrative-hotspot[data-hotspot="duty"]) { z-index: 6; }
</style>

<style scoped>
.teaching-hero{position:absolute;left:44%;bottom:14%;height:50%;width:18%;object-fit:contain;filter:drop-shadow(0 10px 8px #0008)}
.practice-table{position:absolute;left:19%;top:29%;width:35%;height:42%;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff0c9;background:radial-gradient(ellipse,#163b3bd9,#101c2388 65%,transparent 72%);text-shadow:0 2px 5px #000;pointer-events:none}
.practice-title{font-size:1.25rem;letter-spacing:.16em}.practice-diagram{position:relative;width:76%;height:58%;display:flex;align-items:center;justify-content:center;gap:10%}.practice-diagram i{display:block;width:25%;height:60%;border:3px solid #dfc587;border-radius:50%;box-shadow:0 0 18px #70e6df88;background:#28505c55;transition:transform .6s,border-color .6s,background .6s}
.practice-diagram i:nth-child(3){display:none}.practice-method.step-1 .practice-diagram i{transform:translateX(20%) rotate(45deg);border-color:#81e6ce}.practice-method.step-1 .practice-diagram i:nth-child(2){transform:translateX(-20%) rotate(-45deg)}
.practice-spirit .practice-diagram i:first-child{width:13%;height:25%;background:#fcebb7}.practice-spirit .practice-diagram i:nth-child(2){position:absolute;width:75%;height:95%;border-style:dashed}.practice-spirit.step-1 .practice-diagram i:nth-child(2){border-style:solid;border-color:#78d4c9}
.practice-pill .practice-diagram i{border-radius:8% 8% 45% 45%;background:linear-gradient(#718578 45%,#99c6b0 46%)}.practice-pill.step-1 .practice-diagram i{background:linear-gradient(#8b908077 20%,#b5dbbd 24%)}
.practice-ground .practice-diagram i{border-radius:12%;transform:rotate(45deg);border-style:dashed}.practice-ground.step-1 .practice-diagram i{border-style:solid;border-color:#7fddce}
@media(prefers-reduced-motion:reduce){.practice-diagram i{transition:none}}
</style>

<style scoped>
.teacher-present :deep(.scene-actor[data-hotspot="teaching"]) {width:24%;height:62%;}
.demonstrating :deep([data-hotspot="teaching"] .hotspot-actor) {filter:drop-shadow(0 10px 8px #0007) drop-shadow(0 0 9px #83d8cb55);}
.responding :deep([data-hotspot="teaching"] .hotspot-actor) {filter:drop-shadow(0 10px 8px #0007) drop-shadow(0 0 12px #e2ca8766);}
.teacher-present .practice-table{left:36%;top:40%;width:23%;height:31%}
</style>

<style scoped>
.spirit-state{width:95%;display:flex;align-items:center;flex-direction:column;gap:12px;padding:8px;font-size:13px}
.spirit-state b{border:2px dashed #d9bd79;border-radius:50%;padding:10px;box-shadow:0 0 12px #d9bd7960}
.spirit-state.anchored b{border-style:solid;background:#315e55}.spirit-state.overloaded b{box-shadow:0 0 22px #ee8866}
.echoes{display:flex;gap:10px}.echoes i{font-style:normal;padding:8px 5px;border:1px dashed #b8c6bf;border-radius:12px;color:#c5ccc8}
.echoes i.traced{border-style:solid;color:#fff2bc;background:#2e6c65;box-shadow:0 0 10px #8bdfce55}
</style>

<style scoped>
.material-state{display:flex;flex-direction:column;gap:12px;padding:14px;font-size:13px}.material-state b{padding:10px;border:2px solid #81c9b1;background:#183b40bb;border-radius:50%}.material-state.pill b{border-radius:5px 5px 20px 20px}.material-state.ground b{border-radius:4px;border-style:dashed}
</style>

<style scoped>
.material-apparatus{position:absolute;left:2%;top:6%;width:71%;max-height:91%;overflow:auto;pointer-events:auto;z-index:2;scrollbar-width:thin}
.material-apparatus :deep(section){width:100%;max-width:none;box-sizing:border-box}
.material-apparatus :deep(section > header){height:auto;min-height:0;padding:0 0 7px}
.material-active .teaching-hero{left:81%;bottom:43%;height:36%;width:16%;pointer-events:none}
.material-active :deep(.scene-actor[data-hotspot="teaching"]) {width:17%;height:38%;}
@media(max-width:760px){.material-apparatus{left:2%;width:73%;top:20%;max-height:68%}}
</style>
