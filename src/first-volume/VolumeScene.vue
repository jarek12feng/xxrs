<script setup lang="ts">
import { useBattlePreferences, useBattleReading } from "../presentation/battle-preferences";
import InsightBook from "../insights/InsightBook.vue";
import VolumePassage from "../wayfaring/VolumePassage.vue";
import { useVolumePassage } from "../wayfaring/useVolumePassage";
import People from "../relationships/People.vue";
import MountainChart from "../wayfaring/MountainChart.vue";
import VolumeAtlas from "../wayfaring/VolumeAtlas.vue";
import { heroPoseArt } from "../presentation/art";
import InspectChoice from "./InspectChoice.vue";
import FerryRescue from "./FerryRescue.vue";
import SpringSigns from "./SpringSigns.vue";
import { springSigns } from "./spring-signs";
import { formReading } from "../field-signs/reading";
import FirstDescent from "./FirstDescent.vue";
import SealRelease from "../puzzles/SealRelease.vue";
import PuzzleBoard from "../puzzles/PuzzleBoard.vue";
import { waterBoard } from "../puzzles/shallows";
import { computed, ref, watch, onBeforeUnmount, nextTick } from "vue";
import type { State, Intent } from "../world";
import { setting } from "./presentation";
import { retreatPlan, retreatInterrupted } from "./retreat";
import { offers } from "./rules";
import { opponent } from "./encounters";
import { opponentRealmName } from "../realm-pressure";
import { news } from "./ledger";
import { techniques } from "../techniques/catalog";
const props = defineProps<{
  game: State;
  busy: boolean;
  paused: boolean;
  act: (intent: Intent) => Promise<boolean>;
  audible: boolean;
}>();
const emit = defineEmits<{ panel: [name: string]; sound: [] }>();
const v = computed(() => props.game.qiJourney.volume!);
const puzzle = computed(() =>
  waterBoard(v.value, v.value.scene === "sluice" ? "sluice" : "spring",props.game),
);
// Keep the chosen close-up only for the live transition. Reloading at
// "land" resumes on the return ridge with the saved result, never a replay.
const descent = ref("");
const landing = computed(() => (v.value.scene === "land" ? descent.value : ""));
const frame = computed(() => setting(props.game, landing.value));
const atBend = computed(
  () => landing.value === "cart" || "bend" in frame.value,
);
const list = computed(() => offers(props.game));
const inspectable = computed(() => v.value.scene === "opening" ||
  (v.value.scene === "gear" && list.value.some(a => a.id === "sword")));
const signs = computed(() => springSigns(props.game));
const aboard = computed(() => ["river", "wave"].includes(v.value.scene));
const form = computed(() => formReading(props.game, props.game.journey.equipped ?? ""));
const prefs = useBattlePreferences();
const duel = computed(() => v.value.scene === "duel");
const reading = useBattleReading(duel, () => v.value?.scene);
const hero = computed(() => {
  const move = duel.value
    ? v.value.prev === "strike"
      ? "attack"
      : v.value.prev === "guard"
        ? "guard"
        : "idle"
    : retreat.value || v.value.scene === "knock" || v.value.scene === "orbit"
      ? "meditate"
      : v.value.scene === "flight" ||
          (v.value.scene === "land" && !landing.value)
        ? "flight"
        : "idle";
  return heroPoseArt(props.game, move);
});
const retreat = ref<{ start: number; qi: number; sense: number }>();
const summary = ref<{ step: number; text: string }>();
let session = 0;
const auto = ref(false),
  selected = ref(false),
  log = ref(false);
