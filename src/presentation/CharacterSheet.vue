<script setup lang="ts">
import { standing } from "../recognition/standing";
import { canKeepSeal, sealPrice, sealResult, sealYears, sealTarget } from "../turning-point/borrow";
import GearPower from "../feedback/GearPower.vue";
import { computed } from "vue";
import { aptitudes, relics, techniques, type Intent, type State } from "../core";
import { origins } from "../origin";
import { qiOriginHints } from "../qi-journey/origin-tactics";
import { activeCombatScale, combatArts, knownCombatArts, type Move } from "../combat";
import { combatTraining, gameArtContext } from "../combat/game";
import { formatStones } from "../economy";
import { hasCultivationKit } from "../initiation/rules";
import { monthlyStudy } from "../preparation-rates";
import { senseLimit } from "../spirit";
import { cultivationProjection, formatLifeMonths, realmStageLabel, remainingLifeMonths } from "../progression";
import CultivationStatus from "../CultivationStatus.vue";
import InjuryImpact from "../InjuryImpact.vue";
import SpiritSummary from "../spirit/SpiritSummary.vue";
import HeroPortrait from "./HeroPortrait.vue";
import "./collection.css";

const props = defineProps<{ game: State; busy: boolean }>();
const nextGain = computed(() => {
  const plan = cultivationProjection(props.game, undefined, 1);
  if (!plan.batchMonths) return "当前无法继续吐纳";
  return plan.monthlyGain ? "下月吐纳 +" + plan.monthlyGain : "下月积累未满一点，进度保留";
});
const finds = computed(() => {
  const q = props.game.qiJourney;
  return [
    q.springFind && {liftRoot:"赤须参", traceEcho:"分流法", stoneKey:"钟纹石钥"}[q.springFind],
    q.vaultFind && {cutPin:"截流手", readSeal:"借岁阵图"}[q.vaultFind],
    props.game.secretPact.savedYe && "与叶照共渡逆流",
  ].filter(Boolean);
});
const training = computed(() => combatTraining(props.game));
const unit = computed(() => activeCombatScale(props.game));
const examples = computed(() => {
  const context = gameArtContext(props.game, { previous: "none", tell: "guard", opponent: "human" });
  const names: Record<Move, string[]> = { guard: [], strike: [], discern: [] };
  for (const id of knownCombatArts(context)) {
    const art = combatArts[id];
    names[art.move].push(art.name);
  }
  return names;
});
const emit = defineEmits<{ act: [intent: Intent]; open: [panel: "skills" | "inventory" | "equipment"] }>();
</script>

