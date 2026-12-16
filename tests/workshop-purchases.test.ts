import { expect, it } from "vitest";
import goldenSave from "../docs/tideblade-continuation-20261113/normal-save-month2976.json";
import { dispatch, migrateSave, validState } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { retailPrices } from "../src/economy";
import { products } from "../src/workshop/catalog";
import { preparationOutcome } from "../src/workshop/preparation";
import { workshopQuote, type WorkshopOrder } from "../src/workshop/rules";
import { createCultivator } from "../tools/cultivator-fixture";

it.each(["healing", "ward", "clarity", "spirit", "iron"] as const)(
  "%s 按份购买与单份价格一致，一次结清且回执按实际余额显示",
  product => {
    const s = migrateSave(goldenSave);
    const count = 5;
    const cost = retailPrices[product] * count;
    s.stones = cost;
    const cmd = {type:"workshop", id:"buy-in-bulk", order:{method:"buy", product, count}} as const;
    const snapshot = structuredClone(s);
    const stock = Number(preparationOutcome(s,cmd.order));
    expect(workshopQuote(s,cmd.order)).toMatchObject({quantity: count, months:0, stones:cost, error:"", herbs:0, materialCount:0});
    const after = dispatch(s,cmd);
    expect(s).toEqual(snapshot);
    expect(after).toMatchObject({stones:0, seed:s.seed, month:s.month, age:s.age, herbs:s.herbs});
    expect(after.materials).toEqual(s.materials);
    expect(preparationOutcome(after,cmd.order)).toBe(stock+count);
    expect(after.log[0]?.text).toContain(products[product].name + " 5 份");
    expect(actionReceipt(s,after,cmd)?.changes).toEqual(expect.arrayContaining([
      expect.objectContaining({label:"灵石",before:cost,after:0}),
      expect.objectContaining({label:products[product].name,before:stock,after:stock+count}),
    ]));
    expect(validState(after)).toBe(true);
    expect(migrateSave(structuredClone(after))).toEqual(after);
    expect(dispatch(s,cmd)).toEqual(after);
    expect(dispatch(after,cmd)).toBe(after);
    const short = {...s,stones:cost-1};
    expect(dispatch(short,cmd)).toBe(short);
  },
);

it("每次须购入一至一百份，不截断数量，境界、库存、事件及命令去重均生效", () => {
  const s = createCultivator("备药", "wood");
  s.stones = 100000;
  const buy = {type:"workshop", id:"order", order:{product:"healing",method:"buy",count:100}} as const;
  for (const count of [0,-1,1.5,101,NaN,Infinity,Number.MAX_SAFE_INTEGER,null,"5",false,undefined]) {
    const order = {...buy.order, count} as WorkshopOrder;
    expect(workshopQuote(s,order).error).toBeTruthy();
    expect(dispatch(s,{...buy,order})).toBe(s);
  }
  const after = dispatch(s,buy);
  expect(after.growth.medicines.healing).toBe(100);
  expect(dispatch(after,buy)).toBe(after);
  for (const product of ["ward","spirit","sword","vial","foundation"] as const) {
    expect(dispatch(s,{...buy,order:{...buy.order,product}})).toBe(s);
  }
  const blocked = {...s,pending:{kind:"meeting",id:"m"}} as const;
  expect(dispatch(blocked,buy)).toBe(blocked);
  s.growth.medicines.healing = 1e9 - 99;
  expect(dispatch(s,buy)).toBe(s);
  s.growth.medicines.healing--;
  expect(dispatch(s,buy).growth.medicines.healing).toBe(1e9);
});

it("数量不能用于委托或分炉，不加速工期也不放大产出", () => {
  const s = migrateSave(goldenSave);
  Object.assign(s,{stones:10000,study:4,herbs:100});
  for (const method of ["craft","commission"] as const) {
    const order = {product:"healing",method} as const;
    expect(workshopQuote(s,order)).toMatchObject({error:"",months:method === "craft" ? 0 : 1});
    expect(dispatch(s,{type:"workshop",order:{...order,count:5},id:"forge-many"})).toBe(s);
  }
});
