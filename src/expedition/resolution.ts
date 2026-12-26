import type { State } from "../world";
import { yuArchive } from "../timeline/cultivators";
// Read-only consequences from choices already stored. Older cleared saves can reread;
// no invented decision, extra rewards or new persistence fields.
export function expeditionResolution(s: State) {
  if (s.expedition.cleared !== 3) return null;
  if (yuArchive(s)) return {
    title: "渡尺旧簿 · 转运册上的名字",
    growth: "阵核下的转运册摊在案上。渡尺传人把郁家的旧信压在册边，替你移近了灯。",
    discovery: "药签和转运册的缺角拼在一起，朱印上“雾海废驿·阵引”六个字终于齐了。",
    evidence: "渡尺传人指着字下的横线：“郁晚舟留下的暗记，三点是救治，这一横才是扣留。那一车人都被送去了雾海。”",
    response: "郁青写在尺匣底下的小字还在：“若能把两本簿子对起来，烦给等消息的人家捎个信。”",
    route: {
      none: "青嶂让出阵眼：“旧阵已破。你打算怎么让下一队人过关？”",
      legacy: "旧路旁，药队收好抄本，照着名册逐户送信。",
      sword: "药车沿着新路过关。石刻已毁，渡尺传人把还能辨出的名字誊上车板。",
      medicine: "药站的求医簿留着郁晚舟的名字。翻了几页，后面又添了几家托问的落款。",
      array: "渡尺传人在开关时刻旁添了一栏。有人还没赶到，就把名字记在下一班里。",
    }[s.adventure.road.solution],
    next: s.adventure.mist.station ? "废驿的交接簿已核过，郁家旧信与药签可放在一处对读。"
      : "沿雾海来信里的水路去废驿，对一对交接簿上押送药工的车号。",
  };
  const discovery =
    "傀儡阵核裂开，一卷转运册滚到脚边。你把药签往缺角上一贴，朱印恰好合成“雾海废驿·阵引”六个字。郁青逐行念出药工的名字，念到末尾，声音低了下去：“被扣作阵引……这一车，全送去了雾海。”";
  const evidence =
    "郁青把两页纸对着灯一照：“我姐的校药暗记！三点是救治，底下这一横是扣留。她另抄了一份，夹在药签里送出来的。”青嶂揭下傀儡颈后的符纸：“我的守阵符什么时候抽过人的灵息？有人改了它，拿我的关口截药队！”";
  const rescue = {
    roots:
      "郁青解下药签上的细绳，照着你腕上的护根结，给名册也系了一个：“山祠那株草，明年就能结籽了吧？等我姐回来，带她去瞧瞧。”",
    supplies:
      "郁青把名册挪到灯下：“我姐常说，先救眼前的人。你把药送回渡口那晚，温蘅忙着敷药，连灯都腾不出手来挑。”他挑亮了灯芯：“来，咱们把名字再核一遍。”",
    legacy:
      "郁青把药签推到灯下：“先前没把姐姐的事说清。你看她写的这个‘药’字，草字头总分成两截。我小时候也跟着她这么写。”",
    none: "郁青把药签推到灯下：“帮我举会儿灯吧，我得把名单再抄一份，明早好托药队捎下山。”",
  }[s.adventure.rescueChoice];
  const route = {
    none: "青嶂让出阵眼：“转运册先收好。你亲手破的阵，打算怎么让下一队人过关？”郁青没有催你，先把名单抄了一份交给山下药队。",
    legacy:
      "郁青收起备份：“我们沿旧路过去，至少先把名单送出去。”青嶂接过名册，答应留意仍未归来的药工。",
    medicine:
      "药站的第一盏灯亮起。郁青把姐姐的名字留在求医簿上：“万一我姐自己走回来了呢？她知道上这儿来找我。”青嶂将茶碗推到你面前，答应替他守着这一页。",
    sword:
      "药车驶过新路。郁青将残存的名字抄在车板上：“多一辆车，就能多接几个人。但石上的名字没了，纸上的不能再丢。”青嶂没有接茶，只把一片有字的碎石放进他的手里。",
    array:
      "郁青在通行时刻旁加了一栏“接人”：“我会按约回来。有人没到，就给他留下一班。”青嶂点头，让他亲手敲响开关的三声木杖。",
  }[s.adventure.road.solution];
  return {
    title: "名单上的人，原来还在等归途",
    growth: s.adventure.road.stage === "pass" && !s.adventure.road.passed && s.adventure.road.solution === "none"
      ? "扁担一颤，最后一担药越过了阵口。青嶂收起封阵杖：“连阵核都叫你破了。往后这条路怎么走，你来挑。”"
      : "青嶂收起封阵杖：“好，连阵核都叫你破了。我这根杖也该收起来了。往后想从哪儿过关，你自己挑吧。”",
    discovery,
    evidence,
    response: rescue,
    route,
    next: "最后一页有姐姐留下的短句：“若我未归，去雾海废驿查交接簿，别只问活着的人。”你们已知道药工被送往哪里，却还不知道她是否也在其中。旅亭的归路记好后，循雾海来信前往废驿，核对这批人的去向。",
  };
}

export function expeditionMistEcho(s: State, action: string) {
  if (s.expedition.cleared !== 3) return "";
  if (yuArchive(s) && action === "share")
    return s.adventure.mist.station ? "你把交接簿上“随队救治”那一栏抄下，连同转运册交给掌簿人。两页上的车号对上了。"
      : "掌簿人收起转运册：“交接簿还没核过，郁晚舟这一栏先留着。”";
  if (action === "accept")
    return "你把青嶂关的转运册与来信放在一起。两份纸上都有雾海废驿的朱印；这一趟还要替郁青核对被扣药工的交接记录。";
  if (action === "decode")
    return "废驿交接簿上的车号和转运册对上了。“随队救治”一栏，郁青姐姐的暗记旁还挤着一行小字：“车后还有伤者，出阵前再点一遍人。”再往后翻，纸上只剩水渍。";
  if (action === "share" && !s.adventure.mist.station)
    return "你把转运册还给郁青，告诉他废驿的交接簿还未核实。他另铺了张纸：“那就先给这几户捎信。我姐那一栏……先空着。”";
  if (action === "share")
    return "郁青读到“随队救治”，慢慢松开攥皱的药签：“她跟着药车进去了。那出阵呢？出阵的簿子在哪儿？”他翻到最后一页，抚平了纸角：“这份留给我吧。我挨家去问。”";
  return "";
}
