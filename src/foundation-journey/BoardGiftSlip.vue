<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { boardGiftChoices } from "./view";
import type { JourneyAction } from "./state";

const props = defineProps<{game: State; busy: boolean; rank: string}>();
defineEmits<{claim: [action: Extract<JourneyAction, {kind:"rankGift"}>]}>();
const choices = computed(() => boardGiftChoices(props.game));
</script>

<template>
  <div class="rank-register">
    <div class="slip"><b>听松试剑榜</b><strong>{{ game.name }} · {{ rank }}</strong><i v-if="game.foundationJourney.growth.rankGift">领讫</i></div>
    <p v-if="game.foundationJourney.growth.rankGift">补给签压在账册里，名字旁已有记名执事的朱印。</p>
    <p v-else>执事翻到你入围前八那页，把药囊和装着盘缠的木匣推到案边：“登台的两瓶回春散已给你了。这是备下一场用的，你挑一份。”</p>
    <div v-for="option in choices" :key="option.action.reward" class="gift-choice">
      <button :disabled="busy || !!option.error" @click="$emit('claim', option.action)">{{ option.label }}</button>
      <small v-if="option.error">{{ option.error }}</small>
    </div>
  </div>
</template>

<style scoped>
.rank-register { display:grid; gap:.7rem; }
.slip { display:flex; flex-wrap:wrap; align-items:center; gap:.55rem 1rem; padding:.7rem .85rem; border-block:1px solid #ac976d; background:linear-gradient(105deg,#ddcfaa,#eee2c4 65%,#d4c295); color:#453921; }
.slip b { font-size:.8em; letter-spacing:.12em; }
.slip strong { font-family:serif; }
.slip i { margin-left:auto; border:2px solid #893e2e; padding:.05em .3em; color:#893e2e; font-style:normal; transform:rotate(-5deg); }
.rank-register p { margin:0; line-height:1.65; }
.gift-choice { display:grid; gap:.2rem; }
</style>
