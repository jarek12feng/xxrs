<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { ascendants, combatArts, duelArtCost, moves, type Ascendant } from "../combat";
import { rivalCast } from "../combat/rivals";
import BeastIntent from "../retreat-rift/BeastIntent.vue";
import { readiness } from "../combat/game";
import type { State, Intent } from "../world";
import { heroArt } from "../presentation/art";
import { usePracticeScore } from "../presentation/practice-score";
import CombatField from "../scene2d/combat/CombatField.vue";
import GearReport from "../feedback/GearReport.vue";
import { gearImpact, type GearImpact } from "../feedback/gear-impact";
import { treasureQuote } from "../treasures/rules";
import { enterTrial, iconPath, incoming, shrines, trialArts, trialTurn, type Stroke, type Trial } from "./duel";
import { shrineLock, trialLock, type AscendantAction } from "./rules";

const props = defineProps<{
  game: State;
  busy: boolean;
  act: (intent: Intent) => Promise<boolean>;
  notice: string;
}>();
const modal = ref<HTMLDialogElement>();
const visible = ref(false),
  playing = ref(false),
  saving = ref(false);
const key = ref<Ascendant>("jade"),
  error = ref(""),
  discovery = ref(false);
const run = shallowRef<Trial>(),
  report = shallowRef<GearImpact>();
const winding = ref(false);
const prior = shallowRef<Trial>();
const shown = computed(() => winding.value && prior.value ? prior.value : run.value);
const path: Stroke[] = [];
const owned = computed(() => props.game.treasures.ascendant?.won.includes(key.value));
const active = computed(() => props.game.treasures.ascendant?.active);
const chosen = computed(() => key.value === active.value);
const shrine = computed(() => shrines[key.value]);
const relic = computed(() => ascendants[key.value]);
const blocked = computed(() => props.busy || playing.value || saving.value);
const lock = computed(() => trialLock(props.game) || (!owned.value ? shrineLock(props.game, key.value) : ""));
const equip = computed(() => ({ kind: "attune" as const, item: chosen.value ? null : key.value }));
const equipError = computed(() => treasureQuote(props.game, equip.value).error);
const comparison = computed(() => {
  const s = props.game;
  const current = readiness(s);
  const next = readiness({
    ...s,
    treasures: { ...s.treasures, ascendant: { won: [key.value], active: chosen.value ? null : key.value } },
  });
  return "伤害 " + current.damage + " → " + next.damage + "　护体 " + current.armor + " → " + next.armor;
});
const arts = computed(() => (run.value && run.value.outcome === "ongoing" ? trialArts(props.game, run.value) : []));
const opponent = computed(() => run.value && incoming(run.value));
const route = computed(() => (key.value === "jade" ? "反击或辨影后转守" : "守势或辨影后转攻"));
usePracticeScore(() => {
  if (!visible.value || !run.value) return;
  // The last hit keeps its existing score until recovery or skip.
  const scene = run.value.outcome === "ongoing" ? shown.value : playing.value ? prior.value : undefined;
  if (!scene) return;
  const { battle, surge } = scene;
  return { battle, danger: surge || battle.enemy < battle.maxEnemy! / 2 };
});

