/* Visual Prototype — static dummy data (all literals, no calculations) */

const CATEGORY_DEFS = [
  { key: "crimeVolume", label: "Crime Volume & Trajectory" },
  { key: "vacp", label: "Vulnerability-Adj. Performance (VACP)" },
  { key: "crimeClearance", label: "Crime Clearance" },
  { key: "catastrophicHazard", label: "Catastrophic Hazard" },
  { key: "economicStress", label: "Economic Stress" },
  { key: "structuralResilience", label: "Structural Resilience" },
  { key: "trafficSafety", label: "Traffic Safety" },
  { key: "schoolSafety", label: "School Safety" },
];

/** Full scoring rubric, data-collection methods, and privacy policies per category */
const CATEGORY_RUBRICS = {
  crimeVolume: {
    summary: "Measures the level and directional trend of reported crime, normalized per capita and adjusted for reporting completeness.",
    criteria: [
      { name: "Violent crime rate", weight: "25%", detail: "Homicide, robbery, aggravated assault, and rape per 100,000 residents." },
      { name: "Property crime rate", weight: "25%", detail: "Burglary, larceny, motor vehicle theft, and arson per 100,000 residents." },
      { name: "Three-year trend delta", weight: "20%", detail: "Directional change in total index crime vs. the prior 36-month baseline." },
      { name: "Per-capita normalization", weight: "15%", detail: "Population-adjusted scoring so large and small cities compare on equal footing." },
      { name: "Seasonality-adjusted index", weight: "15%", detail: "Removes predictable seasonal spikes before scoring year-over-year movement." },
    ],
    dataCollection: [
      { method: "FBI UCR / NIBRS submissions", source: "Participating agencies via state UCR programs", frequency: "Monthly rolling, annualized for scoring" },
      { method: "Local CAD / RMS exports", source: "Municipal dispatch and records systems", frequency: "Quarterly batch ingest with agency attestation" },
      { method: "BJS victimization supplements", source: "Bureau of Justice Statistics public releases", frequency: "Annual benchmark for reporting-gap adjustment" },
    ],
    privacy: {
      summary: "Crime volume inputs use aggregate incident counts only — no victim, suspect, or witness identifiers enter the pipeline.",
      policies: [
        "All records are geo-binned to census-tract level with a minimum population threshold of 1,500 before inclusion.",
        "Cells with fewer than 11 incidents are suppressed to prevent re-identification from rare event combinations.",
        "Free-text narrative fields from RMS exports are stripped at ingestion; only coded offense categories are retained.",
      ],
    },
  },
  vacp: {
    summary: "Evaluates safety performance relative to community vulnerability, rewarding outcomes that exceed demographic and socioeconomic expectations.",
    criteria: [
      { name: "Socioeconomic risk index", weight: "30%", detail: "Composite of poverty, unemployment, and housing instability vs. national baseline." },
      { name: "Clearance rate vs. peer baseline", weight: "25%", detail: "Agency clearance performance adjusted for cities with similar risk profiles." },
      { name: "Recidivism proxy", weight: "20%", detail: "Repeat-offense rate within 24 months, normalized by offense severity mix." },
      { name: "Resource equity score", weight: "15%", detail: "Per-capita public-safety spending and staffing relative to need indicators." },
      { name: "Demographic parity check", weight: "10%", detail: "Statistical parity review across patrol zones to flag disproportionate outcome gaps." },
    ],
    dataCollection: [
      { method: "Census American Community Survey", source: "U.S. Census Bureau (ACS 5-year estimates)", frequency: "Annual refresh on ACS release cycle" },
      { method: "HUD vulnerability indices", source: "HUD SOCDS and Opportunity Atlas derivatives", frequency: "Annual" },
      { method: "Agency clearance statistics", source: "State UCR clearance tables and municipal RMS summaries", frequency: "Semi-annual" },
      { method: "Anonymized caseload aggregates", source: "Court and corrections disposition summaries (jurisdiction-level)", frequency: "Annual" },
    ],
    privacy: {
      summary: "VACP scoring applies differential privacy noise to small population cells and never stores individual demographic attributes.",
      policies: [
        "Race, ethnicity, and age fields are used only for aggregate parity testing — never linked to named individuals.",
        "Differential privacy (ε = 1.0) is applied to tract-level cells below 5,000 population.",
        "Peer-baseline matching uses decile bins rather than exact demographic percentages.",
      ],
    },
  },
  crimeClearance: {
    summary: "Assesses how effectively agencies resolve reported crimes, including the contribution of city-assisted investigative workflows.",
    criteria: [
      { name: "Overall clearance rate", weight: "30%", detail: "Percentage of reported index crimes cleared by arrest or exceptional means." },
      { name: "Violent crime clearance", weight: "25%", detail: "Clearance rate for Part I violent offenses, weighted by severity." },
      { name: "city-assisted clearance", weight: "20%", detail: "Share of cleared cases where a city alert or search materially contributed." },
      { name: "Median time to clearance", weight: "15%", detail: "Days from report to clearance, capped at 365 for scoring purposes." },
      { name: "Cold case reactivation", weight: "10%", detail: "Cases cleared after 12+ months, indicating sustained investigative capacity." },
    ],
    dataCollection: [
      { method: "RMS case outcome records", source: "Municipal records management systems", frequency: "Quarterly batch with agency certification" },
      { method: "city platform audit logs", source: "Alert-to-arrest linkage metadata (de-identified)", frequency: "Continuous sync, aggregated monthly" },
      { method: "State UCR clearance tables", source: "FBI / state UCR programs", frequency: "Annual with mid-year provisional update" },
    ],
    privacy: {
      summary: "Clearance data links cases to outcomes, not identities — city audit logs are de-identified before any index computation.",
      policies: [
        "city audit logs retain alert timestamps and case IDs but strip plate numbers and officer names at export.",
        "Default 30-day rolling retention on raw LPR reads; only aggregated clearance-linkage flags persist for.",
        "No facial recognition, biometric, or ALPR-derived travel profiles are used in clearance scoring.",
      ],
    },
  },
  catastrophicHazard: {
    summary: "Measures preparedness for mass-casualty events, active threats, and large-scale natural disasters requiring multi-agency coordination.",
    criteria: [
      { name: "Multi-agency coordination score", weight: "25%", detail: "Documented mutual-aid agreements, joint exercises, and interoperable comms readiness." },
      { name: "Acoustic / gunshot coverage", weight: "20%", detail: "Percentage of high-risk public areas covered by gunshot detection sensors." },
      { name: "Evacuation corridor monitoring", weight: "20%", detail: "LPR and camera coverage on designated emergency egress routes." },
      { name: "Mutual aid network depth", weight: "20%", detail: "Number of verified network neighbors within 50 km sharing real-time alerts." },
      { name: "Drill participation rate", weight: "15%", detail: "Agency participation in tabletop and full-scale exercises over a 24-month window." },
    ],
    dataCollection: [
      { method: "FEMA grant and capability assessments", source: "FEMA THIRA / HIR data and grant award records", frequency: "Annual" },
      { method: "Acoustic sensor telemetry", source: "Impulse event counts and geolocation (no audio)", frequency: "Real-time aggregation, monthly scoring" },
      { method: "Inter-agency MOU registry", source: "Public safety mutual-aid agreements (metadata only)", frequency: "Semi-annual attestation" },
      { method: "Exercise after-action reports", source: "Agency-submitted AAR summaries", frequency: "Per exercise, rolling 24-month window" },
    ],
    privacy: {
      summary: "Hazard monitoring relies on event detection, not surveillance — acoustic sensors never record or store audio.",
      policies: [
        "Gunshot detection hardware transmits impulse timestamps only; audio waveforms are processed on-device and discarded.",
        "Sensor geolocation is rounded to 100-meter grid cells before entering the database.",
        "Exercise and MOU metadata contain no personnel names — only agency identifiers and capability flags.",
      ],
    },
  },
  economicStress: {
    summary: "Captures community economic stability factors that correlate with safety outcomes and resource constraints on public agencies.",
    criteria: [
      { name: "Unemployment rate", weight: "25%", detail: "City-level unemployment vs. MSA and national benchmarks." },
      { name: "Poverty rate", weight: "20%", detail: "Population below federal poverty line (ACS 5-year estimate)." },
      { name: "Housing cost burden", weight: "20%", detail: "Share of households spending 30%+ of income on housing." },
      { name: "Commercial vacancy rate", weight: "15%", detail: "Vacant commercial parcels as a proxy for neighborhood disinvestment." },
      { name: "Youth disconnection index", weight: "20%", detail: "Ages 16–24 not in school or employed, per Opportunity Atlas methodology." },
    ],
    dataCollection: [
      { method: "Bureau of Labor Statistics releases", source: "Local Area Unemployment Statistics (LAUS)", frequency: "Monthly, smoothed to quarterly for scoring" },
      { method: "Census ACS economic tables", source: "U.S. Census Bureau", frequency: "Annual on ACS release" },
      { method: "Commercial vacancy surveys", source: "Licensed municipal assessor and CoStar aggregate feeds", frequency: "Semi-annual" },
      { method: "State labor dashboards", source: "State workforce development agencies", frequency: "Quarterly cross-validation" },
    ],
    privacy: {
      summary: "All economic stress inputs are pre-aggregated statistical releases — no individual financial or employment records are accessed.",
      policies: [
        "Commercial data is anonymized at the block-group level before licensing.",
        "No credit bureau, tax return, or individual wage data is used in any scoring pathway.",
        "Household-level ACS microdata is never ingested; only published summary tables are referenced.",
      ],
    },
  },
  structuralResilience: {
    summary: "Evaluates the infrastructure and institutional capacity to deploy, maintain, and operate integrated public-safety technology networks.",
    criteria: [
      { name: "LPR network density", weight: "20%", detail: "License plate readers deployed per square mile of jurisdiction." },
      { name: "Road entry/exit coverage", weight: "20%", detail: "Percentage of major ingress/egress points with active monitoring." },
      { name: "RTCC operational status", weight: "15%", detail: "Real-time crime center staffing, uptime, and integration depth." },
      { name: "Officer training adoption", weight: "15%", detail: "Percentage of sworn officers trained and actively using the platform." },
      { name: "Public-private partnerships", weight: "15%", detail: "Active camera-sharing agreements with commercial and community partners." },
      { name: "System uptime", weight: "15%", detail: "Platform availability across cameras, alerts, and search over trailing 12 months." },
    ],
    dataCollection: [
      { method: "city deployment registry", source: "Platform device inventory and configuration metadata", frequency: "Continuous sync, verified quarterly" },
      { method: "Agency training LMS exports", source: "Municipal learning management systems", frequency: "Quarterly" },
      { method: "RTCC uptime monitoring", source: "Platform health dashboards and agency attestation", frequency: "Monthly" },
      { method: "Partnership agreement registry", source: "Public MOU metadata (boolean flags, no partner PII)", frequency: "Semi-annual" },
    ],
    privacy: {
      summary: "Deployment data describes network topology, not people — device coordinates are aggregated before scoring.",
      policies: [
        "Exact camera coordinates are stored in the deployment registry but scoring uses geohash-6 aggregation (~1.2 km).",
        "Partnership flags record agreement existence only; partner business names are not published in the index.",
        "No live camera feeds, stored video, or plate-read imagery enters the computation environment.",
      ],
    },
  },
  trafficSafety: {
    summary: "Assesses roadway safety outcomes including fatalities, injury crashes, hit-and-run resolution, and stolen vehicle recovery.",
    criteria: [
      { name: "Fatality rate per VMT", weight: "30%", detail: "Traffic deaths per 100 million vehicle-miles traveled." },
      { name: "Injury crash rate", weight: "25%", detail: "Police-reported injury collisions per 100,000 residents." },
      { name: "Hit-and-run clearance", weight: "20%", detail: "Percentage of hit-and-run cases cleared within 90 days." },
      { name: "Stolen vehicle recovery", weight: "15%", detail: "Recovery rate for reported auto thefts, including city-assisted recoveries." },
      { name: "Impaired driving arrests", weight: "10%", detail: "DUI/DWI arrest rate relative to VMT and peer benchmarks." },
    ],
    dataCollection: [
      { method: "NHTSA FARS database", source: "National Highway Traffic Safety Administration", frequency: "Annual with provisional mid-year update" },
      { method: "State DOT crash databases", source: "State departments of transportation", frequency: "Quarterly" },
      { method: "city LPR recovery logs", source: "De-identified hot-list match and recovery events", frequency: "Continuous aggregation, monthly scoring" },
      { method: "Court disposition summaries", source: "Aggregated traffic court outcomes by jurisdiction", frequency: "Annual" },
    ],
    privacy: {
      summary: "Traffic safety scoring uses LPR reads only for hot-list matching — no continuous vehicle tracking profiles are built or stored.",
      policies: [
        "Plate reads are matched exclusively against stolen-vehicle and felony-warrant hot lists at time of capture.",
        "Reads are purged per municipal retention policy (default 30 days); only recovery event counts persist.",
        "No origin-destination profiling, speed enforcement ticketing, or insurance risk scoring is performed.",
      ],
    },
  },
  schoolSafety: {
    summary: "Measures safety in and around schools, including incident rates, weapons events, and emergency response performance in school zones.",
    criteria: [
      { name: "School-zone incident rate", weight: "30%", detail: "Reported crimes within designated safe-passage geofences during school hours." },
      { name: "Weapons incidents", weight: "25%", detail: "Firearm and edged-weapon incidents on or adjacent to school property." },
      { name: "Truancy / violence reports", weight: "15%", detail: "State DOE safety reporting categories for violence and chronic absenteeism." },
      { name: "Safe passage program coverage", weight: "15%", detail: "Percentage of schools with active safe-passage monitoring routes." },
      { name: "Response time to school alerts", weight: "15%", detail: "Median dispatch-to-arrival time for priority-1 calls in school geofences." },
    ],
    dataCollection: [
      { method: "State DOE safety reports", source: "State departments of education annual safety filings", frequency: "Annual" },
      { method: "SRO incident logs (aggregated)", source: "School resource officer summary reports", frequency: "Semi-annual" },
      { method: "city geofenced alert statistics", source: "Alert counts within school-zone geofences (no student data)", frequency: "Monthly" },
      { method: "911 CAD school-priority calls", source: "Dispatch records flagged as school-adjacent", frequency: "Quarterly" },
    ],
    privacy: {
      summary: "School safety data is handled under COPPA and FERPA-aligned principles — student identities are strictly excluded from all pathways.",
      policies: [
        "Geofences cover public right-of-way and school perimeter only; interior camera feeds are never ingested.",
        "All incident counts are aggregated by school zone, never linked to individual student records.",
        "SRO logs are stripped of student names and ID numbers before submission; only offense category and location zone are retained.",
      ],
    },
  },
};

