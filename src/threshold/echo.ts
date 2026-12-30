import type { State } from "../world";
import type { HeartAnswer } from "../high-realms/heart-mirror";
import { suAttire } from "../presentation/su-attire";
import { sceneFigure } from "../second-volume/attire";

export function memoryFigure(s: State, id: HeartAnswer["memory"]) {
  switch (id) {
    case "rope":
    case "ore":
    case "hand":
      return { src: suAttire.tide, mirror: false };
    case "blade":
      return sceneFigure(s, "阮芷");
    case "drug":
      return sceneFigure(s, "韩砺舟");
    case "frost":
      return { src: "/art/conclave/ji-wenshuang-v1.webp", mirror: true };
    case "pill":
      return { src: "/art/characters/luchi.webp", mirror: true };
    case "wen":
      return { src: "/art/peer-realms/wen-golden.webp", mirror: false };
  }
}
