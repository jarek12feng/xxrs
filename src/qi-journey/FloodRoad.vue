<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import {
  repairMonths,
  floodOpening,
  floodPassage,
  floodRoad,
  type FloodAction,
} from "./high-water";
import { qiError } from "./rules";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ choose: [action: FloodAction] }>();
const opened = computed(() => floodOpening(props.game)!);
const road = computed(() => floodRoad(props.game));
const age = computed(() => props.game.month - opened.value);
const passage = computed(() => floodPassage(props.game));
const benefit = computed(() => {
  if (
    props.game.qiJourney.gates > 1 ||
    (props.game.qiJourney.gates === 1 && props.game.qiJourney.essence)
  )
    return "";
  if (passage.value) return "内府可用 · " + passage.value.cost;
  if (road.value === "span") return "淬脉后，可在内府借索抢先出手。";
  if (road.value === "bank") return "淬脉后，可在内府饮泉回气。";
  return "淬脉后，可在内府沿凿痕换步。";
});
const fresh = ref(false);
watch(
  () => props.game,
  (after, before) => {
    fresh.value = !before.qiJourney.highWater && !!after.qiJourney.highWater;
    if (!fresh.value && (after.month !== before.month || after.pending))
      open.value = false;
  },
);
const open = defineModel<boolean>("open", { default: false });
const sight = computed(() => {
  if (road.value === "ridge")
    return "脚夫踩着新凿的石阶下山。郁青抖开图纸，背面三只炭黑的脚印，头两只挨得极近。";
  if (road.value === "span")
    return "郁青拍了拍索头。半空传来两声脆响，对崖的药篓稳稳滑到他脚边。";
  if (road.value === "bank")
    return "柳根在轮辙边织成一道密网。两个药童蹲在泉眼旁，替过路的车夫灌满竹筒。";
  return age.value < 24
    ? "断桥的绳头还挂在车辕上。郁青试了试两崖的距离。温蘅把一截柳枝插进湿泥里。"
    : "郁青的手上全是凿痕。「山脊凿通了一半。若能让药车直接过涧，我就把人叫回来。」";
});
</script>
<template>
  <section class="road" aria-label="涧桥与药道">
    <template v-if="road === 'repair'">
      <button
        class="probe"
        type="button"
        :aria-expanded="open"
        @click="open = !open"
      >
        <span>{{ open ? "收起断索" : "看车边的断索" }}</span>
        <small>凿通山路还要 {{ repairMonths - age }} 月</small>
      </button>
      <template v-if="open">
        <p>{{ sight }}</p>
        <small>各需一月，只修一处。也可留给药队自行开路。</small>
        <button
          type="button"
          :disabled="busy || !!qiError(game, 'flood:span')"
          @click="emit('choose', 'flood:span')"
        >
          随郁青架索 <small>借势荡过内府逆流，抢先出手</small>
        </button>
        <button
          type="button"
          :disabled="busy || !!qiError(game, 'flood:bank')"
          @click="emit('choose', 'flood:bank')"
        >
          帮温蘅筑柳岸 <small>带双泉入内府，多回气势</small>
        </button>
      </template>
    </template>
    <template v-else>
      <button
        type="button"
        class="probe"
        :aria-expanded="open"
        @click="open = !open"
      >
        {{
          road === "ridge"
            ? "山脊的新脚印"
            : road === "span"
              ? "崖边的滑索"
              : "柳岸的新泉"
        }}
      </button>
      <div v-if="open" role="status">
        <p>{{ fresh ? game.qiJourney.last : sight }}</p>
        <small v-if="benefit">{{ benefit }}</small>
        <button type="button" @click="open = false">回看药车</button>
      </div>
    </template>
  </section>
</template>
<style scoped>
.road {
  margin: 6px 0;
  border-block: 1px solid #ddc19059;
  padding: 4px 0;
}
.road button {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 6px 9px;
  margin: 4px 0;
  width: 100%;
  gap: 3px 6px;
  text-align: left;
}
.road .probe {
  background: linear-gradient(100deg, #37301e, #26362a);
  color: #ffe3a4;
}
.road small {
  color: #c9e9dc;
  line-height: 1.4;
}
.road p {
  margin: 4px 0;
  line-height: 1.5;
}
</style>
