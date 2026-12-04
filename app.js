(function () {
  const L = window.LAB;
  const runs = L.runs;
  const byId = Object.fromEntries(runs.map((r) => [r.id, r]));
  let family = "all";
  let selected = "009-00";

  const VCOLOR = {
    fail: "#e76f51",
    keep: "#7bd389",
    control: "#3dbeaf",
    teacher: "#c4b5fd",
    closed: "#94a3b8",
    running: "#f0b429",
  };
  const VLABEL = {
    fail: "没过闸",
    keep: "留下 leftover",
    control: "对照",
    teacher: "教师",
    closed: "关掉",
    running: "在训",
  };

  const fmt = (x, d = 3) => (x == null ? "—" : Number(x).toFixed(d));
  const clsDelta = (d) => {
    if (d == null) return "tie";
    if (Math.abs(d) < 0.01) return "tie";
    return d > 0 ? "up" : "dn";
  };
  const visible = () =>
    family === "all" ? runs : runs.filter((r) => r.family === family);

  function renderFilters() {
    const el = document.getElementById("filters");
    const items = [{ id: "all", label: "全部" }, ...L.families];
    el.innerHTML = items
      .map(
        (f) =>
          `<button data-f="${f.id}" class="${family === f.id ? "on" : ""}">${f.label}</button>`
      )
      .join("");
    el.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        family = b.dataset.f;
        render();
      };
    });
  }

  function renderStats() {
    const evaled = runs.filter((r) => r.hurdle != null);
    const fails = runs.filter((r) => r.verdict === "fail").length;
    const keeps = runs.filter((r) => r.verdict === "keep").length;
    const running = runs.filter((r) => r.verdict === "running").length;
    document.getElementById("stats").innerHTML = `
      <div class="stat"><div class="k">记过的行</div><div class="v">${runs.length}</div><div class="s">含教师、fusion、在训</div></div>
      <div class="stat"><div class="k">有 hurdle / gap</div><div class="v">${evaled.length}</div><div class="s">256 env · mxd = 路标/7</div></div>
      <div class="stat"><div class="k">没过闸</div><div class="v">${fails}</div><div class="s">留下 leftover ${keeps} 行，不当方法</div></div>
      <div class="stat"><div class="k">正在训</div><div class="v">${running}</div><div class="s">021-00 flatten_sameday</div></div>`;
  }

  function renderTimeline() {
    const el = document.getElementById("timeline");
    el.innerHTML = visible()
      .map((r) => {
        const on = r.id === selected ? "on" : "";
        const pulse = r.verdict === "running" ? "pulse" : "";
        return `<div class="tnode ${on} ${pulse}" data-id="${r.id}">
          <div class="dot" style="background:${VCOLOR[r.verdict]}"></div>
          <div class="id">${r.id}</div>
          <div class="nm">${r.name}</div>
        </div>`;
      })
      .join("");
    el.querySelectorAll(".tnode").forEach((n) => {
      n.onclick = () => {
        selected = n.dataset.id;
        render();
        document.getElementById("card-" + selected)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      };
    });
  }

  function renderScatter() {
    const host = document.getElementById("scatter");
    const pts = visible().filter((r) => r.hurdle != null && r.gap != null);
    const W = 720, H = 420, Lpad = 52, Rpad = 16, Tpad = 18, Bpad = 42;
    const xs = pts.map((p) => p.hurdle);
    const ys = pts.map((p) => p.gap);
    xs.push(L.chengT2.hurdle);
    ys.push(L.chengT2.gap);
    const xmin = Math.min(0.45, ...xs) - 0.02;
    const xmax = Math.max(1.0, ...xs) + 0.02;
    const ymin = Math.min(0.45, ...ys) - 0.02;
    const ymax = Math.max(1.0, ...ys) + 0.02;
    const x = (v) => Lpad + ((v - xmin) / (xmax - xmin)) * (W - Lpad - Rpad);
    const y = (v) => Tpad + (1 - (v - ymin) / (ymax - ymin)) * (H - Tpad - Bpad);
    const ctrl = byId[selected]?.control;
    const ticks = (a, b) => {
      const out = [];
      for (let t = Math.ceil(a * 20) / 20; t <= b + 1e-9; t += 0.1) out.push(Number(t.toFixed(2)));
      return out;
    };
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="hurdle versus gap MXD">`;
    ticks(xmin, xmax).forEach((t) => {
      svg += `<line x1="${x(t)}" y1="${Tpad}" x2="${x(t)}" y2="${H - Bpad}" stroke="#2a313c" stroke-width="1"/>`;
      svg += `<text x="${x(t)}" y="${H - 18}" fill="#8b95a3" font-size="11" text-anchor="middle" font-family="IBM Plex Mono,monospace">${t.toFixed(1)}</text>`;
    });
    ticks(ymin, ymax).forEach((t) => {
      svg += `<line x1="${Lpad}" y1="${y(t)}" x2="${W - Rpad}" y2="${y(t)}" stroke="#2a313c" stroke-width="1"/>`;
      svg += `<text x="${Lpad - 8}" y="${y(t) + 4}" fill="#8b95a3" font-size="11" text-anchor="end" font-family="IBM Plex Mono,monospace">${t.toFixed(1)}</text>`;
    });
    svg += `<text x="${(Lpad + W - Rpad) / 2}" y="${H - 4}" fill="#8b95a3" font-size="12" text-anchor="middle">hurdle mxd_mean</text>`;
    svg += `<text x="14" y="${H / 2}" fill="#8b95a3" font-size="12" text-anchor="middle" transform="rotate(-90 14 ${H / 2})">gap mxd_mean</text>`;
    const c2 = L.chengT2;
    svg += `<circle cx="${x(c2.hurdle)}" cy="${y(c2.gap)}" r="7" fill="none" stroke="#e9c46a" stroke-width="1.6"/>`;
    svg += `<text x="${x(c2.hurdle) + 10}" y="${y(c2.gap) - 8}" fill="#e9c46a" font-size="11">Cheng T2</text>`;
    if (ctrl && byId[ctrl] && byId[ctrl].hurdle != null) {
      const c = byId[ctrl];
      svg += `<line x1="${x(c.hurdle)}" y1="${Tpad}" x2="${x(c.hurdle)}" y2="${H - Bpad}" stroke="#3dbeaf" stroke-dasharray="3 4" opacity=".55"/>`;
      svg += `<line x1="${Lpad}" y1="${y(c.gap)}" x2="${W - Rpad}" y2="${y(c.gap)}" stroke="#3dbeaf" stroke-dasharray="3 4" opacity=".55"/>`;
    }
    pts.forEach((p) => {
      const r = p.id === selected ? 7 : 4.5;
      const op = p.id === selected || (ctrl && p.id === ctrl) ? 1 : 0.82;
      svg += `<circle class="pt" data-id="${p.id}" cx="${x(p.hurdle)}" cy="${y(p.gap)}" r="${r}" fill="${VCOLOR[p.verdict]}" opacity="${op}" stroke="#07080a" stroke-width="1"><title>${p.id} ${p.name}</title></circle>`;
    });
    svg += `</svg>
      <div class="legend">
        <span><i style="background:#c4b5fd"></i>教师</span>
        <span><i style="background:#3dbeaf"></i>对照</span>
        <span><i style="background:#e76f51"></i>没过闸</span>
        <span><i style="background:#7bd389"></i>留下 leftover</span>
        <span><i style="background:#94a3b8"></i>fusion 关掉</span>
        <span><i style="background:none;border:1.5px solid #e9c46a;border-radius:99px"></i>Cheng Table 2</span>
      </div>`;
    host.innerHTML = svg;
    host.querySelectorAll(".pt").forEach((c) => {
      c.style.cursor = "pointer";
      c.addEventListener("click", () => {
        selected = c.dataset.id;
        render();
      });
    });
  }

  function cardHTML(r) {
    const c = r.control ? byId[r.control] : null;
    const hl = r.id === selected ? "hl" : "";
    let table = "";
    if (c && r.hurdle != null) {
      table = `<table>
        <thead><tr><th></th><th>hurdle</th><th>gap</th><th>mixed</th><th>step</th><th>ramps</th></tr></thead>
        <tbody>
          <tr><td>对照 ${c.id}</td><td class="n">${fmt(c.hurdle)}</td><td class="n">${fmt(c.gap)}</td><td class="n">${fmt(c.mixed)}</td><td class="n">${fmt(c.step)}</td><td class="n">${fmt(c.ramps)}</td></tr>
          <tr><td>${r.id}</td><td class="n">${fmt(r.hurdle)}</td><td class="n">${fmt(r.gap)}</td><td class="n">${fmt(r.mixed)}</td><td class="n">${fmt(r.step)}</td><td class="n">${fmt(r.ramps)}</td></tr>
          <tr><td>Δ</td><td class="n ${clsDelta(r.dh)}">${r.dh == null ? "—" : (r.dh > 0 ? "+" : "") + fmt(r.dh)}</td>
              <td class="n ${clsDelta(r.dg)}">${r.dg == null ? "—" : (r.dg > 0 ? "+" : "") + fmt(r.dg)}</td>
              <td></td><td></td><td></td></tr>
        </tbody>
      </table>`;
    } else {
      table = `<table>
        <thead><tr><th>mixed</th><th>hurdle</th><th>step</th><th>gap</th><th>ramps</th></tr></thead>
        <tbody><tr>
          <td class="n">${fmt(r.mixed)}</td><td class="n">${fmt(r.hurdle)}</td>
          <td class="n">${fmt(r.step)}</td><td class="n">${fmt(r.gap)}</td>
          <td class="n">${fmt(r.ramps)}</td>
        </tr></tbody>
      </table>`;
    }
    return `<article class="card ${hl}" id="card-${r.id}">
      <div class="card-h">
        <span class="badge b-${r.verdict}">${VLABEL[r.verdict]}</span>
        <h3>${r.name} · <code>${r.id}</code></h3>
        <span class="chip">${r.date}</span>
      </div>
      <p class="ask">${r.ask}</p>
      ${table}
      <p class="why">${r.note}</p>
    </article>`;
  }

  function renderCards() {
    document.getElementById("cards").innerHTML = visible().map(cardHTML).join("");
  }

  function render() {
    renderFilters();
    renderStats();
    renderTimeline();
    renderScatter();
    renderCards();
  }

  render();
})();
