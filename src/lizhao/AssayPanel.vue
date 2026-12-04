<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { assayView, type AssayState } from "./assay";
const props = defineProps<{ assay: AssayState; verified: boolean; result?: string }>();
const observation = ref<HTMLElement>();
const view = computed(() =>
  props.verified && props.assay.phase === "idle"
    ? { title: "药理已有记录", clue: "先前验证的药理保留，不必重做试炉。" }
    : assayView(props.assay),
);
const working = computed(() => props.assay.phase !== "idle" && !props.verified);
watch(() => props.result, result => {
  const inspector = observation.value?.closest(".narrative-inspector");
  if (result && inspector) inspector.scrollTop = 0;
}, { flush: "post" });
</script>
<template>
  <section
    ref="observation"
    class="assay-observation"
    aria-label="试炉观察"
    :data-phase="assay.phase"
  >
    <div v-if="result" class="assay-result" role="status"><p>{{ result }}</p></div>
    <div
      class="assay-vessel"
      :class="{ divided: assay.separation === 2, strained: assay.strain === 2 }"
      aria-hidden="true"
    >
      <span /><i
        v-if="assay.tide"
        class="tide-foam"
        :style="{ height: `${assay.tide * 12}px` }"
      />
    </div>
    <div :role="result ? undefined : 'status'">
      <strong v-if="!working">{{ view.title }}</strong>
      <p>{{ view.clue }}</p>
      <div
        v-if="assay.phase !== 'idle'"
        class="assay-readings"
        aria-label="炉况"
      >
        <label
          >潮息 {{ assay.tide }}/2 <meter min="0" max="2" :value="assay.tide"
        /></label>
        <label
          >分药 {{ assay.separation }}/2
          <meter min="0" max="2" :value="assay.separation"
        /></label>
        <label
          >负担 {{ assay.strain }}/2
          <meter aria-label="行炉负担" min="0" max="2" :value="assay.strain"
        /></label>
      </div>
      <details v-if="!verified" class="assay-help">
        <summary>查看试炉提示（可选）</summary>
        <p v-if="working">收药须药性分离达到两层，且潮息与行炉负担合计不超过两层。</p>
        <p>分槽缓炼需两月；分念辨性较快，但会积累行炉负担。收念可消退负担，滤草或御印可处理潮息。</p>
        <small>{{ working ? "备炉已投入普通灵草两株。" : "" }}缓炼两月，其他行炉操作各一月。观察、弃炉均不耗时，可留炉回港。行炉负担仅属本炉，不损伤识海。封存辅药不动用。</small>
      </details>
      <small v-else
        >药理已经掌握。带好主药与定性辅药，可回古渡筹备化婴丹；不必重做试炉。</small
      >
    </div>
  </section>
</template>
<style scoped>
.assay-observation {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: center;
  padding: 8px;
  border: 1px solid #b8aa7255;
  background: #142c27cc;
}
.assay-observation p {
  margin: 4px 0;
  line-height: 1.55;
}
.assay-result {
  grid-column: 1 / -1;
  border-left: 2px solid #c7ad75;
  padding-left: 10px;
}
.assay-observation small {
  color: #d3cfb9;
}
.assay-vessel {
  width: 54px;
  height: 66px;
  border: 2px solid #a9bca0;
  border-radius: 10px 10px 22px 22px;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
}
.assay-vessel span {
  position: absolute;
  inset: 80% 3px 3px;
  background: #33483c;
  border-radius: 0 0 18px 18px;
}
[data-phase="cloudy"] .assay-vessel span {
  inset-block-start: 25%;
  background: linear-gradient(#1a2023 25%, #7b8d48 26%, #516847);
}
[data-phase="clear"] .assay-vessel span {
  inset-block-start: 40%;
  background: #8bb697;
}
[data-phase="stable"] .assay-vessel span {
  inset: 35% 26% 20%;
  border-radius: 50%;
  background: #d7d8a1;
  box-shadow: 0 0 15px #d7d8a166;
}
.assay-readings {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin: 4px 0;
}
.assay-readings label {
  display: grid;
  gap: 4px;
  color: #ece5cc;
  font-size: var(--scene-panel-detail, 13px);
}
.assay-readings meter {
  width: 100%;
}
.tide-foam {
  position: absolute;
  top: 25%;
  left: 3px;
  right: 3px;
  background: #101e27;
  border-bottom: 2px solid #c2b784;
}
.assay-vessel.divided span {
  background: linear-gradient(
    90deg,
    #8bb697 48%,
    #223c32 49%,
    #223c32 52%,
    #d7d8a1 53%
  );
}
.assay-vessel.strained {
  border-color: #e8ad7b;
  box-shadow: 0 0 10px #e8ad7b55;
}
</style>
