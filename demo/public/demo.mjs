import { advance, presets, solve, wheels } from "./kinematics.mjs";
import { asCommand, combineControls, easeVelocity } from "./drive.mjs";

const svgNS = "http://www.w3.org/2000/svg";
const origin = { x: 320, y: 200 };
const scale = 50;
const degrees = (angle) => angle * 180 / Math.PI;
const $ = (id) => document.getElementById(id);
const inputs = ["direction", "speed", "yaw"].map($);
const buttons = [...document.querySelectorAll("[data-preset]")];
const play = $("play");
const dialog = $("simulator");
const lab = $("lab");
const stage = lab.querySelector(".stage");
const hero = $("hero");
const launch = $("launch");
const joystick = $("joystick");
const guide = $("guide");
const held = new Set();
const driveKeys = new Set(["w", "a", "s", "d", "q", "e", "r", "shift"]);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const neutral = { vx: 0, vy: 0, yaw: 0 };
const touch = { throttle: 0, slide: 0, turn: 0 };
const animations = { straight: 3, crab: 3, arc: 5.5, spin: 4.8, diagonal: 3 };
let velocity = neutral;
let automatic = null;
let preview = presets.straight;
let omni = false;
let stickPointer = null;
let transition = null;
let closing = false;
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
let pose = { x: 0, y: 0, heading: 0 };
let history = [pose];
let motion;
let frame = null;
let lastTime = null;
let sampleTime = 0;
let readoutTime = 0;

function svgElement(tag, attrs, parent) {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}

const readouts = wheels.map(({ id, name, x, y }) => {
  const group = svgElement("g", { transform: `translate(${x * scale} ${y * scale})` }, $("wheels"));
  svgElement("circle", { class: "sphere", r: 12 }, group);
  svgElement("text", { class: "wheel-name" }, group).textContent = id;
  const line = svgElement("line", { class: "wheel-arrow", x1: 0, y1: -14 }, group);
  const row = $("telemetry").insertRow();
  const label = document.createElement("th");
  label.scope = "row";
  label.textContent = name;
  row.append(label);
  return { line, steer: row.insertCell(), drive: row.insertCell() };
});

function screen({ x, y }, camera) {
  return { x: origin.x + (x - camera.x) * scale, y: origin.y + (y - camera.y) * scale };
}

function drawPath(node, points, camera) {
  node.setAttribute("d", points.map((point, i) => {
    const { x, y } = screen(point, camera);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" "));
}

function draw() {
  const camera = { x: pose.x - clamp(pose.x, 2.65), y: pose.y - clamp(pose.y, 1.25) };
  const { x, y } = screen(pose, camera);
  $("grid").setAttribute("patternTransform", `translate(${-camera.x * scale % 25} ${-camera.y * scale % 25})`);
  $("chassis").setAttribute("transform", `translate(${x} ${y}) rotate(${degrees(pose.heading)})`);
  drawPath($("track"), [...history, pose], camera);
  drawPath($("forecast"), Array.from({ length: 25 }, (_, i) => advance(pose, motion, i / 15)), camera);

  if (motion.pivot) {
    const { x: px, y: py } = motion.pivot;
    const cos = Math.cos(pose.heading);
    const sin = Math.sin(pose.heading);
    const point = screen({ x: pose.x + px * cos - py * sin, y: pose.y + px * sin + py * cos }, camera);
    const visible = point.x > 16 && point.x < 600 && point.y > 24 && point.y < 384;
    $("pivot").style.display = visible ? "" : "none";
    if (visible) $("pivot").setAttribute("transform", `translate(${point.x} ${point.y})`);
  } else {
    $("pivot").style.display = "none";
  }
}

function renderWheels(includeReadouts) {
  motion.wheels.forEach(({ angle, drive }, i) => {
    const { line, steer, drive: cell } = readouts[i];
    if (includeReadouts) {
      steer.textContent = angle === null ? "—" : `${Math.round(degrees(angle))}°`;
      cell.textContent = `${drive.toFixed(2)} u/s`;
    }
    line.style.display = angle === null ? "none" : "";
    if (angle !== null) {
      line.setAttribute("transform", `rotate(${degrees(angle)})`);
      line.setAttribute("y2", -19 - drive * 13);
    }
  });
}

function setMotion(command) {
  motion = solve(command);
  renderWheels(true);
  draw();
}

function announce(text) {
  $("motion-note").textContent = text;
}

function readSliders() {
  const [direction, speed, yaw] = inputs.map((input) => input.valueAsNumber);
  $("direction-value").textContent = `${direction}°`;
  $("speed-value").textContent = `${speed.toFixed(2)} u/s`;
  $("yaw-value").textContent = `${yaw}°/s`;
  return { direction, speed, yaw };
}

function toVelocity(command) {
  const { vx, vy } = solve(command);
  return { vx, vy, yaw: command.yaw };
}

function clearAutomatic() {
  if (!automatic) return;
  automatic = null;
  play.textContent = "▶ Run simulation";
  buttons.forEach((button) => button.removeAttribute("data-playing"));
}

function resetPose() {
  pose = { x: 0, y: 0, heading: 0 };
  history = [pose];
  velocity = neutral;
  sampleTime = 0;
}

function tick(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, .05);
  lastTime = time;
  if (automatic && time >= automatic.until) {
    clearAutomatic();
    announce("Move complete. Try another or take the wheel.");
  }
  const target = automatic?.target ?? combineControls(held, touch, omni);
  velocity = easeVelocity(velocity, target, dt);
  motion = solve(preview ?? asCommand(velocity));
  readoutTime += dt;
  const updateReadouts = readoutTime >= .08;
  if (updateReadouts) readoutTime = 0;
  renderWheels(updateReadouts);
  if (!preview) pose = advance(pose, motion, dt);
  sampleTime += dt;
  if (!preview && sampleTime >= .055 && (velocity.vx || velocity.vy)) {
    sampleTime = 0;
    history.push(pose);
    if (history.length > 150) history.shift();
  }
  draw();
  frame = requestAnimationFrame(tick);
}

