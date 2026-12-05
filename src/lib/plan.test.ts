import assert from "node:assert/strict";
import test from "node:test";
import { makeSafePlan } from "./plan";

test("same run inputs produce identical safe plan data", () => {
  const first = makeSafePlan("production-network", 37);
  const second = makeSafePlan("production-network", 37);
  assert.deepEqual(first, second);
  assert.equal(first.changes.length, 2);
  assert.match(first.output, /SIMULATED PLAN/);
  assert.match(first.output, /No Terraform CLI/);
  assert.match(first.output, /0 to destroy/);
});

test("plan changes are limited to local demonstration values", () => {
  const result = makeSafePlan("staging-app", 19);
  assert.deepEqual(result.changes.map((change) => change.action), ["update", "create"]);
  assert.equal(result.changes[1].after.simulated, true);
  assert.equal(result.changes[1].after.revision, "plan-19");
  assert.doesNotMatch(result.output, /password|token|secret|credential/i);
  assert.match(result.output, /No real apply is possible/);
});

test("subsequent plans update the simulated service instead of proposing a duplicate", () => {
  const result = makeSafePlan("staging-app", 20, undefined, { tier: "web", simulated: true, revision: "plan-19" });
  assert.deepEqual(result.changes.map((change) => change.action), ["update", "update"]);
  assert.match(result.output, /Plan: 0 to add, 2 to change/);
});
