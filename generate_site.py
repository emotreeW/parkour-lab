#!/usr/bin/env python3
"""Per-run architecture SVGs and HTML pages for parkour-lab.

Numbers: 2026-11-26-猜想与实验.md (fusion); 2026-11-27-循环思考 (006/007);
CCC2027-flatten-hold负结果.md (008–010); 互传记录.md (011–021).
"""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIG = ROOT / "assets" / "figures" / "runs"
ACCENT = {
    0: "#363636",
    1: "#1d4e89",
    2: "#9b2c2c",
    3: "#2f6b3a",
    4: "#8a5a12",
    5: "#5c2d91",
}

# Pipeline slots, left to right.
SLOTS = [
    ("depth", "Depth", "58×87"),
    ("cnn", "CNN", "z_cnn 32"),
    ("mix", "mix+GRU", "z 32"),
    ("hold", "Hold z", "None-ticks"),
    ("actor", "Actor", "Linear 114"),
    ("act", "a", "12 joints"),
]


def esc(s: str) -> str:
    return (
        s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def pipeline_svg(
    *,
    rid: str,
    title: str,
    mark: int,
    hot: set[str],
    note: str,
    extras: list[tuple[str, str, str]] | None = None,
    teacher: bool = False,
    estimator: str | None = None,
    actor_sub: str | None = None,
) -> str:
    color = ACCENT[mark]
    extras = extras or []
    y0 = 92 if teacher else (56 if extras else 36)
    boxes = {}
    x = 16
    w, h, gap = 128, 70, 18
    for key, lab, sub in SLOTS:
        if key == "actor" and actor_sub:
            sub = actor_sub
        boxes[key] = (x, y0, w, h, lab, sub)
        x += w + gap
    height = 200
    if teacher:
        height += 28
    if estimator:
        height += 78
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 {height}" role="img">',
        f"<title>{esc(rid)} · {esc(title)}</title>",
        """<style>
    .t { font-family: "Noto Sans", "Helvetica Neue", Helvetica, Arial, sans-serif; }
    .box { fill: #f6f6f6; stroke: #363636; stroke-width: 1.35; }
    .hot { fill: #fff; stroke-width: 2.1; }
    .ttl { font-size: 13px; font-weight: 700; fill: #222; }
    .sub { font-size: 11px; fill: #555; }
    .tiny { font-size: 10.5px; fill: #666; }
    .arr { stroke: #363636; stroke-width: 1.5; fill: none; marker-end: url(#ar); }
  </style>""",
        f"""<defs>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#363636"/>
    </marker>
    <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="{color}"/>
    </marker>
  </defs>""",
        f'<text x="460" y="22" text-anchor="middle" class="t ttl" font-size="15">{esc(rid)} · {esc(title)}</text>',
    ]
    if teacher:
        parts.append(
            '<rect x="16" y="32" width="168" height="44" rx="6" fill="#ececec" stroke="#8a8a8a" stroke-dasharray="5 3"/>'
        )
        parts.append(
            '<text x="100" y="58" text-anchor="middle" class="t ttl" font-size="12">Teacher 000-00 frozen</text>'
        )
    order = [k for k, *_ in SLOTS]
    for i, key in enumerate(order):
        x, y, bw, bh, lab, sub = boxes[key]
        cls = "hot" if key in hot else "box"
        stroke = f'stroke="{color}"' if key in hot else ""
        parts.append(
            f'<rect class="{cls}" {stroke} x="{x}" y="{y}" width="{bw}" height="{bh}" rx="6"/>'
        )
        parts.append(
            f'<text x="{x + bw/2:.0f}" y="{y + 28}" text-anchor="middle" class="t ttl">{esc(lab)}</text>'
        )
        parts.append(
            f'<text x="{x + bw/2:.0f}" y="{y + 48}" text-anchor="middle" class="t sub">{esc(sub)}</text>'
        )
        if i + 1 < len(order):
            nx = boxes[order[i + 1]][0]
            ymid = y + bh / 2
            parts.append(
                f'<path class="arr" d="M {x + bw} {ymid:.0f} L {nx} {ymid:.0f}"/>'
            )
    # extras: named dashed arrows between slots
    for src, dst, label in extras:
        sx, sy, sw, sh, *_ = boxes[src]
        dx, dy, dw, dh, *_ = boxes[dst]
        y1 = sy - 8
        x1 = sx + sw / 2
        x2 = dx + dw / 2
        parts.append(
            f'<path fill="none" stroke="{color}" stroke-width="1.7" stroke-dasharray="6 4" marker-end="url(#ah)" d="M {x1:.0f} {sy} C {x1:.0f} {y1-18:.0f}, {x2:.0f} {y1-18:.0f}, {x2:.0f} {dy}"/>'
        )
        mx = (x1 + x2) / 2
        parts.append(
            f'<text x="{mx:.0f}" y="{y1-22:.0f}" text-anchor="middle" class="t tiny" fill="{color}">{esc(label)}</text>'
        )
    if estimator:
        # under mix / hold
        mx, my, mw, mh, *_ = boxes["mix"]
        ey = my + mh + 28
        parts.append(
            f'<rect class="hot" stroke="{color}" x="{mx}" y="{ey}" width="{mw + 40}" height="52" rx="6"/>'
        )
        parts.append(
            f'<text x="{mx + (mw + 40)/2:.0f}" y="{ey + 22}" text-anchor="middle" class="t ttl">Estimator</text>'
        )
        parts.append(
            f'<text x="{mx + (mw + 40)/2:.0f}" y="{ey + 40}" text-anchor="middle" class="t sub">{esc(estimator)}</text>'
        )
        parts.append(
            f'<path fill="none" stroke="{color}" stroke-width="1.6" stroke-dasharray="5 3" marker-end="url(#ah)" d="M {mx + mw/2:.0f} {my + mh} L {mx + mw/2:.0f} {ey}"/>'
        )
    parts.append(
        f'<text x="16" y="{height - 12}" class="t tiny">{esc(note)}</text>'
    )
    parts.append("</svg>")
    return "\n".join(parts)


