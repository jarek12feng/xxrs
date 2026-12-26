<script setup lang="ts">
import { computed, ref } from 'vue';
import { gongComment } from './flag-rivals';
import type { State } from '../world';
import { currentRival, rivals } from '../social';
import { canTakeFlag, flagRace, flagStep } from './escort-flag';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import { heroArt, rivalArt } from '../presentation/art';
import { returningPeers, withinPeerYears, type Peer } from "./peers";
import PeerSprite from "./PeerSprite.vue";
import PeerPractice from "./PeerPractice.vue";

const props = defineProps<{ game: State; locked: boolean; offer?: { peer: Peer; title: string } }>();
const emit = defineEmits<{ observe: []; flag: []; race: [] }>();
const arena = computed(() => props.game.social.arena);
const recorded = computed(() => !withinPeerYears(props.game));
const race = computed(() => flagRace(props.game));
const step = computed(() => flagStep(props.game));
const asking = ref(false);
const peers = computed(() => returningPeers(props.game));
const invited = ref<Peer>();
const visitor = computed(() => peers.value.find(peer => peer.id === invited.value));
const opponent = computed(() => arena.value.wins === 0 ? "gongyan" : arena.value.wins === 1 ? "peizhufeng" : undefined);
function touchFlag() {
  if (step.value) asking.value = !asking.value;
  else emit('flag');
}
const rival = computed(() => currentRival(props.game));
const observed = computed(() => arena.value.scouted.includes(arena.value.wins));
const line = computed(() => {
  if (recorded.value) return arena.value.wins === rivals.length
    ? "试剑石上仍刻着你的名字。榜首下方，三道留影依次收招。"
    : "旧榜上的名字亮了起来。石上留着当年的一段身法，仍可入阵试招。";
  if (arena.value.wins === rivals.length) return "邱星罗合起名册，朝你拱了拱手。「这届头名，记下了。」";
  if (race.value?.missed) return "「头旗随车绕了一趟药谷。瞧这石粉，方才我只落了一次脚。」";
  if (race.value?.trained) return "「这些日子我天天在两道车辙间练。你一上台，咱们就试试这步。」";
  if (race.value && arena.value.losses) return rival.value.opening;
  if (race.value) return "「一人守一头，谁赢谁掌旗。上台之前，看仔细了。」";
  if (canTakeFlag(props.game)) return "「谷口的药车缺个扛旗的人。你我拿这一场争个先后，如何？」";
  return rival.value.opening;
});
</script>

<template>
  <section class="arena-yard" aria-label="听松试剑台">
    <PeerPractice v-if="visitor" :key="visitor.id" :game="game" :peer="visitor" :locked="locked"
      :offer="offer?.peer === visitor.id ? offer.title : undefined" @race="emit('race')" @leave="invited = undefined"/>
    <template v-else>
    <div v-if="asking && step && !recorded" class="words bench-reply" role="status"><strong>巩砚</strong> {{ gongComment(step, arena.wins > 1) }}</div>
    <div v-else class="words"><strong>{{ recorded ? "试剑石" : rival.name }}</strong> {{ line }}</div>
    <CharacterSprite class="visitor" :character="heroArt(game)" :label="game.name" :facing="1" />
    <div v-if="asking && step && !recorded && !peers.length" class="gong"><PeerSprite peer="gongyan" name="巩砚" pose="talk" /></div>
    <div v-if="peers.length" class="bench">
      <button v-for="peer in peers" :key="peer.id" type="button" :disabled="locked" :aria-label="'与' + peer.name + '叙旧' + (peer.rematch ? ' · 试招' : '')" @click="invited = peer.id">
        <PeerSprite :peer="peer.id" :name="peer.name" :pose="asking && peer.id === 'gongyan' ? 'talk' : 'idle'"/>
        <small>{{ peer.name }}{{ peer.rematch ? ' · 试招' : '' }}</small>
      </button>
    </div>
    <button type="button" class="fighter" :class="{recorded}" :disabled="locked || observed || arena.wins === rivals.length" @click="asking = false; emit('observe')">
      <PeerSprite v-if="opponent" :peer="opponent" :name="rival.name" :pose="observed ? 'step' : 'talk'" />
      <CharacterSprite v-else :key="rival.name + rival.style + observed" :character="rivalArt[rival.name]!" :label="rival.name" :facing="-1" />
      <span>{{ recorded ? (arena.wins === rivals.length ? "守榜留影" : rival.name + " · 留影") : arena.wins === rivals.length ? '守榜教习' : observed ? rival.style : '看他练招' }}</span>
    </button>
    <button v-if="canTakeFlag(game) || race || (step && withinPeerYears(game))" type="button" class="standard"
      :class="{ taken: step === 'brace', gone: race?.missed || step === 'wheel' }"
      :aria-label="step ? (step === 'brace' ? '你掌头旗' : '巩砚掌旗') + (asking ? ' · 再看擂台' : ' · 问巩砚') : undefined"
      :aria-pressed="step ? asking : undefined"
      :disabled="locked || (!step && !canTakeFlag(game))" @click="touchFlag">
      <span>药</span><small>{{ step ? (asking ? '再看擂台' : '问巩砚') : race?.missed ? (recorded ? '已过旗期' : '巩砚掌旗') : race ? '头旗待决' : '接下争旗之约' }}</small>
    </button>
    </template>
  </section>
