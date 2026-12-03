const clamp = (value) => Math.max(-1, Math.min(1, value));

export function driveTarget({ throttle, steer, slide, spin, omni }) {
  if (spin) return { vx: 0, vy: 0, yaw: 104 * spin };

  const divisor = Math.max(1, Math.hypot(throttle, slide));
  const vx = 1.7 * slide / divisor;
  const vy = -1.7 * throttle / divisor;
  return { vx, vy, yaw: omni ? 105 * steer : 92 * steer * throttle };
}

export function combineControls(held, touch, omni) {
  const has = (key) => Number(held.has(key));
  const lateral = has("d") - has("a");
  const secondary = has("e") - has("q");
  const throttle = clamp(has("w") - has("s") + touch.throttle);
  const steer = omni ? secondary : lateral;
  return driveTarget({
    throttle,
    steer: touch.turn ? touch.turn : steer,
    slide: clamp((omni ? lateral : secondary) + touch.slide),
    spin: has("r") * (held.has("shift") ? -1 : 1),
    omni: omni || touch.turn !== 0,
  });
}

export function easeVelocity(from, to, seconds) {
  const settle = (value, target, rate) => {
    const step = value + (target - value) * -Math.expm1(-rate * seconds);
    return Math.abs(step - target) < .005 ? target : step;
  };
  return {
    vx: settle(from.vx, to.vx, to.vx ? 5.5 : 8.5),
    vy: settle(from.vy, to.vy, to.vy ? 5.5 : 8.5),
    yaw: settle(from.yaw, to.yaw, to.yaw ? 8 : 11),
  };
}

export function asCommand({ vx, vy, yaw }) {
  const speed = Math.hypot(vx, vy);
  return {
    direction: speed ? Math.atan2(vx, -vy) * 180 / Math.PI : 0,
    speed,
    yaw,
  };
}
