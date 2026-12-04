# Project Orbitron

In high school I spent six months building a car with four spherical wheels. I’d seen Goodyear’s spherical tire concept and wanted to know if I could make a car drive sideways. Kent School’s Pre-Engineering Department gave me $1,000 and a workshop. Once I had the wheels working, I still had to figure out how to steer all four at once.

![The original Orbitron prototype at Kent School, with a spherical wheel at each corner](images/orbitron1.jpeg)

[Drive Orbitron in your browser](https://tylertaewook.com/orbitron) · [Watch the original video](https://youtu.be/DX86QDFtLzM) · [Read the research paper](Final%20Deliverables/Paper.pdf)

## The build

I used 60 mm EVA foam massage balls. Each ball sat on an axle in a wooden frame. A 170 RPM gear motor rolled the ball and an HS-785HB servo steered by turning the entire frame. The build notes show a 7:1 metal gearbox, while the paper’s parts table lists 5:1. With that arrangement, each wheel could steer and drive independently (4WIS/4WID).

![The wooden wheel frame with its steering servo and spherical wheel](images/Orbitron/wheel1.jpeg)

I drew a circular frame in Fusion 360 first, then switched to a rectangle I could cut and drill in the wood shop. The MDF chassis was too heavy, so I used Foamex board braced with PVC tubing. I made it fold so I could ship it to Korea over summer break and packed the four wheel assemblies separately.

![Orbitron’s chassis folded for shipping](images/Orbitron/folded.jpeg)

[Build notebook](Research-Notebook.pdf) · [Chassis drawings](Orbitron%20Drawings.pdf) · [Parts and prices](Parts%20List.pdf)

## The control problem

I used a 3Dconnexion SpaceMouse so I could ask for a direction and a turn with one hand. Mathematica read six input values between −1 and +1. The algorithm used those values to set four steering angles and four drive speeds.

### One turn center, four circles

When the chassis turns, every wheel moves around the same point. Each wheel points tangent to its own circle. The farther a wheel is from the turn center, the faster it has to move to keep up.

| Move | What the wheels do |
| --- | --- |
| Straight or crab | All four point the same way and move at the same speed. In the original notebook, a very large turn radius approximates a straight line. |
| Arc | All four share a turn center, but the outer wheels travel farther and drive faster. |
| Spin | The turn center is the center of the chassis. The wheels point along the circle around it. |

![The original Mathematica interface showing the chassis, turn circles, and wheel vectors](images/Software/alg_GUI.png)

The variables notebook defines the chassis and wheel geometry. The graphics notebook reads the controller, updates the view, and can save wheel angles and speeds to CSV. In the workshop, I filmed the car from above and from the floor and compared rectangular, circular, and spinning runs with those paths in Mathematica.

## From the notebook to the prototype

I wrote a small C# WinForms app to test the hardware before running it from Mathematica. An XBee radio link carried commands to the Arduino Mega. A serial regulator spaced the commands out so the servos had time to reach their angles.

The Arduino sketch in this repo is a serial motor test. To run the notebook simulation, evaluate **04a Variables** first, then **04b Graphics** in the same Mathematica kernel. For live input you’ll need a SpaceNavigator that Mathematica can read via `ControllerState`. The browser demo runs without that hardware and leaves out traction and radio behavior.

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
- Robotics And Beyond (For Excellence in Engineering Design)
- Barker Mohandas Awards for Transportation Research
- Lockheed Martin Physical Sciences Awards
- Computer Science Awards
- Collins Aerospace Engineering Awards

</details>
