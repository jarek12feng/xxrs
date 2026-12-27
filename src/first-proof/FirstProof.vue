<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from "vue";
import CombatField from "../scene2d/combat/CombatField.vue";
import { heroArt } from "../presentation/art";
import { usePracticeScore } from "../presentation/practice-score";
import type { State } from "../world";
import { formTrial, focuses, type Focus } from "./trials";
import { start, tell, options, strike, comparison, lessonMove, type Duel, type Choice } from "./duel";

const props = defineProps<{ game: State; busy: boolean; preferred?: string; auto?: boolean; returnLabel?: string }>();
const emit = defineEmits<{ array: [] }>();
const panel = ref<HTMLDialogElement>();
const list = computed(() => focuses(props.game));
const initial = computed(() => list.value.find(f => f.name === props.preferred) ?? list.value[0]);
onMounted(() => { if (props.auto && initial.value) open(initial.value); });
const picked = shallowRef<Focus>();
const duel = shallowRef<Duel>();
const playing = ref(false);
const match = ref(0);
const player = computed(() => duel.value?.player);
const drill = computed(() => picked.value && formTrial(picked.value));
const choices = computed(() => (picked.value && duel.value ? options(picked.value, duel.value) : []));
const comparisonLine = computed(() => duel.value && comparison(duel.value));
const suggestion = computed(() => props.auto && picked.value && duel.value
  ? lessonMove(picked.value, duel.value) : undefined);
usePracticeScore(() =>
  player.value?.outcome === "ongoing"
    ? { battle: player.value.battle, practice: true, danger: player.value.battle.turn === 3 }
    : undefined,
);