# Each run: page, mark, title, hot slots, note on the figure, locating HTML.
RUNS = [
    dict(
        id="000-00",
        page="index",
        mark=0,
        title="Teacher scandots PPO",
        hot=set(),
        teacher=True,
        note="Frozen. Mixed 0.984 sits on Cheng Table 2 (phase-1), not Table 3.",
        closed="Frozen teacher. Mixed 0.984, hurdle 0.997, gap 0.964 (256 env, waypoints/7). Every student below loads this <code>model_0.pt</code>.",
        wire="scandots PPO, not a student edge",
    ),
    dict(
        id="001-00",
        page="fusion",
        mark=1,
        title="concat z into the actor",
        hot={"hold", "actor"},
        extras=[("hold", "actor", "concat z")],
        note="Cheng default. cat(p 53, z 32, pred9, hist). Linear 114.",
        closed="Teacher mixed 0.984, this student mixed 0.802 (hurdle 0.783, gap 0.788). The 0.18 is about ten times the gap between concat, FiLM, and hypernet. This is Cheng’s own concat, logged as <code>001-00</code>.",
        wire="Hold z → concat → actor",
    ),
    dict(
        id="002-00",
        page="fusion",
        mark=1,
        title="film_prop: z FiLMs the joint MLP",
        hot={"actor"},
        extras=[("hold", "actor", "γ,β on joints; no concat z")],
        note="Reverse of REAL eq. (2). z does not stay concatenated.",
        closed="film_prop mixed 0.797, hurdle 0.772, gap 0.783. Tied with concat on mixed. A method “FiLM instead of concat” does not have a number.",
        wire="z → γ,β on proprio MLP",
    ),
    dict(
        id="film_vis",
        page="fusion",
        mark=1,
        title="p FiLMs visual features (no 003-00 folder)",
        hot={"cnn", "actor"},
        extras=[("depth", "cnn", "p → γ,β on CNN")],
        note="Closer REAL analogue. z is still concatenated. Logged as film_vis, not 003-00.",
        closed="film_vis mixed 0.806, gap 0.877 (re-eval gap about 0.88–0.91). Mixed still about 0.80. REAL eq. (2) analogue at the actor, not a method.",
        wire="p FiLMs visual; concat z stays",
    ),
    dict(
        id="film_cat",
        page="fusion",
        mark=1,
        title="concat z and FiLM the first hidden (no 004-00 folder)",
        hot={"actor"},
        note="z stays in the actor input and also FiLMs the first hidden layer.",
        closed="film_cat mixed 0.776, hurdle 0.856, gap 0.869, ramps 0.796. Ramps do not recover concat’s 0.84–0.86. Logged as film_cat, not 004-00.",
        wire="concat z + FiLM first hidden",
    ),
    dict(
        id="hyper_last",
        page="fusion",
        mark=1,
        title="z writes the last actor W (no 005-00 folder)",
        hot={"actor"},
        extras=[("hold", "actor", "z → last W")],
        actor_sub="last Linear from z",
        note="Hypernetwork on the last 12-d joint commands.",
        closed="hyper_last mixed 0.655, hurdle 0.707, gap 0.709. Worse than concat on every terrain. Logged as hyper_last, not 005-00.",
        wire="z generates last actor weights",
    ),
    dict(
        id="006-00",
        page="scandots",
        mark=2,
        title="actor reads teacher scandots 32",
        hot={"actor"},
        teacher=True,
        extras=[("cnn", "actor", "skip CNN z")],
        note="Privileged measured_heights. Heading still from the depth yaw head.",
        closed="If the student were only blind to geometry scandots see, hurdle should move toward the teacher’s 0.997. It does the opposite: hurdle 0.467, mixed 0.861, gap 0.791, ramps 0.976. Privileged, not a method.",
        wire="teacher scandots 32 → actor",
    ),
    dict(
        id="007",
        page="scandots",
        mark=2,
        title="rewrite the linvel slot, then DAgger",
        hot={"actor"},
        note="Freeze 001-00, rewrite the 3-d linear-velocity slot, then one DAgger 5000.",
        closed="Freeze-eval mixed: gt 0.781 / estimator 0.822 / zeros 0.737. Then DAgger: mixed 0.804, hurdle 0.690, gap 0.813. Eval-time slot swap is not train-time use. Ross 2011 / de Haan 2019 already split those columns.",
        wire="linvel slot freeze-eval, then DAgger",
    ),
    dict(
        id="008-00",
        page="encoder",
        mark=3,
        title="extra-32 from the delayed depth slot",
        hot={"depth", "actor"},
        actor_sub="Linear 146",
        note="CNN on [:, −2] fills a named 32-col actor slot. Control for 008-01, not 009-00.",
        closed="Delayed extra-32 mixed 0.728, hurdle 0.779, gap 0.826. Same width as 008-01. Stop is 008-01 versus this row, not versus 009-00.",
        wire="delayed CNN 32 concat on actor",
    ),
    dict(
        id="008-01",
        page="encoder",
        mark=3,
        title="extra-32 from the current depth slot",
        hot={"depth", "actor"},
        actor_sub="Linear 146",
        note="CNN on [:, −1] into the same 32 columns. One camera, not in_channels=2.",
        closed="Current extra-32 mixed 0.861, hurdle 0.892, gap 0.817 versus delayed 0.779 / 0.826. Gap Δ −0.009, a tie. Time slot closed. CCC freeze.",
        wire="current CNN 32 concat on actor",
    ),
    dict(
        id="009-00",
        page="encoder",
        mark=3,
        title="flatten-hold control student",
        hot={"cnn", "hold"},
        note="Stock Flatten Linear(62400,128). None-ticks copy last z. Cheng §4.1.",
        closed="Same-day flatten mixed 0.932, hurdle 0.967±0.119 (n=285), gap 0.940±0.171 (n=484). Sits on Cheng Table 3, not Table 2. Control for 009-01, 010, 011, 020. Do not overwrite.",
        wire="Flatten CNN, hold z on None-ticks",
    ),
    dict(
        id="009-01",
        page="encoder",
        mark=3,
        title="4×6 AdaptiveAvgPool before the GRU",
        hot={"cnn"},
        note="64×25×39 → (4,6) → Linear 1536→128→32. Actor stays 114. Bins are uneven on purpose.",
        closed="pool4×6 mixed 0.889, hurdle 0.975, gap 0.675 versus same-day 009-00 gap 0.940 (Δ −0.265). Spatial collapse drops gap. CCC freeze.",
        wire="CNN map pooled to 4×6",
    ),
    dict(
        id="010-00",
        page="encoder",
        mark=3,
        title="GRU-step on None-ticks",
        hot={"hold", "mix"},
        note="Capture ticks: CNN+GRU with gradient. None-ticks: no_grad combination_mlp+GRU. Yaw still held.",
        closed="GRU-step mixed 0.821, hurdle 0.965, gap 0.671 versus same-day hold gap 0.932 (Δ −0.261). Cheng §4.1 hold is enough. Not Zhuang’s 50 Hz policy GRU. CCC freeze.",
        wire="step mix+GRU when the camera is silent",
    ),
    dict(
        id="011-00",
        page="encoder",
        mark=3,
        title="capture-tick proprio into mix",
        hot={"mix"},
        note="obs_history[:, −6] into one encoder.forward. Actor still gets current p.",
        closed="Capture-mix mixed 0.915, hurdle 0.943, gap 0.850 versus same-day current-mix 009-00 mixed 0.940, hurdle 0.966, gap 0.920. Both gates down. Cheng’s current proprioception into mix is enough.",
        wire="mix p from the capture tick",
    ),
    dict(
        id="012-00",
        page="leftover",
        mark=4,
        title="Estimator reads proprio only",
        hot=set(),
        estimator="input 53 · no visual z",
        note="Leftover baseline. Actor Linear stays 114. Not 009-00.",
        closed="Proprio Estimator hurdle 0.849 (n=278), gap 0.882 (n=494). Control for 013, not for flatten-hold 009-00.",
        wire="Estimator ← p 53",
    ),
    dict(
        id="013-00",
        page="leftover",
        mark=4,
        title="Estimator reads held delayed z",
        hot={"hold"},
        estimator="input 85 · cat(p, z)",
        extras=[],
        note="Copy teacher 53-d columns; extra 32 random. Actor width 114.",
        closed="Versus 012: hurdle 0.933, gap 0.904 (Δ +0.084 / +0.022). Estimator can use held z versus proprio-only. That is a locating fact about pred9, not a method versus 009-00.",
        wire="Estimator ← cat(p, held z)",
    ),
    dict(
        id="014-00",
        page="leftover",
        mark=4,
        title="DAgger teacher 9-slot ← student pred9",
        hot={"actor"},
        estimator="gruz 85, teacher_priv=pred9",
        note="act_inference on a clone whose 9-slot is detached pred9.",
        closed="Versus 013: hurdle 0.968, gap 0.853 (Δ +0.035 / −0.051). Only one leftover gate up. Matching the teacher 9-slot to pred9 is unused.",
        wire="teacher query 9-slot = pred9",
    ),
    dict(
        id="015-00",
        page="leftover",
        mark=4,
        title="Estimator yaw channels written 0",
        hot=set(),
        estimator="gruz 85, est_prop=yaw0",
        note="Clone the 53, zero indices 6:8, then cat held z.",
        closed="Versus 013: hurdle 0.947, gap 0.750 (Δ +0.014 / −0.154). Zeroing mix-style yaw on the Estimator 53 drops gap. Unused.",
        wire="Estimator 6:8 ← 0",
    ),
    dict(
        id="016-00",
        page="leftover",
        mark=4,
        title="mix reads detached pred9",
        hot={"mix"},
        estimator="85; combination 94",
        note="combination_mlp Linear(128, 94). Actor still 114.",
        closed="Versus 013: hurdle 0.942, gap 0.915 (small keep on both leftover gates). Mark 1 already closed putting an already-computed tensor into an existing slot. Not a method versus 009-00.",
        wire="mix ← cat(CNN 32, p 53, pred9)",
    ),
    dict(
        id="017-00",
        page="leftover",
        mark=4,
        title="mix yaw ← predicted yaw",
        hot={"mix"},
        estimator="mix_priv=pred9, mix_yaw=pred",
        note="Dummy mix 6:8 gets last predicted θ. Cheng’s mix otherwise zeros 6:8.",
        closed="Versus 016: hurdle 0.923, gap 0.682 (Δ gap −0.23). Putting yaw into Cheng’s zeroed mix 6:8 drops gap. Unused.",
        wire="mix 6:8 ← pred yaw",
    ),
    dict(
        id="018-00",
        page="leftover",
        mark=4,
        title="Estimator also reads pred9",
        hot=set(),
        estimator="input 94 · z and pred9",
        note="est_priv=pred9 on top of 016 mix. Actor 114.",
        closed="Versus 016: hurdle 0.970, gap 0.876. Hurdle up, gap down. A third leftover tensor fails at least one leftover gate.",
        wire="Estimator ← cat(p, z, pred9)",
    ),
    dict(
        id="019-00",
        page="leftover",
        mark=4,
        title="mix also reads GRU z",
        hot={"mix"},
        estimator="85; combination 126",
        extras=[("hold", "mix", "mix_z=last")],
        note="4-arg forward. combination 126. Actor 114.",
        closed="Versus 016: hurdle 0.926, gap 0.929. Gap up, hurdle down. Same claim as mark 1, different slot. Leftover concat closed.",
        wire="mix ← cat(CNN 32, p, pred9, z)",
    ),
    dict(
        id="020-00",
        page="heads",
        mark=5,
        title="unused CE traversability head",
        hot={"cnn"},
        extras=[],
        note="Shared CNN. Map is not an actor input. Width 114. student_num_scan=132.",
        closed="Versus same-day 009-00 hurdle 0.971831 / gap 0.920902: aux hurdle 0.975770 (n=283), gap 0.785071 (n=555). Hurdle tie, gap −0.136. A map the policy never reads still hurts the shared CNN.",
        wire="CNN → CE head, actor ignores it",
    ),
    dict(
        id="020-01",
        page="heads",
        mark=5,
        title="a = backbone + a_map",
        hot={"cnn", "actor"},
        extras=[("cnn", "actor", "2925-d map packed")],
        note="student_num_scan=2925. map_conv 3→16, a_lin (12, 15600). Skip scan_encoder.",
        closed="amap hurdle 0.783566 (n=266), gap 0.719475 (n=468). Both gates drop about 0.2 versus 009-00 and versus unused-head 020-00. Feeding the map in is worse than ignoring it. Heatmap closed.",
        wire="packed map residual on a",
    ),
    dict(
        id="021-00",
        page="heads",
        mark=5,
        title="same-day flatten-hold DAgger (running)",
        hot={"hold", "actor"},
        note="contact_moe=False. Linear 114. Control for 021-01. Do not overwrite 009-00.",
        closed="021-00-flatten_sameday is the old-lock control. No hurdle/gap mxd yet. This page does not invent one.",
        wire="same-day flatten-hold, no MoE",
    ),
    dict(
        id="021-01",
        page="heads",
        mark=5,
        title="contact last-layer MoE (not started)",
        hot={"actor"},
        actor_sub="five last-layer E_i",
        note="Live m(b) from obs[:,49:53] after reindex_feet. LUT five modes. Copy teacher last layer into E_i.",
        closed="021-01-contact_moe has no mxd. New identity auto-REJECTS another Cheng last-layer lock. 021 may finish under the old lock only.",
        wire="foot contact indexes 5 last-layer experts",
    ),
]


