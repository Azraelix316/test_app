import * as d3 from "d3";

let currentRaceId = "1";

async function fetchRaceData(id = "1") {
    const response = await fetch(`/api/races/${id}`);
    if (!response.ok) {
        throw new Error(`Failed to load race ${id}: ${response.status}`);
    }
    return response.json();
}

function ensureChartContainer() {
    const container = document.getElementById("race-chart-container");
    let title = document.getElementById("race-chart-title");
    let subtitle = document.getElementById("race-chart-subtitle");

    // D3 relies on SVG, not Canvas. We create a wrapper div to handle tooltip positioning.
    let svgWrapper = document.getElementById("raceChartWrapper");
    if (!svgWrapper) {
        svgWrapper = document.createElement("div");
        svgWrapper.id = "raceChartWrapper";
        svgWrapper.style.position = "relative";
        svgWrapper.style.width = "100%";
        svgWrapper.style.height = "520px";
        container.appendChild(svgWrapper);
    }

    // Create a custom HTML tooltip (D3 doesn't have one built-in)
    let tooltip = document.getElementById("race-tooltip");
    if (!tooltip) {
        tooltip = document.createElement("div");
        tooltip.id = "race-tooltip";
        tooltip.style.position = "absolute";
        tooltip.style.backgroundColor = "rgba(15, 23, 42, 0.96)";
        tooltip.style.color = "#f8fafc";
        tooltip.style.border = "1px solid rgba(255,255,255,0.1)";
        tooltip.style.padding = "14px";
        tooltip.style.borderRadius = "6px";
        tooltip.style.pointerEvents = "none";
        tooltip.style.opacity = "0";
        tooltip.style.fontFamily = "Inter, sans-serif";
        tooltip.style.fontSize = "13px";
        tooltip.style.boxShadow = "0 4px 6px rgba(0,0,0,0.3)";
        tooltip.style.transition = "opacity 0.1s ease";
        tooltip.style.zIndex = "10";
        svgWrapper.appendChild(tooltip);
    }

    return { title, subtitle, svgWrapper, tooltip };
}

