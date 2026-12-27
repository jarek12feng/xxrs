<script setup lang="ts">
import ValleyHarvestStage from './qi-journey/ValleyHarvestStage.vue';
import EscortPassage from './recognition/EscortPassage.vue';
import AdvancementStage from './presentation/AdvancementStage.vue';
import { advancementDuration, advancementFrames, advancementSoundBeats } from './presentation/advancement';
import { formatStones } from "./economy";
import { formatLifeMonths } from "./progression";
import {useActorPlayback} from "./presentation/actor-action/use-actor-playback";
import RetreatStage from "./presentation/retreat/RetreatStage.vue";
import { retreatDuration, retreatFrames } from "./presentation/retreat/timeline";
import MilestoneStage from "./presentation/MilestoneStage.vue";
import { milestoneRevealSounds } from "./milestone-feedback";
import { useRealmResultMusic, useRevealMusic } from "./presentation/reveal-music";
import { useCinema, useCurrentFilm } from "./presentation/cinema";
import { milestoneFilm } from "./presentation/cinema-events";
import { relics } from "./equipment";
import ItemArt from "./presentation/ItemArt.vue";
import EarnedItem from "./feedback/EarnedItem.vue";
import CombatGrowth from "./feedback/CombatGrowth.vue";
import { prizeArt } from "./feedback/item-yield";
import { computed, watch, ref, onMounted, onUnmounted, nextTick } from "vue";
import type { ActionReceipt } from "./action-feedback";
const props = defineProps<{ receipt: ActionReceipt; expanded?: boolean; continueToPractice?: boolean; continueLabel?: string; journeyLabel?: string }>();
const emit = defineEmits<{ close: []; inspect: []; equip: []; wear: []; prove: []; trail: []; sound: [cue: import("./sound-cues").SoundCue]; stopSound: [cue: import("./sound-cues").SoundCue] }>();
const activeSounds=new Set<import('./sound-cues').SoundCue>();
function playSound(cue:import('./sound-cues').SoundCue){activeSounds.add(cue);emit('sound',cue);}
function stopSounds(){for(const cue of activeSounds)emit('stopSound',cue);activeSounds.clear();}
const playback=useActorPlayback<number>({onEnd:reason=>{
 if(reason!=='completed')stopSounds();
 if (reason === 'disposed' || reason === 'replaced') return;
 if (props.receipt.retreatRevealCue && !document.hidden) playSound(props.receipt.retreatRevealCue);
 if (props.continueToPractice) emit('close');
 else void nextTick(() => heading.value?.focus());
}});
useRevealMusic(props.receipt, () => playback.frame.value !== null, () => !!props.expanded);
const showCinema = useCinema();
const activeFilm = useCurrentFilm();
const screening = ref(false);
const playing=computed(()=>screening.value || playback.frame.value!==null);
const cinematic = !!props.receipt.milestone && ['foundation','golden','covenant','champion','ceremony','emergence'].includes(props.receipt.milestone.kind);
const milestone = props.receipt.milestone;
const realmResult = ref(false);
useRealmResultMusic(() => realmResult.value && !!props.expanded, milestone?.kind === "golden" ? "grand-golden" : "grand-realm");
const earnedRelic = milestone?.kind === "relic" && (milestone.item === "sword" || milestone.item === "vial")
  ? relics[milestone.item] : null;
const championship = milestone?.championship;
const championBeats = [1100, 1600, 1800];
const championGains = championship?.venue === 'conclave' ? props.receipt.changes.filter(
  change => ['灵石', '灵草', '养神丹'].includes(change.label) && change.after > change.before,
) : [];
const revealSound = milestone && milestoneRevealSounds[milestone.kind];
const openingTitle = milestone && ({
  foundation: '凝神叩关',
  golden: '周天归一',
  covenant: '灯前相对',
  champion: '收剑待榜',
} as Partial<Record<typeof milestone.kind, string>>)[milestone.kind];
const isAdvancement = !!props.receipt.advancement && !props.receipt.milestone;
const emergence = milestone?.kind === 'emergence';
const isRetreat = !!props.receipt.retreat && (!milestone || emergence) && !isAdvancement;
const confirmationFooter = computed(() => props.expanded && !playing.value && (
  !!earnedRelic || isAdvancement || (isRetreat && !milestone) || milestone?.kind === 'golden' || milestone?.kind === 'foundation' ||
  !!props.receipt.escortPressure || !!props.receipt.completion
));
const stabilizationBeats = ['你回静室坐定，缓缓收拢雷后灵息。', '婴息随吐纳渐稳，窗外光影更迭。', '你缓缓睁眼，起身赴庭报平安。'];
const continueCaption = computed(() => props.continueLabel || (
  championship?.venue === "sect" ? "回松间石台 · 找执事"
    : championship ? "回会谷斗法台"
    : milestone?.kind === "covenant" ? "礼成 · 回到灯下"
    : "知晓结果 · 继续"
));
const receiptTime = computed(() => {
  const { months, retreat } = props.receipt;
  if (!months && props.receipt.dutySettled) return "此行共一月，开始时已计入年月";
  if (!months) return "本次行动不推进月份";
  const span = (props.receipt.fieldOutcome || (retreat && months >= 120)) ? formatLifeMonths(months) : `${months} 个月`;
  return `本次用时 ${span}`;
});
const visibleChanges = computed(() => props.expanded && props.receipt.earned
  ? props.receipt.changes.filter(row => row.label !== props.receipt.earned!.label)
  : props.receipt.changes);
const progress = computed(() => playback.frame.value ?? 1);
const phase=computed(()=>screening.value ? 0 : (isRetreat || isAdvancement) ? Math.min(2, Math.floor(progress.value * 3)) : playback.frame.value ?? 2);
const duration = championship ? championBeats.reduce((total, beat) => total + beat, 0) : isAdvancement ? advancementDuration : isRetreat ? retreatDuration(props.receipt.retreat!.months) : props.receipt.milestone ? (cinematic ? 7200 : 4200) : props.receipt.process
  ? props.receipt.process.kind === "talk"
    ? 1200
    : 2700
  : 1400;
