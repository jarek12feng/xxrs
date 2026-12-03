<script setup lang="ts">
import HandoffActor from '../presentation/handoff/HandoffActor.vue';
import HandoffReceiver from '../presentation/handoff/HandoffReceiver.vue';
import { useHandoffFeedback } from '../presentation/handoff/use-handoff-feedback';
import { handoffContent } from '../presentation/handoff/content';
import WalkingActor from "../scene2d/WalkingActor.vue";
import { useSceneApproach } from "../scene2d/use-scene-approach";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../core";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { heroArt } from "../presentation/art";
import { goldenStoryQuote } from "../golden-story/rules";
import { reunionDialogue } from './dialogue';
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
const fieldTopic = computed(() => reunionTeaching(props.game));
const fieldLesson = { ground: "护持", spirit: "护神", method: "运法" };
const present = computed(
  () =>
    reunionAvailable(props.game) &&
    !["none", "invited", "departed"].includes(r.value.stage),
);
const greeting = ref(r.value.stage === 'met');
watch(() => r.value.stage, (stage, before) => {
  greeting.value = stage === 'met';
  if (greeting.value) selected.value = '';
  if (stage === 'resolved' && (before === 'planned' || before === 'anchored')) {
    measurement.value = before === 'planned' ? '实测完成 · 用时一月，耗灵草 2' : '实测完成 · 用时一月';
    if (selected.value !== 'person') select('person');
  } else measurement.value = '';
});
const handoff=useHandoffFeedback(()=>props.game,()=>present.value && selected.value==='person');
const handoffFrame=handoff.frame;
function act(action: ReunionAction) {
  if(props.busy || goldenStoryQuote(props.game,{kind:'reunion',action}).error)return;
  if(action.kind==='share' && action.sharing==='public') {
    handoff.arm('su-tide-work',(before,after)=>before.goldenStory.reunion.stage==='resolved' &&
      after.goldenStory.reunion.stage==='shared' && after.goldenStory.reunion.sharing==='public' &&
      after.herbs===before.herbs+4 && after.seen.at(-1)!==before.seen.at(-1));
  } else handoff.cancel();
  emit('act',{type:'goldenStory',action:{kind:'reunion',action}});
}
const goal = computed(
  () =>
    ({
      none: "托驿使约在古渡相见，手头的事可先做妥。",
      invited: "循绳尺上的新记号，到古渡石台与苏婉宁会面。",
      met: "她要复测药路，你可借侧堤的潮势检验新法。商议彼此能承担的分工。",
      planned: "完成约定的侧堤实测。水下落点被侧浪遮住，绳尺和已学本领各有用处。",
      anchored: "归绳已系紧，侧浪正在回落。你们可以分头接住这一段潮势。",
      resolved: "实测已成。安全落点和完整底图，公开到哪一步，由两人商议。",
      shared: "实测批注已经分定，你们还有各自的下一程。",
      departed: "苏婉宁已往下游复测。古渡信路仍通，此处留下你们共同的测读。",
    })[r.value.stage],
);
const walkReady=ref(false);
const approach=useSceneApproach({animated:()=>walkReady.value && props.game.social.gender==='male',initial:{x:25,y:83}});
function select(id:string) {
 greeting.value = false;
 handoff.cancel();
 approach.cancel();
 if(id==='exit'){emit('close');return;}
 selected.value='';
 const target=id==='tide' || id==='rope' ? {x:id==='rope'?53:61,y:85,face:id==='rope'?52:68}:{x:27,y:84,face:39};
 approach.walkTo({x:target.x,y:target.y},()=>{selected.value=id;},target.face);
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
      add("公开安全落点 · 得灵草4，私修批注自留", {
        kind: "share",
        sharing: "public",
      });
      add("暂留完整底图 · 得灵石8，先告知险点", {
        kind: "share",
        sharing: "private",
      });
    }
    if (r.value.stage === "shared")
      add("互留信路，各赴前程", { kind: "depart" });
  }
  const focus = selected.value;
  if (r.value.stage === 'met' || (r.value.stage === 'planned' && focus === 'person')) {
    for (const approach of ['ward', 'survey', 'edge'] as const) {
      if (focus === 'person' || (focus === 'tide' && approach === 'survey') || (focus === 'rope' && approach !== 'survey'))
        add(approachNames[approach], { kind: 'plan', approach });
    }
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
    class="reunion-scene"
    compact-inspector
    :class="{ greeting, 'partner-present': present }"
    image="/art/world-story/golden/tide-dike-council.webp"
    title="古渡侧堤 · 故人重逢"
    stage-key="golden-reunion"
    :goal="greeting ? '' : goal"
    :active="selected"
    :hotspots="[
      {
        id: 'person',
        kind: present ? 'person' : undefined,
        speaker: '苏婉宁',
        speechTurns: present ? (r.stage === 'met' ? reunionDialogue(r).slice(1) : reunionDialogue(r)) : undefined,
        speechAnchor: { x: 43, y: 32 },
        label: present
          ? (r.stage === 'met' ? '苏婉宁' : '苏婉宁 · 药路新图')
          : r.stage === 'departed'
            ? '留下的共同批注'
            : '绳尺与古渡信路',

        x: 38,
        y: 64,
      },
      ...(['met','planned','anchored'].includes(r.stage) ? [
        { id: 'rope', label: '侧堤归绳', x: 52, y: 69 },
        { id: 'tide', label: '水尺', x: 68, y: 60 },
      ] : []),
      { id: 'exit', label: '回古渡 · 可暂缓后续', x: 14, y: 65 },
    ]"
    @select="select"
    @close="selected = ''; approach.cancel(); handoff.cancel()"
  >
    <template #world>
      <p v-if="greeting && present" class="reunion-greeting" role="status">{{ reunionDialogue(r)[0] }}</p>
