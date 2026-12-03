# Project Orbitron · Motion lab

An interactive, browser-only study of Tyler Taewook Kim’s 2017–18 four-wheel independent steering and driving (4WIS/4WID) prototype.

## Run locally

From the repository root:

```sh
python3 -m http.server 4173 --bind 0.0.0.0 --directory demo/public
node --test demo/*.test.mjs
```

Open http://localhost:4173 and click **Click to play** to expand the lab. Drive with **WASD**, slide with **Q/E**, or spin with **R** (**Shift+R** reverses the spin). Use **M** to toggle Omni mode, **H** or **?** to show controls again, and **Esc** to return to the article. Touch devices get a joystick and separate turn buttons. Five presets demonstrate different moves; **Tune the motion** reveals the independent travel and rotation sliders. No browser permissions, hardware, credentials, package installation, or build are required.

## Deploy on Vercel

Import the repository as a new project with **Root Directory** `demo`, **Framework Preset** Other, **Output Directory** `public`, and no build command. Once the preview is approved, add `orbitron.tylertaewook.com` to that project and follow Vercel’s domain/DNS instructions. This repository does not configure or claim that domain.

## How the model works

The demo uses chassis-relative coordinates with +x to the right, +y toward the rear, and positive yaw clockwise. The input is a planar chassis velocity `v` plus an angular velocity `ω`. For each wheel at offset `(x, y)`, `public/kinematics.mjs` adds the rotational contribution `ω(-y, x)` to the chassis velocity. The resulting vector’s angle is the steering command and its magnitude is the drive speed. When `ω ≠ 0`, these are the tangents to circles around the same instantaneous center of rotation (ICR); when `ω = 0`, the wheels share a translation vector. When both are zero, no steering angle is implied. `public/demo.mjs` feeds the same model to the SVG, predicted path, running pose, and telemetry.

The historical notebooks use an equivalent circular-path approach, including a large turn radius for near-straight motion. `Algorithm/04a Variables.nb` defines the chassis and wheel geometry, turns it into wheel angles and speed ratios, and draws the relevant objects. `Algorithm/04b Graphics.nb` reads a SpaceNavigator through Mathematica’s `ControllerState`, updates the simulated pose and turn center, and can record timestamped wheel outputs; the repository contains rectangular/crab, circular, and spinning experiment CSVs in `Data/Raw Spacemouse Data`. The project materials document a separate XBee/Arduino hardware path and a C# WinForms test interface. The checked-in Arduino sketch is a limited serial motor test, not a complete wheel-command firmware implementation.

To explore the original simulation, open the notebooks in Mathematica, evaluate the variables notebook first and the graphics notebook second in the same kernel, and use a SpaceNavigator recognized by `ControllerState`. This historical workflow has not been verified on present-day hardware. The browser demo does not require that workflow or reproduce hardware dynamics, steering limits, radio communication, or the recorded experiments.