const harvestOpening = {
  press: '一击压住蛇首，它的长尾还没来得及回护。',
  lure: '药引漂到下游，青蟒循香回头。',
  steady: '你守住身形，趁两道泉涌之间俯身。',
  repel: '青蟒退入深潭，泉口再无阻拦。',
};
const harvestCaption = computed(() => props.receipt.valleyHarvest
  ? [harvestOpening[props.receipt.valleyHarvest], '指尖伸进石缝，托住根茎。', '轻提草根，将药草完整收起。'][phase.value]
  : undefined);
const heading = ref<HTMLElement>();
let lastSoundBeat = -1;
watch(playback.frame, value => {
  if (revealSound && value === 1) playSound(revealSound);
  if (!isAdvancement || value === null) return;
  advancementSoundBeats.forEach((beat, index) => {
    if (index > lastSoundBeat && value >= beat.at) { lastSoundBeat = index; playSound(beat.cue); }
  });
}, { flush: 'sync' });
function reveal() { playback.stop(); }
function escape(e: KeyboardEvent) {
  if (!props.expanded || e.key !== "Escape") return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (playing.value) reveal();
  else emit("close");
}
onMounted(() => {
  if (!props.expanded) return;
  heading.value?.focus();
  document.addEventListener("keydown", escape, true);
  if (isAdvancement && activeFilm?.value?.kind === "gate") return;
  const film = milestoneFilm(milestone);
  if (film) {
    const breakthrough = film.kind === "foundation" || film.kind === "golden";
    screening.value = !!showCinema?.(film, () => {
      screening.value = false;
      realmResult.value = breakthrough;
      void nextTick(() => heading.value?.focus());
    });
    if (screening.value) return;
    realmResult.value = breakthrough;
  }
  if (props.receipt.valleyHarvest) playback.play([0,1,2].map(value => ({value,durationMs:900})));
  else if (isAdvancement) {
    playback.play(advancementFrames());
    if (playback.reduced.value && !document.hidden) playSound('minor-settle');
  }
  else if (isRetreat) playback.play(retreatFrames(props.receipt.retreat!.months));
  else if (props.receipt.retreatRevealCue) playSound(props.receipt.retreatRevealCue);
  else if(props.receipt.milestone || props.receipt.ritual || props.receipt.process) {
    playback.play([0,1,2].map(value => ({value, durationMs: championship ? championBeats[value]! : duration / 3})));
    if (revealSound && playback.reduced.value && !document.hidden) playSound('minor-settle');
  }
});
onUnmounted(() => {
  stopSounds();
  document.removeEventListener("keydown", escape, true);
});
const ritualText = {
  break: [
    "气聚丹田",
    "灵息汇向丹田 · 周天运转，衣袍无风自起 · 你守住心神，叩向境界关隘",
    "境",
  ],
  refine: ["丹火初燃", "药材逐味入炉 · 炉火沿丹壁收拢 · 药香从炉缝透出", "丹"],
  retreat: [
    "山门暂掩",
    "你掩上山门，拂去蒲团浮尘 · 灵息沿经脉一遍遍流转 · 檐下光影渐移，你缓缓睁眼",
    "静",
  ],
  forge: [
    "灵纹初现",
    "器胚没入炉火 · 刻刀循着灵纹游走 · 你撤去炉火，静待器身冷却",
    "器",
  ],
  challenge: [
    "屏息迎敌",
    "你压低重心，守住身前空隙 · 灵气撞上护势，衣袖猎猎作响 · 你收拢散乱的气息，定睛望去",
    "战",
  ],
  duel: [
    "交锋落定",
    "你收剑退到台边 · 台上余尘落定 · 执事抬手示意，众人安静下来",
    "决",
  ],
};
</script>

