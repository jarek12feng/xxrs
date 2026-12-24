<script setup lang="ts">
import SceneNotes from "../presentation/SceneNotes.vue";
import { useId } from "vue";
import { impactText, type GearImpact } from "./gear-impact";
const group = useId();
defineProps<{ gear: GearImpact; label: string }>();
</script>
<template>
  <SceneNotes class="gear-report" :group="group" :label="label+' · 比徒手'">
    <p>与徒手相比，{{ impactText(gear.total) }}。</p>
    <p v-if="gear.reforge">{{ gear.reforge.name }} · 第二合与同招未重炼时相比，{{ impactText(gear.reforge.delta) }}。已计入战果。</p>
    <p v-if="gear.high">单独收起{{ gear.high.name }}作对照，本场携带它使{{ impactText(gear.high.delta) }}。各件对照不累加。</p>
    <p v-if="gear.bond">
      {{ gear.bond.name }}与同招未结契时相比，{{ impactText(gear.bond.delta) }}。已计入上方战果。
    </p>
    <p>
      出战{{
        [...gear.names, gear.pact].filter(Boolean).join("、") || "灵契"
      }}。逐合从当时的局面卸下全部器物和灵契，无法施展的招式换成同向基础招，再合计差值。
    </p>
  </SceneNotes>
</template>
<style scoped>
p {
  font-size: var(--scene-panel-text,16px);
  line-height: 1.45;
  margin: 4px 0;
}
</style>
