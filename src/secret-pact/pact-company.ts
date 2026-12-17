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
      speech:p.stage === "declined" ? "道友，上回是我性急了。你要是改了主意，我这儿还给你留着位置。"
        : invitation ? "在下澄渊宗贺崇。道友见笑了，我这右手一握剑就抖，想去照玄府求个补脉的法子。"
        : uponArrival ? "风从门里倒着吹。我替你们顶住门边，你听叶照的，看好脚下。"
        : dividing ? "我如今用右手连一套剑法都使不完。我能凑到的灵石全在这儿了。道友，能把玉简让给我么？"
        : p.aggressor === "rival" ? "还要商量到什么时候？我这只手等不了！要拦我，你就拔剑！" : "好啊，趁着验阵就来抢！你敢再往前伸半寸试试？" },
    { id:"ye-zhao", label:"叶照", speaker:"叶照", kind:"person" as const, actor:"/art/secret-pact/ye-zhao-field-v1.webp",
      x:yeX, y:79, foot:{x:yeX,y:84},
      speech:p.stage === "declined" ? "我还给你留着落款的地方呢。不急，先看看拓图吧。"
        : invitation ? "我叫叶照。道友要是肯同去，咱们先把分宝的规矩写在图背面，省得到时候说不清。"
        : uponArrival ? "石栏这道凹口能下钉。药屑能探风向。若要省药也成，第一下回风得咱们自己扛。"
        : dividing ? "这枚玉简受法就碎，抄不出第二份。拓图背面还有咱们的签字，谁也别先伸手。"
        : p.aggressor === "rival" ? "贺崇，收剑！你要治手，咱们可以再谈。你拿剑指着谁呢？" : "我还替你守着退路呢，你倒先动了手。归绳就在台上，自己拿吧。" },
  ];
}