<template>
  <section
    :class="['action-feedback', { expanded, playing, cinematic, advancing: isAdvancement, harvesting: receipt.valleyHarvest, 'has-confirmation-footer': confirmationFooter }]"
    :data-tone="playing ? 'neutral' : receipt.tone"
    :data-ritual="receipt.ritual"
    :data-milestone="milestone?.kind"
    :data-multi-month-retreat="receipt.retreat && receipt.retreat.months > 1 && !receipt.ritual ? true : undefined"
    :data-process="receipt.process?.kind"
    :data-storage-work="receipt.storageWork || undefined"
    :data-phase="phase"
    :style="{ '--process-duration': duration + 'ms' }"
    :role="expanded ? 'dialog' : 'status'"
    :aria-modal="expanded ? true : undefined"
    :aria-labelledby="expanded ? 'feedback-title' : undefined"
    aria-live="polite"
  >
    <ValleyHarvestStage v-if="expanded && receipt.valleyHarvest" :route="receipt.valleyHarvest" :phase="phase" :playing="playing" />
    <EscortPassage v-else-if="expanded && receipt.escortPressure" :passage="receipt.escortPressure" />
    <MilestoneStage v-else-if="expanded && receipt.milestone && (!isRetreat || !playing)" :milestone="receipt.milestone" :phase="phase" :playing="playing" />
    <AdvancementStage v-else-if="expanded && receipt.advancement" :growth="receipt.advancement" :progress="progress" :playing="playing" />
    <RetreatStage v-else-if="expanded && receipt.retreat" :timeline="receipt.retreat" :progress="progress" :playing="playing" :ferry-chamber="emergence" />
    <div
      v-else-if="expanded && (receipt.ritual || receipt.process) && (playing || !receipt.foundationReflection)"
      class="ritual-sky"
      aria-hidden="true"
    >
      <img
        v-if="receipt.process?.kind === 'talk' && receipt.person"
        class="process-portrait"
        :src="receipt.person.portrait"
        :alt="receipt.person.name"
      />
      <div class="process-stroke"></div>
      <div class="ritual-orbit"></div>
      <div class="ritual-orbit inner"></div>
      <span class="ritual-seal">{{
        receipt.process
          ? {
              medicine: "药",
              sword: "剑",
              array: "阵",
              investigate: "察",
              talk: "言",
            }[receipt.process.kind]
          : ritualText[receipt.ritual || "retreat"][2]
      }}</span
      ><i class="ritual-spark one"></i><i class="ritual-spark two"></i
      ><i class="ritual-spark three"></i>
    </div>
    <div class="receipt-body">
      <span class="eyebrow">{{
        playing ? (receipt.valleyHarvest ? '药谷淬脉泉' : "一念入境") : "此番结果 · 已保存"
      }}</span>
      <slot name="combat" />
      <h2
        ref="heading"
        :id="expanded ? 'feedback-title' : undefined"
        :tabindex="expanded ? -1 : undefined"
      >
        {{
          playing
            ? (receipt.valleyHarvest ? '沿缝取草' : undefined) || (isAdvancement ? (progress < .32 && playing ? "凝息守一" : receipt.advancement?.to) : undefined) || (emergence && isRetreat ? '静室行功 · 稳固婴形' : undefined) || (phase === 0 && openingTitle) || milestone?.title || receipt.process?.title ||
              ritualText[receipt.ritual || "retreat"][0]
            : earnedRelic ? earnedRelic.name + ' · 已收入储物袋' : milestone?.kind === 'covenant' || milestone?.kind === 'champion' ? milestone.title : receipt.title
        }}
      </h2>
      <template v-if="playing">
        <strong v-if="phase === 2 && milestone?.horizon && milestone.horizon.years > 0" class="life-gain">
          寿元上限 +{{ milestone.horizon.years }} 年
        </strong>
        <p v-if="!isAdvancement || !expanded || phase === 2" :key="phase" class="ritual-caption">
          {{
            harvestCaption || (isAdvancement ? [receipt.advancement?.moment.gather, receipt.advancement?.moment.release, receipt.advancement?.use][phase] : null) || (emergence && isRetreat ? stabilizationBeats[phase] : undefined) || receipt.milestone?.beats[phase] || receipt.process?.beats[phase] ||
            ritualText[receipt.ritual || "retreat"][1].split(" · ")[phase]
          }}
        </p>
        <ul v-if="championGains.length && phase === 2" class="champion-gains" aria-label="已入袋奖品">
          <li v-for="gain in championGains" :key="gain.label">
            {{ gain.label }} +{{ gain.label === '灵石' ? formatStones(gain.after - gain.before) : gain.after - gain.before }}
          </li>
        </ul>
        <div class="ritual-track"><i></i></div>
        <template v-if="duration >= 3000 || isAdvancement || isRetreat || continueToPractice">
          <button class="secondary full" @click="reveal">
            {{ continueToPractice ? "跳过演出 · 去药坪试招" : "跳过演出 · 查看结果" }}
          </button>
          <small class="muted">Esc 跳过</small>
        </template>
      </template>
      <template v-else>
        <CombatGrowth v-if="receipt.combatGrowth" :sample="receipt.combatGrowth" />
        <div v-if="!expanded && receipt.qiLimit" class="qi-limit">
          <p><strong>仍是{{ receipt.qiLimit.stage }} · 修为 {{ receipt.qiLimit.current }}</strong></p>
          <p>修为上限 {{ receipt.qiLimit.before }} → {{ receipt.qiLimit.after }}</p>
          <p>{{ receiptTime }} · 距{{ receipt.qiLimit.target }}还差 {{ receipt.qiLimit.remaining }} 修为，回洞府吐纳</p>
          <div class="limit-cost"><span v-for="change in visibleChanges" :key="change.label" :class="{ raised:change.good }">
            {{ change.label }} {{ change.after > change.before ? '+' : '−' }}{{ change.label === "灵石" ? formatStones(Math.abs(change.after - change.before)) : Math.abs(change.after - change.before) }}
          </span></div>
          <button class="quiet" @click="emit('inspect')">查看详情</button>
          <button class="quiet" aria-label="收起行动回执" @click="emit('close')">收起</button>
        </div>
        <template v-else-if="isAdvancement">
          <p v-if="receipt.fieldOutcome" class="receipt-note">{{ receipt.fieldOutcome }}</p>
          <p class="receipt-next">{{ receipt.advancement?.use }}</p>
          <p v-if="receipt.battle && receipt.next !== receipt.advancement?.use" class="receipt-next">{{ receipt.next }}</p>
          <p v-if="receipt.chroniclePouch" class="receipt-note">温蘅递回青线药囊。「摸摸里层，阿禾留下的那道结，我没拆。」</p>
          <p class="receipt-time">{{ receiptTime }}</p>
          <slot name="years" />
          <details class="advancement-details">
            <summary>查看本次修行收支</summary>
            <p v-for="change in receipt.changes" :key="change.label" class="receipt-note">{{ change.label }}：{{ change.label === '灵石' ? formatStones(change.before) : change.before }} → {{ change.label === '灵石' ? formatStones(change.after) : change.after }}</p>
          </details>
        </template>
        <template v-else>
        <dl v-if="expanded && receipt.breakthroughPower?.length" class="breakthrough-power" aria-label="破境前后战力">
          <div v-for="row in receipt.breakthroughPower" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd>{{ row.before }} → <strong>{{ row.after }}</strong></dd>
          </div>
        </dl>
        <figure v-if="receipt.escortDelivery" class="escort-delivery">
          <img :src="receipt.escortDelivery.image" alt="" />
          <figcaption>{{ receipt.escortDelivery.text }}</figcaption>
        </figure>
        <p v-if="receipt.escortPressure" class="escort-result">{{ receipt.escortPressure.outcome }}</p>
        <section v-else-if="receipt.completion" class="task-completion" aria-label="事项完成结果">
          <span class="completion-seal" aria-hidden="true">成</span>
          <p>{{ receipt.completion.outcome }}</p>
        </section>
        <p v-if="receipt.proofReply" class="proof-reply">{{ receipt.proofReply }}</p>
        <details v-if="receipt.proof?.length" class="advancement-details">
          <summary>证道纪事</summary>
          <p v-for="line in receipt.proof" :key="line" class="proof-imprint">{{ line }}</p>
        </details>
        <p v-if="receipt.milestone && milestone?.kind !== 'golden'" class="milestone-use">{{ receipt.milestone.beats[2] }}</p>
        <EarnedItem v-if="expanded && receipt.earned" :item="receipt.earned" />
        <div v-if="receipt.equipment" class="earned-equipment" aria-label="器物成长结果">
          <ItemArt :id="receipt.equipment.artId ?? receipt.equipment.id" :size="72" />
          <div><strong>{{ receipt.equipment.stage }}</strong><p v-if="receipt.equipment.benefit" class="equipment-benefit">{{ receipt.equipment.benefit }}</p></div>
        </div>
        <div v-if="expanded && receipt.person" class="reply-person">
          <img
            :src="receipt.person.portrait"
            :alt="receipt.person.name + '肖像'"
          />
          <div>
            <strong>{{ receipt.person.name }}</strong>
            <p>“{{ receipt.person.response }}”</p>
          </div>
        </div>
        <p v-if="receipt.person" class="relationship-change">
          关系 · {{ receipt.person.relation }}
        </p>
        <p v-if="expanded || receipt.months" class="receipt-time">
          {{ receiptTime }}
        </p>
        <slot name="years" />
        <p v-if="expanded && visibleChanges.length && !receipt.escortPressure" class="receipt-cost">
          {{ receipt.cost }}
        </p>
        <ul v-if="receipt.unlocks?.length" class="discovery-chips">
          <li v-for="item in receipt.unlocks" :key="item">{{ item }}</li>
        </ul>
        <ul v-if="visibleChanges.length" class="receipt-changes">
          <li
            v-for="change in visibleChanges"
            :key="change.label"
            :class="{ gain: change.good, 'earned-prize': receipt.prize && change.after > change.before && prizeArt[change.label] }"
          >
            <ItemArt v-if="receipt.prize && change.after > change.before && prizeArt[change.label]" :id="prizeArt[change.label]" :size="28" />
            <span>{{ change.label }}</span
            ><strong
              >{{ change.after > change.before ? "+" : "−"
              }}{{ change.label === "灵石" ? formatStones(Math.abs(change.after - change.before)) : Math.abs(change.after - change.before) }}</strong
            ><small>{{ change.label === "灵石" ? formatStones(change.before) : change.before }} → {{ change.label === "灵石" ? formatStones(change.after) : change.after }}</small>
          </li>
        </ul>
        <template v-if="expanded"
          ><template v-if="receipt.retreat">
            <p class="receipt-note">{{ receipt.returnImpression || receipt.notes[0] }}</p>
            <details class="retreat-record"><summary>查看逐月经过（单月记录，不是整段收益）</summary>
              <p v-for="(note,index) in receipt.notes.slice(1)" :key="index" class="receipt-note">{{ note }}</p>
            </details>
          </template>
          <details v-else-if="championship && receipt.notes.length" class="advancement-details">
            <summary>查看决胜经过</summary>
            <p v-for="(note,index) in receipt.notes" :key="index" class="receipt-note">{{ note }}</p>
          </details>
          <template v-else-if="receipt.breakthroughPower && receipt.notes.length">
            <p class="receipt-note">{{ receipt.notes[0] }}</p>
            <details v-if="receipt.notes.length > 1" class="retreat-record">
              <summary>查看行功经过与{{ milestone?.kind === 'golden' ? '金丹' : '筑基' }}变化</summary>
              <p v-for="(note,index) in receipt.notes.slice(1)" :key="index" class="receipt-note">{{ note }}</p>
            </details>
          </template>
          <template v-else-if="receipt.foundationReflection">
            <p class="receipt-note">{{ receipt.notes[0] }}</p>
            <aside class="foundation-reflection" aria-label="丹炉夹页">
              <p>{{ receipt.foundationReflection }}</p>
            </aside>
            <details v-if="receipt.notes.length > 1" class="retreat-record">
              <summary>查看行功经过</summary>
              <p v-for="(note,index) in receipt.notes.slice(1)" :key="index" class="receipt-note">{{ note }}</p>
            </details>
          </template>
          <template v-else><p v-for="(note,index) in receipt.notes" :key="index" class="receipt-note">{{ note }}</p></template>
          <p v-if="receipt.next && !championship && milestone?.kind !== 'covenant' && milestone?.kind !== 'golden'" class="receipt-next">{{ receipt.next }}</p>
          <button
            v-if="receipt.techniqueAction && !earnedRelic"
            class="primary full"
            @click="emit('equip')"
          >
            {{ receipt.techniqueAction }}
          </button>
          <button v-if="!confirmationFooter" class="primary full" @click="emit('close')">
            {{ continueCaption }}
          </button></template
        >
        <template v-else
          ><p class="receipt-brief">{{ receipt.returnImpression || (receipt.person ? `「${receipt.person.response}」` : receipt.notes[0]) || receipt.next }}</p>
          <button class="quiet receipt-inspect" @click="emit('inspect')">
            查看详情
          </button>
          <button
            class="quiet"
            aria-label="收起行动回执"
            @click="emit('close')"
          >
            收起
          </button></template
        >
        </template>
      </template>
    </div>
    <footer v-if="confirmationFooter" class="receipt-confirmation">
      <p v-if="milestone?.kind === 'golden' && receipt.next" class="receipt-next">{{ receipt.next }}</p>
      <div v-if="earnedRelic" class="first-relic-actions">
        <button type="button" class="primary" @click="emit('prove')">装配并试锋</button>
        <button type="button" class="secondary" @click="emit('wear')">当场装配{{ earnedRelic.name }}</button>
        <button type="button" class="secondary" @click="emit('equip')">查看并装配{{ earnedRelic.name }}</button>
        <button type="button" class="secondary" @click="emit('close')">暂不装配</button>
      </div>
      <div v-else-if="isAdvancement" class="advancement-actions">
        <button class="primary full" @click="emit('close')">收功起身 · 继续</button>
        <button v-if="receipt.advancement?.moment.realm === 0 && receipt.advancement.moment.stage === 1"
          class="secondary full" @click="emit('trail')">去山道看历练<template v-if="receipt.advancement.orbitLesson"> · {{ receipt.advancement.orbitLesson }}</template></button>
        <button v-else-if="journeyLabel" class="secondary full" @click="emit('trail')">{{ journeyLabel }}</button>
        <button v-if="receipt.chroniclePouch" class="secondary full" @click="emit('equip')">翻看青线药囊</button>
      </div>
      <button v-else class="primary full" @click="emit('close')">{{ continueCaption }}</button>
    </footer>
  </section>