function drawD3Chart(raceData, wrapper, tooltipDiv) {
    // Clear the previous chart render
    d3.select(wrapper).selectAll("svg").remove();

    const telemetry = raceData.telemetry ?? [];
    if (telemetry.length === 0) return;

    const racerA = raceData.participants?.[0]?.name ?? "Racer A";
    const racerB = raceData.participants?.[1]?.name ?? "Racer B";

    // 1. Setup Dimensions & Margins
    const margin = { top: 60, right: 30, bottom: 50, left: 60 };
    const width = wrapper.clientWidth - margin.left - margin.right;
    const height = wrapper.clientHeight - margin.top - margin.bottom;

    const svg = d3.select(wrapper)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // 2. Setup Scales
    const x = d3.scaleLinear()
        .domain(d3.extent(telemetry, d => d.elapsed_seconds))
        .range([0, width]);

    const maxDist = d3.max(telemetry, d => Math.max(d.person_a?.distance_m ?? 0, d.person_b?.distance_m ?? 0));
    const y = d3.scaleLinear()
        .domain([0, maxDist * 1.05]) // 5% padding at the top
        .range([height, 0]);

    // 3. Draw Grid and Axes
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .attr("color", "rgba(148, 163, 184, 0.12)")
        .call(d3.axisBottom(x).tickSize(-height).tickFormat(""));

    svg.append("g")
        .attr("class", "grid")
        .attr("color", "rgba(148, 163, 184, 0.12)")
        .call(d3.axisLeft(y).tickSize(-width).tickFormat(""));

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat(d => d + "s").tickSizeOuter(0))
        .selectAll("text").attr("fill", "#cbd5e1").style("font-size", "12px");

    svg.append("g")
        .call(d3.axisLeft(y).tickSizeOuter(0))
        .selectAll("text").attr("fill", "#cbd5e1").style("font-size", "12px");

    svg.selectAll(".domain").attr("stroke", "rgba(148, 163, 184, 0.2)"); // Clean axes lines

    // Axis Labels
    svg.append("text")
        .attr("x", width / 2).attr("y", height + 40).attr("text-anchor", "middle")
        .attr("fill", "#e2e8f0").style("font-size", "13px").style("font-weight", "600").text("Elapsed Time");

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2).attr("y", -45).attr("text-anchor", "middle")
        .attr("fill", "#e2e8f0").style("font-size", "13px").style("font-weight", "600").text("Distance (m)");

    // 4. Custom SVG Legend
    const legend = svg.append("g").attr("transform", `translate(${width / 2 - 100}, -30)`);
    legend.append("circle").attr("cx", 0).attr("cy", 0).attr("r", 5).attr("fill", "#34d399");
    legend.append("text").attr("x", 12).attr("y", 4).attr("fill", "#e2e8f0").style("font-size", "13px").style("font-weight", "600").text(`${racerA} distance`);
    legend.append("circle").attr("cx", 130).attr("cy", 0).attr("r", 5).attr("fill", "#60a5fa");
    legend.append("text").attr("x", 142).attr("y", 4).attr("fill", "#e2e8f0").style("font-size", "13px").style("font-weight", "600").text(`${racerB} distance`);

    // 5. The Animation Magic (Clip Path for Areas/Dots + Dasharray for Lines)
    
    // We animate a clipping rectangle so the filled area and dots appear smoothly left-to-right
    svg.append("clipPath")
        .attr("id", "wipe-clip")
        .append("rect")
        .attr("x", 0).attr("y", 0).attr("height", height)
        .attr("width", 0) // Start at 0 width
        .transition().duration(5000).ease(d3.easeLinear)
        .attr("width", width); // Expand to full width

    const chartContent = svg.append("g").attr("clip-path", "url(#wipe-clip)");

    // Define curves matching your tension: 0.38
    const curve = d3.curveMonotoneX;

    // Draw Shaded Areas
    chartContent.append("path")
        .datum(telemetry)
        .attr("fill", "rgba(52, 211, 153, 0.18)")
        .attr("d", d3.area().x(d => x(d.elapsed_seconds)).y0(height).y1(d => y(d.person_a?.distance_m ?? 0)).curve(curve));

    chartContent.append("path")
        .datum(telemetry)
        .attr("fill", "rgba(96, 165, 250, 0.14)")
        .attr("d", d3.area().x(d => x(d.elapsed_seconds)).y0(height).y1(d => y(d.person_b?.distance_m ?? 0)).curve(curve));

    // Draw Lines
    const lineA = chartContent.append("path")
        .datum(telemetry)
        .attr("fill", "none").attr("stroke", "#34d399").attr("stroke-width", 4)
        .attr("d", d3.line().x(d => x(d.elapsed_seconds)).y(d => y(d.person_a?.distance_m ?? 0)).curve(curve));

    const lineB = chartContent.append("path")
        .datum(telemetry)
        .attr("fill", "none").attr("stroke", "#60a5fa").attr("stroke-width", 4)
        .attr("d", d3.line().x(d => x(d.elapsed_seconds)).y(d => y(d.person_b?.distance_m ?? 0)).curve(curve));

    // Apply the Stroke-Dashoffset animation to the paths
    [lineA, lineB].forEach(path => {
        const length = path.node().getTotalLength();
        path.attr("stroke-dasharray", length + " " + length)
            .attr("stroke-dashoffset", length)
            .transition().duration(2000).ease(d3.easeLinear)
            .attr("stroke-dashoffset", 0);
    });

    // Draw Dots
    chartContent.selectAll(".dotA")
        .data(telemetry).enter().append("circle").attr("class", "dotA")
        .attr("cx", d => x(d.elapsed_seconds)).attr("cy", d => y(d.person_a?.distance_m ?? 0))
        .attr("r", 4).attr("fill", "#10b981").attr("stroke", "#ffffff").attr("stroke-width", 2);

    chartContent.selectAll(".dotB")
        .data(telemetry).enter().append("circle").attr("class", "dotB")
        .attr("cx", d => x(d.elapsed_seconds)).attr("cy", d => y(d.person_b?.distance_m ?? 0))
        .attr("r", 4).attr("fill", "#3b82f6").attr("stroke", "#ffffff").attr("stroke-width", 2);

    // 6. Interactive Tooltip & Crosshair (Mimicking Chart.js "Index" mode)
    const crosshair = svg.append("line")
        .attr("y1", 0).attr("y2", height)
        .attr("stroke", "rgba(255,255,255,0.2)").attr("stroke-width", 1)
        .attr("stroke-dasharray", "4 4").style("opacity", 0);

    const tooltip = d3.select(tooltipDiv);
    const bisect = d3.bisector(d => d.elapsed_seconds).left;

    // Invisible rectangle over the chart to catch mouse movements
    svg.append("rect")
        .attr("width", width).attr("height", height).attr("fill", "none").attr("pointer-events", "all")
        .on("mousemove", (event) => {
            const x0 = x.invert(d3.pointer(event)[0]);
            const i = bisect(telemetry, x0, 1);
            const d0 = telemetry[i - 1];
            const d1 = telemetry[i];
            if (!d0 || !d1) return;
            
            // Find closest data point
            const activeData = x0 - d0.elapsed_seconds > d1.elapsed_seconds - x0 ? d1 : d0;
            const cx = x(activeData.elapsed_seconds);

            // Move Crosshair
            crosshair.attr("x1", cx).attr("x2", cx).style("opacity", 1);

            // Emphasize hovered dots
            chartContent.selectAll(".dotA").attr("r", pt => pt === activeData ? 7 : 4);
            chartContent.selectAll(".dotB").attr("r", pt => pt === activeData ? 7 : 4);

            // Populate and position HTML Tooltip
            tooltip.style("opacity", 1)
                .html(`
                    <div style="margin-bottom: 6px; font-weight: bold;">Elapsed Time: ${activeData.elapsed_seconds}s</div>
                    <div style="display: flex; align-items: center; margin-bottom: 4px;">
                        <span style="width:10px;height:10px;border-radius:50%;background:#34d399;display:inline-block;margin-right:8px;"></span>
                        ${racerA} distance: ${activeData.person_a?.distance_m?.toLocaleString() ?? 0} m
                    </div>
                    <div style="display: flex; align-items: center;">
                        <span style="width:10px;height:10px;border-radius:50%;background:#60a5fa;display:inline-block;margin-right:8px;"></span>
                        ${racerB} distance: ${activeData.person_b?.distance_m?.toLocaleString() ?? 0} m
                    </div>
                `)
                .style("left", `${cx + margin.left + 20}px`)
                .style("top", `${Math.min(y(activeData.person_a?.distance_m ?? 0), y(activeData.person_b?.distance_m ?? 0)) + margin.top}px`);
        })
        .on("mouseout", () => {
            crosshair.style("opacity", 0);
            tooltip.style("opacity", 0);
            chartContent.selectAll(".dotA").attr("r", 4);
            chartContent.selectAll(".dotB").attr("r", 4);
        });
}

