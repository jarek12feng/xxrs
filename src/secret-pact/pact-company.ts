import type { SecretPact } from "./state";

export function pactCompany(p: SecretPact) {
  if (p.hazard || p.site === "brokenStele") return [];
  const invitation = p.site === "away" && (p.stage === "none" || p.stage === "declined");
  const uponArrival = p.site === "zhaoxuan" && p.stage === "promised";
  const dividing = p.site === "zhaoxuan" && p.trial === "division" && p.stage === "inside";
  const disputed = p.site === "zhaoxuan" && p.stage === "betrayed";
  if (!invitation && !uponArrival && !dividing && !disputed) return [];
  return [
    { id:"he-chong", label:"贺崇", speaker:"贺崇", kind:"person" as const, actor:"/art/secret-pact/he-chong-field-v1.webp",
      x:32, y:81, foot:{x:32,y:88},
      speech:invitation ? "我这只手，提剑久了就不听使唤。听说照玄府里有补脉的法，我得去一趟。"
        : uponArrival ? "风从门里倒着吹。我替你们顶住门边，你听叶照的，看好脚下。"
        : dividing ? "我这点积蓄都在袋里。让我受法，灵石归你。你要是也想要这枚简，就当面说。"
        : p.aggressor === "rival" ? "我等不起了。这枚简我先拿，你若不服，剑上见。" : "你的手先伸出去的。现在要我还当什么都没发生？" },
    { id:"ye-zhao", label:"叶照", speaker:"叶照", kind:"person" as const, actor:"/art/secret-pact/ye-zhao-field-v1.webp",
      x:70, y:79, foot:{x:70,y:86},
      speech:invitation ? "拓图背面还空着。要同去，先在这里写明白，省得到时三张嘴各说各的。"
        : uponArrival ? "石栏这道凹口能下钉。药屑能探风向。若要省药也成，第一下回风得咱们自己扛。"
        : dividing ? "这枚玉简受法就碎，抄不出第二份。拓图背面还有咱们的签字，谁也别先伸手。"
        : p.aggressor === "rival" ? "贺崇，把剑放下。我看得分明，是你先动的手。" : "当初约好谈妥再取。是你先坏约，这一次我不会替你护阵。" },
  ];
}
