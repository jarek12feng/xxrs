<script setup lang="ts">
import ArtifactActionList from "./ArtifactActionList.vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { State, Intent } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import CombatBar from "../scene2d/combat/CombatBar.vue";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import ArtifactRite from "./ArtifactRite.vue";
import { isArtifactRite, riteView } from "./rites";
import ArtifactLoadout from "./ArtifactLoadout.vue";
import { artifactActions, artifactProgress } from "./progress";
import { itemArt } from "../presentation/art";
import { characterArt, characterFlip, heroArt } from "../presentation/art";
import { useArtifactCombat } from "./use-artifact-combat";
import CombatField from "../scene2d/combat/CombatField.vue";
import { gameArts, readiness } from "../combat/game";
import { selectedArt, exchangeForecast } from "../scene2d/combat/art-options";
import { moves, type Move } from "../combat";
import {
  artifactArtContext,
  artifactQuote,
  artifactRound,
  artifactEnemy,
  artifactTell,
  artifactUsageText,
  type ArtifactAction,
} from "./rules";
import { combatUnit } from "../combat/index";
import { formatStones } from "../economy";
import { buyMaterialError, materialNames, materialPrice } from "../economy/realm";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: []; finishing: [active: boolean] }>();
const selected = ref("forge");
const p = computed(() => props.game.itemGrowth.golden);
const claimSetback = computed(() => p.value.blade === 'none' && p.value.last.startsWith('器室阵势将你逼退'));
const apothecaryReply = computed(() => [
  '我从石道口接了你回来。守匣的剑魄还在，先前带进去的盘缠收不回来了。',
  props.game.injury > 2 ? '先把伤养轻些，再进器室。' : '如今可以再备一程。你若想换件器物，温养台就在这里。'
]);
const rows = computed(() => artifactActions(props.game));
const cultivationRows = computed(() => rows.value.filter(row => row.action.kind === "cultivate"));
const missingGrass = computed(() => Math.max(0, ...cultivationRows.value.map(row => row.quote.materialShortfall)));
const grassPurchaseError = computed(() => missingGrass.value ? buyMaterialError(props.game, 2, missingGrass.value) : "");
const benchArt = computed(() => p.value.blade === "none" ? undefined : itemArt(p.value.blade === "embryo" ? "tide-embryo" : "tideBlade"));
const rite = computed(() => isArtifactRite(p.value.duel) ? p.value.duel : null);
const riteConclusion = computed(() => !p.value.duel && (
  p.value.last.includes("药船修士收住阵息，将你接出。")
  || p.value.last.startsWith("三处镇点相继归稳")
  || p.value.last.startsWith("三重回声渐次散去")
));
const exchangeReport = computed(() => p.value.duel?.turn && !rite.value
  ? splitExchangeReport(p.value.last, `第${p.value.duel.turn}合：`)
  : null);
