import type { State } from "../world";

// A ferry preparation replaces the first visit to the stove or rope, never the
// player's choice at the apothecary. Rescue growth still settles only once.
export const ferryCraft = {
  wood: {
    breath: "识草 · 放缓呼吸，辨一辨包里的药香",
    sensed: "第三息，苦里透出一点甜。你隔着布摸准了那片凉叶。",
    question: "布上有青瘴粉，叶子倒还鲜活。",
    offer: "识草 · 揉叶备一包避瘴药",
    method: "medicine",
    result: "你从篾缝里挑出几片甜叶，揉开裹进干布。青瘴粉一沾叶汁便退了。陆迟把篓口朝你一递：“剩下的叶子也收好，进林子用得上。”",
    reply: () => "青痕真退了！药包你拿着。上山让温药师再瞧瞧？",
  },
  sword: {
    breath: "听风 · 放缓呼吸，听一听包里的轻响",
    sensed: "第三息，风歇了。包角还有一声细颤，指尖摸到一片凉叶。",
    question: "绳头在篓底响，结上还沾着青瘴粉。",
    offer: "听风 · 听绳辨响，与陆迟试归绳",
    method: "guide",
    result: "你听着篾片下的细响，抽出夹层里的归绳。轻扯两下，陆迟立刻松了手：“我爹也用这暗号！进山你走前头，我在后头接人。”",
    reply: (s: State) => s.qiJourney.traces?.includes("wakeShard")
      ? "两下就退，记牢了。方才你伸手那一下，水竟往两边分开了！"
      : "两下就退，记牢了。咦？渡船边那根断翎，怎么逆着水声打转？",
  },
} as const;

// Each lead points at an existing, optional physical finding. Merely passing
// through a scene, or having the aptitude on a loaded game, teaches nothing.
const rescueWays = {
  sturdy: {
    route: "medicine", benefit: "药谷护篓先成一回", opening: "你用伏肩劲把药篓托上高石，灵貂头一扑落了空。",
    trace: "mortar", method: "ward", name: "山岳之骨",
    lead: "灯焰一晃，石缝里的人影也跟着沉了沉肩。",
    label: "以伏肩劲替妖修扛门",
    result: "你照石刻沉肩，石门压下的一刻，腰背猛地一挺。守祠妖修腾出手，把药工从门下拽了出来。你架着他退下石阶。",
  },
  insightful: {
    route: "wander", benefit: "古阵可先拆一枢", opening: "你照逆水步踏过两道阵线，铜卫尚未抬臂，第一处阵枢已经熄了。",
    trace: "moss", method: "medicine", name: "明心善悟",
    lead: "坡下一滴水，眨眼又回到了苔上。",
    label: "踏逆水步，逆流送药",
    result: "你照苔下水珠的走法倒踩三步，落在阵流背面。药工腰间的药囊还在，你取了片叶子揉开，捂住他的口鼻，扶他原路退回。",
  },
  perceptive: {
    route: "sect", benefit: "试刀可先破一招", opening: "你听出木桩背后的刀风，贴地一转，第一枚铜铃响了。",
    trace: "splitCone", method: "guide", name: "灵台清明",
    lead: "风歇了，地上的两截松枝还在相碰。",
    label: "辨出暗劲，以归绳截阵",
    result: "阵门一明一暗。你盯着绳尾，等第二股暗劲到了才甩绳。红绳绕住药工的腰，你和陆迟一齐收手，把人从断门下拉了出来。",
  },
} as const;

export function masteredRescue(s: State) {
  const way = rescueWays[s.aptitude];
  return s.social.gender === "male" && s.adventure.step === "done" &&
    !!s.qiJourney.traces?.includes(way.trace) && s.adventure.method === way.method;
}

export function rescueWay(s: State) {
  const way = rescueWays[s.aptitude];
  return s.social.gender === "male" && s.realm === 0 && s.qiJourney.traces?.includes(way.trace)
    ? way : undefined;
}

// Both the finding and the final rescue method matter. A player who
// mastered the same method by hand in the shrine gets the same opening.
export function shrinePractice(s: State) {
  const way = rescueWay(s);
  return way && s.adventure.step === "done" && !s.qiJourney.gates &&
    s.adventure.method === way.method ? way : undefined;
}

export function openingLead(s: State) {
  if (s.social.gender !== "male" || s.realm !== 0) return "";
  const { step, ready, clue } = s.adventure;
  const way = rescueWays[s.aptitude];
  if (step === "shrine") {
    if (rescueWay(s)) return way.name + " · " + {
      mortar: "石门压下来，恰好抵在石刻那人的肩头。",
      moss: "门前有一道雾，正循着石纹往回流。",
      splitCone: "一道阵光，两声绳响。第二声和枝背的震颤一样轻。",
    }[way.trace];
    if (way.trace === "mortar") return way.name + " · " + way.lead;
  }
  if (step === "forest" && way.trace !== "mortar")
    return way.name + " · " + (rescueWay(s) ? way.trace === "moss" ? "脚下的雾也在逆流，和苔间的水一样。" : "铃响过一声，掌心又跟着震了一下。" : way.lead);
  if (step === "apothecary" && ready && s.path === "wood" && !s.qiJourney.traces?.includes("seedShell"))
    return "识草 · 窗下的药匾里有粒裂开的草籽，闻着还有一丝生气。";
  if (step === "ferry" && clue && s.path === "sword" && !s.qiJourney.traces?.includes("wakeShard"))
    return "听风 · 渡船边有根断翎，逆着水声打转。";
  return "";
}

// The apothecary can change a preparation. Read the method that brought the
// worker out, never the character's current manual or a discarded ferry kit.
export function rescueWitness(s: State) {
  const a = s.adventure;
  if (a.step !== "home" && a.step !== "done" || a.method === "none" || a.rescueChoice === "legacy") return;
  return {
    ward: {
      friend: "刚才门一沉，我腿都软了。你肩膀还抬得起来么？",
      teacher: "听药工说，门压下来你一步没退。下回随许照岚去药谷，替她稳住药篓。",
    },
    guide: {
      friend: "隔着石门，你一扯绳，我就知道该接人了。往后还用这暗号！",
      teacher: s.journey.branch !== "none"
        ? "陆迟把你们隔门救人的事讲给我听了。来，把这道绳结也教给新来的弟子。"
        : s.qiJourney.narrative.initiation.kit === "independent"
          ? "陆迟说，隔着石门他也认得你那一扯。下回药队出山，愿不愿再帮他们看一程？"
          : "陆迟说你们隔着门也能合力救人。入了门，来我这儿领一张试刀帖。",
    },
    medicine: {
      friend: "你扶他出来的时候，我闻见一股药香。那味药，你教我认一认成么？",
      teacher: "听药工说，阵里还有一条生路。你带他走出来了，可愿再去探探古阵？",
    },
  }[a.method];
}
