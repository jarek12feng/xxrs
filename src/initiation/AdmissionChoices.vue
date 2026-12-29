<script setup lang="ts">
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { initiationError, joinError, hasCultivationKit, starterReward, teachingReward, type InitiationAction } from './rules';
import { teachingPost } from '../recognition/mentors';
const props=defineProps<{game:State;busy:boolean}>();
const emit=defineEmits<{act:[intent:Intent]}>();
const n=computed(()=>props.game.qiJourney.narrative.initiation);
const action=computed<InitiationAction>(()=>({none:'entry:seek',deferred:'entry:seek',seeking:'entry:review',recommended:'entry:terms',pledged:'entry:terms'})[n.value.admission] as InitiationAction);
const label=computed(()=>({none:'拿出引荐纸，说明求学之意',deferred:'再来求学，重议拜师',seeking:'请执事评议亲历',recommended:'听取门规与弟子职责',pledged:''})[n.value.admission]);
const rehearsing = computed(() => !hasCultivationKit(props.game) && ['seeking','deferred'].includes(n.value.admission) && n.value.practice !== 'passed');
const contract = computed(() => n.value.admission === 'deferred' && n.value.practice === 'passed' && !hasCultivationKit(props.game));
const reward = computed(() => starterReward(props.game));
const blocked = computed(() => n.value.admission === 'pledged' ? joinError(props.game) : initiationError(props.game, action.value));
const contractError = computed(() => initiationError(props.game, 'entry:contract'));
</script>
<template>
  <section v-if="game.journey.branch === 'none'" aria-label="药坪求学与引荐">
    <p v-if="n.admission === 'none' && !hasCultivationKit(game)" class="rescue-memory">
      <strong>{{ { ward:'护体 · 根基', guide:'牵绳 · 神识', medicine:'温药 · 心得', none:'山祠归来' }[game.adventure.method] }}</strong>
      {{ { ward:game.foundation, guide:game.sense, medicine:game.study, none:'' }[game.adventure.method] }}
      <span v-if="game.adventure.rescueChoice === 'roots'">已学护根手法 · 可护住引灯草</span>
      <span v-else-if="game.adventure.rescueChoice === 'supplies'">温蘅代存灵草 {{ reward.herbs }} 株 · 随行装领取</span>
    </p>
    <template v-if="rehearsing">
      <small v-if="n.admission === 'deferred'">立约前先试一回护路绳阵，不立宗籍。</small>
      <p v-if="n.practice === 'retry'" role="status">{{ n.last }}</p>
      <p v-else>空篓刚离地，左绳就在横木上磨出一声轻响。右绳垂在石桩脚边，季衡用指尖一拨，绳圈晃了两晃。</p>
    </template>
    <p v-if="n.admission === 'pledged'">入门后须守护药路，不得私取药钱。差事办成，记入功劳簿。</p>
    <p v-if="contract || n.admission === 'pledged'" class="kept-herbs">
      <template v-if="hasCultivationKit(game)">入道行装已领，此次择一堂记名。</template>
      <template v-else>{{ contract ? '立约后不立宗籍，可领' : '拜师后可领' }}粗制储物袋、下品灵石{{ reward.stones }}枚，另选一册基础功法。<template v-if="game.qiJourney.volume && game.adventure.rescueChoice === 'roots'">药队另备了四株练功用的灵草。</template><template v-else-if="reward.herbs">温蘅代存的灵草 {{ reward.herbs }} 株一并交还。</template></template>
    </p>
    <small v-if="game.social.gender==='male' && (contract || n.admission==='pledged') && !hasCultivationKit(game)">引荐纸角有一行蝇头小字。『温执事的印要朝里折，别蹭花了。我替你重磨了三回墨呢。——桑月』</small>
    <div class="conversation-actions">
      <template v-if="rehearsing">
        <button :disabled="busy" @click="emit('act',{type:'qiJourney',action:'entry:careful'})">把左绳绕过石桩</button>
        <button :disabled="busy" @click="emit('act',{type:'qiJourney',action:'entry:rush'})">把右绳绕过石桩</button>
      </template>
      <template v-if="n.admission === 'pledged'">
        <button :disabled="busy || !!blocked" @click="emit('act',{type:'join',branch:'dan'})">
          {{ teachingPost(game, 'dan').successor ? '拜入丹堂 · 名册署名' : '向温蘅行礼，拜入丹堂' }}
          <small v-if="hasCultivationKit(game)">{{ teachingReward(game, 'dan') }}</small>
        </button>
        <button :disabled="busy || !!blocked" @click="emit('act',{type:'join',branch:'jian'})">
          {{ teachingPost(game, 'jian').successor ? '拜入剑院 · 名册署名' : '向季衡行礼，拜入剑院' }}
          <small v-if="hasCultivationKit(game)">{{ teachingReward(game, 'jian') }}</small>
        </button>
      </template>
      <template v-else>
        <button v-if="contract" :disabled="busy || !!contractError" @click="emit('act',{type:'qiJourney',action:'entry:contract'})">与药队立约，领取散修入道行装<small v-if="contractError">{{ contractError }}</small></button>
        <button v-if="!rehearsing" :disabled="busy || !!blocked" @click="emit('act',{type:'qiJourney',action})">{{ label }}</button>
      </template>
      <button v-if="n.admission !== 'deferred'" :disabled="busy || !!initiationError(game,'entry:defer')" @click="emit('act',{type:'qiJourney',action:'entry:defer'})">暂不拜师，以散修身份行走</button>
    </div>
    <small v-if="blocked && !rehearsing">{{ blocked }}</small>
    <details v-if="n.last && n.admission !== 'none' && n.practice !== 'retry'" :key="n.last"><summary>回看药坪经过</summary><p>{{ n.last }}</p></details>
  </section>
  <p v-else role="status">你已正式拜入{{ game.journey.branch === 'dan' ? '丹堂' : '剑院' }}。药路上的来往有了师门之谊，师门与委托现可查看；此后的功法仍可兼修。</p>
</template>
<style scoped>
.kept-herbs{border-left:2px solid #a69765;padding-left:12px}p{line-height:1.55;margin:.35rem 0}button{padding:.5rem .7rem;background:#29453c;color:#f5ead3;border:1px solid #b6a16c;border-radius:4px}small{display:block;color:#eed6ab}button:focus-visible{outline:2px solid #ffe5ac}
details { margin-top:.5rem; color:#efdfbc; }
.conversation-actions { display:grid; grid-template-columns:minmax(0,1fr); gap:6px; }
summary { cursor:pointer; }
.rescue-memory { display:flex; align-items:baseline; gap:4px; flex-wrap:wrap; color:#b8e3ca; font-size:.92em; }
.rescue-memory span { margin-left:8px; color:#ead39a; }
</style>
