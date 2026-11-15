<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import { actorAppearance, heroWalkSheet, type CharacterId, type Pose } from '../presentation/art';
import type { Point } from './navigation';
const props = withDefaults(defineProps<{
  character: CharacterId; label: string; position: Point; moving: boolean; frame: number; facing: number;
  pose?: Pose; sheet?: string;
}>(), { pose:'idle' });
const emit = defineEmits<{ ready:[available:boolean] }>();
// Shared outfit selection overrides obsolete scene-local male sheets.
const walkSheet = computed(() => props.character.startsWith('hero-') ? heroWalkSheet(props.character) : props.sheet);
const loaded=ref(false), failed=ref(false);
watch(walkSheet, () => { loaded.value=false; failed.value=false; emit('ready',false); });
const sprite = computed(() => ({ transform:`translate(${-((props.frame % 4) * 25)}%,${-Math.floor(props.frame / 4) * 50}%)` }));
</script>
<template>
  <div class="walking-actor" :data-facing="facing" :data-moving="!!walkSheet && moving && loaded && !failed" :style="{left:position.x+'%',top:position.y+'%'}">
    <div class="walk-crop" v-if="walkSheet" v-show="moving && loaded && !failed" :style="{transform:`scaleX(${actorAppearance(character, pose, facing, true).flipX ? -1 : 1})`}" role="img" :aria-label="label + '行走'">
      <img :src="walkSheet" :style="sprite" alt="" @load="loaded=true; emit('ready',true)" @error="failed=true; emit('ready',false)" />
    </div>
    <CharacterSprite v-if="!walkSheet || !moving || !loaded || failed" :character="character" :pose="pose" :facing="facing" :label="label" />
  </div>
</template>
<style scoped>
.walking-actor { position:absolute; width:195px; height:260px; transform:translate(-50%,-100%); pointer-events:none; filter:drop-shadow(0 10px 8px #0008); }
.walk-crop { position:absolute; inset:0; overflow:hidden; }
.walk-crop img { position:absolute; left:0; top:0; width:400%; height:200%; max-width:none; object-fit:fill; }
@media(max-width:900px) { .walking-actor { width:143px; height:190px; } }
</style>
