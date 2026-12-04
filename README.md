# Student Parkour Ablations

Isaac Gym Unitree A1 depth-student runs on the Cheng extreme-parkour stack.

Site: **https://emotreew.github.io/parkour-lab/**

Layout follows Cheng et al., [extreme-parkour.github.io](https://extreme-parkour.github.io/) (white page, centered title, dark link buttons, videos first).

Numbers come from published-capture eval (`mxd_mean` = waypoints / 7, 256 envs). The gate is hurdle **and** gap both above the same-day paired control. A tie is not a gain.

Videos are simulation (teacher `000-00` ckpt 0, student `001-00` ckpt 4800), not a real robot.

Do not treat leftover concat (012–019) or heatmap `020` as a method paper. CCC freeze is flatten-hold `009-00` plus extra-32, 4×6 pool, GRU-step.
