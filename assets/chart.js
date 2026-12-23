// Wholesale and retail prices at the Sidi Bouzid market, monthly averages in dinars per kg.
// Computed with the cleaning code of github.com/karimgh2023/dwh-couffin
const MONTHS = ["2020-05", "2020-06", "2020-07", "2020-08", "2020-09", "2020-10", "2020-11", "2020-12", "2021-01", "2021-02", "2021-03", "2021-04", "2021-05", "2021-06", "2021-07", "2021-08", "2021-09", "2021-10", "2021-11", "2021-12", "2022-01", "2022-02", "2022-03", "2022-04", "2022-05", "2022-06", "2022-07", "2022-08", "2022-09", "2022-10"];
const PRICES = {
  "onion": {"color": "#a3195b", "w": [0.522, 0.412, 0.389, 0.483, 0.597, 0.89, 0.925, 0.881, 0.742, 1.274, 1.193, 0.575, 0.412, 0.307, 0.362, 0.248, 0.257, 0.406, 0.411, 0.412, 0.445, 0.381, 0.387, 0.42, 0.522, 0.472, 0.541, 0.573, 0.71, 0.749], "r": [0.824, 0.817, 0.845, 0.954, 1.013, 1.258, 1.401, 1.279, 1.195, 1.742, 1.791, 1.119, 0.812, 0.727, 0.838, 0.617, 0.585, 0.791, 0.766, 0.812, 0.912, 0.747, 0.742, 0.832, 0.915, 0.86, 0.959, 0.935, 1.108, 1.181]}, 
  "potato": {"color": "#8a5a12", "w": [0.668, 0.549, 0.683, 0.738, 0.87, 1.109, 1.009, 0.72, 0.662, 0.701, 0.669, 0.608, 0.686, 0.739, 1.275, 1.204, 1.265, 1.307, 1.369, 1.0, 0.936, 0.946, 1.15, 1.468, 0.935, 0.771, 1.185, 1.198, 1.226, 1.306], "r": [0.971, 0.933, 1.06, 1.136, 1.232, 1.448, 1.474, 1.1, 1.034, 1.046, 1.055, 0.986, 1.046, 1.105, 1.775, 1.504, 1.482, 1.776, 1.829, 1.45, 1.315, 1.362, 1.637, 2.153, 1.419, 1.194, 1.639, 1.61, 1.716, 1.885]}, 
  "chili": {"color": "#b3261e", "w": [0.794, 0.964, 0.597, 0.735, 0.964, 1.043, 1.701, 1.871, 2.583, 1.806, 2.428, 1.879, 0.827, 0.87, 0.975, 0.841, 0.933, 0.736, 1.103, 1.15, 2.087, 2.237, 2.638, 2.268, 0.842, 1.639, 1.376, 0.695, 0.925, 1.076], "r": [1.147, 1.406, 1.06, 1.165, 1.538, 1.613, 2.437, 2.55, 3.285, 2.475, 3.043, 2.593, 1.321, 1.387, 1.688, 1.411, 1.5, 1.357, 1.709, 1.625, 2.867, 3.074, 3.452, 3.247, 1.35, 2.273, 2.158, 1.265, 1.432, 1.735]}, 
  "apple": {"color": "#3d6b1f", "w": [2.709, 1.864, 2.373, 1.739, 1.278, 1.838, 2.012, 1.753, 2.053, 2.309, 2.846, 3.785, 4.121, 1.986, 2.375, 2.207, 1.768, 2.628, 2.708, 2.663, 2.683, 2.812, 2.724, 3.162, 4.309, 2.838, 2.119, 2.405, 2.191, 2.645], "r": [3.5, 2.642, 3.198, 2.6, 2.048, 2.658, 2.989, 2.433, 2.893, 3.223, 3.796, 5.071, 5.743, 2.857, 3.438, 3.129, 2.885, 3.722, 3.897, 3.825, 3.854, 3.759, 3.745, 4.885, 5.914, 4.154, 3.019, 3.535, 3.266, 3.873]}};

const T = JSON.parse(document.getElementById("chart-text").textContent);
const svg = document.querySelector(".chart svg");
const claim = document.querySelector(".claim");
const read = document.querySelector(".read");
const buttons = [...document.querySelectorAll(".pick button")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nf = new Intl.NumberFormat(document.documentElement.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mf = new Intl.DateTimeFormat(document.documentElement.lang, { month: "long", year: "numeric", timeZone: "UTC" });
const monthName = m => mf.format(new Date(m + "-01T00:00:00Z"));

let current = "onion", shown = null, frame = 0, cursor = null;

function draw({ w, r, max }) {
  const W = svg.clientWidth, H = svg.clientHeight, bottom = H - 34, top = 26;
  const x = i => i * W / (MONTHS.length - 1);
  const y = v => bottom - v / max * (bottom - top);
  const line = a => a.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const last = MONTHS.length - 1;
  const years = MONTHS.map((m, i) => m.endsWith("-01") ? `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${m.slice(0, 4)}</text>` : "").join("");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML =
    `<path class="gross" d="M0,${bottom}L${line(w).join("L")}L${W},${bottom}Z"/>` +
    `<path class="gap" d="M${line(r).join("L")}L${line(w).reverse().join("L")}Z"/>` +
    years +
    (cursor === null ? "" : `<line class="cursor" x1="${x(cursor)}" x2="${x(cursor)}" y1="${top - 10}" y2="${bottom}"/>`);
}

const target = k => { const p = PRICES[k]; return { w: p.w, r: p.r, max: Math.max(...p.r) }; };

function show(key, from) {
  current = key;
  const to = target(key), start = performance.now();
  cancelAnimationFrame(frame);
  const step = now => {
    const t = calm ? 1 : Math.min(1, (now - start) / 700), e = 1 - (1 - t) ** 3;
    const mix = (a, b) => a.map((v, i) => v + (b[i] - v) * e);
    shown = { w: mix(from.w, to.w), r: mix(from.r, to.r), max: from.max + (to.max - from.max) * e };
    draw(shown);
    if (t < 1) frame = requestAnimationFrame(step);
  };
  step(start);
  report();
}

function report() {
  const p = PRICES[current];
  read.textContent = cursor === null ? T.hint
    : T.reading.replace("{month}", monthName(MONTHS[cursor])).replace("{r}", nf.format(p.r[cursor])).replace("{w}", nf.format(p.w[cursor]));
}

buttons.forEach(b => b.addEventListener("click", () => {
  buttons.forEach(o => o.setAttribute("aria-pressed", o === b));
  const k = b.dataset.key;
  document.documentElement.style.setProperty("--accent", PRICES[k].color);
  claim.textContent = T.claim[k];
  show(k, shown);
}));

function point(e) {
  const box = svg.getBoundingClientRect();
  cursor = Math.max(0, Math.min(MONTHS.length - 1, Math.round((e.clientX - box.left) / box.width * (MONTHS.length - 1))));
  draw(shown); report();
}
svg.addEventListener("pointermove", point);
svg.addEventListener("pointerdown", point);
svg.addEventListener("pointerleave", () => { cursor = null; draw(shown); report(); });
addEventListener("resize", () => draw(shown));

const first = target("onion");
show("onion", { w: first.w, r: first.w, max: first.max });
