<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import type { State } from "../world";
import { moves, type BattleOutcome, type CombatArt, type Move } from "../combat";
import { gameArts } from "../combat/game";
import { cultivationStageIndex } from "../progression";
import { ordinary, schools, schoolName, sects, tempers, temperName, type Origin } from "../combat/ordinary";
import {echoNames,echoCreature,type EchoName} from "../combat/creatures";
import { rivalCast } from "../combat/rivals";
import { spar, sparTurn, sparView } from "../combat/spar";
import { heroArt } from "../presentation/art";
import CombatField from "../scene2d/combat/CombatField.vue";
import CombatBar, { type CombatOption } from "../scene2d/combat/CombatBar.vue";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { usePracticeScore } from "../presentation/practice-score";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ close: [] }>();
const { playing } = provideBattleTempo();
const school = ref<Origin["school"]>("blade");
const sect = ref<Origin["sect"]>("照霜门");
const temper = ref<Origin["temper"]>("bold");
const echo=ref<EchoName>();
const echoes={
 赤背岩獾:{kind:"妖兽",image:"/art/scene2d/redback-badger-v1.png"},
 荒冢符尸:{kind:"尸鬼",image:"/art/creature-duel/talisman-idle.png"},
 巡廊石傀:{kind:"傀儡",image:"/art/scene2d/corridor-guardian-v1.png"}
};
const practice = shallowRef<ReturnType<typeof spar>>();
const battle = computed(() => practice.value?.battle);
const outcome = ref<BattleOutcome>("ongoing");
const result = ref("");
const art = ref<CombatArt>();
const healing = ref(0);
usePracticeScore(() =>
  battle.value && outcome.value === "ongoing"
    ? { battle: battle.value, danger: false, practice: true }
    : undefined,
);
// A trial echo uses the portrait and its matching animated sheet together.
const lessonPose = computed(() => {
  if (echo.value || sect.value !== "散修") return;
  switch (school.value) {
    case "blade": return { actor: "裴逐风", image: "/art/characters/peizhufeng.webp" } as const;
    case "renew": return { actor: "叶问苓", image: "/art/conclave/ye-wenling-v1.webp" } as const;
    case "spell": return { actor: "邱星罗", image: "/art/characters/qiuxingluo.webp" } as const;
  }
});
const enemy = computed(() => {
  if (echo.value) return echoCreature(echo.value, props.game.realm);
  const stage = lessonPose.value ? cultivationStageIndex(props.game) : 0;
  return ordinary({
    school: school.value, sect: sect.value, temper: temper.value,
    realm: props.game.realm, stage: stage === 3 ? 2 : stage,
  });
});
const image = computed(
  () => echo.value?echoes[echo.value].image:lessonPose.value?.image ??
    "/art/" +
    {
      blade: "review-fixes/duty-envoy",
      body: "foundation-journey/ferry-guard",
      spell: "review-fixes/chengyuan-envoy-v1",
      renew: "foundation-journey/healer-sister",
      array: "review-fixes/hengxuan-envoy-v1",
      spirit: "review-fixes/duty-envoy",
      blood: "guest-duel/yin-jin",
      beast: "guest-duel/sang-xiu",
    }[school.value] +
    ".webp",
);
const view = computed(() => practice.value && sparView(props.game, practice.value));
const snapshot = computed(() => {
  const d = battle.value,
    p = practice.value;
  if (!d || !p) return null;
  return {
    id: "ordinary-spar",
    player: d.hp,
    enemy: d.enemy,
    enemyMax: d.maxEnemy,
    turn: d.turn,
    enemyName: echo.value??schoolName(school.value),
    enemyImage: image.value,
    effect: p.previous,
    tell: view.value?.tell,
    rival: rivalCast(d, p.enemy.identity, d.maxEnemy!, p.enemy),
  };
});
const tell = computed(() => {
  const v = view.value!;
  const cue = {
    guard: "劲力迎面压来，宜守势化劲。",
    strike: "门户一开，正好抢攻。",
    discern: "来势虚实相间，须凝神辨影。",
  };
  return (v.plan.skill.sign ?? "") + cue[v.tell];
});
const arts = computed(() => gameArts(view.value?.context ?? null));
const choices = computed<CombatOption[]>(() => [
  ...Object.entries(moves).map(([id, label]) => ({ id, label })),
  ...arts.value.map((a) => ({
    id: a.id,
    label: a.name,
    category: "art" as const,
    disabled: !!a.error,
    detail: a.error || a.hint,
  })),
]);
function begin() {
  if (props.busy || playing.value) return;
  result.value = "";
  outcome.value = "ongoing";
  art.value = undefined;
  healing.value = 0;
  practice.value = spar(props.game, enemy.value);
}
function play(id: string) {
  const p = practice.value;
  if (!p || props.busy || playing.value || outcome.value !== "ongoing") return;
  const a = arts.value.find((a) => a.id === id);
  if (!a && !Object.hasOwn(moves, id)) return;
  const turn = sparTurn(props.game, p, a?.move ?? (id as Move), a?.id);
  if (!turn) return;
  art.value = a?.id;
  healing.value = turn.healing;
  result.value = [
    a?.name,
    turn.exchange.resultText,
    "伤敌 " + turn.damage,
    "承伤 " + turn.incoming,
    turn.healing ? "回气 " + turn.healing : "",
    turn.herbs ? "演练耗草 " + turn.herbs : "",
  ]
    .filter(Boolean)
    .join(" · ");
  outcome.value = turn.outcome;
  practice.value = turn.practice;
}
</script>
<template>
  <section class="ordinary-spar" aria-label="试剑石留影切磋">
    <template v-if="!practice">
      <img class="spar-figure" :class="{corpse:echo==='荒冢符尸'}" :src="image" alt="" />
      <div class="invitation">
        <h3>试剑石 · 同境切磋</h3>
        <p>以石中留影试招，十二合为限。不计胜负名次，不耗年月和行囊中的灵草。</p>
        <div class="line">
          <button :aria-pressed="!echo" @click="echo=undefined">修士</button>
          <button v-for="n in echoNames" :key="n" :data-echo="n" :aria-pressed="echo===n" @click="echo=n">{{echoes[n].kind}}</button>
        </div>
        <template v-if="!echo">
        <div class="line">
          <button
            v-for="s in schools"
            :key="s"
            :data-school="s"
            :aria-pressed="school === s"
            @click="school = s"
          >
            {{ schoolName(s) }}
          </button>
        </div>
        <div class="line">
          <button v-for="s in sects" :key="s" :aria-pressed="sect === s" @click="sect = s">{{ s }}</button>
        </div>
        <div class="line">
          <button v-for="t in tempers" :key="t" :aria-pressed="temper === t" @click="temper = t">
            {{ temperName[t] }}
          </button>
        </div>
        </template>
        <p v-if="!echo && sect === '散修'">剑修习听松剑经，丹修习长春诀，法修习归元息。</p>
        <p aria-live="polite">
          {{ enemy.identity }}<br /><template v-if="echo">{{enemy.technique}}</template><template v-else>《{{ enemy.technique }}》</template> · {{ enemy.artifact.name }}，{{
            enemy.artifact.hint
          }}
        </p>
        <button class="spar-start" :disabled="busy" @click="begin">入阵切磋</button>
        <button @click="emit('close')">回试剑榜</button>
      </div>
    </template>
    <template v-else-if="battle && snapshot">
      <CombatField
        :equipment="game"
        :pose-actor="echo ? undefined : lessonPose ? lessonPose.actor : school === 'blade' || school === 'spirit' ? '护路修士' : school === 'body' ? '祝庭的渡口执卫' : undefined"
        :hero="heroArt(game)"
        :hero-name="game.name"
        :realm="game.realm"
        :snapshot="snapshot"
        :art="art"
        :healing="healing"
      />
      <CombatBar
        v-if="outcome === 'ongoing'"
        :battle="battle"
        :opponent="practice.enemy"
        :turn="battle.turn"
        :player="battle.hp"
        :player-max="battle.maxHp!"
        :enemy="battle.enemy"
        :enemy-max="battle.maxEnemy!"
        :enemy-name="snapshot.enemyName"
        :tell="tell"
        :options="choices"
        :busy="busy || playing"
        retreat-label="收招换人"
        @move="play"
        @retreat="practice = undefined"
      >
        <template #result
          ><p v-if="result" class="receipt" role="status">{{ result }}</p></template
        >
      </CombatBar>
      <div v-else-if="!playing" class="spar-end" role="status">
        <strong>{{
          outcome === "win"
            ? "你先破了对方的架势"
            : battle.hp
              ? "十二合已过，双方收势"
              : "你退到石线外，留影收招"
        }}</strong>
        <p>{{ result }}</p>
        <button @click="begin">再试一场</button><button @click="practice = undefined">换个对手</button
        ><button @click="emit('close')">回试剑榜</button>
      </div>
    </template>
  </section>
