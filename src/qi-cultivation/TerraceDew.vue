<script setup lang="ts">
import { computed, ref } from "vue";
import type { State, Intent } from "../world";
import { terraceOpportunity, traces } from "../qi-journey/traces";
import { initiationError } from "../initiation/rules";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const open = ref(false);
const found = computed(() => props.game.qiJourney.traces?.find(t => t === "listen" || t === "gather"));
const choices = computed(() => (["listen", "gather"] as const).map(trace => {
  const action = `entry:${trace}` as const;
  return { action, label: traces[trace].action, reward: trace === "listen" ? "心得 +1" : "灵草 +2", error: initiationError(props.game, action) };
}));
</script>
<template>
  <div v-if="terraceOpportunity(game) || (open && found)" class="dew">
    <button v-if="!open" class="droplet" aria-label="石沿悬着的水珠" :disabled="busy" @click="open = true"><i /></button>
    <section v-else @keydown.esc.stop="open = false">
      <p v-if="found" role="status">{{ traces[found].result }}</p>
      <template v-else>
        <p>水珠映着半行气诀。它的影子底下，苔缝里露出两点嫩绿。水珠将落，只来得及取一处。</p>
        <button v-for="c in choices" :key="c.action" :disabled="busy || !!c.error" @click="emit('act', {type:'qiJourney', action:c.action})">{{ c.label }} · {{ c.error || c.reward }}</button>
      </template>
      <button @click="open = false">{{ found ? "收心" : "先不动它" }}</button>
    </section>
  </div>
</template>
<style scoped>
.dew { position:absolute; z-index:5; left:21%; bottom:32%; pointer-events:auto }
.droplet { display:grid; place-items:center; width:64px; height:64px; background:none; border:none; cursor:pointer }
.droplet i { width:17px; height:22px; border-radius:65% 65% 50% 50% / 80% 80% 40% 40%; background:radial-gradient(circle at 35% 29%,white 5%,#9ee3e8a6 25%,#377278bb 55%,#def7e7 90%); box-shadow:0 0 14px #ccfff7; animation:float-dew 3s ease-in-out infinite alternate }
@keyframes float-dew { to { transform:translateY(-12px) } }
@media(prefers-reduced-motion: reduce){ .droplet i {animation:none} }
.dew section { display:grid; gap:7px; max-width:min(324px,76vw); background:#102b24f5; border:1px solid #bc9a60; color:#fff0cd; padding:14px; line-height:1.6 }
.dew p { margin:0 }
.dew section button { background:#25453a; color:#f9edcf; border:1px solid #b49c70; padding:8px; cursor:pointer }
.dew section button:hover { background:#365d4f }
</style>