function stopFrames() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = lastTime = null;
}

function takeControl() {
  if (automatic) announce("You're driving.");
  clearAutomatic();
  preview = null;
}

function setGuide(show) {
  if (!show && guide.contains(document.activeElement)) $("help").focus();
  guide.hidden = !show;
  $("help").setAttribute("aria-expanded", show);
}

function setMode(value) {
  omni = value;
  $("mode").setAttribute("aria-pressed", value);
  $("drive-mode").textContent = value ? "OMNI MODE" : "DRIVE MODE";
}

function animateStage(from, to, reverse = false) {
  if (reducedMotion.matches || !stage.animate) return null;
  const flipped = {
    transformOrigin: "top left",
    transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
    borderRadius: "11px",
  };
  const full = { transformOrigin: "top left", transform: "none", borderRadius: "0" };
  return stage.animate(reverse ? [full, flipped] : [flipped, full], {
    duration: reverse ? 330 : 440,
    easing: "cubic-bezier(.22, .8, .25, 1)",
    fill: "both",
  });
}

function openLab() {
  const from = stage.getBoundingClientRect();
  dialog.append(lab);
  dialog.showModal();
  document.body.classList.add("simulating");
  setMode(omni);
  setGuide(true);
  preview = null;
  setMotion(asCommand(velocity));
  transition = animateStage(from, stage.getBoundingClientRect());
  transition?.finished.then(() => {
    if (!closing) transition?.cancel();
  }).catch(() => {});
  $("exit").focus({ preventScroll: true });
  frame = requestAnimationFrame(tick);
}

async function closeLab() {
  if (closing) return;
  closing = true;
  transition?.cancel();
  stopFrames();
  clearAutomatic();
  clearInput();
  setGuide(false);
  dialog.scrollTo(0, 0);
  const box = hero.getBoundingClientRect();
  const destination = { left: box.left + 1, top: box.top + 1, width: box.width - 2, height: box.height - 2 };
  transition = animateStage(destination, stage.getBoundingClientRect(), true);
  await transition?.finished.catch(() => {});
  hero.append(lab);
  dialog.close();
  transition?.cancel();
  transition = null;
  document.body.classList.remove("simulating");
  $("drive-mode").textContent = "TOP VIEW / SIMULATION";
  resetPose();
  preview = presets.straight;
  setMotion(preview);
  announce("Ready to drive.");
  launch.focus({ preventScroll: true });
  closing = false;
}

