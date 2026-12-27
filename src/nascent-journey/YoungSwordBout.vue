<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { combatArts, type CombatArt, type Move } from "../combat";
import { artOptions, selectedArt } from "../scene2d/combat/art-options";
import { swordContext, type SwordDuel } from "./sword-exchange";
import { gameArts, readiness } from "../combat/game";
import { rivalCast } from "../combat/rivals";
import { heroArt } from "../presentation/art";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import CombatField from "../scene2d/combat/CombatField.vue";
import BattleSettlement from "../scene2d/combat/BattleSettlement.vue";
import type { journeyBattleReceipt } from "./battle-aftermath";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { challenger } from "./people-history";
import {
  peopleCopy,
  sparringTell,
  youngSwordRound,
  type PeopleMove,
} from "./old-acquaintances";
import { opponent, boutMoves, actions, type RuanMove } from "./ruan/record";
import { ruanRound, ruanTell } from "./ruan/bout";
import { challenger as heChong, heTell, heRound } from "./fourth/bout";
import { fightMoves, labels, type FourthMove } from "./fourth/record";
import { placeArt } from "./scene-points";

const props = defineProps<{
  game: State;
  busy: boolean;
  ruan?: boolean;
  fourth?: boolean;
  finish?: { battle: SwordDuel; move?: Move };
  outcome?: ReturnType<typeof journeyBattleReceipt>;
}>();
const emit = defineEmits<{
  act: [
    {
      type: "nascentJourney";
      action: { kind: PeopleMove | RuanMove | FourthMove; art?: CombatArt };
    },
  ];
  skip: [];
  continue: [];
}>();
const moves = {
  guard: "answerYoungGuard",
  strike: "answerYoungStrike",
  discern: "answerYoungDiscern",
} as const;
const lastArt = ref<CombatArt>();
const imprint = ref<string>();
const healed = ref(0);
const duel = computed(
  () =>
    (props.fourth
      ? props.game.nascentJourney.fourth
      : props.ruan
        ? props.game.nascentJourney.ruan
        : props.game.nascentJourney.people
    )?.duel ?? props.finish!.battle,
);
const foe = computed(() =>
  props.fourth
    ? heChong(props.game)
    : props.ruan
      ? opponent(props.game)
      : challenger,
);
const key = computed(() =>
  props.fourth ? "he-fourth" : props.ruan ? "ruan-wick" : "young-sword",
);
const battle = computed(() => ({
  id: key.value,
  technique: imprint.value,
  turn: duel.value.turn,
  player: duel.value.hp,
  playerMax: readiness(props.game, 1).hp,
  enemy: duel.value.enemy,
  enemyName: foe.value.name,
  rival: props.finish ? undefined : rivalCast(duel.value, foe.value.name, foe.value.hp),
  tell: foe.value.pattern[duel.value.turn % foe.value.pattern.length],
  enemyMax: foe.value.hp,
  enemyImage: props.fourth
    ? "/art/secret-pact/he-chong-combat.webp"
    : props.ruan
      ? "/art/shadow-trail/ruan-zhi.webp"
      : "/art/hero-male/foundation-guard.webp",
  effect: props.finish?.move ?? duel.value.previous ?? "none",
}));
const arts = computed(() => props.finish ? [] : gameArts(swordContext(props.game, duel.value, foe.value)));
function forecast(move: Move, art?: CombatArt) {
  return (props.fourth ? heRound : props.ruan ? ruanRound : youngSwordRound)(props.game, move, art);
}
const options = computed(() => [
  ...Object.entries(moves).map(([key, kind]) => ({
    id: key,
    label: props.fourth
      ? labels[fightMoves[key as Move]]
      : props.ruan
        ? actions[boutMoves[key as Move]]
        : peopleCopy(props.game, kind)[0],
    forecast: forecast(key as Move) ?? undefined,
  })),
  ...artOptions(arts.value, id => forecast(combatArts[id].move, id)),
]);
const autoBattle = computed(() =>
  autoBattleContext(
    props.game,
    key.value,
    duel.value.previous ?? "none",
    foe.value.pattern[duel.value.turn % foe.value.pattern.length] === "guard",
  ),
);
function play(id: string) {
  const art = selectedArt(arts.value, id);
  if (props.busy || (!art && !Object.hasOwn(moves, id))) return;
  const move = art?.move ?? id as Move;
  const exchange = forecast(move, art?.id);
  if (!exchange) return;
  imprint.value = exchange.imprint;
  lastArt.value = art?.id;
  healed.value = exchange.healing;
  emit("act", {
    type: "nascentJourney",
    action: {
      ...(art ? { art: art.id } : {}),
      kind: props.fourth
        ? fightMoves[move]
        : props.ruan
          ? boutMoves[move]
          : moves[move],
    },
  });
}
</script>
<template>
  <NarrativeStage
    :image="fourth ? placeArt.furnace : ruan ? placeArt.ferry : placeArt.pass"
    :title="
      fourth
        ? '第四舟 · 争简'
        : ruan
          ? '古渡 · 灯下问剑'
          : '青嶂雪廊 · 灯前约剑'
    "
    :stage-key="key"
    :hotspots="[]"
    active=""
    goal=""
    battle
    :battle-inspector="false"
  >
    <template #world>
      <i
        v-if="!ruan && !fourth"
        class="lamp"
        role="img"
        aria-label="后辈身后的值夜灯"
      />
      <CombatField
        :equipment="game"
        :realm="game.realm"
        :snapshot="battle"
        :art="lastArt" :healing="healed"
        :aftermath="outcome?.tone"
        :hero="heroArt(game)"
        :hero-name="game.name"
        @skip="emit('skip')"
      />
      <CombatBar
        v-if="!finish"
        :battle="duel"
        :turn="duel.turn"
        :player="duel.hp"
        :player-max="readiness(game, 1).hp"
        :enemy="duel.enemy"
        :auto-battle="autoBattle"
        :enemy-max="foe.hp"
        :enemy-name="battle.enemyName"
        :options="options"
        :busy="busy"
        :tell="
          fourth
            ? heTell(game)
            : ruan
              ? ruanTell(game)
              : sparringTell(game.nascentJourney, false)
        "
        :retreat-label="
          fourth
            ? '收手认让 · 原简归他'
            : ruan
              ? '收剑暂别'
              : '收手让他重新练过'
        "
        @move="play"
        @retreat="
          emit('act', {
            type: 'nascentJourney',
            action: {
              kind: fourth ? 'heStop' : ruan ? 'ruanStop' : 'endYoungBout',
            },
          })
        "
      >
        <template #result
          ><p v-if="duel.turn" class="bout-receipt" role="status">
            {{
              fourth || ruan
                ? game.nascentJourney.note
                : game.nascentJourney.note.replace(
                    sparringTell(game.nascentJourney, false),
                    "",
                  )
            }}
          </p></template
        >
      </CombatBar>
      <BattleSettlement
        v-if="outcome"
        :receipt="outcome"
        :final="battle"
        :next-label="fourth ? '回到第四舟' : ruan ? '回到灯前' : '回到雪廊'"
        @continue="emit('continue')"
      />
    </template>
  </NarrativeStage>
</template>
<style scoped>
.lamp {
  position: absolute;
  left: 78%;
  bottom: 35%;
  height: 5%;
  width: 1.1%;
  background: radial-gradient(
    ellipse,
    #fff1aa,
    #bc762c 42%,
    #44392e 52% 70%,
    transparent 72%
  );
  filter: drop-shadow(0 0 0.35rem #e2ad67);
}
.bout-receipt {
  margin: 0.25rem 0;
  color: #f2e6bf;
}
</style>
