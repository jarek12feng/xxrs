<script setup lang="ts">
import {luPresent,yuArchive} from "./timeline/cultivators";
import { shrineBed } from "./world-revisits/seasons";
import ShrineBed from "./world-revisits/ShrineBed.vue";
import MistRecordReading from "./MistRecordReading.vue";
import { familyQuestPlace } from "./expedition/progression";
import { mistRootPractice } from "./mist";
import WoodenArrow from "./presentation/WoodenArrow.vue";
import { formatStones } from "./economy";
import {actorAppearance, sceneSpeakerArt} from './presentation/art';
import {mistCast} from "./scene2d/actor-anchors";
import { senseLimit } from "./spirit";
import MistLetter from "./scene2d/MistLetter.vue";
import MistGateControls from "./scene2d/MistGateControls.vue";
import MistTrace from "./scene2d/MistTrace.vue";
import MistWorld from "./scene2d/MistWorld.vue";
import ItemArt from "./presentation/ItemArt.vue";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import NarrativeStage, { type SceneHotspot } from "./scene2d/NarrativeStage.vue";
import SceneResponse from "./SceneResponse.vue";
import type { ActionReceipt } from "./action-feedback";
import {
  mistScenes,
  mistHomeBody,
  mistPartner,
  mistQuote,
  mistGoal,
  mistError,
  companion,
  actionError,
  type State,
  type Intent,
  type MistAction,
} from "./core";
const props = defineProps<{
  game: State;
  busy: boolean;
  receipt?: ActionReceipt | null;
}>();
const emit = defineEmits<{ act: [intent: Intent]; cultivate: []; familyTrail: []; road: [] }>();
const panel = ref<HTMLElement>();
const archive=computed(()=>!luPresent(props.game)||yuArchive(props.game));
const m = computed(() => props.game.adventure.mist);
const bedInspected = ref(false);
const bed = computed(() => m.value.stage === "shrine" ? shrineBed(props.game) : null);
const rootPractice = computed(() => mistRootPractice(props.game));
const familyTrailNote = computed(() => {
  if (props.game.journey.maps.sea === 3) return "亲笔信已经送到陆家。拓纸收在身边，还可以翻看那天的回话。";
  if (props.game.journey.maps.sea === 2) return "守灯人的信已写好，回信的地址就在封上。再走一程，陆家人便能拆信了。";
  if (props.game.journey.maps.peak === 2 && props.game.journey.maps.sea === 0) return "雾岭的阵已经过了，石壁上的航线还等着抄进图里。";
  if (props.game.journey.maps.valley === 2 && props.game.journey.maps.peak === 0)
    return props.game.journey.approach === "rescue"
      ? "采药人已经脱险。他指出药篓上的三道刻痕，顺着它们可以去雾岭。"
      : "谷中的笔记已经保住。旧营的药篓上还有三道刻痕，等你回去比对。";
  switch (familyQuestPlace(props.game)) {
    case "valley": return "墙上只刻了当年的约定。要问陆家人如今的下落，还得从回春谷药队歇过脚的那处营地查起。";
    case "peak": return "谷中留下的刻痕已经抄清。把拓纸贴着旧图折好，下一段去雾岭找航线。";
    case "sea": return "雾岭的航图已经在手。旧墙上的字可以带到海上，问问那盏孤灯下的人。";
  }
});
const reveal = async () => {
  await nextTick();
  if (!panel.value?.closest(".immersive-shell"))
    panel.value?.scrollIntoView({ block: "start", behavior: "instant" });
};
onMounted(reveal);
watch(() => m.value.stage, reveal);
const scene = computed(() => {
  const base = mistScenes[m.value.stage];
  if (m.value.stage === "home")
    return { ...base, body: mistHomeBody(props.game) };
  if (m.value.stage === "garden" && m.value.garden)
    return {
      ...base,
      body: "水沿石渠流过草根，引灯草的叶子舒展开来。石角把药篓放在脚边，抬手指向陈渡当年折回的山径。",
    };
  if (m.value.stage === "station" && m.value.station)
    return {
      ...base,
      body: "石阵上，归线先亮，送信的那道槽随后应了一下。石上的旧信被轻轻托起，纸角离地片刻，又落回原处。",
    };
  if (m.value.stage === "camp" && m.value.passed)
    return {
      ...base,
      body: "来信已经读完，探灵灯静静亮在航图旁。那些没来得及问的人、没走完的路，都还在那里。你可以带着新的本领回头看看，也可以先回坊市，听听等你归来的人想说什么。",
    };
  if (m.value.stage === "shrine" && m.value.revisited)
    return {
      ...base,
      title: "旧山祠 · 归灯长明",
      image: "/scenes/shrine-relit.jpg",
      body: "避难室里亮着灯。有人背着药篓走到檐下，朝墙上的归路标记一指，身后的人便跟了上来。",
    };
  return base;
});
const person = computed(() => m.value.stage === "garden"
  ? { name: "石角", portrait: "/art/scene2d/shijiao-gardener-v1.webp" } : mistPartner(props.game));
