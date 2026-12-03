const radians = (degrees) => degrees * Math.PI / 180;

export const wheels = [
  { id: "FL", name: "Front left", x: -.86, y: -.92 },
  { id: "FR", name: "Front right", x: .86, y: -.92 },
  { id: "RL", name: "Rear left", x: -.86, y: .92 },
  { id: "RR", name: "Rear right", x: .86, y: .92 },
];

export const presets = {
  straight: { direction: 0, speed: 1.2, yaw: 0 },
  crab: { direction: 90, speed: 1.2, yaw: 0 },
  arc: { direction: 0, speed: 1.2, yaw: 38 },
  spin: { direction: 0, speed: 0, yaw: 75 },
  diagonal: { direction: 45, speed: 1.2, yaw: 0 },
};

export function solve({ direction, speed, yaw }) {
  const vx = speed * Math.sin(radians(direction));
  const vy = -speed * Math.cos(radians(direction));
  const omega = radians(yaw);
  const pivot = omega ? { x: -vy / omega, y: vx / omega } : null;

  return {
    vx, vy, omega, pivot,
    wheels: wheels.map((wheel) => {
      const x = vx - omega * wheel.y;
      const y = vy + omega * wheel.x;
      const drive = Math.hypot(x, y);
      return { ...wheel, drive, angle: drive > 1e-9 ? Math.atan2(x, -y) : null };
    }),
  };
}

export function advance(pose, motion, seconds) {
  const turn = motion.omega * seconds;
  const half = turn / 2;
  const mid = pose.heading + half;
  const duration = half === 0 ? seconds : seconds * Math.sin(half) / half;

  return {
    x: pose.x + duration * (motion.vx * Math.cos(mid) - motion.vy * Math.sin(mid)),
    y: pose.y + duration * (motion.vx * Math.sin(mid) + motion.vy * Math.cos(mid)),
    heading: pose.heading + turn,
  };
}