// 7. Main Execution Flow
async function main() {
    const raceData = await fetchRaceData(currentRaceId);
    const { title, subtitle, svgWrapper, tooltip } = ensureChartContainer();

    title.textContent = raceData.race_name ?? "Race Overview";
    subtitle.textContent = `Type: ${raceData.race_type ?? "unknown"} • Duration: ${raceData.duration_seconds ?? 0}s • Winner: ${raceData.race_summary?.winner ?? "unknown"}`;

    drawD3Chart(raceData, svgWrapper, tooltip);
// Example: Update both participants
    updateWidgets(raceData, 0);
}


/**
 * Updates widgets for a specific athlete in the raceData.
 * @param {Object} raceData - The race object.
 * @param {number} participantIndex - The index of the athlete in the participants array (0 or 1).
 */async function updateWidgets(raceData, participantIndex = 0) {
    const athlete = raceData.participants[participantIndex];
    
    // Update Name
    document.querySelector(".athlete-name").textContent = athlete.name;

    // Update FTMS metrics dynamically based on keys
    const ftmsData = athlete.ftms;
    for (const [key, value] of Object.entries(ftmsData)) {
        const element = document.querySelector(`.${key}`);
        if (element) {
            element.textContent = value;
        }
    }
}
// Setup Event Listeners
const left = document.getElementById("leftButton");
const right = document.getElementById("rightButton");

left.addEventListener("click", async () => {
    currentRaceId = (parseInt(currentRaceId) - 1).toString();
    await main();
});

right.addEventListener("click", async () => {
    currentRaceId = (parseInt(currentRaceId) + 1).toString();
    await main();
});

// Initialize
await main();