launch.addEventListener("click", openLab);
$("exit").addEventListener("click", closeLab);
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeLab();
});
$("mode").addEventListener("click", () => setMode(!omni));
$("help").addEventListener("click", () => setGuide(guide.hidden));
$("dismiss-guide").addEventListener("click", () => setGuide(false));

function clearInput() {
  held.clear();
  resetStick();
  touch.turn = 0;
}

window.addEventListener("blur", clearInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearInput();
});
dialog.addEventListener("keydown", (event) => {
  if (closing || event.ctrlKey || event.altKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === "?" || key === "h" || key === "m") {
    event.preventDefault();
    if (event.repeat) return;
    if (key === "m") setMode(!omni);
    else setGuide(guide.hidden);
  } else if (driveKeys.has(key) && !event.target.matches("input")) {
    if (key !== "shift") {
      event.preventDefault();
      takeControl();
    }
    held.add(key);
  }
});
window.addEventListener("keyup", (event) => held.delete(event.key.toLowerCase()));

function moveStick(event) {
  if (event.pointerId !== stickPointer) return;
  const box = joystick.getBoundingClientRect();
  const scale = box.width * .36;
  const x = (event.clientX - box.left - box.width / 2) / scale;
  const y = (event.clientY - box.top - box.height / 2) / scale;
  const length = Math.hypot(x, y);
  const magnitude = length > .12 ? Math.min(1, (length - .12) / .88) / length : 0;
  touch.slide = x * magnitude;
  touch.throttle = -y * magnitude;
  joystick.style.setProperty("--stick-x", `${touch.slide * scale}px`);
  joystick.style.setProperty("--stick-y", `${-touch.throttle * scale}px`);
}

function resetStick() {
  touch.slide = touch.throttle = 0;
  stickPointer = null;
  joystick.style.removeProperty("--stick-x");
  joystick.style.removeProperty("--stick-y");
}

joystick.addEventListener("pointerdown", (event) => {
  if (closing || stickPointer !== null) return;
  takeControl();
  stickPointer = event.pointerId;
  joystick.setPointerCapture(event.pointerId);
  moveStick(event);
});
joystick.addEventListener("pointermove", moveStick);
joystick.addEventListener("lostpointercapture", (event) => {
  if (stickPointer === event.pointerId) resetStick();
});

lab.querySelectorAll("[data-turn]").forEach((button) => {
  const direction = Number(button.dataset.turn);
  const start = () => {
    takeControl();
    touch.turn = direction;
  };
  const stop = () => {
    if (touch.turn === direction) touch.turn = 0;
  };
  button.addEventListener("pointerdown", (event) => {
    if (closing) return;
    button.setPointerCapture(event.pointerId);
    start();
  });
  button.addEventListener("lostpointercapture", stop);
  button.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") start();
  });
  button.addEventListener("keyup", (event) => {
    if (event.key === " " || event.key === "Enter") stop();
  });
  button.addEventListener("blur", stop);
});

play.addEventListener("click", () => {
  clearInput();
  if (automatic) {
    clearAutomatic();
    velocity = neutral;
    announce("Simulation paused.");
  } else {
    automatic = { target: toVelocity(readSliders()), until: Infinity };
    preview = null;
    play.textContent = "Ⅱ Pause simulation";
    announce("Running the tuned motion.");
  }
});

$("reset").addEventListener("click", () => {
  clearInput();
  clearAutomatic();
  resetPose();
  preview = null;
  setMotion(asCommand(velocity));
  announce("Position reset.");
});

buttons.forEach((button) => button.addEventListener("click", () => {
  clearInput();
  clearAutomatic();
  resetPose();
  setGuide(false);
  preview = null;
  const name = button.dataset.preset;
  inputs.forEach((input) => { input.value = presets[name][input.id]; });
  readSliders();
  automatic = { target: toVelocity(presets[name]), until: performance.now() + animations[name] * 1000 };
  button.dataset.playing = "";
  play.textContent = "Ⅱ Pause simulation";
  announce(`${button.textContent} demo playing. Use the driving controls to take over.`);
}));
inputs.forEach((input) => input.addEventListener("input", () => {
  clearAutomatic();
  velocity = neutral;
  preview = readSliders();
  setMotion(preview);
  announce("Tuned motion preview. Run the simulation to move.");
}));
setMotion(preview);
