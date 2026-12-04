/* Numbers from 互传记录.md eval hops and 2026-11-26-猜想与实验.md.
   MXD = waypoints / 7, 256 env, published-capture, --checkpoint -1 (model_last.pt).
   Gate: hurdle AND gap both above the paired control. Tie is not a gain. */
window.LAB = {
  title: "Parkour lab log",
  author: "Jiale Guo",
  affil: "HUST · School of Mechanical Science and Engineering",
  stack: "Cheng extreme-parkour · Unitree A1 · Isaac Gym · DAgger 5000",
  gate: "hurdle 与 gap 的 mxd_mean 都高于同日配对对照。打平不算增益。mixed / step / ramps 一起报，不进闸。",
  chengT2: { hurdle: 0.99, hStd: 0.05, gap: 0.96, gStd: 0.14 },
  families: [
    { id: "teacher", label: "教师" },
    { id: "fusion", label: "11-26 fusion" },
    { id: "ccc", label: "flatten-hold / CCC" },
    { id: "leftover", label: "Estimator leftover" },
    { id: "heatmap", label: "heatmap" },
    { id: "moe", label: "contact MoE" }
  ],
  runs: [
    {
      id: "000-00", name: "teacher scandots PPO", family: "teacher", date: "2026-11",
      ask: "特权 scandots 教师，冻住给后面所有学生。",
      control: null, mixed: 0.984, hurdle: 0.997, gap: 0.964, step: 0.998, ramps: 0.995,
      verdict: "teacher", note: "model_0.pt。后面每场学生都从这一份冻权蒸。"
    },
    {
      id: "001-00", name: "concat 深度学生", family: "fusion", date: "2026-11-26",
      ask: "CNN-GRU 的 32 维 z 拼进关节 MLP。",
      control: "000-00", mixed: 0.802, hurdle: 0.783, gap: 0.788, step: 0.976, ramps: 0.859,
      verdict: "closed", note: "相对教师 mixed 差约 0.18。11-26 起不再把 z 进 actor 当方法。"
    },
    {
      id: "film_prop", name: "film_prop", family: "fusion", date: "2026-11-26",
      ask: "视觉 FiLM 本体，不拼 z。",
      control: "001-00", mixed: 0.797, hurdle: 0.772, gap: 0.783, step: 0.967, ramps: 0.758,
      verdict: "closed", note: "和 concat mixed 打平。"
    },
    {
      id: "film_vis", name: "film_vis", family: "fusion", date: "2026-11-26",
      ask: "本体 FiLM 视觉特征，仍拼 z。",
      control: "001-00", mixed: 0.806, hurdle: 0.769, gap: 0.877, step: 0.951, ramps: 0.808,
      verdict: "closed", note: "mixed 仍约 0.80；gap 单独动得比较大，不够另开一篇。"
    },
    {
      id: "film_cat", name: "film_cat", family: "fusion", date: "2026-11-26",
      ask: "拼 z 且 FiLM 第一隐层。",
      control: "001-00", mixed: 0.776, hurdle: 0.856, gap: 0.869, step: 0.979, ramps: 0.796,
      verdict: "closed", note: "ramps 低于 concat。"
    },
    {
      id: "hyper_last", name: "hyper_last", family: "fusion", date: "2026-11-26",
      ask: "z 生成 actor 最后一层 W。",
      control: "001-00", mixed: 0.655, hurdle: 0.707, gap: 0.709, step: 0.953, ramps: 0.647,
      verdict: "closed", note: "五块都低于 concat。"
    },
    {
      id: "006-00", name: "scandots 码给学生", family: "fusion", date: "2026-11-26",
      ask: "学生 actor 吃教师 infer_scandots_latent。",
      control: "001-00", mixed: 0.861, hurdle: 0.467, gap: 0.791, step: null, ramps: null,
      verdict: "closed", note: "hurdle 从 0.783 掉到 0.467。特权高度，不能当部署方法。"
    },
    {
      id: "007", name: "线速度槽 DAgger", family: "fusion", date: "2026-11",
      ask: "冻权改 linvel 槽，再 DAgger。",
      control: "001-00", mixed: null, hurdle: 0.690, gap: null, step: null, ramps: null,
      verdict: "closed", note: "冻权 mixed：真值 0.781 / 估计器 0.822 / 置 0 0.737。DAgger 后 hurdle 0.690。"
    },
    {
      id: "008-00", name: "extra-32 delayed", family: "ccc", date: "2026-11-28",
      ask: "对照：额外 32 列填延迟槽 CNN([:, -2])。",
      control: null, mixed: 0.728, hurdle: 0.779, gap: 0.826, step: 0.917, ramps: 0.605,
      verdict: "control", note: "Linear 114→146。停表是 008-01 对这一行，不是对 009-00。"
    },
    {
      id: "008-01", name: "extra-32 current", family: "ccc", date: "2026-11-28",
      ask: "当前帧 CNN([:, -1]) 再拼进 actor，去掉一拍陈旧。",
      control: "008-00", mixed: 0.861, hurdle: 0.892, gap: 0.817, step: 0.942, ramps: 0.768,
      dh: 0.113, dg: -0.009,
      verdict: "fail", note: "hurdle 上去，gap 打平。时间槽关掉。进 CCC 负结果表。"
    },
    {
      id: "009-00", name: "flatten-hold", family: "ccc", date: "2026-11-28",
      ask: "Cheng §4.1：10 Hz 编码，50 Hz actor 拿住上次 GRU z。",
      control: null, mixed: 0.932, hurdle: 0.967, gap: 0.940, step: 0.976, ramps: 0.905,
      nH: 285, nG: 484, hStd: 0.119, gStd: 0.171,
      verdict: "control", note: "校准学生。同日配对 gap 还会报到 0.932 / 0.920 / 0.921，不合成一行。CCC 对照。"
    },
    {
      id: "009-01", name: "4×6 AdaptiveAvgPool", family: "ccc", date: "2026-11-29",
      ask: "Flatten 62400 改成 AdaPool(4,6)→1536，再进同一条 GRU。",
      control: "009-00", mixed: 0.889, hurdle: 0.975, gap: 0.675, step: 0.981, ramps: 0.811,
      dh: 0.008, dg: -0.265,
      verdict: "fail", note: "hurdle 打平，gap −0.265。空间塌缩关掉。进 CCC。"
    },
    {
      id: "010-00", name: "GRU-step", family: "ccc", date: "2026-11-29",
      ask: "None-tick 上对缓存 CNN 32 再走一步编码器 GRU（Zhuang 50 Hz vs Cheng hold）。",
      control: "009-00", mixed: 0.821, hurdle: 0.965, gap: 0.671, step: 0.966, ramps: 0.744,
      dh: -0.002, dg: -0.261,
      verdict: "fail", note: "对照是同日 009-00 hold：hurdle 0.967 / gap 0.932。hold 够用。进 CCC。"
    },
    {
      id: "011-00", name: "capture-mix", family: "ccc", date: "2026-11-29",
      ask: "combination_mlp 的 53 维改成和 10 Hz 深度捕捉对齐的那一帧。",
      control: "009-00", mixed: 0.915, hurdle: 0.943, gap: 0.850, step: 0.987, ramps: 0.870,
      dh: -0.023, dg: -0.070,
      verdict: "fail", note: "对照同日 009-00：hurdle 0.966 / gap 0.920 / mixed 0.940。当前本体进 mix 够用。"
    },
    {
      id: "012-00", name: "Estimator 只读本体", family: "leftover", date: "2026-11-30",
      ask: "9 维 priv_explicit 的 Estimator 只读当前 53 维本体。",
      control: null, mixed: 0.858, hurdle: 0.849, gap: 0.882, step: 0.950, ramps: 0.840,
      nH: 278, nG: 494,
      verdict: "control", note: "estimator_in=53，actor 仍 Linear 114。"
    },
    {
      id: "013-00", name: "Estimator 读 GRU z", family: "leftover", date: "2026-12-01",
      ask: "Estimator 拼 held delayed GRU z（85 维），不扩 actor。",
      control: "012-00", mixed: 0.919, hurdle: 0.933, gap: 0.904, step: 0.971, ramps: 0.865,
      nH: 284, nG: 507, dh: 0.084, dg: 0.022,
      verdict: "keep", note: "两块都高于 012。留下这条 leftover。后来整族仍不进 CCC / 不当 ICRA 方法。"
    },
    {
      id: "014-00", name: "教师 9 槽改 pred9", family: "leftover", date: "2026-12-01",
      ask: "DAgger 时教师查询的 9 槽改成学生 detach 的 pred9。",
      control: "013-00", mixed: 0.894, hurdle: 0.968, gap: 0.853, step: 0.973, ramps: 0.811,
      dh: 0.035, dg: -0.051,
      verdict: "fail", note: "只赢 hurdle。013 leftover 不变。"
    },
    {
      id: "015-00", name: "Estimator yaw 置零", family: "leftover", date: "2026-12-01",
      ask: "克隆 53 维、只在克隆上把 6:8 置零，再拼 z。",
      control: "013-00", mixed: 0.880, hurdle: 0.947, gap: 0.750, step: 0.958, ramps: 0.834,
      dh: 0.014, dg: -0.154,
      verdict: "fail", note: "hurdle +0.014，gap −0.154。"
    },
    {
      id: "016-00", name: "mix 拼 pred9", family: "leftover", date: "2026-12-02",
      ask: "last detached pred9 进 RecurrentDepthBackbone.forward，combination_in=94。",
      control: "013-00", mixed: 0.885, hurdle: 0.942, gap: 0.915, step: 0.979, ramps: 0.822,
      nH: 304, nG: 495, dh: 0.009, dg: 0.011,
      verdict: "keep", note: "对 013 两块都高。后来 017–019 都以 016 为对照；leftover 拼接到已有槽不当论文方法。"
    },
    {
      id: "017-00", name: "mix yaw 写 pred", family: "leftover", date: "2026-12-02",
      ask: "last detached θ_pred 写进 mix 53 的 6:8。",
      control: "016-00", mixed: 0.866, hurdle: 0.923, gap: 0.682, step: 0.990, ramps: 0.859,
      dh: -0.019, dg: -0.233,
      verdict: "fail", note: "两块都低于 016。"
    },
    {
      id: "018-00", name: "Estimator 再拼 pred9", family: "leftover", date: "2026-12-03",
      ask: "Estimator(cat(当前 53, held z, last pred9))，estimator_in=94。",
      control: "016-00", mixed: 0.888, hurdle: 0.970, gap: 0.876, step: 0.982, ramps: 0.830,
      dh: 0.028, dg: -0.039,
      verdict: "fail", note: "只赢 hurdle。"
    },
    {
      id: "019-00", name: "mix 再拼 GRU z", family: "leftover", date: "2026-12-03",
      ask: "last detached GRU z 拼进 combination_mlp，combination_in=126。",
      control: "016-00", mixed: 0.911, hurdle: 0.926, gap: 0.929, step: 0.973, ramps: 0.870,
      dh: -0.015, dg: 0.014,
      verdict: "fail", note: "只赢 gap。012–019 leftover concat 关掉。"
    },
    {
      id: "020-00", name: "heatmap aux CE", family: "heatmap", date: "2026-12-03",
      ask: "可通行热图头 + CE，图不打进 actor。宽度仍 114。",
      control: "009-00", mixed: null, hurdle: 0.976, gap: 0.785, step: null, ramps: null,
      nH: 283, nG: 555, dh: 0.004, dg: -0.136,
      verdict: "fail", note: "同日 009-00 是 hurdle 0.972 / gap 0.921。aux 不移动闸。"
    },
    {
      id: "020-01", name: "heatmap a_map", family: "heatmap", date: "2026-12-04",
      ask: "热图打进 obs，a = backbone + a_map。student_num_scan=2925。",
      control: "009-00", mixed: null, hurdle: 0.784, gap: 0.719, step: null, ramps: null,
      nH: 266, nG: 468, dh: -0.188, dg: -0.201,
      verdict: "fail", note: "对 009-00 和 020-00 两块都低。heatmap 关掉。"
    },
    {
      id: "021-00", name: "flatten_sameday", family: "moe", date: "2026-12-04",
      ask: "接触模式 MoE 的同日无闸 DAgger 对照行（flatten-hold，无 --contact_moe）。",
      control: "009-00", mixed: null, hurdle: null, gap: null, step: null, ramps: null,
      verdict: "running", note: "选题 13:01 起训。评测表还没有。021-01 contact_moe 还没开。"
    }
  ]
};