PAGES = [
    ("index.html", "Cheng student", None),
    ("fusion.html", "1 fusion", 1),
    ("scandots.html", "2 scandots", 2),
    ("encoder.html", "3 encoder", 3),
    ("leftover.html", "4 leftover", 4),
    ("heads.html", "5 heatmap / MoE", 5),
]


def nav(active: str) -> str:
    bits = []
    for href, lab, _ in PAGES:
        cls = ' class="on"' if href == active else ""
        bits.append(f'<a href="{href}"{cls}>{lab}</a>')
    return '<nav class="site">\n  ' + "\n  ".join(bits) + "\n</nav>"


HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Lab log of student DAgger rewirings on Cheng Extreme Parkour. Architecture by edge, every run 000–021.">
  <title>{title}</title>
  <link href="https://fonts.googleapis.com/css?family=Google+Sans|Noto+Sans" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
"""


def run_article(r: dict) -> str:
    img = f"assets/figures/runs/{r['id']}.svg?v=2"
    return f"""<article class="run" id="{r['id']}">
  <h3><code>{r['id']}</code> · {esc(r['title'])}</h3>
  <figure class="arch">
    <img src="{img}" alt="{esc(r['id'])}: {esc(r['wire'])}">
  </figure>
  <p class="closed">{r['closed']}</p>
