<script setup lang="ts">
import WoodenArrow from "./presentation/WoodenArrow.vue";
import LifeReview from "./LifeReview.vue";
import ExpeditionResolution from "./expedition/ExpeditionResolution.vue";
import { computed } from "vue";
import { passSolutions, type State } from "./core";
import { roadLedgerEntry } from "./road-ledger";
const props = defineProps<{ game: State; locked: boolean }>();
defineEmits<{ return: []; continue: [] }>();
const ending = computed(() => {
  const road = props.game.adventure.road;
  const key = road.solution;
  if (key === "none" || key === "legacy") {
    const sheltered = road.lastApproach === "sheltered";
    return {
      title: sheltered ? "内弯的一行小字" : "风口那一段旧路",
      route: sheltered ? "沿旧路过关 · 背风石阶" : "沿旧路过关 · 正面石阶",
      person: "郁青展开航图，把旅亭添在山口的另一头。下回药队回来，他便知道要去哪里候人。",
      future: "从这里往北便是雾海。亭中有一封陈渡的信，封口还留着护路印。",
    };
  }
  return {
    title: {
      medicine: "草木之间，有人歇脚",
      sword: "山口已开，旧名难寻",
      array: "山风有时，归人有约",
    }[key],
    route: passSolutions[key].name,
    person: {
      medicine: "青嶂给最后一个挑担的换好药，才腾出手来倒茶。石阶间的草又长出了一截。",
      sword: "药车从关口过了。青嶂把茶碗收回亭里，扛起一截木头，去补临崖的护栏。",
      array: "等候的人在亭下分一壶茶。第三声杖响，郁青先把茶碗放下，起身替药队认路。",
    }[key],
    future: {
      medicine: "若在雾海药圃碰到淤塞的根脉，还可用救活镇风草的手法疏通水渠。",
      sword: "雾海若要架归桥，可以托郁青的商队来搭手。",
      array: "雾海废驿也留着断阵。记住关口接阵的节拍，一人便能辨读那里的阵纹。",
    }[key],
  };
});
</script>
<template>
  <section class="road-epilogue" :class="{ 'has-foundation-action': $slots['foundation-action'] }" aria-labelledby="road-ending-title">
    <div class="epilogue-heading">
      <span class="eyebrow">青嶂关 · 归路已通</span>
      <h2 id="road-ending-title">{{ ending.title }}</h2>
      <strong v-if="!$slots['foundation-action']">{{ ending.route }}</strong>
    </div>
    <div class="epilogue-actions">
      <slot name="foundation-action" />
      <button :class="{ primary: !$slots['foundation-action'] }" :disabled="locked" @click="$emit('continue')">
        继续探索 · 雾海来信 <WoodenArrow />
      </button>
      <button :disabled="locked" @click="$emit('return')">
        回到旅亭 · 重访故人
      </button>
    </div>
    <figure class="ledger-leaf">
      <figcaption>云栈旅亭路簿 · {{ game.name }} 记<span v-if="$slots['foundation-action']"> · {{ ending.route }}</span></figcaption>
      <blockquote>{{ roadLedgerEntry(game.adventure.road) }}</blockquote>
    </figure>
    <div class="epilogue-records">
      <article>
        <h3>关前故人</h3>
        <p>{{ ending.person }}</p>
      </article>
      <article>
        <h3>再往雾海</h3>
        <p>{{ ending.future }}</p>
      </article>
    </div>
    <ExpeditionResolution :game="game" />
    <LifeReview :game="game" />
  </section>
</template>
<style scoped>
.road-epilogue {
  grid-column: 1 / -1;
  padding: clamp(14px, 4%, 38px);
  container-type: inline-size;
  background: #f5f1e6;
  color: #293d32;
}
.epilogue-heading {
  max-width: 760px;
  margin: 0 auto 18px;
  text-align: center;
}
.epilogue-heading h2 {
  font-size: clamp(22px, 7cqi, 38px);
  text-wrap: balance;
  margin: 16px 0;
}
.road-epilogue p {
  font-size: var(--road-reading, 16px);
  line-height: 1.9;
}
.epilogue-heading strong {
  display: inline-block;
  border-block: 1px solid #acb39f;
  padding: 10px 24px;
  margin-top: 12px;
}
.epilogue-records {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}
.epilogue-records article {
  padding: 22px;
  border-top: 1px solid #afb29c;
}
.epilogue-records h3 {
  margin-top: 0;
}
.ledger-leaf {
  margin: 0 0 24px;
  padding: 14px clamp(12px, 4%, 26px);
  border-inline-start: 3px double #8d7650;
  background: #ebe4d2;
}
.ledger-leaf figcaption { color: #605842; font-size: .9em; }
.ledger-leaf blockquote {
  margin: .5em 0 0;
  font: 500 clamp(16px, 1.3vw, 20px)/1.85 "Songti SC", "SimSun", serif;
  color: #263a30;
}
.epilogue-actions {
  margin: 0 0 18px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 14px;
}
.epilogue-actions :deep(button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 12px 22px;
  font-size: var(--road-reading, 16px);
}
@container (max-width: 500px) {
  .epilogue-records {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .epilogue-records article { padding: 12px 14px; }
  .epilogue-actions :deep(button) {
    width: 100%;
  }
  .has-foundation-action .epilogue-heading { margin-bottom: 10px; }
  .has-foundation-action .epilogue-heading h2 { margin: 6px 0; }
  .has-foundation-action .epilogue-actions { gap: 6px; }
  .has-foundation-action .epilogue-actions :deep(button) {
    min-height: 40px;
    padding: 7px 12px;
  }
}
</style>
