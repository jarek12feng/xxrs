// Shared by the command list and the post-battle breakdown.
export const rescueMoves = {guard:'稳住断门',strike:'截断残纹',discern:'辨清阵流'} as const;
export const thunderMoves = {guard:'护体承雷',strike:'破开雷脉',discern:'辨势导雷'} as const;
export const lizhaoMovesByFoe = {
  han: {guard:'接刀稳守',strike:'趁隙反击',discern:'辨步截路'},
  pool: {guard:'守势护丹',strike:'破枢反击',discern:'辨影排毒'},
} as const;