function open(f: Focus, rehearse = false) {
  if (props.busy || playing.value || !list.value.includes(f)) return;
  picked.value = f;
  duel.value = start(f, rehearse);
  match.value++;
  if (!panel.value?.open) panel.value?.showModal();
}
function close() {
  panel.value?.close();
  picked.value = undefined;
  duel.value = undefined;
  playing.value = false;
}
watch(list, () => {
  if (picked.value) close();
});
function hit(id: Choice) {
  if (!picked.value || !duel.value || props.busy || playing.value) return;
  duel.value = strike(picked.value, duel.value, id);
}
</script>
<template>
  <button v-if="list.length" class="enter-proof" :disabled="busy" @click="open(initial)">
    器物试锋 · {{ initial.name }}
  </button>
  <Teleport to="body">
    <dialog ref="panel" class="first-proof" aria-label="器物试锋" @cancel.prevent="close" @keydown.stop>
      <section
        v-if="picked && duel && player"
        :class="{ well: duel.foe.image === 'bestiary/bell.webp' }"
        :style="{
          backgroundImage:
            'linear-gradient(#041a1dd9,transparent 45%,#071717ad),url(/art/' + duel.foe.ground + '.webp)',
        }"
      >
        <CombatField practice-sound
          :key="match"
          :scene-speech="null"
          :hero="heroArt(game)"
          :hero-name="game.name"
          :realm="game.realm"
          :equipment="picked.equipped"
          :art="player.art"
          :healing="player.healing"
          :array-target="duel.foe.kind === 'array'"
          quick-basics
          @playing="playing = $event"
          :aftermath="player.outcome === 'win' ? 'success' : player.outcome === 'loss' ? 'warning' : undefined"
          :snapshot="{
            id: 'trial-' + match,
            turn: player.battle.turn,
            player: player.battle.hp,
            playerMax: player.battle.maxHp,
            enemy: player.battle.enemy,
            enemyMax: player.battle.maxEnemy,
            enemyName: duel.foe.name,
            enemyImage: '/art/' + duel.foe.image,
            tell: tell(duel).expected,
            effect: player.previous,
            technique: player.technique,
          }"
        />
        <nav>
          <b>器物试锋 · {{ duel.foe.title }}</b>
          <span>阵中借草三株，不耗年月与行囊</span>
          <button @click="close">收阵　×</button>
        </nav>
        <div class="vigor">
          <div>
            {{ game.name }}　{{ player.battle.hp }} / {{ player.battle.maxHp
            }}<meter :value="player.battle.hp" :max="player.battle.maxHp" />
          </div>
          <strong>{{ picked.preview ? "试配" : "出战" }} · {{ picked.name }}</strong>
          <div>
            {{ duel.foe.name }}　{{ player.battle.enemy }} / {{ player.battle.maxEnemy
            }}<meter :value="player.battle.enemy" :max="player.battle.maxEnemy" />
          </div>
        </div>
        <div class="proof-actions">
          <div v-if="!player.battle.turn" class="tools">
            <small>择器入阵</small>
            <button v-for="f in list" :key="f.name" :disabled="busy" :aria-pressed="f === picked && !duel.drill" @click="open(f)">
              {{ f.preview ? "试配 · " : "" }}{{ f.name }}
            </button>
            <button v-if="drill" :disabled="busy || playing" :aria-pressed="!!duel.drill"
              @click="open(picked, true)">演练 · {{ drill.form.name }}</button>
          </div>
          <p v-if="duel.drill && !player.battle.turn" class="result">{{ duel.drill.form.hint }}</p>
          <p v-if="duel.action" class="result" aria-live="polite">
            {{ duel.action }}　削势 {{ player.damage }} · 承伤 {{ player.incoming }}
            <template v-if="player.healing">· 回气 {{ player.healing }}</template>
          </p>
          <p v-if="player.battle.turn" class="shadow">
            撤去{{ picked.name }} · 己方余势 {{ duel.control.battle.hp }} · 对手余势
            {{ duel.control.battle.enemy }}　
            <strong>{{ comparisonLine }}</strong>
          </p>
          <template v-if="player.outcome === 'ongoing'">
            <p>
              第 {{ player.battle.turn + 1 }} / 4 合　{{ tell(duel).text }}　<small
                >余草 {{ player.herbs }} 株</small
              >
            </p>
            <div class="strikes">
              <button
                v-for="choice in choices"
                :key="choice.id"
                :class="{ suggested: choice.id === suggestion }"
                :title="choice.error || choice.hint"
                :disabled="playing || busy || !!choice.error"
                @click="hit(choice.id)"
              >
                <span v-if="choice.id === suggestion">试一招 · </span>{{ choice.name }}<small v-if="choice.error">{{ choice.error }}</small>
              </button>
            </div>
          </template>
          <template v-else>
            <p>
              <strong
                >{{
                  player.outcome === "win"
                    ? player.battle.turn + " 合破阵 · " + duel.foe.win
                    : player.battle.hp
                      ? "四合已过，阵中人影还在。"
                      : "气势耗尽，阵影散去。"
                }}
              </strong>
            </p>
            <p v-if="duel.drill" class="result">
              {{ duel.performed ? "已使出「" + duel.drill.form.name + "」。" : "未使出「" + duel.drill.form.name + "」。" + duel.drill.form.hint }}
            </p>
            <button :disabled="playing || busy" @click="open(picked, !!duel.drill)">再试一阵</button>
            <button v-if="drill" :disabled="playing || busy" @click="open(picked, !duel.drill)">
              {{ duel.drill ? "回到试锋" : "演练 · " + drill.form.name }}
            </button>
            <button v-if="auto && game.realm === 0 && game.expedition.cleared === 1 && !game.adventure.road.passed && ['pass','camp'].includes(game.adventure.road.stage)"
              :disabled="playing || busy" @click="close(); emit('array')">携{{ game.journey.equipped === 'vial' ? '瓶' : '剑' }}去看青嶂旧阵</button>
            <button @click="close">{{ returnLabel || '返回装备' }}</button>
          </template>
          <small v-if="!player.battle.turn || player.outcome !== 'ongoing'"
            >阵影与你同招，撤去所选器物后若招式不可用，改用同向基础招。试配不改变装备。</small
          >
        </div>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.enter-proof {
  color: #f7d496;
  border-color: #b69361;
}
.first-proof {
  width: min(1180px, 96vw);
  height: min(760px, 94dvh);
  margin: auto;
  padding: 0;
  background: #102525;
  color: #ffefc9;
  border: 1px solid #c1a466;
  box-shadow: 0 16px 60px #0008;
  font:
    16px/1.45 "Songti SC",
    serif;
}
.first-proof::backdrop {
  background: #041414c9;
  backdrop-filter: blur(4px);
}
section {
  position: relative;
  isolation: isolate;
  height: 100%;
  min-height: 528px;
  background-size: cover;
  background-position: center;
}
section.well {
  background-size: cover, 100% 92%;
  background-position: center, center top;
  background-repeat: no-repeat;
}
section :deep(.combat-field) {
  top: 9%;
  bottom: 18%;
}
nav,
.vigor,
.proof-actions {
  position: absolute;
  left: 3%;
  right: 3%;
  z-index: 2;
}
nav,
.tools {
  display: flex;
  align-items: center;
  gap: 12px;
}
nav {
  top: 2%;
  justify-content: space-between;
  border: 0;
  padding: 0;
  text-shadow: 1px 1px 3px #000;
}
nav b {
  font-size: 19px;
}
.vigor {
  top: 12%;
  display: grid;
  grid-template-columns: 31% auto 31%;
  text-align: center;
  text-shadow: 1px 1px 4px #000;
}
.vigor > :first-child {
  text-align: left;
}
.vigor > :last-child {
  text-align: right;
}
meter {
  display: block;
  width: 100%;
  height: 15px;
}
.proof-actions {
  bottom: 2%;
  max-height: 39%;
  overflow: auto;
  background: linear-gradient(96deg, #0d221ffb, #0f2726eb);
  border-block: 1px solid #af8f59dd;
  padding: 12px 18px;
}
p {
  margin: 4px 0;
}
small,
.shadow {
  color: #b8d6ca;
  font-size: 14px;
}
.result,
strong {
  color: #f6d28f;
}
.strikes,
.tools {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin: 5px 0;
}
.first-proof button {
  border: 1px solid #c2ad787a;
  border-radius: 4px;
  color: #ffedcf;
  background: #244039;
  padding: 6px 12px;
  font: inherit;
  cursor: pointer;
}
.first-proof button:disabled {
  opacity: 0.6;
  cursor: default;
}
.first-proof button.suggested {
  border-color: #f0cd83;
  background: #48523a;
  color: #fff1bb;
}
.first-proof button:not(:disabled):hover {
  background: #3b574c;
  border-color: #ead093;
}
.proof-actions > button {
  margin: 6px 12px 2px 0;
}
.proof-actions > small {
  display: block;
}
.strikes button {
  flex: 1 1 21%;
  padding: 5px;
  min-height: 38px;
}
.strikes small {
  display: block;
  font-size: 12px;
}
.tools button {
  font-size: 14px;
  margin: 0;
  padding: 4px 10px;
}
.first-proof button[aria-pressed="true"]:not(:disabled) {
  background: #edd299;
  color: #172921;
}
@media (max-width: 780px) {
  nav span {
    display: none;
  }
  .strikes button {
    flex-basis: 40%;
  }
  .vigor {
    font-size: 13px;
  }
}
</style>