const { battle, cast, healing, result, finishing, held, skip, remember } = useArtifactCombat(() => props.game);
watch(() => !!finishing.value, active => emit("finishing", active));
onBeforeUnmount(() => emit("finishing", false));
const progress = computed(() => artifactProgress(props.game));
const usageText = computed(() => artifactUsageText(combatUnit(props.game.realm)));
const autoBattle = computed(() => {
  const duel = p.value.duel;
  if (!duel || rite.value || held.value) return;
  const pattern = artifactEnemy(props.game).pattern;
  return autoBattleContext(props.game, "artifact-" + duel.kind, duel.effect, pattern[duel.turn % pattern.length] === "guard");
});
const needsBreak = computed(() => p.value.duel?.kind === "proof" && !p.value.duel.broken);
const arts = computed(() => gameArts(artifactArtContext(props.game)));
const options = computed(() => [
  ...Object.entries(moves).map(([id, label]) => option(id as Move, label)),
  ...arts.value.map(art => option(art.move, art.name, art)),
]);
function option(move: Move, label: string, art?: (typeof arts.value)[number]) {
    const v = artifactRound(props.game, move, art?.id);
    return {
      id: art?.id ?? move,
      category: art ? "art" as const : undefined,
      label,
      forecast: v ?? undefined,
      note: v?.exchange.note ?? art?.error,
      warning: needsBreak.value && v?.outcome === "win" && !v.exchange.breaking
        ? "尚未破罡，此招击退剑魄后须重新试剑。" : "",
      detail: art ? art.error || art.hint : v?.herbs ? `耗草 ${v.herbs}` : "",
      preview: v ? exchangeForecast(v) : art?.error,
      disabled: !v || !!artifactQuote(props.game, { kind: "move", move, art: art?.id }).error,
    };
}
function act(action: ArtifactAction) {
  if (props.busy || held.value || artifactQuote(props.game, action).error) return;
  if (action.kind === "move") remember(action.move, action.art);
  else remember();
  emit("act", { type: "artifactGrowth", action });
}
function move(id: string) {
  const art = selectedArt(arts.value, id);
  if (art) act({ kind: "move", move: art.move, art: art.id });
  else if (Object.hasOwn(moves, id)) act({ kind: "move", move: id as Move });
}
function buyRiteGrass() {
  if (props.busy || held.value || !missingGrass.value || grassPurchaseError.value) return;
  emit("act", { type: "buyMaterials", tier: 2, count: missingGrass.value });
}
</script>
<template>
  <NarrativeStage
    class="artifact-stage"
    :title="rite ? riteView(rite).title : '药船器谱 · 潮纹旧器'"
    :image="p.duel || held ? '/art/secret-realms/old-armory.webp' : '/art/world-story/golden/tide-dike-council.webp'"
    stage-key="golden-artifact"
    :goal="
      rite ? '亲手稳住三处，方能将旧境所学炼入法宝；可以随时收功重备。' : p.duel
        ? '十八合为限，败退伤势+1，可恢复重试。'
        : selected ? '' : p.proven
          ? '试罡已成。按神识容量选择剑、印、珠，带入下一程。'
          : progress.title
    "
    :hotspots="
      p.duel || held
        ? []
        : [
            { id: 'forge', label: claimSetback ? '温养台旁的药船修士' : '旧器谱与温养台', x: 28, y: 60,
              ...(claimSetback ? { kind: 'person' as const, speaker: '药船修士', speechTurns: apothecaryReply,
                actor: '/art/scene-people/lizhao-apothecary-v1.webp', foot: { x: 15, y: 78 } } : {}) },
            ...(benchArt ? [{ id: 'blade', label: p.blade === 'embryo' ? '台上的潮纹剑胚' : '台上的潮纹剑', actorControl: true, x: 26, y: 54 }] : []),
            { id: 'exit', label: '返回药船', x: 57, y: 51 },
          ]
    "
    :active="selected"
    :battle="!!p.duel || held"
    :battle-inspector="false"
    @select="(id) => (id === 'exit' ? emit('close') : (selected = id))"
    @close="selected = ''"
  >
    <template #world="{ choose }">
      <button v-if="!p.duel && !held && benchArt" class="bench-blade-target" type="button"
        data-hotspot="blade" :aria-pressed="selected === 'blade'" :aria-label="p.blade === 'embryo' ? '台上的潮纹剑胚' : '台上的潮纹剑'"
        @click="choose('blade')"><img class="bench-blade" :src="benchArt" alt="" /></button>
      <img
        v-if="!battle" class="artifact-hero" :class="{ 'at-bench': !p.duel }"
        :src="characterArt(heroArt(game))"
        :style="{ transform: `scaleX(${characterFlip(heroArt(game), 'idle', p.duel ? 1 : -1)})` }"
        :alt="game.name"
      />
      <CombatField terrain="sword" :equipment="game" :realm="game.realm" :snapshot="battle" :hero="heroArt(game)"
        :hero-name="game.name" :art="cast" :healing="healing" array-target @skip="skip" />
      <ArtifactRite v-if="rite" :duel="rite" :last="p.last" :busy="busy" @move="move" @withdraw="act({kind:'withdraw'})" />
      <CombatBar :battle="p.duel ?? undefined" :auto-battle="autoBattle"
        :objective="needsBreak ? '尚未破罡，须在守势或辨影后趁换息反击。' : undefined"
        v-else-if="p.duel"
        :turn="p.duel.turn"
        :player="p.duel.hp"
        :player-max="readiness(game).hp"
        :enemy="p.duel.enemy"
        :enemy-max="artifactEnemy(game).hp"
        :enemy-name="artifactEnemy(game).name"
        :options="options"
        :busy="busy"
        :tell="artifactTell(game)"
        :last-exchange="exchangeReport?.rest"
        help="最多十八合；败退伤势+1，主动撤回不加伤，已用准备不退。罡衣合时可先辨影；潮纹剑出战后，也可守势蓄剑、趁换息反击破罡。"
        retreat-label="撤回药船 · 不新增伤势"
        @move="move"
        @retreat="act({ kind: 'withdraw' })"
      >
        <template #result><p v-if="exchangeReport?.lead" class="artifact-contact" role="status">{{ exchangeReport.lead }}</p></template>
        <template #preparation
          ><details class="artifact-exchange"><summary>查看本合器物作用</summary>
          <p v-for="option in options" :key="option.id">
            {{ option.label }}：{{ option.note }}
          </p></details></template
        >
      </CombatBar>
    </template>
    <template v-if="result || riteConclusion || p.duel || !selected" #status
      ><p v-if="result || riteConclusion" class="artifact-result" role="status">{{ result || p.last }}</p>
      <span v-else
        >{{
          p.blade === "none"
            ? "尚未取得剑胚"
            : p.blade === "embryo"
              ? "潮纹剑胚 · 待温养"
              : "潮纹剑 · 已温养"
        }}
        · {{ p.proven ? "试罡已成" : "尚待试罡" }}</span
      ></template
    >
    <template v-if="!p.duel">
      <p v-if="claimSetback" aria-label="药船修士的回应">药船修士：「剑胚还在匣里。{{ apothecaryReply[1] }}」</p>
      <section class="artifact-progress" aria-label="法宝所得与用途">
        <strong>{{ progress.title }}</strong>
        <p>{{ progress.text }}</p>
      </section>
      <ArtifactActionList :rows="rows.filter(row => row.action.kind !== 'cultivate' && (row.action.kind !== 'prove' || game.treasures.artifacts.includes('tideBlade')))" :busy="busy" @act="act" />
      <ArtifactLoadout
        v-if="p.blade === 'attuned' || game.outerSea.attuned || game.conclave.attuned"
        :game="game"
        :busy="busy"
        @act="emit('act', $event)"
      />
      <details>
        <summary>查看法宝用法与取舍</summary>
        <p>{{ usageText }}</p>
      </details>
      <p v-if="!p.seal || !p.pearl">印珠续炼须亲自行功：六月布阵、24中品灵石与4株凝露灵草，三处皆稳才获成果。心力耗尽伤势+1，可主动撤回；材料不退，旧宝保留。</p>
      <ArtifactActionList :rows="cultivationRows" :busy="busy" @act="act" />
      <div v-if="missingGrass">
        <button :disabled="busy || held || !!grassPurchaseError" @click="buyRiteGrass">
          补齐一次续炼所缺的{{ materialNames[2] }} · {{ missingGrass }} 株
        </button>
        <small>灵石 {{ formatStones(materialPrice(2) * missingGrass) }} · 不耗月份</small>
        <p v-if="grassPurchaseError">{{ grassPurchaseError }}</p>
      </div>
      <details v-if="p.last && !riteConclusion"><summary>回看上次经过</summary><p>{{ p.last }}</p></details>
    </template>
  </NarrativeStage>
