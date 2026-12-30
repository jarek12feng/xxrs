<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { courtGuests } from "./occasion-conversations";
import {fieldTell} from "../field-signs/battle-read";
import { sealPlan, sealTell } from "./seal-art";
import { formatStones } from "../economy";
import { materialText } from "../economy/realm";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { readingLead } from "../reading";
import { thunderRecoveryGuidance } from "./recovery-guidance";
import { nascentSetbackFeedback } from './setback-feedback';
import {wickTell} from "../conclave/old-debt/wick-story";
import DebtScene from "../conclave/old-debt/DebtScene.vue";
import LettersScene from "../ties/LettersScene.vue";
import {pilotHelp,married,unbound} from "../ties/record";
import { atPlatform } from "../conclave/old-debt/record";
import ThunderPreparation from "./ThunderPreparation.vue";
import FieldLoadout from "../equipment/FieldLoadout.vue";
import ArtifactScene from "../artifact-growth/ArtifactScene.vue";
import GoldenRetreatPlan from "../growth-continuity/GoldenRetreatPlan.vue";
import { nascentPreparation } from "./preparation";
import { nascentRiteMonths } from "./state";
import { lifeWardCost } from "./thunder-state";
import { formatLifeMonths } from "../progression/cultivation";
import type { State, Intent } from "../core";
import CovenantScene from "./CovenantScene.vue";
import ThunderWorld from "./ThunderWorld.vue";
import ThunderClimax from "./ThunderClimax.vue";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import AutoDuel from "../scene2d/combat/AutoDuel.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import type { CombatOption } from "../scene2d/combat/CombatBar.vue";
import NascentPracticeWorld from "./NascentPracticeWorld.vue";
import NascentAfterWorld from "./NascentAfterWorld.vue";
import { thunderShellBenefit } from "./thunder-shell";
import { hasThunderShell, thunderRisk, thunderSignal, thunderEncounter, thunderMethodNames } from "./thunder";
import { crossingView, splitRescue } from "./crossing";
import { channelingMonths, channelingSituation } from "./channeling";
import { spiritReadiness } from "../spirit";
import { nascentGoal, nascentActive, nascentPromises } from "./rules";
import {
  nascentHotspots,
  nascentInteractions, dutyOptions,
} from "./view";
const props = defineProps<{ game: State; busy: boolean; experimentalFilm?: boolean }>();
const artifactOpen = ref(!!props.game.itemGrowth.golden.duel);
const emit = defineEmits<{ conversation:[active:boolean]; finishing:[active:boolean]; sound:[cue:import("../sound-cues").SoundCue]; stopSound:[cue:import("../sound-cues").SoundCue]; act: [intent: Intent]; leave: [] }>();
const sealSetback = computed(() => props.game.nascentSoul.last.includes('禁室熄火，你退回石阶。'));
const selected = ref(sealSetback.value ? "trial" : "");
const confirmingWard = ref(false);
watch([selected, () => props.game], () => { confirmingWard.value = false; });
watch(sealSetback, failed => { if (failed) selected.value = "trial"; });

const officeChoice = ref<'declined' | 'accepted'>(props.game.nascentSoul.office === 'accepted' ? 'accepted' : 'declined');
const performing = ref(false);
const climaxPerforming = ref(false);
const n = computed(() => props.game.nascentSoul);
const preparing = computed(() => props.game.realm === 2 && props.game.conclave.stage === 3 && !nascentActive(props.game));
const unfinished = computed(() => preparing.value ? nascentPreparation(props.game) : []);
const { holding } = useBattleSettlement("story");
const thunderHeld = ref(false);
watch([() => n.value.thunder.battle, holding], ([battle, active], [previous]) => {
  if (battle || !active) thunderHeld.value = false;
  else if (previous) thunderHeld.value = true;
});
const thunderScene = computed(
  () =>
    !!n.value.thunder.battle || performing.value || thunderHeld.value || (n.value.thunder.cleared && !n.value.emerged),
);
watch(() => (performing.value || climaxPerforming.value) && !n.value.thunder.battle, active => emit("finishing", active));
onBeforeUnmount(() => emit("finishing", false));
const actionReceipt = ref("");
watch([selected, () => n.value.last], ([place, last], [previousPlace, previousLast]) => {
  actionReceipt.value = place && place === previousPlace && last !== previousLast ? last : "";
});
const setback = computed(() => nascentSetbackFeedback(props.game));
const visitingCourt = ref(false);
const presentGuests = computed(() => courtGuests(props.game, visitingCourt.value));
const onWater = computed(() => n.value.ability !== 'none' && !visitingCourt.value);
watch(() => props.game.realm, () => {
  selected.value = '';
  visitingCourt.value = false;
});
function selectPlace(id: string) {
  if (id === 'court' || id === 'water') {
    visitingCourt.value = id === 'court';
    selected.value = id === 'court' && n.value.celebration !== 'deferred' ? '' : 'gate';
  } else selected.value = id;
}
const rows = computed(() =>
  nascentInteractions(props.game).filter(
    (row) => {
      if (onWater.value && row.action.kind === 'celebrate') return false;
      if (visitingCourt.value && row.action.kind === 'crossing') return false;
      return nascentActive(props.game) || row.object === selected.value;
    },
  ),
);
const displayRows = computed(() => rows.value.filter(row => row.action.kind !== 'celebrate' || row.action.office === officeChoice.value));
const missingGround = computed(() => n.value.land === "none" || n.value.protection === "none");
const compactChoices = computed(() => props.game.realm === 2 && !nascentActive(props.game) &&
  (selected.value === "chamber" || selected.value === "furnace" || selected.value === "method"));
