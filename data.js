/* Numbers from critic-checked eval jsonl.
   MXD = waypoints / 7, 256 envs, published-capture, model_last.pt.
   Gate: hurdle AND gap both above the same-day paired control. A tie is not a gain. */
window.LAB = {
  chengT2: { hurdle: 0.99, hStd: 0.05, gap: 0.96, gStd: 0.14 },
  families: [
    { id: "teacher", label: "teacher" },
    { id: "fusion", label: "fusion (26 Nov)" },
    { id: "ccc", label: "flatten-hold" },
    { id: "leftover", label: "leftover concat" },
    { id: "heatmap", label: "heatmap" },
    { id: "moe", label: "contact MoE" }
  ],
  runs: [
    {
      id: "000-00", name: "teacher, scandots PPO", family: "teacher", date: "2026-11",
      ask: "Privileged scandots teacher, frozen for every later student.",
      control: null, mixed: 0.984, hurdle: 0.997, gap: 0.964, step: 0.998, ramps: 0.995,
      verdict: "teacher", note: "model_0.pt. Every student is distilled from this frozen file."
    },
    {
      id: "001-00", name: "concat depth student", family: "fusion", date: "2026-11-26",
      ask: "Concatenate the 32-d CNN–GRU latent z into the joint MLP.",
      control: "000-00", mixed: 0.802, hurdle: 0.783, gap: 0.788, step: 0.976, ramps: 0.859,
      verdict: "closed", note: "About 0.18 mixed below the teacher. After 26 Nov, z-into-actor is not treated as a method."
    },
    {
      id: "film_prop", name: "film_prop", family: "fusion", date: "2026-11-26",
      ask: "Vision FiLM on proprioception. Do not concatenate z.",
      control: "001-00", mixed: 0.797, hurdle: 0.772, gap: 0.783, step: 0.967, ramps: 0.758,
      verdict: "closed", note: "Tied with concat on mixed."
    },
    {
      id: "film_vis", name: "film_vis", family: "fusion", date: "2026-11-26",
      ask: "Proprioception FiLM on visual features. Still concatenate z.",
      control: "001-00", mixed: 0.806, hurdle: 0.769, gap: 0.877, step: 0.951, ramps: 0.808,
      verdict: "closed", note: "mixed still ~0.80. Gap moved; not enough to open a paper."
    },
    {
      id: "film_cat", name: "film_cat", family: "fusion", date: "2026-11-26",
      ask: "Concatenate z and FiLM the first hidden layer.",
      control: "001-00", mixed: 0.776, hurdle: 0.856, gap: 0.869, step: 0.979, ramps: 0.796,
      verdict: "closed", note: "ramps below concat."
    },
    {
      id: "hyper_last", name: "hyper_last", family: "fusion", date: "2026-11-26",
      ask: "Let z generate the last actor layer W.",
      control: "001-00", mixed: 0.655, hurdle: 0.707, gap: 0.709, step: 0.953, ramps: 0.647,
      verdict: "closed", note: "All five terrains below concat."
    },
    {
      id: "006-00", name: "give scandots code to the student", family: "fusion", date: "2026-11-26",
      ask: "Student actor reads the teacher infer_scandots_latent.",
      control: "001-00", mixed: 0.861, hurdle: 0.467, gap: 0.791, step: null, ramps: null,
      verdict: "closed", note: "hurdle dropped from 0.783 to 0.467. Privileged height; not a deployable method."
    },
    {
      id: "007", name: "linvel-slot DAgger", family: "fusion", date: "2026-11",
      ask: "Freeze weights, rewrite the linvel slot, then DAgger.",
      control: "001-00", mixed: null, hurdle: 0.690, gap: null, step: null, ramps: null,
      verdict: "closed", note: "Frozen mixed: gt 0.781 / estimator 0.822 / zero 0.737. After DAgger, hurdle 0.690. Gap was not recorded."
    },
    {
      id: "008-00", name: "extra-32 delayed", family: "ccc", date: "2026-11-28",
      ask: "Control: extra 32 columns filled from the delayed CNN slice [:, -2].",
      control: null, mixed: 0.728, hurdle: 0.779, gap: 0.826, step: 0.917, ramps: 0.605,
      verdict: "control", note: "Linear 114→146. The stopwatch is 008-01 vs this row, not vs 009-00."
    },
    {
      id: "008-01", name: "extra-32 current", family: "ccc", date: "2026-11-28",
      ask: "Current-frame CNN([:, -1]) concatenated into the actor, dropping one stale beat.",
      control: "008-00", mixed: 0.861, hurdle: 0.892, gap: 0.817, step: 0.942, ramps: 0.768,
      dh: 0.113, dg: -0.009,
      verdict: "fail", note: "hurdle up, gap a tie. Time-slot closed. CCC negative row."
    },
    {
      id: "009-00", name: "flatten-hold", family: "ccc", date: "2026-11-28",
      ask: "Cheng §4.1: encode at 10 Hz; the 50 Hz actor holds the last GRU z.",
      control: null, mixed: 0.932, hurdle: 0.967, gap: 0.940, step: 0.976, ramps: 0.905,
      nH: 285, nG: 484, hStd: 0.119, gStd: 0.171,
      verdict: "control", note: "Calibration student. Same-day pairings also report gap 0.932 / 0.920 / 0.921; those are not averaged. CCC control."
    },
    {
      id: "009-01", name: "4×6 AdaptiveAvgPool", family: "ccc", date: "2026-11-29",
      ask: "Replace Flatten 62400 with AdaPool(4,6)→1536, then the same GRU.",
      control: "009-00", mixed: 0.889, hurdle: 0.975, gap: 0.675, step: 0.981, ramps: 0.811,
      dh: 0.008, dg: -0.265,
      verdict: "fail", note: "hurdle a tie, gap −0.265. Spatial collapse closed. CCC negative row."
    },
    {
      id: "010-00", name: "GRU-step", family: "ccc", date: "2026-11-29",
      ask: "On None-ticks, step the encoder GRU on the cached CNN 32 (Zhuang 50 Hz vs Cheng hold).",
      control: "009-00", mixed: 0.821, hurdle: 0.965, gap: 0.671, step: 0.966, ramps: 0.744,
      dh: -0.002, dg: -0.261,
      verdict: "fail", note: "Same-day 009-00 hold was hurdle 0.967 / gap 0.932. Hold is enough. CCC negative row."
    },
    {
      id: "011-00", name: "capture-mix", family: "ccc", date: "2026-11-29",
      ask: "Align the 53-d combination_mlp frame with the 10 Hz depth capture.",
      control: "009-00", mixed: 0.915, hurdle: 0.943, gap: 0.850, step: 0.987, ramps: 0.870,
      dh: -0.023, dg: -0.070,
      verdict: "fail", note: "Same-day 009-00: hurdle 0.966 / gap 0.920 / mixed 0.940. Current proprioception into mix is enough."
    },
    {
      id: "012-00", name: "Estimator reads proprioception only", family: "leftover", date: "2026-11-30",
      ask: "9-d priv_explicit Estimator reads only the current 53-d proprioception.",
      control: null, mixed: 0.858, hurdle: 0.849, gap: 0.882, step: 0.950, ramps: 0.840,
      nH: 278, nG: 494,
      verdict: "control", note: "estimator_in=53. Actor still Linear 114."
    },
    {
      id: "013-00", name: "Estimator reads GRU z", family: "leftover", date: "2026-12-01",
      ask: "Concatenate held delayed GRU z into the Estimator (85-d). Do not widen the actor.",
      control: "012-00", mixed: 0.919, hurdle: 0.933, gap: 0.904, step: 0.971, ramps: 0.865,
      nH: 284, nG: 507, dh: 0.084, dg: 0.022,
      verdict: "keep", note: "Both gates above 012. Kept as a leftover row. Later the whole family is not a paper method."
    },
    {
      id: "014-00", name: "teacher 9-slot ← pred9", family: "leftover", date: "2026-12-01",
      ask: "During DAgger, fill the teacher's 9-slot with the student's detached pred9.",
      control: "013-00", mixed: 0.894, hurdle: 0.968, gap: 0.853, step: 0.973, ramps: 0.811,
      dh: 0.035, dg: -0.051,
      verdict: "fail", note: "Wins hurdle only. 013 leftover stays."
    },
    {
      id: "015-00", name: "Estimator yaw zeroed", family: "leftover", date: "2026-12-01",
      ask: "Clone the 53-d vector, zero indices 6:8 on the clone, then concatenate z.",
      control: "013-00", mixed: 0.880, hurdle: 0.947, gap: 0.750, step: 0.958, ramps: 0.834,
      dh: 0.014, dg: -0.154,
      verdict: "fail", note: "hurdle +0.014, gap −0.154."
    },
    {
      id: "016-00", name: "mix concatenates pred9", family: "leftover", date: "2026-12-02",
      ask: "Last detached pred9 into RecurrentDepthBackbone.forward. combination_in=94.",
      control: "013-00", mixed: 0.885, hurdle: 0.942, gap: 0.915, step: 0.979, ramps: 0.822,
      nH: 304, nG: 495, dh: 0.009, dg: 0.011,
      verdict: "keep", note: "Both gates above 013. 017–019 use 016 as control. Leftover concat into existing slots is not a paper method."
    },
    {
      id: "017-00", name: "mix yaw ← pred", family: "leftover", date: "2026-12-02",
      ask: "Write last detached θ_pred into mix-53 indices 6:8.",
      control: "016-00", mixed: 0.866, hurdle: 0.923, gap: 0.682, step: 0.990, ramps: 0.859,
      dh: -0.019, dg: -0.233,
      verdict: "fail", note: "Both gates below 016."
    },
    {
      id: "018-00", name: "Estimator concatenates pred9", family: "leftover", date: "2026-12-03",
      ask: "Estimator(cat(current 53, held z, last pred9)). estimator_in=94.",
      control: "016-00", mixed: 0.888, hurdle: 0.970, gap: 0.876, step: 0.982, ramps: 0.830,
      dh: 0.028, dg: -0.039,
      verdict: "fail", note: "Wins hurdle only."
    },
    {
      id: "019-00", name: "mix concatenates GRU z", family: "leftover", date: "2026-12-03",
      ask: "Last detached GRU z into combination_mlp. combination_in=126.",
      control: "016-00", mixed: 0.911, hurdle: 0.926, gap: 0.929, step: 0.973, ramps: 0.870,
      dh: -0.015, dg: 0.014,
      verdict: "fail", note: "Wins gap only. Leftover concat 012–019 closed."
    },
    {
      id: "020-00", name: "heatmap aux CE", family: "heatmap", date: "2026-12-03",
      ask: "Traversability heatmap head + CE. The map is not fed to the actor. Width still 114.",
      control: "009-00", mixed: null, hurdle: 0.976, gap: 0.785, step: null, ramps: null,
      nH: 283, nG: 555, dh: 0.004, dg: -0.136,
      verdict: "fail", note: "Same-day 009-00 was hurdle 0.972 / gap 0.921. Aux does not move the gate."
    },
    {
      id: "020-01", name: "heatmap a_map", family: "heatmap", date: "2026-12-04",
      ask: "Feed the heatmap into obs. a = backbone + a_map. student_num_scan=2925.",
      control: "009-00", mixed: null, hurdle: 0.784, gap: 0.719, step: null, ramps: null,
      nH: 266, nG: 468, dh: -0.188, dg: -0.201,
      verdict: "fail", note: "Below 009-00 and below 020-00 on both gates. Heatmap closed."
    },
    {
      id: "021-00", name: "flatten_sameday", family: "moe", date: "2026-12-04",
      ask: "Same-day no-gate DAgger control for contact-mode MoE (flatten-hold, no --contact_moe).",
      control: "009-00", mixed: null, hurdle: null, gap: null, step: null, ramps: null,
      verdict: "running", note: "Training. No mxd table yet. 021-01 contact_moe has not started."
    }
  ]
};
