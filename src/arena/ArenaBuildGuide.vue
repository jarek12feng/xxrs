<script setup lang="ts">
import { arenaBonuses as bonus, arenaSpring } from "../combat";
import { getEquipment } from "../equipment";
const sword = getEquipment("sword"), vial = getEquipment("vial");
</script>

<template>
  <details class="arena-builds">
    <summary>怎样调整功法与灵器？</summary>
    <p>听松剑经以破势出招时，基础伤害 +{{ bonus.blade.damage }}、来袭伤害 +{{ bonus.blade.incoming }}；击倒对手可免反击。归元息以识阵出招时，基础伤害 +{{ bonus.breath.damage }}、来袭伤害 −{{ bonus.breath.protection }}。照夜篇也能为识阵增加 {{ bonus.lantern }} 基础伤害，护身诀则使来袭伤害 −{{ bonus.guard }}。</p>
    <p>基础招式中，长春诀守息可回气至多 {{ arenaSpring.healing }}，实际回气才耗灵草 {{ arenaSpring.herbs }}。辨草录让任一基础招式额外回气 {{ bonus.herbRecovery }}，无草也生效。先承伤，站稳后才补回缺少的气势。</p>
    <p>主动术法按本招结算回气和用草。青木缚形以攻势换牵制，辨草录可助它减伤；灵瓶回流能恢复气势，辨草录可增强回复。两招一经施放就耗草。</p>
    <p>出战灵剑一阶基础伤害 +{{ sword.damage[1] }}、二阶 +{{ sword.damage[2] }}；出战灵瓶一阶护体 +{{ vial.armor[1] }}、二阶 +{{ vial.armor[2] }}。根骨与根基提高自身气势，根骨、神识、心得和剑意共同提高伤害。登台前可调整功法与灵器。</p>
  </details>
</template>