function inspect(id: Ascendant) {
  prior.value = undefined;
  winding.value = false;
  run.value = undefined;
  report.value = undefined;
  discovery.value = false;
  error.value = "";
  key.value = id;
}
function show() {
  if (modal.value?.open || props.busy) return;
  const s = props.game;
  inspect(
    s.realm === 3 && s.treasures.ascendant?.won.length === 1 && !shrineLock(s, "sky")
      ? "sky"
      : (active.value ?? "jade"),
  );
  modal.value?.showModal();
  visible.value = true;
}
defineExpose({ show });
function close() {
  if (blocked.value) return;
  modal.value?.close();
  visible.value = false;
  inspect(key.value);
}
function start() {
  if (blocked.value || lock.value || (owned.value && !chosen.value)) return;
  inspect(key.value);
  path.length = 0;
  run.value = enterTrial(props.game, key.value, !!owned.value);
}
function hit(id: Stroke) {
  const before = run.value;
  if (blocked.value || !before || lock.value) return;
  const next = trialTurn(props.game, before, id);
  if (!next?.exchange) return;
  report.value = gearImpact(
    props.game,
    next.exchange,
    next.art,
    (s, basic) => trialTurn(s, before, basic && next.art ? combatArts[next.art].move : id)?.exchange,
    report.value,
  );
  prior.value = before;
  path.push(id);
  run.value = next;
}
async function send(action: AscendantAction) {
  if (blocked.value) return;
  saving.value = true;
  error.value = "";
  try {
    const ok = await props.act({ type: "treasure", action });
    if (!ok) {
      error.value = props.notice || "灵光未定，可再试一次。";
      return;
    }
    if (action.kind === "awaken") {
      run.value = undefined;
      discovery.value = true;
    }
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <dialog ref="modal" class="ascendant-hall" aria-label="灵宝问境" @cancel.prevent="close" @keydown.stop>
      <section
        v-if="visible"
        class="shrine"
        :data-key="key"
        :style="{ backgroundImage: 'url(/art/' + shrine.scene + '.webp)' }"
      >
        <template v-if="!run">
          <nav aria-label="灵宝去处">
            <button
              v-for="(def, id) in ascendants"
              :key="id"
              :aria-pressed="id === key"
              :disabled="blocked"
              @click="inspect(id)"
            >
              {{ def.tier }} · {{ def.name }}{{ id === active ? " · 出战" : "" }}
            </button>
          </nav>
          <button class="close" :disabled="blocked" @click="close">离开　×</button>
          <div class="relic" :key="key + discovery" :class="{ awakened: discovery }">
            <div class="orbit"></div>
            <img :src="iconPath(key)" :alt="relic.name" />
            <div class="seal">{{ discovery ? "认主" : chosen ? "出战" : owned ? "入藏" : shrine.site }}</div>
          </div>
          <article class="story">
            <span>{{ relic.tier }}　·　{{ shrine.site }}</span>
            <h2>{{ relic.name }}</h2>
            <p>{{ discovery ? shrine.found : owned ? shrine.surge : shrine.arrival }}</p>
            <strong>{{ relic.art }}　·　{{ route }}</strong>
            <p>{{ relic.hint }}</p>
            <div class="numbers">{{ chosen ? "收回" : "出战" }}后　{{ comparison }}</div>
            <small>两宝共用一席，不占御器容量。认主后自动出战，可换回旧宝。</small>
            <div class="controls">
              <button v-if="owned" :disabled="blocked || !!equipError" @click="send(equip)">
                {{ chosen ? "收回" : "出战" }}{{ relic.name }}
              </button>
              <button v-if="!owned || chosen" class="prime" :disabled="blocked || !!lock" @click="start">
                {{ owned ? "携宝再战 · 破双封" : "入阵 · " + shrine.foe }}
              </button>
              <button v-if="discovery && key === 'jade' && game.realm === 3" @click="inspect('sky')">
                循星光探梭门
              </button>
            </div>
            <small v-if="lock || (owned && equipError)" class="alert">{{ lock || equipError }}</small>
            <small v-else-if="!owned">神念入阵，借草三株。败退可重来，不耗年月与行囊。胜后亲手收宝。</small>
            <small v-else-if="chosen">连破两道封纹，试一试{{ relic.name }}。重战不再发宝。</small>
          </article>
        </template>
        <template v-else>
          <CombatField practice-sound :terrain="key === 'sky' ? 'thunder' : 'ink'"
            :hero="heroArt(game)"
            :hero-name="game.name"
            :realm="game.realm"
            :equipment="game"
            :scene-speech="null"
            :art="run.art"
            :healing="run.exchange?.healing"
            :array-target="key === 'sky'"
            quick-basics
            :snapshot="{
              id: 'shrine-' + key + '-' + run.surge,
              rival: rivalCast(run.battle, shrine.foe, run.battle.maxEnemy ?? run.hp),
              turn: run.battle.turn,
              player: run.battle.hp,
              playerMax: run.battle.maxHp,
              enemy: run.battle.enemy,
              enemyMax: run.battle.maxEnemy,
              enemyName: shrine.foe,
              enemyImage: '/art/' + shrine.enemy + '.webp',
              tell: opponent,
              effect: run.previous,
              technique: run.technique,
            }"
            @playing="playing = $event"
            @winding="winding = $event"
          />
          <header v-if="shown">
            <div>
              {{ game.name }}　{{ shown.battle.hp }} / {{ run.battle.maxHp
              }}<meter :value="shown.battle.hp" :max="run.battle.maxHp" />
            </div>
            <strong
              >{{ shrine.site
              }}<small>{{ run.surge ? "余下封纹 " + shown.seals : relic.tier + " · 认主" }}</small></strong
            >
            <div>
              {{ shrine.foe }}　{{ shown.battle.enemy }} / {{ run.battle.maxEnemy
              }}<meter :value="shown.battle.enemy" :max="run.battle.maxEnemy" />
            </div>
          </header>
          <div class="round">
            <strong v-if="winding">{{ run.art ? combatArts[run.art].name : run.previous !== 'none' ? moves[run.previous] : '' }}{{ run.technique ? ' · ' + run.technique : '' }}</strong>
            <strong v-else-if="run.line">{{ run.line }}</strong>
            <template v-if="run.outcome === 'ongoing' && opponent">
              <p v-if="winding && prior">第 {{ run.battle.turn }} / {{ run.limit }} 合　{{ shrine[incoming(prior)] }}</p>
              <p v-else>
                第 {{ run.battle.turn + 1 }} / {{ run.limit }} 合　{{ shrine[opponent] }}　<small
                  >阵中余草 {{ run.herbs }}</small
                >
              </p>
              <BeastIntent v-if="shown?.battle.rival" :battle="shown.battle" :foe="shrine.foe" />
              <small v-if="run.seals">封纹未尽，阵势不散。{{ route }}，以{{ relic.art }}破招碎印。</small>
              <div class="choices">
                <button v-for="(name, id) in moves" :key="id" :disabled="blocked" @click="hit(id)">
                  {{ name }}
                </button>
                <button :disabled="blocked" @click="inspect(key)">退阵</button>
              </div>
              <div class="choices">
                <button
                  v-for="a in arts"
                  :key="a.id"
                  :disabled="blocked || !!a.error"
                  :title="a.hint"
                  @click="hit(a.id)"
                >
                  {{ a.name }}{{ run.battle.rival ? ' · 耗灵 ' + duelArtCost(a.id) : '' }}<small v-if="a.error">{{ a.error }}</small>
                </button>
              </div>
            </template>
            <template v-else-if="!playing">
              <p v-if="run.outcome === 'loss'">
                {{ run.battle.hp ? "阵门已合。" : "气势已尽。"
                }}{{
                  run.seals
                    ? "阵上还有封纹。" + route + "，在来势最盛时迎上去。"
                    : "神念已归。方才的招式还留在水中。"
                }}
              </p>
              <p v-else>
                {{
                  run.surge
                    ? key === "jade"
                      ? "两道封纹崩碎，墨浪倒卷。岸边的灯一盏也没灭。"
                      : "金梭破尽双封。身后两壁合拢，眼前星河万里。"
                    : shrine.foe + "退去。" + relic.name + "悬在你面前，灵光未散。"
                }}
              </p>
              <GearReport v-if="report" :gear="report" label="阵中器物战果" />
              <div class="controls">
                <button
                  v-if="!run.surge && run.outcome === 'win'"
                  class="prime"
                  :disabled="blocked"
                  @click="send({ kind: 'awaken', item: key, strokes: [...path] })"
                >
                  收取{{ relic.name }} · 认主出战
                </button>
                <button v-else :disabled="blocked" @click="start">再试一场</button>
                <button :disabled="blocked" @click="inspect(key)">
                  {{ !run.surge && run.outcome === "win" ? "舍宝退阵" : "回望灵宝" }}
                </button>
                <button
                  v-if="run.surge && key === 'jade' && game.realm === 3"
                  :disabled="blocked"
                  @click="inspect('sky')"
                >
                  循星光探梭门
                </button>
              </div>
            </template>
          </div>
        </template>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped src="./hall.css"></style>