</article>
"""


def page_shell(active: str, title: str, hero: str, venue: str, body: str, footer: str) -> str:
    return (
        HEAD.format(title=title)
        + nav(active)
        + f"""
<section class="hero">
  <h1 class="publication-title">{hero}</h1>
  <div class="venue">{venue}</div>
</section>
{body}
<footer>{footer}</footer>
</body>
</html>
"""
    )


def write_svgs() -> None:
    FIG.mkdir(parents=True, exist_ok=True)
    for r in RUNS:
        svg = pipeline_svg(
            rid=r["id"],
            title=r["title"],
            mark=r["mark"],
            hot=r["hot"],
            note=r["note"],
            extras=r.get("extras"),
            teacher=r.get("teacher", False),
            estimator=r.get("estimator"),
            actor_sub=r.get("actor_sub"),
        )
        (FIG / f"{r['id']}.svg").write_text(svg, encoding="utf-8")


def catalog_html() -> str:
    groups = [
        (0, "Frozen teacher", "index.html"),
        (1, "1 · how z enters the actor", "fusion.html"),
        (2, "2 · visual source", "scandots.html"),
        (3, "3 · encoder band of §4.1", "encoder.html"),
        (4, "4 · leftover concat", "leftover.html"),
        (5, "5 · extra head / last layer", "heads.html"),
    ]
    chunks = ['<section id="catalog"><h2>Every run, by the edge it changed</h2>']
    for mark, heading, href in groups:
        chunks.append(f"<h3 class=\"cat\">{esc(heading)}</h3>")
        chunks.append('<div class="catalog">')
        for r in RUNS:
            if r["mark"] != mark:
                continue
            chunks.append(
                f'<a href="{href}#{r["id"]}">'
                f'<img src="assets/figures/runs/{r["id"]}.svg?v=2" alt="">'
                f"<span><code>{r['id']}</code></span>"
                f"<small>{esc(r['wire'])}</small></a>"
            )
        chunks.append("</div>")
    chunks.append("</section>")
    return "\n".join(chunks)


def write_pages() -> None:
    # index
    body = f"""
