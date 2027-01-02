// Play through the public choices. Read the exposed targets just as on the
// battle screen, otherwise follow a visible counter or defend a hidden move.
export function counter(
  list: { id: string; text: string; advice?: string; blocked: string }[],
) {
  if (list.some((a) => a.id === "auto" && !a.blocked)) return "auto";
  const target = list.find(
    (a) =>
      /^ward(Left|Right)$/.test(a.id) &&
      /袖口收紧|草茎低伏|碎石倒飞|影合|逆行|落叶逆飞|丹气外泄|水面起纹|锁扣松动|雷光倒卷|衣摆先动|碎星外涌|界光渗出|渡钟震响|星芒逆转|水纹向内|盐霜消融/.test(
        a.text,
      ),
  );
  return (
    target?.id ??
    list.find((a) => !a.blocked && a.advice?.includes("破招"))?.id ??
    "guard"
  );
}
