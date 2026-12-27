<script setup lang="ts">
import { useTraining, useQiBattle } from "./training";
import { loopBeat, coveredBeat, chainLabel, isChainArt, type BattleState, type BattleOutcome, type TurnExchange } from "../../combat";
import { computed, nextTick, ref, useId, watch } from "vue";
import { compareMoves, nextChain, turnResult, visibleTurn } from "./manual-preview";
import { keyFollowUp, lastStand } from "./auto-response";
import EncounterChoice from "../../turning-point/EncounterChoice.vue";
import type { encounter, Choice } from "../../turning-point/encounter";
import {rivalIntent} from "../../combat/rivals";
import {duelMana} from "../../combat/duel";
import { useBattleTempo } from "./battle-tempo";
import AutoDuel from "./AutoDuel.vue";
import SceneNotes from "../../presentation/SceneNotes.vue";
import DuelVitals from "./DuelVitals.vue";
import { blockRepeatedCommand, useCombatCommandFocus } from "./command-focus";
type SpellPreview = TurnExchange & { plan?: string; opportunity?: string; counter?: string };
export interface CombatOption {
  id: string;
  category?: "art";
  label: string;
  detail?: string;
  brief?: string;
  nextTell?: string;
  opportunity?: string;
  preview?: string;
  warning?: string;
  forecast?: SpellPreview & { exchange?: SpellPreview; outcome?: BattleOutcome; battle?: Pick<BattleState, "hp" | "enemy"> };
  concealed?: boolean;
  practicedResponse?: boolean;
  disabled?: boolean;
}
const props = withDefaults(
  defineProps<{
    opportunity?: ReturnType<typeof encounter>;
    fieldWarning?: boolean;
    turn: number;
    player: number;
    battle?: BattleState;
    opponent?: import("../../combat/creatures").SparOpponent;
    playerMax: number;
    enemy: number;
    enemyMax: number;
    enemyName: string;
    tell: string;
    objective?: string;
    lastExchange?: string;
    help?: string;
    options: CombatOption[];
    busy?: boolean;
    retreatLabel?: string;
    retreatDisabled?: boolean;
    fieldLabel?: string;
    autoBattle?: {
      key: string; herbs: number; previous: string; heavy?: boolean; main?: string | null;
      mortal?: string; pauseReason?: string;
    };
  }>(),
  { busy: false, retreatDisabled: false, retreatLabel: "沿原路撤退" },
);
const training = useTraining();
const purpose:Record<string,string>={guard:"卸力护身",strike:"迎击 · 力求速决",discern:"辨虚实，探来势"};
function fieldPurpose(o:CombatOption){
 const link=o.forecast?.exchange?.opportunity??o.forecast?.opportunity;
 const linked=o.category==="art" && link && o.label.includes("·"+link);
 const continuation=link==="回锋穿隙"?"破招追剑，失手受反震":link==="借木还春"?"破招回气，余力缚敌":link==="器中藏息"?"免蓄息，失手化刃卸力":"";
 const hint=o.forecast?.exchange?.plan || o.forecast?.plan || continuation || (linked ? (o.forecast?.outcome==="win"?"合招 · 可制胜":"合招 · "+(o.id==="sealAnchor"?"定流卸力":o.id==="pearlReflect"?"护识反照":"借势出剑")) : purpose[o.id] || (o.category==="art"?o.detail:undefined) || "因势出招");
 const herbs=o.forecast?.herbs;
 return herbs&&!hint.includes("耗草")?hint+" · 耗草 "+herbs:hint;
}
function responseText(option:CombatOption){
 if(option.category==="art")return;
 // A finishing blow cannot leave an opening. Keep the actual cost and recovery visible.
 if(option.forecast?.outcome==="win" && option.detail)return option.detail;
 const name=option.forecast?.opportunity??option.forecast?.exchange?.opportunity;
 if(name==="破围剑")return "破围剑 · 不胜露隙";
 if(name==="还生根")return option.forecast?.healing
   ? `还生根 · 回气 ${option.forecast.healing}${option.forecast.herbs ? " · 耗草 "+option.forecast.herbs : ""}`
   : "还生根 · 只护自身";
 if(name==="移星诀")return "移星诀 · 牵劲反送";
}
const referenceGroup = useId();
const panel = ref<"basic" | "arts" | "chain">("basic");
const arts = computed(() => props.options.filter(o => o.category === "art" && !isChainArt(o.id)));
const opening = computed(() => {
  for (const option of arts.value) {
    if (option.disabled) continue;
    const preview = option.forecast;
    const exchange = preview?.exchange;
    const opportunity = option.opportunity ?? exchange?.opportunity ?? preview?.opportunity;
    if (opportunity) return { opportunity, detail:option.detail };
  }
});
const chains = computed(() => props.options.filter(o => o.category === "art" && isChainArt(o.id)));
watch([chains, arts], () => {
  if ((panel.value === "chain" && !chains.value.length) || (panel.value === "arts" && !arts.value.length))
    panel.value = "basic";
});
const autoOpen = ref(false);
const direct = ref(false);
function startAuto(immediate: boolean) {
  direct.value = immediate;
  autoOpen.value = true;
}
const tempo = useBattleTempo();
const passed = ref(false);
watch([() => props.turn, () => props.autoBattle?.key], () => { passed.value = false; });
const waiting = computed(() => !passed.value && !!props.opportunity);
const deciding = computed(() => waiting.value && !props.busy && !tempo?.playing.value);
const takeover = ref(false);
const handoff = ref("");
watch(() => props.autoBattle?.key, () => {
  autoOpen.value = false;
  takeover.value = false;
  panel.value = "basic";
  fieldOpen.value = !!props.fieldLabel;
});
const controls = ref<HTMLElement>();
const trackKeyboardCommand = useCombatCommandFocus(() => controls.value, () => props.busy);
const fieldOpen = ref(!!props.fieldLabel);
const visibleOptions = computed(() => panel.value === "chain" ? chains.value :
  panel.value === "arts" ? arts.value : props.options.filter(o => o.category !== "art"));