</template>
<style scoped>
.ordinary-spar {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  height: clamp(400px, 74dvh, 850px);
  background:
    linear-gradient(#0e202444, #0e20240a 55%, #0e20246e),
    url(/scenes/sect-arena.png) 82% 55%/134% auto no-repeat #14291f;
  color: #f4edcf;
}
.ordinary-spar :deep(.combat-field) {
  right: 35%;
}
.ordinary-spar :deep(.combat-name) {
  bottom: -13%;
}
.ordinary-spar :deep(.combat-bar) {
  left: auto;
  width: 37%;
  right: 1.5%;
  bottom: 4%;
  max-height: 92%;
  padding: 12px;
}
.ordinary-spar :deep(.combat-player) {
  left: 13%;
}
.ordinary-spar :deep(.combat-enemy) {
  right: 13%;
}
.ordinary-spar :deep(.combat-player),
.ordinary-spar :deep(.combat-enemy) {
  bottom: 33%;
  height: 45%;
  width: 30%;
}
@media (max-width: 800px) {
  .ordinary-spar {
    background-size: cover;
  }
  .ordinary-spar :deep(.combat-field) {
    right: 0;
    bottom: 37%;
  }
  .ordinary-spar :deep(.combat-bar) {
    left: 2%;
    width: 96%;
    bottom: 1%;
    max-height: 45%;
  }
}
.invitation,
.spar-end {
  position: absolute;
  z-index: 6;
  right: 3%;
  top: 50%;
  translate: 0 -50%;
  padding: clamp(12px, 2vw, 25px);
  background: #102921f5;
  border: 1px solid #ad945e;
  width: min(58%, 520px);
  max-height: 95%;
  box-sizing: border-box;
  overflow: auto;
  line-height: 1.5;
}
.spar-figure {
  position: absolute;
  left: 3%;
  width: 35%;
  height: 59%;
  bottom: 31%;
  object-fit: contain;
  filter: drop-shadow(0 10px 9px #0b1d22aa);
}
.spar-figure.corpse{width:74%;left:-17%;pointer-events:none}
.invitation h3,
.receipt {
  color: #ffe0a0;
  margin: 0.2em 0;
}
.invitation p {
  margin: 0.55em 0;
}
.line {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin: 0.6em 0;
}
.line button {
  margin: 0;
  padding: 6px 2px;
  font-size: clamp(12px, 1.2vw, 16px);
}
.line button[aria-pressed="true"],
.spar-start {
  background: #75562e;
  color: #fff5cd;
  border-color: #e2be7d;
}
.spar-end {
  top: auto;
  bottom: 2%;
  translate: none;
}
@media (max-width: 700px) {
  .invitation {
    width: 94%;
  }
  .spar-figure {
    display: none;
  }
}
</style>
