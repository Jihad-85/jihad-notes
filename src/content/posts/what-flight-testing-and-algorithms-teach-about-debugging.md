---
title: "What Hardware Testing and Competitive Programming Teach About Debugging"
date: "2025-01-28"
category: "Thought"
description: "Reflections on the parallels between isolating edge cases in algorithmic problem-solving and systematically troubleshooting noisy sensors, power rails, and control loops."
tags: ["Mindset", "Competitive Programming", "Embedded"]
version: "v1.0 (seedling)"
evergreen: false
curatedRank: 2
initialLikes: 14
---

When a competitive programming submission returns `Wrong Answer on test 17`, guessing at random patches rarely works. You build a minimal failing input, check your invariants, verify integer bounds, and trace state transitions until the mismatch becomes obvious.

Moving from pure software into embedded hardware and UAV prototypes taught me that debugging physical systems relies on the exact same discipline—except the "test cases" include voltage ripple, EMI on an I2C bus, and uncalibrated sensor bias.

## Isolating Variables Before Touching the Code

In algorithmic contests, one of the fastest habits you build is shrinking a failure down to the smallest reproducible case. If a graph or DP solution fails on `n = 10^5`, you write a brute-force checker for `n <= 8` and diff the outputs.

In hardware and firmware testing, the equivalent mistake is rewriting a PID loop or filtering algorithm before proving the inputs are clean:

- **Verify the power rail first**: A brownout or noisy buck converter under motor load can make an MCU reset or corrupt ADC readings in ways that look like a firmware bug.
- **Inspect raw measurements before filtering**: Plotting raw accelerometer and gyro counts on a stationary bench often reveals swapped axes, scaling errors, or loose mounting long before tuning filter gains.
- **Test subsystems in isolation**: Bench-testing radio telemetry, ESC PWM output, and state estimation separately prevents three interacting bugs from masking one another during a field test.

> “A clean hypothesis narrows the search space by half; an unverified change doubles the number of suspects.”

## Boundary Conditions Don't Disappear Outside the Judge

Algorithmic edge cases usually live at `n = 0`, overflow around `2^31 - 1`, or precision drift in floating-point comparisons. Embedded systems and flight controllers have their own boundary conditions:

1. **Integer wrap-around in microsecond timers**: Subtracting unsigned timestamps (`now - prev`) works across rollover, whereas direct comparisons (`now > deadline`) eventually fail.
2. **Angle wrapping around ±180°**: Computing heading error without normalizing `delta` to `[-π, π]` sends a yaw controller spinning the long way around at the wrap boundary.
3. **Timeout and failsafe states**: What happens when a sensor stops responding mid-run, or a telemetry link drops for three seconds?

## Keeping a Field Log

The biggest overlap between practicing algorithms and building physical prototypes is keeping a written record of why something broke. When you log the symptom, the measurement that ruled out the wrong theory, and the invariant that fixed it, each bug shrinks the time it takes to diagnose the next one.
