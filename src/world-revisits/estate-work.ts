import type { estateGeneration } from "./seasons";

type Season = NonNullable<ReturnType<typeof estateGeneration>>;
const settings = {
  seedlings: { backdrop: undefined, terrace: [13, 40] },
  measure: { backdrop: "gallery", terrace: [12, 39] },
  teach: { backdrop: "hall", terrace: [18, 41] },
  successors: { backdrop: "ginkgo", terrace: [24, 43] },
};

export function estateBackdrop(season: Season | null) {
  const name = season && settings[season.stage].backdrop;
  return name ? "/art/world-evolution/estate-" + name + "-v1.webp" : undefined;
}

function job(motion: "xu-roots" | "cen-mortar", flip: boolean) {
  return { actor: "/art/world-evolution/" + motion + "-v1.webp", motion, flip };
}

function sprite(name: "xu" | "cen", column: number, row: number, scale = 1, flip = false) {
  return {
    actor: "/art/world-evolution/estate-" + name + "-v1.webp",
    actorFrame: { x: column * 512, y: row * 768, cellWidth: 512, cellHeight: 768, width: 1024, height: 1536, scale, flip },
  };
}

// Keep the open case tied to its named witness. A successor can take the shift
// only once the documents have been handed over.
export function estateWork(season: Season, handedOver: boolean) {
  const { stage, months } = season;
  const { terrace } = settings[stage];
  const alternate = Math.floor(months / 3) % 2 === 1;
  const nearGate = (stage === "measure" || stage === "successors") !== alternate;
  const workerFoot = nearGate ? { x: 65, y: 90 } : { x: 32, y: 83 };
  const healerFoot = nearGate ? { x: 33, y: 86 } : { x: 63, y: 90 };
  const successor = stage === "successors" && handedOver;
  const worker = successor ? sprite("xu", 1, 1, .94, nearGate)
    : months >= 40 * 12 ? sprite("xu", 0, 1, 1, nearGate)
    : stage === "teach" ? job("xu-roots", nearGate)
    : stage === "measure" || alternate ? sprite("xu", 0, 0, 1, nearGate) : {};
  const healer = stage === "seedlings" && !alternate ? {}
    : stage === "successors" ? sprite("cen", 1, 1, 1, !nearGate)
    : stage === "teach" ? job("cen-mortar", !nearGate)
    : stage === "measure" && !alternate ? sprite("cen", 1, 0, .98, nearGate)
    : sprite("cen", 0, 0, 1, !nearGate);
  return {
    backdrop: estateBackdrop(season),
    companionPose: stage === "measure" || stage === "successors" ? "travel" as const : "work" as const,
    greeting: stage === "successors" ? "这棵银杏如今得几个人才抱得住了。来，坐树底下，手伸过来，我替你搭个脉。"
      : stage === "teach" ? "劳你搭把手，把那只空碗递给我。药末还得过一遍筛。"
      : stage === "measure" ? "从廊下走，别踩着竹匾。今早收的药，露水还没干。"
      : undefined,
    terrace, healer: { ...healer, foot: healerFoot },
    worker: { ...worker, x: workerFoot.x, foot: workerFoot, ...(successor ? {
      speaker: "许家药工", label: "许家药工",
      speech: "我家那块分水签，边都磨圆了。你瞧，背面还刻着许芦两个字。轮到哪家，就把签递给哪家。",
    } : {}) },
  };
}