const METRIC_OPTIONS = [
  { key: "overall", label: "Overall Score" },
  ...CATEGORY_DEFS.map((c) => ({ key: c.key, label: c.label })),
];

const BAND_DEFS = [
  { key: "developing", label: "Developing", range: "300–579", class: "band-developing", color: "#FF4D4D" },
  { key: "fair", label: "Fair", range: "580–659", class: "band-fair", color: "#FFB020" },
  { key: "good", label: "Good", range: "660–729", class: "band-good", color: "#4D9EFF" },
  { key: "very-good", label: "Very Good", range: "730–774", class: "band-very-good", color: "#00C9A7" },
  { key: "exceptional", label: "Exceptional", range: "775–850", class: "band-exceptional", color: "#00D68F" },
];

const BAND_COLORS = Object.fromEntries(BAND_DEFS.map((b) => [b.class, b.color]));

const DEPLOYMENT_LABELS = [
  { key: "lprPerSqMile", label: "LPR cameras deployed per square mile", format: "decimal" },
  { key: "lprPerOfficer", label: "LPR cameras per sworn officer", format: "decimal" },
  { key: "networkNeighbors50km", label: "Network neighbors within 50km", format: "int" },
  { key: "roadEntryExitCoveragePct", label: "% of road entry/exit points covered", format: "pct" },
  { key: "gunshotDetectionSensors", label: "Gunshot detection sensors deployed", format: "int" },
  { key: "dfrCoverageZones", label: "Drone as First Responder (DFR) coverage zones", format: "int" },
  { key: "rtccActive", label: "Real-time crime center (RTCC) active", format: "bool" },
  { key: "publicPrivatePartnerships", label: "Public-private camera sharing partnerships active", format: "bool" },
];

