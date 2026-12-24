export const resultText = {
  none: "",
  careful: "你在浅廊采得凝露灵草4，沿绳平安返渡。",
  deep: "你辨清深处潮纹，带回凝露灵草6、玄铁料2。",
  retreated: "深廊石脊两侧的潮纹叠成一线。你循亮纹走到折角，第二股回水却从脚后涌上来，只得攥绳退回。带回灵草2，擦伤增加1。",
  interrupted: "探潮途中停了下来，行装已经用去，未能带回材料。",
};

export function surveyReport(t: import("./index").TideSurvey) {
  if (t.finding === "eye") return "泉底阵眼旁另有一片药床。共带回凝露灵草30、玄铁料2。";
  if (t.finding === "pattern") return "你拓下匣底潮纹，带回养神丹1瓶、凝露灵草6、玄铁料2。";
  return resultText[t.outcome];
}