<section>
  <p>
    Cheng’s published student is the gray pipeline: front depth at 10&nbsp;Hz,
    mix+GRU writes <code>z</code>, the 50&nbsp;Hz actor holds that <code>z</code>
    between camera ticks (ICRA 2024, §4.1). We froze teacher
    <code>000-00</code> and changed one numbered edge at a time.
    None of the five edges beat flatten-hold <code>009-00</code> on both
    hurdle and gap MXD (waypoints/7, 256 robots). A tie is not a gain.
  </p>
  <p>
    Cheng Table&nbsp;2 is the phase-1 teacher pipeline (Ours total 0.98±0.09).
    Table&nbsp;3 is distillation (Ours 0.92±0.19).
    Our teacher mixed 0.984 sits on Table&nbsp;2.
    <code>009-00</code> mixed 0.932 sits on Table&nbsp;3.
    There is no real-robot number and no positive method.
    <code>003-00</code>–<code>005-00</code> were never folders:
    those fusion rows were logged as film_vis / film_cat / hyper_last.
  </p>
</section>
<figure class="where">
  <img src="assets/figures/where.svg?v=2" alt="Cheng flatten-hold student with five numbered edges.">
</figure>
<p class="jump">
  <a href="fusion.html">1 fusion</a>
  · <a href="scandots.html">2 scandots</a>
  · <a href="encoder.html">3 encoder</a>
  · <a href="leftover.html">4 leftover</a>
  · <a href="heads.html">5 heatmap / MoE</a>
