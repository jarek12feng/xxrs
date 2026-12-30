<script setup lang="ts">
import { travelQuote } from "../wayfaring/rules";
import { workName } from "../realm-work";
import FieldWritingTable from "../scene2d/FieldWritingTable.vue";
import CondensationPreparation from "./CondensationPreparation.vue";
import CondensationWorld from "./CondensationWorld.vue";
import { condensationFurnace } from "./furnace-view";
import { daoForms, isLineageForm, temperNotice } from "./lineage";
import { formatStones } from "../economy";
import { buyMaterialError, materialPrice, materialStock, materialText } from "../economy/realm";
import { workshopLock } from "../workshop/rules";
import GoldenStoryScene from "../golden-story/GoldenStoryScene.vue";
import { readingLead } from "../reading";
const storyOpen = ref(false);
import CloudCase from "../secret-pact/CloudCase.vue";
import CloudRescue from "../secret-pact/CloudRescue.vue";
import { cloudRescue } from "../secret-pact/cloud-rescue";
import CloudCrossing from "./CloudCrossing.vue";
import { cloudLedgeImage, surveyMark, offshoreSail, surveyMemory, offshoreView, cloudStepsMemory } from "./cloud-ledge";
import { projectInteractions } from "../story-interactions";
import { computed, ref, useId, watch } from "vue";
import SceneNotes from "../presentation/SceneNotes.vue";
const gardenReports = useId();
import { goldenObject } from "../scene2d/golden-objects";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import { splitExchangeReport } from "../scene2d/combat/exchange-report";
import { autoBattleContext } from "../scene2d/combat/auto-battle";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import AutoDuel from "../scene2d/combat/AutoDuel.vue";
import { gardenOptions } from "./garden-options";
import { foundationPower } from "../foundation-journey/combat";
import { formatLifeMonths } from "../progression";
import type { State, Intent } from "../core";
import {
  goldenGoal,
  gardenDefeatRecovery,
  goldenQuote,
  goldenChance,
  goldenFoe,
  goldenGardenCue,
  type GoldenAction,
} from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; finishing: [active: boolean] }>();
import {rivalIntent} from "../combat";
const g = computed(() => props.game.goldenCore);
const stag=computed(()=>g.value.duel&&rivalIntent(g.value.duel,"护圃木鹿",g.value.duel.maxEnemy??goldenFoe(props.game).hp));
const visible = computed(
  () =>
    props.game.status === "alive" &&
    props.game.realm >= 1 &&
    props.game.foundationJourney.cultivation >= 200,
);
const atCloudGate = computed(() => visible.value && props.game.realm === 2 && !g.value.farShore);
const cloudsParted = ref(false);
const rescue = computed(() => cloudRescue(props.game));
const exitAge = computed(
  () => props.game.age + goldenQuote(props.game, { kind: "break" }).months,
);
const exitLife = computed(() => Math.max(0, props.game.limit - exitAge.value));
const goal = computed(() => goldenGoal(props.game));
provideBattleTempo();
const autoOpen = ref(false);
const autoBattle = computed(() => {
  const d = g.value.duel;
  if (!d) return;
  const pattern = goldenFoe(props.game).pattern;
  return autoBattleContext(props.game, "condensation-garden", d.effect, pattern[d.turn % pattern.length] === "guard");
});
watch(() => autoBattle.value?.key, () => { autoOpen.value = false; });
const gardenMoves = computed(() => gardenOptions(props.game));
const gardenReport = computed(() => g.value.duel?.turn ? splitExchangeReport(g.value.last, "破阵 ") : null);
const options = computed(() => {
  const s = props.game,
    t = g.value;
  const choices: { label: string; action: GoldenAction }[] = [];
  const add = (label: string, action: GoldenAction) =>
    choices.push({ label, action });
  if (s.realm === 2) {
    if (!t.farShore) {
      add("以丹元护体，独自越过云壁", { kind: "farShore" });
      if (cloudsParted.value) add("循石阶独自越过云壁 · 勘明归山近道", { kind: "farShoreBySteps" });
    }
  } else if (t.duel) {
    add("撤回归山 · 不新增伤势", { kind: "withdraw" });
  } else if (t.expedition !== "idle") {
    if (t.expedition === "prepared") {
      add("与柳知微合力 · 各取一份主药，木鹿较易应对", {
        kind: "route",
        route: "share",
      });
      add("另寻药床独行 · 木鹿更强，首通另得灵石 240、清心丹 1", {
        kind: "route",
        route: "alone",
      });
    }
    if (t.expedition === "path")
      add("应对护圃木鹿 · 看清来势再动手", { kind: "fight" });
    if (t.expedition === "won") add("采下凝露芝心，归山炼丹", { kind: "take" });
    add(t.expedition === "prepared" ? "取消取药行程 · 行装不退还" : "沿原路撤回 · 行装不退还", { kind: "withdraw" });
  } else {
    if (t.champion === "pending") {
      add("魁首培养：领取一次凝丹灵地使用", {
        kind: "champion",
        reward: "haven",
      });
      add("魁首培养：请长老护持一次凝丹", {
        kind: "champion",
        reward: "guard",
      });
    }
    if (!t.medicine && !t.pills)
      add("整备行装，赴凝露药圃取结丹主药", { kind: "prepare" });
    if (t.medicine && !t.pills) {
      add(s.study >= 2 ? "自行合药" : "自行合药 · 需心得 2，研读可备", { kind: "brew", method: "self" });
      add("委托丹师炼制", { kind: "brew", method: "commission" });
    }
    if (t.site === "none") {
      add("租用凝丹静室 · 灵气充足，把握 +12", {
        kind: "site",
        site: "rented",
      });
      add("修复旧灵穴 · 需神识 8，把握 +8", { kind: "site", site: "repaired" });
      if (t.havenCredit)
        add("使用师门所赠静室 · 把握 +12", { kind: "site", site: "sect" });
    }
    if (!t.guard)
      add(
        t.guardCredit
          ? "请长老兑现护持 · 把握 +15"
          : "备护脉阵请人守关 · 把握 +15",
        { kind: "guard" },
      );
    const form = s.journey.main;
    if (t.site !== "none" && t.pills && !t.temper && s.foundationJourney.epilogue && isLineageForm(form))
      add("温养" + daoForms[form].name + " · " + daoForms[form].detail, {kind: "temper", form});
    add(`凝丹行功 · 行功前基础把握 ${goldenChance(s, null)}%，三段行功增10点、每层紊乱减15点（最高100%）`, {
      kind: "break",
    });
  }
  return projectInteractions(s, choices, goldenQuote).map(option => {
    const count = option.action.kind === "brew" && s.foundationJourney.location === "home"
      ? option.quote.materialCount - materialStock(s, 1)
      : 0;
    const purchase = count > 0 ? {
      count,
      price: formatStones(count * materialPrice(1)),
      error: workshopLock(s) || buyMaterialError(s, 1, count),
    } : undefined;
    return { ...option, purchase };
  });
});
const finishing = ref(false);
const { holding: holdingSettlement } = useBattleSettlement("story");
const resolvingGarden = computed(() => finishing.value || holdingSettlement.value);
const lastMove = ref<Extract<GoldenAction, { kind: "move" }>>();
const send = (action: GoldenAction) => {
  lastMove.value = action.kind === "move" ? action : undefined;
  emit(
    "act",
    action.kind === "break"
      ? { type: "ascension", action: "start" }
      : { type: "goldenCore", action },
  );
};
function autoMove(id: string) {
  const selectedMove = gardenMoves.value.find(option => option.id === id);
  if (!props.busy && !resolvingGarden.value && selectedMove && !selectedMove.disabled)
    send(selectedMove.action);
}

