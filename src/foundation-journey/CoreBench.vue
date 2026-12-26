<script setup lang="ts">
import { computed, ref } from "vue";
import { personQuote, shopKeeper } from "../qi-journey/people";
import type { State } from "../world";
import { bearingTooth, coreAtBench, type WakeCore } from "./old-core";
const props = defineProps<{ game: State; smith: boolean; busy: boolean }>();
const emit = defineEmits<{act:[action:WakeCore]}>();
const available = computed(() => props.smith && coreAtBench(props.game));
const teeth = ["上", "右下", "左下"] as const;
const bearing = computed(() => bearingTooth(props.game));
const running = ref(false);
const pressed = ref<WakeCore["tooth"]>();
const turning = computed(() => pressed.value === bearing.value);
const choices = computed(() => (["training","money"] as const).map(reward => {
  const quote = personQuote(props.game, `reward:core-${reward}`);
  return {reward, error:quote.error, label:reward === "training" ? "同拆 · 护身诀通达" : `交付 · 灵石 ${quote.settlement.reward.stones}`};
}));
function press(tooth:WakeCore["tooth"]) {
  if (!props.busy && !turning.value) pressed.value = tooth;
}
function deliver(reward:WakeCore["reward"]) {
  if (turning.value && pressed.value !== undefined) emit("act", {kind:"wakeCore", tooth:pressed.value, reward});
}
</script>
<template>
  <template v-if="!available || !running">
    <p role="status" v-if="running && game.qiJourney.people.smithReward !== 'none'">{{game.foundationJourney.last}}</p>
    <button v-if="available" :disabled="busy" @click="running=true">
      以筑基灵元催动阵枢
      <small>亲手拨活可省一月 · 试拨不交付</small>
    </button>
    <div v-if="available" class="ordinary"><slot/></div>
    <slot v-else/>
  </template>
  <section v-else aria-label="守台古傀的阵枢" class="bench" :class="{offer:turning}">
    <p role="status" v-if="turning">喀哒，外环倒转。{{ shopKeeper(game, "smith") }}松了钳子。“这就能拆了！{{ choices.every(c => !c.error) ? "两样报酬，您挑一样。" : "先看看账上能兑什么吧。" }}”</p>
    <div class="trial">
      <div class="ring" :class="{turning}">
        <i v-for="(label,n) in teeth" :key="label" :class="{bearing:n===bearing}" :style="{'--a': n*120+'deg'}"/>
        <button v-for="(label,n) in teeth" :key="'pin'+label" :class="{bearing:n===bearing}"
          :aria-label="`按住${label}方${n===bearing ? '带磨痕的铜齿' : '发亮的铜齿'}`"
          :disabled="busy || turning" @click="press(n as WakeCore['tooth'])">{{label}}</button>
      </div>
      <div class="choices" v-if="turning">
        <button v-for="option in choices" :key="option.reward" :disabled="busy || !!option.error" @click="deliver(option.reward)">
          {{option.label}}<small v-if="option.error">{{option.error}}</small>
        </button>
      </div>
      <p role="status" v-else-if="pressed !== undefined">{{teeth[pressed]}}方只闪了一下，空响。外环纹丝不动。再按一齿。</p>
      <p v-else>炼气时托不住的劲，如今一掌就压稳了。{{game.qiJourney.people.constructLesson ? '辨枢时学过，吃力处才留磨痕。' : '两处浮光，一道磨痕直抵外环。'}}按哪一齿？</p>
    </div>
    <button :disabled="busy" @click="running=false; pressed=undefined">收回阵枢，暂不交付</button>
  </section>
</template>
<style scoped>
.ordinary :deep(.qi-people){display:flex;flex-direction:column;margin:0;padding:0;border:none}
.ordinary :deep(.person-actions){order:-1;margin:0;gap:6px}
.ordinary :deep(.person-actions button){padding:5px 8px}
.ordinary :deep(.person-actions button small){display:inline;margin-left:6px}
.bench{display:grid;gap:6px}
.bench.offer{grid-template-columns:112px 1fr;column-gap:14px}
.offer > p{grid-column:1/-1}
.offer .trial{display:contents}
.offer .ring{grid-row:2/4;align-self:center}
.choices{display:grid;flex:1;gap:6px}
.bench .choices button,.bench > button{padding:4px}
.trial{display:flex;align-items:center;gap:14px}
.bench p{margin:0;line-height:1.55}
.ring{position:relative;flex:0 0 112px;height:112px;border-radius:50%;background:radial-gradient(circle,#faeab5 3%,#44ab98 6%,#152a2b 15%,#896232 17%,#1b403c 20%,#142321 38%,#bc9652 39%,#3f2d1d 42%,#86623f 53%,#211b15 54%);box-shadow:0 0 0 2px #b48f59}
.ring::before{content:'';position:absolute;inset:1px;border-radius:50%;border:5px dashed #cfaa6d}
.ring i{position:absolute;left:54px;width:4px;top:18px;height:23px;transform-origin:2px 38px;transform:rotate(var(--a));background:#92fdec;box-shadow:0 0 7px #b7ffff}
.ring i.bearing{background:#442911;border-left:1px solid #ffdb96;box-shadow:none}
.ring button{position:absolute;min-width:0;min-height:0;width:38px;height:38px;padding:0;font-size:14px;text-align:center;border-radius:50%;color:#173432;background:#b6f2df;border:2px solid #9dffd9;box-shadow:0 0 10px #6effcf}
.ring button.bearing{color:#fff4cd;background:#714d2b;border-color:#cb9c60;box-shadow:inset 3px 0 #3e2108,inset 5px 0 #c79c59}
.ring button:first-of-type{top:-1px;left:37px}
.ring button:nth-of-type(2){top:57px;right:4px}
.ring button:last-of-type{top:57px;left:4px}
.ring.turning button{opacity:.9}
.ring button:enabled:hover{outline:2px solid #fff3b9}
.turning{box-shadow:0 0 14px #9effec}
.turning::before{animation:turn 5s linear infinite;border-color:#a9ffeb}
@keyframes turn{to{transform:rotate(-360deg)}}
@media(prefers-reduced-motion:reduce){.turning::before{animation:none}}
</style>