</template>

<style>
.action-feedback.expanded.has-confirmation-footer {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.has-confirmation-footer > :is(.retreat-stage, .milestone-stage),
.receipt-confirmation { flex: none; }
.has-confirmation-footer > .receipt-body { min-height: 0; overflow: auto; }
.first-relic-actions { display:flex; flex-wrap:wrap; gap:6px; }
.first-relic-actions button { flex:1 0 auto; margin:0; padding-inline:8px; }
.receipt-confirmation { margin-top: 0; padding: 10px 24px 16px; border-top: 1px solid #789b855e; }
.receipt-confirmation > button.primary.full {
  font-size: max(18px, var(--scene-panel-text, 16px));
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: .04em;
  min-height: 46px;
  height: auto;
  padding: 9px 14px;
  white-space: normal;
  overflow-wrap: anywhere;
}
.receipt-confirmation .receipt-next { margin: 0 0 8px; padding: 0 0 0 10px; }
.breakthrough-power { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0; padding: 10px; color: #eee3c6; background: #142f2c; border-block: 1px solid #a68b55; }
.breakthrough-power > div { flex: 1 1 110px; text-align: center; }
.breakthrough-power dt { font-size: 14px; }
.breakthrough-power dd { margin: 4px 0 0; font-variant-numeric: tabular-nums; white-space: nowrap; }
.action-feedback.expanded.has-confirmation-footer .breakthrough-power :is(dt,dd) { color: #eee3c6; }
.action-feedback.expanded.has-confirmation-footer .breakthrough-power strong { font-size: 20px; color: #ffdb84; }
.action-feedback.expanded:has(.escort-passage) { width: min(760px,100%); }
.action-feedback.expanded:has(.escort-passage) .receipt-body { padding: 14px 24px 4px; }
.action-feedback.expanded:has(.escort-passage) .receipt-changes { margin: 4px 0; display: flex; flex-wrap: wrap; gap: 4px 18px; }
.action-feedback.expanded:has(.escort-passage) .receipt-changes li { display: flex; gap: 8px; padding: 4px 0; }
.action-feedback.expanded:has(.escort-passage) .receipt-changes span { color: #53462f; }
.escort-result { font-size:16px; line-height:1.7; margin:8px 0; }
.proof-reply { margin: 8px 0; padding-inline-start: 12px; border-inline-start: 2px solid #a98a55; font-size: 14px; line-height: 1.65; }
@media (max-height: 750px) {
  .has-confirmation-footer:is([data-milestone="golden"],[data-milestone="foundation"]) > .milestone-stage { height: 166px; }
  .has-confirmation-footer:is([data-milestone="golden"],[data-milestone="foundation"]) > .receipt-body { padding: 14px 24px 10px; }
}
.action-feedback.expanded.advancing{width:min(860px,100%)}
.advancing .receipt-body{padding:12px 24px}
.advancing .receipt-body :is(.receipt-next, .receipt-note, .receipt-time, .advancement-details) {margin:5px 0;line-height:1.5}
.advancing .advancement-stage { flex: none; }
@media (max-height:600px) {
  .advancing .advancement-stage { min-height:0; height:50dvh; overflow:auto; }
}
.advancement-details{font-size:12px;color:#bdcdbf;margin:12px 0}.advancement-details summary{cursor:pointer}
.advancing .receipt-body h2{font-size:22px;margin:6px 0 10px}
.advancing .receipt-next{margin:10px 0}
.advancing .receipt-confirmation{margin:0;font-size:15px;letter-spacing:normal}
.qi-limit p { margin: 6px 0; }
.qi-limit strong, .qi-limit .raised { color: #f7d58c; }
.qi-limit strong { display:inline-block; margin-left:6px; font-size:1.16em; font-variant-numeric:tabular-nums; }
.limit-cost { display:flex; gap: 5px 14px; flex-wrap:wrap; }
.qi-limit button { margin: 6px 8px 0 0; }
@media (prefers-reduced-motion: no-preference) {
  .qi-limit strong { animation: reveal-limit .65s ease-out; }
  @keyframes reveal-limit { from { transform:translateY(6px); opacity:.4; } }
}
.advancement-actions{width:100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px}
.advancement-actions button{margin:0}
.life-gain { color:#f5d692; letter-spacing:.12em; font-size:1.12em; }
.foundation-reflection{margin:10px 0;padding:4px 12px;border-inline-start:2px solid #bca274;text-align:start}
.foundation-reflection p{margin:0;line-height:1.6}
.advancing .ritual-caption{min-height:0;letter-spacing:1px}
.advancing .ritual-track{margin:14px 0}
.advancing .receipt-body > .eyebrow{display:none}
.advancing .receipt-body > h2{
  position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;
}

.action-feedback.expanded.cinematic.playing{position:relative;width:min(1200px,calc(100vw - 40px));height:min(760px,calc(100dvh - 40px));overflow:hidden;border-radius:4px}
.action-feedback.expanded.cinematic.playing:has(> .ferry-chamber){height:min(540px,calc(100dvh - 40px))}
.cinematic.playing .milestone-stage{position:absolute;inset:0;height:100%}
.cinematic.playing .milestone-stage .traveler{width:22%;height:52%;bottom:25%}
.cinematic.playing .milestone-stage .companion{width:22%;height:52%;bottom:25%}
.cinematic.playing .milestone-stage .guest{height:38%;bottom:28%}
.cinematic.playing .milestone-stage .ground-shadow,.cinematic.playing .milestone-stage .breath-ring{bottom:24%}
.cinematic.playing .receipt-body{position:absolute;bottom:0;left:0;right:0;text-align:center;background:linear-gradient(transparent,#0b1c1af5 25%);padding:36px 24px 16px}
.cinematic.playing .receipt-body .eyebrow,.cinematic.playing .ritual-track{display:none}
.cinematic.playing .receipt-body h2{font-size:clamp(22px,3vw,32px);margin:0 0 8px}
.cinematic.playing .receipt-body .ritual-caption{margin:8px auto;max-width:760px}
.cinematic.playing .receipt-body .full{width:auto;min-width:220px;margin:4px auto}
.cinematic.playing .receipt-body .muted{display:block}
.champion-gains{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 16px;margin:8px auto;padding:0;list-style:none;color:#f2d798;font-variant-numeric:tabular-nums}

.feedback-layer {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #05100de8;
  backdrop-filter: blur(9px);
}
/* The finished receipt sits on paper. The workshop uses a dark wood panel. */
.feedback-layer .action-feedback .earned-item {
  background:linear-gradient(105deg,#f0e1b7,#b7ca9d3b);
  border-color:#b69457; border-left-color:#497452;
}
.feedback-layer .action-feedback .earned-item .result,
.feedback-layer .action-feedback:not(.playing) .receipt-changes li span { color:#5a4123; }
.feedback-layer .action-feedback:not(.playing) .receipt-changes li {
  background: #81552a0a;
  border-color: #81552a35;
}
.feedback-layer .action-feedback:not(.playing) .receipt-changes li.gain { background: #38674012; }
@media (min-width: 901px) and (max-height: 840px) {
  .feedback-layer .action-feedback:not(.playing):has(.reply-person) {
    .receipt-body { padding: 18px 24px; }
    .reply-person { padding: 6px 0; }
    .reply-person img { width: 62px; height: 84px; }
    .relationship-change { padding: 6px 10px; }
    .receipt-changes { margin: 10px 0; }
    .receipt-changes:has(li:only-child) { grid-template-columns: 1fr; }
    .receipt-changes li:only-child { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
  }
}
.action-feedback {
  --feedback-accent: #b8d9cb;
  border: 1px solid #789b855e;
  background: #12241f;
  color: #e8eee6;
  box-shadow: 0 12px 50px #0007;
  border-radius: 14px;
  overflow: hidden;
}
.action-feedback.expanded {
  min-height: 0;
  width: min(580px, 100%);
  max-height: calc(100dvh - 40px);
  overflow: auto;
  animation: receipt-enter 0.28s ease-out;
}
.action-feedback[data-tone="success"] {
  --feedback-accent: #edcc82;
}
.action-feedback[data-tone="warning"] {
  --feedback-accent: #e8a58d;
}
.receipt-body {
  padding: 24px;
}
.reply-person {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px 0;
}
.reply-person img {
  width: 76px;
  height: 104px;
  object-fit: cover;
  object-position: top;
  border-radius: 8px;
}
.reply-person strong {
  color: #e6d3a3;
}
.reply-person p {
  margin: 8px 0 0;
  line-height: 1.85;
  font-size: 15px;
}
.relationship-change {
  background: #a9c5aa12;
  padding: 10px 12px;
  color: #cbe0cb;
  font-size: 14px;
  border-radius: 6px;
}
.action-feedback h2 {
  font-size: 25px;
  color: var(--feedback-accent);
  margin: 10px 0 16px;
}
.action-feedback .eyebrow {
  color: #a5bdaf;
}
.action-feedback .muted {
  color: #b1c1b9;
}
.ritual-sky {
  height: 160px;
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  background:
    radial-gradient(ellipse at center, #c5a66030, transparent 65%),
    linear-gradient(#07151099, #12241f),
    url("/scenes/moon-terrace.png") center 45% / cover;
}
.ritual-orbit {
  position: absolute;
  width: 125px;
  height: 125px;
  border: 1px solid var(--feedback-accent);
  border-radius: 50%;
  box-shadow: 0 0 25px #ddbc6c22;
  transform: rotateX(45deg) rotateZ(20deg);
}
.ritual-orbit.inner {
  width: 95px;
  height: 95px;
  transform: rotateX(-35deg) rotateZ(-20deg);
  border-style: dashed;
}
.ritual-seal {
  font: 48px serif;
  color: var(--feedback-accent);
  text-shadow: 0 0 24px var(--feedback-accent);
}
.playing .ritual-orbit {
  animation: ritual-spin 2s linear infinite;
}
.playing .ritual-orbit.inner {
  animation-direction: reverse;
}
.playing .ritual-seal {
  animation: ritual-breathe 1.2s ease-in-out infinite alternate;
}
[data-ritual="refine"] .ritual-sky {
  background:
    radial-gradient(ellipse at 50% 90%, #b96b275e, transparent 65%), #17211d;
}
[data-ritual="refine"] .ritual-seal {
  border: 2px solid #dcad69;
  border-radius: 18% 18% 45% 45%;
  padding: 8px 24px;
  font-size: 38px;
}
.ritual-spark {
  position: absolute;
  width: 4px;
  height: 4px;
  background: #f4d999;
  border-radius: 50%;
  left: 35%;
  top: 70%;
  box-shadow: 0 0 12px #f7df8b;
}
.two {
  left: 63%;
  top: 60%;
}
.three {
  left: 48%;
  top: 35%;
}
.playing .ritual-spark {
  animation: ritual-rise 1.3s ease-out infinite;
}
.playing .two {
  animation-delay: 0.4s;
}
.playing .three {
  animation-delay: 0.7s;
}
.action-feedback[data-tone="warning"] .ritual-sky {
  background: radial-gradient(ellipse, #7b3a3144, transparent 75%), #141b1c;
}
.action-feedback[data-tone="success"] .ritual-seal {
  animation: receipt-enter 0.5s ease-out;
}
.action-feedback[data-tone="success"] .ritual-orbit {
  animation: ritual-bloom 0.8s ease-out;
}
.action-feedback[data-tone="warning"] .ritual-seal {
  animation: ritual-recoil 0.45s ease-out;
}
.action-feedback[data-tone="warning"] .ritual-orbit {
  border-style: dashed;
  opacity: 0.5;
}
.receipt-changes {
  list-style: none;
  margin: 16px 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
@media (min-width: 601px) {
  .action-feedback.expanded[data-milestone="golden"] .receipt-changes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.action-feedback.expanded[data-milestone="golden"] .receipt-changes li span {
  color: #53462f;
}
.receipt-changes li {
  padding: 10px 12px;
  background: #ffffff08;
  border: 1px solid #ffffff0e;
  border-radius: 8px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 5px;
  color: #e7ad97;
}
.receipt-changes li.gain {
  color: #b9dbb8;
}
.receipt-changes li span {
  color: #d6e0d7;
  font-size: 13px;
}
.receipt-changes small {
  grid-column: 1/-1;
  color: #aebfb4;
  font-size: 12px;
}
.receipt-cost,
.receipt-time {
  font-size: 13px;
  color: #b1c1b9;
  line-height: 1.7;
}
.receipt-note {
  font-size: 14px;
  line-height: 1.8;
  color: #d8dfd5;
}
.receipt-next {
  border-left: 2px solid var(--feedback-accent);
  padding: 8px 12px;
  background: #ffffff06;
  font-size: 14px;
  line-height: 1.7;
}
.ritual-caption {
  min-height: 3.6em;
  line-height: 1.8;
  animation: receipt-enter 0.25s ease-out;
  color: #c2d4c9;
  letter-spacing: 3px;
}
.ritual-track {
  height: 2px;
  background: #ffffff12;
  margin: 28px 0;
}
.ritual-track i {
  display: block;
  height: 100%;
  background: #dec181;
  animation: ritual-progress var(--process-duration, 1400ms) linear forwards;
}
.playing .receipt-body > small {
  display: block;
  text-align: center;
  margin-top: 12px;
}
.receipt-dock {
  position: fixed;
  right: 20px;
  bottom: 20px;
  width: min(370px, calc(100vw - 32px));
  z-index: 45;
  pointer-events: none;
}
@media (min-width: 601px) and (max-width: 900px) {
  body:has(:is(.golden-core, .golden-story, .cave-stage, [data-stage="golden-artifact"], [data-stage="nascent-soul"], [data-stage="relic-cache"]) .narrative-inspector, .narrative-inspector .preparation, .cultivation-panel):not(:has(.after-world.voyage)) .receipt-dock {
    top: 52px;
    left: 12px;
    bottom: auto;
    width: min(340px, 50vw);
  }
  body:has(:is(.golden-core, .golden-story, .cave-stage, [data-stage="golden-artifact"], [data-stage="nascent-soul"], [data-stage="relic-cache"]) .narrative-inspector, .narrative-inspector .preparation, .cultivation-panel):not(:has(.after-world.voyage)) .receipt-dock :is(.receipt-brief, .receipt-time, .eyebrow) { display: none; }
}
@media (min-width: 601px) {
  body:has(.learning-scene, .market-map .market-departure, .pass-cart .narrative-inspector) .receipt-dock {
    left: 16px;
    right: auto;
    bottom: 76px;
    width: min(330px, 31vw);
  }
  /* Keep both the teacher and the manuals clickable during the admission receipt. */
  body:has(.learning-scene [data-hotspot="book"]) .receipt-dock {
    left: clamp(16px, calc(100vw - 970px), 23vw);
    bottom: auto;
    top: 78px;
    width: min(430px, 37vw);
    .receipt-body { padding: 6px 14px; display: grid; grid-template-columns: 1fr auto auto; align-items: center; }
    .quiet { grid-row: 1; }
    .receipt-inspect { grid-column: 2; }
    .quiet:last-child { grid-column: 3; }
    .receipt-changes, .discovery-chips { grid-column: 1 / -1; margin: 4px 0; }
    .receipt-changes li { display: flex; gap: 10px; }
  }
  body:has(.learning-scene [data-hotspot="book"]) .receipt-dock :is(.receipt-brief, .eyebrow) { display:none; }
  .receipt-dock:has([data-storage-work]) { bottom: 72px; }
  body:has(.after-world.voyage) .receipt-dock,
  .receipt-dock:has([data-multi-month-retreat]) { left: 20px; right: auto; bottom: 70px; }
}
@media (min-width: 901px) {
  body:has(:is(.golden-core, .golden-story, .cave-stage, [data-stage="golden-artifact"], [data-stage="nascent-soul"], [data-stage="relic-cache"]) .narrative-inspector, .narrative-inspector .preparation, .cultivation-panel):not(:has(.after-world.voyage)) .receipt-dock { left: 20px; right: auto; bottom: 70px; }
  body:has(.outer-sea :is(.inner-vault-review, .tide-survey)) .receipt-dock {
    top: 78px;
    left: 20px;
    right: auto;
    bottom: auto;
  }
  body:has(.outer-sea .tide-survey) .receipt-dock :is(.eyebrow, .receipt-brief) { display: none; }
  body:has(.after-world.voyage) .receipt-dock {
    left: 50%;
    top: 4px;
    bottom: auto;
    width: min(360px, 34vw);
    transform: translateX(-50%);
    .receipt-body {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      column-gap: 6px;
      padding: 5px 12px;
    }
    .eyebrow { display: none; }
    h2, .receipt-time, .receipt-brief { margin: 0; }
    h2 { grid-area: 1 / 1; font-size: 16px; }
    .quiet { min-height: 32px; }
    .receipt-brief { -webkit-line-clamp: 1; }
    .receipt-inspect { grid-area: 1 / 2; }
    button[aria-label="收起行动回执"] { grid-area: 1 / 3; }
    .receipt-time, .receipt-brief, .receipt-changes { grid-column: 1 / -1; }
  }
  body:has(.foundation-panel .conversation-actions, .practice-object:is(.copy, .watch, .herbs, .herb, .alchemy)) .receipt-dock {
    top: 62px;
    bottom: auto;
    .action-feedback { max-height: 18dvh; }
    .receipt-body:has(.receipt-changes) {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 4px;
      padding: 6px 12px;
      > .eyebrow, .receipt-brief { display: none; }
      h2 { grid-area: 1 / 1; margin: 0; font-size: 16px; }
      .receipt-inspect { grid-area: 1 / 2; }
      button[aria-label="收起行动回执"] { grid-area: 1 / 3; }
      .receipt-time { grid-area: 2 / 1; margin: 0; }
      .receipt-changes { grid-column: 1 / -1; display: flex; flex-wrap: wrap; margin: 0; }
      .receipt-changes li { display: flex; gap: 6px; padding: 2px 6px; }
    }
  }
}
.receipt-dock [data-multi-month-retreat] .receipt-brief { display: none; }
.receipt-dock .action-feedback {
  pointer-events: auto;
  max-height: 40dvh;
  overflow: auto;
  animation: receipt-enter 0.22s ease-out;
}
.receipt-dock .receipt-body {
  padding: 14px 18px;
}
.receipt-dock h2 {
  font-size: 18px;
  margin: 6px 0;
}
.receipt-dock .receipt-changes {
  margin: 10px 0;
  gap: 5px;
}
.receipt-dock .receipt-changes li {
  padding: 6px 9px;
}
.receipt-dock .receipt-changes small {
  display: none;
}
.receipt-dock .receipt-brief {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.receipt-brief {
  font-size: 13px;
  line-height: 1.6;
  margin: 8px 0;
}
.receipt-dock .quiet {
  min-height: 44px;
  color: #c5d8cb;
}
.saving-pulse {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 150;
  padding: 12px 20px;
  border-radius: 24px;
  background: #21382f;
  color: #f1e3bf;
  border: 1px solid #baad7477;
}
@keyframes ritual-spin {
  to {
    transform: rotateX(45deg) rotateZ(380deg);
  }
}
@keyframes ritual-bloom {
  from {
    opacity: 0;
    scale: 0.65;
    box-shadow: 0 0 50px #f7df8b88;
  }
  to {
    opacity: 1;
    scale: 1;
  }
}
@keyframes ritual-recoil {
  25% {
    transform: translateX(-5px);
  }
  60% {
    transform: translateX(4px);
  }
  to {
    transform: translateX(0);
  }
}
@keyframes ritual-breathe {
  to {
    opacity: 0.6;
    transform: scale(0.9);
  }
}
@keyframes ritual-rise {
  to {
    transform: translateY(-75px);
    opacity: 0;
  }
}
@keyframes ritual-progress {
  from {
    width: 0;
  }
  to {
    width: 100%;
  }
}
@keyframes receipt-enter {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 600px) {
  .feedback-layer {
    padding: 12px;
  }
  .action-feedback.expanded {
    max-height: calc(100dvh - 24px);
  }
  .receipt-body {
    padding: 18px;
  }
  .ritual-sky {
    height: 130px;
  }
  .receipt-dock {
    right: 12px;
    top: 58px;
    bottom: auto;
    width: calc(100vw - 24px);
  }
  .receipt-dock .receipt-body {
    padding: 10px 12px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 4px 8px;
    align-items: center;
  }
  .receipt-dock .receipt-body > .eyebrow,
  .receipt-dock .receipt-brief,
  .receipt-dock .receipt-time,
  .receipt-dock .discovery-chips {
    display: none;
  }
  .receipt-dock .action-feedback[data-multi-month-retreat] .receipt-time {
    display: block;
    grid-column: 1 / -1;
    grid-row: 3;
    margin: 0;
  }
  .receipt-dock .receipt-changes {
    grid-row: 2;
    grid-column: 1/-1;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin: 0;
  }
  .receipt-dock .receipt-changes li {
    display: flex;
    gap: 6px;
    padding: 3px 6px;
  }
  .receipt-dock .receipt-body h2 {
    grid-column: 1;
    font-size: 15px;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .receipt-dock .quiet {
    padding: 4px;
    min-height: 44px;
    margin: 0;
    font-size: 12px;
  }
  .receipt-dock .receipt-inspect {
    grid-column: 2;
    grid-row: 1;
  }
  .receipt-dock button[aria-label] {
    grid-column: 3;
    grid-row: 1;
  }
  .action-feedback h2 {
    font-size: 22px;
  }
  .receipt-dock h2 {
    font-size: 17px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .action-feedback,
  .action-feedback * {
    animation: none !important;
    transition: none !important;
  }
}
@media (min-width: 901px) {
  body:has(.qi-stage .preparation-field) .receipt-dock { width: min(15vw, 244px); left: 12px; right: auto; }
  body:has(.qi-stage .preparation-field) .receipt-dock .receipt-body { padding: 8px 10px; }
  body:has(.qi-stage .preparation-field) .receipt-dock :is(.receipt-brief, .eyebrow) { display: none; }
  body:has(.qi-stage .preparation-field) .receipt-dock h2 { font-size: 15px; }
}
</style>

<style scoped>
.task-completion { display:flex; gap:18px; align-items:center; padding:20px; margin:12px 0 18px; border:1px solid #bfa56880; border-radius:10px; background:linear-gradient(120deg,#a681342b,#15332b80); animation:receipt-enter .45s ease-out; }
.completion-seal { flex-shrink:0; display:grid; place-items:center; width:58px; height:58px; border:2px double #d6b46e; color:#f3d390; font-family:serif; font-size:32px; transform:rotate(-7deg); }
.expanded .completion-seal { color:#803d25; border-color:#924c31; }
.action-feedback.expanded .receipt-changes li.earned-prize { display:flex; align-items:center; gap:4px 8px; flex-wrap:wrap; border-left:2px solid #c2954f; background:#b49d6120; }
.action-feedback.expanded .receipt-changes .earned-prize small { flex-basis:100%; }
.task-completion p { min-width:0; margin:0; line-height:1.8; }
@media (prefers-reduced-motion:reduce) { .task-completion { animation:none; } }

.equipment-benefit { margin:8px 0 0;line-height:1.7;color:#f4dfa5;font-size:16px; }
.earned-equipment {padding:14px;background:#bda16b12;border:1px solid #bda16b66;border-radius:8px;animation:earned-reveal .45s ease-out both}
@keyframes earned-reveal {from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.earned-equipment{animation:none}}
</style>

<style scoped>
.receipt-body>button{margin-top:10px;line-height:1.5;white-space:normal}.receipt-changes li{grid-template-columns:minmax(0,1fr);min-width:0}.receipt-changes strong{font-variant-numeric:tabular-nums;line-height:1.5;overflow-wrap:anywhere}.receipt-changes small{line-height:1.6;overflow-wrap:anywhere}.reply-person>div{min-width:0}.reply-person img{flex-shrink:0}.receipt-body summary{cursor:pointer;line-height:1.6}
</style>

<style scoped>
.action-feedback.expanded.harvesting.playing {position:fixed; inset:0; width:100%; max-height:none; border:0; border-radius:0; overflow:hidden;}
.harvesting.playing .receipt-body {position:absolute; bottom:3%; left:50%; transform:translateX(-50%); width:min(520px,85%); padding:14px 22px; background:#112c25ed; border:1px solid #9c966a; text-align:center;}
.harvesting.playing .receipt-body :is(.eyebrow,.ritual-track,.muted) {display:none;}
.harvesting.playing .ritual-caption {margin:6px 0;}
</style>

<style scoped>
.escort-delivery{display:flex;gap:16px;align-items:center;margin:8px 0 14px}.escort-delivery img{width:34%;max-width:150px;border-radius:4px}.escort-delivery figcaption{line-height:1.65}
</style>
