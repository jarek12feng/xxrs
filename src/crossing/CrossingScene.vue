<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import TechniqueTrace from "../scene2d/combat/TechniqueTrace.vue";
import { currentCrossing, roadScenes, type Intent, type State } from "../world";
import { moves } from "../combat/types";
import { gameArts } from "../combat/game";
import { characterArt, heroArt } from "../presentation/art";
import { familySearchView } from "../exploration/family-search-view";
import { duelArtCost } from "../combat/duel";
import { limit, type DuelInput } from "./duel";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const dialog = ref<HTMLDialogElement>();
onMounted(() => dialog.value?.showModal?.());
const fight = computed(() => currentCrossing(props.game));
const replay = ref(false);
watch(() => fight.value?.battle.turn, (turn, before) => {
  replay.value = before !== undefined && turn === before + 1;
});
const site = computed(() => props.game.crossing!.site);
const background = computed(() =>
  site.value === "peak" || site.value === "sea"
    ? familySearchView(props.game, site.value).image
    : roadScenes.pass.image,
);
const enemy = computed(() =>
  fight.value?.name === "石角"
    ? "/art/scene2d/shijiao-gardener-v1.webp"
    : fight.value?.name === "乌灯客"
      ? characterArt("raider", "attack")
      : characterArt("qingzhang"),
);
function play(duel: DuelInput) {
  if (props.busy) return;
  const place = site.value;
  emit(
    "act",
    place === "peak" || place === "sea"
      ? { type: "challenge", place, mode: "fight", duel }
      : { type: "road", action: place, duel },
  );
}
</script>
<template>
  <dialog ref="dialog" class="crossing-duel" aria-label="闯关斗法" @cancel.prevent>
    <div
      v-if="fight"
      class="field"
      :data-site="site"
      :style="{ '--tint': fight.plan.style.color, backgroundImage: 'url(' + background + ')' }"
    >
      <header>第 {{ fight.battle.turn + 1 }} / {{ limit }} 合 · 八合内破阵</header>
      <section :key="fight.battle.turn" :data-motion="fight.plan.style.motion" class="actors">
        <img
          :src="characterArt(heroArt(game), fight.context.previous === 'guard' ? 'guard' : 'attack')"
          alt="你"
        />
        <img :src="enemy" :alt="fight.name" />
        <template v-if="replay && fight.played">
          <div class="caster enemy"><TechniqueTrace phase="single" side="enemy" :cast="fight.played.enemy" /></div>
          <div v-if="fight.played.player" class="caster"><TechniqueTrace phase="single" side="player" :cast="fight.played.player" /></div>
          <i v-else class="reply" :data-move="fight.context.previous"></i>
        </template>
        <i class="cast"></i>
      </section>
      <aside>
        <h3>{{ fight.name }} · {{ fight.plan.style.technique }}</h3>
        <p>
          {{ fight.plan.style.artifact.name }} × {{ fight.plan.pools.uses }}　{{ fight.plan.style.focusName }}
          {{ fight.plan.pools.focus }} / {{ fight.plan.style.focus }}
        </p>
        <div class="pools">
          <span
            >你 {{ fight.battle.hp }} / {{ fight.battle.maxHp
            }}<meter min="0" :max="fight.battle.maxHp" :value="fight.battle.hp"></meter>灵力
            {{ fight.plan.pools.playerMana }} / 6</span
          >
          <span
            >对方 {{ fight.battle.enemy }} / {{ fight.battle.maxEnemy
            }}<meter min="0" :max="fight.battle.maxEnemy" :value="fight.battle.enemy"></meter>灵力
            {{ fight.plan.pools.mana }} / {{ fight.plan.style.mana }}</span
          >
        </div>
        <p role="status">{{ fight.last || "基础招回灵，术法消耗灵力。终局结算行程和灵石。" }}</p>
        <strong
          >{{ fight.plan.invoke ? fight.plan.style.artifact.name + " · " : ""
          }}{{ fight.plan.skill.name }}　宜用{{ moves[fight.plan.skill.response] }}</strong
        >
        <p v-if="fight.plan.skill.sign">{{ fight.plan.skill.sign }}</p>
        <small>余草 {{ fight.herbs }} · 战后统一扣除</small>
        <div class="choices">
          <button v-for="(label, key) in moves" :key="key" :disabled="busy" @click="play(key)">
            {{ label }}
          </button>
          <button
            v-for="art in gameArts(fight.context)"
            :key="art.id"
            :title="art.hint"
            :disabled="busy || !!art.error"
            @click="play(art.id)"
          >
            {{ art.name }} · 耗灵 {{ duelArtCost(art.id) }}<small v-if="art.error">{{ art.error }}</small>
          </button>
        </div>
        <button :disabled="busy" @click="play('auto')">自动斗法 · 留草</button>
      </aside>
    </div>
  </dialog>
