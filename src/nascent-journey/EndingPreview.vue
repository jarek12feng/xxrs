<script setup lang="ts">
import { watchNotice } from "./gate-witness";
import { computed } from "vue";
import type { State } from "../world";
import { endingTrialPreview, pilotReady } from "./ending-trials";
import { pendingSiege } from "./ending-state";
import { fronts, spoils } from "./war/record";
import { learnedAtGate } from "./war/invitations";
import { canLeaveSeamMark } from "./breach";
import { daoForms } from "../golden-core/lineage";
import { techniques } from "../techniques/catalog";
import { combatArts } from "../combat";
import { equipmentCatalog } from "../equipment/catalog";

const props = defineProps<{game:State}>();
const preview = computed(()=>endingTrialPreview(props.game));
const base = computed(()=>preview.value.snapshot);
const gearNames = computed(()=>base.value.gear.map(id=>equipmentCatalog[id as keyof typeof equipmentCatalog].name).join("、") || "空手");
const names = ["裂界","护婴","定标"];
const war = computed(() => props.game.nascentJourney.war);
const trophies = computed(() => spoils(war.value).filter(k => k !== war.value?.ceded && k !== "valley").map(k => fronts[k].name));
const gains = (values:number[]) => values.map((score,i) => score > 0 ? names[i]+" +"+Number(score.toFixed(1)) : "").filter(Boolean).join(" · ");
const frontGains=computed(()=>gains(preview.value.bonus));
const weak = computed(()=>preview.value.conservative.indexOf(Math.min(...preview.value.conservative)));
const advice = computed(()=>{
  if (base.value.breach?.tied) return "副绳已经系妥。裂界时须腾一手守绳，定标失准时可循绳回岸。";
  if (canLeaveSeamMark(base.value)) return "主修已通达，根基也足以一手过门、一手留印。直接入门，读准云缝便能留一条回路。花一月系副绳则可在失手后循绳定标。";
  if (base.value.breach && base.value.breach.training<2) return "主修尚未通达，运功过缝时还腾不出一手留印。可回静室研修，或在旧闸先系一道副绳。";
  if (!base.value.backup) return "副路还没走过。可到旧闸熄掉主标，花一个月认路。万一定错了岸，还能循副绳回去。";
  if (!base.value.ward) return "你还缺一手护婴的本事。练过护神法，或炼成并戴上定神珠，婴影离身时就能稳住心神。";
  return ["裂界这一关最险。换一门主修功法或一件御器，再试试能否破开这道界压。","护婴这一关最险。入门后看清婴影和脚下的尘纹再收念。","定标这一关最险。回望标背，先辨清真岸和水中倒影。"][weak.value];
});
const gap = (value:number)=>value<0.1 ? "不足0.1" : value.toFixed(1);
const forecast = computed(()=>{
  const low = preview.value.conservative.map((score,i)=>score<55 ? names[i]+"差"+gap(55-score)+"分" : "").filter(Boolean);
  if (preview.value.average<70) low.push("均分差"+gap(70-preview.value.average)+"分");
  if (!low.length && base.value.projectAnchor) return base.value.projectAnchor==="mirror" ? "修为足以承压。过门时，须让炉图上的星位与门外实地相合。" : "修为足以承压。过门时，根标还要接上两岸的活水。";
  if (!low.length && base.value.tideWindow) return "修为足以承压。最后还须在真岸的水窗落标，断掉归线便会退回人间。";
  return low.length ? "稳守时"+low.join("，")+"。" : "照此稳守，三关各自的分数和均分都够过门。";
});
const sequence = computed(()=>base.value.sequence.map(step=>step.art?combatArts[step.art].name:({strike:"进击",guard:"守势",discern:"辨影"})[step.move]).join(" → "));
const commitments = computed(()=>{
  const pact=props.game.nascentJourney.ending.legacy.pact;
  if (pact==="together") return "已经约定两人各持归图同渡。";
  if (pact==="later") return "已约先后渡，在第一个能靠岸的渡头相候。";
  if (pact==="map") return "已约在人间留图，古渡为收信处。";
  return "此程由你自行叩门。";
});
const facts = computed(()=>[
  [base.value.pressure,"已试过界压"],[base.value.returnProof,"两岸返航"],
  [base.value.ward,"可用护婴手段"],[base.value.backup,"已验备用归路"],
] as const);
const dimensions = ["战力","根基","神识","准备"];
</script>
<template>
  <section class="knock-preview" aria-label="叩门前强弱与补法">
    <p class="forecast-caption">若三关都稳守<span>每关须达 55 · 均分须达 70</span></p>
    <div class="forecast">
      <div v-for="(score,index) in preview.conservative" :key="index" :class="{weak:index===weak}"><small>{{names[index]}}</small><b>{{score.toFixed(1)}}</b><i :style="{width:score+'%'}"/></div>
    </div>
    <p v-if="pendingSiege(war)">天门石台 · 三宗争渡尚未落定。此处暂按保住现有宝物推演。</p>
    <p v-if="frontGains">{{ learnedAtGate(war?.invitations?.inviteShen?.answer) ? "已计问法与争渡所得" : "已计争渡所得" }}　<b>{{frontGains}}</b></p>
    <p v-if="base.lineage">{{daoForms[base.lineage].name}}与主修同脉，稳守时已计 <b>{{gains(preview.lineage)}}</b>。</p>
    <p v-else-if="game.daoLineage">换回{{techniques[game.daoLineage.form].name}}可借{{daoForms[game.daoLineage.form].name}}过关。</p>
    <p v-if="base.knockRules===2">三关都须守住。失手后若放弃补救，该关分数减半，此生将退回人间传法。</p>
    <p>预计均分 <b>{{preview.average.toFixed(1)}}</b>。{{forecast}}</p>
    <slot />
    <p v-if="base.relic">本命器温养已足，三关中任选一次失手，可引器接应。</p>
    <p v-else-if="game.daoLineage?.practice?.relic">你已温养过本命器，须带上御器入门才能接应。</p>
    <p>{{advice}}</p>
    <p v-if="pilotReady(game)">背水道的引渡人已候在门外。裂界、护婴、定标，任一关失手可唤他接应一次。<template v-if="game.nascentJourney.gate.witness">旧闸当班的约定另算。</template></p>
    <details><summary>查看行装、过门准备和各关得分</summary>
      <div class="dimensions"><span v-for="(score,index) in [base.w,base.b,base.s,base.p]" :key="index">{{dimensions[index]}} <b>{{score.toFixed(1)}}</b></span></div>
      <p>根基 {{base.foundation}} · 有效神识 {{base.sense}} · 伤势 {{base.injury}} · 养神丹 {{base.medicine}}。</p>
      <p>{{sequence}}。试过三合，气势 {{base.hp}}，伤害 {{base.damage}}，净承伤 {{base.net}}。</p>
      <p v-if="game.nascentJourney.gate.witness">{{ watchNotice(game) }}</p>
      <p v-if="base.main">主修 {{techniques[base.main as keyof typeof techniques].name}}<template v-if="base.support"> · 辅修 {{techniques[base.support as keyof typeof techniques].name}}</template>。</p>
      <p>御器 {{gearNames}}。</p>
      <p v-if="trophies.length">随身重宝有{{trophies.join("、")}}。</p>
      <p v-if="war?.ceded">已让出{{fronts[war.ceded].name}}。</p>
      <p v-if="war?.siege==='broke'">封门阵已破，三关各多 2 分。</p>
      <p v-if="base.frontBonus">每关至多 100 分。舍去失标处时，这一关得不到争渡加分。</p>
      <p>{{commitments}}</p>
      <p v-if="base.guardPulse">护婴看裂界后的婴影和脚下。失手时可用随身养神丹，也可耗去掌印或副绳，这份接应只能用一次。</p>
      <p v-if="base.breach">归路实证只计入定标的准备分，裂界和护婴另看当场处置。</p>
      <p v-if="base.knockRules===2">若定标失手，归路已断、无人接应，余寿超过百年且还有飞升之机时，能折寿百年重定归标。</p>
      <p v-for="[met,label] in facts" :key="label">{{met?'已备':'尚缺'}} · {{label}}</p>
      <p>裂界看战力45%、根基20%、准备15%、处置20%；护婴看根基35%、神识25%、准备15%、处置25%；定标看神识40%、战力20%、准备20%、处置20%。</p>
    </details>
  </section>
</template>
<style scoped>
.knock-preview {display:grid;gap:7px;padding:0 0 8px;border-bottom:1px solid #c9b77950}
.knock-preview p {margin:0;color:#e1dece;font-size:13px;line-height:1.5}
.forecast-caption {display:flex;justify-content:space-between;align-items:center;gap:8px}.forecast-caption span {color:#c1c5b1;font-size:12px}
.forecast {display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.forecast div {display:flex;align-items:baseline;justify-content:space-between;position:relative;padding:4px 6px 7px;background:#e7e4cb12;overflow:hidden}.forecast b{color:#d4edcd;font-size:18px;font-variant-numeric:tabular-nums}.forecast i{position:absolute;left:0;bottom:0;height:2px;background:#89b6a8}.forecast .weak b{color:#edd9a4}.forecast .weak i{background:#ceb177}
.knock-preview summary{cursor:pointer;color:#e6ceb0;font-size:13px}.dimensions{display:flex;gap:8px;flex-wrap:wrap;font-size:13px;margin:8px 0}
</style>