const forecasts = computed(() => training.value ? visibleOptions.value.filter(option => option.preview):[]);
const inspecting = ref("");
const pinned = ref("");
const incoming=computed(()=>props.battle && rivalIntent(props.battle,props.enemyName,props.battle.maxEnemy??props.enemyMax,props.opponent));
const hasPreview = computed(() => training.value && !props.busy && !fieldOpen.value && visibleOptions.value.some(o => o.preview && !o.disabled && o.forecast?.battle));
const active = computed(() => hasPreview.value ? visibleOptions.value.find(o => o.id === inspecting.value && !o.disabled) : undefined);
const held = computed(() => training.value && pinned.value ? props.options.find(o => o.id === pinned.value && visibleTurn(o)) : undefined);
const projected = computed(() => visibleTurn(active.value));
const reading = computed(() => {
  const option = active.value;
  if (option?.concealed) return option.preview;
  const turn = projected.value;
  const base = held.value;
  if (option && turn && base && option.id !== base.id) return [compareMoves(option, base), option.nextTell !== base.nextTell && option.nextTell &&
    `下合「${option.nextTell}」` + (base.nextTell ? ` / 留招「${base.nextTell}」` : "")].filter(Boolean).join(" · ");
  if (base) return `已留「${base.label}」 · 移到另一招比较 · 右键原招取消`;
  if (option && turn) {
    const f = option.forecast!;
    return [`试招 · ${option.label}`, `伤敌 ${f.damage}`, `承伤 ${f.incoming}`,
      f.healing && `回气 ${f.healing}`, f.herbs && `耗草 ${f.herbs}`,
      turnResult(turn.outcome) || f.exchange?.counter || f.counter || (chains.value.length && nextChain(option, props.battle?.maxHp ?? props.playerMax, props.turn))].filter(Boolean).join(" · ");
  }
  return visibleOptions.value.some(o => visibleTurn(o))
    ? "悬停试招 · 右键或 P 留招"
    : "悬停看招式取舍";
});
watch([() => props.turn, () => props.autoBattle?.key, autoOpen], () => {
  inspecting.value = pinned.value = handoff.value = "";
}, { flush: "sync" });
watch([panel, fieldOpen], () => { inspecting.value = ""; }, { flush: "sync" });
function pin(option: CombatOption, event: Event) {
  if (!training.value || props.busy || !visibleTurn(option)) return;
  event.preventDefault();
  inspecting.value = option.id;
  pinned.value = pinned.value === option.id ? "" : option.id;
}
function cycle(event: KeyboardEvent) {
  if (props.busy || event.altKey || event.ctrlKey || event.metaKey) return;
  const items = [...controls.value!.querySelectorAll<HTMLButtonElement>("[data-combat-command]")].filter(item => !item.disabled);
  const index = items.indexOf(event.currentTarget as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  event.stopPropagation();
  items[(index + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length]?.focus();
}
async function returnToField(reason?: "heavy" | "chain") {
  autoOpen.value = false;
  const finish = training.value && !props.busy && !props.autoBattle?.pauseReason && lastStand(props.options, props.player);
  if (!reason && !finish) return;
  fieldOpen.value = false;
  const follow = finish || chains.value.find(keyFollowUp);
  panel.value = follow ? "chain" : "basic";
  handoff.value = finish ? `「${finish.label}」可抢先制胜` :
    reason === "heavy" ? "重击将至 · 由你应招" : "接招时机 · 由你出手";
  await nextTick();
  controls.value?.querySelector<HTMLButtonElement>('.combat-tabs [aria-pressed="true"]')?.focus({ preventScroll: true });
}
const emit = defineEmits<{ decide: [id: Choice]; move: [id: string]; retreat: [] }>();
function choose(id: string, event: MouseEvent) {
  const option = props.options.find((option) => option.id === id);
  if (!props.busy && option && !option.disabled) {
    trackKeyboardCommand(event);
    emit("move", id);
  }
}
function retreat() {
  if (!props.busy && !props.retreatDisabled) emit("retreat");
}
const qiBattle=useQiBattle();
const watchBeat=computed(()=> {
 const loop=loopBeat(props.battle?.rhythm);
 if(loop && !props.fieldWarning)return "招路已露，失准易遭重击。可用功法变招。";
 if(!qiBattle.value)return "";
 const move=coveredBeat(props.battle?.rhythm);
 return !move?"":"对方已盯住你的"+(move==="d"?"探势":move==="s"?"反击":"守势")+"，再出此招若失准，易遭反制。";
});
</script>
<template>
  <EncounterChoice v-if="deciding && opportunity"
    :moment="opportunity" :auto="autoOpen" @pass="passed = true" @choose="emit('decide', $event)" />
  <AutoDuel v-if="autoOpen && autoBattle" v-show="!deciding" :key="autoBattle.key" :herbs="autoBattle.herbs"
    :takeover="takeover" :units="battle" :direct="direct"
    :mortal="autoBattle.mortal" :pause-reason="autoBattle.pauseReason" :objective="objective"
    :previous="autoBattle.previous" :heavy="autoBattle.heavy" :main="autoBattle.main" :player="player" :enemy="enemy" :turn="turn" :tell="tell"
    :player-max="battle?.maxHp ?? playerMax" :enemy-max="battle?.maxEnemy ?? enemyMax"
    :options="options" :busy="busy || waiting" :enemy-name="enemyName"
    @move="emit('move', $event)" @manual="returnToField" />
  <section v-else v-show="!deciding" ref="controls" class="combat-bar" :class="{ 'dual-mode': autoBattle }" aria-label="战场招式与来势" @keydown="blockRepeatedCommand">
    <p class="combat-tell" aria-live="polite"><b>第 {{ turn + 1 }} 合</b><b v-if="handoff">{{ handoff }}</b> {{ tell }} <span v-if="watchBeat">{{watchBeat}}</span></p>
    <DuelVitals :player="player" :player-max="battle?.maxHp ?? playerMax"
      :enemy="enemy" :enemy-max="battle?.maxEnemy ?? enemyMax" :enemy-name="enemyName" :objective="objective" :projected="projected" />
    <details v-if="incoming" class="rival-read">
      <summary><strong>{{ incoming.skill.name }}</strong> · 灵力 你 {{ incoming.pools.playerMana }}/{{duelMana.max}}　敌{{incoming.creature?.energy}} {{ incoming.pools.mana }}/{{incoming.style.mana}} · {{incoming.style.focusName}} {{incoming.pools.focus}}/{{incoming.style.focus}} <b v-if="incoming.invoke">{{incoming.style.artifact.name}}</b></summary>
      <p v-if="incoming.ordinary">{{ incoming.ordinary.identity }} · 攻势 {{ incoming.ordinary.attack * (battle?.enemyScale ?? 1) }} · 护体 {{ incoming.ordinary.armor * (battle?.enemyScale ?? 1) }}</p>
      <p>{{incoming.style.technique}} · 本合耗{{incoming.creature?.energy??"灵"}} {{incoming.skill.cost}}。{{incoming.skill.sign}}{{ incoming.skill.heal ? "此式能回气。" : "" }}{{incoming.style.artifact.name}}余 {{incoming.pools.uses}} 次，{{incoming.style.artifact.hint}}。基础招回灵 1，术法耗灵 2，连招耗灵 1。</p>
    </details>
    <slot name="result" />
    <slot v-if="!fieldLabel" name="preparation" />
    <div v-if="autoBattle || fieldLabel || options.some(o => o.category === 'art')" class="combat-tabs" aria-label="招式分类">
      <button v-if="fieldLabel" :aria-pressed="fieldOpen" @click="fieldOpen = true">{{ fieldLabel }}</button>
      <button :aria-pressed="panel === 'basic' && !fieldOpen" @click="panel = 'basic'; fieldOpen = false">基础攻守</button>
      <button v-if="arts.length" :title="opening?.detail" :class="{ 'school-ready': opening }" :aria-pressed="panel === 'arts' && !fieldOpen" @click="panel = 'arts'; fieldOpen = false">功法与御器 · {{ opening?.opportunity || arts.length }}</button>
      <button v-if="chains.length" class="chain-tab" :aria-pressed="panel === 'chain' && !fieldOpen" @click="panel = 'chain'; fieldOpen = false">接招 · {{ chainLabel(chains) }}</button>
      <label v-if="autoBattle" class="takeover" title="自动起手后，遇重击、截势断流或背水一斩时停下，等你出招">
        <input v-model="takeover" type="checkbox" :disabled="busy" />重击或反击时接手
      </label>
      <button v-if="autoBattle" class="auto-toggle" :disabled="busy" @click="startAuto(false)">自动斗法</button>
      <button v-if="training && autoBattle && !autoBattle.mortal && !autoBattle.pauseReason && !objective && !fieldLabel && !waiting"
        class="auto-direct" :disabled="busy" title="沿用自动斗法方案，不耗灵草，遇险停手" @click="startAuto(true)">照招开打</button>
    </div>
    <slot v-if="fieldLabel && fieldOpen" name="preparation" />
    <div class="combat-commands" :class="{ 'field-retreat': fieldLabel && fieldOpen, 'art-commands': panel === 'arts' }">
      <button
        v-for="option in fieldLabel && fieldOpen ? [] : visibleOptions"
        :key="option.id"
        :data-combat-command="option.id"
        :class="{ 'kept-move': held?.id === option.id, 'testing-move': active?.id === option.id }"
        :aria-description="hasPreview ? option.preview : undefined"
        @pointerenter="inspecting = option.id" @focus="inspecting = option.id"
        @pointerleave="inspecting = ''" @blur="inspecting = ''"
        @contextmenu="pin(option, $event)"
        @keydown.left.right="cycle" @keydown.p.exact.stop="!$event.repeat && pin(option, $event)"
        :disabled="busy || option.disabled"
        @click="choose(option.id, $event)"
      >
        <strong>{{ option.label }}<span v-if="incoming && option.category==='art'"> · 耗灵 {{isChainArt(option.id)?duelMana.chain:duelMana.cost}}</span></strong
        ><small v-if="!training && option.forecast" class="brief">{{ fieldPurpose(option) }}</small>
        <small v-else-if="panel === 'chain' && option.detail">{{ option.detail }}<template v-if="training && option.nextTell"> · 下合 {{ option.nextTell }}</template></small>
        <small v-else-if="(option.forecast?.counter ?? option.forecast?.exchange?.counter)?.startsWith('旧招被识破')" class="lethal-warning">旧招被识破 · 换式</small>
        <small v-else-if="responseText(option)" class="brief">{{responseText(option)}}</small>
        <small v-else-if="option.nextTell && !option.disabled" class="brief">下合 · {{ option.nextTell }}<template v-if="option.forecast?.herbs"> · 耗草 {{ option.forecast.herbs }}</template></small>
        <small v-else-if="option.brief && !option.disabled" class="brief">{{ option.brief }}</small>
        <small v-else-if="autoBattle && option.forecast && !option.disabled && option.category === 'art'" class="brief">
          {{ option.forecast.outcome === 'win' ? '抢先制胜' : '伤敌 ' + option.forecast.damage }}<template v-if="option.forecast.herbs"> · 耗草 {{ option.forecast.herbs }}</template><template v-if="option.forecast.healing"> · 回气 {{ option.forecast.healing }}</template>
        </small><small v-else-if="option.detail">{{ option.detail }}</small><small v-if="option.warning" class="lethal-warning">{{ option.warning }}</small></button
      ><button
        class="combat-retreat"
        :disabled="busy || retreatDisabled"
        @click="retreat"
      >
        {{ retreatLabel }}
      </button>
    </div>
    <div v-if="lastExchange || (training && help) || forecasts.length" class="combat-reference">
      <SceneNotes class="combat-help" v-if="lastExchange" label="上一合" :group="referenceGroup"><p>{{ lastExchange }}</p></SceneNotes>
      <SceneNotes class="combat-help" v-if="training && help" :key="enemyName" label="应对提示" :group="referenceGroup"><p>{{ help }}</p></SceneNotes>
      <SceneNotes class="combat-help" v-if="forecasts.length" :key="`${enemyName}-forecast`" label="本合推演" :group="referenceGroup">
        <slot name="forecast" />
        <p v-for="option in forecasts" :key="option.id"><strong>{{ option.label }}</strong>：<template v-if="autoBattle && option.category === 'art' && option.detail && !option.disabled">{{ option.detail }} · </template>{{ option.preview }}</p>
        <p v-if="hasPreview" class="key-guide">悬停试招 · ← → 换招 · 右键或 P 留招，再按一次取消</p>
      </SceneNotes>
      <small v-if="hasPreview" class="move-reading" :class="{ comparing: held, danger: projected?.outcome === 'loss' }" aria-live="polite">{{ reading }}</small>
    </div>
  </section>
</template>
<style scoped>
.combat-bar {
  container: combat / inline-size;
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: 2%;
  z-index: 6;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  max-height: 56%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 12px 18px;
  color: #f4ead3;
  background: linear-gradient(100deg, #0b201af7, #18392df5);
  border: 1px solid #b49d6a99;
  box-shadow: 0 6px 24px #0006;
}
.rival-read {color:#d4e9d8;font-size:var(--scene-panel-detail,14px);margin:4px 0;line-height:1.5}
.rival-read summary {cursor:pointer}
.rival-read strong,.rival-read b {color:#ffda8e}
.rival-read p {margin:4px 0}
.combat-tell {
  font-size: var(--scene-panel-text, 16px);
  line-height: 1.45;
  margin: 8px 0;
  color: #f7e9c9;
}
.combat-tell b { margin-right: 8px; color: #ebcc88; }
.combat-vitals { margin-bottom: 8px; }
.combat-bar > :not(.combat-reference) { flex-shrink: 0; }
.combat-reference {
  display: flex;
  flex-wrap: wrap;
  gap: 0 18px;
  flex: 0 1 auto;
  min-height: 2em;
  max-height: min(128px, 18dvh);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.combat-help { margin: 6px 0; font-size: var(--scene-panel-detail, 14px); }
.key-guide {color:#d8c8a7;font-size:var(--scene-panel-detail,14px)}
.combat-help p { margin: 6px 0; line-height: 1.5; }
.combat-tabs {display:flex;flex-wrap:wrap;gap:8px;margin:7px 0;}
.combat-tabs button.school-ready {color:#fff0b2;border-color:#b69b55;background:linear-gradient(100deg,#88632b4d,#263c2c);text-shadow:0 1px 3px #0a1614}
.combat-tabs button {border:1px solid transparent;background:transparent;color:#e4d7b5;padding:5px 12px;cursor:pointer;font-size:var(--scene-panel-detail, 14px);}
.combat-tabs .chain-tab {color:#ffdb94;}
.combat-tabs button:hover, .combat-tabs button:focus-visible { background:#365548; border-color:#d5bc81; }
.combat-tabs button[aria-pressed="true"] {background:#415a43;color:#fff3cd;border-bottom:2px solid #e0be78;}
.combat-commands {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.combat-commands button {
  display: grid;
  gap: 4px;
  align-content: center;
  min-height: 52px;
  padding: 8px 12px;
  cursor: pointer;
  border: 1px solid #ae9969;
  background: #294839;
  color: #f4e7cd;
  text-align: center;
  overflow-wrap:anywhere;
}
.combat-commands button:disabled {
  opacity: 1;
  background: #22332d;
  border-color: #708176;
  color: #bcc8bd;
  cursor: not-allowed;
}
.combat-commands small {
  font-size: var(--scene-panel-detail, 14px);
  color: #ddd7c2;
  line-height: 1.4;
}
.combat-commands strong {
  font-size: var(--scene-panel-text, 16px);
}
.combat-commands .combat-retreat {
  grid-column: 1 / -1;
  justify-self: end;
  min-height: 36px;
  white-space: nowrap;
  background: #28342c;
  text-align: center;
  font-size: var(--scene-panel-detail, 14px);
}
.combat-commands button:focus-visible {
  outline: 2px solid #f4d899;
  outline-offset: 3px;
}
@media (max-width: 900px) {
  .combat-bar {
    left: 2%;
    right: 2%;
    padding: 10px;
  }
  .combat-commands {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .combat-commands .combat-retreat {
    grid-column: 1/-1;
    min-height: 34px;
  }
}
.combat-commands .lethal-warning { color: #ffceac; font-weight: 700; }
.combat-tabs .auto-toggle { border-color:#87998b; padding-inline:18px; }
.combat-tabs .auto-direct { border-color:#b8a476; color:#ffe2a2; background:#3c4938; }
.takeover { display:flex; align-items:center; gap:5px; margin-left:auto; color:#e1d8ba; font-size:var(--scene-panel-detail,14px); cursor:pointer; }
.takeover input { width:16px; height:16px; accent-color:#d3b16c; cursor:pointer; }
.combat-commands .testing-move { border-color:#ffe09c; background:#375945; }
.combat-commands .kept-move { box-shadow:inset 4px 0 #ffd683; border-color:#efc472; }
.move-reading { margin-left:auto; align-self:center; color:#cad7c8; font-size:var(--scene-panel-detail,14px); font-variant-numeric:tabular-nums; line-height:1.45; text-wrap:balance; }
.move-reading.comparing { color:#ffe0a2; }
.move-reading.danger { color:#ffbb9e; }
.combat-tabs .auto-toggle:hover { background:#575638; }
.dual-mode .combat-tell { margin:0 0 4px; }
.dual-mode .combat-vitals { margin-bottom:0; }
.dual-mode .combat-tabs { margin-block:4px; }
.dual-mode .brief { color:#d6d9be; font-variant-numeric:tabular-nums; }
.dual-mode .combat-commands { gap:6px; }
.dual-mode .combat-reference { flex:none; min-height:0; max-height:none; overflow:visible; }
.dual-mode .combat-help { margin:3px 0 0; }
@media (min-width: 901px) {
  .combat-bar.dual-mode { padding-block:8px; }
  .dual-mode .combat-commands button { padding-block:5px; }
}
/* The same fight can occupy a full stage or a narrow side panel. */
@container combat (min-width: 670px) {
  .combat-bar .combat-commands:not(.field-retreat):has(> .combat-retreat:nth-child(4)) {
    grid-template-columns: repeat(3,minmax(0,1fr)) minmax(150px,.8fr);
  }
  .combat-bar .combat-commands:not(.field-retreat):has(> .combat-retreat:nth-child(2)) {
    grid-template-columns: minmax(0,1fr) minmax(160px,24%);
  }
  .combat-bar .combat-commands:not(.field-retreat):has(> .combat-retreat:nth-child(-n+4)) .combat-retreat {
    grid-column: auto;
    justify-self: stretch;
    white-space: normal;
  }
}
@container combat (max-width: 669px) {
  .combat-bar .combat-commands:not(.field-retreat):not(:has(> .combat-retreat:only-child)) {
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap:5px;
  }
  .combat-bar .combat-commands:not(.field-retreat) .combat-retreat {
    grid-column:auto;
    justify-self:stretch;
    white-space:normal;
  }
  .combat-bar .combat-commands:not(.field-retreat) .combat-retreat:nth-child(odd) {grid-column:1/-1}
  .combat-bar .combat-tabs { gap:4px; }
  .combat-bar .combat-tabs button { padding:4px 7px;white-space:normal; }
  .combat-bar .combat-commands button { padding:4px 6px;gap:1px;min-height:38px; }
  .combat-bar .combat-reference {gap:4px 12px}
  .move-reading { text-wrap:pretty; }
}
@media (max-height: 680px) and (min-width:901px) {
  .combat-bar.dual-mode { padding:5px 10px; max-height:61%; }
  .combat-bar.dual-mode .combat-tabs { gap:4px;margin-block:3px }
  .combat-bar.dual-mode .combat-tabs button {padding:3px 8px}
  .combat-bar.dual-mode .combat-commands button {min-height:38px;gap:1px;padding:4px 8px;line-height:1.3}
  .combat-bar.dual-mode .combat-commands small {line-height:1.3}
}
</style>
<style scoped>
.field-retreat{display:flex;justify-content:flex-end}.field-retreat .combat-retreat{min-width:180px;padding:6px 12px}
</style>

<style scoped>
.combat-commands button{min-width:0;word-break:normal;line-height:1.5}.combat-tabs button{white-space:nowrap}
</style>

<style>
/* Leave the stage clear until the exchange has finished, including its return beat. */
.narrative-stage:has(.combat-field[data-phase]:not([data-phase="ready"])) .combat-bar {
  visibility: hidden;
}
.narrative-stage:has(.duel-plan.running) .combat-skip { display:none; }
.narrative-stage:has(.duel-plan) .combat-enemy .combat-name { visibility:hidden; }
</style>

<style>
@media (min-width: 901px) {
  .narrative-stage.in-combat:is(.conclave:not(.side-field), .outer-sea, .lizhao-stage.outer-battle) {
    & .combat-commands:has(> .combat-retreat:nth-child(4)) {
      grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(180px, .8fr);
      & .combat-retreat {
        grid-column: auto;
        justify-self: stretch;
        align-content: center;
        white-space: normal;
      }
    }
  }
}
</style>