const OPERATIONAL_LABELS = [
  { key: "cityAssistedClearanceRatePct", label: "city-assisted case clearance rate", format: "pct", note: "% of cleared cases where city technology contributed" },
  { key: "lprPerOfficer", label: "LPR cameras per sworn officer", format: "decimal", note: "Correlates with ~9.1% clearance increase per additional unit" },
  { key: "avgCrimeToPlateAlertMins", label: "Average time from crime to plate alert", format: "mins" },
  { key: "stolenVehicleRecoveryRatePct", label: "Stolen vehicle recovery rate", format: "pct" },
  { key: "hotListHitRatePct", label: "Hot list hit rate", format: "pct", note: "Alerts that led to a stop or arrest" },
  { key: "falsePositiveRatePct", label: "False positive rate on alerts", format: "pct" },
  { key: "officersTrainedPct", label: "Officers trained and actively using platform", format: "pct" },
  { key: "plateReadsPerDay", label: "Plate reads per day", format: "int" },
];

function cat(scores) {
  return CATEGORY_DEFS.map((def, i) => ({
    key: def.key,
    label: def.label,
    score: scores[i],
    bandClass: scores[i + 8],
    bandLabel: scores[i + 16],
  }));
}

const CITIES = [
  {
    id: "nyc-ny",
    city: "New York",
    state: "NY",
    lat: 40.713,
    lon: -74.006,
    overallScore: 698,
    bandLabel: "Good",
    bandClass: "band-good",
    rank: 8,
    rankTotal: 20,
    categories: cat([712, 685, 720, 690, 655, 705, 680, 695, "band-good", "band-good", "band-good", "band-good", "band-fair", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Fair", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 5.8, lprPerOfficer: 1.1, networkNeighbors50km: 18, roadEntryExitCoveragePct: 82, gunshotDetectionSensors: 48, dfrCoverageZones: 4, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 44, lprPerOfficer: 1.1, avgCrimeToPlateAlertMins: 9, stolenVehicleRecoveryRatePct: 71, hotListHitRatePct: 26, falsePositiveRatePct: 7, officersTrainedPct: 88, plateReadsPerDay: 284000 },
    solvedStories: [
      { title: "Armored truck suspect identified within 12 minutes via LPR cascade", excerpt: "Multi-agency plate match linked a fleeing suspect to three borough incidents in a single shift.", url: "#", date: "2024-10-03", tag: "Organized Crime" },
      { title: "Missing child located through regional city network alert", excerpt: "An Amber-related hot list hit in Connecticut triggered a coordinated intercept in Manhattan.", url: "#", date: "2024-08-19", tag: "Missing Persons" },
      { title: "Ghost gun trafficking ring disrupted after plate pattern analysis", excerpt: "RTCC analysts correlated repeated route signatures across bridge entry points.", url: "#", date: "2024-06-22", tag: "Trafficking" },
    ],
    summary: "New York operates one of the largest integrated city deployments in the country, spanning five boroughs with dense LPR coverage on bridge corridors and high-traffic arterials. RTCC integration and regional network sharing extend the city's reach well beyond city limits.",
    highlight: "Crime Clearance (720) and Structural Resilience (705) lead the profile, while Economic Stress (655) remains the primary drag on the overall index — a pattern common among high-density metros with wide income dispersion.",
  },
  {
    id: "la-ca",
    city: "Los Angeles",
    state: "CA",
    lat: 34.052,
    lon: -118.244,
    overallScore: 672,
    bandLabel: "Good",
    bandClass: "band-good",
    rank: 11,
    rankTotal: 20,
    categories: cat([680, 670, 695, 660, 640, 680, 665, 690, "band-good", "band-good", "band-good", "band-good", "band-fair", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Fair", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 4.1, lprPerOfficer: 0.9, networkNeighbors50km: 14, roadEntryExitCoveragePct: 74, gunshotDetectionSensors: 36, dfrCoverageZones: 3, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 39, lprPerOfficer: 0.9, avgCrimeToPlateAlertMins: 11, stolenVehicleRecoveryRatePct: 64, hotListHitRatePct: 22, falsePositiveRatePct: 9, officersTrainedPct: 81, plateReadsPerDay: 198000 },
    solvedStories: [
      { title: "Stolen luxury vehicle recovered in 22 minutes", excerpt: "Hollywood Division units intercepted a plate hit before the vehicle crossed county lines.", url: "#", date: "2024-09-14", tag: "Vehicle Recovery" },
      { title: "Serial robbery suspect tied to five scenes via LPR timeline", excerpt: "Pattern-of-life review connected late-night hits across the San Fernando Valley.", url: "#", date: "2024-07-08", tag: "Robbery" },
    ],
  },
  {
    id: "chicago-il",
    city: "Chicago",
    state: "IL",
    lat: 41.878,
    lon: -87.630,
    overallScore: 645,
    bandLabel: "Fair",
    bandClass: "band-fair",
    rank: 14,
    rankTotal: 20,
    categories: cat([620, 640, 655, 630, 610, 650, 635, 645, "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair"]),
    deployment: { lprPerSqMile: 3.6, lprPerOfficer: 0.7, networkNeighbors50km: 11, roadEntryExitCoveragePct: 68, gunshotDetectionSensors: 42, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 36, lprPerOfficer: 0.7, avgCrimeToPlateAlertMins: 14, stolenVehicleRecoveryRatePct: 58, hotListHitRatePct: 19, falsePositiveRatePct: 11, officersTrainedPct: 76, plateReadsPerDay: 156000 },
    solvedStories: [
      { title: "Gunshot detection + LPR convergence leads to arrest", excerpt: "Acoustic sensor alert and plate read synced within the same two-minute window.", url: "#", date: "2024-11-02", tag: "Violent Crime" },
      { title: "Carjacking crew linked across three districts", excerpt: "Shared plate signatures identified a coordinated crew operating on expressway corridors.", url: "#", date: "2024-05-17", tag: "Carjacking" },
    ],
  },
  {
    id: "minneapolis-mn",
    city: "Minneapolis",
    state: "MN",
    lat: 44.977,
    lon: -93.265,
    overallScore: 742,
    bandLabel: "Very Good",
    bandClass: "band-very-good",
    rank: 3,
    rankTotal: 20,
    categories: cat([755, 730, 748, 720, 705, 735, 728, 740, "band-exceptional", "band-very-good", "band-very-good", "band-very-good", "band-good", "band-very-good", "band-very-good", "band-very-good", "Exceptional", "Very Good", "Very Good", "Very Good", "Good", "Very Good", "Very Good", "Very Good"]),
    deployment: { lprPerSqMile: 4.2, lprPerOfficer: 0.8, networkNeighbors50km: 12, roadEntryExitCoveragePct: 78, gunshotDetectionSensors: 34, dfrCoverageZones: 3, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 41, lprPerOfficer: 0.8, avgCrimeToPlateAlertMins: 12, stolenVehicleRecoveryRatePct: 67, hotListHitRatePct: 23, falsePositiveRatePct: 8, officersTrainedPct: 84, plateReadsPerDay: 142000 },
    solvedStories: [
      { title: "Stolen vehicle recovered in 18 minutes using LPR alert", excerpt: "Officers intercepted a hot-listed plate within minutes of a theft report.", url: "#", date: "2024-11-12", tag: "Vehicle Recovery" },
      { title: "Felony warrant service aided by neighbor agency share", excerpt: "A Wisconsin network neighbor pushed a plate hit that crossed the metro border.", url: "#", date: "2024-04-09", tag: "Warrant" },
      { title: "Retail theft ring mapped through entry/exit coverage", excerpt: "Coordinated reads at highway choke points revealed a repeated fence route.", url: "#", date: "2024-02-28", tag: "Organized Theft" },
    ],
  },
  {
    id: "denver-co",
    city: "Denver",
    state: "CO",
    lat: 39.739,
    lon: -104.984,
    overallScore: 728,
    bandLabel: "Very Good",
    bandClass: "band-very-good",
    rank: 5,
    rankTotal: 20,
    categories: cat([735, 710, 725, 700, 690, 720, 715, 730, "band-very-good", "band-very-good", "band-very-good", "band-good", "band-good", "band-very-good", "band-very-good", "band-very-good", "Very Good", "Very Good", "Very Good", "Good", "Good", "Very Good", "Very Good", "Very Good"]),
    deployment: { lprPerSqMile: 3.9, lprPerOfficer: 0.85, networkNeighbors50km: 10, roadEntryExitCoveragePct: 72, gunshotDetectionSensors: 28, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 38, lprPerOfficer: 0.85, avgCrimeToPlateAlertMins: 13, stolenVehicleRecoveryRatePct: 62, hotListHitRatePct: 21, falsePositiveRatePct: 9, officersTrainedPct: 79, plateReadsPerDay: 118000 },
    solvedStories: [
      { title: "High-speed pursuit avoided after preemptive plate flag", excerpt: "Units staged ahead of a known offender route identified through LPR history.", url: "#", date: "2024-08-30", tag: "Pursuit Prevention" },
      { title: "Catalytic converter theft crew identified", excerpt: "Repeated overnight reads at scrap-metal corridor exits built probable cause.", url: "#", date: "2024-03-15", tag: "Property Crime" },
    ],
  },
  {
    id: "houston-tx", city: "Houston", state: "TX", lat: 29.760, lon: -95.370, overallScore: 661, bandLabel: "Good", bandClass: "band-good", rank: 12, rankTotal: 20,
    categories: cat([650, 660, 670, 645, 630, 665, 655, 660, "band-fair", "band-good", "band-good", "band-fair", "band-fair", "band-good", "band-fair", "band-good", "Fair", "Good", "Good", "Fair", "Fair", "Good", "Fair", "Good"]),
    deployment: { lprPerSqMile: 3.2, lprPerOfficer: 0.65, networkNeighbors50km: 9, roadEntryExitCoveragePct: 65, gunshotDetectionSensors: 30, dfrCoverageZones: 2, rtccActive: false, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 34, lprPerOfficer: 0.65, avgCrimeToPlateAlertMins: 15, stolenVehicleRecoveryRatePct: 55, hotListHitRatePct: 18, falsePositiveRatePct: 10, officersTrainedPct: 72, plateReadsPerDay: 132000 },
    solvedStories: [{ title: "Interstate cargo theft intercept", excerpt: "Plate read at port corridor matched a regional theft series.", url: "#", date: "2024-07-21", tag: "Cargo Theft" }],
  },
  {
    id: "phoenix-az", city: "Phoenix", state: "AZ", lat: 33.449, lon: -112.074, overallScore: 688, bandLabel: "Good", bandClass: "band-good", rank: 9, rankTotal: 20,
    categories: cat([695, 680, 690, 670, 660, 685, 675, 690, "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Good", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 3.4, lprPerOfficer: 0.72, networkNeighbors50km: 8, roadEntryExitCoveragePct: 70, gunshotDetectionSensors: 22, dfrCoverageZones: 1, rtccActive: true, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 37, lprPerOfficer: 0.72, avgCrimeToPlateAlertMins: 13, stolenVehicleRecoveryRatePct: 60, hotListHitRatePct: 20, falsePositiveRatePct: 9, officersTrainedPct: 78, plateReadsPerDay: 105000 },
    solvedStories: [{ title: "Stolen trailer recovered at county line", excerpt: "Hot list hit on a commercial plate linked to a construction site burglary.", url: "#", date: "2024-06-04", tag: "Vehicle Recovery" }],
  },
  {
    id: "philadelphia-pa", city: "Philadelphia", state: "PA", lat: 39.953, lon: -75.164, overallScore: 632, bandLabel: "Fair", bandClass: "band-fair", rank: 15, rankTotal: 20,
    categories: cat([625, 630, 640, 615, 600, 635, 628, 622, "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair"]),
    deployment: { lprPerSqMile: 3.0, lprPerOfficer: 0.6, networkNeighbors50km: 13, roadEntryExitCoveragePct: 62, gunshotDetectionSensors: 38, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 33, lprPerOfficer: 0.6, avgCrimeToPlateAlertMins: 16, stolenVehicleRecoveryRatePct: 52, hotListHitRatePct: 17, falsePositiveRatePct: 12, officersTrainedPct: 70, plateReadsPerDay: 98000 },
    solvedStories: [{ title: "Shooting suspect vehicle identified via RTCC review", excerpt: "Cross-camera timeline placed the suspect vehicle at three scenes in 40 minutes.", url: "#", date: "2024-09-28", tag: "Violent Crime" }],
  },
  {
    id: "san-antonio-tx", city: "San Antonio", state: "TX", lat: 29.425, lon: -98.494, overallScore: 655, bandLabel: "Fair", bandClass: "band-fair", rank: 13, rankTotal: 20,
    categories: cat([648, 652, 658, 640, 625, 660, 650, 655, "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair"]),
    deployment: { lprPerSqMile: 2.8, lprPerOfficer: 0.58, networkNeighbors50km: 7, roadEntryExitCoveragePct: 60, gunshotDetectionSensors: 18, dfrCoverageZones: 1, rtccActive: false, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 31, lprPerOfficer: 0.58, avgCrimeToPlateAlertMins: 17, stolenVehicleRecoveryRatePct: 50, hotListHitRatePct: 16, falsePositiveRatePct: 11, officersTrainedPct: 68, plateReadsPerDay: 76000 },
    solvedStories: [{ title: "Human trafficking interdiction support", excerpt: "Repeated corridor reads flagged a vehicle of interest for task force follow-up.", url: "#", date: "2024-01-19", tag: "Trafficking" }],
  },
  {
    id: "san-diego-ca", city: "San Diego", state: "CA", lat: 32.716, lon: -117.161, overallScore: 718, bandLabel: "Very Good", bandClass: "band-very-good", rank: 6, rankTotal: 20,
    categories: cat([725, 705, 715, 700, 690, 720, 710, 718, "band-very-good", "band-very-good", "band-very-good", "band-good", "band-good", "band-very-good", "band-very-good", "band-very-good", "Very Good", "Very Good", "Very Good", "Good", "Good", "Very Good", "Very Good", "Very Good"]),
    deployment: { lprPerSqMile: 3.7, lprPerOfficer: 0.78, networkNeighbors50km: 11, roadEntryExitCoveragePct: 76, gunshotDetectionSensors: 20, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 40, lprPerOfficer: 0.78, avgCrimeToPlateAlertMins: 11, stolenVehicleRecoveryRatePct: 65, hotListHitRatePct: 22, falsePositiveRatePct: 8, officersTrainedPct: 82, plateReadsPerDay: 95000 },
    solvedStories: [{ title: "Border-adjacent stolen vehicle intercept", excerpt: "Cross-agency plate share triggered a stop before international crossing.", url: "#", date: "2024-10-18", tag: "Vehicle Recovery" }],
  },
  {
    id: "dallas-tx", city: "Dallas", state: "TX", lat: 32.777, lon: -96.797, overallScore: 675, bandLabel: "Good", bandClass: "band-good", rank: 10, rankTotal: 20,
    categories: cat([668, 672, 680, 660, 645, 678, 670, 675, "band-good", "band-good", "band-good", "band-good", "band-fair", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Fair", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 3.5, lprPerOfficer: 0.7, networkNeighbors50km: 10, roadEntryExitCoveragePct: 69, gunshotDetectionSensors: 26, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 35, lprPerOfficer: 0.7, avgCrimeToPlateAlertMins: 14, stolenVehicleRecoveryRatePct: 57, hotListHitRatePct: 19, falsePositiveRatePct: 10, officersTrainedPct: 74, plateReadsPerDay: 112000 },
    solvedStories: [{ title: "ATM skimming crew disrupted", excerpt: "LPR reads tied the same rental plate to four fraud installations.", url: "#", date: "2024-04-22", tag: "Fraud" }],
  },
  {
    id: "austin-tx", city: "Austin", state: "TX", lat: 30.267, lon: -97.743, overallScore: 705, bandLabel: "Very Good", bandClass: "band-very-good", rank: 7, rankTotal: 20,
    categories: cat([710, 698, 708, 690, 680, 702, 695, 700, "band-very-good", "band-good", "band-very-good", "band-good", "band-good", "band-very-good", "band-good", "band-good", "Very Good", "Good", "Very Good", "Good", "Good", "Very Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 3.3, lprPerOfficer: 0.68, networkNeighbors50km: 6, roadEntryExitCoveragePct: 71, gunshotDetectionSensors: 16, dfrCoverageZones: 1, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 36, lprPerOfficer: 0.68, avgCrimeToPlateAlertMins: 12, stolenVehicleRecoveryRatePct: 61, hotListHitRatePct: 20, falsePositiveRatePct: 8, officersTrainedPct: 80, plateReadsPerDay: 88000 },
    solvedStories: [{ title: "Downtown assault series closed with plate evidence", excerpt: "Weekend nightlife corridor reads placed a suspect vehicle at four incidents.", url: "#", date: "2024-08-07", tag: "Assault" }],
  },
  {
    id: "seattle-wa", city: "Seattle", state: "WA", lat: 47.606, lon: -122.332, overallScore: 710, bandLabel: "Very Good", bandClass: "band-very-good", rank: 7, rankTotal: 20,
    categories: cat([718, 700, 712, 695, 685, 708, 702, 705, "band-very-good", "band-good", "band-very-good", "band-good", "band-good", "band-very-good", "band-very-good", "band-very-good", "Very Good", "Good", "Very Good", "Good", "Good", "Very Good", "Very Good", "Very Good"]),
    deployment: { lprPerSqMile: 3.1, lprPerOfficer: 0.66, networkNeighbors50km: 9, roadEntryExitCoveragePct: 67, gunshotDetectionSensors: 24, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 37, lprPerOfficer: 0.66, avgCrimeToPlateAlertMins: 13, stolenVehicleRecoveryRatePct: 59, hotListHitRatePct: 20, falsePositiveRatePct: 9, officersTrainedPct: 77, plateReadsPerDay: 92000 },
    solvedStories: [{ title: "Retail organized theft ring traced via bridge reads", excerpt: "Repeated I-5 corridor hits connected suspects across three jurisdictions.", url: "#", date: "2024-05-30", tag: "Organized Theft" }],
  },
  {
    id: "boston-ma", city: "Boston", state: "MA", lat: 42.361, lon: -71.058, overallScore: 758, bandLabel: "Very Good", bandClass: "band-very-good", rank: 2, rankTotal: 20,
    categories: cat([762, 745, 755, 730, 720, 750, 742, 748, "band-exceptional", "band-very-good", "band-exceptional", "band-very-good", "band-very-good", "band-exceptional", "band-very-good", "band-very-good", "Exceptional", "Very Good", "Exceptional", "Very Good", "Very Good", "Exceptional", "Very Good", "Very Good"]),
    deployment: { lprPerSqMile: 4.5, lprPerOfficer: 0.95, networkNeighbors50km: 15, roadEntryExitCoveragePct: 80, gunshotDetectionSensors: 20, dfrCoverageZones: 2, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 43, lprPerOfficer: 0.95, avgCrimeToPlateAlertMins: 10, stolenVehicleRecoveryRatePct: 69, hotListHitRatePct: 25, falsePositiveRatePct: 7, officersTrainedPct: 86, plateReadsPerDay: 124000 },
    solvedStories: [{ title: "University area robbery spree resolved", excerpt: "Campus-adjacent LPR reads correlated with off-campus incidents.", url: "#", date: "2024-09-05", tag: "Robbery" }],
  },
  {
    id: "nashville-tn", city: "Nashville", state: "TN", lat: 36.163, lon: -86.781, overallScore: 668, bandLabel: "Good", bandClass: "band-good", rank: 12, rankTotal: 20,
    categories: cat([660, 665, 670, 650, 640, 668, 662, 665, "band-good", "band-good", "band-good", "band-fair", "band-fair", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Fair", "Fair", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 2.9, lprPerOfficer: 0.62, networkNeighbors50km: 8, roadEntryExitCoveragePct: 63, gunshotDetectionSensors: 19, dfrCoverageZones: 1, rtccActive: false, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 32, lprPerOfficer: 0.62, avgCrimeToPlateAlertMins: 15, stolenVehicleRecoveryRatePct: 54, hotListHitRatePct: 17, falsePositiveRatePct: 10, officersTrainedPct: 71, plateReadsPerDay: 68000 },
    solvedStories: [{ title: "Tourism district vehicle break-in pattern solved", excerpt: "Weekend plate clustering identified a multi-state crew.", url: "#", date: "2024-07-12", tag: "Property Crime" }],
  },
  {
    id: "detroit-mi", city: "Detroit", state: "MI", lat: 42.331, lon: -83.046, overallScore: 598, bandLabel: "Fair", bandClass: "band-fair", rank: 17, rankTotal: 20,
    categories: cat([590, 595, 600, 580, 565, 605, 592, 598, "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair"]),
    deployment: { lprPerSqMile: 2.5, lprPerOfficer: 0.52, networkNeighbors50km: 10, roadEntryExitCoveragePct: 55, gunshotDetectionSensors: 32, dfrCoverageZones: 1, rtccActive: true, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 29, lprPerOfficer: 0.52, avgCrimeToPlateAlertMins: 18, stolenVehicleRecoveryRatePct: 46, hotListHitRatePct: 14, falsePositiveRatePct: 13, officersTrainedPct: 65, plateReadsPerDay: 72000 },
    solvedStories: [{ title: "Auto theft recovery rate improvement cited", excerpt: "Plate read density at corridor exits increased recovery opportunities.", url: "#", date: "2024-03-08", tag: "Vehicle Recovery" }],
  },
  {
    id: "portland-or", city: "Portland", state: "OR", lat: 45.523, lon: -122.676, overallScore: 682, bandLabel: "Good", bandClass: "band-good", rank: 9, rankTotal: 20,
    categories: cat([688, 675, 685, 670, 655, 680, 672, 678, "band-good", "band-good", "band-good", "band-good", "band-fair", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Fair", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 2.7, lprPerOfficer: 0.6, networkNeighbors50km: 7, roadEntryExitCoveragePct: 61, gunshotDetectionSensors: 14, dfrCoverageZones: 1, rtccActive: false, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 33, lprPerOfficer: 0.6, avgCrimeToPlateAlertMins: 14, stolenVehicleRecoveryRatePct: 56, hotListHitRatePct: 18, falsePositiveRatePct: 10, officersTrainedPct: 73, plateReadsPerDay: 64000 },
    solvedStories: [{ title: "Protest-related vandalism vehicle traced", excerpt: "Plate timeline linked a suspect vehicle to multiple incident scenes.", url: "#", date: "2024-02-14", tag: "Vandalism" }],
  },
  {
    id: "memphis-tn", city: "Memphis", state: "TN", lat: 35.149, lon: -90.049, overallScore: 572, bandLabel: "Developing", bandClass: "band-developing", rank: 19, rankTotal: 20,
    categories: cat([565, 570, 575, 555, 540, 580, 568, 572, "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "band-fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair", "Fair"]),
    deployment: { lprPerSqMile: 2.2, lprPerOfficer: 0.45, networkNeighbors50km: 6, roadEntryExitCoveragePct: 48, gunshotDetectionSensors: 26, dfrCoverageZones: 0, rtccActive: false, publicPrivatePartnerships: false },
    operational: { cityAssistedClearanceRatePct: 26, lprPerOfficer: 0.45, avgCrimeToPlateAlertMins: 20, stolenVehicleRecoveryRatePct: 41, hotListHitRatePct: 12, falsePositiveRatePct: 14, officersTrainedPct: 58, plateReadsPerDay: 52000 },
    solvedStories: [{ title: "Gun crime task force pilot deployment", excerpt: "Initial LPR corridor coverage supported three felony arrests in Q1.", url: "#", date: "2024-01-30", tag: "Violent Crime" }],
  },
  {
    id: "charlotte-nc", city: "Charlotte", state: "NC", lat: 35.227, lon: -80.843, overallScore: 692, bandLabel: "Good", bandClass: "band-good", rank: 8, rankTotal: 20,
    categories: cat([698, 685, 695, 675, 665, 690, 682, 688, "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "band-good", "Good", "Good", "Good", "Good", "Good", "Good", "Good", "Good"]),
    deployment: { lprPerSqMile: 3.0, lprPerOfficer: 0.64, networkNeighbors50km: 9, roadEntryExitCoveragePct: 66, gunshotDetectionSensors: 17, dfrCoverageZones: 1, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 35, lprPerOfficer: 0.64, avgCrimeToPlateAlertMins: 13, stolenVehicleRecoveryRatePct: 58, hotListHitRatePct: 19, falsePositiveRatePct: 9, officersTrainedPct: 75, plateReadsPerDay: 78000 },
    solvedStories: [{ title: "Highway shooting suspect vehicle identified", excerpt: "I-77 corridor reads placed the suspect vehicle within minutes.", url: "#", date: "2024-06-18", tag: "Violent Crime" }],
  },
  {
    id: "atlanta-ga", city: "Atlanta", state: "GA", lat: 33.749, lon: -84.388, overallScore: 785,
    bandLabel: "Exceptional", bandClass: "band-exceptional", rank: 1, rankTotal: 20,
    categories: cat([792, 778, 788, 765, 755, 780, 772, 785, "band-exceptional", "band-very-good", "band-exceptional", "band-very-good", "band-very-good", "band-very-good", "band-very-good", "band-exceptional", "Exceptional", "Very Good", "Exceptional", "Very Good", "Very Good", "Very Good", "Very Good", "Exceptional"]),
    deployment: { lprPerSqMile: 4.8, lprPerOfficer: 1.05, networkNeighbors50km: 16, roadEntryExitCoveragePct: 84, gunshotDetectionSensors: 40, dfrCoverageZones: 4, rtccActive: true, publicPrivatePartnerships: true },
    operational: { cityAssistedClearanceRatePct: 46, lprPerOfficer: 1.05, avgCrimeToPlateAlertMins: 8, stolenVehicleRecoveryRatePct: 73, hotListHitRatePct: 28, falsePositiveRatePct: 6, officersTrainedPct: 90, plateReadsPerDay: 176000 },
    solvedStories: [
      { title: "Regional auto theft ring dismantled", excerpt: "Multi-state LPR network tied 14 stolen vehicles to a single crew.", url: "#", date: "2024-10-25", tag: "Organized Crime" },
      { title: "DFR deployment supports felony arrest", excerpt: "Drone first responder overwatch guided ground units to a fleeing suspect.", url: "#", date: "2024-08-02", tag: "DFR" },
    ],
  },
];

const DEFAULT_CITY_ID = "nyc-ny";
const COMPARE_CITY_B_ID = "minneapolis-mn";

const SCORE_YEARS = [2021, 2022, 2023, 2024, 2025];

/** Dummy 5-year scores (last value = overallScore) and YoY point change vs prior year */
const CITY_TRENDS = {
  "nyc-ny": { yoyChange: 12, scores: [658, 668, 675, 686, 698] },
  "la-ca": { yoyChange: 8, scores: [648, 655, 662, 664, 672] },
  "chicago-il": { yoyChange: -5, scores: [658, 652, 648, 650, 645] },
  "minneapolis-mn": { yoyChange: 18, scores: [698, 710, 718, 724, 742] },
  "denver-co": { yoyChange: 14, scores: [692, 702, 708, 714, 728] },
  "houston-tx": { yoyChange: 6, scores: [642, 648, 652, 655, 661] },
  "phoenix-az": { yoyChange: 10, scores: [662, 668, 674, 678, 688] },
  "philadelphia-pa": { yoyChange: -8, scores: [648, 642, 638, 640, 632] },
  "san-antonio-tx": { yoyChange: 4, scores: [638, 642, 646, 651, 655] },
  "san-diego-ca": { yoyChange: 11, scores: [688, 695, 702, 707, 718] },
  "dallas-tx": { yoyChange: 7, scores: [652, 658, 664, 668, 675] },
  "austin-tx": { yoyChange: 9, scores: [678, 685, 692, 696, 705] },
  "seattle-wa": { yoyChange: 5, scores: [692, 698, 702, 705, 710] },
  "boston-ma": { yoyChange: 16, scores: [718, 728, 738, 742, 758] },
  "nashville-tn": { yoyChange: 3, scores: [652, 656, 660, 665, 668] },
  "detroit-mi": { yoyChange: -12, scores: [618, 612, 605, 610, 598] },
  "portland-or": { yoyChange: 2, scores: [668, 672, 676, 680, 682] },
  "memphis-tn": { yoyChange: -6, scores: [592, 588, 580, 578, 572] },
  "charlotte-nc": { yoyChange: 8, scores: [668, 674, 680, 684, 692] },
  "atlanta-ga": { yoyChange: 22, scores: [738, 752, 762, 763, 785] },
};

/** City populations (dummy literals, used for map marker size) */
const CITY_POPULATIONS = {
  "nyc-ny": 8336817,
  "la-ca": 3898747,
  "chicago-il": 2664776,
  "houston-tx": 2314157,
  "phoenix-az": 1650070,
  "philadelphia-pa": 1572598,
  "san-antonio-tx": 1495295,
  "san-diego-ca": 1388985,
  "dallas-tx": 1304379,
  "austin-tx": 979882,
  "charlotte-nc": 897720,
  "seattle-wa": 737015,
  "denver-co": 713252,
  "nashville-tn": 689447,
  "boston-ma": 675647,
  "portland-or": 635067,
  "detroit-mi": 633366,
  "memphis-tn": 633104,
  "atlanta-ga": 498715,
  "minneapolis-mn": 429606,
};

CITIES.forEach((city) => {
  const trend = CITY_TRENDS[city.id];
  if (trend) {
    city.yoyChange = trend.yoyChange;
    city.scoreHistory = SCORE_YEARS.map((year, i) => ({ year, score: trend.scores[i] }));
  }
  if (CITY_POPULATIONS[city.id]) city.population = CITY_POPULATIONS[city.id];
});

function getCityById(id) {
  return CITIES.find((c) => c.id === id);
}

function formatMetricValue(value, format) {
  if (format === "bool") return value ? "Yes" : "No";
  if (format === "pct") return `${value}%`;
  if (format === "mins") return `${value} min`;
  if (format === "int") return value.toLocaleString("en-US");
  if (format === "decimal") return String(value);
  return String(value);
}