</template>
<style scoped>
@media (min-width: 901px) {
  .artifact-stage.in-combat :deep(.combat-field) {
    bottom: 7%;
  }
  .artifact-stage.in-combat :deep(.combat-name) { bottom: 100%; }
  .artifact-stage:not(.in-combat) {
    --story-aside-width: clamp(425px, 36%, 520px);
    --story-inspector-max-height: calc(100dvh - 155px);
  }
}
.artifact-progress p { margin: 4px 0 0; }
.artifact-contact { margin: 0 0 6px; color: #eee0be; }
.artifact-exchange { max-height: 160px; overflow-y: auto; }
.artifact-exchange p { font-size: 13px; margin: 6px 0; }
.artifact-progress {
  padding: 10px;
  border-left: 2px solid #c2b579;
  background: #4e684633;
}
summary {
  cursor: pointer;
  padding: 8px 0;
}
summary:focus-visible {
  outline: 2px solid #ffe5a2;
}
.artifact-hero {
  position: absolute;
  bottom: 8%;
  height: 56%;
  object-fit: contain;
  pointer-events: none;
}
.artifact-hero {
  left: 19%;
}
.artifact-hero.at-bench {
  left: 33%;
  bottom: 25%;
  height: 34%;
  filter: drop-shadow(2px 3px 2px #302d2870);
}
.bench-blade-target {
  position: absolute;
  left: 26%;
  top: 54%;
  width: max(6%, 38px);
  translate: -50% -50%;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  pointer-events: auto;
}
.bench-blade {
  display: block;
  width: 100%;
  transform: scaleY(.62) rotate(34deg);
  filter: drop-shadow(1px 2px 1px #31291ecc);
}
.artifact-result { border-left: 3px solid #ceb67d; padding: 6px 12px; }
small {
  display: block;
}
button:not(.bench-blade-target) {
  margin-top: 0.6rem;
}
</style>
