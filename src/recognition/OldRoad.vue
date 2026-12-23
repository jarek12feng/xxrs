<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { cartHistory } from "../expedition/cart-history";
import { cartHelp } from "../arena/cart-banner";
import { actorAppearance, heroArt } from "../presentation/art";
import { canSplitEscort, escortPressure } from "./escort-pressure";
import { currentOffice, mountainEscortSkill, recognitionQuote, type RecognitionAction } from "./rules";
import type { Method } from "./state";
import MountainCart from "../short-loop/MountainCart.vue";
import RoadMarten from "./RoadMarten.vue";

const props = defineProps<{ game: State; busy: boolean; routine: boolean }>();
const emit = defineEmits<{ choose: [action: RecognitionAction] }>();
const hero = computed(() => actorAppearance(heroArt(props.game), "idle", 1));
const pressure = computed(() => escortPressure(props.game));
const inspect = ref(false);
const marks = {
  guarded: "篓绳上有一道刀痕。当年你按住绳结，刀锋从指边滑过。",
  scattered: "一根篓绳分系两包。青嶂关那回洒了半篓药，后来车把式就这么分装了。",
  pursued: "车辕上两道剑痕，一深一浅。第二剑挑开刀背时，郁青刚缩回手。",
  stopped: "药篓旁刻着一枚鞋印。那人倒下的地方，离车只有一步。",
  bend: "三道短线朝着内弯。那回下坡，末车循着这几笔过了弯。",
};
const memory = computed(() => {
  const history = cartHistory(props.game);
  return history && marks[history];
});
const situation = computed(() => {
  const s = props.game;
  if (!s.realm) return "灵貂伏在车辙边。药工将草袋递到你手里，等你选路。";
  if (s.realm === 1) return "篓绳一响，灵貂探出前爪。放开灵息，就能护住跟前的药工。";
  if (s.realm === 2) return "末车还在弯后。丹元沿山道铺开，能把整队人护在里面。";
  return canSplitEscort(s) ? "山那头响了一声铃。你在头车旁，神念已能越过山脊照应末车。"
    : "逆风把药香送进松林。一拂袖，便能把整道山风引上树梢。";
});
const routes = computed(() => {
  const s = props.game, senior = s.realm >= 2;
  const skill = mountainEscortSkill(s);
  const labels = {
    skill: pressure.value?.action ?? (skill === "breath" ? "托住山口逆流" : skill === "sight" ? "辨清山口灵流" : "凭所学护路"),
    supplies: senior ? "教药童煎汤" : "备药稳行",
  };
  return (["supplies", "skill"] as Method[]).map(method => {
    const action = { kind: props.routine ? "routine" : "undertake", tier: 0, method } as const;
    const q = recognitionQuote(s, action);
    const reward = senior ? "不收酬谢" : "灵石 +" + q.stones + (q.contribution ? " · 贡献 +" + q.contribution : "");
    return { action, method, label: labels[method], error: q.error,
      cost: "一月 · " + (q.herbs ? "灵草 −" + q.herbs : "不耗灵草") + " · " + reward };
  });
});
const help = computed(() => cartHelp(props.game));
</script>
<template>
  <section class="old-road" :data-realm="game.realm" aria-label="山口药路">
    <div class="pass-view">
      <strong>{{ game.realm >= 2 ? "故道听铃" : !currentOffice(game) ? "山口药队" : routine ? "旧路已熟" : "初领药队" }}</strong>
      <MountainCart class="wagon" />
      <img class="leader" :src="hero.src" :style="{ transform: hero.flipX ? 'scaleX(-1)' : undefined }" alt="山口领路" />
      <RoadMarten class="marten" :retreated="false" />
      <button v-if="memory" class="cart-mark" :aria-pressed="inspect" @click="inspect = !inspect">{{ inspect ? "看向山口" : "看车上旧痕" }}</button>
    </div>
    <p aria-live="polite">{{ inspect && memory ? memory : situation }}</p>
    <small v-if="help">{{ help === "bell" ? "末车铃 · 备药已省灵草一株" : game.realm >= 2 ? "旧时的分旗法还在沿用" : "分旗法 · 凭本领护路的报酬已加两块灵石" }}</small>
    <div class="choices">
      <button v-for="r in routes" :key="r.method" :class="'road-'+r.method" :disabled="busy || !!r.error"
        @click="emit('choose', r.action)">
        {{ r.label }}<small>{{ r.error || r.cost }}</small>
      </button>
    </div>
  </section>
</template>
<style scoped>
.old-road { margin-block: 12px; color: #f6ecd7; background: #112e27; border: 1px solid #9e915d88; border-radius: 6px; overflow: hidden; }
.pass-view { position: relative; height: clamp(136px, 20dvh, 218px); overflow: hidden; background: linear-gradient(#09252266,transparent 55%,#112e27),url('/art/foundation-journey/journey-fork.webp') center 82% / cover; }
.pass-view strong { position: absolute; z-index:1; top: 8px; left: 10px; padding: 4px 10px; color: #ffe2a4; background: #122924db; }
.pass-view .wagon { width: min(29%, 26dvh); bottom: 13%; left: 13%; }
.pass-view .leader { position: absolute; left: 39%; width: 21%; height: 89%; object-fit: contain; object-position: bottom; bottom: 6%; }
.pass-view .marten { width: min(16%, 12dvh); left: 73%; bottom: 12%; }
.pass-view .cart-mark { position: absolute; bottom: 5%; left: 8%; padding: 4px 10px; background: #152920ed; border: 1px solid #d3b773; color: #ffedbc; }
.old-road p { margin: 7px 12px; line-height: 1.5; }
.old-road > small { margin: 0 12px; color: #cde3cd; }
.choices { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; }
.choices button { flex: 1 1 144px; min-width: 0; margin: 0; text-align: left; white-space: normal; line-height: 1.45; }
.choices small { display:block; margin-top: 3px; }
.choices .road-skill:not(:disabled) { border-color: #d7be84; color: #ffe7ad; background: #344b38; }
</style>
