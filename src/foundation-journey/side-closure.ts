import type { State } from '../world';
import type { Side } from './state';
import { aftermathScene } from './aftermath';
import { destinations } from './content';

const endings = {
  estate: {
    heir: { title:'验药木牌', speaker:'阙明棠', scene:'檐下挂起验药木牌，押印的欠账与祖产契纸并排存放。', before:'祖宅的契纸留在这里。工钱先付，药材一筐筐验，不能再拿明年的收成搪塞。', after:'你挑出的旧根已换过。许芦拿了工钱回家，这一批的账，双方都看过了。' },
    shared: { title:'分圃木签', speaker:'阙明棠', scene:'药圃旁立起育苗者的木签，细渠分出几道水口，分成约留在案上供双方核看。', before:'那个“赏”字已经划了。苗是谁养活的，就该有谁的份。渠水怎么分，还得请他们自己说定。', after:'苗根移开了，水也分好了。这一季的新叶，是他们自己分给你的。往后我也按这份约来。' },
    split: { title:'新药站交接箱', speaker:'阙明棠', scene:'旧字号匾已经卸下，门边留下交接药箱，新药站的灯从路口亮起。', before:'匾卸下来了。最后一箱药还在门边，送到新站，这一页才算交清。', after:'许芦把灯挂好了。明日怎么做，由他自己定。我得回去理我的药圃了。' },
  },
  snow: {
    public: { title:'西门见证碑', speaker:'季衡', scene:'旧碑旁立起新碑，主门与西门的经过分列其上，碑前留着两束野花。', before:'名字都刻了，没来的家属不必催。下一批弟子上山，我会带他们亲自走一遍西门。', after:'你听见那个小弟子问什么了？他先问绳能送到哪儿。这一趟值了。辨闸痕的图你收着，风口里也认得出来。' },
    protect: { title:'避风石后的引绳', speaker:'温蘅', scene:'公布的副本隐去了证人住处；西门避风石后留有接应绳位，原页另行封存。', before:'住处遮去了，我的名字还在。她肯交原页，不等于答应被人追到家门口。陪我试试这处绳位吧。', after:'你一拉，我在石后就知道绳上有人。备用绳我盘好了。下回跟药队走，你也带一截。' },
    repair: { title:'西门新留引', speaker:'季衡', scene:'新留引沿西门架起，旧令与诊页仍另册保留，修好退路并没有抹去旧事。', before:'留引我扛来了。谁愿意见我，由他们自己定。眼前先让新弟子学会放绳，别再空着这条退路。', after:'刚才那根绳是他自己放稳的。你借绳回弹敲开冻闸那一下，他看得比我仔细，已经要试第二回了。' },
  },
  inn: {
    leave: { title:'驿门新路标', speaker:'亭中老人', scene:'新路标挂在驿门，旧灯留在亭里，阿团和山雀仍在檐下歇着。', before:'路标挂在外头，人就找得到了。灯让阿团留着吧。锅里还有面，要不要添一碗？', after:'窗边给你留着碗。阿团有了灯，也肯留在亭里歇着。下回路过，饿了就进来，不用带什么。' },
    roof: { title:'补好的歇脚檐', speaker:'亭中老人', scene:'漏雨处已补住，屋檐下添了干草垫，过路人把湿鞋放在火边。', before:'雨落不进来了。你瞧，已经有人来烤衣裳。空位还留着，坐下喝口热汤再走。', after:'他们把你说的浅滩记下了，还说下次带干柴来。你忙你的路，这里能遮一阵雨就好。' },
  },
} as const;

function sideEnding(s: State, side: Side) {
  const progress = s.foundationJourney.sides[side];
  if (progress.step !== 3) return;
  const entries: Record<string, {title: string; speaker: string; scene: string; before: string; after: string}> = endings[side];
  return entries[progress.outcome];
}

export function foundationRevisitMemories(s: State) {
  const sides: Side[] = ['estate', 'snow', 'inn'];
  return sides.flatMap(side => {
    if (!s.foundationJourney.aftermath[side]) return [];
    const entry = sideEnding(s, side);
    return entry ? [{ side, place: destinations[side].name, title: entry.title, speaker: entry.speaker, speech: entry.after }] : [];
  });
}

export function sideClosure(s: State) {
  const q=s.foundationJourney;
  if (q.duel || s.secretPact.site !== 'away' || !['estate','snow','inn'].includes(q.location)) return;
  const side=q.location as Side;
  const entry = sideEnding(s, side);
  if(!entry)return;
  const done=q.aftermath[side];
  const outcome=q.sides[side].outcome;
  const estateKept = {
    heir: done ? '验药的八枚灵石已结清；木牌留在檐下，往后的药材仍逐筐验收。' : '救急灵草已收入行囊；许芦正等着验收第一批药材。',
    shared: done ? '试种的谢礼已收入行囊；育苗木签和分水约留在药圃。' : '救急灵草已收入行囊；药工们正在商量分水与试种。',
    split: done ? '新配的回春散已收入行囊；药箱已经交清，药站往后的事由许芦作主。' : '救急灵草已收入行囊；最后一箱药还等着送到新药站。',
  };
  return { ...entry, side, outcome, done, speech:done?entry.after:entry.before,
    scene:side==='inn' && done ? (outcome==='leave' ? '空面碗沥在窗沿。桥头的路标已淋过几场雨，溪边的灯还亮着。' : '旅人把你画的浅滩折进包袱。火边的草鞋快烘干了，石坎上还留着能坐人的地方。') : side==='estate' && outcome==='split' && done ? '最后一箱药已送到新站，门边只留下收讫的空箱；许芦挂起的灯照着新药站的路口。' : entry.scene,
    followup:aftermathScene(s,side)!,
    portrait:side==='estate'?'/art/foundation-journey/qu-heir.webp':side==='snow'?`/characters/${entry.speaker==='季衡'?'jiheng':'wenheng'}.png`:undefined,
    kept:side==='snow' ? (done ? aftermathScene(s,side)!.result : '照夜篇已记下此次心得；在功法中比较、装配后用于后续行路。') : side==='estate' ? estateKept[outcome as keyof typeof estateKept] : '',
  };
}
