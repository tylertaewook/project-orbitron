# Project Orbitron

**Four spherical wheels. Eight motor commands. One SpaceMouse.**

I wanted to know if I could build a car that went sideways without turning. Goodyear’s spherical-tire concept gave me the idea. A $1,000 grant from Kent School’s Pre-Engineering Department gave me a way to try it. Over about six months, I built the prototype and wrote an algorithm to drive it without steering each wheel by hand.

![The original Orbitron prototype at Kent School, with a spherical wheel at each corner](images/orbitron1.jpeg)

[Drive Orbitron in your browser](https://tylertaewook.com/orbitron) · [Watch the original video](https://youtu.be/WXjisSnfGTI) · [Read the research paper](Final%20Deliverables/Paper.pdf)

## The build

A sphere on an axle does not roll in every direction. It rolls in the direction you point its axle. I put each 60 mm EVA foam ball in a wooden frame and used two motors per wheel: a 170 RPM gear motor to roll the ball, and an HS-785HB servo with a 7:1 metal gearbox to turn the frame. That gave the vehicle four independently steerable and driven wheels, or **4WIS/4WID**.

![The wooden wheel frame with its steering servo and spherical wheel](images/Orbitron/wheel1.jpeg)

I sketched the frame, modeled it in Fusion 360, then changed the circular frame to a rectangular one because it was easier to make in wood. My first chassis was MDF. It was too heavy. I replaced it with Foamex board reinforced by PVC tubing and made it fold so I could detach the wheels and ship it to Korea over summer break.

![Orbitron’s chassis folded for shipping](images/Orbitron/folded.jpeg)

The electronics took longer than I expected. The DC motors produced enough electromagnetic interference to disrupt the rest of the system. I spent about a month trying to suppress it, including a visit to a Seoul National University lab. That stretch of troubleshooting eventually became part of my college application essay.

[Build notebook](Research-Notebook.pdf) · [Chassis drawings](Orbitron%20Drawings.pdf) · [Parts and prices](Parts%20List.pdf)

## The control problem

Each wheel has a speed and a steering angle. I had eight values to set, but the driver should only have to ask for a direction and a turn. I used a 3Dconnexion SpaceMouse so I could push and twist with one hand. Mathematica read six input values, each between −1 and +1, and turned the motion into four steering angles and four drive commands.

### One turn center, four circles

When the chassis turns, every wheel moves around the same point. Each wheel points tangent to its own circle. The farther a wheel is from the turn center, the faster it has to move to keep up.

| Move | What the wheels do |
| --- | --- |
| Straight or crab | All four point the same way and move at the same speed. In the original notebook, a very large turn radius approximates a straight line. |
| Arc | All four share a turn center, but the outer wheels travel farther and drive faster. |
| Spin | The turn center is the center of the chassis. The wheels point along the circle around it. |

![The original Mathematica interface showing the chassis, turn circles, and wheel vectors](images/Software/alg_GUI.png)

The variables notebook defines the chassis and wheel geometry. The graphics notebook reads the controller, updates the view, and can record the wheel angles and speeds to CSV. I tested rectangular, circular, and spinning paths.

## From the notebook to the prototype

An Arduino Mega controlled the motors, and an XBee link carried commands to the chassis. I built a small C# WinForms app to test basic moves and a serial regulator to pace the wheel commands. The servos needed time to reach an angle before the next command arrived.

The checked-in Arduino sketch is a limited serial motor test, not a complete replacement for the original firmware and desktop tooling. To explore the notebook simulation, evaluate **04a Variables** first, then **04b Graphics** in the same Mathematica kernel. Live input requires a SpaceNavigator that Mathematica can read via `ControllerState`. The browser lab does not require any of that hardware; it shows the geometry without modeling traction, servo timing, or radio behavior.

## What’s in the repo

| Path | Contents |
| --- | --- |
| [`Algorithm/04a Variables.nb`](Algorithm/04a%20Variables.nb) | Chassis geometry, wheel calculations, and drawing helpers |
| [`Algorithm/04b Graphics.nb`](Algorithm/04b%20Graphics.nb) | SpaceMouse input, visualization, and CSV recording |
| [`Algorithm/Orbitron_Test.ino`](Algorithm/Orbitron_Test.ino) | Arduino serial motor test |
| [`Data/`](Data/) | Rectangular, circular, and spinning trials; experiment photos and footage |
| [`Final Deliverables/`](Final%20Deliverables/) | Research paper, poster, and presentation |

The control algorithm is listed under Korean patent **10-2268833** (application **10-2019-0087022**). I presented the project to Kent Guild and at the Connecticut Science and Engineering Fair. Thanks to Dr. Ben Nadire and Mr. Kevin Saxton for their guidance.

[April 2021 write-up](https://github.com/tylertaewook/blog/blob/master/data/blog/project-orbitron.md) · [Kent Guild presentation](https://kentnews.org/2525/features/a-guild-presentation-by-tyler-kim-20/) · [Science fair coverage](https://kentnews.org/2382/features/an-outstanding-performance-at-the-71st-annual-connecticut-science-and-engineering-fair/)

<details>
<summary>Connecticut Science and Engineering Fair awards</summary>

- United Technologies Corporation Awards
- IEEE, Connecticut Section
- Robotics And Beyond — For Excellence in Engineering Design
- Barker Mohandas Awards for Transportation Research
- Lockheed Martin Physical Sciences Awards
- Computer Science Awards
- Collins Aerospace Engineering Awards

</details>