const crossingControls = computed(() => onWater.value && n.value.ability !== "done");
const crossing = computed(() => crossingView(props.game));
const rescue = computed(() => crossingControls.value && splitRescue(props.game));
const passage = computed(() => crossingControls.value ? crossing.value.passage : undefined);
const reading = computed(() => passage.value?.ready && selected.value === passage.value.object);
const choiceGroups = computed(() => {
  const visible = displayRows.value;
  if (crossingControls.value) {
    const ordinary = visible.filter(({action}) => action.kind !== "crossing" ||
      (!action.line && action.move !== crossing.value.focus && !(action.move === "seal" && crossing.value.fixed)));
    if (rescue.value) {
      const urgent = ordinary.filter(({ action }) => action.kind === "crossing" &&
        (action.move === "thread" || action.move === "cleave"));
      return [
        { rows: urgent, summary: "" },
        { rows: visible.filter(row => !urgent.includes(row) &&
          (ordinary.includes(row) || (row.action.kind === "crossing" && row.action.line))), summary: "交由掌尺使救人，另行定界" },
      ];
    }
    const departure = ordinary.find(row => row.action.kind === "crossing" && row.action.move === "advance" && !row.error);
    const choices = { rows: departure ? [departure, ...ordinary.filter(row => row !== departure)] : ordinary, summary: "" };
    if (!reading.value) return [choices];
    return [
      { rows: visible.filter(row => row.action.kind === "crossing" && row.action.line), summary: "" },
      { ...choices, summary: "分段定界与收势" },
    ];
  }
  if (!compactChoices.value) return [{ rows: visible, summary: "" }];
  if (selected.value === "method") {
    if (!n.value.thunder.discovered)
      return [{ rows: visible.filter(row => row.action.kind === "discoverMethod"), summary: "" }];
    if (n.value.thunder.method === "none")
      return [{ rows: visible.filter(row => row.action.kind === "studyMethod"), summary: "" }];
    return [
      { rows: visible.filter(row => row.action.kind !== "studyMethod"), summary: "" },
      { rows: visible.filter(row => row.action.kind === "studyMethod"), summary: "研习另一门续篇" },
    ].filter(group => group.rows.length);
  }
  const furnace = selected.value === "furnace";
  const optional = visible.filter(row => {
    const kind = row.action.kind;
    return furnace
      ? kind === "review" || (kind === "renewMarrow" && n.value.marrow > 0)
      : kind === "strategy" || (kind === "land" && n.value.land !== "none") ||
        (kind === "protection" && n.value.protection !== "none");
  });
  return [
    { rows: visible.filter(row => !optional.includes(row)), summary: "" },
    { rows: optional, summary: furnace ? "复核药理与续取主药" : "调整灵地、护持与行功分配" },
  ].filter(group => group.rows.length);
});

