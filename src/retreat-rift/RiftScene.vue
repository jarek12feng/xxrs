<script setup lang="ts">
import {roadStatus} from "./old-roads";
import {accordRecipe,replyTell} from "../combat";
import { computed, inject, ref, watch, onMounted, shallowRef } from "vue";
import { techniqueCombatProfile } from "../techniques";
import { forkedStorm, liveStorm, waveCut } from "./forked-storm";
import { retainedArt } from "../timeline/transmission-arts";
import { twinBeat } from "./twin-thunder";
import { canTemper,seals,sealEffect,temperStyles } from "./tempering";
import CrucibleField from "./CrucibleField.vue";
import StormFork from "./StormFork.vue";
import { canRoot, thunderWarning } from "./thunder-echo";
import Underflow from "./Underflow.vue";
import SceneNotes from "../presentation/SceneNotes.vue";
import ExchangeReview from "./ExchangeReview.vue";
import StormField from "./StormField.vue";
import { realmSoundKey, stopRealmSoundKey, stormSound } from "../presentation/realm-effects";
const playImpact = inject(realmSoundKey, undefined);
const stopImpact = inject(stopRealmSoundKey, undefined);
let stormCue: ReturnType<typeof stormSound> | undefined;
function contact() {
  if (stormCue) playImpact?.(stormCue);
}
function clearStorm() {
  if (stormCue) stopImpact?.(stormCue);
  stormCue = undefined;
}
import type { State, Intent } from "../world";
import { combatArtHerbs, combatArts, duelArtCost, moves } from "../combat";
import { rivalCast } from "../combat/rivals";
import BeastIntent from "./BeastIntent.vue";
import { heroArt } from "../presentation/art";
import CombatField from "../scene2d/combat/CombatField.vue";
import { recoveryReads, recoveryInsight } from "../nascent-journey/lesson-effects";
import { basicName, ferrySkill, ferryInsight, choices, approachTrace, turnLimit, recoverable, tell, stroke, type Stroke } from "./encounter";
import StoredEdge from "./StoredEdge.vue";
import { gateArts } from "../nascent-journey/old-gate";
import { cartOpening } from "../nascent-journey/cart-legacy";
import { openings, canOpen, desperate, escortOption, ordinary, standoff } from "./tactics";
import { passages } from "./passages";
import { ventureTerms } from "./wonders";
import { nascentCap } from "../nascent-journey/growth";
import { usePracticeScore } from "../presentation/practice-score";
import RareReveal from "./RareReveal.vue";
import { anticipated, rareRelics, type Rare } from "../combat";
import FirstProof from "../first-proof/FirstProof.vue";
import { formatLifeMonths } from "../progression/cultivation";
import { riftReport, lifePrize, riftLife, resume, refreshedAt, spoils, type RiftAction } from "./rules";
import { riftImpact, strokeImpact } from "./gear-report";
import GearReport from "../feedback/GearReport.vue";
import { impactText, type GearImpact } from "../feedback/gear-impact";
const gear = shallowRef<GearImpact>();
const emit = defineEmits<{ home: [] }>();
const taught = computed(() => retainedArt(props.game));
const props = defineProps<{
  game: State;
  busy: boolean;
  act: (intent: Intent) => Promise<boolean>;
  notice: string;
}>();
const panel = ref<HTMLDialogElement>();
const visible = ref(false),
  playing = ref(false),
  receipt = ref(""),
  error = ref("");
