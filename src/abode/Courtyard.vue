<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { active } from "../economy/peers/house";
import { doorMemory, doorName, pupilSeat } from "./inscriptions";
import { plantAge } from "./garden";
import { uses } from "./state";
const props = defineProps<{ game: State }>();
const tab = ref(0);
watch(
  () => props.game.qiJourney.volume!.step,
  () => (tab.value = 0),
);
const v = computed(() => props.game.high!);
const a = computed(() => props.game.abode);
const age = computed(() => plantAge(props.game));
const lotus = computed(() => !!props.game.estate?.history?.planted);
const last = computed(() => v.value.inscriptions?.at(-1));
const partner = computed(() => {
  const { bond, wedding, bladeTrial, tide } = v.value;
  if (bond === "none") return "";
  const name = bond === "su" ? "婉宁" : "照晚";
  if (!active(props.game, bond)) return name + "的茶盏还在原处。";
  const years = Math.floor((props.game.month - wedding) / 12);
  const since = years ? "结契" + years + "年" : "新契初成";
  const news =
    bond === "su"
      ? tide?.formed
        ? "她寄回了结婴那夜的潮图。"
        : tide
          ? "她还在为渡劫备药。"
          : "案上搁着她的量脉尺。"
      : bladeTrial?.formed
        ? "炉旁留着她结婴那年试刀的旧石。"
        : bladeTrial
          ? "刀炉边又添了一道试雷的刻痕。"
          : "炉旁搁着她的磨刀石。";
  return "与" + name + since + "。" + news;
});
const spring = computed(() => {
  const t = a.value,
    h = props.game.estate?.history;
  if (!t?.built.length) return "石室里还空着。先择一处引泉。";
  if (h && h.next > props.game.month)
    return "寒泉已分出，余" + (h.next - props.game.month) + "月归府。";
  if (t.charge)
    return t.mode === "star"
      ? "星盘已满，下一战可辨首式。"
      : "一剑已成，下一战可借池中剑意。";
  if (t.mode === "crop" && lotus.value)
    return age.value >= 100
      ? "百年莲子将熟，求药帖压住了半扇门。"
      : age.value >= 30
        ? "莲心已成，水面看不见池底了。"
        : age.value >= 10
          ? "新叶舒开，池边生了第二圈青苔。"
          : "枯根上透出一点新绿。";
  return {
    rest: "泉水绕过空着的石槽。",
    train: "泉水流进石室，阵中灵气渐浓。",
    star: "一缕泉水穿过星盘，还差最后一点星光。",
    sword: "剑尖沉在水下，微微发颤。",
    sell: "泉水向照霜门流去，分念尚未收回。",
    crystal: "泉底一点晶光，三十年方能凝成。",
    crop: "泉水漫进药畦，已有" + t.fruit + "株可采。",
  }[t.mode];
});
const doors = computed(
  () =>
    v.value.inscriptions
      ?.map(
        (r) =>
          Math.floor((props.game.age - props.game.month + r.month) / 12) +
          "岁刻" +
          doorName(r),
      )
      .join("，") || "石门上还没有刻痕",
);
const detail = computed(
  () =>
    [
      "",
      spring.value,
      partner.value + pupilSeat(props.game) + "。",
      doors.value +
        "。" +
        (doorMemory(props.game) ?? "刻下第一笔，此后每隔百年可以再刻。"),
    ][tab.value],
);
</script>
<template>
  <div class="court" @keydown.esc="tab = 0">
    <button
      class="pool"
      :aria-pressed="tab === 1"
      @click="tab = tab === 1 ? 0 : 1"
    >
      <svg viewBox="0 0 270 172" aria-hidden="true">
        <ellipse
          v-for="i in 3"
          :key="i"
          cx="135"
          cy="134"
          :rx="42 + i * 25"
          :ry="8 + i * 7"
          stroke="#adeeea"
          stroke-width="1"
          fill="#3a868747"
        />
        <g v-if="lotus">
          <path
            d="M135 135 Q158 104 135 76"
            stroke="#8faf72"
            stroke-width="4"
            fill="none"
          />
          <ellipse
            v-for="i in age >= 30 ? 5 : age >= 10 ? 3 : 1"
            :key="i"
            :cx="40 + i * 32"
            :cy="121 + (i % 2) * 19"
            rx="29"
            ry="10"
            fill="#3c806c"
            stroke="#e9e9b9"
          />
          <g v-if="age >= 30">
            <path
              v-for="angle in [-70, -40, 0, 40, 70]"
              :key="angle"
              :transform="'rotate(' + angle + ' 135 95)'"
              d="M135 95 Q108 74 135 31 Q162 74 135 95"
              fill="#ffededdf"
              stroke="#ffd5af"
            />
            <ellipse
              v-if="age >= 100"
              cx="135"
              cy="87"
              rx="20"
              ry="8"
              fill="#f9d271"
            />
          </g>
        </g>
        <image
          v-if="a?.mode === 'sword' || a?.mode === 'star'"
          :href="
            a.mode === 'sword'
              ? '/art/items/sword-refined.webp'
              : '/art/items/spirit-lantern.webp'
          "
          x="68"
          width="134"
          height="134"
        />
      </svg>
      <span>{{
        lotus
          ? "还神莲 · " + age + "年药力"
          : a?.built.length
            ? "泉眼 · " + uses[a.mode] + (a.charge ? "已成" : "")
            : "引泉处"
      }}</span>
    </button>
    <button
      class="mat"
      :aria-pressed="tab === 2"
      @click="tab = tab === 2 ? 0 : 2"
    >
      <i /><img
        v-if="v.lives?.student"
        src="/art/items/manual-breath.webp"
        alt=""
      />
      <span
        >{{ v.lives?.student ? "砚舟的旧席" : "空蒲团"
        }}{{ partner ? " · 茶盏" : "" }}</span
      >
    </button>
    <button
      class="arch"
      :aria-pressed="tab === 3"
      @click="tab = tab === 3 ? 0 : 3"
    >
      <span
        >府门 ·
        {{ last ? doorName(last) + (last.spent ? "" : "护行") : "未刻" }}</span
      >
    </button>
    <p v-if="tab" aria-live="polite">{{ detail }}</p>
  </div>
