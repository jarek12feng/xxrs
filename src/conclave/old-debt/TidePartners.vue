<script setup lang="ts">
import { computed, ref } from "vue";
import PeerSprite from "../../arena/PeerSprite.vue";

const props = defineProps<{
  bridge: "player" | "peer";
  phase: "cords" | "slot" | "won" | "shared" | "lost" | "passed";
  he: string;
  busy: boolean;
  casting?: boolean;
}>();
const asking = ref(false);
const drawing = computed(() => props.phase === "cords" || props.phase === "slot");
const step = computed(() => drawing.value && (props.phase === "cords") === (props.bridge === "peer"));
const pei = computed(() => {
  if (props.phase === "shared") return props.bridge === "peer"
    ? "两边的船都靠里些。留给药队的这条外道，谁也别占。"
    : "拓纸借一角。看，石槽里这半招，接得上断桥那道痕了。";
  if (!drawing.value) return props.bridge === "peer"
    ? "药船的旗子过来了。贺兄，外缆归我，咱们说好了的。"
    : "这半招原来要借回潮。我再去桥下走一遍。";
  if (props.bridge === "peer") return props.phase === "cords"
    ? "还认得这步么？我照着断桥那半幅摹本练的。贺兄可答应了，我替他踩缆，他给药队腾条外道。"
    : "你认出了我落脚的地方。贺兄，外边要过药船，这一趟我可不再踩了。";
  return props.phase === "cords"
    ? "上回叫你拿走了断桥的剑拓，这回可轮到我了吧？贺兄答应帮我翻开石槽，下半招就刻在底下！"
    : "断桥那块石头，果然在这儿！贺兄，按紧了，容我再走半式。";
});
</script>

<template>
  <div class="pair" :data-phase="phase">
    <button type="button" class="pei" :aria-pressed="asking" aria-label="裴逐风" :disabled="busy" @click="asking=true">
      <PeerSprite peer="peizhufeng" stage="golden" name="裴逐风" :pose="asking ? 'talk' : step ? 'step' : 'idle'" />
      <b>裴逐风</b>
    </button>
    <button type="button" class="he" :aria-pressed="!asking" aria-label="贺崇" :disabled="busy" @click="asking=false">
      <img :src="(drawing || casting) && !asking ? '/art/secret-pact/he-chong-combat.webp' : '/art/secret-pact/he-chong-field-v1.webp'" alt="贺崇" />
      <b>贺崇</b>
    </button>
    <div class="conversation" aria-live="polite">
      <b>{{ asking ? '裴逐风' : '贺崇' }}</b>
      <p>{{ asking ? pei : he }}</p>
      <button :disabled="busy" @click="asking=!asking">{{ asking ? '看贺崇手中的缆' : '问裴逐风为何相助' }}</button>
    </div>
    <svg v-if="phase === 'slot'" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true">
      <path :d="step ? 'M0 48 Q180 52 300 62 Q410 68 600 7' : 'M0 49 Q216 142 600 7'" />
      <path d="M0 48 Q230 22 350 49 T600 7" />
    </svg>
  </div>
</template>

<style scoped>
.pair { position:absolute; inset:15% 0 35%; color:#fff0c8; }
button { font:inherit; cursor:pointer; color:inherit; }
.pei,.he { position:absolute; top:0; height:100%; width:27%; padding:0; background:none; border:none; }
.pei { left:2%; }
.he { right:4%; }
.pei img { scale:-1 1; }
.he img { width:100%; height:100%; object-fit:contain; scale:-1 1; }
.pei::before,.he::before { content:""; position:absolute;inset:94% 23% 0;background:#07141178;border-radius:50%;filter:blur(4px) }
.pei img,.he img { filter:drop-shadow(0 6px 4px #021725a6); }
button:is(:hover,:focus-visible) { filter:brightness(1.2); outline:1px solid #fad092; }
.pei b,.he b { position:absolute; bottom:0; left:50%; translate:-50% 0; background:#0d2327ec; padding:3px 9px; border-block:1px solid #cbb98c; z-index:1; }
.conversation { position:absolute; top:7%; left:30%; width:40%; max-height:77%; overflow:auto; padding:10px 16px; background:#0e2229eb; border:1px solid #daba82; line-height:1.5; }
.conversation b { color:#f4cc80; }
p { margin:2px 0 6px; }
.conversation button { background:#203c3b; border:1px solid #be9f68; padding:4px 10px; }
svg { position:absolute; width:59%; height:34%; left:19%; bottom:1%; overflow:visible; pointer-events:none; }
path { fill:none; stroke:#a3321f; stroke-width:4; filter:drop-shadow(0 1px 1px #25120f); }
path+path { stroke:#a8d3d1; stroke-width:2; }
@media(prefers-reduced-motion:no-preference) {
  .pei img[data-pose=step] { animation: step .44s ease-out; }
  .pair[data-phase=slot] .he img { animation: step .36s reverse; }
  path { animation: tug .8s ease-in-out; transform-origin:right; }
}
@keyframes step { from {translate:-9% 2%} to {translate:0 0} }
@keyframes tug { 40% {transform:scaleY(.67)} }
</style>
