<script setup lang="ts">
import { twinBeat, thunderNames } from "./twin-thunder";
import { computed } from "vue";
import type { Run } from "./encounter";
import { seals, temperBeat } from "./tempering";
const props = defineProps<{ run: Run }>();
const names = { guard: "守", strike: "攻", discern: "辨" };
const twin = computed(()=>twinBeat(props.run));
const beats = computed(() =>
  [0, 1, 2, 3].map((i) => temperBeat(props.run, i)!),
);
</script>
<template>
  <section v-if="twin && run.crucible?.twin" class="crucible twin" aria-label="逆炼双雷">
    <strong>{{twin.way.name}} · 四合平双雷</strong>
    <div class="tracks">
      <span v-for="(color,i) in twin.order" :key="i" :class="{now:i===run.battle.turn,past:i<run.battle.turn}">
        {{i+1}} · {{thunderNames[i===run.battle.turn?twin.lane:Number(color)]}}
      </span>
    </div>
    <div class="tracks">
      <span v-for="(pair,i) in twin.way.pairs" :key="i" :class="{now:i===twin.lane}">
        {{thunderNames[i]}} · {{names[pair[0]]}} → {{names[pair[1]]}} · {{twin.way.marks[run.crucible.twin.depth[i]!]}}
      </span>
    </div>
  </section>
  <section v-else-if="run.crucible" class="crucible" aria-label="逆炼三窍">
    <strong>{{ seals[run.crucible.realm].site }}</strong>
    <div class="tracks">
      <span
        v-for="(b, i) in beats"
        :key="i"
        :class="{ now: run.battle.turn === i, past: run.battle.turn > i }"
      >
        {{ i + 1 }} · {{ names[b.direct]
        }}<b v-if="b.open"> 或逆{{ names[b.hidden] }}</b>
      </span>
    </div>
    <div class="marks">
      <span
        v-for="(name, key) in names"
        :key="key"
        :class="{ lit: run.crucible.opened.includes(key) }"
        >{{ name }}</span
      >
    </div>
  </section>
</template>
<style scoped>
.crucible {
  position: absolute;
  top: 18%;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  color: #ffe7b2;
  pointer-events: none;
}
.tracks,
.marks {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-top: 6px;
}
.tracks span,
strong,
.marks span {
  background: #112023ed;
  padding: 4px 10px;
  border: 1px solid #ab9668;
  white-space: nowrap;
  font-size: clamp(14px, 1.15vw, 21px);
}
.marks span {
  border-radius: 50%;
  font-size: clamp(18px, 1.5vw, 26px);
  color: #a7b6ad;
}
/* Keep the two sequences between the hero and the dragon's snout. */
.twin .tracks { display: grid; grid-template-columns: repeat(2, 1fr); gap: 3px; }
.twin .tracks:last-child { grid-template-columns: 1fr; }
.twin .tracks span, .twin strong { padding: 2px 6px; font-size: clamp(13px, 1.1vw, 16px); }
.tracks b {
  color: #a4efea;
}
.tracks .past {
  opacity: 0.56;
}
.tracks .now,
.marks .lit {
  color: #fff3b7;
  border-color: #ffeeb1;
  box-shadow: 0 0 13px #ebca77b0;
  background: #6a421f;
}
@media (max-width: 760px) {
  .tracks span {
    padding: 3px;
    font-size: 12px;
  }
}
</style>