// The selected object is presentation state; opening it never dispatches a command.
const selected = ref("");
const confirmingTemper = ref(false);
watch([selected, () => props.game], () => { confirmingTemper.value = false; });
const inspectingCloudGate = computed(() => atCloudGate.value && selected.value === "path" && !storyOpen.value);
watch([() => props.game, inspectingCloudGate], () => {
  cloudsParted.value = false;
});
const actionReceipt = ref("");
watch([selected, () => g.value.last], ([place, last], [previousPlace, previousLast]) => {
  actionReceipt.value = place && place === previousPlace && last !== previousLast ? last : "";
});
const stageKey = computed(() => gameScene.value);
const gameScene = computed(() =>
  props.game.realm === 2
    ? "cloud"
    : ["path", "won"].includes(g.value.expedition)
      ? "garden"
      : "home",
);
const furnacePresent = computed(() => props.game.realm === 1 && g.value.expedition === "idle");
const furnace = computed(() => condensationFurnace(g.value));
const hotspots = computed(() => {
  if (gameScene.value === "cloud") return [
    ...(g.value.farShore
      ? [surveyMark, offshoreSail]
      : [{ id: "path", label: cloudsParted.value ? "云隙中露出的石阶" : "山门间的云壁", x: 54, y: cloudsParted.value ? 64 : 48 }]),
    ...(rescue.value ? [rescue.value.person, {
      id: "cloud-case", label: "悬着的药箱", speechFrom: "he-chong", speech: rescue.value.person.speech, x: 47, y: 72,
      hitArea: { x: 47, y: 72, width: 11, height: 14 },
    }] : []),
    { id: "golden-story", label: g.value.farShore ? "回看行前居书信" : "行前居问路与旧友来信", x: 81, y: 76 },
  ];
  const ids = new Set<string>(
    options.value.map((o) => goldenObject(o.action.kind)),
  );
  if (gameScene.value === "home") ids.add("chamber");
  if (furnacePresent.value) ids.add("furnace");
  return [
    {
      id: "path",
      label:
        gameScene.value === "garden"
            ? g.value.expedition === "won"
              ? "凝露芝心"
              : "护圃木鹿"
            : g.value.expedition === "prepared" ? "药圃路线与柳知微来信" : "凝露药圃山路",
      x: g.value.expedition === "won" ? 60 : 54,
      y: g.value.expedition === "won" ? 71 : 43,
    },
    { id: "furnace", label: furnace.value.label, x: 28, y: 80 },
    {
      id: "elder",
      label: g.value.champion === "pending" ? "师门传讯" : "护关阵牌",
      x: 12,
      y: 72,
    },
    { id: "chamber", label: g.value.site === "repaired" ? "旧灵穴" : "凝丹静室", x: 77, y: 85 },
    { id: "exit", label: g.value.expedition === "prepared" ? "收起行装" : "归山小径", x: 18, y: 78 },
  ].filter((o) => ids.has(o.id));
});
const shown = computed(() =>
  g.value.duel
    ? options.value
    : options.value.filter(
        (o) => goldenObject(o.action.kind) === selected.value ||
          (selected.value === "furnace" && o.action.kind === "prepare"),
      ),
);
watch(stageKey, () => {
  selected.value = "";
});
watch(hotspots, (objects) => {
  if (selected.value && !objects.some((o) => o.id === selected.value))
    selected.value = "";
});
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <GoldenStoryScene
    v-if="storyOpen"
    :game="game"
    :busy="busy"
    place="home"
    @act="emit('act', $event)"
    @close="storyOpen = false"
  />
  <NarrativeStage
    v-if="visible && !storyOpen"
    class="golden-core"
    :class="{ 'furnace-home': furnacePresent && !resolvingGarden, 'preparation-choices': (inspectingCloudGate && cloudsParted) || (selected === 'furnace' && g.medicine && !g.pills)
      || (selected === 'chamber' && game.realm === 1 && (g.site === 'none' || shown.some(o => o.action.kind === 'temper'))) }"
    compact-inspector
    aria-label="凝丹机缘与金丹初行"
    :stage-key="stageKey"
    :image="
      gameScene === 'cloud'
        ? g.farShore ? cloudLedgeImage : '/scenes/cloud-frontier.jpg'
        : gameScene === 'garden' || resolvingGarden
          ? '/scenes/mist-herb-garden.jpg'
          : selected === 'furnace' ? '/scenes/apothecary.jpg'
          : selected === 'chamber' && (g.site === 'rented' || g.site === 'sect') ? '/art/scene2d/apothecary-floor-v1.png'
          : '/scenes/moon-terrace.png'
    "
    :title="
      game.realm === 2
        ? g.farShore ? '云外石台' : '金丹初成 · 云壁山门'
        : gameScene === 'garden' || resolvingGarden
          ? '凝露药圃'
          : '听松行前居 · 凝丹筹备'
    "
    :goal="g.duel || resolvingGarden ? '' : furnacePresent ? furnace.hint : goal"
    :hotspots="resolvingGarden ? [] : hotspots"
    :active="selected"
    :battle="!!g.duel || resolvingGarden"
    :battle-inspector="!resolvingGarden && !autoOpen"
    activity-title="护圃木鹿"
    @select="
      $event === 'golden-story' ? (storyOpen = true) : (selected = $event)
    "
    @close="selected = ''"
  >
    <template v-if="furnacePresent" #prop-chamber>
      <span class="prop-art chamber-sign"><img src="/art/foundation-journey/tingyu-rest-sign-v1.webp" alt="" /><b>{{ g.site === "repaired" ? "旧灵穴" : "静室" }}</b></span>
    </template>
    <template v-if="furnacePresent" #prop-elder><FieldWritingTable image="/art/items/manual-guard.webp" /></template>
    <template v-if="furnacePresent" #prop-furnace>
      <span class="furnace-props prop-art" aria-hidden="true">
        <img class="home-furnace" src="/art/golden-core/herbal-furnace-v1.webp" alt="" />
        <img class="furnace-item" :src="furnace.image" alt="" />
      </span>
    </template>
    <template v-if="g.expedition === 'won' && gameScene === 'garden'" #prop-path>
      <img class="garden-heart prop-art" src="/art/scene2d/spring-crack-herb.webp" alt="" />
    </template>
    <template #world>
      <CloudCase v-if="rescue" :lifting="rescue.lifting" />
      <CondensationWorld v-if="game.realm === 1" :at-furnace="selected === 'furnace'" :at-garden="resolvingGarden" :game="game" :last-move="lastMove?.move" :last-art="lastMove?.art" @finishing="finishing = $event; emit('finishing', $event)" />
      <AutoDuel v-if="autoOpen && g.duel && autoBattle" v-bind="autoBattle" :units="g.duel"
        :turn="g.duel.turn" :player="g.duel.hp" :enemy="g.duel.enemy"
        :player-max="g.duel.maxHp ?? foundationPower(game).hp" :enemy-max="g.duel.maxEnemy ?? goldenFoe(game).hp"
        enemy-name="护圃木鹿" :tell="goldenGardenCue(game).tell" objective="十六合内破阵，败退伤势 +1。取药须亲自决定。"
        :options="gardenMoves" :busy="busy || resolvingGarden" @manual="autoOpen = false" @move="autoMove" />
      <CloudCrossing v-if="game.realm === 2" :game="game" :parted="cloudsParted" />
    </template>
    <template v-if="(!selected && !furnacePresent) || selected === 'furnace' || selected === 'chamber'" #status
      ><span v-if="game.realm === 1 && !g.duel"
        >主药 {{ g.medicine }} · 丹药 {{ g.pills }} · 灵地{{
          g.site === "none" ? "未备" : "已备"
        }}
        · 护持{{ g.guard ? "已备" : "未备" }}</span
      ></template
    >

    <template v-if="game.realm === 2">
      <CloudRescue v-if="rescue && (selected === 'he-chong' || selected === 'cloud-case')"
        :game="game" :busy="busy" :sign="rescue.sign" @cross="send" @leave="selected = 'path'" />
      <template v-if="inspectingCloudGate">
        <p role="status">{{ cloudsParted ? '丹光贴稳衣袖，横卷的云退向两侧，露出石阶。' : '横风卷着云气，吞没了门外的石阶。' }}</p>
        <button class="cloud-ward" :disabled="busy || !!game.pending" :aria-pressed="cloudsParted" @click="cloudsParted = !cloudsParted">
          敛丹元，压开云隙
        </button>
      </template>
      <p v-if="selected === 'survey'">{{ surveyMemory }}{{ g.cloudSteps ? cloudStepsMemory : '' }}</p>
      <p v-if="selected === 'sea-view'">{{ offshoreView }}</p>
    </template>
    <p v-if="g.duel" role="status">
      第 {{ g.duel.turn + 1 }} 合 / 最多 16 合 · 你的气势 {{ g.duel.hp }} ·
      木鹿气势 {{ g.duel.enemy }} · 灵草 {{ game.herbs }} · 败退伤势 +1 · 出招不耗年月<br />{{ goldenGardenCue(game).tell }}
      <small v-if="stag"><br/>{{stag.skill.name}} · 枢能 {{stag.pools.mana}}/{{stag.style.mana}} · 阵纹 {{stag.pools.focus}}/{{stag.style.focus}} · 你的灵力 {{stag.pools.playerMana}}　{{stag.skill.sign}}</small>
      <template v-if="g.duel.effect === 'strike' && game.journey.main === 'spring'">石缝里露出一丛活根。</template>
    </p>
    <p v-if="gardenReport?.lead" class="garden-contact" role="status">{{ gardenReport.lead }}</p>
    <CondensationPreparation v-if="furnacePresent && selected === 'furnace'" place="furnace" :core="g" />
    <p v-if="furnacePresent && selected === 'furnace' && !g.pills && !g.medicine">{{ goal }}</p>
    <button v-if="selected === 'furnace' && g.pills" @click="selected = 'chamber'">带药去静室</button>
    <p v-if="selected === 'path' && g.expedition !== 'idle' && !g.duel">
      {{
        g.expedition === "won"
          ? "守药禁制已破。取药归山后即可开炉炼丹。"
          : g.expedition === "prepared"
            ? "行装已备。取药须过护圃木鹿，可沿原路撤回。"
            : "已抵凝露药圃。可迎战护圃木鹿，也可沿原路撤回。"
      }}
    </p>
    <CondensationPreparation v-if="game.realm === 1 && g.expedition === 'idle' && selected === 'chamber' && !g.temper && !confirmingTemper" place="chamber" :core="g" />
    <template v-if="selected === 'chamber' && g.expedition === 'idle'">
      <button
        v-if="game.realm === 1 && game.foundationJourney.location !== 'home'"
        :disabled="busy"
        @click="
          emit('act', {
            type: 'foundationJourney',
            action: { kind: 'travel', destination: 'home' },
          })
        "
      >
        回听松行前居筹备 · {{ travelQuote(game, "home").remaining }} 月
      </button>
      <button
        v-if="game.injury"
        :disabled="busy"
        @click="emit('act', { type: 'advance', activity: 'rest', months: 1 })"
      >
        静养一月 · 不耗灵石
      </button>
    </template>
    <p v-if="selected === 'chamber' && g.temper" role="status">{{ temperNotice(game) }}</p>
    <div v-for="m in gardenMoves" :key="m.id" class="scene-choice">
      <button :title="m.detail" :disabled="busy || resolvingGarden || m.disabled" @click="send(m.action)">
        <span v-for="(part, i) in m.label.split(' · ')" :key="i" class="art-part">{{ i ? ' · ' : '' }}{{ part }}</span><span v-if="m.forecast?.herbs" class="art-part"> · 耗草 {{ m.forecast.herbs }}</span>
      </button>
      <small v-if="m.disabled" class="action-risk">{{ m.detail }}</small>
    </div>
    <div v-for="o in shown" :key="o.id" class="scene-choice">
      <template v-if="o.action.kind === 'temper' && confirmingTemper">
        <small class="action-cost">{{ daoForms[o.action.form].name }} · 灵石 {{ o.quote.stones }}。把握不变，若败丹胎即散。</small>
        <button :disabled="busy || !o.available" @click="send(o.action)">确认温养六年</button>
        <button :disabled="busy" @click="confirmingTemper = false">再想想</button>
      </template>
      <button v-else :disabled="busy || !o.available" @click="o.action.kind === 'temper' ? confirmingTemper = true : send(o.action)">
        {{ o.label.split(" · ")[0] }}
      </button>
      <small v-if="o.label.includes(' · ')">{{
        o.label.split(" · ").slice(1).join(" · ")
      }}</small>
      <small v-if="!g.duel && !(o.action.kind === 'temper' && confirmingTemper)" class="action-cost">{{ [o.quote.months ? formatLifeMonths(o.quote.months) : '不耗年月', o.quote.stones ? `灵石 ${o.quote.stones}` : '', o.quote.materialCount ? materialText(1, o.quote.materialCount) : o.quote.herbs ? `灵草 ${o.quote.herbs}` : '', o.quote.ward ? `护脉丹 ${o.quote.ward}` : ''].filter(Boolean).join(' · ') }}</small>
      <small v-if="o.action.kind === 'temper' && o.available">
        温养后以同一主修叩关。按旧寿限出关余寿 {{ formatLifeMonths(exitLife - o.quote.months) }}。
      </small>
      <small v-if="o.quote.benefit">{{ o.quote.benefit }}</small>
      <small v-if="!o.quote.error && ['brew', 'site', 'guard'].includes(o.action.kind) && exitLife <= o.quote.months" class="action-risk">
        筹备后仅余寿{{ game.limit - game.age - o.quote.months }}个月，撑不到凝丹出关。
      </small>
      <button
        v-if="o.purchase"
        class="ingredient-purchase"
        :disabled="busy || !!o.purchase.error"
        @click="emit('act', { type: 'buyMaterials', tier: 1, count: o.purchase.count })"
      >
        补齐灵蕴草 {{ o.purchase.count }} 株
        <small>{{ o.purchase.price }}灵石</small>
      </button>
      <small v-if="o.quote.error" class="action-risk">{{ o.quote.error }}</small>
      <small v-if="o.purchase?.error" class="action-risk">{{ o.purchase.error }}</small>
    </div>
    <template v-if="g.duel">
      <button v-if="autoBattle" class="auto-toggle" :disabled="busy" @click="autoOpen = true">自动斗法</button>
      <SceneNotes v-if="gardenReport?.rest" class="past-response" :group="gardenReports" label="上一合"><p>{{ gardenReport.rest }}</p></SceneNotes>
      <SceneNotes v-if="training" class="past-response" :group="gardenReports" label="本合推演">
        <p v-for="{ id, label, forecast, detail } in gardenMoves" :key="id">
          {{ label }}<template v-if="forecast"> · 破阵 {{ forecast.damage }} / 承伤 {{ forecast.incoming }}<template v-if="forecast.healing"> / 回气 {{ forecast.healing }}</template></template>
          <small v-if="detail">{{ detail }}</small>
        </p>
      </SceneNotes>
    </template>
    <p v-if="selected === 'path' && gardenDefeatRecovery(game)">{{ goal }}</p>
    <template v-if="selected === 'chamber' && game.realm === 1 && !g.duel">
      <button
        v-if="g.expedition === 'idle'"
        :disabled="busy"
        @click="emit('act', { type: 'advance', activity: 'work', months: 6 })"
      >
        {{ workName(game.realm) }}六个月筹资
      </button>
      <p>
        筑基修行 {{ game.foundationJourney.cultivation }}/600 ·
        {{
          game.foundationJourney.epilogue
            ? "本境考验与归山已完成"
            : "还需完成稳脉、贯流、长风归流与归山"
        }}
      </p>
      <p v-if="exitLife === 0">凝丹需闭关六个月。你的余寿撑不到出关，无法入定叩关。</p>
      <p v-else>
        {{ shown.some(o => o.action.kind === 'temper') ? "直接凝丹，" : "" }}预计出关年龄 {{ formatLifeMonths(exitAge) }}，按突破前寿限，届时余寿
        {{ formatLifeMonths(exitLife) }}。成功后寿限再增三百年。
      </p>
      <p>
        每次叩关消耗凝丹丹药 1 枚、六个月及已备护持。失败伤势
        +2，保留灵地、功法与筑基成果；可重新取药再试。
      </p>
    </template>
    <p v-if="actionReceipt && !g.duel && !g.temper" role="status">{{ readingLead(actionReceipt, 72, 1).lead }}</p>
    <template #notes>
      <template v-if="game.realm === 2">
        <p v-if="game.daoLineage">{{ daoForms[game.daoLineage.form].name }} · {{ daoForms[game.daoLineage.form].detail }}</p>
        <p v-if="g.farShore">初次以丹元护体越过云壁，你把山岬与海路记在了勘路图上。石台以东可前往外海古渡。</p>
        <p v-else>筑基时，灵气一触山口的横风就散。可在石门前敛住丹元，看看横风下的路。{{ game.goldenStory.direction === 'none' ? '行前居留着传承目录，也有人能引荐外海同道。' : '外海的去向已经问明。' }}</p>
      </template>
      <template v-else>
      <p v-if="furnacePresent">{{ goal }}</p>
      <p>
        重复取药不再发首通额外物资。修复灵穴较慢但便宜，可用额外护持补足把握。
      </p>
      </template>
      <details v-if="g.last" class="past-response"><summary>最近经过</summary><p>{{ g.last }}</p></details>

    </template>
  </NarrativeStage>
