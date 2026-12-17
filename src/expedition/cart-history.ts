import type { State } from "../world";

// A commission, an unfinished escort or a missing legacy field is not evidence.
export function deliveredCargo(s: State) {
  const { cleared, cargo } = s.expedition;
  if (cleared && cargo && cargo !== "tied") return cargo;
}

export function cartHistory(s: State) {
  return deliveredCargo(s) ?? (s.shortLoops.completed.cart ? "bend" : undefined);
}

const recollections = {
  guarded: {
    home: "还认得这个结么？青嶂关那把刀落下来的时候，你的手就压在这儿。车把式解下那截绳送了我。我照着又打了一遍，拿来装订这本簿子。",
    ferry: "当年你替我按住篓绳，刀口就离你两指远。今日劳你再替我按一按这张纸。我的手……",
    mark: "歪篓旁边刻着一只手，拇指正压在篓绳上。",
  },
  scattered: {
    home: "青嶂关洒了半篓药，你还记得吧？再往后，我让人把一篓药拆成两包，前车一包，后车一包。",
    ferry: "从前那半篓药，我分给了两家。两家都给我回了话。可我往家里寄了这么些信……你看看这封。",
    mark: "篓子正中横着一刀，分出两个一模一样的小药包。",
  },
  pursued: {
    home: "你那两剑快，头一道我没看清。第二道挑开刀背，我才敢伸手摸摸自己胳膊。你看，两道都记在这儿了。",
    ferry: "青嶂关那两剑，你出手比我眨眼还快。怎么到了这儿，我倒盼着你把这封信看得慢一点。",
    mark: "两道剑痕挑开刀背，下面的篓绳一笔到底。",
  },
  stopped: {
    home: "车把式说，那人倒下时离车还差一步。我拿脚量了，真就一步。你看，篓子旁这只鞋印就是我描的。",
    ferry: "在青嶂关，你没让那人挨到药车。这一封……我都不知道是谁塞进车里的。",
    mark: "尺上有一只鞋印，离歪篓只差一步。",
  },
  bend: {
    home: "你护车下坡那日，车把式回来要我把这三道短线也添进图里。最短的一道，是留给后车认路的。",
    ferry: "你护过渡口的末车，认得这三道短线吧？我托那边的车把式捎信，等来的却是这个。",
    mark: "歪篓旁刻着三道短线，豁口全朝着内弯。",
  },
} as const;

export function yuCartMemory(s: State) {
  const history = cartHistory(s);
  if (history && s.adventure.road.met) return recollections[history];
}