</template>

<style scoped>
.fighter.recorded :deep(img) { opacity: .72; filter: saturate(.55); }
.arena-yard { position:relative; isolation:isolate; height:clamp(350px,53dvh,570px); overflow:hidden; border:1px solid #967f57;
  background:linear-gradient(180deg,#111e2499,transparent 45%,#12262255),url(/scenes/sect-arena.png) center/cover; }
.words { position:absolute; top:3%; right:4%; width: min(70%, 440px); padding:8px 14px; background:#102927ed; line-height:1.5; color:#ffefd8; z-index:2; border-radius:14px; box-shadow:inset 0 0 0 1px #e5d5b245; pointer-events:none; }
.words::after { content:""; position:absolute; top:calc(100% - 1px); right:26%; border:10px solid transparent; border-top-color:#102927ed; }
.words.bench-reply { right:50%; transform:translateX(50%); }
.words.bench-reply::after { right:50%; }
.words strong { color:#f8d589; margin-right:6px; }
.arena-yard button { margin:0; background:transparent !important; border:0 !important; box-shadow:none !important; opacity:1 !important; color:#ffe1a1; padding:0 !important; }
.bench { position:absolute; display:flex; justify-content:center; left:31%; width:34%; height:40%; bottom:24%; z-index:1; }
.bench button { position:relative; width:50%; min-width:0; }
.bench img[data-pose="talk"] { width:160%; max-width:none; margin-inline:-30%; pointer-events:none; }
.bench small { position:absolute; bottom:-23px; left:50%; translate:-50% 0; white-space:nowrap; background:#10231eee; padding:2px 5px; font-size:13px; }
.visitor, .arena-yard .fighter { position:absolute; bottom:13%; height:55%; width:32%; left:8%; filter:drop-shadow(0 4px 4px #0007); }
.arena-yard .fighter { left:60%; display:block; }
.arena-yard .gong { position:absolute; left:37%; width:26%; height:50%; bottom:16%; filter:drop-shadow(0 4px 4px #0007); }
.arena-yard .standard { position:absolute; height:43%; width:18%; left:40%; bottom:13%; }
.standard.taken { left:2%; }
.standard.gone { left:81%; }
.standard:before { content:""; position:absolute; left:40%; top:0; bottom:0; width:4px; background:linear-gradient(90deg,#493320,#e2b166); box-shadow:0 2px 2px #12100f; }
.standard span { position:absolute; left:43%; top:5%; background:#8f3327; padding:6px 6px 16px; border:2px solid #d9ac63; font: bold 23px serif;
  clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%); transform-origin:left; }
.fighter span,.standard small { position:absolute; bottom:-36px; left:50%; transform:translateX(-50%); white-space:nowrap; font-size:14px; background:#10231eee; padding:5px 9px; }
.standard.gone small,.standard.taken small { bottom:106%; }
.arena-yard button:enabled:is(:hover,:focus-visible) { filter:drop-shadow(0 0 6px #f0ce82); }
@media (prefers-reduced-motion:no-preference) {
  .fighter :deep(.character-sprite) { animation:step-in .8s ease-out; }
  .standard span { animation:flutter 3s ease-in-out infinite alternate; }
  @keyframes step-in { 50% { transform:translateX(-12%) rotate(-4deg); } }
  @keyframes flutter { to { transform:skewY(-7deg) scaleX(.91); } }
}
</style>
