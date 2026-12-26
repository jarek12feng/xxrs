import type { GoldenStory } from '../golden-story/state';
import type { OuterSea } from './state';
import { chairYear, lifeAt, lives } from '../timeline/cultivators';
import type { State } from '../world';

export function ferryPeople(month: number) {
  return (["gu", "ye"] as const).filter(person => month < lives[person].end);
}

export function ferryRegister(month: number) {
  const gu = lifeAt(lives.gu, month), ye = lifeAt(lives.ye, month);
  const bank = gu.gone
    ? "顾沧遥已寿尽。澄渊宗的船工仍照他留下的桩位修堤。"
    : `顾沧遥 · 澄渊宗${gu.stage}修士，修复古渡潮堤。`;
  const chart = ye.gone
    ? "叶问苓已寿尽。衡璇院的弟子接过了校勘潮图的差事。"
    : `叶问苓 · 衡璇院${ye.stage}阵修，校勘宗门观潮阵图。`;
  return bank + chart;
}

export function ferryReturn(s: State, person: "gu" | "ye") {
  if (s.month >= lives[person].end) return { scene: "", speech: [] };
  const shared = s.outerSea.pact === "share";
  if (person === "gu") {
    const ascended = lifeAt(lives.gu, s.month).stage === "元婴";
    return {
      scene: ascended ? "顾沧遥抬掌，堤前两道逆浪分向左右。" : "顾沧遥从桩上跃下，拱手见礼。",
      speech: [
        ascended
          ? "道友，咱们如今都凝了婴。隔着这层石堤，你听得见海底那股回潮么？"
          : "远远瞧见一道婴光，我还当是哪位前辈过海。走近一看，原来是老朋友！",
        shared
          ? "还记得你在图上标的那道水线么？潮头一涨，船家就照着它往低桩上系缆。"
          : "你那条支路，我一直没往堤图上添。老泊处还给你留着呢。",
      ],
    };
  }
  const retired = s.month >= chairYear * 12;
  return {
    scene: retired ? "叶问苓搁下潮尺，身旁只铺了一张古渡水图。" : "叶问苓刚收了阵盘，指尖还沾着一滴水。",
    speech: [
      retired
        ? "归舟议席的阵盘交给弟子了。我又回古渡量水，还是这里的暗流最难算。"
        : "我这阵盘只能探到第三重暗流。你如今凝了婴，神识往下一沉，还能听见几道潮声？",
      shared
        ? "你看，两宗共用的潮图已经重描了好几回。你当年画的那个小圈，我可一笔也没改。"
        : "原卷始终封在衡璇院。有人问起那条支路，我还是那句话，得去问你。",
    ],
  };
}

