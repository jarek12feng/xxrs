<script setup lang="ts">
import PlayerLine from "../../presentation/dialogue/PlayerLine.vue";
import { cliffReply } from "./player";
import { computed, ref, watch } from "vue";
import { suAttire } from "../../presentation/su-attire";
import { foundationCompanionArt } from "../companion-art";
import type { State, Intent } from "../../world";
import { journeyActionError } from "../progression";
import {
  cliffPlace,
  cliffLabel,
  cliffMoves,
  cliffError,
  herbsFor,
  jointCost,
} from "./rules";
import {
  beats,
  breaches,
  estranged,
  exhausted,
  flow,
  type Cliff,
  type CliffMove,
} from "./record";
import { approach, gateSkills } from "./preparation";
import { account, aftermath, labels, receipt } from "./story";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const place = computed(() => cliffPlace(props.game));
const c = computed<Cliff>(() => props.game.foundationJourney.cliff ?? {});
const early = computed(() => place.value === "early");
const flood = computed(() => place.value === "flood");
const outside = computed(() => place.value === "trace" || flood.value);
const background = computed(() => {
  if (outside.value) return "/art/tide-cliff/cliff.webp";
  if (early.value)
    return props.game.foundationJourney.location === "ferry"
      ? "/art/foundation-journey/wuming-riverbank.webp"
      : "/art/companionship/lamp-room.webp";
  // The quiet-visit artwork already includes a seated Su. These scenes use a separate actor.
  return "/art/golden-core/wayfarer-study.webp";
});
const selected = ref<CliffMove>();
const read = ref<CliffMove>();
let submitted: CliffMove | undefined;
watch(
  () => props.game,
  (game) => {
    if (!submitted) return;
    if (game.foundationJourney.last === receipt(game, submitted)) {
      read.value = submitted;
      page.value = 0;
    }
    submitted = undefined;
  },
);
const page = ref(0);
const available = computed(() => cliffMoves(props.game));
const battle = computed(() =>
  place.value === "trace" && c.value.entry
    ? "sluice"
    : flood.value && exhausted(c.value)
      ? "rescue"
      : undefined,
);
const reason = computed(() =>
  battle.value
    ? journeyActionError(props.game, { kind: "battle", battle: battle.value })
    : "",
);
const left = computed(() => beats(c.value) - (c.value.turns?.length ?? 0));
const objects: Partial<Record<CliffMove, [number, number]>> = {
  ledger: [23, 45],
  rubbing: [72, 36],
  upper: [44, 27],
  lower: [51, 58],
  rope: [19, 55],
  he: [59, 57],
  scroll: [83, 41],
};
const points = computed(() => available.value.filter((a) => objects[a]));
const options = computed(() => available.value.filter((a) => !objects[a]));
const choice = computed(() =>
  selected.value && available.value.includes(selected.value)
    ? selected.value
    : undefined,
);
const messages = computed(() => {
  const t = c.value;
  switch (place.value) {
    case "early":
      return t.token
        ? [receipt(props.game, t.token)]
        : [
            props.game.foundationJourney.location === "ferry"
              ? "苏婉宁将你的袖口挽高半寸。湿绳冰凉，她的指尖却是热的。摆渡人在石阶上喊了两遍，她都没松手。"
              : "灯油快尽了。苏婉宁又剪了一截灯芯，把第二张凳子往身边挪了挪。",
            "「上次石梁一塌，我还没看清你的脸，先记住了你的手。」她拿出一方空白的小印。「往后你走到哪儿，总得给我留个记号吧？」",
          ];
    case "window":
      return t.word
        ? [receipt(props.game, t.word)]
        : [
            (t.token === "thread"
              ? "她腕上还系着那截旧绳，磨起了毛边。"
              : t.token === "print"
                ? "她取出你们合刻的小印，印泥还湿着。"
                : "她把两人的旧图在窗下拼好。") +
              "旁边搁着一面青玉盘。盘底刻着澄渊宗的云篆，背后是一个小小的「贺」字。",
            "「我在潮阵里困了三天。第四天，贺崇举着这面盘来接我，出来时已没力气走了。后来山道塌了，他那只手……」她伸手扶正玉盘。「医馆换了三回药，我都在。」",
            "「他请我一起去外海。那天我在镜前试了两支簪子。」她低头转了转手里的银簪。「你要是早回来一天就好了。」窗外有人催船。她把归绳的一头压在你掌下。",
          ];
    case "trace":
      return [
        t.entry
          ? receipt(props.game, t.entry)
          : "陶泊将船篙抵进石缝。「这条近路能抄到苏姑娘前头去。可头船一走，药引就空了，你那张图……也有些不对。」",
      ];
    case "flood":
      return [
        exhausted(t)
          ? aftermath(props.game)
          : "闸门下，贺崇一手撑着石板，脚底已踩空。左岸两点白光亮起，苏婉宁的归绳绷成了弓弦。崖顶最后一卷金书正往水里滑。",
      ];
    case "return":
      return [account(props.game)];
    default:
      return [""];
  }
});
const more = computed(() => page.value < messages.value.length - 1);
const clue = computed(() => {
  const t = c.value;
  if (place.value === "window" && t.word)
    return "她把古闸画在图角。「上回断潮崖开闸，贺师兄靠一口镇岳钟才稳住。你在沉井练过的分念诀，能一手牵绳，一手压闸么？」";
  if (flood.value && !exhausted(t)) {
    if (available.value.includes("ebb"))
      return (
        (t.skill ? gateSkills[t.skill] : "") +
        (flow(props.game) === "ebb"
          ? "旧图上，干道的白线露出水面才合拢。"
          : "旧图上，绕道的双点要等水漫过石阶才相合。") +
        "闸只可试一次，须在出手前。"
      );
    return (
      (t.word === "wait" && !t.turns ? "你答应过，双点一亮就先接绳。" : "") +
      (t.held
        ? "闸门正替你挡水。"
        : t.turns?.includes("he")
          ? "水每涨一截，只容再做一件事。"
          : "兼顾归绳和孤卷须以药护脉，耗灵草 " +
            jointCost(t) +
            (t.token ? "（信物默契少耗一株）" : "") +
            "。")
    );
  }
  if (place.value === "trace" && t.entry === "amendSeal" && t.spring)
    return approach(props.game);
  if (place.value === "trace" && !t.entry)
    return t.spring
      ? "泉底刻字 · 一门藏三息"
      : t.ledger
        ? read.value === "ledger"
          ? ""
          : receipt(props.game, "ledger")
        : "可随时回古道，从原路接应。";
  return "";
});
const warning = computed<Partial<Record<CliffMove, string>>>(() => ({
  wait: "若守诺，接应首合护身更有力。若先做别的，她会记得这次失约。",
  race: "各自开路。潮来时，你们各自决定先救谁。",
  pass: "走暗渠将错过药泉合闸的机会。入道后不能换路。",
  tamper: "连她的私印也会被剪坏。此后难以取信于她，不能再换路。",
  amendSeal: c.value.spring
    ? "泉水已抹上分水盘，可入内试闸。"
    : "未找到药泉，入内后便无法再试闸。仍要走吗？",
  rise: "落闸后无法重试。合对水势可多争一息。",
  ebb: "落闸后无法重试。合对水势可多争一息。",
  he: "接应首合辨影时，贺崇能助你一臂之力。",
  rope: "接应首合护身时，苏婉宁能帮你牵住回流。",
  scroll:
    "悟得折潮诀，归流试炼可用。" +
    (!c.value.turns ? "先取卷会在接应首合多承受伤害。" : ""),
  silence: "烧去底稿，此生再不能与苏婉宁定情。同行和修行照旧。",
  reprint: estranged(c.value)
    ? "可以还清药资。她已收回私印，往后只作朋友。"
    : "自付药资，重印两张图，和她说清旧事。照玄旧约仍须另行了结。",
}));
const preview = computed(() => {
  const a = choice.value,
    t = c.value;
  if (!a) return "";
  const words = warning.value[a] ?? "";
  if (a !== "he" && a !== "scroll" && a !== "tamper") return words;
  const next: Cliff =
    a === "tamper"
      ? { ...t, entry: a }
      : { ...t, turns: [...(t.turns ?? []), a] };
  if (breaches(next).length <= breaches(t).length) return words;
  return (
    words +
    (estranged(next) ? "再失她的信，此生将无缘结契。" : "她会记住这次失信。")
  );
});
function act(a: CliffMove) {
  if (props.busy || cliffError(props.game, a)) return;
  if (warning.value[a] && choice.value !== a) {
    selected.value = a;
    return;
  }
  selected.value = undefined;
  submitted = a;
  emit("act", { type: "tideCliff", action: a });
}
function fight() {
  if (!battle.value || props.busy || reason.value) return;
  emit("act", {
    type: "foundationJourney",
    action: { kind: "battle", battle: battle.value },
  });
}
</script>

