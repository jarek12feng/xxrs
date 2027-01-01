<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
const props = defineProps<{ game: State; speaker?: string }>();
const page = ref<HTMLDialogElement>();
const picture = computed(() => {
  const v = props.game.qiJourney.volume!;
  if (
    props.speaker === "温蘅" &&
    v.scene === "opening" &&
    props.game.month < 768
  )
    return [
      "wenheng",
      "引荐帖上的笔迹",
      "“朱印得收在折缝里。你把纸迎着光，再看一眼。”",
    ];
  if (props.speaker !== "陆迟" || props.game.story.luchi === "foundation")
    return;
  switch (v.scene) {
    case "letter":
      return ["luchi-injured", "袖下的伤", "他试着屈了屈手指，没能攥住布条。"];
    case "tea":
      return ["luchi-relieved", "信纸上的迟字", "他按平纸角，嘴角终于松了松。"];
    case "appointment":
      return [
        "luchi-ferry",
        "当年渡边",
        "那时他坐在渡边，手里还攥着一封没送出去的信。",
      ];
    case "visit":
      return ["luchi-base", "雾岭故人", "他把护腕上的结又系紧了一道。"];
    case "split":
      if (!v.flags.late && !v.flags.lost && !props.game.pills)
        return [
          "luchi-relic",
          "石匣孤丹",
          "陆迟托起石匣。金光照进两个人的眼里。",
        ];
  }
});
</script>
<template>
  <template v-if="picture">
    <button
      class="painting"
      :aria-label="'细看' + picture[1]"
      @click="page?.showModal()"
    >
      <img :src="'/characters/' + picture[0] + '.png'" alt="" />
      <span>{{ picture[1] }}　›</span>
    </button>
    <dialog
      ref="page"
      class="memory"
      :aria-label="picture[1]"
      @keydown.stop
      @click="page?.close()"
    >
      <img :src="'/characters/' + picture[0] + '.png'" :alt="picture[1]" />
      <div>
        <span>{{ picture[2] }}</span>
        <button type="button" autofocus>收起</button>
      </div>
    </dialog>
  </template>
</template>
<style scoped>
.painting {
  position: absolute;
  left: 2.4%;
  bottom: 13%;
  width: min(14vw, 24vh);
  height: 24%;
  padding: 0;
  overflow: hidden;
  box-shadow: 0 3px 15px #031918b0;
  background: #1b2827;
  border: 1px solid #d1b173;
  z-index: 5;
}
.painting img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 24%;
}
.painting span {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #051b1bed;
  color: #ffe3aa;
  padding: 0.38em 0;
  font-size: clamp(12px, 1.17vw, 19px);
}
.memory {
  padding: 0;
  max-width: 88vw;
  max-height: 94vh;
  border: 1px solid #bd9d60;
  background: #132928;
  color: #faebca;
  text-align: center;
  margin: auto;
}
.memory img {
  display: block;
  margin: auto;
  max-width: 86vw;
  max-height: 77vh;
  object-fit: contain;
}
.memory div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  padding: .65em .9em;
  text-align: left;
  line-height: 1.55;
}
.memory button {
  flex: none;
  padding: .32em .85em;
  border: 1px solid #bda376;
  border-radius: 4px;
  background: #1b423d;
  color: #fff2d5;
  font: inherit;
  cursor: pointer;
}
.memory button:hover,
.memory button:focus-visible {
  background: #34564a;
  border-color: #fad799;
}
.memory button:focus-visible {
  outline: 2px solid #ffdc93;
  outline-offset: 2px;
}
.memory::backdrop {
  background: #031610cc;
}
</style>
