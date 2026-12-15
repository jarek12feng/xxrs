<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../../world";
import type { Move } from "../../combat";
import { readiness } from "../../combat/game";
import { characterArt, heroArt } from "../../presentation/art";
import NarrativeStage from "../../scene2d/NarrativeStage.vue";
import CombatField from "../../scene2d/combat/CombatField.vue";
import CombatBar from "../../scene2d/combat/CombatBar.vue";
import { autoBattleContext } from "../../scene2d/combat/auto-battle";
import { placeArt } from "../scene-points";
import { nascentJourneyQuote } from "../rules";
import { opponentFlip } from "../../scene2d/combat/facing";
import { reply, battleLine } from "./dialogue";
import { cast, councilTitle, terms, warLabel } from "./story";
import { warChoices } from "./rules";
import { foe, moves, warRound, warTell } from "./bout";
import {
  fronts,
  places,
  occupied,
  pendingHe,
  frontAt,
  type WarMove,
  type Front,
} from "./record";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  act: [{ type: "nascentJourney"; action: { kind: WarMove } }];
  close: [];
}>();
const j = computed(() => props.game.nascentJourney);
const w = computed(() => j.value.war);
const fight = computed(() => w.value?.fight);
const b = computed(() => fight.value?.battle);
const enemy = computed(() =>
  fight.value ? foe(props.game, fight.value.field) : undefined,
);
const page = computed(() => cast(props.game));
const selected = ref<WarMove>();
const heroLine = computed(() => reply(props.game, selected.value));
const error = computed(() =>
  selected.value ? nascentJourneyQuote(props.game, selected.value).error : "",
);
const scene = computed(() =>
  j.value.location === "ferry"
    ? "/art/nascent-journey/trial-quay.webp"
    : j.value.location === "furnace"
      ? "/art/nascent-journey/forge-terrace.webp"
      : placeArt[j.value.location],
);
const actions = computed(() => warChoices(props.game));
const last = ref<Move>();
const receipt = ref("");
const summary = ref("");
const slot = computed(() => frontAt(j.value.location));
const showList = ref(false);
const options = computed(() =>
  Object.values(moves).map((kind, i) => {
    const move = (Object.keys(moves) as Move[])[i]!;
    return {
      id: move,
      label: warLabel(props.game, kind),
      forecast: warRound(props.game, move) ?? undefined,
    };
  }),
);
const auto = computed(() => {
  const f = enemy.value,
    d = b.value;
  return f && d
    ? autoBattleContext(
        props.game,
        "north-" + fight.value!.field,
        "",
        f.pattern[d.turn % f.pattern.length] === "guard",
        0,
      )
    : undefined;
});
function send(kind: WarMove) {
  if (props.busy || nascentJourneyQuote(props.game, kind).error) return;
  selected.value = undefined;
  emit("act", { type: "nascentJourney", action: { kind } });
}
function play(id: string) {
  if (Object.hasOwn(moves, id)) {
    last.value = id as Move;
    send(moves[last.value]);
  }
}
watch(
  () => props.game,
  (now, prev) => {
    const old = prev.nascentJourney.war?.fight;
    if (old && !fight.value) {
      const move = last.value;
      const result = move && warRound(prev, move);
      summary.value = result
        ? (result.outcome === "win" ? "胜" : "败") +
          " · " +
          foe(prev, old.field).name +
          "　" +
          result.battle.turn +
          " 合"
        : "撤阵";
      receipt.value = j.value.note;
      last.value = undefined;
    } else if (
      !fight.value &&
      now.nascentJourney.note !== prev.nascentJourney.note
    ) {
      receipt.value = j.value.note;
      summary.value =
        now.nascentJourney.war?.scout !== prev.nascentJourney.war?.scout
          ? "炉脚 · 换岗"
          : "落印";
    }
  },
);
function ownership(k: Front) {
  const war = w.value!;
  if (war.ceded === k) return "已割让";
  if (war.claims[k]) return "已取得";
  if (occupied(war, k, props.game.month)) return fronts[k].sect + "占据";
  return "余 " + (fronts[k].deadline + war.opened! - props.game.month) + " 月";
}
</script>
<template>
  <NarrativeStage
    v-if="fight && b && enemy"
    class="war-field"
    :image="scene"
    :title="councilTitle(game)"
    :stage-key="'war-' + fight.field"
    :hotspots="[]"
    active=""
    goal=""
    battle
    :battle-inspector="false"
  >
    <template #world>
      <CombatField
        :scene-speech="battleLine(game)"
        :equipment="game"
        :realm="game.realm"
        :snapshot="{
          id: 'war-' + fight.field,
          turn: b.turn,
          player: b.hp,
          enemy: b.enemy,
          enemyName: enemy.name,
          enemyMax: enemy.hp,
          enemyImage: '/art/' + enemy.art + '.webp',
          effect: last ?? 'none',
        }"
        :hero="heroArt(game.social.gender, game.realm)"
        :hero-name="game.name"
      />
      <CombatBar
        :turn="b.turn"
        :player="b.hp"
        :player-max="readiness(game, 1).hp"
        :enemy="b.enemy"
        :enemy-max="enemy.hp"
        :enemy-name="enemy.name"
        :auto-battle="auto"
        :options="options"
        :busy="busy"
        :tell="warTell(game)"
        :retreat-label="
          fight.field === 'he'
            ? '退场 · 永失头筹'
            : fight.field === 'siege'
              ? '撤退 · 割让重宝'
              : '撤退 · 受伤失地'
        "
        @move="play"
        @retreat="
          last = undefined;
          send('warRetreat');
        "
        ><template #result
          ><p v-if="b.turn">{{ j.note }}</p></template
        ></CombatBar
      >
    </template>
  </NarrativeStage>
  <section
    v-else
    class="narrative-stage war-stage"
    :style="{ '--site': 'url(' + scene + ')' }"
    aria-label="三宗争渡"
  >
    <header>
      <strong>{{
        receipt && w?.feud && !w.side ? "北台 · 恩怨已了" : councilTitle(game)
      }}</strong
      ><button
        v-if="w?.opened && !receipt"
        @click="
          showList = !showList;
          selected = undefined;
        "
      >
        {{ showList ? "收起界图" : "五地界图" }}</button
      ><button @click="emit('close')" :disabled="busy">
        {{ j.location === "ferry" ? "回到归舟" : "回到现场" }}
      </button>
    </header>
    <div class="portraits">
      <img
        v-if="!receipt && !w?.siege && !page.su"
        class="speaker-hero"
        :src="characterArt(heroArt(game.social.gender, game.realm))"
        :alt="game.name"
      />
      <img
        v-if="!w?.siege && !receipt"
        :src="'/art/' + page.art + '.webp'"
        :class="{
          'turn-in':
            !page.su &&
            (opponentFlip('/art/' + page.art + '.webp') < 0 ||
              page.art === 'secret-pact/he-chong-field-v1' ||
              page.art === 'characters/market-steward'),
        }"
        :alt="page.name"
      />
      <img
        v-if="
          page.su ||
          (receipt && ['ambush', 'honor'].includes(w?.feud ?? '') && !w?.side)
        "
        :src="
          '/art/companionship/shentinglan-' +
          (page.su ? 'jade' : w?.feud === 'honor' ? 'travel' : 'disagree') +
          '.webp'
        "
        alt="苏婉宁"
      />
      <img
        v-else-if="receipt || w?.siege"
        :src="characterArt(heroArt(game.social.gender, game.realm))"
        :alt="game.name"
      />
    </div>
    <aside v-if="!receipt && !w?.siege">
      <b>{{ page.name }}</b
      >　{{ page.voice }}
      <p v-if="page.su"><b>苏婉宁</b>　{{ page.su }}</p>
    </aside>
    <article>
      <template v-if="receipt"
        ><b>{{ summary }}</b>
        <p>{{ receipt }}</p>
        <button
          @click="
            receipt = '';
            showList = false;
          "
        >
          继续
        </button></template
      >
      <template v-else-if="showList && w">
        <b>界桩归属 · 第 {{ game.month }} 月</b>
        <div
          v-for="k in places"
          :key="k"
          class="holding"
          :class="{ here: slot === k }"
        >
          <div>
            <b>{{ fronts[k].name }}</b> · {{ fronts[k].site
            }}<small>{{ fronts[k].benefit }}</small>
          </div>
          <span>{{ ownership(k) }}</span>
        </div>
        <small
          >闭关与行路期间，各宗照常进驻。封山后仍可入境争夺。</small
        ></template
      >
      <template v-else>
        <b>{{
          pendingHe(w)
            ? "旧债 · 最后一帖"
            : slot === "gate" &&
                j.pilgrimage.monument &&
                w &&
                Object.keys(w.claims).length
              ? "天门 · 封门大阵"
              : slot
                ? fronts[slot].name
                : "古渡 · 三方来帖"
        }}</b>
        <p v-if="!selected">{{ page.text }}</p>
        <p v-if="heroLine" class="my-words">
          <b>{{ game.name }}</b
          >　{{ heroLine }}
        </p>
        <template v-if="selected"
          ><p class="terms">{{ terms(game, selected) }}</p>
          <p v-if="error" class="warn">{{ error }}</p>
          <div class="actions">
            <button @click="selected = undefined">再想一想</button
            ><button :disabled="busy || !!error" @click="send(selected)">
              确认 · {{ warLabel(game, selected) }}
            </button>
          </div></template
        >
        <template v-else-if="actions.length"
          ><div class="actions">
            <button v-for="k in actions" :key="k" @click="selected = k">
              {{ warLabel(game, k) }}
            </button>
          </div>
          <small>灵草 {{ game.herbs }} 株　·　点选可查看代价</small></template
        >
        <button v-else-if="w?.opened && !w.siege" @click="showList = true">
          查看各地归属
        </button>
      </template>
    </article>
  </section>