<template>
  <section
    class="narrative-stage inspecting cliff-scene"
    :style="{ '--place': 'url(' + background + ')' }"
    :aria-label="cliffLabel(game)"
  >
    <h3>{{ cliffLabel(game) }}</h3>
    <button class="leave" :disabled="busy" @click="emit('close')">
      {{ outside ? "回云外古道" : "回到原处" }}
    </button>
    <img
      v-if="!outside"
      class="person"
      :class="{ indoor: game.foundationJourney.location === 'home' }"
      :src="
        game.foundationJourney.location === 'home'
          ? suAttire.jade
          : foundationCompanionArt(game, early ? 'travel' : 'work')
      "
      alt="苏婉宁"
    />
    <img
      v-else-if="flood && !exhausted(c) && !c.turns?.includes('he')"
      class="person trapped"
      src="/art/secret-pact/he-chong-field-v1.webp"
      alt="贺崇"
    />
    <button
      v-for="a in points"
      :key="a"
      class="spot"
      :class="{ marked: a === choice }"
      :style="{ left: objects[a]![0] + '%', top: objects[a]![1] + '%' }"
      :disabled="busy || !!cliffError(game, a)"
      @click="act(a)"
    >
      {{ labels[a] }}{{ herbsFor(game, a) ? " · 灵草 " + herbsFor(game, a) : ""
      }}{{ cliffError(game, a) ? " · " + cliffError(game, a) : "" }}
    </button>
    <section class="speech" aria-live="polite">
      <b>{{
        flood
          ? exhausted(c)
            ? "潮头已过"
            : "潮水将至 · 还剩 " + left + " 息"
          : outside
            ? "陶泊 · 药泉侧道"
            : "苏婉宁"
      }}</b>
      <p>
        {{
          preview ||
          (outside && read ? game.foundationJourney.last : messages[page])
        }}
      </p>
      <PlayerLine v-if="choice" :name="game.name" :line="cliffReply(game, choice)" />
      <small v-if="clue && !preview">{{ clue }}</small>
      <small v-if="flood && exhausted(c) && read">{{ aftermath(game) }}</small>
      <div class="actions">
        <template v-if="choice">
          <button
            class="marked"
            :disabled="busy || !!cliffError(game, choice)"
            @click="act(choice)"
          >
            确认 · {{ labels[choice]
            }}{{
              herbsFor(game, choice) ? " · 灵草 " + herbsFor(game, choice) : ""
            }}
          </button>
          <button @click="selected = undefined">再想想</button>
        </template>
        <button v-else-if="more" :disabled="busy" @click="page++">
          {{ early ? "等她说下去" : page === 0 ? "问起青玉盘" : "听她说完" }}
        </button>
        <template v-else>
          <button
            v-for="a in options"
            :key="a"
            :disabled="busy || !!cliffError(game, a)"
            @click="act(a)"
          >
            {{ labels[a]
            }}{{ herbsFor(game, a) ? " · 灵草 " + herbsFor(game, a) : ""
            }}{{ cliffError(game, a) ? " · " + cliffError(game, a) : "" }}
          </button>
          <button v-if="battle" :disabled="busy || !!reason" @click="fight">
            {{ battle === "sluice" ? "挑战守闸石傀" : "进内层接应" }} · 1 月
          </button>
          <small v-if="reason">{{ reason }}</small>
          <button
            v-if="!outside && !options.length"
            :disabled="busy"
            @click="emit('close')"
          >
            {{
              early ? "收好信物" : place === "return" ? "收起旧图" : "放下归绳"
            }}
          </button>
        </template>
      </div>
    </section>
  </section>
