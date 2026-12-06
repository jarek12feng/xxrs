import type { Road } from "../road";

const roads = {
  medicine: {
    mark: { label: "石缝里的镇风草", x: 15, y: 90, width: 13, height: 9 },
    farewell: "上头那座亭子，你替我留句话。挑药的走草根外侧，车还得绕山。我去给下一个人换药。",
    cruise: "沿镇风草走窄径",
    verse: "脚夫把药篓往里挪了挪，给石缝里的新芽让出半步。",
  },
  sword: {
    mark: { label: "过风口的药车", x: 75, y: 89, width: 17, height: 10 },
    farewell: "车轮过得去了。你若在旅亭遇到认得那些旧名字的人，请他记下来。我还得把这截护栏钉牢。",
    cruise: "循车辙上栈道",
    verse: "满载的药车从身边经过。轮辙旁的断石上，只剩半个字。",
  },
  array: {
    mark: { label: "三响通行石牌", x: 34, y: 76, width: 5, height: 16 },
    farewell: "烦你给亭里候着的人捎句话。听足三声再动身，晚一步的，来我这里坐坐。",
    cruise: "听杖声过阵口",
    verse: "第三声杖响落下，牌边等候的脚夫这才重新挑起行囊。",
  },
  legacy: {
    mark: null,
    farewell: "我就送到这儿。上头旅亭有本簿子，把你走过的路留给下一个人吧。",
    cruise: "沿旧石阶上行",
    verse: "风声留在身后。走过两根石柱，前头的旅亭已有了人声。",
  },
};

export function pavilionRoad(solution: Road["solution"]) {
  return roads[solution === "none" ? "legacy" : solution];
}