</template>
<style scoped>
.war-field :deep(.battle-speech) {
  top: max(7%, 56px);
}
.war-stage {
  position: relative;
  isolation: isolate;
  min-height: 460px;
  width: 100%;
  height: 100%;
  font: clamp(15px, 1.16vw, 21px)/1.65 serif;
  color: #f9edd9;
  overflow: hidden;
}
.war-stage::before {
  position: absolute;
  content: "";
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(#07162180, #18333711 50%, #15212970),
    var(--site) center/cover;
}
header {
  border: 0;
  padding: 0;
  margin: 0;
  position: absolute;
  left: 4%;
  right: 4%;
  top: 4%;
  display: flex;
  align-items: center;
  gap: 1em;
}
strong {
  margin-right: auto;
  letter-spacing: 0.09em;
  font-size: 1.15em;
  padding: 0.38em 1em;
}
strong,
article,
aside,
button {
  border: 1px solid #c6ae78ab;
  border-radius: 5px;
  background: linear-gradient(130deg, #152e33fa, #0e1f2df7);
  box-shadow: 0 0.35em 1em #030b1638;
}
aside,
article {
  position: absolute;
  overflow: auto;
  padding: 1em 1.24em;
  box-sizing: border-box;
}
aside {
  left: 4%;
  top: 17%;
  width: 45%;
  max-height: 30%;
}
aside p {
  margin: 0.55em 0 0;
  padding-top: 0.55em;
  border-top: 1px solid #fff3;
}
article {
  right: 4%;
  top: 55%;
  transform: translateY(-50%);
  width: 44%;
  max-height: 76%;
}
.portraits {
  position: absolute;
  left: 4%;
  bottom: 4%;
  width: 45%;
  height: 48%;
  display: flex;
  justify-content: space-evenly;
}
.portraits img {
  height: 100%;
  max-width: 54%;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(0 0.4em 0.3em #0b142993);
}
b,
strong,
.terms {
  color: #f5d399;
}
button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  padding: 0.42em 0.74em;
  background: #22433f;
}
button:hover,
button:focus-visible {
  outline: 2px solid #f6d79f;
  background: #64482a;
}
button:disabled {
  opacity: 0.58;
}
.turn-in,
.speaker-hero {
  transform: scaleX(-1);
}
.my-words {
  padding: 0.5em 0;
  border-top: 1px solid #d2cb9a50;
  color: #f9edd9;
}
.my-words b {
  color: #98d8cc;
}
.actions {
  display: flex;
  gap: 0.62em;
  flex-wrap: wrap;
}
small {
  display: block;
  color: #b9dbd6;
  margin-top: 0.55em;
}
.holding {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5em;
  border-top: 1px solid #f4dbac4a;
  padding: 0.5em 0;
  font-size: 0.9em;
}
.holding small {
  margin: 0;
}
.warn {
  color: #ffbb95;
}
.here {
  background: #bae3dc17;
}
</style>