<template>
  <section class="profile">
    <div class="identity">
      <HeroPortrait :gender="game.social.gender" :realm="game.realm" :age="game.age" />
      <div>
        <strong>{{ game.name }}</strong> {{ hasCultivationKit(game) ? realmStageLabel(game) : '药乡来客' }} · {{ aptitudes[game.aptitude].name }} · 少时所长「{{ origins[game.path].name }}」
        <div v-if="game.social.gender==='male' && hasCultivationKit(game)">{{ standing(game).status }}</div>
        <CultivationStatus v-if="hasCultivationKit(game)" :game="game" />
      </div>
      <div class="lifetime">
        <b>剩余寿元 {{ formatLifeMonths(remainingLifeMonths(game)) }}</b>
        <small>年岁 / 寿元　{{ formatLifeMonths(game.age) }} / {{ formatLifeMonths(game.limit) }}</small>
      </div>
    </div>
    <nav v-if="hasCultivationKit(game)" aria-label="随身物品与功法">
      <button @click="emit('open', 'inventory')">
        {{ game.itemGrowth.ring ? '储物戒' : '储物袋' }}
        <small>灵石 {{ formatStones(game.stones) }}</small>
      </button>
      <button @click="emit('open', 'equipment')">
        装备 <small>{{ game.journey.equipped ? relics[game.journey.equipped].name : '未装备主器' }}</small>
      </button>
      <button @click="emit('open', 'skills')">
        功法 <small>{{ game.journey.main ? techniques[game.journey.main].name : '未选主修' }} · {{ game.journey.support ? techniques[game.journey.support].name : '未选辅修' }}</small>
      </button>
    </nav>
    <GearPower v-if="hasCultivationKit(game)" :game="game" />
    <details v-if="!game.realm && hasCultivationKit(game)" class="origin-training">
      <summary>{{ origins[game.path].name }} · 炼气历练的接招与门槛</summary>
      <p v-for="hint in qiOriginHints(game)" :key="hint">{{ hint }}</p>
      <p>淬脉泉、凝元内府及备关试炼可用，换主修仍然保留。</p>
    </details>
    <details v-if="game.qiJourney.springFind || game.qiJourney.vaultFind || game.secretPact.savedYe" class="origin-training">
      <summary>秘境所得 · {{ finds.join("、") }}</summary>
      <p v-if="game.qiJourney.springFind === 'liftRoot'">淬脉泉护住赤须参，寿限延长十五年。</p>
      <p v-if="game.qiJourney.springFind === 'traceEcho'">分流法可辨内府暗门。有效神识达 12，或悟性达 8 且心得达 3，便可同时牵绳救人与截剑。</p>
      <p v-if="game.qiJourney.springFind === 'stoneKey'">泉底取出的钟纹石钥，可在守台傀儡举臂时嵌入暗门。</p>
      <p v-if="game.qiJourney.vaultFind === 'cutPin'">截流手能截断贺崇的剑诀。若预先备下阵钉，还可同时救人。通过宗门护送考校并主修、研修听松剑经，凝元后至修为 300 前，吐纳增效七成半。</p>
      <template v-if="game.qiJourney.vaultFind === 'readSeal'">
        <p v-if="game.qiJourney.sealUse">借岁阵图已燃尽，{{ game.qiJourney.sealUse === 'seal:years' ? '折寿十二年' : '耗去失灵阵枢和九十六枚灵石' }}。</p>
        <p v-else-if="game.fieldPractice?.qi?.choice === 'retreat'">泉底回流已化入修为，阵图失效。</p>
        <p v-else-if="canKeepSeal(game)">凝元后可在洞府启阵。<template v-if="game.qiJourney.people.core">用失灵阵枢与 {{ sealPrice }} 灵石换 {{ sealResult(game, "seal:stones") - game.qi }} 修为，或</template>折寿 {{ sealYears }} 年换 {{ sealResult(game, "seal:years") - game.qi }} 修为，一月最多至 {{ sealTarget }}。与泉底收功二选一。</p>
        <p v-else>修为已过借岁阵所能助益之处。</p>
      </template>
      <p v-if="game.secretPact.savedYe">照玄遗府，叶照与你各执归绳一端，合力走过逆流。</p>
    </details>
    <div class="profile-columns">
      <section>
        <h3>根基与资质</h3>
        <dl>
          <div><dt>根骨</dt><dd>{{ game.root }}</dd><dd>{{ nextGain }}</dd></div>
          <div><dt>悟性</dt><dd>{{ game.wisdom }}</dd><dd>{{ game.study >= 4 ? "心得已满" : "下月研读 +" + Math.min(4 - game.study, monthlyStudy(game.wisdom)) + " 心得" }}</dd></div>
          <div><dt>心得</dt><dd>{{ game.study }} / 4</dd><dd>修行 {{ formatLifeMonths(game.month) }}</dd></div>
          <div><dt>根基</dt><dd>{{ game.foundation }}</dd><dt>剑意</dt><dd>{{ game.mastery }}</dd></div>
          <div><dt>灵草</dt><dd>{{ game.herbs }}</dd><dt>筑基丹</dt><dd>{{ game.pills }}</dd></div>
        </dl>
        <slot />
      </section>
      <section>
        <h3>调养 <b>{{ game.injury ? '伤势 ' + game.injury : '无伤' }}</b></h3>
        <InjuryImpact v-if="game.injury" compact show-details :game="game" :busy="busy" @act="emit('act', $event)" />
        <h3>神识与御器</h3>
        <SpiritSummary :game="game" :busy="busy" @act="emit('act', $event)" />
      </section>
    </div>
    <section v-if="hasCultivationKit(game)" class="art-training">
      <h3>主动招式</h3>
      <small>应对来势得当时生效。按本境交锋估算，平招和擂台试剑除外。</small>
      <div>
        <b>守势 · {{ examples.guard.join("、") || "未配守招" }}</b>
        <span>根骨 {{ game.root }} · {{ training.guard ? "最多减伤 " + training.guard * unit : "无额外减伤" }}</span>
      </div>
      <div>
        <b>反击 · {{ examples.strike.join("、") || "未配反击招" }}</b>
        <span>剑意 {{ training.mastery.value }} · 伤害 +{{ training.mastery.bonus * unit }}</span>
        <small>{{ training.mastery.next ? "练剑至 " + training.mastery.next + " 再增 " + unit : "剑意已满" }}</small>
      </div>
      <div>
        <b>辨影 · {{ examples.discern.join("、") || "未配辨影招" }}</b>
        <span>悟性 {{ game.wisdom }} · 伤害 +{{ training.discern * unit }}　心得 {{ training.study.value }} · 伤害 +{{ training.study.bonus * unit }}</span>
        <small v-if="training.study.next">研读至心得 {{ training.study.next }} 再增 {{ unit }}</small>
        <span>有效神识 {{ training.sense.value }} · 最多减伤 {{ training.sense.bonus * unit }}</span>
        <small v-if="training.sense.next">
          有效神识至 {{ training.sense.next }} 再减 {{ unit }}
          <template v-if="training.sense.next > senseLimit(game.realm, game.spirit)"> · 须先提升神识上限</template>
          <template v-else-if="training.sense.next <= game.sense"> · 可调息疗复识海</template>
        </small>
        <small v-else>辨影减伤已满</small>
      </div>
    </section>
  </section>
