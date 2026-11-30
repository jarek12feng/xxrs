<script setup lang="ts">
import { activeCombatScale } from "../combat";
import { computed } from "vue";
import type { State } from "../world";
import { itemArt } from "../presentation/art";
import { ferryAfterPassage, inheritanceUse, wellForms } from "./ferry-passage";
const props = defineProps<{ game: State; showPassage: boolean }>();
const journey = computed(() => props.game.foundationJourney);
const form = computed(() => journey.value.inheritance === "none" ? undefined : wellForms[journey.value.inheritance]);
const passage = computed(() => props.showPassage ? ferryAfterPassage(props.game) : undefined);
</script>
<template>
  <section class="ferry-record" aria-label="沉井所得与离渡记录">
    <template v-if="passage">
      <h3>{{ passage.title }}</h3>
      <p>{{ passage.scene }}</p>
      <small>{{ passage.note }}</small>
    </template>
    <template v-else-if="form">
      <div class="rubbing">
        <img :src="itemArt(journey.inheritance)" alt="" />
        <div><small>沉井拓本</small><h3>{{ form.name }}</h3></div>
      </div>
      <p>{{ inheritanceUse(game) }}</p>
    </template>
    <template v-else>
      <h3>井壁分了三道痕</h3>
      <p>长痕在断处接续，交痕将寒流一分为二，最细的一道绕着石心回转。你能从中推演一门至通达。</p>
      <small>配作主修后，对应一招伤害 +{{ 4 * activeCombatScale(game) }}、承伤 −{{ 2 * activeCombatScale(game) }}。</small>
    </template>
    <small v-if="form && passage">随身拓本 · {{ form.name }}</small>
    <small v-if="form && journey.won.includes('application')">试法阵已走通，灵元能自行接续一周天。</small>
  </section>
</template>
<style scoped>
.ferry-record { margin:0 0 12px; padding:14px 16px; border-inline-start:3px double #90774c; background:linear-gradient(106deg,#e2d4b3,#eee4cc 75%,#dfd3b6); color:#302e24; }
.ferry-record h3,.ferry-record p,.ferry-record small { color:inherit; }
.ferry-record h3 { margin:0; font:600 1.15em/1.45 "Songti SC",serif; }
.ferry-record p { margin:.45em 0; line-height:1.65; }
.ferry-record small { display:block; color:#64523b; }
.rubbing { display:flex; align-items:center; gap:10px; }
.rubbing img { width:43px; height:48px; object-fit:contain; }
</style>