const current = computed(() => (visible.value ? resume(props.game) : null));
const final = shallowRef<ReturnType<typeof resume>>();
// A defeat makes resume() offer layer one before the command promise settles.
// Keep the previous layer mounted so CombatField can compare the two snapshots.
const submitting = shallowRef<ReturnType<typeof resume>>();
const sending = computed(() => !!submitting.value);
const field = computed(() => final.value ?? submitting.value ?? current.value);
const skill = computed(() => ferrySkill(props.game));
const atCap = computed(() => {
  const v = props.game.nascentJourney.growth.cultivation;
  return props.game.realm === 3 && v >= nascentCap(v);
});
const r = computed(() => field.value?.run);
const fork = computed(() => r.value && forkedStorm(r.value));
const breathing = computed(() => liveStorm(props.game) && props.game.journey.main === "breath" && techniqueCombatProfile(props.game).mainActive);
const splitAhead = computed(() => liveStorm(props.game) && r.value?.layer === 1);
const escort = computed(() => {
  const run = r.value;
  if (!run) return;
  const option = escortOption(props.game,run);
  if (!option) return;
  const cost = stroke(props.game,run,option.id)?.exchange?.herbs;
  return { ...option, price: cost ? " · 耗草 " + cost : "" };
});
const gateLesson = computed(() => {
  const via = props.game.nascentJourney.gate.witnessVia;
  return via && !r.value?.borrowed ? gateArts[via] : undefined;
});
const nextOpening = computed(() => {
  const id = cartOpening(props.game);
  if (id && !(props.game.rift?.phase === "active" && props.game.rift.rules === undefined) && !r.value?.escorted)
    return openings[id].name;
});
const winding = ref(false);
const prior = shallowRef<NonNullable<typeof r.value>["battle"]>();
const shown = computed(() => winding.value && prior.value ? prior.value : r.value!.battle);
const ferryHint = computed(() => {
  const run = r.value, learned = skill.value;
  if (!run || !learned) return "";
  if (run.edge) return "余锋尚在。首合用基础招式破招，削势最多再加 " + run.edge * (run.battle.combatScale ?? 1) + "。用术法或特殊起手则散";
  if (run.reserve === "sword") return "回剑可截任意来招，正中破绽则略增伤。改用术法或接续连招可留剑";
  if (run.answered && "reserve" in learned && learned.reserve === "sword") return "已回剑，本趟剑域已散";
  if (run.reserve === "root") return "护根尚在，可卸一次失手";
  if (run.reserve === "breath") return arts.value.some(a => a.id === "qiWave")
    ? "余息可留，遇幻影时免蓄放一次气刃" : "余息尚在，当前运功方式封住了气刃";
  if (!run.answered && !run.clean)
    return moves[learned.move] + "可应招。收尾连破 " + recoveryReads + " 招可得 " + recoveryInsight +
      " 婴元（当前 " + run.consecutive + " 招，失手重计）";
  return run.answered ? "已应招" : learned.hint;
});
// A state change outside this dialog can finish the encounter without a local
// final frame. Never leave an empty modal over the next scene.
watch([field, sending], ([site, pending]) => {
  if (visible.value && !site && !pending) close();
}, { flush: "post" });
const loot = computed(() => {
  const f = field.value;
  if (f?.run.outcome === "win" && !receipt.value) return spoils(props.game, f.realm, f.seed, f.run.layer, f.run);
});
const ahead = computed(() => {
  const f=field.value;
  if (f && loot.value && f.run.layer < 2) return approachTrace(props.game,f.realm,f.seed,f.run.layer+1);
});
const venture = computed(() => {
  const f = field.value;
  if (!f || !loot.value || f.run.layer !== 0) return;
  const { battle, herbs } = f.run;
  return ventureTerms(f.realm, f.seed, battle.hp, battle.maxHp!, herbs, f.active?.rules);
});
const canDrawTide = computed(() => field.value?.realm === 2 && r.value?.layer === 0);
const collected = ref<Rare>();
const burn = ref(false);
const byway = ref(false);
const forks = computed(()=>r.value && loot.value ? passages(props.game,r.value) : []);
const hidden = computed(()=>venture.value && lifePrize(props.game));
const prize = computed(() => collected.value ?? loot.value?.cache?.prize);
usePracticeScore(() => {
  const run = r.value;
  if (!visible.value || !run || (!playing.value && (receipt.value || (run.outcome === "win" && run.layer === 2))))
    return;
  return { battle: shown.value, underwater: field.value?.realm === 2, ruin: field.value?.realm === 1 && run.enemy.kind==='array', storm: field.value?.realm === 3, danger: run.layer === 2 || !!run.danger };
});
const arts = computed(() => (r.value?.outcome === "ongoing" ? choices(props.game, r.value) : []));
const blocked = computed(() => props.busy || playing.value || sending.value);
function show() {
  if (panel.value?.open || !panel.value) return;
  receipt.value = "";
  burn.value=false;
  gear.value = undefined;
  collected.value = undefined;
  error.value = "";
  final.value = null;
  visible.value = true;
  panel.value.showModal();
}
defineExpose({ show });
onMounted(() => {
  if (props.game.rift?.phase === "active") show();
});
watch(
  () => props.game.rift?.phase,
  (phase) => {
    if (phase === "active") show();
  },
);
function close() {
  if (props.game.rift?.phase === "active" || sending.value) return;
  panel.value?.close();
  if (receipt.value) emit("home");
  visible.value = false;
  final.value = null;
}
async function send(step: RiftAction["step"]) {
  const f = current.value;
  if (blocked.value || !f || receipt.value) return;
  const index = f.active?.path.length ?? 0;
  const before = props.game;
  if(step==="burn" && !burn.value)return;
  const award = step === "take" ? loot.value?.cache?.prize : step==="burn"?hidden.value:undefined;
  burn.value=false;
  byway.value=false;
  error.value = "";
  prior.value = f.run.battle;
  stormCue = f.realm === 3 && f.run.outcome === "ongoing" && step !== "leave"
    ? stormSound(f.run.enemy.image, tell(f.run)) : undefined;
  submitting.value = f;
  try {
    const ok = await props.act({ type: "rift", action: step==="burn"?{step,index,confirm:true}:{ step, index } });
    if (!ok) {
      error.value = props.notice || "此招未能落定，请重试。";
      return;
    }
    if (props.game.rift?.phase !== "active") {
      const last = step === "take" || step === "burn" || step === "leave" ? f.run : stroke(before, f.run, step as Stroke);
      gear.value = riftImpact(before, f.run, last && last !== f.run ? last : undefined);
      collected.value = award;
      final.value = { ...f, run: last ?? f.run };
      receipt.value = riftReport(props.game, f.realm, f.run.layer);
    } else {
      const next = current.value?.run;
      gear.value = next?.battle.turn ? strokeImpact(before, f.run, next) : undefined;
    }
  } finally {
    submitting.value = undefined;
  }
}
</script>