/** Spoken turns authored for the two people at the ferry, never rule receipts. */
export function outerSeaDialogue(sea: OuterSea, speaker: 'gu' | 'ye', tide?: GoldenStory, month?: number): readonly string[] {
  if (month !== undefined && month >= lives[speaker].end) return [];
  if (!sea.met && month !== undefined) {
    const stage = lifeAt(lives[speaker], month).stage;
    if (stage !== "金丹" && stage !== "元婴") return speaker === "gu"
      ? ["前辈留步！脚下这段石基还没稳。", "烦请前辈移步干石上。潮头再撞一次，这儿就要塌了。"]
      : ["前辈当心，那道湿痕下头是空的。", "晚辈刚量过水位。您看，旧图上标的落脚处，眼下都沉在水里了。"];
  }
  if (speaker === 'ye') {
    if (!sea.met) return ['先别踩那道湿痕，我刚量过水位。', '道友也要入府？正好，帮我瞧一眼。照这张旧图，咱们该在哪儿落脚？'];
    if (sea.cleared === 2) return sea.pact === 'share'
      ? ['内府旧录的两道刻线对上了。我把你勘的水路连同潮时抄进了两宗往来册。', '还认得这个小圈么？我照着你画的，连缺口都留着呢。']
      : ['我收好内府原卷了。谁想打听那条支路，我叫他当面问你。'];
    if (sea.notice !== null) return sea.pact === 'share'
      ? ['共用副图在案上。你添的每道水线，我都在旁边标了潮时。', '顾道友拿那份去堤上，我把原卷封回衡璇院。']
      : ['旧卷我送回衡璇院。支路的事，船工若问起来，我只说你走过。要不要画给他们，由你定。'];
    if (sea.cleared === 1) return ['回来得正好。先拿干布把卷角压住，待水气散些，再把外府的刻线同案上的旧图对一遍。'];
    if (sea.pact !== 'none') return ['你往这儿看，我把外阵退潮的刻度标出来了。', '浪头要是先漫过石道，赶紧回来。到那时你连自己踩的哪块石头都瞧不见了。'];
    if (tide?.tideComplete) return tide.duty === 'survey'
      ? ['你改的时刻我抄好了。照旧图起船，正好要撞上头一道急流。', '这张新图怎么用，得听听勘图人的意思。']
      : ['灵脉重现那一刻，我在图上补了一笔。', '你稳住的那两块阵石后头，果然还有一股缓流。'];
    if (tide?.observations.length === 2) return ['水尺的旧痕差了半尺，堤后的回水又慢了一拍。', '咱们到图台上把两处合起来，再量一个潮期。你来校图，还是去护堤？'];
    if (tide?.observations.includes('flow')) return ['堤后的回水走得慢，主流已转，它还没转。', '还得去潮尺那头，刻下今日满潮的水线。'];
    if (tide?.observations.includes('gauge')) return ['你刻的那一线，比旧痕差了半尺。', '先别刮旧痕。等堤后的回水也测过，再看图错在哪儿。'];
    return ['咦，画图的人把堤后的回水漏了。该不会只站在船头瞧了一眼吧？', '两处刻度都看过，再谈图怎么分。水可不会照着旧纸走。'];
  }
  if (!sea.met) return ['这边的石基还没稳，道友脚下留神。', '你也来探这片海？先站到干石上，咱们再说。'];
  if (sea.cleared === 2) return sea.pact === 'share'
    ? ['旧堤补齐了。你给的潮图摊在系缆处，靠哪一段岸，船工抬眼就能见。', '来，拉一拉这根缆。新补的桩已经能吃住力了。']
    : ['阵眼还在旧桩下。老图我看惯了，闭着眼都摸得着那几道水线。', '你那段支路自己收着。若哪日涨水堵了老泊处，我在缆桩上给你留个记号。'];
  if (sea.notice !== null) return [
    sea.pact === 'share'
      ? '你交来的副图我带去潮堤了。船家照你标的水线找靠岸处，缆绳得从低桩上过。'
      : '旧卷里记的靠岸处还够咱们停船。你自己探出来的路，图就自己留着吧。',
    sea.reminded
      ? '会谷来信了。你若还要进内府，先把护身的物件备好，莫为了赶会期冒险。'
      : '等到了诸宗会，来会谷石台找我，咱们再坐下说。',
  ];
  if (sea.cleared) return ['可算瞧见你了！', '先把东西收好，坐下喘口气。等你歇够了，咱们再谈潮图。'];
  if (sea.pact === 'share') return ['说好了啊，你回来时往堤上瞧。我就在这儿等你。'];
  if (sea.pact === 'private') return ['行，你那段支路我就不打听了。', '回来的时候要是浪大，就往我这儿靠。堤下有个背风的地方。'];
  if (tide?.tideComplete) return tide.duty === 'ward'
    ? ['我在阵眼里看得真切。你松手以后，竟然还有一股丹元托着阵石。', '你若愿意把两张图拼在一处，我就照着图去接你。回程也省些力气。']
    : ['照你新刻的时辰入阵，正能赶在潮隙合拢前穿过去！', '还得问你一句，等你勘完水路，肯把图借给船家看么？'];
  if (tide?.observations.includes('flow')) return ['堤后的回流我记下了。', tide.observations.includes('gauge')
    ? '图台那头缺个校图的，堤上也缺双手。你挑一处，另一处我来。'
    : '叶道友在潮尺旁，劳你过去帮她刻下满潮那一线。'];
  return ['瞧，潮一退，那几级石阶就露出来了。', '你打算从哪儿回来？跟我说一声，省得我在堤上瞧见艘空船就心慌。'];
}
