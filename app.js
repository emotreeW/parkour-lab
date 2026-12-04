(function () {
  const L = window.LAB;
  const runs = L.runs;
  const byId = Object.fromEntries(runs.map((r) => [r.id, r]));
  let family = "all";
  let selected = "009-00";

  const VCOLOR = {
    fail: "#cc0f35",
    keep: "#257942",
    control: "#3273dc",
    teacher: "#363636",
    closed: "#7a7a7a",
    running: "#946c00",
  };
  const VLABEL = {
    fail: "fail",
    keep: "leftover keep",
    control: "control",
    teacher: "teacher",
    closed: "closed",
    running: "training",
  };

  const fmt = (x, d = 3) => (x == null ? "—" : Number(x).toFixed(d));
  const clsDelta = (d) => {
    if (d == null) return "tie";
    if (Math.abs(d) < 0.01) return "tie";
    return d > 0 ? "up" : "dn";
  };
  const signed = (d) => {
    if (d == null) return "—";
    return (d > 0 ? "+" : "") + fmt(d);
  };
  const visible = () =>
    family === "all" ? runs : runs.filter((r) => r.family === family);

  function renderFilters() {
    const el = document.getElementById("filters");
    const items = [{ id: "all", label: "all" }, ...L.families];
    el.innerHTML = items
      .map(
        (f) =>
          `<a data-f="${f.id}" class="${family === f.id ? "on" : ""}">${f.label}</a>`
      )
      .join(" · ");
    el.querySelectorAll("a").forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        family = a.dataset.f;
        render();
      };
    });
  }

  function renderScatter() {
    const host = document.getElementById("scatter");
    const pts = visible().filter((r) => r.hurdle != null && r.gap != null);
    const W = 720,
      H = 420,
      Lpad = 52,
      Rpad = 16,
      Tpad = 18,
      Bpad = 42;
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
    const ctrl = byId[selected] && byId[selected].control;
    const ticks = (a, b) => {
      const out = [];
      for (let t = Math.ceil(a * 20) / 20; t <= b + 1e-9; t += 0.1)
        out.push(Number(t.toFixed(2)));
      return out;
    };
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="hurdle versus gap MXD">`;
    ticks(xmin, xmax).forEach((t) => {
      svg += `<line x1="${x(t)}" y1="${Tpad}" x2="${x(t)}" y2="${H - Bpad}" stroke="#eee" stroke-width="1"/>`;
      svg += `<text x="${x(t)}" y="${H - 18}" fill="#7a7a7a" font-size="11" text-anchor="middle" font-family="Noto Sans,sans-serif">${t.toFixed(1)}</text>`;
    });
    ticks(ymin, ymax).forEach((t) => {
      svg += `<line x1="${Lpad}" y1="${y(t)}" x2="${W - Rpad}" y2="${y(t)}" stroke="#eee" stroke-width="1"/>`;
      svg += `<text x="${Lpad - 8}" y="${y(t) + 4}" fill="#7a7a7a" font-size="11" text-anchor="end" font-family="Noto Sans,sans-serif">${t.toFixed(1)}</text>`;
    });
    svg += `<line x1="${Lpad}" y1="${H - Bpad}" x2="${W - Rpad}" y2="${H - Bpad}" stroke="#363636"/>`;
    svg += `<line x1="${Lpad}" y1="${Tpad}" x2="${Lpad}" y2="${H - Bpad}" stroke="#363636"/>`;
    svg += `<text x="${(Lpad + W - Rpad) / 2}" y="${H - 4}" fill="#363636" font-size="12" text-anchor="middle">hurdle mxd_mean</text>`;
    svg += `<text x="14" y="${H / 2}" fill="#363636" font-size="12" text-anchor="middle" transform="rotate(-90 14 ${H / 2})">gap mxd_mean</text>`;
    const c2 = L.chengT2;
    svg += `<circle cx="${x(c2.hurdle)}" cy="${y(c2.gap)}" r="7" fill="none" stroke="#946c00" stroke-width="1.6"/>`;
    svg += `<text x="${x(c2.hurdle) + 10}" y="${y(c2.gap) - 8}" fill="#946c00" font-size="11">Cheng T2</text>`;
    if (ctrl && byId[ctrl] && byId[ctrl].hurdle != null) {
      const c = byId[ctrl];
      svg += `<line x1="${x(c.hurdle)}" y1="${Tpad}" x2="${x(c.hurdle)}" y2="${H - Bpad}" stroke="#3273dc" stroke-dasharray="3 4" opacity=".7"/>`;
      svg += `<line x1="${Lpad}" y1="${y(c.gap)}" x2="${W - Rpad}" y2="${y(c.gap)}" stroke="#3273dc" stroke-dasharray="3 4" opacity=".7"/>`;
    }
    pts.forEach((p) => {
      const r = p.id === selected ? 7 : 4.5;
      svg += `<circle class="pt" data-id="${p.id}" cx="${x(p.hurdle)}" cy="${y(p.gap)}" r="${r}" fill="${VCOLOR[p.verdict]}" stroke="#fff" stroke-width="1"><title>${p.id} ${p.name}</title></circle>`;
    });
    svg += `</svg>
      <div class="legend">
        <span><i style="background:#363636"></i>teacher</span>
        <span><i style="background:#3273dc"></i>control</span>
        <span><i style="background:#cc0f35"></i>fail</span>
        <span><i style="background:#257942"></i>leftover keep</span>
        <span><i style="background:#7a7a7a"></i>fusion closed</span>
        <span><i style="background:none;border:1.5px solid #946c00;border-radius:99px"></i>Cheng Table 2</span>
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

  function renderTable() {
    const tb = document.querySelector("#table tbody");
    tb.innerHTML = visible()
      .map((r) => {
        const on = r.id === selected ? "on" : "";
        return `<tr class="${on}" data-id="${r.id}">
          <td><code>${r.id}</code></td>
          <td>${r.name}</td>
          <td class="n">${fmt(r.hurdle)}</td>
          <td class="n">${fmt(r.gap)}</td>
          <td class="n ${clsDelta(r.dh)}">${signed(r.dh)}</td>
          <td class="n ${clsDelta(r.dg)}">${signed(r.dg)}</td>
          <td>${r.control ? `<code>${r.control}</code>` : "—"}</td>
          <td class="badge b-${r.verdict}">${VLABEL[r.verdict]}</td>
        </tr>`;
      })
      .join("");
    tb.querySelectorAll("tr").forEach((tr) => {
      tr.onclick = () => {
        selected = tr.dataset.id;
        render();
      };
    });
  }

  function renderDetail() {
    const r = byId[selected];
    const el = document.getElementById("detail");
    if (!r) {
      el.innerHTML = "";
      return;
    }
    const c = r.control ? byId[r.control] : null;
    let table = "";
    if (c) {
      table = `<table>
        <thead><tr><th></th><th>hurdle</th><th>gap</th><th>mixed</th><th>step</th><th>ramps</th></tr></thead>
        <tbody>
          <tr><td>control ${c.id}</td><td class="n">${fmt(c.hurdle)}</td><td class="n">${fmt(c.gap)}</td><td class="n">${fmt(c.mixed)}</td><td class="n">${fmt(c.step)}</td><td class="n">${fmt(c.ramps)}</td></tr>
          <tr><td>${r.id}</td><td class="n">${fmt(r.hurdle)}</td><td class="n">${fmt(r.gap)}</td><td class="n">${fmt(r.mixed)}</td><td class="n">${fmt(r.step)}</td><td class="n">${fmt(r.ramps)}</td></tr>
          <tr><td>Δ</td><td class="n ${clsDelta(r.dh)}">${signed(r.dh)}</td><td class="n ${clsDelta(r.dg)}">${signed(r.dg)}</td><td></td><td></td><td></td></tr>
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
    el.innerHTML = `<h3>${r.name} · <code>${r.id}</code> · ${r.date} · <span class="badge b-${r.verdict}">${VLABEL[r.verdict]}</span></h3>
      <p>${r.ask}</p>
      ${table}
      <p>${r.note}</p>`;
  }

  function render() {
    renderFilters();
    renderScatter();
    renderTable();
    renderDetail();
  }

  render();
})();
