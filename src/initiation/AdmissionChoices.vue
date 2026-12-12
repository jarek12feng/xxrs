<script setup lang="ts">
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { initiationError, joinError, hasCultivationKit, starterReward, type InitiationAction } from './rules';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent]}>();
const n=computed(()=>props.game.qiJourney.narrative.initiation);
const action=computed<InitiationAction>(()=>({none:'entry:seek',deferred:'entry:seek',seeking:'entry:review',recommended:'entry:terms',pledged:'entry:terms'})[n.value.admission] as InitiationAction);
const label=computed(()=>({none:'拿出引荐纸，说明求学之意',deferred:'再来求学，重议拜师',seeking:'请执事评议亲历',recommended:'听取门规与弟子职责',pledged:''})[n.value.admission]);
</script>
<template>
  <section v-if="game.journey.branch === 'none'" aria-label="药坪求学与引荐">
    <p v-if="n.admission === 'none' && !hasCultivationKit(game)" class="rescue-memory">
      <strong>{{ { ward:'护体 · 根基', guide:'牵绳 · 神识', medicine:'温药 · 心得', none:'山祠归来' }[game.adventure.method] }}</strong>
      {{ { ward:game.foundation, guide:game.sense, medicine:game.study, none:'' }[game.adventure.method] }}
      <span v-if="game.adventure.rescueChoice === 'roots'">已学护根手法 · 可护住引灯草</span>
      <span v-else-if="game.adventure.rescueChoice === 'supplies'">温蘅代存灵草 4 株 · 随行装领取</span>
    </p>
    <p v-if="n.admission === 'none'">温蘅把引荐纸和缺角航图并在一起：“风壁横在青嶂关。关前那段药道，炼气便能走。你若想看看墨线断在哪里，先到坊市找郁青补图。”</p>
    <p v-if="n.last && n.admission !== 'none'" role="status">{{ n.last }}</p>
    <template v-if="['seeking','deferred'].includes(n.admission) && n.practice !== 'passed'">
        <p v-if="n.admission === 'deferred'">立约前，先与药队试一回护路绳阵；这不算拜师，也不立宗籍。</p>
        <p>空篓刚离地，左绳就在横木上磨出一声轻响。右绳垂在石桩脚边，季衡用指尖一拨，绳圈晃了两晃。</p>
        <button :disabled="busy" @click="emit('act',{type:'qiJourney',action:'entry:careful'})">把左绳绕过石桩</button>
        <button :disabled="busy" @click="emit('act',{type:'qiJourney',action:'entry:rush'})">把右绳绕过石桩</button>
    </template>
    <p v-if="!hasCultivationKit(game) && starterReward(game).herbs && (n.admission === 'pledged' || (n.admission === 'deferred' && n.practice === 'passed'))" class="kept-herbs">温蘅取出一个纸包，你认出了山祠的草叶。她把包压在袋口：“四株都在，拿好。”</p>
    <template v-if="n.admission === 'pledged'">
      <p><template v-if="!hasCultivationKit(game)">桌上摆着给新人的粗制储物袋。袋内有下品灵石24枚，连同药队酬谢一并交给你。行礼后，还可从木匣里选一册入门功法。</template><template v-else>你先前领过入道行装。这回只需选定堂口，在门册上署名。</template></p>
      <button :disabled="busy || !!joinError(game)" @click="emit('act',{type:'join',branch:'dan'})">向温蘅行礼，拜入丹堂</button>
      <button :disabled="busy || !!joinError(game)" @click="emit('act',{type:'join',branch:'jian'})">向季衡行礼，拜入剑院</button>
    </template>
    <template v-if="n.admission === 'deferred' && n.practice === 'passed' && !hasCultivationKit(game)">
      <button :disabled="busy || !!initiationError(game,'entry:contract')" @click="emit('act',{type:'qiJourney',action:'entry:contract'})">与药队立约，领取散修入道行装</button>
      <small>{{ initiationError(game,'entry:contract') || '粗制储物袋、下品灵石24与一册基础功法的选学资格；不立宗籍。' }}</small>
    </template>
    <template v-if="n.admission !== 'pledged'">
      <button :disabled="busy || !!initiationError(game,action)" @click="emit('act',{type:'qiJourney',action})">{{ label }}</button>
      <small v-if="initiationError(game,action)">{{ initiationError(game,action) }}</small>
    </template>
    <button v-if="n.admission !== 'deferred'" :disabled="busy || !!initiationError(game,'entry:defer')" @click="emit('act',{type:'qiJourney',action:'entry:defer'})">暂不拜师，以散修身份行走</button>
  </section>
  <p v-else role="status">你已正式拜入{{ game.journey.branch === 'dan' ? '丹堂' : '剑院' }}。药路上的来往有了师门之谊，师门与委托现可查看；此后的功法仍可兼修。</p>
</template>
<style scoped>
.kept-herbs{border-left:2px solid #a69765;padding-left:12px}p{line-height:1.65}button{margin:.3rem;padding:.6rem .8rem;background:#29453c;color:#f5ead3;border:1px solid #b6a16c;border-radius:4px}small{display:block;color:#eed6ab}button:focus-visible{outline:2px solid #ffe5ac}
.rescue-memory { display:flex; align-items:baseline; gap:4px; flex-wrap:wrap; color:#b8e3ca; font-size:.92em; }
.rescue-memory span { margin-left:8px; color:#ead39a; }
</style>
