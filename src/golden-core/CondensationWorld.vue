<script setup lang="ts">
import { computed, shallowRef, watch, onBeforeUnmount, onMounted } from 'vue';
import type { CombatSnapshot } from '../scene2d/combat/sequence';
import type { Move, CombatArt } from '../combat';
import { gardenRound } from './rules';
import { useBattleTempo } from '../scene2d/combat/battle-tempo';
import { observeActionEnvironment } from '../presentation/actor-action/environment';
import type { State } from '../world';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import { heroArt } from '../presentation/art';
import CombatField from '../scene2d/combat/CombatField.vue';
const props = defineProps<{game: State; lastMove?: Move; lastArt?: CombatArt; atFurnace?: boolean; atGarden?: boolean}>();
const emit = defineEmits<{ finishing: [active: boolean] }>();
const finish = shallowRef<CombatSnapshot | null>(null);
const tempo = useBattleTempo();
let timer: ReturnType<typeof setTimeout> | undefined;
let environment: ReturnType<typeof observeActionEnvironment> | undefined;
function clearFinish() { if (timer !== undefined) clearTimeout(timer); timer = undefined; if (finish.value) emit('finishing', false); finish.value = null; }
watch(() => props.game, (now, before) => {
  clearFinish();
  const d = before.goldenCore.duel;
  if (!d || now.goldenCore.duel || !props.lastMove || document.hidden || environment?.reduced()) return;
  const speed = tempo?.rate.value ?? 1;
  if (!speed) return;
  const result = gardenRound(before, props.lastMove, props.lastArt);
  if (!result) return;
  const {battle, outcome} = result;
  if (outcome === 'ongoing' || now.goldenCore.expedition !== (outcome === 'win' ? 'won' : 'idle')) return;
  emit('finishing', true);
  finish.value = {id:'condensation-garden',turn:battle.turn,player:battle.hp,enemy:battle.enemy,enemyMax:d.maxEnemy,playerMax:d.maxHp,enemyName:'守药石偶',enemyImage:'/art/characters/golem.webp',effect:props.lastMove};
  timer = setTimeout(clearFinish, 960 / speed);
});
onMounted(() => { environment = observeActionEnvironment(clearFinish); });
onBeforeUnmount(() => { clearFinish(); environment?.dispose(); });
const garden = computed(() => props.atGarden || ['path', 'won'].includes(props.game.goldenCore.expedition));
const snapshot = computed(() => {
  const d = props.game.goldenCore.duel;
  return d ? {id:'condensation-garden',turn:d.turn,player:d.hp,enemy:d.enemy,enemyMax:d.maxEnemy,playerMax:d.maxHp,enemyName:'守药石偶',enemyImage:'/art/characters/golem.webp',effect:d.effect} : finish.value;
});
</script>
<template>
  <div class="condensation-world" :class="{'in-garden': garden || snapshot}" aria-label="凝丹筹备人物现场">
    <CombatField array-target :art="lastArt" :equipment="game" :realm="game.realm" v-if="snapshot" @skip="clearFinish" :snapshot="snapshot" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" />
    <template v-else>
      <CharacterSprite class="preparation-hero" :character="heroArt(game.social.gender,game.realm)" :facing="atFurnace ? -1 : 1" :label="game.name" />
      <img v-if="garden && game.goldenCore.expedition === 'path'" class="garden-guardian" src="/art/characters/golem.webp" alt="守药石偶挡在药床前" />
    </template>
  </div>
</template>
<style scoped>
.condensation-world {position:absolute;inset:0 50% 0 0;pointer-events:none;}
.preparation-hero {position:absolute;left:78%;bottom:13%;height:38%;width:28%;}
.in-garden .preparation-hero {left:40%;}
.garden-guardian {position:absolute;right:2%;bottom:13%;height:38%;width:28%;object-fit:contain;transform:scaleX(-1);filter:drop-shadow(0 12px 8px #0007);}
.condensation-world :deep(.combat-field) {--combat-reach:40px;}
.condensation-world :deep(.combat-player),.condensation-world :deep(.combat-enemy) {bottom:13%;height:38%;width:28%;}
.condensation-world :deep(.combat-player) {left:40%;}
.condensation-world :deep(.combat-enemy) {right:2%;}
@media(max-width:900px) {.condensation-world{right:0;}.preparation-hero{left:22%;bottom:35%;}.garden-guardian{left:58%;right:auto;bottom:38%;}}
</style>