</template>
<style scoped>
.crossing-duel {
  padding: 0;
  width: min(96vw, 1360px);
  color: #f9eace;
  border: 1px solid #cbb579;
  background: #102a22;
}
.crossing-duel::backdrop {
  background: #091513c9;
}
.field {
  position: relative;
  min-height: min(78vh, 680px);
  display: grid;
  grid-template-columns: 1fr clamp(330px, 33%, 445px);
  background-size: cover;
  background-position: center;
  align-items: center;
  padding: 2%;
}
header {
  min-height: 0;
  height: auto;
  position: absolute;
  top: 4%;
  left: 3%;
  font-size: 1.15em;
  text-shadow: 0 2px 5px #000;
  background: #122623c9;
  padding: 0.5em 1em;
}
.actors {
  --hero: 12%;
  --opponent: 56%;
  --foot: 18%;
  position: relative;
  height: 100%;
  min-height: 250px;
  isolation: isolate;
}
/* Keep both figures on the path, regardless of which traveler blocked it. */
[data-site="peak"] .actors {
  --hero: 35%;
  --opponent: 65%;
  --foot: 5%;
}
[data-site="sea"] .actors {
  --opponent: 51%;
  --foot: 14%;
}
img, .caster {
  position: absolute;
  bottom: var(--foot);
  height: 46%;
  width: 36%;
  object-fit: contain;
  object-position: bottom;
  left: var(--hero);
  filter: drop-shadow(0 6px 6px #061710aa);
}
img + img, .caster.enemy {
  left: var(--opponent);
  bottom: 20%;
  filter: drop-shadow(0 0 8px var(--tint));
}
.caster { --beat-time: 700ms; pointer-events:none; filter:none; }
.cast,
.reply {
  position: absolute;
  left: calc(var(--opponent) + 4%);
  top: 49%;
  width: 18%;
  height: 9%;
  border-radius: 50%;
  color: var(--tint);
  box-shadow:
    0 0 16px,
    inset 0 0 12px;
  border: 2px solid;
  animation: cast 0.72s ease-out both;
}
[data-motion="vine"] .cast {
  top: 70%;
  height: 17%;
  border-style: double;
  border-width: 6px;
  transform: rotate(-35deg);
}
[data-motion="spirit"] .cast {
  background: radial-gradient(#291643, var(--tint), transparent 65%);
  height: 20%;
  width: 13%;
}
[data-motion="mist"] .cast {
  height: 35%;
  top: 35%;
  border-style: dashed;
  filter: blur(2px);
}
[data-motion="mountain"] .cast {
  height: 5%;
  border-top-width: 6px;
  transform: rotate(12deg);
}
.reply {
  color: #ffe09d;
  animation: answer 0.5s 0.3s both;
  left: calc(var(--hero) + 14%);
  height: 2%;
  background: #fffbcc;
}
.reply[data-move="guard"],
.reply[data-move="discern"] {
  left: var(--hero);
  width: 36%;
  height: 53%;
  top: calc(50% - var(--foot));
  background: none;
  animation: ward 0.8s both;
}
.reply[data-move="discern"] {
  border-style: dotted;
  color: #b4fcff;
  transform: rotate(35deg);
}
@keyframes cast {
  0% {
    scale: 0.2;
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    left: calc(var(--hero) + 10%);
    scale: 1.3;
    opacity: 0;
  }
}
@keyframes answer {
  0% {
    opacity: 0;
  }
  35% {
    opacity: 1;
  }
  100% {
    left: calc(var(--opponent) + 9%);
    opacity: 0;
  }
}
@keyframes ward {
  0% {
    scale: 0.6;
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    scale: 1.1;
    opacity: 0;
  }
}
aside {
  padding: 1em;
  background: #0b211df2;
  border: 1px solid #978354;
  max-height: 76vh;
  overflow: auto;
}
h3,
strong {
  color: var(--tint);
  margin: 0;
}
p {
  margin: 0.65em 0;
  line-height: 1.5;
}
.pools,
.choices {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 10px 0;
}
.pools span,
button {
  flex: 1;
}
meter,
small {
  display: block;
  width: 100%;
}
button {
  background: #25473b;
  color: inherit;
  border: 1px solid #b39860;
  padding: 8px;
  min-width: 6em;
}
button:hover:enabled {
  background: #456658;
}
button:disabled {
  opacity: 0.58;
}
@media (max-width: 760px) {
  .field {
    display: block;
  }
  .actors {
    height: 32vh;
  }
  aside {
    max-height: 48vh;
  }
}
@media (prefers-reduced-motion: reduce) {
  .actors i {
    animation: none;
    opacity: 0.45;
  }
}
</style>
