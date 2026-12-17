// Only an actual, dated arrival can leave a trace on the sill.
export function letterTrace(id: string) {
  switch (id) {
    case "race:cart:lesson":
      return "一封信压在门下，落款是巩砚。隔着信纸，你摸到两道深深的车辙。";
    case "race:cart:passed":
      return "听松药队的信封上还盖着那面小旗。往常巩砚落款的地方，换了一行陌生的小楷。末尾歪歪斜斜，补了句「是我，老三」。";
    case "race:pei:foundation":
      return "裴逐风寄来的信纸上有一道极细的剑气，沿着折痕绕了一圈，竟又收回了纸里。";
    case "race:pei:golden":
      return "裴逐风的信纸带着海腥气。指尖才碰到那个「丹」字，两道剑光便从纸背一闪而过。";
    case "he-chong:practice:wind":
      return "断碑驿来了信。信纸当中一道直痕，左右两道弯痕，旁边写着贺崇新招的名字。";
    case "he-chong:practice:cord":
      return "断碑驿的信里夹着一截绳头。绳股上横着一道细痕，恰好有剑鞘口那么宽。";
  }
}