</template>
<style scoped>
.court {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}
.court button {
  position: absolute;
  display: grid;
  justify-items: center;
  pointer-events: auto;
  cursor: pointer;
  background: none;
  border: 0;
  padding: 0;
  color: #feecc3;
  font-size: clamp(14px, 1.15vw, 20px);
}
.court button span,
.court p {
  padding: 0.46em 0.9em;
  background: #0d2725ec;
  border-radius: 1.5em;
  border: 1px solid #b59d70;
  white-space: nowrap;
}
.court button:hover span,
.court button[aria-pressed="true"] span {
  background: #705330;
}
.pool {
  width: 26%;
  left: 67%;
  bottom: 29%;
}
.pool svg {
  width: 100%;
  height: 21vh;
  filter: drop-shadow(0 0 9px #93eee4a8);
}
.arch {
  left: 48%;
  top: 32%;
}
.mat {
  left: 42%;
  bottom: 22%;
}
.mat:before {
  content: "";
  position: absolute;
  z-index: -1;
  top: -0.7vh;
  width: 14vw;
  height: 7vh;
  background: radial-gradient(
    ellipse,
    #918c79,
    #5d6157 61%,
    #292f2f 66%,
    transparent 70%
  );
  filter: drop-shadow(0 8px 5px #031218aa);
}
.mat i {
  display: block;
  width: 10vw;
  height: 4.5vh;
  border-radius: 50%;
  background: repeating-radial-gradient(
    ellipse,
    #907548,
    #b49c67 6px,
    #705f40 8px
  );
  box-shadow:
    0 5px 0 #523d29,
    0 8px 12px #091914bd;
  margin-bottom: 0.5em;
}
.mat img {
  position: absolute;
  width: 5vw;
  bottom: 50%;
  rotate: 15deg;
}
.court p {
  position: absolute;
  left: 45%;
  width: 47%;
  top: 40%;
  margin: 0;
  white-space: normal;
  line-height: 1.55;
  border-radius: 6px;
  font-size: clamp(14px, 1.18vw, 21px);
}
</style>
