import { defineAsyncComponent, h, type Component } from "vue";

// Share the resolved component across the map, the arena and return visits.
function journeyPanel<T extends Component>(loader: () => Promise<{ default: T }>) {
  return defineAsyncComponent<T>({
    loader,
    delay: 180,
    loadingComponent: () => h("p", { role: "status" }, "正在展开行旅画卷……"),
    errorComponent: () => h("p", { role: "alert" }, "行旅画卷未能展开，请重新进入此地。"),
    onError(_error, retry, fail, count) { if (count === 1) retry(); else fail(); },
  });
}

export const FoundationPanel = journeyPanel(() => import("../foundation-journey/FoundationPanel.vue"));
export const GoldenCorePanel = journeyPanel(() => import("../golden-core/GoldenCorePanel.vue"));
export const OuterSeaPanel = journeyPanel(() => import("../outer-sea/OuterSeaPanel.vue"));
export const ConclavePanel = journeyPanel(() => import("../conclave/ConclavePanel.vue"));
export const LizhaoPanel = journeyPanel(() => import("../lizhao/LizhaoPanel.vue"));
export const NascentPanel = journeyPanel(() => import("../nascent-soul/NascentPanel.vue"));
export const NascentJourneyPanel = journeyPanel(() => import("../nascent-journey/NascentJourneyPanel.vue"));
