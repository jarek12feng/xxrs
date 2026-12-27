// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, h } from "vue";
import { estateSnowDepartureCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";

it("古道续战重现悬足与金青回流，退回岸上后人、同伴和阵纹各归其位",()=>{
  const p = journeyPlayer(estateSnowDepartureCheckpoint(false));
  p.act({kind:"travel",destination:"frontier"});
  p.send({type:"advance",activity:"work",months:12});
  p.act({kind:"routePrepare",route:"frontier",method:"service"});
  p.act({kind:"routeChoose",route:"frontier",choice:"careful"});
  p.act({kind:"battle",battle:"frontier"});
  p.act({kind:"move",move:"guard"});
  const host = document.body.appendChild(document.createElement("div"));
  function view() {
    const app = createApp({render:()=>h(FoundationPanel,{game:p.state,busy:false})});
    app.mount(host);
    return app;
  }
  let app=view();
  try {
    expect(host.querySelector('.foot-current[data-current="lift"]')).toBeTruthy();
    expect(host.textContent).toContain("玉环里露出一截足枢");
    app.unmount();
    p.act({kind:"withdraw"});
    app=view();
    expect(host.querySelector(".foot-current")).toBeNull();
    const x=(selector:string)=>parseFloat(host.querySelector<HTMLElement>(selector)!.style.left);
    expect(Math.abs(x(".foundation-player")-x(".companion-figure"))).toBeGreaterThan(10);
  } finally { app.unmount();host.remove(); }
});