const cast = computed(() => mistCast(m.value.stage));
const atTrace = computed(() => m.value.stage === "garden" || m.value.stage === "station");
const companionName = computed(() =>
  props.game.social.met
    ? companion(props.game)?.name || "相识的同行者"
    : "相识的同行者",
);
const locked = computed(
  () =>
    props.busy ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.social.arena.duel,
);
type Choice = { action: MistAction; label: string; hint: string };
const choices = computed<Choice[]>(() => {
  const r = m.value;
  if (
    r.passed &&
    ["garden", "station"].includes(r.stage) &&
    (r.stage === "garden" ? r.garden : r.station)
  )
    return [
      {
        action: "home",
        label: "带着补全的往事回坊市",
        hint: "也可返回行营重访旧山祠；不会重复闯关或领取关系奖励",
      },
    ];
  switch (r.stage) {
    case "letter":
      return [
        {
          action: "accept",
          label: "把信收进行囊",
          hint: "收好半枚护路印，从旅亭动身去雾岭",
        },
      ];
    case "camp":
      return [];
    case "garden":
      return r.garden
        ? [
            {
              action: "gate",
              label: "带引灯叶前往回声阵",
              hint: "把引灯叶系在归绳上",
            },
          ]
        : [
            {
              action: "tend",
              label: "将四株灵草揉进渠泥",
              hint: "用去灵草 4 株，先保住细根",
            },
            {
              action: "attune",
              label: rootPractice.value?.label ?? (r.lamp ? "用探灵灯照见根脉" : "沿根脉疏通石渠"),
              hint: rootPractice.value?.hint ?? (r.lamp
                ? "以灯纹辨认堵塞处，不耗灵草"
                : !luPresent(props.game)?"医道心得 2，或按陆家旧图疏通":"医道心得 2，或请同行陆迟协作；不耗灵草"),
            },
          ];
    case "station":
      return r.station
        ? [
            {
              action: "gate",
              label: "循归阵节拍前往雾海",
              hint: "把两道灵脉的节拍带进阵门",
            },
          ]
        : [
            {
              action: "decode",
              label: "按住阵心，对照两道灵脉",
              hint:
                props.game.adventure.road.solution === "array"
                  ? "沿用青嶂关归阵手法；独自辨阵，不需同行或额外资源"
                  : `神识 8 / 心得 2，或${companionName.value}协作；不消耗资源`,
            },
          ];
    case "gate":
      return [];
    case "archive":
      return [
        {
          action: "read",
          label: "读完记录，带上探灵灯归来",
          hint: "获得照见隐藏灵痕的能力；想到旧山祠那堵看不透的墙",
        },
      ];
    case "home":
      return [
        ...(!r.settled
          ? [
              {
                action: "share" as const,
                label: archive.value?"把名单交给陆家掌簿人":props.game.journey.maps.sea === 3 ? "合抄记录，托药船捎去陆家" : r.partner === "solo" ? "把带回的记录递给陆迟" : "坐下来，合抄护送名单",
                hint:
                  r.partner === "companion"
                    ? "记下这次同行的约定，好感最多增加 8"
                    : archive.value?"核对两枚护路印":r.partner === "luchi"
                      ? "陆迟记住这次分工与约定，道友信任最多增加 1"
                      : "陆迟在坊市等这份记录，归灯旁留着一张空凳",
              },
            ]
          : []),
        {
          action: "shrine",
          label: r.revisited ? "回看已点亮的山祠" : "带灯重访救过药工的山祠",
          hint: r.revisited
            ? "归灯已亮，本章完成；可回顾墙后的誓言"
            : "灯光能照出那堵墙后的灵痕，也许还有一条被遗忘的路",
        },
      ];
    case "shrine":
      return r.revisited
        ? [
            {
              action: "home",
              label: "把墙后的誓言带回去",
              hint: "雾海来信已完成；可补探另一处证据或继续其他见闻",
            },
          ]
        : [
            {
              action: "illuminate",
              label: "举灯照向旧石墙",
              hint: "循灯光查找石墙后的灵痕，不耗年月",
            },
          ];
    default:
      return [];
  }
});
const partners = computed<Choice[]>(() => [
  {
    action: "luchi",
    label: luPresent(props.game)?"邀陆迟同行":"循陆家旧簿入阵",
    hint: !luPresent(props.game)?"照根脉图疏通药圃，循归绳入阵 +12":"他想寻找父亲的往事；能协作疏通药圃，阵中分工 +12",
  },
  {
    action: "companion",
    label: `邀${companionName.value}同行`,
    hint: "共同探索对方在意的归路；能协作识阵，阵中分工 +12",
  },
  {
    action: "solo",
    label: "独行，留下归程",
    hint: !luPresent(props.game)?"把归程留在灯下，带上药囊和归绳":"把归程交给陆迟，药囊和归绳自己带",
  },
]);
const paths = computed<Choice[]>(() => [
  {
    action: "garden",
    label: "旧药圃 · 找仍记得往事的人",
    hint: m.value.garden
      ? "已获引灯叶与证言，可以重访"
      : rootPractice.value?.hint ?? (m.value.lamp
        ? "探灵灯能照出根脉，不耗灵草也能解开石角的难题"
        : !luPresent(props.game)?"疏通药圃可用灵草 4、医道心得 2 或陆家旧图":"交涉与救草：灵草 4 / 医道心得 2 / 陆迟援手，三选一"),
  },
  {
    action: "station",
    label: "废驿 · 查清信从哪里寄来",
    hint: m.value.station
      ? "已记下归阵节拍，可以重访"
      : props.game.adventure.road.solution === "array"
        ? "沿用青嶂关归阵手法；独自辨读旧阵"
        : `识阵：神识 8 + 心得 2，或${companionName.value}协作`,
  },
  ...(m.value.garden || m.value.station
    ? [
        m.value.passed
          ? {
              action: "home" as const,
              label: "回坊市看看等你的人",
              hint: "线索不会失去，另一条路随时能补探",
            }
          : {
              action: "gate" as const,
              label: "已有证据，前往雾海回声阵",
              hint: "一处证据足够；另一处能补全真相、额外提高把握 8",
            },
      ]
    : []),
  {
    action: "shrine",
    label: m.value.revisited ? "旧山祠 · 归灯长明" : "旧山祠 · 看不清的刻痕",
    hint: m.value.lamp
      ? "探灵灯可以照见墙后的东西"
      : "曾经救人的地方还有秘密；可以先记下，带灯再来",
  },
]);
const growth = computed(() => [
  {
    label: "凝神辨回声 · 最多三月",
    hint: `神识 ${props.game.sense}/${senseLimit(props.game.realm, props.game.spirit)}；到 8 可应对回声阵`,
    activity: "meditate" as const,
    months: 3,
  },
  {
    label: "研读阵理 · 最多两月",
    hint: `心得 ${props.game.study}/4；到 2 可研究阵眼情报`,
    activity: "study" as const,
    months: 2,
  },
  {
    label: "筹措补给 · 最多三月",
    hint: "劳作积攒灵石，不替你做关键选择",
    activity: "work" as const,
    months: 3,
  },
  {
    label: "养伤休整 · 最多三月",
    hint: `伤势 ${props.game.injury}；每层降低把握 5`,
    activity: "rest" as const,
    months: 3,
  },
]);
const active = ref("");
const examiningTrace = computed(() => atTrace.value && ['object','person','road'].includes(active.value));
const openingInspection = computed(() => !!active.value && ["letter", "camp"].includes(m.value.stage));
const readingRecord = computed(() => active.value === "object" && ["archive","home","shrine"].includes(m.value.stage));
const mistWorld = ref<InstanceType<typeof MistWorld>>();
function selectHotspot(id: string) {
  if(locked.value)return;
  if (id === "old-bed") {
    bedInspected.value = false;
    active.value = id;
    mistWorld.value?.approach({x:52,y:87}, undefined, 64);
    return;
  }
  if (id === "market-luchi") {
    active.value = id;
    mistWorld.value?.approach({x:78,y:87}, undefined, 88);
    return;
  }
  const speaking = id === 'person' && !!person.value.portrait;
  const painted = id === 'channel' || (m.value.stage === 'shrine' && id === 'object');
  active.value = speaking || painted ? id : '';
  // Garden's right half is cliff and distant terrace: stay on the near path.
  const stage = m.value.stage;
  const stops: Record<string,number> = {
    person: cast.value.player.x,
    channel: 21,
    object: stage === 'letter' ? 22 : stage === 'garden' ? 36 : stage === 'home' ? 62 : 52,
    prepare: cast.value.player.x,
    road: stage === 'garden' ? 36 : 65,
  };
  const faceX = speaking ? cast.value.witness.x : painted ? (id === 'channel' ? 24 : 46) : undefined;
  mistWorld.value?.approach({x:stops[id] ?? cast.value.player.x,y:87},speaking || painted ? undefined : ()=>{if(!locked.value)active.value=id;}, faceX);
}
watch(locked,value=>{if(value){mistWorld.value?.cancel();mistWorld.value?.stop();}});
// Field percentages follow the plants, envelope and tables in MistWorld.
const mistPropAreas: Partial<Record<State["adventure"]["mist"]["stage"], NonNullable<SceneHotspot["hitArea"]>>> = {
  letter: { x:27.5, y:48, width:7, height:7 },
  garden: { x:53.5, y:75, width:14, height:8 },
  station: { x:54, y:74, width:10, height:9 },
  archive: { x:59, y:77, width:22, height:11 },
  home: { x:70.5, y:80, width:19, height:12 },
  gate: { x:50, y:81, width:8, height:11 },
};
const fieldHint = computed(() => {
  const state = m.value;
  if (state.stage === "letter") return "灯案上多了一封薄信，封泥还泛着光。";
  if (state.stage === "archive") return "案上的旧册摊在灯座旁，纸边留着陈渡的字。";
  if (state.stage === "station") return state.station
    ? "旧信下的两道阵槽一长一短，亮过的次序还认得出来。"
    : "檐下的地砖湿透了，两道阵槽之间却压着一封干信。";
  if (state.stage === "garden" && !state.garden) return "渠口的泥已经开裂，几株引灯草还贴着湿土。";
  return mistGoal(props.game);
});
const hotspots = computed<SceneHotspot[]>(() => {
  const { stage, partner, ward, passed, insight } = m.value;
  const { name, portrait } = person.value;
  const foot = cast.value.witness;
  const spots: SceneHotspot[] = [];
  if (!archive.value && stage === "home" && partner === "companion" && props.game.journey.maps.sea !== 3) {
    spots.push({id:"market-luchi", label:"陆迟", kind:"person", speaker:"陆迟",
      actor:actorAppearance("luchi","idle").src, foot:{x:88,y:86}, x:88,y:70,
      speech:m.value.settled ? "父亲的名字我已经抄下来了。这页暂且放我这里。" : "名单带回来了？坐吧。让我看看父亲的名字写在哪一行。"});
  }
  if (!["station", "gate", "archive", "shrine"].includes(stage) || portrait) {
    spots.push({
      id: "person", labelOnly: !portrait, kind: portrait ? "person" : undefined,
      actor: stage === "garden" ? portrait || undefined : name !== "陆迟" ? sceneSpeakerArt[name] : undefined,
      hitArea: portrait && name === "陆迟" ? { x: foot.x, y: foot.y - 19, width: 12, height: 38 } : undefined,
      foot, label: stage === "camp" && partner === "solo" ? "留下的归程" : name,
      speech: portrait ? mistQuote(props.game) : undefined,
      x: foot.x, y: stage === "garden" ? 55 : ["home","gate","archive","shrine"].includes(stage) ? 58 : 52,
    });
  }
  if (stage !== "camp" || (!ward && !passed && (insight || props.game.adventure.road.solution === "sword"))) {
    const labels = { letter: "灯案上的旧信", camp: "护归阵图", garden: "引灯草与石渠", station: "信阵里的旧信", gate: "回声阵", archive: "旧日记录", home: "探灵灯", shrine: "旧石墙", dormant: "来信" };
    spots.push({ id: "object", hitArea: mistPropAreas[stage], label: stage === "shrine" && m.value.revisited ? "石墙上的誓言" : labels[stage], x: stage === "shrine" ? 46 : stage === "letter" ? 28 : stage === "home" ? 71 : 55,
      y: stage === "shrine" ? 50 : atTrace.value ? 77 : ["archive", "home", "gate"].includes(stage) ? 70 : 43 });
  }
  if (bed.value)
    spots.push({id:"old-bed", label:"祠边旧药圃", x:64, y:76, landmark:true});
  if (stage === "camp") spots.push({ id: "channel", label: "通往药圃的旧渠", x: 24, y: 50 });
  if (stage !== "letter") {
    spots.push({ id: "prepare", label: "行装与补给", x: 18, y: 75 },
      { id: "road", label: stage === "camp" ? "雾岭岔口" : "山径与归路", x: 80, y: 57 });
  }
  return spots;
});
watch(() => m.value.stage, () => { active.value = ""; });
const choiceGroup = (action: MistAction) => ["gate", "home", "shrine"].includes(action) ? "road" : action === "share" ? "person" : "object";
const activeChoices = computed(() => choices.value.filter(({ action }) =>
  choiceGroup(action) === active.value || (atTrace.value && active.value === "object" && ["gate", "home"].includes(action)),
));
const atGate = computed(() => active.value === "object" && m.value.stage === "gate");
const showResponse = computed(() => active.value !== "market-luchi" && active.value !== "old-bed" && !readingRecord.value && m.value.result && !examiningTrace.value &&
  m.value.stage !== "letter" && (m.value.stage !== "camp" || active.value === "person" && m.value.partner !== "none"));