</p>
{catalog_html()}
<section id="videos">
  <h2>Clips</h2>
  <p>
    Left: frozen teacher, checkpoint 0.
    Right: early concat student <code>001-00</code> checkpoint 4800 (mixed 0.80),
    not flatten-hold <code>009-00</code>.
    Isaac Gym, not a D435.
  </p>
  <div class="videos">
    <figure>
      <video src="assets/videos/teacher.mp4" autoplay muted loop playsinline controls></video>
      <figcaption>Teacher <code>000-00</code>, scandots PPO, ckpt 0.</figcaption>
    </figure>
    <figure>
      <video src="assets/videos/student.mp4" autoplay muted loop playsinline controls></video>
      <figcaption>Student <code>001-00</code>, concat, ckpt 4800.</figcaption>
    </figure>
  </div>
</section>
"""
    index_html = (
        HEAD.format(title="Student Parkour Ablations")
        + nav("index.html")
        + """
<section class="hero">
  <h1 class="publication-title">What we actually changed<br>on Cheng’s student</h1>
  <div class="publication-authors">
    <a href="https://github.com/emotreeW">Jiale Guo</a>
    <div class="affil">School of Mechanical Science and Engineering<br>Huazhong University of Science and Technology</div>
    <div class="venue">lab log &nbsp;·&nbsp; Isaac Gym / Unitree A1 &nbsp;·&nbsp; no real robot</div>
  </div>
  <div class="publication-links">
    <a href="https://github.com/emotreeW/parkour-lab">This repo</a>
    <a href="https://arxiv.org/abs/2309.14341">Cheng arXiv</a>
    <a href="https://extreme-parkour.github.io/">Cheng project</a>
    <a href="https://github.com/chengxuxin/extreme-parkour">Cheng code</a>
  </div>
