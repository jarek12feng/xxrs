import type { Mist } from "./mist";

export function archiveMargin(m: Mist): string {
  if (m.garden && m.station)
    return m.firstRoute === "garden"
      ? "你先在名单里找那支折返回山的药队，石角记得他们。再看页边，两排短线与后来在废驿抄下的归阵节拍相合。"
      : "你先对上废驿那排归阵刻线。沿线找到的护送名单里，正有石角后来提过的那趟折返。";
  if (m.garden) return "一趟药队的行程在册上写了两遍，一去，一回。你摸到怀里的引灯叶，记起石角说过，他们回山是为了接人。";
  if (m.station) return "页边有两排刻线，一去一回。你在废驿辨过这套节拍，认出了朝外的那一排。";
  return "册角压着半枚护路印，纸上还留着陈渡的落款。";
}

export function homeAccount(m: Mist, companion: string, letterAtHome: boolean,archive=false): string {
  const evidence = m.garden && (!m.station || m.firstRoute === "garden")
    ? "你先放下一片引灯叶，讲起石角亲眼见过的那支药队。他们已走出山口，又回头去接人。"
    : "你先把废驿的两排刻线描在纸上，讲清那封旧信为什么迟了这么多年。";
  if(archive)return evidence+"掌簿人取出陆家的护路印。你将它按在护送名单上，和末行那枚旧印分毫不差。";
  if (letterAtHome) {
    const extra = m.partner === "companion" ? `${companion}替你在页脚添上约好的撤退信号。` : "";
    return evidence + extra + "郁青把副本包好，托下趟药船捎去陆家，让陆迟和他母亲也能读到这段经过。";
  }
  if (m.partner === "luchi")
    return evidence + "陆迟没有等你念名单，自己伸手把父亲的护路印按在那一行旁。“这一段我同你走过。回去了，让我来讲。”他把拓页折好收进怀里。";
  if (m.partner === "companion") {
    const memory = m.vow === "steady"
      ? "“你先把归绳系在我手腕上，我才敢把手里的这一页递出去。”"
      : "“那时候我看不见你，听见你回了信号，才敢往前走。”";
    return evidence + `陆迟低头把父亲的名字抄下来。${companion}伸手按住被风掀起的纸角。${memory}`;
  }
  return evidence + "陆迟始终没有插话。等你说到护送名单，他才从衣襟里取出那枚护路印，隔着薄纸摸了摸父亲的名字。";
}

export function shrineOath(m: Mist, partnerName: string, exposed: boolean,archive=false): string {
  const reply = archive?"你拓下整行字，收进陆家旧簿。": partnerName === "陆迟"
    ? exposed
      ? "陆迟展开旧拓。纸上歪斜的「山」字正合在末尾。“爹，原来前头还有这么多字。”"
      : "陆迟把灯往上举了举。“最后那个‘山’字，总往右偏。是我爹写的。”他在墙边站了很久。"
    : m.partner === "companion"
      ? `${partnerName}把纸贴稳，你拓下整行字，折好留给陆迟。`
      : "你用肩膀抵住被风掀起的拓纸，把这一行字完整带给陆迟。";
  return "灯光擦过灰泥，墙缝里显出一行细字：若我未归，先带其他人下山。" + reply + "墙后那间避难室里还有一盏空灯。你替它添上灯油，让下趟药队也能找到门。";
}