function invoke(action: MistAction) {
  if(locked.value || mistError(props.game,action))return;
  const commit=()=>{if(!locked.value && !mistError(props.game,action))emit('act',{type:'mist',action});};
  if(['camp','gate','home','shrine','garden','station'].includes(action)) {
    active.value='';mistWorld.value?.approach({x:action==='camp'?20:m.value.stage==='camp' && action==='garden'?30:m.value.stage==='garden'?44:65,y:87},commit);
  } else {mistWorld.value?.cancel();mistWorld.value?.stop();commit();}
}
</script>

<template>
  <section
    ref="panel"
    class="adventure-panel mist-panel world-story-panel"
    aria-label="雾海来信主线"
  >
    <NarrativeStage :class="{ 'pavilion-field': m.stage === 'letter', 'unlit-shrine': m.stage === 'shrine' && !m.revisited, 'mist-return-stage': ['archive','shrine','gate','home'].includes(m.stage) }" :image="scene.image" :title="scene.title" :body="scene.body" :goal="readingRecord || examiningTrace || openingInspection ? '' : fieldHint"
      :stage-key="`mist-${m.stage}-${m.revisited}`" :hotspots="hotspots" :active="active" @select="selectHotspot" @close="active = ''; mistWorld?.cancel()">
      <p v-if="active === 'person' && (m.stage === 'home' && game.journey.maps.sea === 3 && !person.portrait)">{{ mistQuote(game) }}</p>
      <template #notes><p v-if="fieldHint !== mistGoal(game)">{{ mistGoal(game) }}</p></template>
      <template #world><MistWorld ref="mistWorld" :game="game" @performing="active = ''" /></template>
      <template v-if="m.stage === 'camp'" #prop-channel>
        <svg class="prop-art channel-lip" viewBox="0 0 130 48" aria-hidden="true"><path d="M4 39 Q39 22 125 9 M6 43 Q48 26 126 13" /></svg>
      </template>
      <template v-if="m.stage === 'shrine'" #prop-object>
        <span class="prop-art wall-marks" :class="{ lit:m.revisited }" aria-hidden="true"><span v-if="m.revisited">若我未归<br>先带其他人下山</span></span>
      </template>
      <template v-if="!readingRecord && !examiningTrace && !openingInspection && m.stage !== 'letter'" #status><span>灵石 {{ formatStones(game.stones) }} · 灵草 {{ game.herbs }} · 伤势 {{ game.injury }}</span></template>

      <template v-if="bed" #prop-old-bed><ShrineBed :bed="bed" /></template>
      <template v-if="active === 'old-bed' && bed">
        <p>{{ bed.text }}</p>
        <button v-if="!bedInspected" @click="bedInspected = true">{{bed.choice === 'roots' ? "翻看墙脚的叶背" : "沿着药圃查看篱脚"}}</button>
        <p v-else-if="bed.choice === 'roots'">你托起最低的一片叶子。叶背一线银白，顺着叶脉一直走到梗上。{{bed.era ? "墙脚插着半截运苗签，墨迹还辨得出「晴川」二字。" : "露水沿着银线，滴进了墙根的土里。"}}</p>
        <p v-else>{{bed.era < 2 ? "脚下的泥夯得很实。一道细绳贴地拦着，连野兔都钻不过去。" : "桩脚埋得很深。你拨开湿泥，里头还压着第一道篱绳。"}}</p>
      </template>
      <MistRecordReading v-if="readingRecord" :mist="m" :old-cut="game.qiJourney.traces?.includes('mortar')" />
      <div v-if="m.revisited && ['shrine','home'].includes(m.stage) && ['object','road'].includes(active)" class="family-trail-turn">
        <p>{{ familyTrailNote }}</p>
        <button :disabled="locked" @click="emit('familyTrail')">{{ game.journey.maps.sea === 3 ? '重读陆家的回话' : '循拓文查陆家旧信' }}<WoodenArrow /></button>
      </div>
      <SceneResponse v-if="showResponse && !atGate" label="刚才的经过" :text="m.result" :receipt="receipt?.scene?.chapter === 'mist' ? receipt : null" />
    <section class="scene-controls" aria-label="雾海探索操作区">
      <MistGateControls v-if="atGate" :game="game" :locked="locked" @choose="invoke" />
      <button v-if="m.stage === 'gate' && active === 'person'" :disabled="locked" @click="selectHotspot('object')">到阵前查看入阵办法<WoodenArrow /></button>
      <details v-if="atGate && showResponse">
        <summary>刚才的经过</summary>
        <SceneResponse :text="m.result" :receipt="receipt?.scene?.chapter === 'mist' ? receipt : null" />
      </details>
      <MistLetter v-if="m.stage === 'letter' && active === 'object'" />
      <button v-if="m.stage === 'letter' && active === 'person'" @click="selectHotspot('object')">借灯读信<WoodenArrow /></button>
      <MistTrace v-if="atTrace && active === 'object'" detail :mist="m" :garden="m.stage === 'garden'" />
      <button v-if="m.stage === 'garden' && active === 'person'" @click="selectHotspot('object')">{{ m.garden ? '低头看看引灯叶' : '俯身看渠口的细根' }}<WoodenArrow /></button>
      <div v-if="m.stage === 'camp'" class="mist-camp">
        <details
          v-if="active === 'person' && !m.passed"
          :open="m.partner === 'none'"
          class="road-journal"
        >
          <summary>
            <template v-if="!luPresent(game)">入雾准备 · {{m.partner==="none"?"选好走法":"可重新选择"}}</template>
            <template v-else>同行约定 ·
            {{ m.partner === "none" ? "先决定与谁走这段路" : "可以重新商量" }}</template>
          </summary>
          <div class="adventure-actions">
            <button
              v-for="c in partners.filter(c => c.action !== 'companion' || game.social.met)"
              :key="c.action"
              :disabled="locked || !!mistError(game, c.action)"
              :aria-pressed="m.partner === c.action"
              @click="invoke(c.action)"
            >
              <span
                >{{ c.label
                }}<small>{{ c.hint }}</small><small v-if="mistError(game, c.action)">{{ mistError(game, c.action) }}</small></span
              ><WoodenArrow />
            </button>
          </div>
        </details>
        <button v-if="active === 'person' && m.partner !== 'none'" @click="selectHotspot('road')">去岔口看看<WoodenArrow /></button>
        <template v-if="active === 'road' || active === 'channel'">
        <h3>{{ active === "channel" ? "循渠上山" : m.passed ? "你还想去看看哪里？" : "你想先追哪条线索？" }}</h3>
        <button v-if="m.partner === 'none'" @click="selectHotspot('person')">{{luPresent(game)?'找陆迟商量归程':'翻阅陆家旧簿'}}<WoodenArrow /></button>
        <p v-if="active === 'road'" class="mist-route-note">
          {{
            m.passed
              ? "旧路不必重走。你可以补探未走过的路，也可以回到有人等你的地方。"
              : "先找人问往事，还是先查信从哪里来？一处证据就能指向雾海，另一处留待你想回来时再看。"
          }}
        </p>
        <div class="mist-routes">
          <button
            v-for="c in paths.filter(c => active !== 'channel' || c.action === 'garden')"
            :key="c.action"
            :disabled="locked || !!mistError(game, c.action)"
            @click="invoke(c.action)"
          >
            <span class="eyebrow">{{
              c.action === "garden"
                ? "人情与药理"
                : c.action === "station"
                  ? "旧阵与真相"
                  : "已经认得的路"
            }}</span
            ><strong>{{ c.label }}</strong
            ><small>{{ mistError(game, c.action) || c.hint }}</small
            ><WoodenArrow />
          </button>
        </div>
        </template>
        <section
          v-if="
            active === 'object' && game.adventure.road.solution === 'sword' && !m.ward && !m.passed
          "
          class="sheltered-hint"
        >
          <h3>青嶂关的商队追上来了</h3>
          <p>
            你斩开的宽路能运来桥材，提前架设归桥，不必先失败。青嶂送来护栏木，人却没有来。
          </p>
          <button
            :disabled="locked || !!mistError(game, 'caravanBridge')"
            @click="invoke('caravanBridge')"
          >
            请商队架设归桥 · 灵石 6<small>{{
              mistError(game, "caravanBridge") ||
              "护归准备 +20，与研究护归法不叠加"
            }}</small>
          </button>
        </section>
        <section v-if="active === 'object' && m.insight && !m.ward" class="sheltered-hint">
          <h3>败退亦有所得</h3>
          <p>
            阵眼情报已让把握 +10。研究护归法可再
            +20；不必再赌一次天机去寻同一条情报。
          </p>
          <button
            :disabled="locked || !!mistError(game, 'ward')"
            @click="invoke('ward')"
          >
            研究护归法<small>{{
              mistError(game, "ward") || "心得 2 或师门认可；不消耗心得与资源"
            }}</small>
          </button>
        </section>
      </div>
      <div v-if="activeChoices.length" class="adventure-actions">
        <button
          v-for="c in activeChoices"
          :key="c.action"
          :disabled="locked || !!mistError(game, c.action)"
          @click="invoke(c.action)"
        >
          <span
            >{{ c.label
            }}<small>{{ c.hint }}</small><small v-if="mistError(game, c.action)">{{ mistError(game, c.action) }}</small></span
          ><WoodenArrow />
        </button>
      </div>
      <details open v-if="active === 'prepare' && m.stage === 'camp'" class="road-journal">
        <summary>为选好的方向做准备 · 修行与补给</summary>
        <div class="road-preparations">
          <button
            :disabled="locked || game.stones < 8"
            @click="emit('act', { type: 'supplies' })"
          >
            购灵草 4 · 灵石 −8<small
              >药圃救草所需；也可以选择不耗药材的解法</small
            ></button
          ><button
            v-for="g in growth"
            :key="g.activity"
            :disabled="locked || !!actionError(game, g.activity)"
            @click="
              emit('act', {
                type: 'advance',
                activity: g.activity,
                months: g.months,
              })
            "
          >
            {{ g.label
            }}<small>{{ actionError(game, g.activity) || g.hint }}</small>
          </button>
        </div>
      </details>
      <details v-if="active === 'object' && m.firstRoute !== 'none'" class="road-journal">
        <summary>这次旅程留下了什么</summary>
        <p>
          最先追查：{{
            m.firstRoute === "garden" ? "旧药圃的人与往事" : "废驿的阵与来信"
          }}。
        </p>
        <p v-if="m.garden">
          引灯叶：陈渡和陆姓修士曾回来接困住的人。阵中把握 +8。
        </p>
        <p v-if="m.station">
          归阵节拍：信被旧阵保存，等归路接通才送出。阵中把握 +8。
        </p>
        <p v-if="m.insight">
          阵眼情报：失败仍有进展，把握 +10。{{
            m.ward ? "已有护归准备，再 +20（不叠加）。" : "可回营研究护归法。"
          }}
        </p>
        <p v-if="m.lamp">
          <ItemArt id="lamp" />
          探灵灯：照见旧山祠的隐藏灵痕，也能照出药圃根脉。不占战斗灵器槽。
        </p>
        <p v-if="m.settled && archive">护送名单和旧印已有副本，收在陆家。</p>
        <p v-else-if="m.settled">
          共同经历已记录。{{
            m.vow === "steady" ? "先护归路" : "约好信号再追信"
          }}的约定，同行者记得。
        </p>
        <p v-if="m.revisited">
          旧山祠的避难室重新亮灯。陈渡来信的真相已明；其他山河见闻与家书往来仍在。
        </p>
      </details>
      <div v-if="active === 'road' || active === 'prepare'" class="adventure-actions mist-secondary">
        <button
          v-if="
            ['garden', 'station', 'gate', 'home', 'shrine'].includes(m.stage)
          "
          :disabled="locked"
          @click="invoke('camp')"
        >
          返回行营 · 调整准备或补探另一条路 <WoodenArrow /></button
        ><button @click="emit('cultivate')">
          查看完整修行、师门与人物关系 <WoodenArrow /></button
        ><button @click="emit('road')">回看青嶂行路 · 坊市与云路 <WoodenArrow /></button>
      </div>
    </section>
    </NarrativeStage>
  </section>
