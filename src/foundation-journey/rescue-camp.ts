import type { State } from "../world";

export function rescueCampWitness(s: State) {
  const q = s.foundationJourney;
  if (s.realm !== 1 || s.status !== "alive" || s.secretPact.site !== "away" || q.location !== "frontier" || q.duel || q.rescue !== 4) return;
  const foot = {x:68, y:86};
  if (q.target === "party") return {
    name:"闻岑", foot, actor:"/art/foundation-journey/wen-cen-return-v1.webp",
    words:"我在断阶上数漏了一个，又回去找。行囊扔那儿就扔那儿吧。刚才吃饭，我挨个递的碗，这回一个也没漏。",
    scene:"闻岑两手空空，进门前又回头看了一眼。程砚把温着的最后一碗推给了他。",
  };
  if (q.target !== "companion" || q.whereabouts !== "rescued") return;
  if (s.social.gender === "male") return {
    name:"苏婉宁", foot, actor:undefined,
    words:"第一块路标石翻下去的时候，我差点也跟着伸手。幸好还留了第二道记号。下回画这段路，我要从回程那头量起。",
    scene:"苏婉宁把断绳拉直，沿着桌边将两道退路比给你看。指腹上还压着一道绳印。",
  };
  return {
    name:"尹照川", foot, actor:undefined,
    words:"阵盘卡住了，我只好撒手。可惜，就差最后一扣……哎，你还记得是怎么扣的么？趁我这手还没忘，快帮我比一比。",
    scene:"尹照川把借来的纸展在膝上，两指压住纸角，另一只手比出原来握阵盘的姿势。",
  };
}
