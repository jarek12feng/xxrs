<script setup lang="ts">
import { computed, ref } from "vue";
import { tidalClock } from "./tides";
const props = defineProps<{ seed: number; disabled: boolean }>();
defineEmits<{ move: [id: string] }>();
const clock = computed(() => tidalClock(props.seed));
const tick = ref(0);
function tryTick(n: number) {
  if (!props.disabled && clock.value.choices.includes(n)) tick.value = n;
}
defineExpose({ tryTick });
const hands = computed(() => clock.value.hand(tick.value));
</script>
<template>
  <div class="tide-dial" aria-label="天门潮灯">
    <div class="lights" aria-live="polite">
      <div v-for="(n, i) in clock.periods" :key="n">
        <svg viewBox="-67 -67 134 134" aria-hidden="true">
          <circle r="61" fill="#071e26dc" stroke="#b6985b" />
          <circle r="40" fill="none" stroke="#cdb06c" stroke-dasharray="1 4" />
          <g
            v-for="j in n"
            :key="j"
            :transform="'rotate(' + (360 * (j - 1)) / n + ')'"
          >
            <path
              v-if="j - 1 === clock.target[i]"
              d="M-5 -61 L0 -68 L5 -61 L0 -55Z"
              fill="#ffe494"
            />
            <text
              y="4"
              text-anchor="middle"
              :transform="
                'translate(0 -48) rotate(' + (-360 * (j - 1)) / n + ')'
              "
            >
              {{ j - 1 }}
            </text>
          </g>
          <g :transform="'rotate(' + (360 * hands[i]!) / n + ')'">
            <path d="M-1 0 L0 -34 L1 0" stroke="#93edee" fill="#d0fffe" />
            <circle r="4" cy="-33" fill="#cafff9" />
          </g>
          <circle r="13" fill="#447773" stroke="#90cdca" />
          <text y="5" text-anchor="middle">{{ hands[i] }}</text>
        </svg>
        <span>{{ n }} 息一周 · 刻在 {{ clock.target[i] }}</span>
      </div>
    </div>
    <div class="ticks">
      <button :disabled="disabled || !tick" aria-label="退一息" @click="tick--">
        −
      </button>
      <button
        v-for="n in clock.choices"
        :key="n"
        :data-tick="n"
        :disabled="disabled"
        :aria-pressed="tick === n"
        @click="tick = n"
      >
        {{ n }} 息
      </button>
      <button
        :disabled="disabled || tick >= 60"
        aria-label="进一息"
        @click="tick++"
      >
        ＋
      </button>
    </div>
    <div class="ticks">
      <span>试灯不伤脉 · 定标错则伤一重</span>
      <button
        :disabled="disabled || !clock.choices.includes(tick)"
        :data-align="tick"
        @click="$emit('move', 'align' + tick)"
      >
        第 {{ tick }} 息定标
      </button>
    </div>
  </div>
</template>
<style scoped>
.tide-dial {
  width: 90%;
  display: grid;
  gap: 1.4vh;
  justify-items: center;
  margin-top: 2vh;
  font-size: clamp(14px, 1.16vw, 21px);
  color: #ffe7b2;
}
.lights,
.ticks {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55em;
}
.lights > div {
  display: grid;
  justify-items: center;
  gap: 0.35em;
}
.lights {
  gap: 3vw;
}
.lights span,
.ticks span {
  background: #091f24e6;
  padding: 0.3em 0.7em;
  border-radius: 5px;
}
.lights svg {
  width: min(13vw, 20vh);
  filter: drop-shadow(0 0 10px #58c6c44d);
}
.lights text {
  font-size: 13px;
  fill: #fff6c9;
}
.ticks button {
  font: inherit;
  border: 1px solid #cab470;
  border-radius: 1em;
  color: #fff4db;
  background: #102d30f5;
  padding: 0.38em 0.85em;
  cursor: pointer;
}
.ticks button:is(:hover, [aria-pressed="true"]) {
  background: #755335;
}
.ticks button:disabled {
  opacity: 0.6;
  cursor: default;
}
@media (max-width: 980px) {
  .ticks {
    gap: 0.22em;
  }
  .ticks button {
    padding: 0.33em 0.55em;
  }
  .lights {
    gap: 0.4em;
  }
}
</style>
