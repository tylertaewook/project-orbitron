import assert from "node:assert/strict";
import test from "node:test";
import { advance, presets, solve, wheels } from "./public/kinematics.mjs";

const origin = { x: 0, y: 0, heading: 0 };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test("straight and crab travel give four equal parallel wheel vectors", () => {
  for (const command of [presets.straight, presets.crab]) {
    const motion = solve(command);
    assert.equal(motion.pivot, null);
    for (const wheel of motion.wheels) {
      close(wheel.angle, command.direction * Math.PI / 180);
      close(wheel.drive, command.speed);
    }
    const pose = advance(origin, motion, 2);
    close(pose.x, motion.vx * 2);
    close(pose.y, motion.vy * 2);
    close(pose.heading, 0);
  }
});

test("an arc puts wheel vectors tangent to the pivot, with speed increasing by radius", () => {
  for (const yaw of [38, -38]) {
    const motion = solve({ ...presets.arc, yaw });
    const { x, y } = motion.pivot;
    for (const wheel of motion.wheels) {
      const radius = Math.hypot(wheel.x - x, wheel.y - y);
      close(Math.sin(wheel.angle) * (wheel.x - x) - Math.cos(wheel.angle) * (wheel.y - y), 0);
      close(wheel.drive, radius * Math.abs(motion.omega));
    }
    assert.ok((motion.wheels[0].drive > motion.wheels[1].drive) === (yaw > 0));
    const quarter = advance(origin, motion, Math.PI / (2 * Math.abs(motion.omega)));
    close(quarter.x, x);
    close(quarter.y, -Math.abs(x));
  }
});

test("spin holds the chassis center fixed; stationary wheels have no steering angle", () => {
  const spin = solve(presets.spin);
  close(spin.pivot.x, 0);
  close(spin.pivot.y, 0);
  const pose = advance(origin, spin, 1);
  close(pose.x, 0);
  close(pose.y, 0);
  close(pose.heading, spin.omega);
  spin.wheels.forEach(({ drive }, i) => close(drive, Math.hypot(wheels[i].x, wheels[i].y) * spin.omega));
  solve({ direction: 60, speed: 0, yaw: 0 }).wheels.forEach(({ angle, drive }) => {
    assert.equal(angle, null);
    close(drive, 0);
  });
});