<template>
  <Teleport to="body">
    <dialog ref="panel" class="rift-scene" aria-label="修行异象" @cancel.prevent="close" @keydown.stop>
      <div
        v-if="field && r"
        class="site"
        :data-layer="r.layer" :data-realm="field.realm"
        :style="{
          backgroundImage:
            'linear-gradient(#0716199e,transparent 33%, transparent 60%,#071b20 82%),url(/art/' +
            field.ground.art +
            '.webp)',
        }"
      >
        <CombatField
          :terrain="field.realm === 3 ? 'thunder' : field.realm === 2 ? 'tide' : 'well'"
          :class="{ dim: prize && !playing }"
          :scene-speech="null"
          :hero="heroArt(game)"
          :hero-name="game.name"
          :equipment="game"
          :realm="game.realm"
          :art="r.art"
          :healing="r.healing"
          :aftermath="r.outcome === 'loss' ? 'warning' : undefined"
          :array-target="r.enemy.kind === 'array' && r.enemy.image !== 'bestiary/echo'"
          quick-basics
          :practice-sound="!!r.art"
          @impact="contact"
          @skip="clearStorm"
          :snapshot="{
            id: 'rift-' + field.seed + '-' + r.layer,
            rival: rivalCast(r.battle, r.enemy.name, r.battle.maxEnemy ?? r.enemy.hp),
            turn: r.battle.turn,
            player: r.battle.hp,
            playerMax: r.battle.maxHp,
            enemy: r.battle.enemy,
            enemyMax: r.battle.maxEnemy,
            enemyName: r.enemy.name,
            enemyImage: '/art/' + r.enemy.image + '.webp',
            tell: tell(r),
            effect: r.previous,
            answered: r.parried,
            burst: r.burst,
            technique: r.release,
          }"
          @playing="playing = $event"
          @winding="winding = $event"
        >
          <template #field-effect="{ beat }">
            <Underflow v-if="field.realm !== 3 && beat" :beat="beat" :stone="(r.enemy.kind === 'array' && r.enemy.image !== 'bestiary/echo') || r.enemy.image.includes('deer')" />
            <StormField v-if="field.realm === 3 && (r.enemy.kind === 'array' || r.enemy.image === 'realm-actions/wyrm') && (beat || (r.outcome==='ongoing' && !receipt))"
              :seal="r.enemy.kind === 'array'" :phase="beat?.phase" :tell="beat?.incomingTell ?? tell(r)" />
            <CrucibleField v-if="r.crucible && !receipt && r.outcome==='ongoing'" :run="r" />
            <StormFork v-if="!beat && fork && !receipt" :fork="fork" />
            <StoredEdge v-if="!beat && (r.plan || r.reserve === 'sword') && r.outcome === 'ongoing' && !receipt"
              :plan="r.plan ?? 'sword'" :low="desperate(r)" />
          </template>
        </CombatField>
        <header>
          <div>
            {{ game.name }}　{{ shown.hp }} / {{ shown.maxHp
            }}<meter :max="shown.maxHp" :value="shown.hp" />
          </div>
          <strong
            >{{ field.ground.name }}<small>第{{ ["一", "二", "三"][r.layer] }}重</small></strong
          >
          <div>
            {{ r.enemy.name }}　{{ shown.enemy }} / {{ shown.maxEnemy
            }}<meter :max="shown.maxEnemy" :value="shown.enemy" />
          </div>
        </header>
        <RareReveal
          v-if="prize && !playing"
          :prize="prize"
          :status="
            !collected
              ? '尚未带出'
              : game.treasures.rare?.bonded === prize
                ? '已结契 · 装备页可换契'
                : '已入囊 · 装备页可结契'
          "
        />
        <aside v-if="!playing && !receipt && !burn" class="tools" :key="field.active?.path.length">
          <ExchangeReview v-if="field.active && r.battle.turn" :game="game"/>
          <SceneNotes v-if="loot" :label="r.layer===2?'查看所得':'探查前路'" title="此地所见">
            <p v-if="r.line">{{r.line}}</p>
            <p v-if="venture" class="omen">
              {{ venture.clue }}
            </p>
            <p v-if="loot.cache && r.layer === 1" class="omen">
              {{ loot.cache.found
              }}{{ loot.extraStock ? "灵材另得 " + loot.extraStock + " 株，已计入所得。" : "" }}
            </p>
            <p v-if="r.crucible" class="omen">收功铭刻「{{ seals[field.realm].name }}」 · {{sealEffect(field.realm,r.crucible?.twin?.form ?? ((field.realm===3 && (field.active?.rules ?? 0) >= 7) ? game.journey.main : game.thunderSeal))}}</p>
            <p>{{ loot.discovery }}</p>
            <p v-if="r.layer === 0 && skill && atCap" class="omen">婴元已满。深入仍可试招，余韵化为药草。</p>
            <p v-else-if="r.layer === 0 && r.answered && skill" class="omen">{{ skill.name }}已应招，再胜一重可带回额外婴元。</p>
            <p v-else-if="r.layer === 0 && r.clean && skill" class="omen">还未遇到本门来招。下一重若仍逐招看准，也能在收功时观劫悟道。</p>
            <p v-else-if="r.layer===0 && skill" class="omen">下一重仍可用「{{skill.name}}」应招。若未遇合适来招，收功前连破 {{recoveryReads}} 招可多得 {{recoveryInsight}} 婴元。</p>
            <p v-if="ahead && r.imprint" class="omen">雷痕将跟入下一重。{{ thunderWarning(r.imprint, r.battle.combatScale ?? 1) }}</p>
            <p v-if="ahead && r.edge" class="omen">刀痕越过雷云。下一重首合用基础招式破招，可接住截潮余锋。</p>
            <p v-if="ahead && r.reserve === 'sword'" class="omen">剑仍藏在域中，可带入下一重。</p>
            <p v-if="ahead && gateLesson" class="omen">{{gateLesson.source}} · {{gateLesson.hint}}。</p>
            <p v-if="ahead && nextOpening" class="omen">郁青旧图 · 下一重可用「{{ nextOpening }}」起手，每趟一次。</p>
            <p v-if="ahead && r.heldBreath" class="omen">丹田仍有一息。过重后可择机出刃。</p>
            <p v-if="ahead && splitAhead" class="omen">常规第三重逢双数合，接石缝迸火的一路。逆炼另循窍图。</p>
            <p v-if="canTemper(game,r)" class="omen">{{(field.realm===3 && (field.active?.rules ?? 0) >= 7)?"金雷与青雷各走两式，同式可用术法并引。":"逆炼须以攻、守、辨各通一窍。"}}{{sealEffect(field.realm,r.crucible?.twin?.form ?? ((field.realm===3 && (field.active?.rules ?? 0) >= 7) ? game.journey.main : game.thunderSeal))}}。</p>
            <p v-if="ahead" class="omen">{{ahead.name}} · {{ahead.hint}}{{ahead.tell}}</p>
          </SceneNotes>
          <SceneNotes v-else label="战况与招法" title="战况与招法">
            <p v-if="gear?.bond">{{gear.bond.name}} · {{impactText(gear.bond.delta)}}</p>
            <p v-if="game.resonance && taught && !r.battle.turn" class="report">{{game.resonance.person}}·{{taught.name}} · {{taught.hint}}（每重一次，基础值）</p>

            <p v-if="r.battle.flow">首合以基础招式破招，或接连用两种不同的基础招式，下一合可借主修催动法宝。前两合未破招，浮雷会卸去七成劲力。</p>
            <p v-else-if="r.battle.cadence!==undefined">连用两种不同的基础招式，下一合可借主修催动出战法宝。原样连用两轮会被识破。</p>
            <p v-if="r.crucible?.twin">金青两雷各接两式，分别记招。一路已平，余雷全归另一路。四合内未平双雷即败。</p>
            <p v-else-if="r.crucible">先看四合全图。某一式若只出现一次，须留给顺势，另找机会逆引。前两合逆引耗两成气势，后两合四成。</p>
            <p v-if="r.plan" class="omen">{{ standoff(r) }}{{ r.tideWard ? "潮衣尚在。" : "" }}</p>
            <p v-else-if="r.danger" class="omen">{{ r.danger }}{{ r.tideWard ? "潮衣尚在，失手时可卸力一次。" : "" }}</p>
            <p v-if="r.wake" class="omen">轻舟余劲尚在，抵一次失手的部分伤害。</p>
            <p v-if="r.sealReady" class="omen">镇渊印已蓄势 · 下次功法破招时反震。</p>
            <p v-if="r.returnKnot && !r.crucible" class="omen">归潮结尚在 · 其余护持用尽后可卸一次失手。</p>
            <p v-if="r.knot" class="omen">温蘅护根结尚在，可卸一次失手。</p>
            <p v-if="skill && !r.crucible" class="omen">
              {{ skill.name }} · {{ ferryHint }}。<template v-if="atCap">婴元已满，可试招。</template><template v-else>破两重后收功，额外婴元至多 {{ ferryInsight }}，以瓶颈为限。</template>
            </p>
            <p v-if="!r.crucible && breathing && r.imprint !== 'qiWave'" class="omen">{{ waveCut(r) ? "留息在身，气刃能截住两路雷。也可循火破招，留下这一息。" : r.heldBreath ? "已留一息，气刃可穿影或截双雷。用后须散雷。" : "用守势接准重压，能留一息到下一重。" }}</p>
            <p v-if="r.imprint" class="omen">{{ thunderWarning(r.imprint, r.battle.combatScale ?? 1) }}</p>
            <p>气势耗尽或{{r.limit}}合未胜，伤势 +1。落败或撤离，失去本趟所得，已耗灵草不退。</p>
          </SceneNotes>
        </aside>
        <div v-show="!playing" class="actions" :class="{ tactics: !receipt && !(burn && hidden) }" aria-live="polite">
          <template v-if="receipt">
            <h3>
              {{
                game.rift?.phase === "taken"
                  ? r.layer === 2
                    ? "三重尽破"
                    : "收获入囊"
                  : r.outcome === "loss"
                    ? "灵息溃散"
                    : "及时脱身"
              }}
            </h3>
            <p>{{ receipt }}</p>
            <GearReport v-if="gear" :gear="gear" label="本趟器物战果" />
            <p v-if="game.rift?.phase === 'taken'" class="quiet">{{ refreshedAt(game) }}</p>
            <button class="gold" :disabled="blocked" @click="close">回到洞府</button>
            <FirstProof v-if="collected && game.treasures.rare?.bonded===collected" :preferred="rareRelics[collected].name" :game="game" :busy="blocked" return-label="回看所得" />
          </template>
          <template v-else-if="burn && hidden">
            <h3>折寿取宝 · {{rareRelics[hidden].name}}</h3>
            <p>{{rareRelics[hidden].hint}}</p>
            <p>永久折去二十年寿元，余寿 {{formatLifeMonths(game.limit-game.age-riftLife)}}。带走此宝便要离开，舍去本趟修为和物资。也可循线索亲闯第二重。</p>
            <button :disabled="blocked" @click="burn=false">保留寿元</button>
            <button class="risk" :disabled="blocked" @click="send('burn')">确定折寿二十年取宝</button>
          </template>
          <template v-else-if="byway && forks.length">
            <strong>{{forks[0].approach}} · 第二重 {{ahead?.name}}</strong>
            <p class="warn">旧路须达成所示条件才有额外收获。落败或撤离失去本趟所得，炼化回气会用去岔路收获。修为受瓶颈限制。</p>
            <div class="row">
              <button v-for="way in forks" :key="way.key" :class="{recalled:!!way.history}" :disabled="blocked || way.blocked" @click="send(way.key)">
                {{way.name}} · {{way.turns}}合
                <small v-if="way.history">{{way.history}}</small>
                <small>{{way.risk}} · {{way.blocked ? '气势不足' : way.prize}}</small>
              </button>
              <button :disabled="blocked" @click="byway=false">回到岔口</button>
            </div>
          </template>
          <template v-else-if="loot">
            <div class="rift-loot">
              <strong>第{{ ["一","二","三"][r.layer] }}重已破</strong>
              <span>{{loot.reward}}</span>
              <span v-if="r.battle.inscription" class="omen">收功可练成「{{accordRecipe(game.journey.main,r.battle.inscription)?.name}}」</span>
            </div>
            <p v-if="r.crucible" class="omen">收功铭刻「{{seals[field.realm].name}}」 · {{sealEffect(field.realm,r.crucible?.twin?.form ?? ((field.realm===3 && (field.active?.rules ?? 0) >= 7) ? game.journey.main : game.thunderSeal))}}</p>
            <div v-if="r.layer<2" class="decision">
              <span v-if="splitAhead">第三重 · 双数合接迸火的一路，逆炼另循窍图</span>
              <span v-else-if="ahead">{{ahead.name}} · {{ahead.tell}}</span>
              <span v-if="r.imprint" class="omen">{{ r.release ? r.release + " · " : "" }}雷痕随行，重施原招会反噬。用{{ moves[combatArts[r.imprint].move] }}破招散雷</span>
              <span v-if="r.storedThunder==='bolt' && ahead" class="omen">法宝藏雷，带往下一重。破招时可借雷追击或护身。</span>
              <span class="warn">深入后落败或撤离，失去本趟所得</span>
            </div>
            <div class="row">
              <button class="gold" :disabled="blocked" @click="send('take')">收功 · 带走所得<small v-if="r.layer < 2">保留全部所得</small></button>
              <button
                v-if="venture"
                :disabled="blocked || !!venture.error"
                class="risk"
                @click="send('venture')"
              >
                {{ venture.action }} · 涉险入第二重
                <small>{{ venture.price }}{{ venture.error ? " · "+venture.error : game.treasures.rare?.found.length === 3 ? " · 另有灵材" : " · 灵材或契器" }}</small>
              </button>
              <button v-if="forks.length" :disabled="blocked" @click="byway=true">御器探岔路<small>{{forks.map(x=>x.name.split(" · ")[0]).join("、")}}</small></button>
              <button v-if="hidden" class="risk" :disabled="blocked" @click="burn=true">折寿二十年 · 摄取{{rareRelics[hidden].name}}</button>
              <button v-if="r.layer === 1 && recoverable(r)" :disabled="blocked" @click="send('restore')">
                炼化{{ loot.extra }} · 回气 {{ recoverable(r) }}
                <small>{{ r.undertow ? "凝潮衣后深入" : splitAhead ? "带石衣深入 · 挡一次双雷失手" : "用去奇遇所得，继续深入" }}</small>
              </button>
              <button v-if="canTemper(game,r)" class="risk" :disabled="blocked" @click="send('temper')">
                逆炼三窍 · {{seals[field.realm].site}}<small>{{field.realm===3 && (field.realm===3 && (field.active?.rules ?? 0) >= 7) ? "四合平双雷" : "四合通三窍"}} · 得「{{seals[field.realm].name}}」</small>
              </button>
              <button v-if="canDrawTide" :disabled="blocked" @click="send('undertow')">
                丹火引潮 · 深入第二重，连破借力<small>限 {{turnLimit}} 合</small>
              </button>
              <button v-else-if="r.layer < 2" :disabled="blocked" @click="send('deeper')">
                继续深入 · 第{{ r.layer === 0 ? "二" : "三" }}重<small>限 {{turnLimit}} 合 · 余势 {{r.battle.hp}}</small>
              </button>
            </div>
          </template>
          <template v-else>
            <div class="hints" :key="r.battle.turn">
            <p v-if="r.crucible?.twin" class="tell">{{twinBeat(r)?.way.link}} · {{twinBeat(r)?.link?"此合可并引":"逐路接招"}} · 错招反冲三成半</p>
            <p v-else-if="r.crucible" class="tell">{{r.crucible.form ? temperStyles[r.crucible.form] : "三窍未齐锁敌势两成"}} · 逆引{{r.crucible.form === "spring" && r.crucible.opened.includes("guard") ? "免耗" : r.battle.turn<2?"耗两成":"耗四成"}}，对应术法免耗 · 错招反冲五成</p>
            <p v-else-if="fork" class="tell">第 {{r.battle.turn + 1}} / {{r.limit}} 合　左·{{fork.leftSign}}　右·{{fork.rightSign}}。{{fork.trace}}。{{ r.stoneWard ? "石衣尚在。" : "当心虚雷！" }}</p>
            <p v-else class="tell">第 {{ r.battle.turn + 1 }} / {{ r.limit }} 合　{{ r.enemy[tell(r)] }}<span v-if="r.heart">　护心雷 · 失手后防空门，末段须破招或借护持</span></p>
            <BeastIntent v-if="shown.rival" :battle="shown" :foe="r.enemy.name" />
            <div class="decision">
              <span v-if="replyTell(r.battle,'rift')" class="omen">{{replyTell(r.battle,'rift')}}</span>
              <span v-else-if="r.line" class="report">{{ r.line }}</span>
              <span v-else-if="r.plan || r.danger" class="omen">{{r.plan?standoff(r):r.danger}}</span>
              <span v-else-if="game.resonance && taught">{{game.resonance.person}}·{{taught.name}} · {{taught.hint}}（每重一次，基础值）</span>
              <span v-else-if="skill">{{skill.name}} · {{ferryHint}}</span>
              <span v-if="r.layer===1 && r.crossing" class="omen">{{roadStatus(r.crossing,r.battle.turn)}}</span>
              <span v-if="r.storedThunder==='bolt'" class="omen">{{ r.layer ? "蓄雷 · 基础破招追击 "+20*(r.battle.combatScale??1)+"，术法破招可结雷衣" : "已蓄雷，深入可用" }}</span>
              <span v-if="r.storedThunder==='ward'" class="omen">雷衣可护一次失手，不能代付逆引代价</span>
              <span v-if="r.sap" class="omen">余息护体 {{r.sap}}</span>
              <span class="warn">余草 {{game.herbs}} · 败退伤势 +1，失去所得</span>
            </div>
            </div>
            <div class="row">
              <button v-for="(_, id) in moves" :key="id" :disabled="blocked || id===anticipated(r.battle)" @click="send(id)">
                {{id===anticipated(r.battle) ? "已被封 · " : ""}}
                {{ basicName(game, r, id) }}{{ id === "guard" && game.journey.main === "spring" && game.herbs ? " · 实际回气才耗草 1" : "" }}
              </button>
              <button v-if="field.active" class="exit" :disabled="blocked" @click="send('leave')">
                舍弃所得 · 撤离
              </button>
              <button v-else class="exit" :disabled="blocked" @click="close">暂不入境</button>
            </div>
            <div class="row" v-if="canOpen(field.realm, r)">
              <button v-if="escort" class="tactic" :disabled="blocked" @click="send(escort.id)">
                {{ escort.name }}{{ escort.price }} <small>{{ escort.hint }}</small>
              </button>
              <button v-for="(tactic, id) in ordinary" :key="id" class="tactic" :disabled="blocked" @click="send(id)">
                {{ tactic.name }} <small>{{ tactic.hint }}</small>
              </button>
            </div>
            <div class="row" v-if="arts.length">
              <button
                v-for="art in arts"
                :key="art.id"
                class="art"
                :class="{ linked: !!art.accordHint || art.name.includes(' · ') }"
                :title="art.error || art.hint"
                :disabled="blocked || !!art.error"
                @click="send(art.id)"
              >
                {{ art.name }}{{ twinBeat(r)?.link && !art.error && art.move===twinBeat(r)?.direct ? ' · 并引' : '' }}{{ r.imprint === art.id ? ' · 反噬' : art.id === 'springBind' && canRoot(game) ? ' · 破招接雷' : '' }}{{ combatArtHerbs(art.id) ? " · 耗草 1" : ""
                }}{{ r.battle.rival ? ' · 耗灵 ' + duelArtCost(art.id) : '' }}<small v-if="art.error || art.accordHint">{{ art.error || art.accordHint }}</small>
              </button>
            </div>
          </template>
          <p v-if="error" role="alert">{{ error }}</p>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.site:has(.crucible) :deep(.combat-player) { left: 16%; }