</template>
<style scoped>
.cliff-scene {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: 460px;
  overflow: hidden;
  color: #fff5d8;
}
.cliff-scene::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(
      180deg,
      #00171899,
      transparent 23%,
      transparent 53%,
      #03181ba8
    ),
    var(--place) center/100% 100% no-repeat;
}
.cliff-scene h3,
.leave,
.spot,
.person,
.speech {
  position: absolute;
}
.cliff-scene h3 {
  top: 4%;
  left: 3%;
  margin: 0;
  color: #ffedbd;
  text-shadow: 0 2px 4px black;
  letter-spacing: 0.12em;
}
.leave {
  top: 3%;
  right: 3%;
}
.person {
  height: 74%;
  left: 19%;
  bottom: 6%;
  filter: drop-shadow(2px 2px 10px #031c1d80);
  pointer-events: none;
}
.person.indoor {
  transform: scaleX(-1);
}
.trapped {
  height: 33%;
  left: 53%;
  bottom: 33%;
}
.speech {
  left: 6%;
  right: 6%;
  bottom: 4%;
  padding: 14px 22px;
  background: linear-gradient(110deg, #0b201ff7, #0d2628ed);
  border: 1px solid #bfa375aa;
  border-radius: 6px;
  box-shadow: 0 8px 32px #03181899;
  max-height: 37%;
  overflow: auto;
}
.speech b {
  color: #edca83;
  letter-spacing: 0.12em;
}
.speech p {
  font-size: clamp(15px, 1.15vw, 19px);
  line-height: 1.65;
  margin: 4px 0;
  color: #fff6de;
}
.speech small {
  color: #b0e0cb;
  line-height: 1.55;
}
.actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 7px;
}
.actions:empty {
  display: none;
}
.cliff-scene button {
  background: #0c302fe8;
  color: #fff1d0;
  border: 1px solid #ceaf72;
  border-radius: 4px;
  min-height: 37px;
  padding: 6px 13px;
}
.spot {
  transform: translate(-50%, -50%);
  box-shadow: 0 2px 10px #06201ed9;
}
.spot::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  transform: rotate(45deg);
  margin-right: 9px;
  background: #f6d895;
  box-shadow: 0 0 8px #ffdd76;
}
.cliff-scene button:is(:hover, :focus-visible, .marked) {
  background: #90542d;
  color: white;
}
@media (max-height: 800px) {
  .speech {
    left: 3%;
    right: 3%;
    padding: 9px 15px;
  }
  .speech p {
    line-height: 1.45;
  }
  .actions {
    margin-top: 4px;
  }
}
</style>
