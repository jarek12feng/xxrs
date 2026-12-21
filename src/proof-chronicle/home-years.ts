import type { State } from "../world";
import type { ChronicleEntry } from "./state";

type Calendar = Pick<State, "age" | "month">;

// 阿禾与主角同年。旧档未必十四岁启程，重要的是落款时的年纪。
export function ageAtMonth(s: Calendar, month: number) {
  return Math.floor((s.age - s.month + month) / 12);
}

const home = {
  ferry: {
    sender: "阿禾",
    ticket: "阿禾把早船票夹在信里。「你爹新搭了两床晒架，白芷还堆在檐下。你回来搭把手，我到渡口等你。」",
    visit: "回药乡替她晒药",
    arrival: "船还没靠稳，阿禾就把手伸过来。「先把药囊给我。你爹在院里等着呢。」",
    return: "白芷晒足了日头。你要回山那天，阿禾叫你先吃饭，她去替你跟船工打招呼。",
    leave: "阿禾把留给你的船位让给了替工。此后药船再没有捎来她的私函。",
    mail: "那副架子换了条腿。你爹闲不住，又来翻药，我叫他坐下拣。下回走时，吃完饭再去赶船。",
    now: "渡口那间小药铺，还是父亲翻药，阿禾跑船。",
  },
  family: {
    sender: "阿禾",
    ticket: "信尾多了个小手印。「我闺女也要给你写信。你爹如今坐着拣药，抬不动架子了。趁白芷出土，回家住几个月吧。」",
    visit: "回去陪爹晒药",
    arrival: "渡口铺了石阶。阿禾牵着女儿，指指你腰间的药囊。「瞧，娘头一回绣字，歪成这样。」",
    return: "父亲用竹刀在晒架上补了一道刻痕。阿禾的女儿踮着脚去比，离你当年的个头还差一掌。",
    leave: "阿禾一家接下了晒药的活。船票退回去以后，再没见她的私函。",
    mail: "你走那天，闺女偷着在架上也刻了一道，脚下还垫着砖呢。你爹看见了，没揭穿她。",
    now: "渡口铺了石阶。父亲搁下扁担，在檐下拣药。阿禾的女儿已会替药铺收船票。",
  },
  grey: {
    sender: "阿禾",
    ticket: "阿禾的字大了许多。「你爹走后，旧宅的钥匙一直搁在我这儿。今春拆老晒架，你要是回来，咱俩再晒一季白芷。」",
    visit: "回旧宅，陪阿禾晒药",
    arrival: "渡头那位白发婆婆从你身边走过去，又折回来捏住药囊。「这歪歪的禾字……是我绣的。你怎么还带着？」",
    return: "阿禾把父亲刻过身高的那根架腿锯了下来。「这截别烧。」你们把它钉在老屋门边，紧挨着新门闩。",
    leave: "你退回了船票。旧架拆下，换成石台。自那以后，药船再没带来阿禾的私函。",
    mail: "门边那截木头，我叫外孙上了桐油。小子量过了，说你当年只比他高一指。他还想见见你。",
    now: "父亲已故。儿时的伙伴有的拄起了杖，阿禾把船账交给了女儿。新晒场挪到了梨树南边。",
  },
  heirs: {
    sender: "阿禾的外孙",
    ticket: "「外婆阿禾临终前，嘱我认准歪绣的『禾』字。您父亲的旧宅要修屋顶了，可肯回来看看？院里还晒得一季药。」",
    visit: "认旧药囊，回老屋晒药",
    arrival: "阿禾的外孙拿出半张绣样，比过囊上的歪字，双手将药囊递还。「外婆说，您认得这道结。」",
    return: "你把晒好的白芷装进旧药囊。阿禾的外孙将活结留长了一弯，跟她当年一模一样。",
    leave: "阿禾的外孙把票转给了补瓦的师傅。此后药船再没捎来这家的私函。",
    mail: "屋瓦补齐了。那天您教的活结，孩子们都会打了。外婆留下的绣样，我夹回了旧账里。",
    now: "父亲和阿禾都已故去。阿禾的外孙在新埠收药，渡头那间铺子已改成了药仓。",
  },
  register: {
    sender: "药乡管谱人",
    ticket: "「重修药乡族谱，在旧宅梁下寻得一张绣样，背后是您的名字。烦请来认旧物，帮着把这一季白芷翻晒完。」",
    visit: "回药乡认谱，重开晒场",
    arrival: "管谱人翻过几代人的名字，才找到父亲那一页。阿禾的绣样夹在里面，针孔里还留着一点青。",
    return: "晒药的孩子把一片白芷压进新谱。旧宅梁下，你的名字旁添了一行小字，「此年归过」。",
    leave: "管谱人退了船位，把青线绣样压进旧谱。往后的药船只送公牍。",
    mail: "白芷已入仓。谱里那行「此年归过」，有个孩子念了三遍，又问下次该在哪一页等您。",
    now: "药乡已换了几代人。梨树后的旧宅作了谱堂，翻过几页泛黄的族谱，才见父亲和阿禾那一辈的名字。",
  },
};

export function homeYears(s: Calendar, month = s.month) {
  const age = ageAtMonth(s, month);
  const stage = age < 30 ? "ferry" : age < 55 ? "family" : age < 82 ? "grey" : age < 120 ? "heirs" : "register";
  return { age, stage, ...home[stage] };
}

// Freeze the cast for all three months of one visit, including an interrupted return.
export function homeVisit(s: State) {
  const due = s.proofChronicle?.homeReturnAt;
  return homeYears(s, due === undefined ? s.month : due - 3);
}

export function homeMemory(s: State, entry: Pick<ChronicleEntry, "fact" | "month">) {
  if (entry.fact !== "returnHome" && entry.fact !== "leaveHome") return;
  const at = homeYears(s, entry.month);
  const coming = entry.fact === "returnHome";
  const waiting = coming && s.month < entry.month + 3;
  return {
    sentence: coming ? `${at.age}岁，你应下了药乡三个月的晒药活。` : `${at.age}岁，你把药乡的船票退了回去。`,
    detail: coming ? waiting ? at.arrival : at.return : at.leave,
    sender: at.sender,
  };
}