const hasCelebration = computed(() => rows.value.some(row => row.action.kind === 'celebrate'));
const duties = computed(() => dutyOptions(n.value.office));
function riteCost(row: ReturnType<typeof nascentInteractions>[number]) {
  const time = row.months ? `${row.months} 个月` : '不耗年月';
  return row.quote.stones ? `${time} · ${formatStones(row.quote.stones)}` : `${time} · 不耗灵石`;
}
const hotspots = computed(() => {
  if (props.game.realm === 3 && onWater.value)
    return [
      ...(n.value.celebration === "deferred"
        ? [{ id: "court", label: "回礼庭再议观礼", x: 22, y: 45 }]
        : n.value.ability === "done" && courtGuests(props.game, true).length
          ? [{ id: "court", label: "回礼庭见来客", x: 22, y: 45 }]
          : []),
      { id: "current", label: "主潮 · " + crossing.value.currentLabel, x: 34, y: 53 },
      {
        id: "landing",
        label:
          n.value.ability === "done" ? "真岸界锚" : "侧岸 · 虚实重影",
        x: 52,
        y: 42,
      },
      {
        id: "gate",
        label: crossing.value.boat,
        hitArea: crossing.value.position === "near"
          ? { x: 33, y: 69.5, width: 18, height: 21 }
          : crossing.value.position === "eddy"
            ? { x: 45, y: 55, width: 16, height: 20 }
            : { x: 55, y: 48, width: 11, height: 14 },
        x:
          crossing.value.position === "near"
            ? 41
            : crossing.value.position === "eddy"
              ? 44
              : 57,
        y:
          crossing.value.position === "near"
            ? 76
            : crossing.value.position === "eddy"
              ? 58
              : 52,
      },
    ];
  if (props.game.realm === 3 && !n.value.emerged)
    return [{ id: "gate", label: "渡劫台 · 收功出关", x: 54, y: 68 }];
  const teaSet = ["simple", "formal"].includes(n.value.celebration);
  const headingToWater = !visitingCourt.value && n.value.ability === "none" && n.value.celebration !== "none";
  const courtGate = {
    id: "gate",
    menuLabel: headingToWater && teaSet ? "古渡潮隙" : "庭前礼案",
    label: headingToWater ? teaSet ? "通往古渡潮隙" : "庭前礼案与通往潮隙的路" : "庭前礼案与来客",
    x: teaSet ? 37 : 48,
    y: teaSet ? 76 : 67,
  };
  if (visitingCourt.value)
    return [courtGate,
      { id: "water", label: "回潮隙看界锚", x: 7, y: 69 }];
  return (
    props.game.realm === 3
      ? nascentHotspots.filter(
          (p) =>
            p.id === "gate" || (p.id === "companion" && props.game.social.met),
        )
      : atPlatform(props.game) && (!props.game.conclave.rival?.answer || (married(props.game)&&props.game.conclave.rival?.answer==="refuse"))
        ? [...nascentHotspots, { id: "old-debt", label: "贺崇 · 雷台外桩", x: 87, y: 70 }]
        : nascentHotspots
  ).map((p) => {
    if (p.id==="companion"&&props.game.ties?.loss) return {...p,label:"苏婉宁 · 北台旧印"};
    if (p.id==="companion"&&unbound(props.game)) return {...p,label:"两封旧信 · 各修其道"};
    if (props.game.realm === 3 && p.id === "companion") return {...p,menuLabel:"来信与约见"};
    if (props.game.realm === 3 && p.id === "gate")
      return courtGate;
    if (p.id === "furnace") return { ...p, x: 15, y: 65 };
    if (p.id === "trial") return { ...p, x: 39, y: 51 };
    return p;
  });
});
provideBattleTempo();
const autoOpen = ref(false);
const thunderBattle = computed(() => n.value.thunder.battle);
// The domain resets turn at each wave. Keep one plan and herb allowance over all three.
const completedTurns = ref(0);
watch(() => props.game, (game, old) => {
  const now = game.nascentSoul.thunder.battle, before = old.nascentSoul.thunder.battle;
  if (!now || !before) {
    autoOpen.value = false;
    completedTurns.value = 0;
  } else if (now.turn === 0 && old.nascentSoul.thunder.last?.serial !== game.nascentSoul.thunder.last?.serial) {
    completedTurns.value += before.turn + 1;
  }
});
const thunderNotes = computed(() => rows.value.flatMap(row =>
  row.action.kind === "thunderMove" ? [{
    id: row.action.art ?? row.action.move, label: row.label.split(" · ")[0], exchange: row.forecast?.exchange,
    forecast: row.forecast, warning: row.warning, detail: row.error || row.hint, disabled: !!row.error, action: row.action,
  }] : []));
