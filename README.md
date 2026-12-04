# Student Parkour Ablations

Isaac Gym Unitree A1 depth-student runs on Cheng et al., Extreme Parkour (ICRA 2024).

Site: **https://emotreew.github.io/parkour-lab/**

Organized by the edge on Cheng’s student, not by run number. Every logged id from `000-00` through `021-01` has its own architecture figure.

- `index.html` — whole-pipeline figure (`where.svg`) and a catalog of every run.
- `fusion.html` — mark 1: `001-00` concat, `002-00` film_prop, film_vis, film_cat, hyper_last. No `003-00`–`005-00` folders.
- `scandots.html` — mark 2: `006-00` teacher scandots code, `007` linvel slot.
- `encoder.html` — mark 3: `008` extra-32, `009` Flatten vs 4×6, `010` GRU-step, `011` capture-mix.
- `leftover.html` — mark 4: `012`–`019` Estimator / mix leftover concat.
- `heads.html` — mark 5: `020` heatmap head, `021` contact last-layer MoE (no mxd).

Figures are wiring diagrams. There is no MXD bar chart. Regenerates with `python3 generate_site.py`.
