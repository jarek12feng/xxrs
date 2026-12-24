<script setup lang="ts">
import { computed, onBeforeUnmount } from "vue";
import type { State } from "../world";
import { estateLift, liftRoots, type LiftBeat } from "./estate-lift";
import { journeyActionError } from "./progression";
import { routeOrderStones } from "./growth";
const props = defineProps<{ game:State; busy:boolean }>();
const emit = defineEmits<{
  lift:[action:ReturnType<typeof liftRoots>]; ordinary:[];
  sound:[cue:"furrow-water"]; stopSound:[cue:"furrow-water"];
}>();
const stage = defineModel<"still"|"listen"|"slip"|"held">({ required:true });
const lesson = computed(()=>estateLift(props.game));
const action = computed(()=>lesson.value && liftRoots(lesson.value.beat));
const error = computed(()=>action.value && journeyActionError(props.game,action.value));
function listen(){
  stage.value = "listen";
  emit("sound","furrow-water");
}
function tryLift(beat:LiftBeat){
  stage.value = lesson.value?.beat === beat ? "held" : "slip";
}
onBeforeUnmount(()=>{if(stage.value !== "still")emit("stopSound","furrow-water");});
</script>
<template>
  <section class="root-lift" aria-label="药工求援">
    <template v-if="lesson && action">
      <template v-if="stage === 'still'">
        <p>篓里压着半截断楔。闸后传来扁担的吱呀声，一个药工探头喊你。</p>
        <p>「灵泉冲断了阵楔！道友，能托住老根，替我分一分水势么？」</p>
        <button :disabled="busy" @click="listen">探入筑基灵元，听架底的动静</button>
      </template>
      <template v-else-if="stage === 'held'">
        <p role="status">木架浮起半寸。你把筑基灵元一分为二，托着老根的同时，水也绕着木架流开了。药工腾出手，举起一枚新楔。</p>
        <button :disabled="busy || !!error" @click="emit('lift',action)">
          合力扶正，守住根床一月
          <small>{{ error || '省下灵草 3 · 保全根床，回访订单 ' + routeOrderStones('estate','careful') + ' 灵石' }}</small>
        </button>
      </template>
      <template v-else>
        <p v-if="stage === 'slip'" role="status">木架一滑，药工拿肩抵住了。「别急，再听一回！」</p>
        <p>{{lesson.memory}}</p>
        <div class="beats">
          <button :disabled="busy" @click="tryLift('rise')">随水涨托起</button>
          <button :disabled="busy" @click="tryLift('ebb')">等水退送劲</button>
        </div>
        <small>试劲不耗年月，扶正后还要守床一月。</small>
      </template>
      <button :disabled="busy" @click="emit('ordinary')">另议用草护根或只取药心</button>
    </template>
    <template v-else-if="game.foundationJourney.growth.routes.estate.choice === 'careful'">
      <p role="status">守满一月，根床保全。省下了三株灵草。</p>
      <p>药工松开阵楔。「你瞧，灵泉又绕着老根走了。」</p>
      <button :disabled="busy" @click="emit('ordinary')">回到药圃</button>
    </template>
  </section>
</template>
<style scoped>
.root-lift{display:grid;gap:9px}
.root-lift p{margin:0}
.beats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
</style>