const autoThunder = computed(() => {
  const b = thunderBattle.value;
  if (!b) return;
  const signal = thunderSignal(b);
  const auto = autoBattleContext(props.game, "thunder-" + b.kind, b.effect, signal.responses[0] === "guard");
  if (!auto) return;
  const foe = thunderEncounter(b);
  // Never score the one-off rescue as a free move. Leave the choice
  // between breaking the shell and withdrawing to the player.
  const risk = thunderNotes.value.find(row => row.exchange?.shell || row.exchange?.lifeWard);
  const pauseReason = risk && !thunderNotes.value.some(row =>
    !row.disabled && !row.warning && !row.exchange?.shell && row.forecast?.battle.hp)
    ? risk.exchange?.lifeWard
      ? "继续接雷会耗尽寿契并带伤退关。可转手动斗法，散功退劫保留寿契。"
      : "继续接雷须碎去唯一一枚避雷蜕。请转手动斗法，亲自接雷或散功退劫。"
    : undefined;
  return {
    ...auto, pauseReason, units: b, turn: completedTurns.value + b.turn, player: b.hp, playerMax: b.maxHp,
    roundLabel: b.kind === "tribulation" ? `第${b.wave + 1}重 · 第${b.turn + 1}合` : undefined,
    enemy: b.enemy, enemyMax: b.maxEnemy ?? foe.hp, enemyName: foe.name, tell: fieldTell(props.game,b,"storm")+sealTell(props.game)+signal.tell+wickTell(props.game),
    mortal: b.kind === "tribulation"
      ? thunderRisk(props.game) + "。每重限十二合，气势与耗草延续。"
      : undefined,
    options: thunderNotes.value.map(({ id, label, forecast, warning, disabled, action, detail }): CombatOption => ({
      id, label, disabled: disabled || !!forecast?.exchange.shell || !!forecast?.exchange.lifeWard, warning,
      detail: forecast?.exchange.shell ? "此招会碎去避雷蜕，请手动接雷。" : forecast?.exchange.lifeWard ? warning : detail,
      category: action.art ? "art" : undefined,
      forecast: forecast && forecast.battle.hp <= 0 ? { ...forecast, outcome: "loss" } : forecast,
    })),
  };
});
function moveThunder(id: string) {
  const row = thunderNotes.value.find(choice => choice.id === id && !choice.disabled);
  if (row && !row.exchange?.shell && !row.exchange?.lifeWard && !props.busy && !performing.value && !climaxPerforming.value)
    emit("act", { type: "nascentSoul", action: row.action });
}
const currentContact = computed(() => {
  const { attempt, last, thunder, trial } = n.value;
  if (attempt) {
    const exchange = last.match(/^((?:化丹归元|守识凝形|内外相合)：丹元余\d+，心神余\d+，稳定余\d+。)(.*)$/);
    return exchange ? exchange[2] + exchange[1] : "";
  }
  if (thunder.battle) return last.match(/^你([^：]+：.*?削去雷势[^。]+。)/)?.[1] ?? "";
  if (trial?.turn || selected.value === 'trial' && sealSetback.value) return last;
  return "";
});
const trialPlan = computed(() => n.value.trialWon ? undefined : sealPlan(props.game));
const promises = computed(() => nascentPromises(props.game));
const promiseLabels = {
  duty: "受托职责",
  home: "故乡音讯",
  promise: "未竟旧约",
  companion: "长关告别",
} as const;
const actualPromises = computed(() =>
  (Object.keys(promiseLabels) as (keyof typeof promiseLabels)[]).filter(
    (key) => promises.value[key],
  ),
);
const afterScene = computed(() => props.game.realm === 3 && n.value.emerged);
const sceneImage = computed(() =>
  thunderScene.value
    ? `/art/nascent-tribulation/${n.value.thunder.cleared && !climaxPerforming.value ? "tribulation-cleared-v1.webp" : "tribulation-platform-v1.webp"}`
    : afterScene.value
      ? onWater.value
        ? "/art/nascent-crossing/tidal-channel-v1.webp"
        : "/art/world-story/golden/dao-discussion-terrace.webp"
      : "/art/foundation-growth/meridian-retreat.webp",
);
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <ArtifactScene v-if="artifactOpen || game.itemGrowth.golden.duel" :game="game" :busy="busy" @act="emit('act', $event)" @close="artifactOpen = false" />
  <DebtScene v-else-if="selected==='old-debt' && atPlatform(game) && !nascentActive(game)" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <LettersScene v-else-if="selected==='companion' && (game.ties?.loss||unbound(game)) && !nascentActive(game) && !thunderHeld" :game="game" :busy="busy" @act="emit('act',$event)" @close="selected=''"/>
  <CovenantScene
    v-else-if="selected === 'companion' && !nascentActive(game) && !thunderHeld"
    :game="game"
    :busy="busy"
    @act="emit('act', $event)"
    @close="selected = ''"
  />
  <NarrativeStage
    v-else
    compact-inspector
    :image="sceneImage"
    :focus-scene="false"
    :title="
      thunderScene
        ? n.thunder.cleared
          ? '劫云散尽 · 元婴初成'
          : '近岸渡劫台 · 天雷叩关'
        : game.realm === 3
          ? onWater
            ? '古渡潮隙 · 元婴定界'
            : '元婴初成 · 出关礼庭'
          : '古渡静室 · 圆满与凝婴'
    "
    :class="{ 'thunder-stage': thunderScene, 'nascent-stage': !thunderScene, 'climax-playing': climaxPerforming }"
    stage-key="nascent-soul"
    :inspector-key="n.attempt ? `nascent-channeling-${n.attempt.phase}` : crossingControls ? `voyage-${selected}-${crossing.position}-${crossing.focus}` : undefined"
    :goal="visitingCourt ? n.celebration === 'deferred' ? '礼案还空着，可在这里再议观礼。' : '可与席前来客说话，或沿原路回潮隙。' : nascentGoal(game)"
    :hotspots="nascentActive(game) || performing || thunderHeld ? [] : hotspots"
    :active="selected"
    :battle="nascentActive(game) || performing || thunderHeld"
    :battle-inspector="nascentActive(game) && !(autoOpen && autoThunder)"
    :activity-title="
      n.thunder.battle
        ? n.thunder.battle.kind === 'practice'
          ? '引雷验法'
          : '三重天劫'
        : game.nascentSoul.attempt
          ? '凝婴行功'
          : '禁室试炼'
    "
    @select="selectPlace"
    @close="selected = ''"
  >
    <template #prop-old-debt>
      <img class="prop-art" style="height:26vh;width:auto;display:block" :src="outfit('贺崇') ?? '/art/secret-pact/he-chong-field-v1.webp'" alt=""/>
    </template>
    <template #heading-actions="{ choose }">
      <button v-if="preparing" :disabled="busy" @click="choose('chamber')">查看备劫安排</button>
    </template>
    <template #status>
      <span v-if="onWater && n.ability !== 'done' && selected !== 'gate' && !reading">{{ crossing.boat }}</span>
      <span v-else-if="game.realm === 2 && selected === 'furnace'">主药 {{ n.marrow }} · 辅药 {{ game.lizhao.reagent }}</span>
      <span v-else-if="game.realm === 2 && selected === 'chamber'">化婴丹 {{ n.pills }} · 伤势 {{ game.injury }}</span>
    </template>
    <template #world>
      <ThunderClimax :inspecting="!!selected" @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" :game="game" :experimental-film="experimentalFilm" @performing="climaxPerforming = $event" />
      <ThunderWorld
        v-show="thunderScene"
        :game="game"
        @performing="performing = $event"
      />
      <AutoDuel v-if="autoOpen && autoThunder" v-bind="autoThunder"
        :busy="busy || performing || climaxPerforming" @manual="autoOpen = false" @move="moveThunder" />
      <template v-if="!thunderScene">
        <NascentAfterWorld v-if="afterScene" @conversation="emit('conversation', $event)" :game="game" :visiting-court="visitingCourt" @sound="emit('sound', $event)" @stop-sound="emit('stopSound', $event)" />
        <NascentPracticeWorld v-else :game="game" :setback="setback" />
      </template>
    </template>
    <p v-if="currentContact" class="current-contact" role="status">{{ currentContact }}</p>
    <p v-if="game.realm === 2 && n.thunder.lifeWard && (n.thunder.battle?.kind === 'tribulation' || selected === 'chamber')">
      {{ n.thunder.lifeWard.spentAt === undefined ? '寿契在身 · 可保命伤退一次。' + (hasThunderShell(game) ? '避雷蜕先用。' : '') : '寿契已尽，不能再立。' }}
    </p>
    <aside v-if="setback && (selected==='chamber'||selected==='furnace')" class="setback-record" aria-label="凝婴受挫与重备">
      <strong>{{setback.title}}</strong><p v-if="setback.cause">{{setback.cause}}</p><p>{{setback.history}}</p><p>{{setback.preparation}}</p><p>{{setback.recovery}}</p>
      <p v-for="line in setback.supply" :key="line">{{line}}</p>
    </aside>
    <p v-if="rescue" class="tide-reading">{{ rescue.sight }}<br>破去要害可直抵真岸。失手仍能救人，界锚只到回水湾。</p>
    <p v-else-if="passage && reading" class="tide-reading">{{ passage.reading }}<br>若错过真流，界锚会落在回水湾。</p>
    <p
      v-else-if="
        onWater &&
        ['gate', 'current', 'landing'].includes(selected)
      "
    >
      {{
        selected === "current"
          ? crossing.currentReading
          : n.ability === "done"
            ? "界锚稳在彼岸，阵纹横跨潮隙。"
            : selected === "landing"
              ? crossing.shore
                ? "侧岸回流已分开，界锚可入真岸。"
                : "侧岸回流须由你护住。"
              : "界锚可停在原处。推进耗月，观察与调整不耗月。"
      }}
      <span v-if="crossing.seal && !crossing.fixed"
        >镇潮印已离开装配，原镇流失效；可重新装配或改用自身护持。</span
      >
      <span v-if="passage && (selected === 'gate' || selected === passage.object)" class="tide-reading">{{ passage.sign }}</span>
    </p>
    <button v-if="autoThunder" :disabled="busy || performing || climaxPerforming" @click="autoOpen = true">自动斗法</button>
    <details v-if="n.thunder.battle" :key="n.thunder.battle.kind" class="optional-guidance">
      <summary>查看接雷提示（可选）</summary>
      <p>{{ thunderSignal(n.thunder.battle).hint }}</p>
      <p v-for="{id, label, exchange, detail} in thunderNotes" :key="id">
        {{ label }}<template v-if="training && exchange">　削雷{{ exchange.damage }} / 承伤{{ exchange.incoming }}<template v-if="exchange.healing"> / 回气{{ exchange.healing }}</template>。{{ exchange.note }}</template>
        <template v-else>　{{ detail }}</template>
      </p>
    </details>
    <template v-if="game.realm === 2 && n.thunder.discovered && selected === 'method' && !nascentActive(game)">
      <p v-if="hasThunderShell(game)">{{ thunderShellBenefit(game) }}。仅此一枚，试雷不耗。</p>
      <p v-if="n.sealArt">{{ sealTell(game) }}</p>
      <p v-if="n.thunder.method !== 'none'">{{ thunderMethodNames[n.thunder.method] }} · {{ n.thunder.practiced ? "已通过试雷" : "待试雷" }}</p>
    </template>
    <div v-if="selected === 'letters'">
      <p v-if="!actualPromises.length">长关前已无待交接之事。</p>
      <p v-for="key in actualPromises" :key="key">
        {{ promiseLabels[key] }} ·
        {{ n.commitments[key] === "none" ? "待安排" : "已安排" }}
      </p>
    </div>
    <template v-if="selected === 'trial' && !n.trial && !n.trialWon">
      <p v-if="trialPlan">{{ trialPlan.source }} · {{ trialPlan.clue }}{{ trialPlan.tell }}</p>
      <p>入阵心神 {{ spiritReadiness(game).trialMind }}</p>
      <p>六轮内须拆尽六印。定神珠能映出回声里的暗印；空手入阵，也能凭石缝的明灭寻机。败退伤势 +2，离照所得保留。</p>
    </template>
    <FieldLoadout v-if="selected === 'trial' && !nascentActive(game) && !n.trialWon" :game="game" :busy="busy" @act="emit('act', $event)" />
    <GoldenRetreatPlan
      v-if="selected === 'chamber' && preparing && !missingGround && game.outerSea.cultivation < 1200"
      class="nascent-retreat-plan"
      :game="game"
      :busy="busy"
      goal="nascentPreparation"
      @act="emit('act', $event)"
    />
    <p v-if="n.attempt" class="current-situation">
      {{ channelingSituation(game) }}
      <span class="step-time">每次行功需 {{ channelingMonths }} 个月</span>
    </p>
    <p v-if="selected === 'companion'">
      结契自愿，不增加凝婴成功率；已结契者保留旧约，单身同样可完成叩关。
    </p>
    <fieldset v-if="hasCelebration" class="office-choice"><legend>古渡镇界 · {{ n.office === 'accepted' ? '已受聘' : n.office === 'declined' ? '此前已辞谢' : '请真君定夺' }}</legend>
      <small>弟子自会巡渡。唯有界锚动摇，才请真君分神镇界。</small>
      <div class="duty-options">
        <label v-for="(label, value) in duties" :key="value">
          <input v-model="officeChoice" name="court-duty" type="radio" :value="value" />
          <span>{{ label }}</span>
        </label>
      </div>
      <small>选定礼仪时一并答复。</small>
    </fieldset>
    <component v-for="group in choiceGroups" :key="group.summary" :is="group.summary ? 'details' : 'div'" class="choice-group">
      <summary v-if="group.summary">{{ group.summary }}</summary>
      <div class="choices" :class="{ 'seal-choices': !!n.trial, 'prep-choices': compactChoices || crossingControls || !!n.thunder.battle || !!n.trial }">
        <article v-for="(row, index) in group.rows" :key="row.id"
          :class="{ 'wide-choice': ['bindSeal', 'withdraw', 'begin', 'lifeWard', 'recover', 'claimMarrow', 'renewMarrow', 'review', 'discoverMethod', 'practiceThunder'].includes(row.action.kind) || (row.action.kind === 'crossing' && row.action.move === 'advance' && !row.action.line) }">
          <button v-if="row.action.kind === 'celebrate'" class="rite-choice"
            :disabled="busy || performing || climaxPerforming || !!row.error"
            :aria-label="row.label + '，' + riteCost(row)"
            @click="emit('act', { type: 'nascentSoul', action: row.action })">
            <span>{{ row.label.split('，')[0] }}</span><span>{{ riteCost(row) }}</span>
          </button>
          <template v-else-if="row.action.kind === 'lifeWard'">
            <button v-if="!confirmingWard" :disabled="busy || !!row.error" @click="confirmingWard = true">{{ row.label.split(' · ')[0] }}</button>
            <template v-else>
              <button @click="confirmingWard = false">暂不立契</button>
              <p>余寿 {{ formatLifeMonths(game.limit - game.age) }} → {{ formatLifeMonths(game.limit - game.age - lifeWardCost) }}。一生仅此一次，立契即扣，未触发也不返还。主动散功可保留寿契。燃契退关仍耗化婴丹、伤势加三，需重新渡劫。</p>
              <button :disabled="busy || !!row.error" @click="emit('act', { type: 'nascentSoul', action: row.action })">确认舍去六十年寿元</button>
            </template>
          </template>
          <button v-else :class="{ linked: row.linked }" :title="row.hint" :aria-describedby="row.warning ? `thunder-risk-${index}` : undefined" :disabled="busy || performing || climaxPerforming || !!row.error" @click="emit('act', { type: 'nascentSoul', action: row.action })">{{ row.label.split(' · ')[0] }}</button>
          <small v-if="row.label.includes(' · ')" class="action-detail">{{ row.label.split(' · ').slice(1).join(' · ') }}</small>
          <small v-if="row.warning" :id="`thunder-risk-${index}`" class="lethal-warning">{{ row.warning }}</small>
          <small v-if="!n.thunder.battle && !n.trial && row.action.kind !== 'celebrate' && row.action.kind !== 'step'" class="action-cost">{{ [row.months ? `${row.action.kind === 'begin' ? '入关准备 ' : ''}${row.months}月` : '不耗年月', row.quote.stones ? `灵石 ${formatStones(row.quote.stones)}` : '', row.quote.materialCount ? materialText(2, row.quote.materialCount) : row.quote.herbs ? `灵草 ${row.quote.herbs}` : ''].filter(Boolean).join(' · ') }}</small>
          <small v-if="row.quote.benefit" class="action-detail">{{ row.quote.benefit }}</small>
          <small v-if="row.error" class="action-error">{{ row.error }}</small>
          <small v-else-if="['brew', 'land', 'protection', 'review', 'renewMarrow'].includes(row.action.kind) && game.limit - game.age - row.months <= nascentRiteMonths" class="action-error">
            筹备后仅余寿{{ game.limit - game.age - row.months }}个月，凝婴至少须余寿{{ nascentRiteMonths + 1 }}个月。
          </small>
        </article>
      </div>
    </component>
    <template v-if="game.realm === 2 && n.thunder.discovered && selected === 'method' && !nascentActive(game)">
      <FieldLoadout v-if="preparing" :game="game" :busy="busy" @act="emit('act', $event)" />
      <ThunderPreparation :game="game" :busy="busy" @inspect="artifactOpen = true" />
    </template>
    <details v-if="onWater && ['surveyed','sheltered'].includes(n.ability) && ['gate','current','landing'].includes(selected)" class="optional-guidance">
      <summary>查看定界提示（可选）</summary>
      <p>分段镇压时先主潮后侧岸。分念可同时镇住两处。{{pilotHelp(game)?pilotHelp(game)+"，每段一月。":"分念同镇每段两月。"}}镇潮印可固定主潮，让你腾出神识探查侧岸；所需年月见各项操作。</p>
    </details>
    <template v-if="selected === 'chamber' && preparing">
      <details v-if="missingGround && game.outerSea.cultivation < 1200" class="retreat-entry">
        <summary>安排静室闭关</summary>
        <GoldenRetreatPlan class="nascent-retreat-plan" :game="game" :busy="busy" goal="nascentPreparation" @act="emit('act', $event)" />
      </details>
      <section v-if="unfinished.length" class="nascent-preparation" aria-label="尚待完成的备劫事项">
        <strong>闭关前后都可准备</strong>
        <div class="preparation-places">
          <template v-for="step in unfinished" :key="step.label">
            <button v-if="step.object !== 'chamber'" :disabled="busy" @click="selectPlace(step.object)">查看{{ step.label }}</button>
          </template>
        </div>
        <details>
          <summary>查看尚缺的准备</summary>
          <ul><li v-for="step in unfinished" :key="step.label">{{ step.guidance }}</li></ul>
        </details>
      </section>
    </template>
    <p v-if="selected === 'furnace'">
      自炼需心得4，稳火可确定成丹；委托不要求炼丹修为。每炉消耗主药、辅药各1。辅药不足可回离照丹室续取；失败不抹去已开渠道。
    </p>
    <p v-if="selected === 'chamber' && game.realm === 2 && !n.thunder.battle && !n.attempt">
      备好化婴丹，修成元婴续篇并完成试雷后，便可叩关。三段行功每段半年，共用丹元与心神；耗尽后强行继续会失稳。行功失败消耗本枚丹药、伤势 +3；免费静养每月减伤1。之后仍须亲渡三重劫雷。
    </p>
    <p v-if="selected === 'chamber' && game.realm === 2 && !nascentActive(game)" class="recovery-guidance">{{ thunderRecoveryGuidance(game) }}</p>
    <details v-if="selected === 'chamber' && game.realm === 2 && !nascentActive(game)" class="optional-guidance">
      <summary>预看三段行功征象</summary>
      <ol class="channeling-forecast" aria-label="三段行功征象">
        <li v-for="phase in [0, 1, 2]" :key="phase">{{ channelingSituation(game, phase) }}</li>
      </ol>
    </details>
    <p v-if="!currentContact && !nascentActive(game) && actionReceipt && !reading" role="status">{{ readingLead(actionReceipt, 72, 1).lead }}</p>
    <template #notes>
      <details v-if="n.last" class="past-response"><summary>最近经过</summary><p>{{ n.last }}</p></details>
      <p v-if="onWater">{{ crossing.boat }}。{{ crossing.hint }}</p>
      <p v-else-if="game.realm === 3">{{ n.emerged ? n.ability === 'done' ? '两岸已定，潮隙的事可以同来客当面相叙。' : '庭前可以清茶相叙，也可寄信报个平安。定界的托付，须由你亲口应下。' : '末雷已散。再用半年稳住婴形，就能出关报平安。' }}</p>
      <p v-else>定神珠能映出回声里的暗印。空手也能等到火退纹开，六轮内须拆尽六印。长关之前，可先安顿家书与旧约。</p>
      <p v-if="!onWater && presentGuests.length">来客：{{ presentGuests.join("、") }}</p>
    </template>
  </NarrativeStage>
