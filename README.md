# Parkour lab log

Isaac Gym Unitree A1 depth-student runs on the Cheng extreme-parkour stack.

Site: **https://emotreew.github.io/parkour-lab/**

Numbers come from published-capture eval (`mxd_mean` = waypoints / 7, 256 env). The gate is hurdle **and** gap both above the same-day paired control. A tie is not a gain.

Videos are simulation (teacher `000-00` ckpt 0, student `001-00` ckpt 4800), not real-robot.

Do not treat leftover concat (012–019) or heatmap `020` as a method paper. CCC freeze is flatten-hold `009-00` plus extra-32, 4×6 pool, GRU-step.
