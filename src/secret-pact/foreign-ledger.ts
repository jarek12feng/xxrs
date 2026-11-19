import type { SecretPact } from './state';

type LedgerSite = Exclude<SecretPact['story']['news'], 'none'>;

export const foreignLedgers = {
  estate: {
    label: '药材货单', action: '核对药材货单', x: 36, y: 46,
    before: '两张货单用同一根草绳穿着。一张盖听松的药印，另一张的纸角还沾着盐花。',
    detail: '对照发货与回程的两张单子。',
    receipt: '你将两张货单按船期排开：听松的药送去澄渊，回船装的是海产。近几趟回单上，报损的数目一回比一回大。',
    note: '药庄货单上记着听松的药材换澄渊的海产，近几趟潮路的货损在涨。',
  },
  frontier: {
    label: '随车药签', action: '核对随车药签', x: 32, y: 50,
    before: '交卸补给时留下的药签压在桌边。正面是这批海货的来路，背面另有两道押记。',
    detail: '翻过药签，辨认护路与校图的押记。',
    receipt: '你翻过药签。澄渊的押记盖在护送潮路一栏，衡璇的押记落在新海图的校样上。两栏末尾都有承运人陶泊的画押。',
    note: '古道随车药签上，澄渊负责维护潮路，衡璇校正海图，陶泊为这趟运货画了押。',
  },
  snow: {
    label: '外宗货单', action: '核对外宗货单', x: 59, y: 65,
    before: '修阵副簿摊在旧阵旁。几笔新墨沿着褪色的阵线，补过最薄的一角。',
    detail: '对照旧阵标记与新修的阵线。',
    receipt: '你核对修阵副簿，见衡璇院修订的阵式旁仍留照霜旧标。维护者只谈怎样让雪夜的门不再失守，不敢替两宗断旧账。',
    note: '雪线修阵副簿里，衡璇院修订的阵式旁留着照霜旧标。',
  },
} satisfies Record<LedgerSite, {
  label: string; action: string; x: number; y: number;
  before: string; detail: string; receipt: string; note: string;
}>;