</template>
<style scoped>
.setback-record { border-left: 3px solid #c1a66b; background: #c1a66b12; padding: 10px 14px; margin: 10px 0; }
.setback-record p { margin: 6px 0; line-height: 1.6; }
.thunder-stage:has(.growth-summary) :deep(.narrative-goal),
.thunder-stage:has(.duel-plan) :deep(.thunder-readout),
.thunder-stage:has(.duel-plan) :deep(.thunder-world .skip) { display:none; }
.climax-playing :deep(.thunder-readout.victory),
.climax-playing :deep(.narrative-heading),
.climax-playing :deep(.narrative-goal),
.climax-playing :deep(.narrative-hotspot),
.climax-playing :deep(.narrative-inspector) { visibility: hidden; }

@media (min-width: 901px) {
  .nascent-stage :deep(.narrative-inspector:not(.conversation-dock)) {
    width: min(480px, 42%);
    top: 175px;
  }
  .nascent-stage :deep(.battle-inspector:has(.seal-choices)) { top: 76px; bottom: 20px; }
  .nascent-stage :deep(.narrative-goal) {
    width: 31%;
  }

  .thunder-stage :deep(.battle-inspector) {
    width: min(530px, 40%);
    top: 78px;
    bottom: 20px;
  }
  .thunder-stage :deep(.narrative-goal) {
    width: 29%;
  }
}
.channeling-forecast {
  padding-left: 20px;
  font-size: 13px;
  line-height: 1.7;
}
.channeling-forecast li {
  margin-bottom: 8px;
}
.step-time { display:block; color:#f0d49d; margin-top:6px; font-size:14px; }
.office-choice { margin: 6px 0 12px; border: 1px solid #897c56; padding: 6px 10px 8px; }
.duty-options { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; }
.duty-options label { position:relative; cursor:pointer; }
.duty-options input { position:absolute; inset:0; opacity:0; width:100%; height:100%; margin:0; cursor:pointer; }
.duty-options span { display:block; padding:5px; text-align:center; line-height:1.4; border:1px solid #928664; color:#eee4cc; }
.duty-options label:hover span { border-color:#f1d798; }
.duty-options input:checked + span { background:#e9d39d; border-color:#fff0c0; color:#172f26; font-weight:700; }
.duty-options input:focus-visible + span { outline:2px solid #fff0c0; outline-offset:2px; }
.office-choice small { display: block; margin-top: 4px; color: #e0d9c1; }
.choices .rite-choice { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; }
.rite-choice span:first-child { flex-shrink:0; }
.rite-choice span:last-child { font-size:14px; text-align:right; }
@media(min-width:901px) {
  .nascent-stage:has(.office-choice) { --story-aside-width: clamp(430px, 36%, 495px); --story-inspector-max-height: calc(100dvh - 270px); }
  .office-choice ~ .choice-group .rite-choice { min-height:40px; padding-block:5px; }
}
.choices {
  display: grid;
  gap: 9px;
}
.choices article { display: grid; gap: 4px; }
.choice-group + .choice-group, .retreat-entry { margin-block: 8px; }
.choice-group summary, .retreat-entry summary { cursor: pointer; }
@media (min-width: 901px) {
  .prep-choices { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .prep-choices .wide-choice { grid-column: 1 / -1; }
  .thunder-stage .choices small { margin-top: 0; }
  .thunder-stage .choices button { padding: 6px 10px; }
}
.choices button.linked:enabled { color:#ffe499; border-color:#e3bc65; box-shadow:inset 0 0 12px #ffce661e; }
.action-error { color: #ffd0a2; }
.nascent-stage:has(.tide-reading) { --story-inspector-max-height: max(280px, calc(100dvh - 256px)); }
.tide-reading { display:block; color:#f1d39b; }
.choices .lethal-warning { color: #ffceac; font-weight: 700; }
.past-response summary { cursor: pointer; }
.choices button {
  text-align: left;
}
.choices small {
  display: block;
  margin-top: 5px;
}
.nascent-preparation { display: grid; gap: 6px; }
.nascent-retreat-plan { margin-block: 6px; }
.preparation-places { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.preparation-places button { padding-inline: 8px; }
.nascent-preparation ul { margin: 6px 0; padding-left: 20px; }
</style>
