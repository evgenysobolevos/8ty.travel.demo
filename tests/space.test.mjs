import test from "node:test";
import assert from "node:assert/strict";
import { step, seed, totals } from "../src/space/state.mjs";
const item = { ref: "item", name: "Trip", price: 3000, auto: true };
const ctx = { allowed: true, items: [item] };
const req = { type: "request", id: item.ref, price: 3000, consent: true };
const move = (s, type) => step(s, { type, id: "T-1" }, ctx);
test("L1 records handoff only", () => {
  const s = step({ ...seed(), mode: 1 }, req, ctx);
  assert.equal(s.jobs[0].status, "link");
  assert.throws(() => move(s, "pay"));
});
test("L2 requires acceptance, never charges twice and reverses the payment only", () => {
  const first = step(seed(), req, ctx);
  assert.throws(() => move(first, "pay"));
  assert.throws(() => step(first, req, ctx));
  const paid = move(move(first, "accept"), "pay");
  assert.equal(totals(paid).earned, 0);
  assert.throws(() => move(paid, "pay"));
  const done = move(paid, "finish");
  assert.equal(totals(done).earned, 3000);
  const refund = move(done, "refund");
  assert.equal(totals(refund).paid, 0);
  assert.equal(totals(refund).spent, 85);
  assert.throws(() => move(refund, "refund"));
});
test("L3 needs write scope, a supported item and sufficient limit", () => {
  const s = { ...seed(), mode: 3 };
  assert.equal(step(s, req, ctx).jobs[0].status, "confirmed");
  for (const [state, c] of [
    [s, { ...ctx, allowed: false }],
    [{ ...s, limit: 10 }, ctx],
    [s, { ...ctx, items: [{ ...item, auto: false }] }],
  ]) {
    assert.equal(step(state, req, c).jobs[0].status, "queued");
  }
});
test("unknown outcome keeps hold, reconciliation never rebooks", () => {
  const s = step({ ...seed(), mode: 3 }, { ...req, timeout: true }, ctx);
  assert.equal(totals(s).held, 45);
  assert.throws(() => step(s, req, ctx));
  assert.throws(() => move(s, "pay"));
  const v = move(s, "verify");
  assert.equal(v.jobs.length, 1);
  assert.equal(totals(v).held, 0);
  assert.throws(() => move(v, "verify"));
});
test("stale prices, closed stay, hidden service, insufficient wallet or missing consent stop execution", () => {
  for (const [s, r, c] of [
    [seed(), { ...req, price: 10 }, ctx],
    [seed(), req, { ...ctx, closed: true }],
    [seed(), req, { ...ctx, items: [{ ...item, hidden: true }] }],
    [{ ...seed(), budget: 0 }, req, ctx],
    [seed(), { ...req, consent: false }, ctx],
  ])
    assert.throws(() => step(s, r, c));
});
test("test invitations cycle locally without guest contact", () => {
  let s = seed();
  for (const state of ["ready", "opened", "off"]) {
    s = step(s, { type: "invite" });
    assert.equal(s.invite, state);
  }
});

test("partner reward needs activation, payment and completion and reverses on refund", () => {
  for (const invite of ["off", "opened"]) {
    const items = [{ ...item, partner: true, price: 10000, auto: false }];
    const c = { items, allowed: true };
    const request = { ...req, price: 10000 };
    assert.throws(() => step(seed(), request, c));
    let s = step({ ...seed(), partner: true, invite }, request, c);
    for (const type of ["accept", "pay", "finish", "refund"]) {
      s = step(s, { type, id: "T-1" }, c);
      assert.equal(
        totals(s).hotel,
        invite === "opened" && type === "finish" ? 500 : 0,
      );
      assert.equal(totals(s).direct, 0);
    }
  }
});
test("per-service approval overrides preserve limits and consent",()=>{
 const settings={type:'settings',mode:3,rights:{item:2},limit:7000,budget:10000}
 const s=step(seed(),settings)
 assert.equal(step(s,req,ctx).jobs[0].level,2)
 const auto=step(seed(),{...settings,mode:2,rights:{item:3}})
 assert.equal(step(auto,req,ctx).jobs[0].level,3)
 assert.equal(step(auto,req,{...ctx,allowed:false}).jobs[0].level,2)
 assert.equal(step({...auto,limit:2000},req,ctx).jobs[0].level,2)
 assert.throws(()=>step(auto,{...req,consent:false},ctx))
 assert.equal(step(step(seed(),{...settings,rights:{item:1}}),req,ctx).jobs[0].level,1)
})
