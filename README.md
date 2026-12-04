# Student Parkour Ablations

Lab log of student DAgger rewirings on Cheng et al., Extreme Parkour (ICRA 2024).

Site: **https://emotreew.github.io/parkour-lab/**

There is no positive method. Flatten-hold `009-00` reproduces Cheng §4.1. Fusion, privileged scandots codes, extra-32, 4×6 pool, GRU-step, leftover concat, and heatmap do not raise hurdle and gap MXD together.

Cheng Table 2 (p.9) is phase-1 reward / pipeline, not the depth student. Table 3 is distillation (Ours 0.92±0.19). Videos are Isaac Gym, not a real robot.