</template>

<style scoped>
.mist-return-stage:has(.family-trail-turn) { --story-inspector-max-height: max(280px, calc(100dvh - 256px)); }
.family-trail-turn { padding-bottom:10px; border-bottom:1px solid #a992634d; }
.family-trail-turn p { margin:0 0 9px; line-height:1.65; }
.mist-panel { padding: 0; max-width: none; border: 0; background: transparent; }
.scene-controls { padding: 0; background: transparent; border: 0; }
.mist-panel :deep(.narrative-hotspot[data-hotspot="old-bed"]) { opacity:1; background:transparent; }
.unlit-shrine :deep(.old-bed) { filter:brightness(.68) saturate(.68); }
.mist-panel :deep(.narrative-stage[data-stage^="mist-garden"] .scene-actor:has([alt="石角"])){height:clamp(88px,16vh,145px);width:128px}
.mist-person img { float: left; width: 90px; height: 110px; object-fit: cover; margin: 0 14px 8px 0; }
</style>

<style scoped>
.unlit-shrine :deep(.scene-landscape) { filter:brightness(.59) saturate(.65); }
.mist-panel :deep(:is([data-stage^="mist-camp-"],[data-stage^="mist-shrine-"]) > .narrative-world) { container-type:size; }
.mist-panel :deep([data-stage^="mist-camp-"] .narrative-world) { --landscape-position:24% center; }
.mist-panel :deep([data-stage^="mist-shrine-"] .narrative-world) { --landscape-position:46% center; }
.mist-panel :deep(.prop-point:is([data-hotspot="channel"],[data-hotspot="object"]):is(:hover,:focus-visible,[aria-pressed="true"])) { background:transparent; }
/* The channel at (24%,42%) and the jamb at (46%,44%) share the cover crop of the painted scenes. */
.mist-panel :deep([data-stage^="mist-camp-"] [data-hotspot="channel"]) {
  transform:translate(-50%,calc(-50% - max(8cqh,4.5cqw)));
}
.channel-lip { display:block; width:clamp(54px,12cqw,142px); height:44px; fill:none; stroke:#f2dfaa; stroke-width:2; opacity:0; }
.mist-panel :deep([data-hotspot="channel"]:is(:hover,:focus-visible)) .channel-lip { opacity:.8; }
.mist-panel :deep([data-stage^="mist-shrine-"] [data-hotspot="object"]) {
  transform:translate(-50%,calc(-50% - max(6cqh,4cqw)));
}
.wall-marks {
  display:grid; place-items:center; width:clamp(44px,5cqw,70px); height:clamp(60px,15cqh,100px);
  writing-mode:vertical-rl; font:600 clamp(9px,1cqw,14px)/1.4 serif; color:#d8bf89; text-shadow:1px 1px #302715;
}
.wall-marks:not(.lit)::after { content:''; width:7px; height:55%; border-right:1px solid #c4b18c; border-left:1px dashed #53432f; transform:skewY(-23deg) rotate(5deg); }
@media (prefers-reduced-motion:no-preference) {
  .mist-panel :deep(.narrative-world:has(.cue-revisited)) .wall-marks.lit { animation:wall-lit 1.5s ease-out; }
  @keyframes wall-lit { from { opacity:.15; text-shadow:0 0 12px #ffe2a7; } }
}
.mist-return-stage :deep(.scene-actor) { height:30%; }
.mist-return-stage :deep(.scene-actor .hotspot-actor) { width:100%; }
.mist-return-stage :deep(.scene-actor[data-hotspot="market-luchi"]) { height:24%; width:auto; aspect-ratio:2/3; }
</style>