</template>

<style scoped>
.profile { color: #e8dec3; line-height: 1.55; font-variant-numeric: tabular-nums; }
.profile .identity {
  display: flex; gap: 16px; align-items: center; padding: 12px 18px;
  border-block: 1px solid #c3a36977;
  background: linear-gradient(90deg,#172b23ed,#182d24ad,#10251eeb), url("/scenes/moon-terrace.png") center 55% / cover;
}
.profile .hero-portrait { width: 68px; border-radius: 50%; }
.profile strong { color: #ffebbe; font-size: 1.45em; letter-spacing: .1em; margin-right: 10px; }
.lifetime { margin-left: auto; text-align: right; }
.profile small { display: block; font-size: .92em; color: #d5cfb8; }
.profile nav, .profile-columns { display: grid; gap: 12px; margin-top: 12px; }
.profile nav { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.modal .profile nav button { color: #f2d394; margin: 0; padding: 8px; background: #294537; }
.modal .profile nav button:hover { background: #3a5c49; border-color: #e4c383; }
.profile-columns { grid-template-columns: 1fr 1.15fr; gap: 24px; }
.modal .profile h3 { color: #ebcc90; font-size: 1.08em; margin: 0 0 8px; padding: 6px 0; border-bottom: 1px solid #bb9b5e70; }
.profile h3 b { font-size: .9em; float: right; color: #f6dfb8; }
.profile dl { margin: 0; }
.profile dl > div { display: grid; grid-template-columns: 4em 1fr 5em 1fr; padding: 8px; }
.profile dl > div:nth-child(odd) { background: #29423694; }
.profile dd { margin: 0; font-weight: 600; color: #f3daa7; }
.profile dd:nth-child(3) { grid-column: 3/-1; font-size: .92em; font-weight: normal; color: #bfdbc9; }
.profile .art-training { display: grid; grid-template-columns: 1fr 1fr 1.65fr; gap: 6px 12px; margin-top: 12px; }
.profile .art-training > h3, .art-training > small { grid-column: 1 / -1; margin: 0; }
.art-training div { padding: 6px 8px; color: #bfdbc9; }
.art-training div:nth-of-type(odd) { background: #29423694; }
.art-training b, .art-training span { display: block; }
.art-training b { color: #f3daa7; }
.profile :deep(.injury-impact button), .profile :deep(.spirit-summary button) { margin: 0; padding: 6px 10px; }
.profile :deep(.spirit-summary) { gap: 6px; }
@media (max-width: 780px) {
  .profile-columns, .profile nav, .profile .art-training { grid-template-columns: 1fr; }
  .profile .identity { flex-wrap: wrap; }
  .profile nav small { display: inline; margin-left: 8px; }
}
</style>
