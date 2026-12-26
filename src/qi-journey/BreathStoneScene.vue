<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import type { SoundCue } from "../sound-cues";
import NarrativeStage, {
  type SceneHotspot,
} from "../scene2d/NarrativeStage.vue";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import {
  stoneLessons,
  type stoneVisit,
  type StoneAction,
} from "./breath-stone";
import { raceOwner } from "../arena/pei-path";

const props = defineProps<{
  game: State;
  visit: NonNullable<ReturnType<typeof stoneVisit>>;
  busy: boolean;
}>();
const emit = defineEmits<{
  leave: [];
  choose: [action: StoneAction];
  sound: [cue: SoundCue];
}>();
const active = ref("");
const attempt = ref<"high" | "low">();
const early = ["stone:clinic", "stone:cart"] as const;
const full = computed(() => !props.visit.late && !props.visit.lesson);
const wet = computed(
  () => props.game.qiJourney.highWater?.action === "flood:bank",
);
const right = computed(() => attempt.value === (wet.value ? "high" : "low"));
const goal = computed(() =>
  props.visit.lesson
    ? props.visit.lesson.label + " · 凝元内府可用"
    : props.visit.late
      ? "石已运走。温蘅把泥样贴回石座，缝里透出一线风。"
      : "巩砚在量石头的宽窄，温蘅解下了背篓。还剩 " +
        props.visit.remaining +
        " 个月，含本月。",
);
const points = computed<SceneHotspot[]>(() => {
  const { late, lesson } = props.visit;
  const familiar = raceOwner(props.game, "spring");
  const saved = props.game.qiJourney.breathStone;
  const speech =
    saved && props.game.month >= saved.month + 3
      ? {
          "stone:clay":
            "那只陶哨，他连睡觉也要攥着。昨儿我偷偷拿来一看，哨口都叫他磨亮了。",
          "stone:clinic":
            "小的那个，昨儿嫌我走得慢。你别笑，过风口时，他还知道停下来等一等我。",
          "stone:cart":
            "小的跟着头车学吐气，大的偏要守在队尾。两个人隔着半道坡，一问一答。",
        }[saved.action]
      : lesson
        ? props.game.qiJourney.breathStone?.action === "stone:cart"
          ? "头车一响，末车也跟着应。我带徒弟去坡下听，一样能学。"
          : late
            ? "你听，泥上也有回音。等我把它烧出来，拿去给小的试试。"
            : "轻着些。小的那个要是听见了，今晚就别想哄他睡了。"
        : late
          ? "石头运走那天，我就拿泥拓了底下这双手印。你瞧，十指都磨平了，偏偏掌根底下还留着个眼。"
          : "我那小徒弟，走三步便要换一口气。你托住石底，我来捆。让他听一听，气能走多远。";
  return [
    {
      id: "wen",
      kind: "person",
      label: "温蘅",
      actor: "/art/characters/wenheng.webp",
      foot: { x: 16, y: 80 },
      x: 16,
      y: 80,
      speech,
    },
    ...(full.value
      ? [
          {
            id: "gong",
            kind: "person" as const,
            label: "巩砚",
            actor: "/art/arena-peers/gongyan-talk.webp",
            foot: { x: 83, y: 84 },
            x: 83,
            y: 84,
            speech:
              (familiar === "player"
                ? "上回那窝草，叫你一把托了去。"
                : familiar === "peer"
                  ? "那四株草全活了。可扛篓的人还在喘。"
                  : props.game.social.arena.wins
                    ? "擂台上我输你一场。今日先听我说两句。"
                    : "我是押车的巩砚。") +
              "山风一起，头尾喊破嗓子也听不见。把它挂上头车，咱们听着一声使劲，成不成？",
          },
        ]
      : []),
    {
      id: "seat",
      label: lesson ? "重温行气" : late ? "石座上的掌印" : "听息石",
      x: 35,
      y: 65,
    },
    ...(late && !lesson
      ? [
          {
            id: "pool",
            label: wet.value ? "柳根下的水线" : "苔间的落叶",
            hitArea: { x: 31, y: 45, width: 10, height: 12 },
            x: 31,
            y: 45,
          },
        ]
      : []),
  ];
});
const sign = computed(() =>
  wet.value
    ? "柳根拢住了泉水，下边的气眼浸在水里。每逢回流，上沿那片薄苔便翘起来。"
    : "一片落叶贴在石座上沿，纹丝不动。底下一孔吹出两股细风，一短，一长。",
);
const clue = computed(() =>
  props.game.qiJourney.traces?.includes("listen")
    ? "檐下听水时也有这样的停顿。你把呼吸放长，听见气流在两孔之间折了个弯。"
    : "有人常年在这里盘膝吐纳，连石面都磨出两个浅窝。气槽分向上下两孔。",
);
function select(id: string) {
  active.value = id;
  if (id === "seat" || id === "pool")
    emit("sound", id === "pool" ? "water-drop" : "stone-echo");
}
function tryAir(hole: "high" | "low") {
  attempt.value = hole;
  emit("sound", right.value ? "stone-echo" : "water-drop");
}
watch(
  () => props.visit.lesson,
  (lesson) => {
    if (lesson) select("seat");
  },
);
</script>
<template>
  <NarrativeStage
    class="stone-field"
    compact-inspector
    stage-key="breath-stone"
    title="涧边 · 听息石"
    image="/art/qi-progression/medicine-valley-spring.webp"
    :goal="goal"
    :hotspots="points"
    :active="active"
    @select="select"
    @close="active = ''"
  >
    <template #heading-actions
      ><button @click="emit('leave')">回药车旁</button></template
    >
    <template #world>
      <CharacterSprite
        class="seeker"
        :character="heroArt(game)"
        :label="game.name"
        :facing="-1"
        :pose="active === 'seat' && !visit.lesson ? 'guard' : 'idle'"
      />
    </template>
    <template #prop-seat>
      <svg class="prop-art seat" viewBox="0 0 160 134" aria-hidden="true">
        <defs>
          <filter id="stone-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".12"
              numOctaves="4"
              result="grain"
            />
            <feColorMatrix
              in="grain"
              type="saturate"
              values="0"
              result="gray"
            />
            <feComposite
              in="gray"
              in2="SourceGraphic"
              operator="in"
              result="grain-mask"
            />
            <feBlend in="SourceGraphic" in2="grain-mask" mode="overlay" />
          </filter>
          <linearGradient id="moss-jade" x2=".7" y2="1">
            <stop stop-color="#bde6cd" />
            <stop offset=".42" stop-color="#5d9482" />
            <stop offset="1" stop-color="#203e3f" />
          </linearGradient>
        </defs>
        <ellipse cx="79" cy="120" rx="78" ry="10" fill="#101f1cb0" />
        <g filter="url(#stone-grain)">
          <path
            d="M7 98 27 84 130 81 151 92 147 118 102 125 15 119Z"
            fill="#354942"
            stroke="#252e2c"
            stroke-width="3"
          />
          <path
            d="M7 98 27 84 130 81 151 92 117 104 37 106Z"
            fill="#94ad92"
            stroke="#ccc8a0"
            stroke-width="2"
          />
          <path
            d="M12 102L33 108 44 120 18 117ZM109 108L134 102 129 117 105 121Z"
            fill="#74847a"
          />
          <path
            d="M39 94Q42 88 59 92T79 97Q96 86 120 91M78 98L86 117"
            fill="none"
            stroke="#425952"
            stroke-width="4"
          />
          <g v-if="full">
            <path
              d="M30 90 23 69 37 38 58 29 68 13 96 6 110 21 117 47 133 57 126 90 91 98Z"
              fill="url(#moss-jade)"
              stroke="#273834"
              stroke-width="3"
            />
            <path
              d="M27 65 39 39 62 31 70 14 96 9 80 29 63 41 49 75Z"
              fill="#d0ecc4"
              opacity=".46"
            />
            <path
              d="M110 31 101 54 114 73 112 92 126 89 132 58 118 47Z"
              fill="#182d30"
              opacity=".5"
            />
            <path
              d="M66 76Q96 66 92 48T79 45Q75 58 88 61"
              fill="none"
              stroke="#d4bd83"
              stroke-width="3"
            />
            <ellipse cx="76" cy="69" rx="9" ry="6" fill="#172925" />
          </g>
        </g>
        <g v-if="!full" fill="#182523" stroke="#d8c393" stroke-width="1.5">
          <ellipse cx="78" cy="97" rx="6" ry="3" />
          <ellipse cx="86" cy="116" rx="6" ry="4" />
          <path
            d="M36 98l-6-4 7-1-3-4 8 3 2-4 7 5-5 6ZM118 96l9-4-6-1 2-4-8 4-3-4-5 6 5 5Z"
            fill="#475d55"
            stroke="none"
          />
          <path
            v-if="right || visit.lesson"
            d="M79 95C40 65 116 61 82 26M86 115C133 65 54 70 75 51"
            fill="none"
            stroke="#bafff0"
            stroke-width="3"
          />
        </g>
      </svg>
    </template>
    <template v-if="active === 'seat'">
      <div v-if="visit.lesson" role="status">
        <p>{{ visit.lesson.result }}</p>
        <strong>{{ visit.lesson.label }}</strong>
        <p>凝元内府过逆流 · {{ visit.lesson.cost }}</p>
      </div>
      <template v-else-if="visit.late">
        <p>{{ clue }}</p>
        <div class="holes">
          <button @click="tryAir('high')">向上孔送气</button>
          <button @click="tryAir('low')">向下孔送气</button>
        </div>
        <div role="status" v-if="attempt">
          <p>
            {{
              right
                ? "石下响了两声。第二声贴着掌心往回走。"
                : wet
                  ? "气一入水就散了。水面浮起一串碎泡。"
                  : "上孔里积满枯叶。风撞上叶梗，倒扑回来。"
            }}
          </p>
          <button
            class="choice"
            v-if="right"
            :disabled="busy"
            @click="emit('choose', 'stone:clay')"
          >
            顺回音行一周天
            <small>不耗月 · {{ stoneLessons["stone:clay"].cost }}</small>
          </button>
        </div>
      </template>
      <template v-else>
        <p>风穿过石孔，长鸣一声。石底露出一圈磨得发亮的浅槽。</p>
        <small>不耗月，只能送往一处。凝元内府过逆流时可用。</small>
        <button
          v-for="key in early"
          :key="key"
          class="choice"
          :disabled="busy"
          @click="emit('choose', key)"
        >
          {{ key === "stone:clinic" ? "替温蘅托石入篓" : "和巩砚系石上车" }}
          <small>{{ stoneLessons[key].cost }}</small>
        </button>
      </template>
    </template>
    <p v-else-if="active === 'pool'">{{ sign }}</p>
    <button v-if="active !== 'seat'" @click="select('seat')">
      {{ visit.lesson ? "重温行气" : visit.late ? "俯看旧掌印" : "走近听息石" }}
    </button>
    <button v-else @click="emit('leave')">
      {{ visit.lesson ? "回到山下" : "暂回药车旁" }}
    </button>
  </NarrativeStage>
</template>
<style scoped>
.seeker {
  position: absolute;
  bottom: 17%;
  left: 46%;
  height: 38%;
  width: 20%;
  filter: drop-shadow(0 5px 3px #0008);
}
.seat {
  width: clamp(93px, min(11vw, 18dvh), 225px);
  filter: drop-shadow(0 4px 4px #0a1415aa);
}
.stone-field :deep([data-hotspot="gong"] .hotspot-actor) {
  scale: 1.3;
  transform-origin: center bottom;
}
.stone-field p {
  margin: 5px 0 10px;
  line-height: 1.55;
}
.choice {
  display: block;
  width: 100%;
  margin: 7px 0;
  text-align: left;
  padding: 8px 12px;
}
.choice small {
  display: block;
  color: #e4d3a6;
  line-height: 1.45;
}
.holes {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>
