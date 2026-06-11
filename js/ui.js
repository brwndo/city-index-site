/* UI — view switching, city selection, modal (prototype interactions only) */

const App = (() => {
  let selectedCityId = DEFAULT_CITY_ID;
  let compareAId = DEFAULT_CITY_ID;
  let compareBId = COMPARE_CITY_B_ID;
  let modalOpen = false;

  function $(id) { return document.getElementById(id); }

  function barWidth(score) {
    return `${Math.max(4, ((score - 300) / 550) * 100)}%`;
  }

  function formatYoy(change) {
    if (change > 0) return `+${change} pts`;
    if (change < 0) return `${change} pts`;
    return "0 pts";
  }

  function formatMetricDisplay(val, format) {
    if (format === "bool") {
      return `<span class="bool-pill ${val ? "yes" : "no"}">${val ? "Yes" : "No"}</span>`;
    }
    return formatMetricValue(val, format);
  }

  function buildTrendChartSVG(city, w = 260, h = 72) {
    if (!city.scoreHistory || !city.scoreHistory.length) return "";

    const history = city.scoreHistory;
    const pad = { top: 8, right: 8, bottom: 22, left: 8 };
    const innerW = w - pad.left - pad.right;
    const innerH = h - pad.top - pad.bottom;
    const yMin = 300;
    const yMax = 850;
    const color = BAND_COLORS[city.bandClass] || "#FFFFFF";

    const points = history.map((d, i) => {
      const x = pad.left + (i / (history.length - 1)) * innerW;
      const y = pad.top + innerH - ((d.score - yMin) / (yMax - yMin)) * innerH;
      return { x, y, ...d };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${points[points.length - 1].x},${pad.top + innerH} L${points[0].x},${pad.top + innerH} Z`;

    const dots = points
      .map(
        (p) =>
          `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${color}" opacity="${p.year === 2025 ? 1 : 0.65}"/>`
      )
      .join("");

    const labels = points
      .map(
        (p) =>
          `<text x="${p.x}" y="${h - 4}" text-anchor="middle" font-family="Inter,sans-serif" font-size="9" font-weight="500" fill="#666666">${p.year}</text>`
      )
      .join("");

    const last = points[points.length - 1];
    const scoreLabel = `<text x="${last.x}" y="${last.y - 8}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="600" fill="${color}">${last.score}</text>`;

    return `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="score trend 2021 to 2025">
        <line x1="${pad.left}" y1="${pad.top + innerH}" x2="${w - pad.right}" y2="${pad.top + innerH}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        <path d="${areaPath}" fill="${color}" opacity="0.08"/>
        <path d="${linePath}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        ${dots}
        ${labels}
        ${scoreLabel}
      </svg>`;
  }

  const CATEGORY_SHORT = {
    crimeVolume: "Crime",
    vacp: "VACP",
    crimeClearance: "Clear",
    catastrophicHazard: "Hazard",
    economicStress: "Econ",
    structuralResilience: "Struct",
    trafficSafety: "Traffic",
    schoolSafety: "School",
  };

  function makeCategoryRadar(city) {
    const cats = city.categories;
    const n = cats.length;
    const cx = 110;
    const cy = 112;
    const r = 78;
    const yMin = 300;
    const yMax = 850;
    const color = BAND_COLORS[city.bandClass] || "#FFFFFF";

    let gridLines = "";
    for (let level = 1; level <= 4; level += 1) {
      const lr = (level / 4) * r;
      const pts = Array.from({ length: n }, (_, i) => {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        return `${cx + lr * Math.cos(angle)},${cy + lr * Math.sin(angle)}`;
      }).join(" ");
      gridLines += `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>`;
    }

    const dataPts = cats.map((cat, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const rv = ((cat.score - yMin) / (yMax - yMin)) * r;
      return { x: cx + rv * Math.cos(angle), y: cy + rv * Math.sin(angle), cat, angle };
    });

    const polyPoints = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    const axes = dataPts
      .map((p) => {
        const ex = cx + r * Math.cos(p.angle);
        const ey = cy + r * Math.sin(p.angle);
        const lx = cx + (r + 16) * Math.cos(p.angle);
        const ly = cy + (r + 16) * Math.sin(p.angle);
        const short = CATEGORY_SHORT[p.cat.key] || p.cat.label.slice(0, 6);
        return `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
          <text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-family="Inter,sans-serif" font-size="8" font-weight="500" fill="#666666">${short}</text>`;
      })
      .join("");

    return `
      <svg viewBox="0 0 220 224" preserveAspectRatio="xMidYMid meet" role="img" aria-label="category profile radar chart">
        ${gridLines}
        ${axes}
        <polygon points="${polyPoints}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="1.5"/>
        ${dataPts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.5" fill="${color}"/>`).join("")}
      </svg>`;
  }

  function getCityProfile(city) {
    const sorted = [...city.categories].sort((a, b) => b.score - a.score);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    const defaultHighlight = `${top.label} (${top.score}, ${top.bandLabel}) is this city's strongest category, while ${low.label} (${low.score}, ${low.bandLabel}) represents the primary opportunity for targeted improvement.`;

    if (city.summary) {
      return { summary: city.summary, highlight: city.highlight || defaultHighlight };
    }

    const yoy = city.yoyChange !== undefined ? formatYoy(city.yoyChange) : null;

    return {
      summary: `${city.city} ranks #${city.rank} of ${city.rankTotal} US cities in the Flock Safe City Index with an overall score of ${city.overallScore} (${city.bandLabel}). The city's Flock deployment footprint and operational usage patterns shape outcomes across eight safety categories — from crime volume and clearance to traffic and school safety.${yoy ? ` Year-over-year movement is ${yoy} vs the prior index cycle.` : ""}`,
      highlight: defaultHighlight,
    };
  }

  function getPeerCities(city) {
    return CITIES.filter((c) => c.id !== city.id)
      .sort((a, b) => Math.abs(a.overallScore - city.overallScore) - Math.abs(b.overallScore - city.overallScore))
      .slice(0, 5);
  }

  function buildIndicatorBlock(rows, note) {
    const body = rows
      .map(
        (row) => `
      <div class="indicator-row">
        <span class="indicator-name">${row.label}</span>
        <span class="indicator-value">${row.value}</span>
      </div>`
      )
      .join("");

    return `
      <div class="indicator-block">
        <div class="indicator-block-header">
          <span>Indicator</span>
          <span>Value</span>
        </div>
        ${body}
        ${note ? `<p class="indicator-note">${note}</p>` : ""}
      </div>`;
  }

  function renderModal(city) {
    const profile = getCityProfile(city);
    const bandColor = BAND_COLORS[city.bandClass] || "#FFFFFF";

    $("modal-city-header").innerHTML = `
      <div class="modal-city-header-grid">
        <div>
          <p class="modal-city-eyebrow">City profile</p>
          <h2 class="modal-city-name" id="modal-city-name">${city.city}</h2>
          <p class="modal-city-state">${city.state}</p>
          <p class="modal-city-summary">${profile.summary}</p>
        </div>
        <div class="modal-header-score-block">
          <span class="modal-score-label">Overall</span>
          <span class="modal-score-big score-${city.bandClass}">${city.overallScore}</span>
          <span class="band-pill ${city.bandClass}">${city.bandLabel}</span>
          <span class="modal-score-rank">Rank #${city.rank} of ${city.rankTotal}</span>
        </div>
      </div>`;

    const pillarCards = city.categories
      .map(
        (c) => `
      <div class="pillar-card">
        <span class="pillar-card-label">${c.label}</span>
        <span class="pillar-card-score score-${c.bandClass}">${c.score}</span>
        <div class="pillar-card-bar-bg">
          <div class="pillar-card-bar ${c.bandClass}" style="width:${barWidth(c.score)}"></div>
        </div>
        <span class="pillar-card-band band-pill ${c.bandClass}">${c.bandLabel}</span>
      </div>`
      )
      .join("");

    const deploymentRows = DEPLOYMENT_LABELS.map((m) => ({
      label: m.label,
      value: formatMetricDisplay(city.deployment[m.key], m.format),
    }));

    const operationalRows = OPERATIONAL_LABELS.map((m) => ({
      label: m.label,
      value: formatMetricDisplay(city.operational[m.key], m.format),
    }));

    const opNote = OPERATIONAL_LABELS.find((m) => m.key === "lprPerOfficer");

    const caseCards = (city.solvedStories || [])
      .map(
        (s) => `
      <article class="case-card">
        <div class="case-card-header">
          <span class="case-tag">${s.tag}</span>
        </div>
        <h4 class="case-title"><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title}</a></h4>
        <p class="case-body">${s.excerpt}</p>
        <div class="case-meta"><span>${s.date}</span></div>
      </article>`
      )
      .join("");

    const quickStats = [
      { label: "YoY change", value: city.yoyChange !== undefined ? formatYoy(city.yoyChange) : "—" },
      { label: "LPR per sq mi", value: city.deployment.lprPerSqMile },
      { label: "Plate reads / day", value: city.operational.plateReadsPerDay.toLocaleString() },
      { label: "RTCC active", value: city.deployment.rtccActive ? "Yes" : "No" },
      { label: "Officers trained", value: `${city.operational.officersTrainedPct}%` },
      { label: "Flock-assisted clearance", value: `${city.operational.flockAssistedClearanceRatePct}%` },
    ]
      .map(
        (s) => `
      <div class="sidebar-stat-row">
        <span class="sidebar-stat-label">${s.label}</span>
        <span class="sidebar-stat-value">${s.value}</span>
      </div>`
      )
      .join("");

    const peers = getPeerCities(city)
      .map((p) => {
        const delta = city.overallScore - p.overallScore;
        const deltaStr = delta >= 0 ? `+${delta}` : `${delta}`;
        return `
      <div class="sidebar-compare-row">
        <span class="compare-city">${p.city}, ${p.state}</span>
        <span class="compare-score score-${p.bandClass}">${p.overallScore}</span>
        <span class="compare-delta">${deltaStr}</span>
      </div>`;
      })
      .join("");

    $("modal-main").innerHTML = `
      <div class="modal-col-left">
        <div class="modal-block">
          <p class="section-label">category scores</p>
          <div class="pillar-grid">${pillarCards}</div>
        </div>

        <div class="modal-block">
          <p class="section-label">Flock deployment & coverage</p>
          <p class="section-sub">Network footprint — the inputs that drive everything else.</p>
          ${buildIndicatorBlock(deploymentRows)}
        </div>

        <div class="modal-block">
          <p class="section-label">Operational performance</p>
          <p class="section-sub">How effectively the deployed network is being used day-to-day.</p>
          ${buildIndicatorBlock(operationalRows, opNote?.note || "")}
        </div>

        <div class="modal-block">
          <p class="section-label">Situation analysis</p>
          <div class="modal-narrative">
            <p>${city.city}'s profile reflects the intersection of <strong>deployment density</strong>, <strong>operational adoption</strong>, and <strong>baseline community safety conditions</strong>. Category scores are independent inputs to the overall index — a city can lead on clearance while lagging on economic stress indicators.</p>
            <div class="modal-narrative-highlight" style="border-left-color:${bandColor}">
              <strong>Key finding:</strong> ${profile.highlight}
            </div>
            <p>Flock-assisted clearance and plate-read volume are leading operational signals in this market. Deployment metrics including LPR density per square mile and road entry/exit coverage indicate how completely the network blankets high-movement corridors.</p>
          </div>
        </div>

        <div class="modal-block">
          <p class="section-label">Solved stories</p>
          <p class="section-sub">Crimes solved with Flock technology in this city.</p>
          ${caseCards || '<p class="section-sub">No solved stories available for this city yet.</p>'}
        </div>
      </div>

      <div class="modal-col-right">
        <div class="sidebar-card">
          <p class="sidebar-card-title">Category profile</p>
          <div class="sidebar-radar">${makeCategoryRadar(city)}</div>
        </div>

        <div class="sidebar-card">
          <p class="sidebar-card-title">5-year trend</p>
          <div class="sidebar-trend">${buildTrendChartSVG(city, 248, 80)}</div>
        </div>

        <div class="sidebar-card">
          <p class="sidebar-card-title">Quick stats</p>
          ${quickStats}
        </div>

        <div class="sidebar-card">
          <p class="sidebar-card-title">Peer comparison</p>
          ${peers}
        </div>
      </div>`;
  }

  function updateDetailsCard(city) {
    $("details-city").textContent = city.city;
    $("details-state").textContent = city.state;
    const scoreEl = $("details-score");
    scoreEl.textContent = city.overallScore;
    scoreEl.className = `details-stat-value score-${city.bandClass}`;
    const bandEl = $("details-band");
    bandEl.textContent = city.bandLabel;
    bandEl.className = `band-pill ${city.bandClass}`;
    const yoyEl = $("details-yoy");
    if (!city || city.yoyChange === undefined) {
      yoyEl.textContent = "";
    } else {
      const priorYear = city.scoreHistory ? city.scoreHistory[city.scoreHistory.length - 2]?.year : 2024;
      yoyEl.innerHTML = `<span class="yoy-label">YoY vs ${priorYear}</span>${formatYoy(city.yoyChange)}`;
    }
    $("details-lpr-value").textContent =
      city.deployment?.lprPerSqMile !== undefined
        ? formatMetricValue(city.deployment.lprPerSqMile, "decimal")
        : "—";
    $("details-rank-value").textContent = `#${String(city.rank).padStart(2, "0")}`;
    $("details-rank-sub").textContent = `of ${city.rankTotal}`;
    $("details-card").setAttribute("aria-label", `View full profile for ${city.city}, ${city.state}`);
  }

  function openModal() {
    const city = getCityById(selectedCityId);
    if (!city) return;
    renderModal(city);
    modalOpen = true;
    $("modal-backdrop").classList.add("open");
    $("modal-backdrop").setAttribute("aria-hidden", "false");
    $("modal-close").focus();
  }

  function closeModal() {
    modalOpen = false;
    $("modal-backdrop").classList.remove("open");
    $("modal-backdrop").setAttribute("aria-hidden", "true");
    $("details-card").focus();
  }

  function selectCity(id) {
    const city = getCityById(id);
    if (!city) return;
    selectedCityId = id;
    compareAId = id;
    $("city-select").value = id;
    updateDetailsCard(city);
    MapView.setSelectedCity(id);
    renderListView();
    renderCategoryView();
    if (compareAId === id || compareBId === id) renderCompareView();
  }

  const COMPARE_INDICATORS = [
    ...DEPLOYMENT_LABELS.map((m) => ({ ...m, source: "deployment", tag: "Deploy", tagClass: "tag-deploy", direction: "higher" })),
    ...OPERATIONAL_LABELS.map((m) => ({
      ...m,
      source: "operational",
      tag: "Ops",
      tagClass: "tag-ops",
      direction: m.key === "avgCrimeToPlateAlertMins" || m.key === "falsePositiveRatePct" ? "lower" : "higher",
    })),
  ];

  const COMPARE_QUICK_STATS = [
    { label: "rank", get: (c) => `#${String(c.rank).padStart(2, "0")} / ${c.rankTotal}`, compare: "rank" },
    { label: "YoY change", get: (c) => (c.yoyChange !== undefined ? formatYoy(c.yoyChange) : "—"), compare: "higher", numeric: (c) => c.yoyChange ?? 0 },
    { label: "LPR per sq mi", get: (c) => formatMetricValue(c.deployment.lprPerSqMile, "decimal"), compare: "higher", numeric: (c) => c.deployment.lprPerSqMile },
    { label: "Network neighbors", get: (c) => formatMetricValue(c.deployment.networkNeighbors50km, "int"), compare: "higher", numeric: (c) => c.deployment.networkNeighbors50km },
    { label: "Road coverage", get: (c) => formatMetricValue(c.deployment.roadEntryExitCoveragePct, "pct"), compare: "higher", numeric: (c) => c.deployment.roadEntryExitCoveragePct },
    { label: "Flock-assisted clearance", get: (c) => formatMetricValue(c.operational.flockAssistedClearanceRatePct, "pct"), compare: "higher", numeric: (c) => c.operational.flockAssistedClearanceRatePct },
    { label: "Crime to alert", get: (c) => formatMetricValue(c.operational.avgCrimeToPlateAlertMins, "mins"), compare: "lower", numeric: (c) => c.operational.avgCrimeToPlateAlertMins },
    { label: "Officers trained", get: (c) => formatMetricValue(c.operational.officersTrainedPct, "pct"), compare: "higher", numeric: (c) => c.operational.officersTrainedPct },
    { label: "RTCC active", get: (c) => formatMetricValue(c.deployment.rtccActive, "bool"), compare: "bool", numeric: (c) => (c.deployment.rtccActive ? 1 : 0) },
  ];

  function compareBarPct(score) {
    return Math.max(4, ((score - 300) / 550) * 100);
  }

  function compareWinner(a, b) {
    if (a > b) return "a";
    if (b > a) return "b";
    return "tie";
  }

  function getCompareMetricValue(city, indicator) {
    const raw = city[indicator.source][indicator.key];
    return formatMetricDisplay(raw, indicator.format);
  }

  function getCompareMetricNumeric(city, indicator) {
    const raw = city[indicator.source][indicator.key];
    if (typeof raw === "boolean") return raw ? 1 : 0;
    return raw;
  }

  function compareStatTone(meta, aVal, bVal) {
    if (!meta.compare || meta.compare === "rank") {
      if (meta.compare === "rank") {
        if (aVal === bVal) return { a: "", b: "" };
        return aVal < bVal ? { a: "compare-stat-better", b: "compare-stat-worse" } : { a: "compare-stat-worse", b: "compare-stat-better" };
      }
      return { a: "", b: "" };
    }

    if (aVal === bVal) return { a: "", b: "" };

    const higherWins = meta.compare === "higher" || meta.compare === "bool";
    const aWins = higherWins ? aVal > bVal : aVal < bVal;
    return aWins ? { a: "compare-stat-better", b: "compare-stat-worse" } : { a: "compare-stat-worse", b: "compare-stat-better" };
  }

  function makeCompareRadar(a, b) {
    const cats = a.categories;
    const n = cats.length;
    const cx = 200;
    const cy = 204;
    const r = 148;
    const yMin = 300;
    const yMax = 850;
    const angles = cats.map((_, i) => (i / n) * 2 * Math.PI - Math.PI / 2);
    const gridColor = "rgba(255,255,255,0.06)";
    const spokeColor = "rgba(255,255,255,0.04)";

    const grid = [0.25, 0.5, 0.75, 1]
      .map((level) => {
        const pts = angles.map((ang) => [cx + Math.cos(ang) * level * r, cy + Math.sin(ang) * level * r]);
        return `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${gridColor}" stroke-width="0.75"/>`;
      })
      .join("");

    const spokes = angles
      .map(
        (ang) =>
          `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(ang) * r}" y2="${cy + Math.sin(ang) * r}" stroke="${spokeColor}" stroke-width="0.75"/>`
      )
      .join("");

    const radiusForScore = (score) => ((score - yMin) / (yMax - yMin)) * r;

    const ptsA = angles.map((ang, i) => {
      const rv = radiusForScore(a.categories[i].score);
      return [cx + Math.cos(ang) * rv, cy + Math.sin(ang) * rv];
    });
    const ptsB = angles.map((ang, i) => {
      const rv = radiusForScore(b.categories[i].score);
      return [cx + Math.cos(ang) * rv, cy + Math.sin(ang) * rv];
    });

    const labels = cats
      .map((cat, i) => {
        const lx = cx + Math.cos(angles[i]) * (r + 26);
        const ly = cy + Math.sin(angles[i]) * (r + 26);
        const short = CATEGORY_SHORT[cat.key] || cat.label.slice(0, 5);
        const sA = a.categories[i].score;
        const sB = b.categories[i].score;
        return `
          <text x="${lx}" y="${ly - 8}" text-anchor="middle" dominant-baseline="middle"
            font-size="9" font-family="Inter,sans-serif"
            fill="rgba(255,255,255,0.28)" letter-spacing="0.08em">${short}</text>
          <text x="${lx - 14}" y="${ly + 7}" text-anchor="middle" dominant-baseline="middle"
            font-size="11" font-weight="600" font-family="Inter,sans-serif"
            fill="var(--compare-a)">${sA}</text>
          <text x="${lx}" y="${ly + 7}" text-anchor="middle" dominant-baseline="middle"
            font-size="9" font-family="Inter,sans-serif" fill="rgba(255,255,255,0.2)">|</text>
          <text x="${lx + 14}" y="${ly + 7}" text-anchor="middle" dominant-baseline="middle"
            font-size="11" font-weight="600" font-family="Inter,sans-serif"
            fill="var(--compare-b)">${sB}</text>`;
      })
      .join("");

    return `<svg viewBox="0 0 400 410" width="100%" style="display:block" role="img" aria-label="Category radar comparison">
      ${grid}${spokes}
      <polygon points="${ptsA.map((p) => p.join(",")).join(" ")}" fill="rgba(77,158,255,0.08)" stroke="var(--compare-a)" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="${ptsB.map((p) => p.join(",")).join(" ")}" fill="rgba(255,107,157,0.08)" stroke="var(--compare-b)" stroke-width="1.5" stroke-linejoin="round"/>
      ${ptsA.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--compare-a)"/>`).join("")}
      ${ptsB.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--compare-b)"/>`).join("")}
      ${labels}
    </svg>`;
  }

  function buildCompareScoreHeader(a, b) {
    const delta = a.overallScore - b.overallScore;
    const deltaForA = delta > 0 ? `▲ ${Math.abs(delta)} pts vs City B` : delta < 0 ? `▼ ${Math.abs(delta)} pts vs City B` : "— Tied";
    const deltaForB = delta < 0 ? `▲ ${Math.abs(delta)} pts vs City A` : delta > 0 ? `▼ ${Math.abs(delta)} pts vs City A` : "— Tied";
    const deltaColorA = delta > 0 ? "var(--band-exceptional)" : delta < 0 ? "var(--band-developing)" : "var(--text-muted)";
    const deltaColorB = delta < 0 ? "var(--band-exceptional)" : delta > 0 ? "var(--band-developing)" : "var(--text-muted)";

    return `
      <div class="compare-score-panel">
        <div class="compare-score-city-name"><span class="compare-city-marker a"></span>${a.city}</div>
        <div class="compare-score-city-state">${a.state}</div>
        <span class="compare-score-num" style="color:var(--compare-a)">${a.overallScore}</span>
        <span class="band-pill ${a.bandClass}">${a.bandLabel}</span>
        <span class="compare-score-rank">Rank ${String(a.rank).padStart(2, "0")} / ${String(a.rankTotal).padStart(2, "0")}</span>
        <span class="compare-score-delta" style="color:${deltaColorA}">${deltaForA}</span>
      </div>
      <div class="compare-score-divider"></div>
      <div class="compare-score-panel right">
        <div class="compare-score-city-name">${b.city}<span class="compare-city-marker b" style="margin-left:8px;margin-right:0"></span></div>
        <div class="compare-score-city-state">${b.state}</div>
        <span class="compare-score-num" style="color:var(--compare-b)">${b.overallScore}</span>
        <span class="band-pill ${b.bandClass}">${b.bandLabel}</span>
        <span class="compare-score-rank">Rank ${String(b.rank).padStart(2, "0")} / ${String(b.rankTotal).padStart(2, "0")}</span>
        <span class="compare-score-delta" style="color:${deltaColorB}">${deltaForB}</span>
      </div>`;
  }

  function buildComparePillarRows(a, b) {
    return CATEGORY_DEFS.map((def, i) => {
      const sA = a.categories[i].score;
      const sB = b.categories[i].score;
      const winner = compareWinner(sA, sB);
      const label = CATEGORY_SHORT[def.key] || def.label;

      return `
        <div class="compare-pillar-row">
          <div class="compare-bar-cell-a">
            <span class="compare-pbar-score" style="color:var(--compare-a)">${sA}</span>
            ${winner === "a" ? '<span class="compare-pbar-winner" style="background:var(--band-exceptional)"></span>' : '<span class="compare-pbar-winner"></span>'}
            <div class="compare-pbar-bg">
              <div class="compare-pbar-fill-a" style="width:${compareBarPct(sA)}%;background:var(--compare-a);opacity:0.75"></div>
            </div>
          </div>
          <div class="compare-pillar-center-label">${label}</div>
          <div class="compare-bar-cell-b">
            <div class="compare-pbar-bg">
              <div class="compare-pbar-fill-b" style="width:${compareBarPct(sB)}%;background:var(--compare-b);opacity:0.75"></div>
            </div>
            ${winner === "b" ? '<span class="compare-pbar-winner" style="background:var(--band-exceptional)"></span>' : '<span class="compare-pbar-winner"></span>'}
            <span class="compare-pbar-score compare-pbar-score-b" style="color:var(--compare-b)">${sB}</span>
          </div>
        </div>`;
    }).join("");
  }

  function buildCompareIndicatorRows(a, b) {
    return COMPARE_INDICATORS.map((indicator) => {
      const sA = getCompareMetricNumeric(a, indicator);
      const sB = getCompareMetricNumeric(b, indicator);
      const diff = sA - sB;
      const diffClass = diff > 0 ? "diff-a" : diff < 0 ? "diff-b" : "diff-tie";
      const diffLabel = diff === 0 ? "tie" : diff > 0 ? `A +${Number.isInteger(diff) ? diff : diff.toFixed(1)}` : `B +${Number.isInteger(Math.abs(diff)) ? Math.abs(diff) : Math.abs(diff).toFixed(1)}`;
      const aWins = indicator.direction === "lower" ? sA < sB : sA > sB;
      const bWins = indicator.direction === "lower" ? sB < sA : sB > sA;

      return `
        <div class="compare-ind-row">
          <span class="compare-ind-score-a" style="color:${aWins || diff === 0 ? "var(--compare-a)" : "var(--text-secondary)"}">${getCompareMetricValue(a, indicator)}</span>
          <div class="compare-ind-center">
            <span class="compare-ind-name">${indicator.label}</span>
            <span class="compare-ind-tag ${indicator.tagClass}">${indicator.tag}</span>
            <span class="compare-ind-diff ${diffClass}">${diffLabel}</span>
          </div>
          <span class="compare-ind-score-b" style="color:${bWins || diff === 0 ? "var(--compare-b)" : "var(--text-secondary)"}">${getCompareMetricValue(b, indicator)}</span>
        </div>`;
    }).join("");
  }

  function buildCompareStatsRows(a, b) {
    const header = `
      <div class="compare-stats-row compare-stats-header">
        <div class="compare-stats-val right"><span class="compare-city-marker a"></span>${a.city}</div>
        <div class="compare-stats-label">Metric</div>
        <div class="compare-stats-val">${b.city}<span class="compare-city-marker b" style="margin-left:8px;margin-right:0"></span></div>
      </div>`;

    const rows = COMPARE_QUICK_STATS.map((meta) => {
      const strA = meta.get(a);
      const strB = meta.get(b);
      const numA = meta.numeric ? meta.numeric(a) : null;
      const numB = meta.numeric ? meta.numeric(b) : null;
      const tone = meta.numeric ? compareStatTone(meta, numA, numB) : { a: "", b: "" };

      return `
        <div class="compare-stats-row">
          <div class="compare-stats-val right ${tone.a}">${strA}</div>
          <div class="compare-stats-label">${meta.label}</div>
          <div class="compare-stats-val ${tone.b}">${strB}</div>
        </div>`;
    }).join("");

    return header + rows;
  }

  function renderCompareView() {
    const a = getCityById(compareAId);
    const b = getCityById(compareBId);
    if (!a || !b) return;

    const cityOptions = CITIES.map((c) => `<option value="${c.id}">${c.city}, ${c.state}</option>`).join("");

    $("compare-content").innerHTML = `
      <div class="compare-page">
        <div class="compare-selector-bar">
          <div class="compare-city-selector">
            <span class="compare-selector-eyebrow ea">// City A</span>
            <select id="compare-a" class="compare-city-select" aria-label="City A">${cityOptions}</select>
          </div>
          <div class="compare-vs-badge">vs</div>
          <div class="compare-city-selector right">
            <span class="compare-selector-eyebrow eb">City B //</span>
            <select id="compare-b" class="compare-city-select" aria-label="City B">${cityOptions}</select>
          </div>
        </div>

        <div class="compare-score-header">${buildCompareScoreHeader(a, b)}</div>

        <div class="compare-main">
          <p class="section-label">Category comparison</p>
          <div class="compare-pillar">${buildComparePillarRows(a, b)}</div>

          <p class="section-label">Radar overlay</p>
          <div class="compare-radar">
            <div class="compare-radar-wrap">${makeCompareRadar(a, b)}</div>
            <div class="compare-radar-legend">
              <div class="compare-radar-legend-item">
                <div class="compare-radar-legend-city"><span class="compare-radar-legend-dot" style="background:var(--compare-a)"></span>${a.city}, ${a.state}</div>
                <span class="compare-radar-legend-score" style="color:var(--compare-a)">${a.overallScore}</span>
                <span class="band-pill ${a.bandClass}">${a.bandLabel}</span>
              </div>
              <div class="compare-radar-legend-item">
                <div class="compare-radar-legend-city"><span class="compare-radar-legend-dot" style="background:var(--compare-b)"></span>${b.city}, ${b.state}</div>
                <span class="compare-radar-legend-score" style="color:var(--compare-b)">${b.overallScore}</span>
                <span class="band-pill ${b.bandClass}">${b.bandLabel}</span>
              </div>
            </div>
          </div>

          <p class="section-label">Indicator breakdown</p>
          <div class="compare-indicator-table">
            <div class="compare-ind-header">
              <span style="text-align:right;color:var(--compare-a)">${a.city}</span>
              <span style="text-align:center">Indicator</span>
              <span style="text-align:left;color:var(--compare-b)">${b.city}</span>
            </div>
            ${buildCompareIndicatorRows(a, b)}
          </div>

          <p class="section-label">Quick stats</p>
          <div class="compare-stats-table">${buildCompareStatsRows(a, b)}</div>
        </div>
      </div>`;

    $("compare-a").value = compareAId;
    $("compare-b").value = compareBId;
    $("compare-a").addEventListener("change", (e) => {
      compareAId = e.target.value;
      renderCompareView();
    });
    $("compare-b").addEventListener("change", (e) => {
      compareBId = e.target.value;
      renderCompareView();
    });
  }

  function renderListView() {
    const catHeaders = CATEGORY_DEFS.map(
      (c) => `<span class="col-score" style="text-align:right" title="${c.label}">${CATEGORY_SHORT[c.key] || c.key}</span>`
    ).join("");

    const rows = [...CITIES]
      .sort((a, b) => a.rank - b.rank)
      .map((c) => {
        const catCells = c.categories
          .map(
            (cat) => `
          <span class="score-cell">
            <span class="score-cell-value score-${cat.bandClass}">${cat.score}</span>
            <div class="mini-bar-bg"><div class="mini-bar ${cat.bandClass}" style="width:${barWidth(cat.score)}"></div></div>
          </span>`
          )
          .join("");
        const sel = c.id === selectedCityId ? " selected" : "";
        return `
        <div class="rankings-row${sel}" data-id="${c.id}" role="button" tabindex="0">
          <span class="rank-num">${String(c.rank).padStart(2, "0")}</span>
          <span class="rank-city">${c.city}<span class="rank-city-state">${c.state}</span></span>
          ${catCells}
          <span class="overall-cell">
            <span class="overall-score score-${c.bandClass}">${c.overallScore}</span>
            <span class="overall-band band-pill ${c.bandClass}">${c.bandLabel}</span>
          </span>
        </div>`;
      })
      .join("");

    $("list-content").innerHTML = `
      <p class="section-label">Overall rankings</p>
      <div class="rankings-scroll">
        <div class="rankings">
          <div class="rankings-header">
            <span>#</span>
            <span>City</span>
            ${catHeaders}
            <span style="text-align:right">Overall</span>
          </div>
          ${rows}
        </div>
      </div>`;

    $("list-content").querySelectorAll(".rankings-row").forEach((row) => {
      const go = () => selectCity(row.dataset.id);
      row.addEventListener("click", go);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });
    });
  }

  function buildRubricSection(def) {
    const rubric = CATEGORY_RUBRICS[def.key];
    if (!rubric) return "";

    const criteriaRows = rubric.criteria
      .map(
        (c) => `
        <div class="rubric-criterion">
          <div class="rubric-criterion-head">
            <span class="rubric-criterion-name">${c.name}</span>
          </div>
          <p class="rubric-criterion-detail">${c.detail}</p>
        </div>`
      )
      .join("");

    const methodRows = rubric.dataCollection
      .map(
        (d) => `
        <div class="rubric-method">
          <div class="rubric-method-name">${d.method}</div>
          <div class="rubric-method-meta">
            <span><strong>Source:</strong> ${d.source}</span>
            <span><strong>Cadence:</strong> ${d.frequency}</span>
          </div>
        </div>`
      )
      .join("");

    const privacyItems = rubric.privacy.policies
      .map((p) => `<li>${p}</li>`)
      .join("");

    return `
      <section class="rubric-section" id="rubric-${def.key}">
        <header class="rubric-section-header">
          <div class="rubric-section-intro">
            <h3 class="rubric-section-title">${def.label}</h3>
            <p class="rubric-section-summary">${rubric.summary}</p>
          </div>
        </header>
        <div class="rubric-columns">
          <div class="rubric-panel">
            <h4 class="rubric-panel-title">Scoring rubric</h4>
            <div class="rubric-criteria-list">${criteriaRows}</div>
          </div>
          <div class="rubric-panel">
            <h4 class="rubric-panel-title">Data collection</h4>
            <div class="rubric-method-list">${methodRows}</div>
          </div>
          <div class="rubric-panel">
            <h4 class="rubric-panel-title">Privacy &amp; data capture</h4>
            <p class="rubric-privacy-summary">${rubric.privacy.summary}</p>
            <ul class="rubric-privacy-list">${privacyItems}</ul>
          </div>
        </div>
      </section>`;
  }

  function renderCategoryView() {
    const rubricSections = CATEGORY_DEFS.map((def) => buildRubricSection(def)).join("");

    $("category-content").className = "alt-view-inner alt-view-inner--rubric";
    $("category-content").innerHTML = `
        <h2 class="view-title">Category Rubric</h2>
        <p class="rubric-page-intro">Each category is built from weighted indicators drawn from public records, agency submissions, and de-identified Flock platform telemetry. The sections below explain what goes into the ranking system, how data is collected, and the privacy controls that protect individuals and communities.</p>
        <div class="rubric-list">${rubricSections}</div>`;
  }

  function switchView(view) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
      btn.setAttribute("aria-current", btn.dataset.view === view ? "page" : "false");
    });
    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${view}`);
    });
    if (view === "compare") renderCompareView();
    if (view === "list") renderListView();
    if (view === "category") renderCategoryView();
  }

  function buildFilters() {
    const sorted = [...CITIES].sort((a, b) => a.rank - b.rank);
    $("city-select").innerHTML = sorted
      .map((c) => `<option value="${c.id}">#${String(c.rank).padStart(2, "0")} · ${c.city}, ${c.state} — ${c.overallScore} ${c.bandLabel}</option>`)
      .join("");

    $("metric-select").innerHTML = METRIC_OPTIONS.map((m) => `<option value="${m.key}">${m.label}</option>`).join("");

    $("band-chips").innerHTML = BAND_DEFS.map(
      (b) => `
      <button type="button" class="band-chip active ${b.class}" data-band="${b.key}" aria-pressed="true">
        <span class="band-chip-dot dot-${b.class}"></span>
        ${b.label} <span style="color:var(--text-muted)">${b.range}</span>
      </button>`
    ).join("");

    $("band-chips").addEventListener("click", (e) => {
      const chip = e.target.closest(".band-chip");
      if (!chip) return;
      chip.classList.toggle("active");
      chip.setAttribute("aria-pressed", chip.classList.contains("active"));
    });

    $("metric-select").addEventListener("change", (e) => {
      MapView.setMetric(e.target.value);
    });
  }

  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    $("city-select").addEventListener("change", (e) => selectCity(e.target.value));
    $("details-card").addEventListener("click", openModal);
    $("modal-close").addEventListener("click", closeModal);
    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalOpen) closeModal();
    });
  }

  function init() {
    buildFilters();
    bindEvents();
    MapView.init(selectCity);
    selectCity(DEFAULT_CITY_ID);
    renderListView();
    renderCategoryView();
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => App.init());
