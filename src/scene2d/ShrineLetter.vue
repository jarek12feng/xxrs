<script setup lang="ts">
import { ref } from "vue";

// The old cut is exposed by the saved lamp action. Moving the light only changes the view.
const props = defineProps<{ rubbing?: boolean }>();
const angled = ref(false);
</script>

<template>
  <component :is="rubbing ? 'span' : 'button'" class="wall-letter"
    :class="{ rubbing, lit: rubbing || angled }" :aria-pressed="rubbing ? undefined : angled"
    @click="!props.rubbing && (angled = !angled)">
    <svg viewBox="0 0 70 62" aria-hidden="true">
      <path class="faint" d="M32 6q9 2 7 7l-3 35-4 1q1-28 0-43M11 23q8 0 7 7l-1 18 38-3 2 4-39 4-5 3-3-6q3-7 1-27"/>
      <path d="M49 19q8 0 8 6l5 27-4 6-3-7q-2-18-6-32"/>
    </svg>
    <span v-if="!rubbing">{{ angled ? '「山」。末笔往右一歪，险些落到石缝外头。' : '灰底下还有一笔。移灯往下照' }}</span>
  </component>
</template>

<style scoped>
.wall-letter { display:flex; align-items:center; gap:12px; }
button.wall-letter { width:100%; text-align:left; color:#faeac8; padding:5px 12px; border:1px solid #a68b5b; background:radial-gradient(ellipse 85px 60px at 0 0,#9c7945,transparent),#34342d; }
button.wall-letter.lit { background:radial-gradient(ellipse 100px 60px at 40px 55%,#ecce90,#806542 54%,transparent),#34342d; }
svg { flex:none; width:52px; fill:#ebce9b; filter:drop-shadow(0 1px 0 #160e04); }
.faint { opacity:.05; }
.lit .faint { opacity:1; }
.lit svg { fill:#392f22; filter:drop-shadow(0 1px 0 #f6dcab); }
.rubbing { float:right; margin-left:8px; }
@media (prefers-reduced-motion:no-preference) {
  .faint { transition:opacity .45s; }
}
</style>
