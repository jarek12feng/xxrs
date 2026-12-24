<script setup lang="ts">
defineProps<{
  enabled: boolean;
  eligible: boolean;
  playing: boolean;
  notice: string;
}>();
defineEmits<{ toggle: [] }>();
</script>
<template>
  <section class="guide" aria-label="战斗帮助">
    <h3>战斗帮助</h3>
    <button type="button" :aria-pressed="enabled" @click="$emit('toggle')">
      炼气初、中期推演 · {{ enabled ? "开" : "关" }}
    </button>
    <p>
      看清来势后可查看本合伤害和承伤，悬停试招，右键或 P
      留招比较。炼气后期起收起推演。
    </p>
    <small v-if="playing && !eligible"
      >当前境界已过教学期。此项只影响炼气初、中期。</small
    >
    <p v-if="notice" role="status">{{ notice }}</p>
    <details>
      <summary>如何看招与变招</summary>
      <p>
        先看对手的脚步、兵器和气息。重压临身可卸力，露出空门可反击，虚影难辨可凝神。场上另有要护的人或物时，留意它的处境。
      </p>
      <p>
        同一招反复用，或两招交替失准，都可能被截。对手守住回招时，试着用第三种基础招变招，也可穿插主动功法。
      </p>
      <p>
        听松抢攻留意侧身，长春护身自疗须有灵草，归元可借来力反送。上一合可回看实际得失。自动斗法另按你的招序和用草上限行动。
      </p>
    </details>
  </section>
</template>
<style scoped>
.guide {
  margin-block: 1em;
  border-block: 1px solid #ad905955;
  padding-bottom: 1em;
}
.guide summary {
  cursor: pointer;
  color: #f5d797;
  padding-top: 0.5em;
}
.guide small {
  display: block;
  color: #f1cc88;
}
</style>