const dock = ref<HTMLElement>();
let timer: ReturnType<typeof setTimeout>;
const lock = ref(false);
function stop() {
  session++;
  retreat.value = undefined;
  auto.value = false;
  clearTimeout(timer);
}
const { passage, act, landed } = useVolumePassage(props, () => frame.value.image, () => frame.value, dock);
const plan = computed(() => retreatPlan(props.game));
async function meditate() {
  if (retreat.value) { stop(); return; }
  if (!plan.value || props.busy || props.paused || lock.value || log.value) return;
  stop();
  const token = session;
  const goal = plan.value.month;
  const start = { start: props.game.month, qi: props.game.qi, sense: props.game.sense };
  retreat.value = start;
  async function advance() {
    if (token !== session) return;
    const before = props.game;
    if (props.paused || props.busy || log.value || !plan.value ||
        before.month >= goal || !list.value.some(a => a.id === "sit" && !a.blocked && before.month + a.months <= goal)) {
      stop();
      return;
    }
    lock.value = true;
    let ok = false;
    try { ok = await act("sit"); }
    finally {
      lock.value = false;
      if (!ok && token === session) stop();
    }
    if (!ok || token !== session) return;
    const after = props.game;
    // The last sitting may land at an appointment instead of back at home.
    if (after.life === before.life && after.status === "alive" && after.month > start.start) {
      const sense = after.sense - start.sense;
      summary.value = {
        step: v.value.step,
        text: "此番闭关 " + (after.month - start.start) + " 月 · 修为 +" + (after.qi - start.qi) +
          (sense ? " · 神识 +" + sense : ""),
      };
    }
    if (after.month >= goal || retreatInterrupted(before, after) || !plan.value) stop();
    else timer = setTimeout(() => void advance(), 430);
  }
  await advance();
}
async function take(action: string) {
  if (props.paused || props.busy || lock.value || log.value) return;
  if (action === "auto" && auto.value) {
    stop();
    return;
  }
  stop();
  lock.value = true;
  if (v.value.scene === "flight" && !action.startsWith("insight-"))
    descent.value = action === "debts" ? "" : action;
  const before = v.value.foe;
  const ok = await act(action);
  lock.value = false;
  if (
    ok &&
    action === "auto" &&
    !log.value &&
    duel.value &&
    before === v.value.foe &&
    !props.paused
  ) {
    auto.value = true;
    timer = setTimeout(() => {
      auto.value = false;
      void take("auto");
    }, prefs?.swift.value ? 430 : 980);
  }
}
watch(log, async (opened) => {
  if (opened) {
    await nextTick();
    dock.value?.parentElement
      ?.querySelector<HTMLButtonElement>(".notes button")
      ?.focus();
  }
});
watch(
  () => props.paused,
  (x) => {
    if (x) stop();
  },
);
watch(
  () => v.value?.scene,
  async () => {
    selected.value = false;
    await nextTick();
    dock.value?.scrollTo?.(0, 0);
  },
);
onBeforeUnmount(stop);
function inspect() {
  const scene = v.value.scene;
  if (scene === "home" && v.value.flags.water && !v.value.flags.clear) {
    void take("dew");
    return;
  }
  stop();
  selected.value = !selected.value;
  dock.value
    ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
    ?.focus();
}
const bag = computed(() => {
  const s = props.game,
    f = v.value.flags;
  return (
    [
      s.journey.main && techniques[s.journey.main].name,
      s.journey.support && techniques[s.journey.support].name,
      s.journey.equipped === "sword"
        ? "听松灵剑"
        : s.journey.equipped
          ? "归元灵瓶"
          : "",
      f.hired ? (f.repair ? "缚风索" : "裂索") : f.borrow ? "借来的缚风索" : "",
      f.shed && "蟒蜕",
      f.core && (f.sharedCore ? "半枚阵枢" : "整副阵枢"),
      f.herb && "玉髓芝",
      f.learn && "护脉法",
      v.value.book === "me" && "原札",
      v.value.book === "lu" && "卢雁回持札",
      f.copied && "护脉抄本",
      f.potion && "护脉药",
      f.clear && "泉心",
      f.offer &&
        !f.gift &&
        props.game.story.stage !== "resolved" &&
        "约定先赠丹",
      f.cut && "割断卢雁回的绳",
      f.escort && !f.due && "段厉答应断后一次",
      f.sworn && "与陆迟合封一丹 · 第" + v.value.deadline + "月开封",
      f.chiDebt && "欠陆迟一丹",
      f.blood && !f.atoned && "关口还有人证",
      v.value.economy.poison && "解毒散一包",
      f.gift && "赠丹陆迟",
      f.broken && "欠车行留索之约",
      f.betray && "欠裴逐风半式",
      v.value.book === "duan" && "段厉夺札",
      f.lied && "负守绳之约",
      f.help && !f.key && "严策欠一次救命之恩",
    ]
      .filter(Boolean)
      .join("　") || "药乡来的旧药囊"
  );
});
</script>
<template>
  <VolumePassage v-if="passage" :game="game" :route="passage" :audible="audible"
    @sound="emit('sound')" @done="landed" />
  <main v-else
    class="volume-view"
    :data-stage="v.scene"
    :data-landing="landing || undefined"
    :class="{
      fighting: duel,
      youth: !game.realm && game.age < 216,
      terrace: frame.image.includes('moon-terrace'),
      market: frame.image.includes('mountain-market'),
    }"
  >
    <Transition name="landscape"
      ><div
        class="view-land"
        :key="frame.image"
        :style="{ backgroundImage: 'url(' + frame.image + ')' }"
      ></div
    ></Transition>
    <header>
      <b>{{ game.name }}　{{ Math.floor(game.age / 12) }}岁</b
      ><span>第 {{ game.month }} 月</span>
      <span v-if="game.journey.main"
        >{{
          game.realm
            ? "筑基"
            : game.qiJourney.gates === 2 && game.qi >= 360
              ? "炼气圆满"
              : game.qiJourney.gates
                ? "炼气后期"
                : game.qiJourney.cultivation.middle
                  ? "炼气中期"
                  : "炼气初期"
        }}　修为 {{ game.qi }}　根基 {{ game.foundation }}　伤
        {{ game.injury }}</span
      >
      <span
        >灵石 {{ game.stones }}下品　草 {{ game.herbs }}　丹
        {{ game.pills }}</span
      >
      <MountainChart :game="game" :options="list" :disabled="log || busy || lock || paused" @pause="stop" @go="take" />
      <People :game="game" :options="list" :disabled="log || busy || lock || paused" @pause="stop" @go="take" />
      <button
        @click="
          stop();
          log = !log;
        "
      >
        行囊与旧事
      </button>
      <button @click="emit('sound')">{{ audible ? "静音" : "开声" }}</button
      ><button @click="emit('panel', 'system')">菜单</button>
    </header>
    <section :inert="log" class="view-field" :key="frame.image">
      <h1>{{ puzzle?.title ?? frame.title }}</h1>
      <div :key="v.step" class="words" aria-live="polite">
        <strong v-if="frame.who && !puzzle">{{ frame.who }}　</strong
        >{{ puzzle?.rule ?? frame.speech }}
      </div>
      <div v-if="duel" class="vital">
        气势 {{ v.hp }}　／　对手 {{ v.enemy }} ·
        {{ opponentRealmName(opponent(v)) }}
        <template v-if="v.foe === 'pei' || v.foe === 'gong'"
          >　破招 {{ v.edge }}/2 · 限三合</template
        >
        <template v-else-if="v.foe === 'yan' && v.flags.sold"
          >　两合截索 {{ v.edge }}/2</template
        >
      </div>
      <div v-if="v.scene === 'knock'" class="vital">紊乱 {{ v.strain }} 层</div>
      <SealRelease :step="v.step" :open="!!puzzle" :cue="v.cue" />
      <PuzzleBoard v-if="puzzle" :puzzle="puzzle" @move="take" />
      <FerryRescue v-else-if="aboard" :hero="hero" :broken="v.scene === 'wave'"
        :locked="busy || lock || paused" @take="take" />
      <FirstDescent
        v-else-if="atBend"
        :key="v.step"
        :game="game"
        :saved="!!landing"
        :locked="busy || lock || paused"
        @catch="take('cart')"
      />
      <img v-else :key="v.step" :src="hero" class="hero-body" alt="" />
      <button
        v-if="!aboard && frame.actor && !puzzle && !atBend"
        class="actor-body"
        :data-foe="duel ? v.foe : undefined"
        :class="{
          mirror:
            frame.who !== '裴铸' &&
            !(
              duel &&
              [
                'marten',
                'spider',
                'badger',
                'hunter',
                'rescue',
                'snake',
                'idol',
                'lord',
              ].includes(v.foe)
            ),
        }"
        @click="inspect"
        :aria-label="frame.who || '观察对手'"
      >
        <img :src="frame.actor" alt="" />
      </button>
      <InspectChoice v-if="inspectable" :key="v.step" :choices="list" :forge="v.scene==='gear'"
        :locked="busy || lock || paused" @take="take" />
      <button
        v-else-if="!aboard && !signs.length && frame.item && !puzzle && !atBend"
        class="field-item"
        @click="inspect"
        :aria-label="
          v.scene === 'home' && v.flags.water && !v.flags.clear
            ? '追寻倒流的水滴'
            : '查看眼前物件'
        "
      >
        <img :src="frame.item" alt="" />
      </button>
      <SpringSigns v-if="signs.length" :key="v.step" :signs="signs" :locked="busy || lock || paused" @take="take" />
      <div
        v-if="duel && v.turn"
        :key="'hit' + v.step"
        class="contact"
        aria-hidden="true"
      ></div>
      <div
        v-if="v.last || v.feedback || v.scene === 'opening'"
        class="response"
        :key="'r' + v.step"
        role="status"
      >
        <span>{{
          v.last ||
          (v.scene === "opening"
            ? game.qiJourney.narrative.initiation.last
            : "")
        }}</span
        ><strong>{{ summary?.step === v.step ? summary.text : v.feedback }}</strong>
      </div>
    </section>
    <aside
      :inert="log"
      ref="dock"
      class="action-bank"
      :class="{ lit: selected }"
    >
      <small>{{
        duel ? "观势出招" : v.scene === "home" ? "山中岁月" : "此时此地"
      }}</small>
      <InsightBook :hide="!!(puzzle || duel)" :game="game" :locked="lock || busy || paused || log" @take="take" />
      <div
        class="deadline"
        v-if="v.scene === 'home' && v.flags.invited && !v.flags.met"
      >
        青石渡 · 第 117 月启程，120 月前赴约
      </div>
      <div
        class="deadline"
        v-if="
          v.scene === 'home' &&
          game.month >= 204 &&
          game.month <= 237 &&
          !v.flags.race
        "
      >
        北坡双叉芝 · 最迟第 237 月出发
      </div>
      <button v-if="duel && list.some(a => a.advice)" data-reading
        :aria-expanded="reading" @click="stop(); reading = !reading">
        {{ reading ? "收起招解" : "看破招提示" }}
      </button>
      <small v-if="duel && reading && form">{{form}}</small>
      <button v-if="retreat || (plan && plan.count > 1)" data-retreat
        :disabled="!retreat && (busy || lock)" @click="meditate">
        {{ retreat ? "收功出关" : plan?.text }}
        <span v-if="retreat">已过 {{ game.month - retreat.start }} 月 · 修为 +{{ game.qi - retreat.qi }}</span>
        <span v-else>{{ plan?.hint }}</span>
      </button>
      <button
        v-for="a in list.filter(choice => !choice.id.startsWith('observe-'))"
        v-show="!puzzle || (!a.id.startsWith('alter') && !a.id.startsWith('tray'))"
        :key="v.scene + a.id"
        :data-step="a.id"
        :disabled="busy || lock || !!a.blocked"
        @click="take(a.id)"
      >
        {{ a.id === "auto" && auto ? "暂停斗法" : a.text
        }}<span v-if="a.hint || a.blocked"><template v-if="reading && a.advice">{{ a.advice }} · </template>{{ a.hint }} {{ a.blocked }}</span>
      </button>
    </aside>
    <section
      v-if="log"
      role="dialog"
      aria-label="随身物与旧约"
      class="notes"
      @keydown.esc.stop.prevent="log = false"
    >
      <button @click="log = false">收起</button>
      <h2>随身物与旧约</h2>
      <VolumeAtlas :game="game" :options="list" @go="id => { log = false; take(id) }" />
      <p>{{ bag }}</p>
      <p v-if="form">{{form}}</p>
      <h3>坊间消息</h3>
      <p v-for="line in news(game)" :key="line">{{ line }}</p>
      <h3>行迹</h3>
      <p v-for="(e, i) in game.log.slice(0, 45)" :key="i">
        第 {{ e.month }} 月　{{ e.text }}
      </p>
    </section>
  </main>
</template>
<style scoped src="./volume.css"></style>
<style scoped>
@media (max-width: 850px) {
  .volume-view:is([data-stage="flight"], [data-stage="land"]) .view-land {
    bottom: 31%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  [data-landing="cart"] .response {
    animation: answer 0.32s 1.55s both;
  }
  [data-landing="pei"] .hero-body,
  [data-landing="duan"] .hero-body {
    animation: alight 0.65s ease-out;
  }
}
@keyframes answer {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
@keyframes alight {
  from {
    opacity: 0.4;
    transform: translate(-22%, -32%);
  }
}
</style>
