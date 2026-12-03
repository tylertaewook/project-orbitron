import assert from "node:assert/strict";
import test from "node:test";
import { asCommand, combineControls, easeVelocity } from "./public/drive.mjs";
import { solve } from "./public/kinematics.mjs";

const resting = { throttle: 0, slide: 0, turn: 0 };
const keys = (...values) => new Set(values);

test("Drive mode steers with the throttle, reverses steering in reverse, and can crab", () => {
  assert.equal(combineControls(keys("d"), resting, false).yaw, 0);
  const forward = combineControls(keys("w", "d"), resting, false);
  assert.ok(forward.vy < 0 && forward.yaw > 0);
  const reverse = combineControls(keys("s", "d"), resting, false);
  assert.ok(reverse.vy > 0 && reverse.yaw < 0);
  const crab = combineControls(keys("e"), resting, false);
  assert.equal(asCommand(crab).direction, 90);
  assert.equal(crab.yaw, 0);
});

test("Omni, spin and touch give independent translation and rotation", () => {
  const omni = combineControls(keys("w", "d", "q"), resting, true);
  assert.ok(omni.vx > 0 && omni.vy < 0 && omni.yaw < 0);
  assert.ok(Math.hypot(omni.vx, omni.vy) <= 1.7);
  const spin = solve(asCommand(combineControls(keys("w", "r", "shift"), resting, false)));
  assert.equal(Math.hypot(spin.vx, spin.vy), 0);
  assert.ok(spin.omega < 0);
  const touch = combineControls(keys(), { throttle: 0, slide: -.5, turn: 1 }, false);
  assert.ok(touch.vx < 0 && touch.yaw > 0);
});

test("velocity eases in and decays to neutral after controls are released", () => {
  const stop = { vx: 0, vy: 0, yaw: 0 };
  const go = combineControls(keys("w"), resting, false);
  const inMotion = easeVelocity(stop, go, .1);
  assert.ok(inMotion.vy < 0 && inMotion.vy > go.vy);
  const release = easeVelocity(inMotion, stop, .1);
  assert.ok(release.vy < 0 && release.vy > inMotion.vy);
  assert.deepEqual(easeVelocity(release, stop, 1), stop);
});
