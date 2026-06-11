/* Map — D3 visual prototype (static dummy data) */

const MapView = (() => {
  const W = 960;
  const H = 540;
  let svg, projection, path, statesGroup, markersGroup;
  let selectedId = DEFAULT_CITY_ID;
  let activeMetric = "overall";
  let onCityClick = null;

  const wrap = document.getElementById("map-svg-wrap");
  const tooltip = document.getElementById("map-tooltip");

  function getDisplayScore(city) {
    if (activeMetric === "overall") return city.overallScore;
    const cat = city.categories.find((c) => c.key === activeMetric);
    return cat ? cat.score : city.overallScore;
  }

  function getDisplayBand(city) {
    if (activeMetric === "overall") return { class: city.bandClass, label: city.bandLabel };
    const cat = city.categories.find((c) => c.key === activeMetric);
    return cat ? { class: cat.bandClass, label: cat.bandLabel } : { class: city.bandClass, label: city.bandLabel };
  }

  function markerRadius(population) {
    const pops = CITIES.map((c) => c.population || 0);
    const minPop = Math.min(...pops);
    const maxPop = Math.max(...pops);
    const t = maxPop === minPop ? 0.5 : (population - minPop) / (maxPop - minPop);
    return 10 + t * 16;
  }

  function showTooltip(city) {
    const score = getDisplayScore(city);
    const band = getDisplayBand(city);
    const color = BAND_COLORS[band.class];

    document.getElementById("tt-city").textContent = city.city;
    document.getElementById("tt-state").textContent = city.state;
    const scoreEl = document.getElementById("tt-score");
    scoreEl.textContent = score;
    scoreEl.style.color = color;
    const bandEl = document.getElementById("tt-band");
    bandEl.textContent = band.label;
    bandEl.className = `map-tt-band band-pill ${band.class}`;

    document.getElementById("tt-cats").innerHTML = city.categories
      .map((c) => `<div class="map-tt-row"><span>${c.label.split(" ")[0]}…</span><span style="color:${BAND_COLORS[c.bandClass]}">${c.score}</span></div>`)
      .join("");

    const pt = projection([city.lon, city.lat]);
    if (!pt) return;
    const svgEl = wrap.querySelector("svg");
    const svgRect = svgEl.getBoundingClientRect();
    const scaleX = svgRect.width / W;
    const scaleY = svgRect.height / H;
    const px = pt[0] * scaleX;
    const py = pt[1] * scaleY;
    const ttW = 200;
    let left = px + 16;
    if (left + ttW > svgRect.width - 8) left = px - ttW - 16;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${py}px`;
    tooltip.classList.remove("hidden");
  }

  function hideTooltip() {
    tooltip.classList.add("hidden");
  }

  function renderMarkers() {
    if (!markersGroup) return;
    markersGroup.selectAll("*").remove();

    CITIES.forEach((city) => {
      const pt = projection([city.lon, city.lat]);
      if (!pt) return;

      const score = getDisplayScore(city);
      const band = getDisplayBand(city);
      const color = BAND_COLORS[band.class];
      const r = markerRadius(city.population || 0);
      const isSelected = city.id === selectedId;

      const g = markersGroup
        .append("g")
        .attr("class", "map-marker")
        .attr("data-id", city.id)
        .attr("transform", `translate(${pt[0]},${pt[1]})`)
        .style("cursor", "pointer");

      if (isSelected) {
        g.append("circle")
          .attr("r", r + 8)
          .attr("fill", "none")
          .attr("stroke", color)
          .attr("stroke-width", 2)
          .attr("opacity", 0.9);
      }

      g.append("circle")
        .attr("r", r + 6)
        .attr("fill", color)
        .attr("opacity", 0.07);

      g.append("circle")
        .attr("r", r + 2)
        .attr("fill", "none")
        .attr("stroke", color)
        .attr("stroke-width", isSelected ? 1.2 : 0.75)
        .attr("opacity", isSelected ? 0.7 : 0.35);

      g.append("circle")
        .attr("r", r)
        .attr("fill", color)
        .attr("opacity", isSelected ? 0.35 : 0.22);

      g.append("circle")
        .attr("r", 3.5)
        .attr("fill", color)
        .attr("opacity", 0.9);

      g.append("text")
        .attr("y", r + 14)
        .attr("text-anchor", "middle")
        .attr("font-family", "Inter, sans-serif")
        .attr("font-size", "11")
        .attr("font-weight", "600")
        .attr("fill", color)
        .text(score);

      g.append("text")
        .attr("y", r + 26)
        .attr("text-anchor", "middle")
        .attr("font-family", "Inter, sans-serif")
        .attr("font-size", "10")
        .attr("font-weight", "500")
        .attr("fill", isSelected ? "#FFFFFF" : "#A3A3A3")
        .text(city.city);

      g.on("mouseenter", () => showTooltip(city))
        .on("mouseleave", hideTooltip)
        .on("click", (event) => {
          event.stopPropagation();
          if (onCityClick) onCityClick(city.id);
        });
    });
  }

  function init(callback) {
    onCityClick = callback;

    svg = d3.select("#map-svg-wrap")
      .append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    projection = d3.geoAlbersUsa().scale(1260).translate([W / 2, H / 2]);
    path = d3.geoPath().projection(projection);
    statesGroup = svg.append("g");
    markersGroup = svg.append("g");

    d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json")
      .then((us) => {
        statesGroup
          .selectAll("path")
          .data(topojson.feature(us, us.objects.states).features)
          .join("path")
          .attr("d", path)
          .attr("fill", "#141414")
          .attr("stroke", "rgba(255,255,255,0.08)")
          .attr("stroke-width", 0.5);

        statesGroup
          .append("path")
          .datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
          .attr("d", path)
          .attr("fill", "none")
          .attr("stroke", "rgba(255,255,255,0.04)")
          .attr("stroke-width", 0.5);

        renderMarkers();
      })
      .catch(() => {
        svg.append("rect").attr("width", W).attr("height", H).attr("fill", "#0A0A0A");
        renderMarkers();
      });
  }

  function setSelectedCity(id) {
    selectedId = id;
    renderMarkers();
  }

  function setMetric(metric) {
    activeMetric = metric;
    renderMarkers();
  }

  return { init, setSelectedCity, setMetric };
})();