.site:has(.crucible) :deep(.combat-enemy) { right: 13%; }
.site[data-realm="3"] :deep(.combat-enemy > img) {
  filter:drop-shadow(0 4px 11px #10072dcc) drop-shadow(0 0 5px #b2a8ff8c);
}
.site[data-realm="3"] {
  background-position: center top;
  background-size: cover, 100% 115%;
}
.rift-scene {
  width: min(1180px, 96vw);
  height: min(750px, 94dvh);
  margin: auto;
  padding: 0;
  border: 1px solid #d2ba7c;
  background: #112623;
  color: #fff1cf;
  box-shadow: 0 16px 60px #0009;
}
.rift-scene::backdrop {
  background: #081414ca;
  backdrop-filter: blur(5px);
}
.site {
  position: relative;
  isolation: isolate;
  height: 100%;
  min-height: 495px;
  background-position: center;
  background-size: cover;
  overflow: hidden;
  font:
    16px/1.5 "Songti SC",
    serif;
}
.site::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.site[data-layer="1"]::before {
  background: radial-gradient(ellipse at center, transparent 39%, #04514e65);
}
.site[data-layer="2"]::before {
  background: radial-gradient(ellipse at center, transparent 34%, #4d180a91);
}
.site[data-realm="2"] {
  background-size: cover, 100% 83%;
  background-position: center top;
  background-repeat: no-repeat;
}
.site[data-realm="1"] {
  /* Keep the well lip under both fighters, above the two rows of commands. */
  background-size: cover, 100% 86%;
  background-position: center, center top;
  background-repeat: no-repeat;
}
.site:is([data-realm="1"],[data-realm="2"]) :deep(.combat-enemy > img[src*="darkscale"]) {
  filter: brightness(1.4) drop-shadow(0 0 6px #9fe2e688);
}
.site :deep(.combat-field.dim) {
  opacity: 0.15;
  transition: opacity 0.35s;
}
.site :deep(.combat-field) {
  bottom: 16%;
}
.site :deep(.combat-player .combat-name),
.site :deep(.combat-enemy .combat-name) {
  bottom: 98%;
  left: 50%;
}
/* The storm spirits are enlarged. Leave the two life meters clear. */
.site[data-realm="3"] :deep(.combat-enemy) {
  scale: 1.12;
  transform-origin: center 70%;
  bottom: 31%;
}
.site[data-realm="3"] :deep(.combat-enemy .combat-name) { bottom: 93%; }
.site :deep([data-link] strong),
.site :deep([data-reversal] strong) {
  top: 27%;
}
header,
.actions {
  position: absolute;
  left: 3%;
  right: 3%;
  z-index: 2;
}
header {
  border: 0;
  padding: 0;
  top: 4%;
  display: grid;
  grid-template-columns: 32% auto 32%;
  text-shadow:
    0 1px 4px #000,
    0 0 8px #000;
  font-weight: bold;
  align-items: start;
}
header div:last-child {
  text-align: right;
}
meter {
  display: block;
  width: 100%;
  height: 15px;
}
header strong {
  text-align: center;
  font-size: 24px;
  letter-spacing: 0.12em;
}
small {
  display: block;
  font-size: 13px;
  line-height: 1.35;
}
.actions {
  bottom: 3%;
  color: #f7eed7;
  max-height: 52%;
  overflow: auto;
  border-block: 1px solid #b59863;
  background: linear-gradient(108deg, #112925f7, #102524ed);
  padding: 12px 20px;
  box-shadow: 0 10px 28px #07161791;
}
.tactics { display:flex; flex-direction:column; }
.tactics > .row { flex:none; }
.tools {position:absolute;z-index:3;top:12%;right:3%;display:flex;gap:8px}
.rift-loot,.decision {display:flex;align-items:baseline;gap:6px 18px;flex-wrap:wrap}
.rift-loot {padding:0 0 10px;margin-bottom:9px;border-bottom:1px solid #cfb77855}
.rift-loot strong,.tell {color:#ffdf97;font-size:19px}
.decision {font-size:15px;color:#e1e6d8;margin-bottom:6px}
.decision .warn {margin-left:auto}
.hints {overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
@media(max-width:740px){.tools{top:14%}.rift-loot strong,.tell{font-size:16px}}
.actions p,
.actions h3 {
  margin: 0 0 5px;
  line-height: 1.45;
}
.actions h3,
.report {
  color: #ffdb8a;
}
.report,
.quiet,
.warn {
  font-size: 14px;
}
.actions .quiet {
  color: #e3d5ae;
}
.warn {
  color: #f5c49b;
}
.row {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
  margin-top: 7px;
}
button {
  border: 1px solid #a78f59;
  background: #284640;
  color: #faeed5;
  min-height: 38px;
  flex: 1 1 130px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
  gap:3px;
  padding: 6px 12px;
  font: inherit;
  line-height:1.25;
  cursor: pointer;
  border-radius: 3px;
}
button small { display:block; font-size:14px; line-height:1.25; }
button.tactic {
  color: #ffda8f;
  background: linear-gradient(110deg,#403423,#1d3330);
  padding: 3px 6px;
}
button.tactic small { display:inline; color:#f3e9ce; }
button.art {
  background: #152f32;
  font-size: 15px;
}
.omen {
  color: #ffe5ac;
}
button.risk:enabled:is(:hover, :focus-visible) small { color:inherit }
button.risk small {display:block;color:#ffe3af;font-size:14px}
button.risk {
  border-color: #dfa975;
  background: #66341d;
  color: #ffedcd;
}
button.exit {
  background: #322d25;
}
button.gold,
button.recalled,
button.linked,
button:enabled:is(:hover, :focus-visible) {
  background: #f0d59a;
  color: #202b21;
}
button:disabled {
  opacity: 0.64;
  cursor: default;
}
@media (max-height: 760px) {
  .actions {
    padding: 9px 14px;
  }
  .site :deep(.combat-field) {
    bottom: 20%;
  }
  .actions p {line-height:1.3}
  .row button {padding:5px 7px}
  .row {
    margin-top: 5px;
  }
  .actions p {
    margin-bottom: 3px;
  }
}
@media (max-width: 740px) {
  header {
    font-size: 12px;
  }
  header strong {
    font-size: 15px;
  }
  .actions {
    max-height: 51%;
  }
  .site {
    font-size: 14px;
  }
}
</style>