<HandoffReceiver class="reunion-hero" profile="su-tide-work" :character="heroArt(game.social.gender,game.realm)" :label="game.name" :position="approach.position.value" :facing="approach.facing.value" :frame="handoffFrame" v-slot="{active}">
  <WalkingActor v-show="!active" :character="heroArt(game.social.gender,game.realm)" :label="game.name" :position="approach.position.value" :moving="approach.moving.value" :frame="approach.frame.value" :facing="approach.facing.value" @ready="walkReady=$event" />
</HandoffReceiver>

      <HandoffActor
        v-if="present"
        class="reunion-partner"
        profile="su-tide-work"
        :frame="handoffFrame"
        fallback="/art/companionship/shentinglan-work.webp"
        label="苏婉宁在侧堤与你相对而立"
        :facing="-1" :fallback-facing="1"
      />
      <div v-if="handoffFrame" class="handoff-caption" role="status">
        <span>{{handoffFrame.phase==='receive' ? '你托住灵草包，她松开手，目光仍落在你这边' : handoffFrame.phase==='settle' ? '你将灵草收回身前，两人点头作别' : handoffContent['su-tide-work'].labels[handoffFrame.index]}}</span>
        <button @click="handoff.cancel">略过交接</button>
      </div>
      <div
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
      <span>{{ r.approach ? `分工：${approachNames[r.approach]}` : "分工未定" }} ·
        {{
          r.sharing === "public"
            ? "安全落点已公开"
            : r.sharing === "private"
              ? "完整底图暂留"
              : r.stage === "resolved" ? "实测已成" : "成果待议"
        }}</span>
      <strong v-if="measurement" class="reunion-receipt" role="status">{{ measurement }}</strong>
      <strong v-if="r.stage === 'shared'" class="reunion-receipt" role="status">
        {{ r.sharing === 'public' ? '药队已交酬谢 · 灵草 +4' : '船工已交勘路钱 · 灵石 +8' }}
      </strong>
    </template>
    <p v-if="selected === 'rope' && r.stage === 'planned' && publicChart" class="crew-note">
      头一道归绳已绕在外桩上。旁边的白布条，正对着你们合署图上的墨圈。
    </p>
    <p v-else-if="selected === 'rope' && r.stage === 'planned' && capability">
      水尺前正好能用{{ capability.name }}直接实测；也可在这里布锚，留一条沿绳过堤的退路。
    </p>
    <p v-else-if="r.stage === 'anchored' && selected !== 'person'">
      归绳已稳。苏婉宁压着外桩，等你沿绳下去。
    </p>
    <p v-if="publicChart && rows.some(row => row.action.kind === 'plan')">
      药船先系好了外桩。无论选哪处分工，沿绳布锚都只需一月。
    </p>
    <div
      v-for="row in rows"
      :key="JSON.stringify(row.action)"
      class="reunion-choice"
    >
      <button
        :disabled="busy || !!row.quote.error"
        @click="act(row.action)"
      >
        {{ row.label }}
      </button>
      <small v-if="!publicChart && row.action.kind === 'plan'">{{ reunionAnchorPlan(game, row.action.approach).note }}</small>
      <small v-if="row.quote.months">{{ row.quote.months }}月<template v-if="row.quote.herbs"> · 灵草 {{ row.quote.herbs }}</template></small>
      <small v-if="row.quote.error">{{ row.quote.error }}</small>
    </div>
    <p v-if="selected === 'person' && r.sharing && fieldTopic">
      {{ r.sharing === 'private' ? '船工记下了险点，完整底图仍由苏婉宁收着。' : '药队收到了安全落点，修行批注由你们各自留存。' }}
      你那份批注记着「{{ approachNames[r.approach!] }}」的经过。{{ game.goldenStory.teachings.includes(fieldTopic) ? '问法席上，这一法已经亲手试成。' : '带去问法席请教' + fieldLesson[fieldTopic] + '，可免去首段核验的一月，直接接着练。' }}
    </p>
    <details v-if="r.last" class="reunion-history"><summary>刚才的经过</summary><p>{{ r.last }}</p></details>

    <template #notes
      ><p>{{ r.last }}</p>
      <p>侧堤的约定只为同测药路。</p></template
    >
  </NarrativeStage>
</template>
<style scoped>
/* Extend the existing keyboard-accessible hotspot up to her face and shoulders. */
.partner-present :deep([data-hotspot="person"]::before) {content:"";position:absolute;bottom:50%;left:50%;width:clamp(64px,8vw,130px);height:28vh;transform:translateX(-38%)}
.greeting :deep([data-hotspot="person"]:not(:hover,:focus-visible) .hotspot-label) {opacity:0}
.reunion-greeting {position:absolute;left:38%;top:21%;max-width:min(21em,48%);margin:0;padding:10px 14px;color:#fff0d0;background:#18332be8;border-left:2px solid #cbb88b;line-height:1.6}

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
  margin: 12px 0;
}
.reunion-choice button {
  width: 100%;
  padding: 10px 12px;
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
  .reunion-scene :deep(.narrative-inspector:not(.narrative-notes)) {
    width: min(420px, 30%);
  }
}
</style>
