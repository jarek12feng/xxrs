const names = [
  "沈知白", "江远岫", "许云岑", "顾临川", "谢停云", "裴清晏",
  "温怀素", "林见山", "周行舟", "程问竹", "陈松声", "陆照野",
  "白归鹤", "孟青崖", "方闻溪", "柳疏桐", "钟宜川", "何枕松",
  "杜承露", "梁望舒", "叶栖衡", "苏青岳", "齐怀石", "薛鹤鸣",
  "贺景行", "韩清弦", "傅长风", "陶守真", "季听泉", "宋秋实",
  "岑修远", "袁清和", "范明渊", "罗晏山", "姚初霁", "黎远汀",
  "云栖迟", "池照寒", "商砚秋", "郁鸣泉", "卫砚舟", "贺逢春", "钟闻雪", "江观澜",
  "许庭柏", "陆乘月", "顾青岚", "温寻溪", "林归晚", "裴霁川", "周寻渡", "白澄秋",
  "秦溯川", "唐澹之", "韩牧野", "陈怀舟", "傅听澜", "苏兰舟", "梁思齐", "柳见微",
  "闻泊云", "祁霁明", "潘映竹", "段迟松", "邵怀瑾", "崔远钟", "江还照", "叶空明",
  "程望津", "卓照林", "纪衡岳", "魏行简", "方归林", "郑雪庭", "邱霁鸿", "余守虚",
  "晏知秋", "陶松泉", "宋观潮", "谢怀远", "任听雨", "齐云生", "薛含章", "黎见素",
  "尹疏雨", "季长陵", "孟云照", "袁照石", "蒋南枝", "罗栖梧", "岑见鹿", "何见星",
  "姚闻松", "范静水", "梅疏影", "白星沉", "石闻涛", "许朝霖", "沈临岳", "关怀川",
];

/** A suggestion for the form, independent of the character's game seed. */
export function randomCharacterName(current: string): string {
  const excluded = names.indexOf(current.trim());
  const count = excluded < 0 ? names.length : names.length - 1;
  const sample = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const index = Math.floor(sample / 0x100000000 * count);
  return names[excluded >= 0 && index >= excluded ? index + 1 : index]!;
}