</section>
"""
        + body
        + """
<footer>
  Cheng, X., Shi, K., Agarwal, A., and Pathak, D. Extreme Parkour with Legged Robots.
  ICRA 2024. Table&nbsp;2 p.9 (phase-1); Table&nbsp;3 (distillation); §4.1 (flatten-hold).
  Numbers: 2026-11-26 note, 2026-11-27 note, CCC freeze, critic-checked eval jsonl.
  Videos are simulation. 021-00 has no mxd yet.
</footer>
</body>
</html>
"""
    )
    (ROOT / "index.html").write_text(index_html, encoding="utf-8")

    page_meta = {
        "fusion": (
            "fusion.html",
            "Mark 1 · How z enters the actor",
            "The 0.18 is not how <code>z</code><br>enters the actor",
            "mark 1 · 001-00, 002-00, film_vis, film_cat, hyper_last · 26 Nov",
            "<p class=\"takeaway\">Teacher mixed 0.984, concat student <code>001-00</code> mixed 0.802. "
            "That 0.18 is about ten times the gap between concat, FiLM, and hypernet. "
            "Changing this edge does not close it.</p>"
            '<figure class="arch"><img src="assets/figures/arch_fusion.svg?v=2" alt="Mark 1 overview: five wirings on the held-z to actor edge."></figure>',
            "Numbers: 26 Nov note and critic-checked eval. Frozen teacher 000-00.",
        ),
        "scandots": (
            "scandots.html",
            "Mark 2 · Teacher scandots code",
            "The 0.18 is not missing<br>current scandots height",
            "mark 2 · 006-00, 007 · privileged, not deployable",
            "<p class=\"takeaway\">If the student were only blind to geometry that scandots see, "
            "giving it the teacher’s 32-d scandots code should lift hurdle toward 0.997. "
            "<code>006-00</code> does the opposite: hurdle 0.467.</p>"
            '<figure class="arch"><img src="assets/figures/arch_scandots.svg?v=2" alt="Mark 2 overview: teacher scandots 32 into the student actor."></figure>',
            "006: 26–27 Nov notes, critic-checked model_last.pt. 007 DAgger: 27 Nov note.",
        ),
        "encoder": (
            "encoder.html",
            "Mark 3 · Encoder band · 008–011",
            "Cheng’s hold is enough",
            "mark 3 · 008 extra-32, 009 Flatten vs 4×6, 010 GRU-step, 011 capture-mix",
            "<p class=\"takeaway\">Control student is flatten-hold <code>009-00</code>. "
            "Each row below changes one edge already in Cheng §4.1, or Zhuang’s 50&nbsp;Hz GRU as GRU-step. "
            "extra-32 ties gap. 4×6 and GRU-step drop gap by more than 0.26. CCC freeze is 008–010. "
            "011 is the same band, a different mix tick.</p>"
            '<figure class="arch"><img src="assets/figures/arch_encoder.svg?v=2" alt="Mark 3 overview: encoder band of flatten-hold."></figure>',
            "008: cheng_eval.jsonl 28 Nov. 009/010: collapse and grustep jsonl 29 Nov. "
            "011: cheng_eval_capturemix.jsonl, critic-checked.",
        ),
        "leftover": (
            "leftover.html",
            "Mark 4 · Leftover concat",
            "Held <code>z</code> can help the Estimator.<br>That is not a method versus 009-00.",
            "mark 4 · 012-00 … 019-00 · leftover gates",
            "<p class=\"takeaway\">Against a proprio-only Estimator, feeding held delayed GRU <code>z</code> "
            "raises both leftover gates (013 vs 012). Stacking a third leftover tensor fails at least one gate. "
            "Mark 1 already closed putting already-computed <code>z</code> into an existing slot.</p>"
            '<figure class="arch"><img src="assets/figures/arch_leftover.svg?v=2" alt="Mark 4 overview: leftover concat into Estimator or mix."></figure>',
            "Pairwise leftover jsonl, critic-checked. Not in the CCC freeze.",
        ),
        "heads": (
            "heads.html",
            "Mark 5 · Heatmap and contact MoE",
            "An extra head that the actor<br>does not read does not move the gate",
            "mark 5 · 020-00, 020-01 · 021-00 training, no mxd",
            "<p class=\"takeaway\">A traversability heatmap trained with cross-entropy, width still 114, "
            "leaves hurdle tied and drops gap 0.136. Feeding that map into the observation drops both gates by about 0.2. "
            "021 has no mxd. This page does not invent one.</p>"
            '<figure class="arch"><img src="assets/figures/arch_heads.svg?v=2" alt="Mark 5 overview: heatmap head or contact last-layer MoE."></figure>',
            "020: cheng_eval_heatmap.jsonl versus same-day 009-00. "
            "021: lock text only. cheng_eval_contact_moe.jsonl is still missing.",
        ),
    }
    by_page = {}
    for r in RUNS:
        by_page.setdefault(r["page"], []).append(r)
    for key, meta in page_meta.items():
        href, title, hero, venue, intro, footer = meta
        articles = "\n".join(run_article(r) for r in by_page[key])
        body = f"<section>{intro}</section>\n<section class=\"runs\">\n{articles}\n</section>\n"
        (ROOT / href).write_text(
            page_shell(href, title, hero, venue, body, footer),
            encoding="utf-8",
        )


def patch_where() -> None:
    p = ROOT / "assets" / "figures" / "where.svg"
    t = p.read_text(encoding="utf-8")
    t = t.replace('href="index.html#q3"', 'href="encoder.html"')
    p.write_text(t, encoding="utf-8")


def main() -> None:
    write_svgs()
    write_pages()
    patch_where()
    print(f"wrote {len(list(FIG.glob('*.svg')))} run svgs")


if __name__ == "__main__":
    main()
