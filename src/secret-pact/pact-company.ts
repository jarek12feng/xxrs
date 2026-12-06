import type { SecretPact } from "./state";

export function pactCompany(p: SecretPact) {
  if (p.hazard || p.site === "brokenStele") return [];
  const invitation = p.site === "away" && (p.stage === "none" || p.stage === "declined");
  const uponArrival = p.site === "zhaoxuan" && p.stage === "promised";
  const dividing = p.site === "zhaoxuan" && p.trial === "division" && p.stage === "inside";
  const disputed = p.site === "zhaoxuan" && p.stage === "betrayed";
  if (!invitation && !uponArrival && !dividing && !disputed) return [];
  const heX = dividing || disputed ? 18 : 32;
  const yeX = dividing || disputed ? 80 : 70;
  return [
    { id:"he-chong", label:"贺崇", speaker:"贺崇", kind:"person" as const, actor:"/art/secret-pact/he-chong-field-v1.webp",
      x:heX, y:81, foot:{x:heX,y:85},
      speech:p.stage === "declined" ? "上回你说不去，我听见了。我的手还是老样子；你若改了主意，咱们再议。"
        : invitation ? "我这只手，提剑久了就不听使唤。听说照玄府里有补脉的法，我得去一趟。"
        : uponArrival ? "风从门里倒着吹。我替你们顶住门边，你听叶照的，看好脚下。"
        : dividing ? "我右手握剑，连一趟都练不完了。灵石我都带来了。玉简能让给我么？"
        : p.aggressor === "rival" ? "我等不起了。这枚简我先拿，你若不服，剑上见。" : "你的手先伸出去的。现在要我还当什么都没发生？" },
    { id:"ye-zhao", label:"叶照", speaker:"叶照", kind:"person" as const, actor:"/art/secret-pact/ye-zhao-field-v1.webp",
      x:yeX, y:79, foot:{x:yeX,y:84},
      speech:p.stage === "declined" ? "上次没落款，你的名字我空着呢。拓图在这儿，先看也成。"
        : invitation ? "拓图背面还空着。要同去，先在这里写明白，省得到时三张嘴各说各的。"
        : uponArrival ? "石栏这道凹口能下钉。药屑能探风向。若要省药也成，第一下回风得咱们自己扛。"
        : dividing ? "这枚玉简受法就碎，抄不出第二份。拓图背面还有咱们的签字，谁也别先伸手。"
        : p.aggressor === "rival" ? "贺崇，把剑放下。你要治手，也不能拿剑逼人给你。" : "我是信你，才把归绳交到你手里。如今绳就在台上，你自己拿。" },
  ];
}
