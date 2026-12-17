<script setup lang="ts">
import { computed } from "vue";
import { gearPower } from "./gear-power";
import { bondGrowth } from "./combat-growth";
import { ascendants, rareRelics } from "../combat";
import type { State } from "../world";
const props = defineProps<{ game: State }>();
const power = computed(() => gearPower(props.game));
const high = computed(() => {
  const active = props.game.treasures.ascendant?.active;
  return active && ascendants[active];
});
const bond = computed(() => {
  const id = props.game.treasures.rare?.bonded;
  if (!id) return;
  const trial = bondGrowth(props.game, id);
  const changes = trial.rows.map(
    ({ label, before, after }) => label + (after > before ? " +" : " −") + Math.abs(after - before),
  );
  return rareRelics[id].name + " · " + (trial.tactic || "试招 " + trial.move + " · " + changes.join(" · "));
});
</script>
<template>
  <details class="gear-power">
    <summary>
      出战战力 · 伤害 {{ power.current.damage }}<span v-if="power.damage">（器物 +{{ power.damage }}）</span> · 护体
      {{ power.current.armor }}<span v-if="power.armor">（器物 +{{ power.armor }}）</span>
      <small v-if="high">{{ high.tier }} · {{ high.name }}　{{ high.art }} · {{ game.treasures.ascendant?.active === 'jade' ? '反击或辨影后转守' : '守势或辨影后反击' }}</small>
      <small v-if="bond">{{ bond }}</small>
    </summary>
    <p>
      {{
        power.names.join("、") || "未出战主器、辅器或法宝"
      }}。括号内为相较卸下全部器物的起手增量，含单器专精。刻纹与连招随出招结算。
    </p>
    <p v-if="high">{{ high.hint }}</p>
    <p v-if="bond">灵契试招以带伤迎战妖兽为例，和同招未结契时对照。实际收益受来势、余血与击倒时机影响。</p>
  </details>
</template>
<style scoped>
.gear-power {
  margin: 6px 0;
  font-variant-numeric: tabular-nums;
}
summary {
  cursor: pointer;
  font-weight: bold;
}
small {
  display: block;
  margin: 4px 0 0 1.2em;
  color: #a9e1c8;
  font-weight: normal;
  font-size: 14px;
}
p {
  margin: 4px 0;
}
</style>