</template>
<style scoped>
.golden-core.in-combat { --story-inspector-max-height: max(240px, 64dvh); }
@media (min-width:901px) and (max-height:680px) {
  .golden-core.in-combat {
    --story-aside-width: 40%;
    --story-inspector-max-height: calc(100dvh - 174px);
  }
  .golden-core.in-combat :deep(.battle-inspector .inspector-actions) {gap:5px 8px}
  .golden-core.in-combat :deep(.battle-inspector .scene-choice button) {padding:4px 8px}
}
.furnace-props {
  position: relative;
  display: block;
  width: clamp(86px, 12vw, 168px);
  filter: brightness(.91) drop-shadow(2px 4px 2px #211c1699);
}
.chamber-sign { position:relative; display:block; width:clamp(58px,7vw,94px); }
.chamber-sign img { display:block; width:100%; }
.chamber-sign b { position:absolute; inset:10% 0 auto; color:#f3e1b5; font:600 clamp(12px,1vw,16px)/1.3 serif; letter-spacing:.12em; }
.home-furnace { display: block; width: 77%; }
.furnace-item { position: absolute; right: 0; bottom: 0; width: 33%; }
.garden-heart {
  display: block;
  width: clamp(80px, 10vw, 144px);
  filter: drop-shadow(1px 3px 2px #19211799);
}
@media (max-width: 700px) {
  .furnace-home :deep(.preparation-hero) { left: 44%; bottom: 11%; }
}

@media (min-width: 601px) {
  .golden-core :deep(.battle-inspector .inspector-actions),
  .preparation-choices :deep(.inspector-actions) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px 12px;
  }
  .golden-core :deep(.battle-inspector .inspector-actions > :not(.scene-choice)),
  .preparation-choices :deep(.inspector-actions > :not(.scene-choice)) { grid-column: 1 / -1; }
  .golden-core :deep(.battle-inspector) .scene-choice,
  .preparation-choices .scene-choice { margin: 0; }
  .preparation-choices .ingredient-purchase {
    width: 100%;
    padding: 6px 8px;
    line-height: 1.35;
  }
}
.past-response { margin-top: 16px; font-size: 13px; }
.past-response summary { cursor: pointer; }
.art-part { display: inline-block; white-space: pre; }
.garden-contact { border-left: 2px solid #b7a173; padding-left: 10px; }
.golden-core .auto-toggle { color: #ffe3a1; border-color: #c6a665; background: #3d4029; text-align: center; }
@media (min-width: 901px) {
  .golden-core :deep(.battle-inspector) .scene-choice button,
  .golden-core :deep(.battle-inspector) .auto-toggle {
    padding: 7px 8px;
    margin: 0;
    line-height: 1.35;
    min-height: 36px;
    text-align: center;
    text-wrap: balance;
  }
  .golden-core :deep(.battle-inspector .inspector-actions) > .auto-toggle,
  .golden-core :deep(.battle-inspector .inspector-actions) > .past-response {
    grid-column: auto;
    align-self: start;
    margin: 0;
  }
  .golden-core :deep(.duel-plan) { left: 51%; right: 2%; width: auto; transform: none; max-height: 78%; }
}
.golden-core :deep(.scene-actor[data-hotspot="he-chong"]) { height:40%; width:17%; grid-template-rows:100%; }
.golden-core :deep([data-hotspot="he-chong"] .hotspot-actor:not([src*="/peer-realms/"])) { transform:scaleX(-1); }
.cloud-ward[aria-pressed="true"] { border-color: #e5c987; background: #3b4939; }
.scene-choice .action-cost { color: #f2dfac; }
.scene-choice .action-risk { color: #ffd0a2; }
.scene-choice {
  margin: 12px 0;
}
.scene-choice small {
  display: block;
  color: #dfcfaa;
}
button {
  display: block;
  margin: 8px 0;
  max-width: 100%;
  padding: 10px 12px;
  color: #fff2d4;
  background: #283e39;
  border: 1px solid #9fb2a1;
  border-radius: 6px;
  text-align: left;
  white-space: normal;
}
button:disabled {
  opacity: 0.58;
}
button:focus-visible {
  outline: 2px solid #f9d480;
}
</style>
