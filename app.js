const DB_NAME = "WheelAnalyticsDB";
const DB_VERSION = 1;
const STORE = "measurements";
const IMPORT_STORE = "imports";
const METRICS = ["sH", "sD", "sD1", "sF", "qR", "D", "T", "Sl", "A", "cA", "Hl", "L", "sS", "dD", "Wt", "Wf", "Wr", "M"];
// Correlacao entre a metrica exibida e as tags reais encontradas nos XMLs Loram/MiniProf.
// Mantem aliases apenas quando representam o mesmo parametro tecnico.
const METRIC_TAG_ALIASES = {
  sH: ["sH"],
  sD: ["sD"],
  sD1: ["sD1"],
  sF: ["sF"],
  qR: ["qR"],
  D: ["D"],
  T: ["T"],
  Sl: ["Sl", "SL"],
  A: ["A"],
  cA: ["cA"],
  Hl: ["Hl", "HL", "HI", "H1", "ho", "Ho"],
  L: ["L"],
  sS: ["sS", "sM", "Fl"],
  dD: ["dD"],
  Wt: ["Wt"],
  Wf: ["Wf"],
  Wr: ["Wr"],
  M: ["M", "S1"],
};
const METRIC_INFO = {
  sH: {
    pt: "Altura do Friso",
    en: "Flange Height",
    description: "Distancia vertical entre o topo do friso e a superficie de rolamento da roda.",
    application: "Seguranca contra escalamento da roda sobre o trilho.",
    unit: "mm",
  },
  sD: {
    pt: "Espessura do Friso",
    en: "Flange Thickness",
    description: "Espessura do friso medida em uma altura de referencia.",
    application: "Controle do desgaste lateral do friso.",
    unit: "mm",
  },
  sD1: {
    pt: "Espessura Secundaria do Friso",
    en: "Secondary Flange Thickness",
    description: "Medicao complementar da espessura em outro ponto do perfil.",
    application: "Avaliacao detalhada do desgaste do friso.",
    unit: "mm",
  },
  sF: {
    pt: "Parametro do Perfil do Friso",
    en: "Flange Form",
    description: "Medida geometrica relacionada ao formato do friso.",
    application: "Controle da conformidade do perfil.",
    unit: "mm",
  },
  qR: {
    pt: "Gradiente do Friso",
    en: "Flange Gradient",
    description: "Relacao geometrica entre altura e espessura do friso.",
    application: "Avaliacao da estabilidade e interacao roda-trilho.",
    unit: "mm",
  },
  D: {
    pt: "Diametro da Roda",
    en: "Wheel Diameter",
    description: "Diametro total da roda.",
    application: "Controle de desgaste geral e vida util.",
    unit: "mm",
  },
  T: {
    pt: "Espessura da Banda de Rodagem",
    en: "Tread Thickness",
    description: "Espessura disponivel da banda de rolamento.",
    application: "Determina a vida remanescente da roda.",
    unit: "mm",
  },
  Sl: {
    pt: "Inclinacao da Banda de Rodagem",
    en: "Tread Slope",
    description: "Inclinacao da superficie de contato da roda.",
    application: "Influencia estabilidade e guiagem do veiculo.",
    unit: "mm",
  },
  A: {
    pt: "Angulo do Friso",
    en: "Flange Angle",
    description: "Angulo formado pela face do friso.",
    application: "Controle geometrico do perfil da roda.",
    unit: "graus",
  },
  cA: {
    pt: "Angulo do Cone",
    en: "Conicity Angle",
    description: "Inclinacao conica da banda de rodagem.",
    application: "Influencia o comportamento dinamico da roda.",
    unit: "graus",
  },
  Hl: {
    pt: "Concavidade da Banda",
    en: "Hollow Wear",
    description: "Desgaste concavo na superficie de rolamento.",
    application: "Indica desgaste irregular da roda.",
    unit: "mm",
  },
  L: {
    pt: "Largura da Banda de Rodagem",
    en: "Tread Width",
    description: "Largura da superficie de contato com o trilho.",
    application: "Controle da area de contato roda-trilho.",
    unit: "mm",
  },
  sS: {
    pt: "Influxo de Metal",
    en: "Metal Flow",
    description: "Deformacao plastica do material da roda devido ao servico.",
    application: "Monitoramento da integridade do perfil.",
    unit: "mm",
  },
  dD: {
    pt: "Diferenca de Diametros",
    en: "Diameter Difference",
    description: "Diferenca entre os diametros das rodas do mesmo eixo.",
    application: "Evita esforcos e desgaste excessivos.",
    unit: "mm",
  },
  Wt: {
    pt: "Espessura do Aro",
    en: "Rim Thickness",
    description: "Espessura do aro da roda abaixo da banda de rodagem.",
    application: "Principal parametro para condenacao da roda.",
    unit: "mm",
  },
  Wf: {
    pt: "Largura do Aro",
    en: "Rim Width",
    description: "Largura efetiva do aro da roda.",
    application: "Controle estrutural e de desgaste.",
    unit: "mm",
  },
  Wr: {
    pt: "Desgaste Radial da Roda",
    en: "Radial Wear",
    description: "Quantidade de material perdido radialmente.",
    application: "Acompanhamento da reducao do diametro.",
    unit: "mm",
  },
  M: {
    pt: "Distancia Back-to-Back",
    en: "Back-to-Back Distance",
    description: "Distancia entre as faces internas das rodas de um mesmo eixo.",
    application: "Garante compatibilidade com a bitola e seguranca operacional.",
    unit: "mm",
  },
};

// Cadastro centralizado dos limites tecnicos usados nas linhas e legendas dos graficos.
const TECHNICAL_LIMITS = {
  D: {
    note: "Limite normativo não cadastrado para esta métrica. D deve ser avaliado por diâmetro nominal e desgaste acumulado.",
  },
  T: {
    legend: ["Normal: > 30 mm", "Atenção: 28 a 30 mm", "Crítico: < 28 mm"],
    lines: [
      { value: 30, level: "normal", label: "Normal > 30 mm" },
      { value: 28, level: "critical", label: "Crítico < 28 mm" },
    ],
  },
  sH: {
    legend: ["Normal: 28 a 33 mm", "Atenção: 33 a 35 mm", "Crítico: > 35 mm"],
    lines: [
      { value: 28, level: "normal", label: "Normal min. 28 mm" },
      { value: 33, level: "attention", label: "Atenção > 33 mm" },
      { value: 35, level: "critical", label: "Crítico > 35 mm" },
    ],
  },
  sD: {
    legend: ["Normal: 30 a 35 mm", "Atenção: 28 a 30 mm ou 35 a 37 mm", "Crítico: < 28 mm ou > 37 mm"],
    lines: [
      { value: 28, level: "critical", label: "Crítico < 28 mm" },
      { value: 30, level: "normal", label: "Normal min. 30 mm" },
      { value: 35, level: "attention", label: "Atenção > 35 mm" },
      { value: 37, level: "critical", label: "Crítico > 37 mm" },
    ],
  },
  sF: {
    legend: ["Normal: 1,5 a 3,0 mm", "Atenção: 1,0 a 1,5 mm", "Crítico: < 1,0 mm"],
    lines: [
      { value: 1, level: "critical", label: "Crítico < 1,0 mm" },
      { value: 1.5, level: "attention", label: "Atenção 1,0 a 1,5 mm" },
      { value: 3, level: "normal", label: "Normal até 3,0 mm" },
    ],
  },
  Wt: {
    legend: ["Normal: > 25 mm", "Atenção: 20 a 25 mm", "Crítico: < 20 mm"],
    lines: [
      { value: 25, level: "normal", label: "Normal > 25 mm" },
      { value: 20, level: "critical", label: "Crítico < 20 mm" },
    ],
  },
  Wf: {
    note: "Limite normativo não cadastrado para esta métrica. Wf depende da diferença entre lados e tendência estável.",
    legend: ["Normal: tendência estável", "Atenção: diferença entre lados > 2 mm", "Crítico: diferença entre lados > 4 mm"],
  },
  dD: {
    legend: ["Normal: ≤ 1,0 mm", "Atenção: 1,0 a 2,0 mm", "Crítico: > 2,0 mm"],
    lines: [
      { value: 1, level: "normal", label: "Normal ≤ 1,0 mm" },
      { value: 2, level: "critical", label: "Crítico > 2,0 mm" },
    ],
  },
  A: {
    legend: ["Normal: 45° a 70°", "Atenção: 40° a 45°", "Crítico: < 40°"],
    lines: [
      { value: 40, level: "critical", label: "Crítico < 40°" },
      { value: 45, level: "attention", label: "Atenção 40° a 45°" },
      { value: 70, level: "normal", label: "Normal até 70°" },
    ],
  },
  S1: {
    legend: ["Nominal: 1525 mm", "Normal: 1524 a 1526 mm", "Atenção: 1523 a 1524 mm ou 1526 a 1527 mm", "Crítico: < 1523 mm ou > 1527 mm"],
    lines: [
      { value: 1523, level: "critical", label: "Crítico < 1523 mm" },
      { value: 1524, level: "normal", label: "Normal min. 1524 mm" },
      { value: 1525, level: "nominal", label: "Nominal 1525 mm" },
      { value: 1526, level: "attention", label: "Atenção > 1526 mm" },
      { value: 1527, level: "critical", label: "Crítico > 1527 mm" },
    ],
  },
  M: {
    legend: ["Nominal: 1525 mm", "Normal: 1524 a 1526 mm", "Atencao: 1523 a 1524 mm ou 1526 a 1527 mm", "Critico: < 1523 mm ou > 1527 mm"],
    lines: [
      { value: 1523, level: "critical", label: "Critico < 1523 mm" },
      { value: 1524, level: "normal", label: "Normal min. 1524 mm" },
      { value: 1525, level: "nominal", label: "Nominal 1525 mm" },
      { value: 1526, level: "attention", label: "Atencao > 1526 mm" },
      { value: 1527, level: "critical", label: "Critico > 1527 mm" },
    ],
  },
};

const state = {
  db: null,
  rows: [],
  filtered: [],
  selectedMetric: "D",
  selectedMetrics: ["D"],
  selectedId: "",
  selectedYears: new Set(),
  selectedWearRateIds: new Set(),
  selectedProfileIds: [],
  measurementsSort: { field: "", direction: "" },
  wearRateTableSort: { field: "", direction: "" },
  wearRateAverageSort: { field: "number", direction: "asc" },
  chartPoints: {
    timeline: [],
    profile: [],
    wearRate: [],
  },
};

const CHART_TEXT_COLOR = "#25313d";
const CHART_LINE_COLORS = ["#0f766e", "#2563eb", "#b45309", "#be123c", "#7c3aed", "#15803d", "#0891b2", "#a16207"];

const el = {
  folderInput: document.querySelector("#folderInput"),
  exportJsonBtn: document.querySelector("#exportJsonBtn"),
  exportCsvBtn: document.querySelector("#exportCsvBtn"),
  exportJsonlBtn: document.querySelector("#exportJsonlBtn"),
  dedupeBtn: document.querySelector("#dedupeBtn"),
  clearDbBtn: document.querySelector("#clearDbBtn"),
  statusBox: document.querySelector("#statusBox"),
  totalCount: document.querySelector("#totalCount"),
  filteredCount: document.querySelector("#filteredCount"),
  alertCount: document.querySelector("#alertCount"),
  periodText: document.querySelector("#periodText"),
  excludedDateFilter: document.querySelector("#excludedDateFilter"),
  yearFilter: document.querySelector("#yearFilter"),
  seriesFilter: document.querySelector("#seriesFilter"),
  seriesReferenceMode: document.querySelector("#seriesReferenceMode"),
  numberFilter: document.querySelector("#numberFilter"),
  referenceFilter: document.querySelector("#referenceFilter"),
  axleFilter: document.querySelector("#axleFilter"),
  wheelFilter: document.querySelector("#wheelFilter"),
  sideFilter: document.querySelector("#sideFilter"),
  statusFilter: document.querySelector("#statusFilter"),
  fileFilter: document.querySelector("#fileFilter"),
  metricSelect: document.querySelector("#metricSelect"),
  metricMin: document.querySelector("#metricMin"),
  metricMax: document.querySelector("#metricMax"),
  diameterMin: document.querySelector("#diameterMin"),
  diameterMax: document.querySelector("#diameterMax"),
  onlyAlerts: document.querySelector("#onlyAlerts"),
  showChartValues: document.querySelector("#showChartValues"),
  showTimelineLegend: document.querySelector("#showTimelineLegend"),
  showLimitLines: document.querySelector("#showLimitLines"),
  showProfileAreaDelta: document.querySelector("#showProfileAreaDelta"),
  wearRateSortField: document.querySelector("#wearRateSortField"),
  wearRateSort: document.querySelector("#wearRateSort"),
  resetFiltersBtn: document.querySelector("#resetFiltersBtn"),
  clearSelectionBtn: document.querySelector("#clearSelectionBtn"),
  clearWearRateSelectionBtn: document.querySelector("#clearWearRateSelectionBtn"),
  appLogo: document.querySelector("#appLogo"),
  timelineCanvas: document.querySelector("#timelineCanvas"),
  timelineLegend: document.querySelector("#timelineLegend"),
  profileCanvas: document.querySelector("#profileCanvas"),
  profileAreaInfo: document.querySelector("#profileAreaInfo"),
  wearRateCanvas: document.querySelector("#wearRateCanvas"),
  wearRateBody: document.querySelector("#wearRateBody"),
  wearRateAverageBody: document.querySelector("#wearRateAverageBody"),
  limitInfo: document.querySelector("#limitInfo"),
  timelineLabel: document.querySelector("#timelineLabel"),
  wearRateLabel: document.querySelector("#wearRateLabel"),
  profileSelect: document.querySelector("#profileSelect"),
  selectedInfo: document.querySelector("#selectedInfo"),
  chartTooltip: document.querySelector("#chartTooltip"),
  aiPrompt: document.querySelector("#aiPrompt"),
  copyPromptBtn: document.querySelector("#copyPromptBtn"),
  searchInput: document.querySelector("#searchInput"),
  measurementsBody: document.querySelector("#measurementsBody"),
  measurementsHead: document.querySelector("#measurementsHead"),
  measurementsTableWrap: document.querySelector(".measurements-panel .table-wrap"),
  metricLegend: document.querySelector("#metricLegend"),
  technicalLegendSection: document.querySelector("#technicalLegendSection"),
  duplicateCount: document.querySelector("#duplicateCount"),
};

init();

async function init() {
  state.db = await openDatabase();
  state.rows = await loadAllRows();
  hydrateMetricOptions();
  renderMetricLegend();
  bindEvents();
  loadLogo();
  refreshFilters();
  applyFilters();
  syncMeasurementsTableHeight();
  setStatus(`${state.rows.length} medicoes carregadas da base local.`);
}

function hydrateMetricOptions() {
  Array.from(el.metricSelect.options).forEach((option) => {
    const info = METRIC_INFO[option.value];
    if (info) {
      option.textContent = `${option.value} - ${info.pt}`;
      option.title = `${info.en} | ${info.description} | Finalidade: ${info.application}`;
    }
  });
}

function renderMetricLegend() {
  if (!el.metricLegend) return;
  const head = `
    <div class="legend-head">
      <span>Parametro</span>
      <span>Informacoes tecnicas</span>
    </div>
  `;
  el.metricLegend.innerHTML = head + METRICS.map((metric) => {
    const info = METRIC_INFO[metric];
    if (!info) return "";
    return `
      <article>
        <strong>${escapeHtml(metric)}</strong>
        <div>
          <em>${escapeHtml(info.pt)} (${escapeHtml(info.en)})</em>
          <span>${escapeHtml(info.description || "-")}</span>
          <b>${escapeHtml(info.application || "-")}</b>
        </div>
      </article>
    `;
  }).join("");
}

function loadLogo() {
  if (!el.appLogo) return;
  const names = ["logo.png", "logo.jpg", "loram_logo.png", "logo_loram.png"];
  const candidates = names.flatMap((name) => [name, `../${name}`]);
  let index = 0;

  const tryNext = () => {
    if (index >= candidates.length) {
      el.appLogo.hidden = true;
      return;
    }
    el.appLogo.src = candidates[index];
    index += 1;
  };

  el.appLogo.addEventListener("load", () => {
    el.appLogo.hidden = false;
  });
  el.appLogo.addEventListener("error", tryNext);
  tryNext();
}

function bindEvents() {
  el.folderInput.addEventListener("change", importFolder);
  el.exportJsonBtn.addEventListener("click", () => download("wheel-measurements.json", JSON.stringify(state.filtered, null, 2)));
  el.exportCsvBtn.addEventListener("click", () => download("wheel-measurements.csv", toCsv(state.filtered)));
  el.exportJsonlBtn.addEventListener("click", () => download("wheel-ai-context.jsonl", toJsonl(state.filtered)));
  el.dedupeBtn.addEventListener("click", removeDuplicateRows);
  el.clearDbBtn.addEventListener("click", clearDatabase);
  el.copyPromptBtn.addEventListener("click", copyPrompt);
  el.resetFiltersBtn.addEventListener("click", resetFilters);
  el.clearSelectionBtn.addEventListener("click", clearSelection);
  el.clearWearRateSelectionBtn.addEventListener("click", clearWearRateSelection);
  el.showChartValues.addEventListener("input", redrawCharts);
  el.showTimelineLegend.addEventListener("input", drawTimeline);
  el.showLimitLines.addEventListener("input", redrawCharts);
  el.showProfileAreaDelta.addEventListener("input", drawProfile);
  el.wearRateSortField.addEventListener("input", handleWearRateSortControlChange);
  el.wearRateSort.addEventListener("input", handleWearRateSortControlChange);
  bindWearRateHeaderSort();

  [
    el.excludedDateFilter,
    el.seriesFilter,
    el.seriesReferenceMode,
    el.numberFilter,
    el.referenceFilter,
    el.axleFilter,
    el.wheelFilter,
    el.sideFilter,
    el.statusFilter,
    el.fileFilter,
    el.metricSelect,
    el.metricMin,
    el.metricMax,
    el.diameterMin,
    el.diameterMax,
    el.onlyAlerts,
    el.searchInput,
  ].forEach((node) => node.addEventListener("input", applyFilters));

  el.profileSelect.addEventListener("input", handleProfileSelectionChange);
  el.timelineCanvas.addEventListener("mousemove", (event) => handleChartHover(event, "timeline"));
  el.profileCanvas.addEventListener("mousemove", (event) => handleChartHover(event, "profile"));
  el.wearRateCanvas.addEventListener("mousemove", (event) => handleChartHover(event, "wearRate"));
  el.timelineCanvas.addEventListener("click", handleTimelineClick);
  el.wearRateCanvas.addEventListener("click", handleWearRateClick);
  el.timelineCanvas.addEventListener("mouseleave", hideChartTooltip);
  el.profileCanvas.addEventListener("mouseleave", hideChartTooltip);
  el.wearRateCanvas.addEventListener("mouseleave", hideChartTooltip);
  window.addEventListener("resize", syncMeasurementsTableHeight);
}

function syncMeasurementsTableHeight() {
  if (!el.measurementsTableWrap || !el.technicalLegendSection) return;
  const legendHeight = Math.round(el.technicalLegendSection.getBoundingClientRect().height);
  if (legendHeight > 0) {
    el.measurementsTableWrap.style.setProperty("--measurements-table-height", `${legendHeight}px`);
  }
}

function redrawCharts() {
  drawTimeline();
  drawProfile();
  drawWearRate();
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
        store.createIndex("series", "series", { unique: false });
        store.createIndex("reference", "reference", { unique: false });
      }
      if (!db.objectStoreNames.contains(IMPORT_STORE)) {
        db.createObjectStore(IMPORT_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getStore(name, mode = "readonly") {
  return state.db.transaction(name, mode).objectStore(name);
}

function loadAllRows() {
  return new Promise((resolve, reject) => {
    const req = getStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.map(normalizeRowMetrics).sort(sortByDateTime));
    req.onerror = () => reject(req.error);
  });
}

function normalizeRowMetrics(row) {
  row.metrics = row.metrics || {};
  row.metricSources = row.metricSources || {};
  METRICS.forEach((metric) => {
    if (!row.metricSources[metric]) {
      row.metricSources[metric] = row.metrics[metric] === null || row.metrics[metric] === undefined ? "missing" : "xml";
    }
  });
  applyCalculatedHollowWear(row);
  row.status = classifyRow(row);
  row.duplicateKey = row.duplicateKey || buildDuplicateKey(row);
  return row;
}

async function importFolder(event) {
  const files = Array.from(event.target.files || []).filter((file) => file.name.toLowerCase().endsWith(".xml"));
  if (!files.length) {
    setStatus("Nenhum XML encontrado na pasta selecionada.");
    return;
  }

  setStatus(`Importando ${files.length} arquivos XML...`);
  const allRows = [];

  for (const file of files) {
    const text = await file.text();
    const parsed = parseWheelXml(text, file);
    allRows.push(...parsed);
  }

  const uniqueRows = filterNewUniqueRows(allRows, state.rows);
  await saveRows(uniqueRows.rows);
  await saveImport(files, uniqueRows.rows.length);
  state.rows = await loadAllRows();
  refreshFilters();
  applyFilters();
  event.target.value = "";
  setStatus(`${uniqueRows.rows.length} medicoes importadas. ${uniqueRows.duplicates} duplicidades ignoradas.`);
}

function parseWheelXml(text, file) {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  const parserError = doc.querySelector("parsererror");
  if (parserError) return [];

  return Array.from(doc.querySelectorAll("Wheel")).map((wheel, index) => {
    const wp = wheel.querySelector("WParameter");
    const cp = wheel.querySelector("CalcParameter");
    const profile = wheel.querySelector("Profile");
    const key = wheel.getAttribute("Key") || `${file.name}-${index}`;
    const row = {
      id: stableId(file.webkitRelativePath || file.name, key, index),
      sourceFile: file.name,
      sourcePath: file.webkitRelativePath || file.name,
      importedAt: new Date().toISOString(),
      key,
      date: textOf(wp, "Date"),
      time: textOf(wp, "Time"),
      series: fixText(textOf(wp, "Series")) || "(sem serie)",
      number: fixText(textOf(wp, "Number")),
      section: fixText(textOf(wp, "Section")),
      bogie: fixText(textOf(wp, "Bogie")),
      axle: textOf(wp, "Axle"),
      wheelpair: textOf(wp, "Wheelpair"),
      wheelno: textOf(wp, "Wheelno"),
      side: textOf(wp, "Side"),
      mileage: toNumber(textOf(wp, "Mileage")),
      reference: fixText(textOf(wp, "Reference")) || "(sem referencia)",
      measureScheme: fixText(textOf(wp, "MeasureScheme")),
      measureType: fixText(textOf(wp, "MeasureType")),
      serialIkp: fixText(textOf(wp, "SerialIkp")),
      metrics: {},
      metricSources: {},
      duplicateKey: "",
      profile: {
        xBeg: toNumber(textOf(profile, "XBeg")),
        xStep: toNumber(textOf(profile, "XStep")),
        y: parseProfile(textOf(profile, "YStr")),
      },
    };

    METRICS.forEach((metric) => {
      row.metrics[metric] = readMetricNumber(cp, metric);
      row.metricSources[metric] = row.metrics[metric] === null ? "missing" : "xml";
    });
    applyCalculatedHollowWear(row);
    row.status = classifyRow(row);
    row.duplicateKey = buildDuplicateKey(row);
    row.search = [
      row.sourceFile,
      row.key,
      row.series,
      row.number,
      row.reference,
      row.axle,
      row.wheelno,
      row.side,
    ].join(" ").toLowerCase();
    return row;
  });
}

function textOf(parent, tagName) {
  if (!parent) return "";
  const node = parent.querySelector(tagName);
  return node ? node.textContent.trim() : "";
}

function textsOf(parent, tagName) {
  if (!parent) return [];
  return Array.from(parent.getElementsByTagName(tagName)).map((node) => node.textContent.trim());
}

function readMetricNumber(parent, metric) {
  const tags = METRIC_TAG_ALIASES[metric] || [metric];
  for (const tagName of tags) {
    const values = textsOf(parent, tagName);
    for (const value of values) {
      const number = toNumber(value);
      if (number !== null) return number;
    }
  }
  return null;
}

function fixText(value) {
  return (value || "")
    .replaceAll("Ãµ", "õ")
    .replaceAll("Ã£", "ã")
    .replaceAll("Ãº", "ú")
    .replaceAll("Ã¡", "á")
    .replaceAll("Ã©", "é")
    .replaceAll("Ãª", "ê")
    .trim();
}

function toNumber(value) {
  if (!value || value === "NaN") return null;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function parseProfile(value) {
  if (!value) return [];
  return value.split(";").map(toNumber).filter((number) => number !== null);
}

function applyCalculatedHollowWear(row) {
  const current = row.metrics?.Hl;
  if (current !== null && current !== undefined && Number(current) > 0) return;
  const calculated = calculateReferenceHollowWear(row.profile);
  if (!calculated) return;
  row.metrics.Hl = calculated.value;
  row.metricSources.Hl = "calculated";
  row.calculatedMetrics = {
    ...(row.calculatedMetrics || {}),
    Hl: calculated,
  };
}

function calculateReferenceHollowWear(profile) {
  const y = profile?.y || [];
  if (y.length < 30) return null;

  const valid = y.map((value, index) => ({ value: toFiniteNumber(value), index }))
    .filter((point) => Number.isFinite(point.value));
  if (valid.length < 30) return null;

  const startIndex = Math.floor(valid.length * 0.35);
  const endIndex = Math.ceil(valid.length * 0.65);
  const segment = valid.slice(startIndex, endIndex);
  if (segment.length < 10) return null;

  const first = segment[0];
  const last = segment[segment.length - 1];
  const span = last.index - first.index;
  if (span <= 0) return null;

  let maxDepth = 0;
  let maxPoint = first;
  segment.forEach((point) => {
    const ratio = (point.index - first.index) / span;
    const reference = first.value + (last.value - first.value) * ratio;
    const depth = reference - point.value;
    if (depth > maxDepth) {
      maxDepth = depth;
      maxPoint = point;
    }
  });

  const scale = profileCoordinateUnit({ profile }, { profile }) === "um" ? 1000 : 1;
  const value = maxDepth / scale;
  if (!Number.isFinite(value) || value <= 0) return null;

  return {
    value,
    method: "reference_chord",
    source: "Perfil YStr",
    startIndex: first.index,
    endIndex: last.index,
    pointIndex: maxPoint.index,
  };
}

function classifyRow(row) {
  const m = row.metrics;
  const missing = METRICS.some((metric) => m[metric] === null);
  const suspicious =
    (m.sH !== null && m.sH < 20) ||
    (m.sD !== null && (m.sD < 20 || m.sD > 45)) ||
    (m.D !== null && (m.D < 1120 || m.D > 1245)) ||
    (m.T !== null && (m.T < 25 || m.T > 90)) ||
    (m.S1 !== null && Math.abs(m.S1) > 100);
  if (suspicious) return "bad";
  if (missing) return "warn";
  return "ok";
}

function buildDuplicateKey(row) {
  const metricPart = ["sH", "sD", "D", "T", "dD", "Wt", "Wf"]
    .map((metric) => normalizedMetric(row.metrics?.[metric]))
    .join("|");
  return [
    normalizedText(row.date),
    normalizedText(row.time),
    normalizedText(row.series),
    normalizedText(row.number),
    normalizedText(row.axle),
    normalizedText(row.wheelpair),
    normalizedText(row.wheelno),
    normalizedText(row.side),
    normalizedText(row.reference),
    metricPart,
  ].join("::");
}

function normalizedText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizedMetric(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return Number(value).toFixed(3);
}

function filterNewUniqueRows(newRows, existingRows) {
  const seen = new Set(existingRows.map((row) => row.duplicateKey || buildDuplicateKey(row)));
  const rows = [];
  let duplicates = 0;

  newRows.forEach((row) => {
    row.duplicateKey = row.duplicateKey || buildDuplicateKey(row);
    if (seen.has(row.duplicateKey)) {
      duplicates += 1;
      return;
    }
    seen.add(row.duplicateKey);
    rows.push(row);
  });

  return { rows, duplicates };
}

function stableId(path, key, index) {
  return `${path}::${key}::${index}`;
}

function saveRows(rows) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    rows.forEach((row) => store.put(row));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

function saveImport(files, rowCount) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(IMPORT_STORE, "readwrite");
    tx.objectStore(IMPORT_STORE).put({
      id: new Date().toISOString(),
      files: files.map((file) => file.webkitRelativePath || file.name),
      rowCount,
    });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function removeDuplicateRows() {
  const duplicateGroups = getDuplicateGroups(state.rows);
  const duplicateIds = duplicateGroups.flatMap((group) => group.slice(1).map((row) => row.id));

  if (!duplicateIds.length) {
    setStatus("Nenhuma duplicidade encontrada na base local.");
    return;
  }

  const confirmed = confirm(`Remover ${duplicateIds.length} medicoes duplicadas da base local?`);
  if (!confirmed) return;

  await new Promise((resolve, reject) => {
    const tx = state.db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    duplicateIds.forEach((id) => store.delete(id));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  state.rows = await loadAllRows();
  refreshFilters();
  applyFilters();
  setStatus(`${duplicateIds.length} medicoes duplicadas removidas da base local.`);
}

function getDuplicateGroups(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const key = row.duplicateKey || buildDuplicateKey(row);
    const group = groups.get(key) || [];
    group.push(row);
    groups.set(key, group);
  });
  return Array.from(groups.values()).filter((group) => group.length > 1);
}

async function clearDatabase() {
  const confirmed = confirm("Limpar todas as medicoes salvas na base local?");
  if (!confirmed) return;
  await new Promise((resolve, reject) => {
    const tx = state.db.transaction([STORE, IMPORT_STORE], "readwrite");
    tx.objectStore(STORE).clear();
    tx.objectStore(IMPORT_STORE).clear();
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  state.rows = [];
  refreshFilters();
  applyFilters();
  setStatus("Base local limpa.");
}

function refreshFilters() {
  fillSelect(el.seriesFilter, state.rows.map((row) => row.series), "Todas");
  fillSelect(el.numberFilter, state.rows.map((row) => row.number), "Todos");
  fillSelect(el.referenceFilter, state.rows.map((row) => row.reference), "Todas");
  fillSelect(el.axleFilter, state.rows.map((row) => row.axle), "Todos");
  fillSelect(el.wheelFilter, state.rows.map((row) => row.wheelno), "Todas");
  fillSelect(el.fileFilter, state.rows.map((row) => row.sourceFile), "Todos");
  renderYearFilter();
  fillDateSelect();
}

function fillDateSelect() {
  if (!el.excludedDateFilter) return;
  const current = getSelectedValues(el.excludedDateFilter);
  const rows = getRowsForSelectedYears();
  const dates = Array.from(new Set(rows.map((row) => row.date).filter(Boolean))).sort();
  el.excludedDateFilter.innerHTML = dates
    .map((date) => `<option value="${escapeHtml(date)}">${formatDate(date)}</option>`)
    .join("");
  setMultiSelectValues(el.excludedDateFilter, current.filter((date) => dates.includes(date)));
}

function renderYearFilter() {
  if (!el.yearFilter) return;
  const years = getAvailableYears(state.rows);
  state.selectedYears = new Set(Array.from(state.selectedYears).filter((year) => years.includes(year)));
  const allActive = !state.selectedYears.size || state.selectedYears.size === years.length;
  el.yearFilter.innerHTML = [
    `<button type="button" data-year="all" class="${allActive ? "active" : ""}">Todos</button>`,
    ...years.map((year) => `<button type="button" data-year="${escapeHtml(year)}" class="${state.selectedYears.has(year) ? "active" : ""}">${escapeHtml(year)}</button>`),
  ].join("");

  el.yearFilter.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => toggleYearFilter(button.dataset.year, years));
  });
}

// Mantem a multiselecao de anos independente dos selects nativos.
function getAvailableYears(rows) {
  return Array.from(new Set(rows.map((row) => yearOf(row.date)).filter(Boolean))).sort();
}

function getRowsForSelectedYears() {
  if (!state.selectedYears.size) return state.rows;
  return state.rows.filter((row) => {
    const year = yearOf(row.date);
    return year ? state.selectedYears.has(year) : false;
  });
}

function toggleYearFilter(year, years) {
  if (year === "all") {
    state.selectedYears = state.selectedYears.size === years.length ? new Set() : new Set(years);
  } else if (state.selectedYears.has(year)) {
    state.selectedYears.delete(year);
  } else {
    state.selectedYears.add(year);
  }
  renderYearFilter();
  fillDateSelect();
  applyFilters();
}

function fillSelect(select, values, allLabel) {
  const current = getSelectedValues(select);
  const unique = Array.from(new Set(values.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), "pt-BR"));
  const allOption = select.multiple ? "" : `<option value="">${allLabel}</option>`;
  select.innerHTML = `${allOption}${unique.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
  setMultiSelectValues(select, current.filter((value) => unique.includes(value)));
}

function applyFilters() {
  state.selectedMetrics = getSelectedMetrics();
  state.selectedMetric = state.selectedMetrics[0] || "D";
  const query = el.searchInput.value.trim().toLowerCase();
  const selectedDates = new Set(getSelectedValues(el.excludedDateFilter));
  const metricMin = parseFilterNumber(el.metricMin.value);
  const metricMax = parseFilterNumber(el.metricMax.value);
  const diameterMin = parseFilterNumber(el.diameterMin.value);
  const diameterMax = parseFilterNumber(el.diameterMax.value);
  const numberValues = getSelectedValues(el.numberFilter);
  const axleValues = getSelectedValues(el.axleFilter);
  const wheelValues = getSelectedValues(el.wheelFilter);
  const sideValues = getSelectedValues(el.sideFilter);
  const statusValues = getSelectedValues(el.statusFilter);
  const fileValues = getSelectedValues(el.fileFilter);
  state.filtered = state.rows.filter((row) => {
    const diameter = row.metrics.D;
    if (!matchesSelectedDate(row, selectedDates)) return false;
    if (!matchesSelectedYears(row)) return false;
    if (!matchesSeriesReference(row)) return false;
    if (!matchesAny(row.number, numberValues)) return false;
    if (!matchesAny(row.axle, axleValues)) return false;
    if (!matchesAny(row.wheelno, wheelValues)) return false;
    if (!matchesAny(row.side, sideValues)) return false;
    if (!matchesAny(row.status, statusValues)) return false;
    if (!matchesAny(row.sourceFile, fileValues)) return false;
    if (el.onlyAlerts.checked && row.status === "ok") return false;
    if (!matchesMetricRange(row, metricMin, metricMax)) return false;
    if (diameterMin !== null && (diameter === null || diameter < diameterMin)) return false;
    if (diameterMax !== null && (diameter === null || diameter > diameterMax)) return false;
    if (query && !row.search.includes(query)) return false;
    return true;
  });

  if (state.selectedId && !state.filtered.some((row) => row.id === state.selectedId)) {
    state.selectedId = "";
  }
  pruneProfileSelection();
  pruneWearRateSelection();
  state.filtered = sortRowsByWearRate(state.filtered);

  renderSummary();
  renderTable();
  refreshProfileOptions();
  drawTimeline();
  drawProfile();
  drawWearRate();
  renderPrompt();
}

function getSelectedMetrics() {
  const selected = getSelectedValues(el.metricSelect).filter((metric) => METRICS.includes(metric));
  return selected.length ? selected : ["D"];
}

function matchesMetricRange(row, metricMin, metricMax) {
  if (metricMin === null && metricMax === null) return true;
  return state.selectedMetrics.some((metric) => {
    const value = row.metrics?.[metric];
    if (value === null || value === undefined) return false;
    if (metricMin !== null && value < metricMin) return false;
    if (metricMax !== null && value > metricMax) return false;
    return true;
  });
}

function matchesSelectedYears(row) {
  if (!state.selectedYears.size) return true;
  const year = yearOf(row.date);
  return year ? state.selectedYears.has(year) : false;
}

function matchesSelectedDate(row, selectedDates) {
  if (!selectedDates.size) return true;
  return selectedDates.has(String(row.date || ""));
}

function matchesSeriesReference(row) {
  const series = getSelectedValues(el.seriesFilter);
  const reference = getSelectedValues(el.referenceFilter);
  const mode = el.seriesReferenceMode.value;

  if (!series.length && !reference.length) return true;
  if (series.length && !reference.length) return matchesAny(row.series, series);
  if (!series.length && reference.length) return matchesAny(row.reference, reference);

  const seriesMatch = matchesAny(row.series, series);
  const referenceMatch = matchesAny(row.reference, reference);
  return mode === "or" ? seriesMatch || referenceMatch : seriesMatch && referenceMatch;
}

function matchesAny(value, selectedValues) {
  if (!selectedValues.length) return true;
  return selectedValues.includes(String(value ?? ""));
}

function getSelectedValues(select) {
  return Array.from(select.selectedOptions || [])
    .map((option) => option.value)
    .filter((value) => value !== "");
}

function setMultiSelectValues(select, values) {
  const selected = new Set(values);
  Array.from(select.options).forEach((option) => {
    option.selected = selected.has(option.value);
  });
}

function parseFilterNumber(value) {
  if (value === "") return null;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function renderSummary() {
  const dates = state.filtered.map((row) => row.date).filter(Boolean).sort();
  const duplicateCount = getDuplicateGroups(state.rows).reduce((total, group) => total + group.length - 1, 0);
  const visibleRows = getVisibleTableRows();
  el.totalCount.textContent = state.rows.length.toLocaleString("pt-BR");
  el.filteredCount.textContent = visibleRows.length.toLocaleString("pt-BR");
  el.alertCount.textContent = visibleRows.filter((row) => row.status !== "ok").length.toLocaleString("pt-BR");
  el.periodText.textContent = dates.length ? `${formatDate(dates[0])} - ${formatDate(dates[dates.length - 1])}` : "-";
  el.duplicateCount.textContent = duplicateCount.toLocaleString("pt-BR");
}

function renderTable() {
  const rows = sortMeasurementsRows(getVisibleTableRows()).slice(0, 500);
  const metrics = state.selectedMetrics.length ? state.selectedMetrics : ["D"];
  renderMeasurementsHead(metrics);
  el.measurementsBody.innerHTML = rows.map((row) => {
    const m = row.metrics;
    return `<tr data-id="${escapeHtml(row.id)}" class="${row.id === state.selectedId ? "selected" : ""}">
      <td><span class="badge ${row.status}">${statusLabel(row.status)}</span></td>
      <td>${formatDate(row.date)}</td>
      <td>${escapeHtml(row.time)}</td>
      <td>${escapeHtml(row.series)}</td>
      <td>${escapeHtml(row.number)}</td>
      <td>${escapeHtml(row.axle)}</td>
      <td>${escapeHtml(row.wheelno)}</td>
      <td>${escapeHtml(row.side)}</td>
      <td>${escapeHtml(row.reference)}</td>
      ${metrics.map((metric) => renderMetricCell(row, metric)).join("")}
    </tr>`;
  }).join("");

  el.measurementsBody.querySelectorAll("tr").forEach((tr) => {
    tr.addEventListener("click", () => selectMeasurement(tr.dataset.id));
  });
  bindMeasurementsHeaderSort();
  updateMeasurementsSortIndicators();
}

function renderMetricCell(row, metric) {
  const value = row.metrics?.[metric];
  const title = metricSourceDescription(row, metric);
  const calculated = Boolean(title);
  return `
    <td>
      <span>${fmt(value)}</span>
      ${calculated ? `<span class="metric-source calculated" title="${escapeHtml(title)}">calc</span>` : ""}
    </td>
  `;
}

function metricSourceDescription(row, metric) {
  if (row.metricSources?.[metric] !== "calculated") return "";
  const details = row.calculatedMetrics?.[metric];
  return `Valor calculado por referencia do perfil (${details?.source || "perfil"}). Metodo: ${details?.method || "referencia"}.`;
}

function renderMeasurementsHead(metrics) {
  if (!el.measurementsHead) return;
  el.measurementsHead.innerHTML = `
    <th data-measurements-sort="status" aria-sort="none">Status</th>
    <th data-measurements-sort="date" aria-sort="none">Data</th>
    <th data-measurements-sort="time" aria-sort="none">Hora</th>
    <th data-measurements-sort="series" aria-sort="none">Serie</th>
    <th data-measurements-sort="number" aria-sort="none">Numero</th>
    <th data-measurements-sort="axle" aria-sort="none">Eixo</th>
    <th data-measurements-sort="wheelno" aria-sort="none">Roda</th>
    <th data-measurements-sort="side" aria-sort="none">Lado</th>
    <th data-measurements-sort="reference" aria-sort="none">Ref.</th>
    ${metrics.map((metric) => `<th data-measurements-sort="metric:${escapeHtml(metric)}" aria-sort="none" title="${escapeHtml(metricLabel(metric))}">${escapeHtml(metric)}</th>`).join("")}
  `;
}

function bindMeasurementsHeaderSort() {
  if (!el.measurementsHead) return;
  el.measurementsHead.querySelectorAll("[data-measurements-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.measurementsSort;
      state.measurementsSort = {
        field,
        direction: nextSortDirection(state.measurementsSort, field),
      };
      renderSummary();
      renderTable();
    });
  });
}

function updateMeasurementsSortIndicators() {
  if (!el.measurementsHead) return;
  el.measurementsHead.querySelectorAll("[data-measurements-sort]").forEach((th) => {
    const active = th.dataset.measurementsSort === state.measurementsSort.field && state.measurementsSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.measurementsSort.direction) : "none");
  });
}

function sortMeasurementsRows(rows) {
  const { field, direction } = state.measurementsSort;
  if (!field || !direction) return rows;
  const multiplier = direction === "desc" ? -1 : 1;
  return rows.slice().sort((a, b) => compareMeasurementRows(a, b, field) * multiplier || sortByDateTime(a, b));
}

function compareMeasurementRows(a, b, field) {
  if (field.startsWith("metric:")) {
    return compareNullableNumbers(a.metrics?.[field.slice(7)], b.metrics?.[field.slice(7)]);
  }

  if (field === "date") return toDateValue(a.date) - toDateValue(b.date);
  if (field === "time") return String(a.time || "").localeCompare(String(b.time || ""));
  if (field === "status") return statusSortValue(a.status) - statusSortValue(b.status);

  return String(a[field] || "").localeCompare(String(b[field] || ""), "pt-BR", { numeric: true });
}

function compareNullableNumbers(a, b) {
  const aValue = Number(a);
  const bValue = Number(b);
  if (!Number.isFinite(aValue) && !Number.isFinite(bValue)) return 0;
  if (!Number.isFinite(aValue)) return 1;
  if (!Number.isFinite(bValue)) return -1;
  return aValue - bValue;
}

function statusSortValue(status) {
  return { bad: 0, warn: 1, ok: 2 }[status] ?? 3;
}

function getVisibleTableRows() {
  const selectedIds = state.selectedWearRateIds;
  const rows = selectedIds.size ? state.filtered.filter((row) => selectedIds.has(row.id)) : state.filtered.slice();
  return sortRowsByWearRate(rows);
}

// A ordenacao por taxa usa o ponto de taxa calculado do ultimo periodo de cada medicao.
function sortRowsByWearRate(rows) {
  const direction = el.wearRateSort?.value || "";
  if (!direction) return rows;
  const pointByRow = getWearRatePointByRowId(state.filtered, state.selectedMetric);
  const multiplier = direction === "asc" ? 1 : -1;

  return rows.slice().sort((a, b) => {
    const aPoint = pointByRow.get(a.id);
    const bPoint = pointByRow.get(b.id);
    if (!aPoint && !bPoint) return sortByDateTime(a, b);
    if (!aPoint) return 1;
    if (!bPoint) return -1;
    return compareWearRatePoints(aPoint, bPoint, getWearRateSortField()) * multiplier || sortByDateTime(a, b);
  });
}

function getWearRatePointByRowId(rows, metric) {
  return calculateWearRatePoints(rows, metric, { preserveSort: true }).reduce((acc, point) => {
    acc.set(point.row.id, point);
    return acc;
  }, new Map());
}

function refreshProfileOptions() {
  const rows = state.filtered.slice(0, 200);
  pruneProfileSelection(rows);
  el.profileSelect.innerHTML = rows.map((row) => {
    const label = `${row.date} ${row.time} | ${row.series} | eixo ${row.axle || "-"} | roda ${row.wheelno || "-"} | lado ${row.side || "-"}`;
    return `<option value="${escapeHtml(row.id)}">${escapeHtml(label)}</option>`;
  }).join("");
  setProfileSelectValues(state.selectedProfileIds);
}

function pruneProfileSelection(rows = state.filtered) {
  const availableIds = new Set(rows.map((row) => row.id));
  state.selectedProfileIds = state.selectedProfileIds.filter((id) => availableIds.has(id));
  if (state.selectedId && !availableIds.has(state.selectedId)) {
    state.selectedId = "";
  }
}

function drawTimeline() {
  el.timelineLabel.textContent = metricLabel(state.selectedMetric);
  const points = state.filtered
    .map((row) => ({ row, value: row.metrics[state.selectedMetric], date: new Date(`${row.date}T${row.time || "00:00:00"}`).getTime() }))
    .filter((point) => point.value !== null && Number.isFinite(point.date))
    .sort((a, b) => a.date - b.date);
  const selectedIndex = state.selectedId ? points.findIndex((p) => p.row.id === state.selectedId) : -1;
  const metadata = points.map((p) => ({
    id: p.row.id,
    title: `${state.selectedMetric}: ${fmt(p.value)}`,
    lines: [
      `${formatShortDate(p.row.date)} ${p.row.time}`,
      `${p.row.series} | Numero ${p.row.number || "-"} | ${p.row.reference}`,
      `Eixo ${p.row.axle || "-"} | Roda ${p.row.wheelno || "-"} | Lado ${p.row.side || "-"}`,
      metricSourceDescription(p.row, state.selectedMetric) || "",
    ].filter(Boolean),
    xLabel: formatShortDate(p.row.date),
    lineKey: chartGroupKey(p.row),
    lineLabel: chartGroupLabel(p.row),
  }));
  state.chartPoints.timeline = drawLineChart(
    el.timelineCanvas,
    points.map((p) => p.date),
    points.map((p) => p.value),
    metricLabel(state.selectedMetric),
    selectedIndex,
    metadata,
    {
      limitLines: getVisibleLimitLines(state.selectedMetric),
    }
  );
  renderTimelineLegend(state.chartPoints.timeline);
  renderLimitInfo(state.selectedMetric);
}

function drawWearRate() {
  const metric = state.selectedMetric;
  const points = calculateWearRatePoints(state.filtered, metric);
  el.wearRateLabel.textContent = `${metricLabel(metric)} - data crescente`;
  renderWearRateBase(points, metric);
  state.chartPoints.wearRate = drawLineChart(
    el.wearRateCanvas,
    points.map((point) => point.date),
    points.map((point) => point.rate),
    `Taxa de desgaste ${metric}`,
    -1,
    points.map((point) => ({
      id: point.row.id,
      title: `${metric}: ${fmt(point.rate)} ${metricUnit(metric)}/dia`,
      lines: [
        `${formatShortDate(point.previous.date)} ${point.previous.time} -> ${formatShortDate(point.row.date)} ${point.row.time}`,
        `${point.row.series} | Numero ${point.row.number || "-"} | ${point.row.reference}`,
        `Eixo ${point.row.axle || "-"} | Roda ${point.row.wheelno || "-"} | Lado ${point.row.side || "-"}`,
        `Valor anterior: ${fmt(point.previousValue)} ${metricUnit(metric)}`,
        `Valor atual: ${fmt(point.currentValue)} ${metricUnit(metric)}`,
        `Periodo: ${fmt(point.days)} dias`,
        `Media do produto: ${fmt(point.averageRate)} ${metricUnit(metric)}/dia`,
        metricSourceDescription(point.previous, metric) ? `Anterior: ${metricSourceDescription(point.previous, metric)}` : "",
        metricSourceDescription(point.row, metric) ? `Atual: ${metricSourceDescription(point.row, metric)}` : "",
      ].filter(Boolean),
      xLabel: formatShortDate(point.row.date),
      lineKey: chartGroupKey(point.row),
      selected: state.selectedWearRateIds.has(point.row.id),
    }))
  );
}

function calculateWearRatePoints(rows, metric, options = {}) {
  const groups = new Map();
  rows.forEach((row) => {
    const value = row.metrics?.[metric];
    const timestamp = toTimestamp(row);
    if (value === null || !Number.isFinite(timestamp)) return;
    const key = componentKey(row);
    const group = groups.get(key) || [];
    group.push({ row, value, timestamp });
    groups.set(key, group);
  });

  const points = [];
  groups.forEach((group) => {
    group.sort((a, b) => a.timestamp - b.timestamp);
    for (let index = 1; index < group.length; index += 1) {
      const previous = group[index - 1];
      const current = group[index];
      const days = (current.timestamp - previous.timestamp) / 86400000;
      if (days <= 0) continue;
      if (current.value > previous.value) continue;
      const wear = previous.value - current.value;
      if (wear <= 0) continue;
      points.push({
        row: current.row,
        previous: previous.row,
        date: current.timestamp,
        previousValue: previous.value,
        currentValue: current.value,
        days,
        wear,
        rate: wear / days,
      });
    }
  });

  enrichWearRateAverages(points);
  return options.preserveSort ? sortWearRatePoints(points, "") : sortWearRatePoints(points, el.wearRateSort?.value || "");
}

function enrichWearRateAverages(points) {
  const averages = new Map(calculateWearRateProductAverages(points).map((item) => [productKey(item), item]));
  points.forEach((point) => {
    const average = averages.get(productKey(point.row));
    point.averageRate = average?.averageRate ?? null;
    point.averageCount = average?.count ?? 0;
  });
}

function renderWearRateBase(points, metric) {
  if (!el.wearRateBody) return;
  const rows = points
    .filter((point) => isNonZeroNumber(point.rate))
    .sort(sortWearRateBase)
    .slice(0, 160);
  renderWearRateAverageBase(points, metric);

  if (!rows.length) {
    el.wearRateBody.innerHTML = `<tr><td colspan="9">Sem taxas diferentes de zero para os filtros atuais.</td></tr>`;
    updateRateSortIndicators();
    return;
  }

  el.wearRateBody.innerHTML = rows.map((point) => `
    <tr data-id="${escapeHtml(point.row.id)}" class="${state.selectedWearRateIds.has(point.row.id) ? "selected" : ""}">
      <td>${escapeHtml(point.row.number || "-")}</td>
      <td>${escapeHtml(point.row.axle || "-")}</td>
      <td>${escapeHtml(point.row.wheelno || "-")}</td>
      <td>${escapeHtml(point.row.side || "-")}</td>
      <td>${formatShortDate(point.previous.date)} - ${formatShortDate(point.row.date)}<small>${fmt(point.days)} dias</small></td>
      <td>${fmt(point.previousValue)} ${metricUnit(metric)}</td>
      <td>${fmt(point.currentValue)} ${metricUnit(metric)}</td>
      <td>${fmt(point.wear)} ${metricUnit(metric)}</td>
      <td><strong>${fmt(point.rate)}</strong> ${metricUnit(metric)}/dia</td>
    </tr>
  `).join("");

  el.wearRateBody.querySelectorAll("tr[data-id]").forEach((tr) => {
    tr.addEventListener("click", () => selectMeasurement(tr.dataset.id));
  });
  updateRateSortIndicators();
}

function renderWearRateAverageBase(points, metric) {
  if (!el.wearRateAverageBody) return;
  const rows = calculateWearRateProductAverages(points)
    .sort(sortWearRateAverageBase)
    .slice(0, 160);

  if (!rows.length) {
    el.wearRateAverageBody.innerHTML = `<tr><td colspan="10">Sem medias calculadas para os filtros atuais.</td></tr>`;
    updateRateSortIndicators();
    return;
  }

  el.wearRateAverageBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.number || "-")}</td>
      <td>${escapeHtml(row.axle || "-")}</td>
      <td>${escapeHtml(row.wheelno || "-")}</td>
      <td>${escapeHtml(row.side || "-")}</td>
      <td>${escapeHtml(row.series || "-")}</td>
      <td>${escapeHtml(row.reference || "-")}</td>
      <td>${formatDate(row.startDate)} - ${formatDate(row.endDate)}<small>${fmt(row.days)} dias</small></td>
      <td>${row.count}</td>
      <td>${fmt(row.totalWear)} ${metricUnit(metric)}</td>
      <td><strong>${fmt(row.averageRate)}</strong> ${metricUnit(metric)}/dia</td>
    </tr>
  `).join("");
  updateRateSortIndicators();
}

function calculateWearRateProductAverages(points) {
  const groups = new Map();
  points.filter((point) => isNonZeroNumber(point.rate)).forEach((point) => {
    const key = productKey(point.row);
    const group = groups.get(key) || [];
    group.push(point);
    groups.set(key, group);
  });

  return Array.from(groups.values()).map((group) => {
    const first = group[0];
    const startPoint = group.reduce((earliest, point) => toTimestamp(point.previous) < toTimestamp(earliest.previous) ? point : earliest, first);
    const endPoint = group.reduce((latest, point) => point.date > latest.date ? point : latest, first);
    const start = toTimestamp(startPoint.previous);
    const end = endPoint.date;
    const days = (end - start) / 86400000;
    const totalWear = group.reduce((sum, point) => sum + point.wear, 0);
    return {
      number: first.row.number || "(sem numero)",
      axle: first.row.axle || "",
      wheelno: first.row.wheelno || "",
      side: first.row.side || "",
      series: distinctText(group.map((point) => point.row.series)),
      reference: distinctText(group.map((point) => point.row.reference)),
      startDate: startPoint.previous.date,
      endDate: endPoint.row.date,
      days,
      count: group.length,
      totalWear,
      averageRate: days > 0 ? totalWear / days : null,
    };
  }).filter((row) => isNonZeroNumber(row.averageRate));
}

function productKey(row) {
  return [
    normalizedText(row?.number) || "sem-numero",
    normalizedText(row?.axle) || "sem-eixo",
    normalizedText(row?.wheelno) || "sem-roda",
    normalizedText(row?.side) || "sem-lado",
  ].join("::");
}

function distinctText(values) {
  const unique = Array.from(new Set(values.filter(Boolean)));
  if (!unique.length) return "";
  if (unique.length === 1) return unique[0];
  return `${unique.length} valores`;
}

function sortWearRateBase(a, b) {
  const direction = state.wearRateTableSort.direction || el.wearRateSort?.value || "";
  if (direction) {
    const multiplier = direction === "asc" ? 1 : -1;
    const field = state.wearRateTableSort.field || getWearRateSortField();
    return compareWearRatePoints(a, b, field) * multiplier || a.date - b.date;
  }

  const numberDiff = String(a.row.number || "").localeCompare(String(b.row.number || ""), "pt-BR", { numeric: true });
  if (numberDiff !== 0) return numberDiff;

  const axleDiff = String(a.row.axle || "").localeCompare(String(b.row.axle || ""), "pt-BR", { numeric: true });
  if (axleDiff !== 0) return axleDiff;

  return a.date - b.date;
}

function sortWearRateAverageBase(a, b) {
  const { field, direction } = state.wearRateAverageSort;
  const multiplier = direction === "desc" ? -1 : 1;
  const result = compareWearRateAverageRows(a, b, field);
  return result * multiplier || compareWearRateAverageRows(a, b, "number");
}

function compareWearRateAverageRows(a, b, field) {
  if (["number", "axle", "wheelno", "side", "series", "reference"].includes(field)) {
    return String(a[field] || "").localeCompare(String(b[field] || ""), "pt-BR", { numeric: true });
  }

  if (field === "period") {
    return toDateValue(a.startDate) - toDateValue(b.startDate) || toDateValue(a.endDate) - toDateValue(b.endDate);
  }

  const aValue = Number(a[field]);
  const bValue = Number(b[field]);
  if (!Number.isFinite(aValue) && !Number.isFinite(bValue)) return 0;
  if (!Number.isFinite(aValue)) return 1;
  if (!Number.isFinite(bValue)) return -1;
  return aValue - bValue;
}

function bindWearRateHeaderSort() {
  document.querySelectorAll("[data-rate-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.rateSort;
      const direction = nextSortDirection(state.wearRateTableSort, field);
      state.wearRateTableSort = { field, direction };
      syncWearRateSortControls(field, direction);
      drawWearRate();
    });
  });

  document.querySelectorAll("[data-rate-average-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.rateAverageSort;
      state.wearRateAverageSort = {
        field,
        direction: nextSortDirection(state.wearRateAverageSort, field),
      };
      drawWearRate();
    });
  });
  updateRateSortIndicators();
}

function handleWearRateSortControlChange() {
  state.wearRateTableSort = {
    field: el.wearRateSortField?.value || "",
    direction: el.wearRateSort?.value || "",
  };
  applyFilters();
}

function nextSortDirection(current, field) {
  if (current.field !== field) return "asc";
  return current.direction === "asc" ? "desc" : "asc";
}

function syncWearRateSortControls(field, direction) {
  if (el.wearRateSortField && Array.from(el.wearRateSortField.options).some((option) => option.value === field)) {
    el.wearRateSortField.value = field;
  }
  if (el.wearRateSort) {
    el.wearRateSort.value = direction;
  }
}

function updateRateSortIndicators() {
  document.querySelectorAll("[data-rate-sort]").forEach((th) => {
    const active = th.dataset.rateSort === state.wearRateTableSort.field && state.wearRateTableSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.wearRateTableSort.direction) : "none");
  });

  document.querySelectorAll("[data-rate-average-sort]").forEach((th) => {
    const active = th.dataset.rateAverageSort === state.wearRateAverageSort.field && state.wearRateAverageSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.wearRateAverageSort.direction) : "none");
  });
}

function sortAriaValue(direction) {
  return direction === "desc" ? "descending" : "ascending";
}

function sortWearRatePoints(points, direction = "") {
  if (direction) {
    const multiplier = direction === "asc" ? 1 : -1;
    const field = getWearRateSortField();
    return points.sort((a, b) => compareWearRatePoints(a, b, field) * multiplier || a.date - b.date);
  }

  return points.sort((a, b) => {
    const dateDiff = a.date - b.date;
    if (dateDiff !== 0) return dateDiff;
    return a.rate - b.rate;
  });
}

function getWearRateSortField() {
  return el.wearRateSortField?.value || "rate";
}

function compareWearRatePoints(a, b, field) {
  if (["number", "axle", "wheelno", "side"].includes(field)) {
    return String(a.row?.[field] || "").localeCompare(String(b.row?.[field] || ""), "pt-BR", { numeric: true });
  }

  const aValue = wearRateSortValue(a, field);
  const bValue = wearRateSortValue(b, field);
  if (aValue === null && bValue === null) return 0;
  if (aValue === null) return 1;
  if (bValue === null) return -1;
  return aValue - bValue;
}

function wearRateSortValue(point, field) {
  const value = {
    rate: point.rate,
    averageRate: point.averageRate,
    date: point.date,
    wear: point.wear,
    days: point.days,
    previousValue: point.previousValue,
    currentValue: point.currentValue,
  }[field];
  return Number.isFinite(Number(value)) ? Number(value) : null;
}

function chartGroupKey(row) {
  return [
    normalizedText(row.number) || "sem-numero",
    normalizedText(row.axle) || "sem-eixo",
  ].join("::");
}

function chartGroupLabel(row) {
  return `Numero ${row.number || "-"} / Eixo ${row.axle || "-"}`;
}

function componentKey(row) {
  return [
    normalizedText(row.series),
    normalizedText(row.number),
    normalizedText(row.axle),
    normalizedText(row.wheelpair),
    normalizedText(row.wheelno),
    normalizedText(row.side),
    normalizedText(row.reference),
  ].join("::");
}

function toTimestamp(row) {
  return new Date(`${row.date}T${row.time || "00:00:00"}`).getTime();
}

function toDateValue(value) {
  const timestamp = new Date(`${value || ""}T00:00:00`).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

function metricUnit(metric) {
  return METRIC_INFO[metric]?.unit || "un";
}

function drawProfile() {
  const profileRows = getSelectedProfileRows();
  updateSelectedInfo(profileRows);
  renderProfileAreaInfoFormatted(profileRows);

  if (!profileRows.length) {
    state.chartPoints.profile = drawLineChart(el.profileCanvas, [], [], "Perfil YStr");
    return;
  }

  state.chartPoints.profile = drawMultiProfileChart(el.profileCanvas, profileRows);
}

function drawLineChart(canvas, xs, ys, label, selectedIndex = -1, metadata = [], options = {}) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fbfcfd";
  ctx.fillRect(0, 0, width, height);

  const data = xs
    .map((x, index) => ({
      x,
      y: ys[index],
      metadata: metadata[index] || {},
      originalIndex: index,
    }))
    .filter((point) => Number.isFinite(point.x) && isNonZeroNumber(point.y));

  if (!data.length) {
    ctx.fillStyle = CHART_TEXT_COLOR;
    ctx.font = "16px Segoe UI";
    ctx.fillText("Sem dados diferentes de zero", 30, 44);
    return [];
  }

  const chartXs = data.map((point) => point.x);
  const limitLines = options.limitLines || [];
  const chartYs = data.map((point) => point.y).concat(limitLines.map((line) => line.value));
  const pad = { left: 58, right: 18, top: 28, bottom: 86 };
  const minX = Math.min(...chartXs);
  const maxX = Math.max(...chartXs);
  const scaleY = getValueScale(chartYs);
  const minY = scaleY.min;
  const maxY = scaleY.max;
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const sx = (x) => pad.left + ((x - minX) / rangeX) * (width - pad.left - pad.right);
  const sy = (y) => height - pad.bottom - ((y - minY) / rangeY) * (height - pad.top - pad.bottom);
  const hoverPoints = data.map((point) => ({
    x: sx(point.x),
    y: sy(point.y),
    value: point.y,
    id: point.metadata.id || "",
    xLabel: point.metadata.xLabel || "",
    title: point.metadata.title || `${label}: ${fmt(point.y)}`,
    lines: point.metadata.lines || [`Valor: ${fmt(point.y)}`],
    lineKey: point.metadata.lineKey || "default",
    lineLabel: point.metadata.lineLabel || "",
    selected: Boolean(point.metadata.selected),
    originalIndex: point.originalIndex,
  }));
  const lineGroups = groupChartPoints(hoverPoints);

  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "12px Segoe UI";
  ctx.fillText(`${label} min ${fmt(minY)} max ${fmt(maxY)}`, pad.left, 16);
  ctx.fillText(fmt(minY), 8, height - pad.bottom);
  ctx.fillText(fmt(maxY), 8, pad.top + 6);
  drawLimitLines(ctx, limitLines, sy, width, pad);
  drawXAxisLabels(ctx, hoverPoints, width, height, pad);

  lineGroups.forEach((group, index) => {
    ctx.strokeStyle = CHART_LINE_COLORS[index % CHART_LINE_COLORS.length];
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    group.points.forEach((point, pointIndex) => {
      if (pointIndex === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
  });

  if (data.length < 220) {
    lineGroups.forEach((group, index) => {
      ctx.fillStyle = CHART_LINE_COLORS[index % CHART_LINE_COLORS.length];
      group.points.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    });
  }

  if (shouldShowChartValues(hoverPoints.length)) {
    drawPointValueLabels(ctx, hoverPoints);
  }
  drawSelectedChartPoints(ctx, hoverPoints);

  const selectedPoint = data.find((point) => point.originalIndex === selectedIndex);
  if (selectedPoint) {
    const px = sx(selectedPoint.x);
    const py = sy(selectedPoint.y);
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return hoverPoints;
}

function groupChartPoints(points) {
  const groups = new Map();
  points.forEach((point) => {
    const key = point.lineKey || "default";
    if (!groups.has(key)) groups.set(key, { label: point.lineLabel || key, points: [] });
    groups.get(key).points.push(point);
  });
  groups.forEach((group) => group.points.sort((a, b) => a.x - b.x));
  return Array.from(groups.entries()).map(([key, group]) => ({ key, label: group.label, points: group.points }));
}

function drawSelectedChartPoints(ctx, points) {
  const selected = points.filter((point) => point.selected);
  if (!selected.length) return;

  ctx.save();
  selected.forEach((point) => {
    ctx.strokeStyle = "#f97316";
    ctx.fillStyle = "rgba(249, 115, 22, 0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function renderTimelineLegend(points) {
  if (!el.timelineLegend) return;
  const groups = groupChartPoints(points).filter((group) => group.label);
  const shouldShow = Boolean(el.showTimelineLegend?.checked) && groups.length;
  el.timelineLegend.hidden = !shouldShow;
  if (!shouldShow) {
    el.timelineLegend.innerHTML = "";
    return;
  }

  el.timelineLegend.innerHTML = groups.map((group, index) => `
    <span class="timeline-legend-item">
      <i style="background:${CHART_LINE_COLORS[index % CHART_LINE_COLORS.length]}"></i>
      ${escapeHtml(group.label)}
    </span>
  `).join("");
}

function getVisibleLimitLines(metric) {
  if (!el.showLimitLines?.checked) return [];
  return (TECHNICAL_LIMITS[metric]?.lines || []).filter((line) => Number.isFinite(Number(line.value)));
}

function drawLimitLines(ctx, lines, sy, width, pad) {
  if (!lines.length) return;
  ctx.save();
  ctx.font = "10px Segoe UI";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  lines.forEach((line) => {
    const y = sy(Number(line.value));
    ctx.strokeStyle = limitColor(line.level);
    ctx.fillStyle = limitColor(line.level);
    ctx.lineWidth = 1.4;
    ctx.setLineDash(line.level === "nominal" ? [2, 4] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText(line.label, width - pad.right - 4, y - 3);
  });
  ctx.restore();
}

function renderLimitInfo(metric) {
  if (!el.limitInfo) return;
  const enabled = Boolean(el.showLimitLines?.checked);
  const limit = TECHNICAL_LIMITS[metric] || null;
  el.limitInfo.hidden = !enabled;
  if (!enabled) {
    el.limitInfo.innerHTML = "";
    return;
  }

  if (!limit || !limit.lines?.length) {
    el.limitInfo.innerHTML = `<strong>${escapeHtml(metricLabel(metric))}</strong><span>${escapeHtml(limit?.note || "Limite normativo não cadastrado para esta métrica")}</span>`;
    return;
  }

  el.limitInfo.innerHTML = `
    <strong>${escapeHtml(metricLabel(metric))}</strong>
    <div class="limit-list">
      ${(limit.legend || []).map((item, index) => `
        <span class="limit-item">
          <i class="limit-swatch" style="background:${limitColor(index === 0 ? "normal" : index === 1 ? "attention" : "critical")}"></i>
          ${escapeHtml(item)}
        </span>
      `).join("")}
    </div>
  `;
}

function limitColor(level) {
  return {
    nominal: "#2563eb",
    normal: "#15803d",
    attention: "#b45309",
    critical: "#b91c1c",
  }[level] || CHART_TEXT_COLOR;
}

function shouldShowChartValues(pointCount) {
  return Boolean(el.showChartValues?.checked) && pointCount <= 80;
}

function drawPointValueLabels(ctx, points) {
  ctx.save();
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  points.forEach((point) => {
    drawLabelBubble(ctx, fmt(point.value), point.x, point.y - 7);
  });
  ctx.restore();
}

function drawLabelBubble(ctx, text, x, y) {
  const width = ctx.measureText(text).width + 8;
  const height = 16;
  const safeX = Math.min(ctx.canvas.width - width / 2 - 2, Math.max(width / 2 + 2, x));
  const safeY = Math.min(ctx.canvas.height - 2, Math.max(height + 2, y));
  const left = safeX - width / 2;
  const top = safeY - height;
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.strokeRect(left, top, width, height);
  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.fillText(text, safeX, safeY - 3);
}

function drawXAxisLabels(ctx, points, width, height, pad) {
  const labeledPoints = points.filter((point) => point.xLabel).sort((a, b) => a.x - b.x);
  if (!labeledPoints.length) return;

  const maxLabels = Math.min(6, labeledPoints.length);
  const step = Math.max(1, Math.ceil(labeledPoints.length / maxLabels));
  const labels = labeledPoints.filter((_, index) => index % step === 0);
  const last = labeledPoints[labeledPoints.length - 1];
  if (labels[labels.length - 1] !== last) labels.push(last);

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  labels.forEach((point) => {
    const x = Math.min(width - pad.right - 18, Math.max(pad.left + 18, point.x));
    ctx.save();
    ctx.translate(x, height - 12);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(point.xLabel, 0, 0);
    ctx.restore();
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawMultiProfileChart(canvas, rows) {
  const series = rows
    .map((row, seriesIndex) => ({
      row,
      color: profileColor(seriesIndex),
      points: (row.profile?.y || [])
        .map((value, index) => ({ value, originalIndex: index }))
        .filter((point) => isNonZeroNumber(point.value)),
    }))
    .filter((item) => item.points.length);

  if (!series.length) {
    return drawLineChart(canvas, [], [], "Perfil YStr");
  }

  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fbfcfd";
  ctx.fillRect(0, 0, width, height);

  const pad = { left: 58, right: 18, top: 24, bottom: 42 };
  const maxLen = Math.max(...series.map((item) => item.points.length));
  const allY = series.flatMap((item) => item.points.map((point) => point.value));
  const minX = 0;
  const maxX = Math.max(1, maxLen - 1);
  const scaleY = getValueScale(allY);
  const minY = scaleY.min;
  const maxY = scaleY.max;
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const sx = (x) => pad.left + ((x - minX) / rangeX) * (width - pad.left - pad.right);
  const sy = (y) => height - pad.bottom - ((y - minY) / rangeY) * (height - pad.top - pad.bottom);
  const hoverPoints = [];

  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "12px Segoe UI";
  ctx.fillText(`Perfil YStr min ${fmt(minY)} max ${fmt(maxY)}`, pad.left, 16);
  ctx.fillText(fmt(minY), 8, height - pad.bottom);
  ctx.fillText(fmt(maxY), 8, pad.top + 6);

  series.forEach((item) => {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = state.selectedProfileIds.includes(item.row.id) ? 2.8 : 1.8;
    ctx.beginPath();
    item.points.forEach((point, index) => {
      const value = point.value;
      const px = sx(index);
      const py = sy(value);
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      hoverPoints.push({
        x: px,
        y: py,
        value,
        id: item.row.id,
        title: `Perfil: ${fmt(value)}`,
        lines: [
          `Ponto ${point.originalIndex + 1}`,
          `${formatShortDate(item.row.date)} ${item.row.time}`,
          `${item.row.series} | eixo ${item.row.axle || "-"} | roda ${item.row.wheelno || "-"} | lado ${item.row.side || "-"}`,
        ],
      });
    });
    ctx.stroke();
  });

  series.slice(0, 5).forEach((item, index) => {
    const x = pad.left + index * 155;
    const y = height - 18;
    ctx.fillStyle = item.color;
    ctx.fillRect(x, y - 9, 18, 3);
    ctx.fillStyle = CHART_TEXT_COLOR;
    ctx.font = "11px Segoe UI";
    ctx.fillText(`${item.row.series} R${item.row.wheelno || "-"} L${item.row.side || "-"}`, x + 24, y - 4);
  });

  if (shouldShowChartValues(hoverPoints.length)) {
    drawPointValueLabels(ctx, hoverPoints);
  }

  return hoverPoints;
}

function profileColor(index) {
  return ["#0f766e", "#b45309", "#2563eb", "#be123c", "#7c3aed", "#15803d", "#a16207", "#0891b2"][index % 8];
}

function renderProfileAreaInfo(rows) {
  if (!el.profileAreaInfo) return;
  const enabled = Boolean(el.showProfileAreaDelta?.checked);
  el.profileAreaInfo.hidden = !enabled;
  if (!enabled) {
    el.profileAreaInfo.innerHTML = "";
    return;
  }

  if (rows.length < 2) {
    el.profileAreaInfo.innerHTML = `<strong>Diferença de área do perfil</strong><p>Selecione ao menos dois perfis. O primeiro perfil selecionado será usado como referência.</p>`;
    return;
  }

  const reference = rows[0];
  const comparisons = rows.slice(1).map((row) => calculateProfileAreaDifference(reference, row)).filter(Boolean);
  if (!comparisons.length) {
    el.profileAreaInfo.innerHTML = `<strong>Diferença de área do perfil</strong><p>Não há pontos suficientes ou passo XStep válido para calcular a área.</p>`;
    return;
  }

  el.profileAreaInfo.innerHTML = `
    <strong>Diferença de área do perfil</strong>
    <p>Referência: ${escapeHtml(profileAreaLabel(reference))}</p>
    <div class="profile-area-table-wrap">
      <table class="profile-area-table">
        <thead>
          <tr>
            <th>Comparado</th>
            <th>Área absoluta</th>
            <th>Área assinada</th>
            <th>Pontos</th>
            <th>Passo X</th>
          </tr>
        </thead>
        <tbody>
          ${comparisons.map((item) => `
            <tr>
              <td>${escapeHtml(profileAreaLabel(item.row))}</td>
              <td><strong>${fmt(item.absoluteArea)}</strong> ${item.unit}</td>
              <td>${fmt(item.signedArea)} ${item.unit}</td>
              <td>${item.points}</td>
              <td>${fmt(item.xStep)} ${item.xUnit}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProfileAreaInfoFormatted(rows) {
  if (!el.profileAreaInfo) return;
  const enabled = Boolean(el.showProfileAreaDelta?.checked);
  el.profileAreaInfo.hidden = !enabled;
  if (!enabled) {
    el.profileAreaInfo.innerHTML = "";
    return;
  }

  if (rows.length < 2) {
    el.profileAreaInfo.innerHTML = `<strong>Diferen&ccedil;a de &aacute;rea do perfil</strong><p>Selecione ao menos dois perfis. O primeiro perfil selecionado ser&aacute; usado como refer&ecirc;ncia.</p>`;
    return;
  }

  const reference = rows[0];
  const comparisons = rows.slice(1).map((row) => calculateProfileAreaDifference(reference, row)).filter(Boolean);
  if (!comparisons.length) {
    el.profileAreaInfo.innerHTML = `<strong>Diferen&ccedil;a de &aacute;rea do perfil</strong><p>N&atilde;o h&aacute; pontos suficientes ou passo XStep v&aacute;lido para calcular a &aacute;rea.</p>`;
    return;
  }

  el.profileAreaInfo.innerHTML = `
    <strong title="Área calculada pela diferença geométrica entre os perfis comparados.">Diferen&ccedil;a de &aacute;rea do perfil</strong>
    <p>Refer&ecirc;ncia: ${escapeHtml(profileAreaLabel(reference))}</p>
    <div class="profile-area-table-wrap">
      <table class="profile-area-table">
        <thead>
          <tr>
            <th>Comparado</th>
            <th>&Aacute;rea absoluta</th>
            <th>&Aacute;rea assinada</th>
            <th>Pontos</th>
            <th>Passo X</th>
            <th>Aviso</th>
          </tr>
        </thead>
        <tbody>
          ${comparisons.map((item) => renderProfileAreaRow(item)).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProfileAreaRow(item) {
  const absoluteArea = format_area(item.absoluteArea, item.rawUnit);
  const signedArea = format_area(item.signedArea, item.rawUnit);
  logProfileAreaDebug(item, absoluteArea, signedArea);

  return `
    <tr>
      <td>${escapeHtml(profileAreaLabel(item.row))}</td>
      <td><span>&Aacute;rea Absoluta:</span><strong title="Área calculada pela diferença geométrica entre os perfis comparados.">${absoluteArea.text}</strong></td>
      <td><span>&Aacute;rea Assinada:</span><strong title="Área calculada pela diferença geométrica entre os perfis comparados.">${signedArea.text}</strong></td>
      <td>${item.points}</td>
      <td>${formatProfileStep(item.xStep, item.rawUnit)}</td>
      <td>${absoluteArea.warning || signedArea.warning ? `<span class="area-warning">Poss&iacute;vel erro de unidade ou escala detectado.</span>` : ""}</td>
    </tr>
  `;
}

function formatProfileStep(step, rawUnit) {
  const value = Number(step);
  if (!Number.isFinite(value)) return "-";
  const converted = rawUnit === "um2" ? value / 1000 : value;
  return `${converted.toLocaleString("pt-BR", { maximumFractionDigits: 3 })} mm`;
}

function formatArea(area, forcedUnit = "") {
  const original = Number(area);
  if (!Number.isFinite(original)) {
    return { text: "-", original, converted: null, detectedUnit: forcedUnit || "unknown", warning: false };
  }

  const detectedUnit = forcedUnit || detectRawAreaUnit(original);
  const converted = detectedUnit === "um2" ? original / 1000000 : original;
  return {
    text: `${converted.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mm²`,
    original,
    converted,
    detectedUnit,
    warning: Math.abs(converted) > 50000,
  };
}

function format_area(area, forcedUnit = "") {
  return formatArea(area, forcedUnit);
}

function detectRawAreaUnit(area) {
  const value = Math.abs(Number(area));
  if (!Number.isFinite(value)) return "unknown";
  return value > 50000 ? "um2" : "mm2";
}

function logProfileAreaDebug(item, absoluteArea, signedArea) {
  console.debug("Diferenca de Area do Perfil", {
    comparado: profileAreaLabel(item.row),
    areaAbsolutaOriginal: absoluteArea.original,
    areaAbsolutaConvertida: absoluteArea.converted,
    areaAssinadaOriginal: signedArea.original,
    areaAssinadaConvertida: signedArea.converted,
    unidadeDetectada: absoluteArea.detectedUnit,
  });
}

function calculateProfileAreaDifference(reference, row) {
  const refY = reference.profile?.y || [];
  const rowY = row.profile?.y || [];
  const points = Math.min(refY.length, rowY.length);
  const xStep = profileXStep(reference, row);
  if (points < 2 || !Number.isFinite(xStep) || xStep <= 0) return null;

  let absoluteArea = 0;
  let signedArea = 0;
  for (let index = 1; index < points; index += 1) {
    const previousDelta = toFiniteNumber(reference.profile.y[index - 1]) - toFiniteNumber(row.profile.y[index - 1]);
    const currentDelta = toFiniteNumber(reference.profile.y[index]) - toFiniteNumber(row.profile.y[index]);
    if (!Number.isFinite(previousDelta) || !Number.isFinite(currentDelta)) continue;
    absoluteArea += ((Math.abs(previousDelta) + Math.abs(currentDelta)) / 2) * xStep;
    signedArea += ((previousDelta + currentDelta) / 2) * xStep;
  }

  return {
    row,
    absoluteArea,
    signedArea,
    points,
    xStep,
    rawUnit: profileAreaRawUnit(reference, row),
    unit: "mm²",
    xUnit: "mm",
  };
}

function profileAreaRawUnit(reference, row) {
  return profileCoordinateUnit(reference, row) === "um" ? "um2" : "mm2";
}

function profileCoordinateUnit(reference, row) {
  const values = [
    reference.profile?.xStep,
    row.profile?.xStep,
    ...(reference.profile?.y || []).slice(0, 20),
    ...(row.profile?.y || []).slice(0, 20),
  ].map((value) => Math.abs(toFiniteNumber(value))).filter(Number.isFinite);
  const maxValue = values.length ? Math.max(...values) : 0;
  return maxValue > 1000 ? "um" : "mm";
}

function profileXStep(reference, row) {
  const refStep = toFiniteNumber(reference.profile?.xStep);
  const rowStep = toFiniteNumber(row.profile?.xStep);
  if (refStep > 0 && rowStep > 0) return (refStep + rowStep) / 2;
  if (refStep > 0) return refStep;
  if (rowStep > 0) return rowStep;
  return 1;
}

function profileAreaLabel(row) {
  return `${row.series} | ${formatShortDate(row.date)} ${row.time || ""} | E${row.axle || "-"} R${row.wheelno || "-"} L${row.side || "-"}`;
}

function selectMeasurement(id) {
  state.selectedId = id || "";
  const selected = state.filtered.find((row) => row.id === state.selectedId);
  if (selected) {
    if (!state.selectedProfileIds.includes(selected.id)) {
      state.selectedProfileIds = [selected.id];
    }
    setProfileSelectValues(state.selectedProfileIds);
  }
  renderTable();
  drawTimeline();
  drawProfile();
  drawWearRate();
  renderPrompt();
}

function clearSelection() {
  state.selectedId = "";
  state.selectedProfileIds = [];
  setProfileSelectValues([]);
  renderTable();
  drawTimeline();
  drawProfile();
  drawWearRate();
  renderPrompt();
}

function handleProfileSelectionChange() {
  state.selectedProfileIds = getSelectedProfileIds();
  if (state.selectedProfileIds.length === 1) {
    state.selectedId = state.selectedProfileIds[0];
  } else if (!state.selectedProfileIds.includes(state.selectedId)) {
    state.selectedId = state.selectedProfileIds[state.selectedProfileIds.length - 1] || "";
  }
  renderTable();
  drawTimeline();
  drawWearRate();
  drawProfile();
  renderPrompt();
}

function getSelectedProfileIds() {
  return Array.from(el.profileSelect.selectedOptions).map((option) => option.value);
}

function setProfileSelectValues(ids) {
  const selected = new Set(ids);
  Array.from(el.profileSelect.options).forEach((option) => {
    option.selected = selected.has(option.value);
  });
}

function getSelectedProfileRows() {
  return state.selectedProfileIds
    .map((id) => state.filtered.find((row) => row.id === id))
    .filter(Boolean);
}

function updateSelectedInfo(rows) {
  if (!rows.length) {
    el.selectedInfo.textContent = "Nenhuma medicao selecionada";
    return;
  }
  if (rows.length > 1) {
    el.selectedInfo.textContent = `${rows.length} perfis selecionados`;
    return;
  }
  const row = rows[0];
  el.selectedInfo.textContent = `${row.series} | ${formatShortDate(row.date)} ${row.time} | E${row.axle || "-"} R${row.wheelno || "-"} L${row.side || "-"}`;
}

function handleChartHover(event, chartName) {
  const point = getNearestChartPoint(event, chartName, 14);
  if (!point) {
    hideChartTooltip();
    return;
  }

  showChartTooltip(event.clientX, event.clientY, point);
}

function handleTimelineClick(event) {
  const point = getNearestChartPoint(event, "timeline", 14);
  if (!point?.id) return;
  toggleProfileFromTimeline(point.id);
}

function toggleProfileFromTimeline(id) {
  const row = state.filtered.find((item) => item.id === id);
  if (!row) return;

  if (state.selectedProfileIds.includes(id)) {
    state.selectedProfileIds = state.selectedProfileIds.filter((profileId) => profileId !== id);
    if (state.selectedId === id) {
      state.selectedId = state.selectedProfileIds[state.selectedProfileIds.length - 1] || "";
    }
  } else {
    state.selectedProfileIds = [...state.selectedProfileIds, id];
    state.selectedId = id;
  }

  setProfileSelectValues(state.selectedProfileIds);
  renderTable();
  drawTimeline();
  drawProfile();
  drawWearRate();
  renderPrompt();
}

function handleWearRateClick(event) {
  const point = getNearestChartPoint(event, "wearRate", 14);
  if (!point?.id) return;
  if (state.selectedWearRateIds.has(point.id)) {
    state.selectedWearRateIds.delete(point.id);
  } else {
    state.selectedWearRateIds.add(point.id);
  }
  renderSummary();
  renderTable();
  drawWearRate();
}

// Selecionar pontos da taxa filtra apenas a tabela principal, mantendo o grafico completo.
function clearWearRateSelection() {
  state.selectedWearRateIds.clear();
  renderSummary();
  renderTable();
  drawWearRate();
}

function pruneWearRateSelection() {
  if (!state.selectedWearRateIds.size) return;
  const availableIds = new Set(state.filtered.map((row) => row.id));
  Array.from(state.selectedWearRateIds).forEach((id) => {
    if (!availableIds.has(id)) state.selectedWearRateIds.delete(id);
  });
}

function getNearestChartPoint(event, chartName, maxDistance) {
  const points = state.chartPoints[chartName] || [];
  if (!points.length) return null;

  const rect = event.currentTarget.getBoundingClientRect();
  const scaleX = event.currentTarget.width / rect.width;
  const scaleY = event.currentTarget.height / rect.height;
  const mouseX = (event.clientX - rect.left) * scaleX;
  const mouseY = (event.clientY - rect.top) * scaleY;
  const nearest = findNearestPoint(points, mouseX, mouseY);
  return nearest && nearest.distance <= maxDistance ? nearest.point : null;
}

function findNearestPoint(points, mouseX, mouseY) {
  return points.reduce((best, point) => {
    const distance = Math.hypot(point.x - mouseX, point.y - mouseY);
    if (!best || distance < best.distance) {
      return { point, distance };
    }
    return best;
  }, null);
}

function showChartTooltip(clientX, clientY, point) {
  el.chartTooltip.innerHTML = `<strong>${escapeHtml(point.title)}</strong>${point.lines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}`;
  el.chartTooltip.hidden = false;

  const offset = 14;
  const tooltipRect = el.chartTooltip.getBoundingClientRect();
  let left = clientX + offset;
  let top = clientY + offset;

  if (left + tooltipRect.width > window.innerWidth - 8) {
    left = clientX - tooltipRect.width - offset;
  }
  if (top + tooltipRect.height > window.innerHeight - 8) {
    top = clientY - tooltipRect.height - offset;
  }

  el.chartTooltip.style.left = `${Math.max(8, left)}px`;
  el.chartTooltip.style.top = `${Math.max(8, top)}px`;
}

function hideChartTooltip() {
  el.chartTooltip.hidden = true;
}

function renderPrompt() {
  const metric = state.selectedMetric;
  const summary = summarize(state.filtered, metric);
  const selected = state.filtered.find((row) => row.id === state.selectedId);
  const sample = state.filtered.slice(0, 20).map(toAiRecord);
  el.aiPrompt.value = [
    "Modelo sugerido: AI",
    "",
    "Tarefa: analise as medicoes de wheelset abaixo, identifique anomalias, tendencias de desgaste, diferencas por lado/eixo e prioridades de inspecao.",
    "",
    `Resumo filtrado: ${JSON.stringify(summary, null, 2)}`,
    "",
    `Medicao selecionada: ${selected ? JSON.stringify(toAiRecord(selected), null, 2) : "nenhuma"}`,
    "",
    "Amostra JSONL:",
    sample.map((record) => JSON.stringify(record)).join("\n"),
  ].join("\n");
}

function summarize(rows, metric) {
  const values = rows.map((row) => row.metrics[metric]).filter((value) => value !== null);
  const dates = rows.map((row) => row.date).filter(Boolean).sort();
  const info = METRIC_INFO[metric] || null;
  const calculatedCount = rows.filter((row) => row.metricSources?.[metric] === "calculated").length;
  return {
    total_registros: rows.length,
    periodo: dates.length ? { inicio: dates[0], fim: dates[dates.length - 1] } : null,
    metrica: metric,
    nome_tecnico_ingles: info?.en || null,
    nome_tecnico_portugues: info?.pt || null,
    aplicacao_tecnica: info?.application || null,
    unidade: info?.unit || null,
    minimo: values.length ? Math.min(...values) : null,
    media: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
    maximo: values.length ? Math.max(...values) : null,
    valores_calculados_por_referencia: calculatedCount,
    alertas: rows.filter((row) => row.status !== "ok").length,
    series: countBy(rows, "series"),
    lados: countBy(rows, "side"),
  };
}

function metricLabel(metric) {
  const info = METRIC_INFO[metric];
  if (!info) return metric;
  return `${metric} - ${info.pt}`;
}

function countBy(rows, field) {
  return rows.reduce((acc, row) => {
    const key = row[field] || "(vazio)";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function toAiRecord(row) {
  return {
    id: row.id,
    duplicateKey: row.duplicateKey || buildDuplicateKey(row),
    data: row.date,
    hora: row.time,
    serie: row.series,
    numero: row.number,
    eixo: row.axle,
    roda: row.wheelno,
    lado: row.side,
    referencia: row.reference,
    status: statusLabel(row.status),
    metricas: row.metrics,
    origem_metricas: row.metricSources || {},
    metricas_calculadas: row.calculatedMetrics || {},
    legenda_metricas: metricLegendForRow(row),
  };
}

function metricLegendForRow(row) {
  return Object.entries(METRIC_INFO).reduce((acc, [metric, info]) => {
    acc[metric] = {
      nome_tecnico_ingles: info.en,
      nome_tecnico_portugues: info.pt,
      aplicacao_tecnica: info.application,
      valor_medido: row.metrics?.[metric] ?? null,
      origem: row.metricSources?.[metric] || null,
      unidade: info.unit,
    };
    return acc;
  }, {});
}

function toJsonl(rows) {
  return rows.map((row) => JSON.stringify(toAiRecord(row))).join("\n");
}

function toCsv(rows) {
  const headers = ["id", "duplicateKey", "sourceFile", "date", "time", "series", "number", "axle", "wheelno", "side", "reference", "status", ...METRICS];
  const lines = rows.map((row) => headers.map((header) => {
    if (header === "duplicateKey") return csvCell(row.duplicateKey || buildDuplicateKey(row));
    return csvCell(METRICS.includes(header) ? row.metrics[header] : row[header]);
  }).join(","));
  return [headers.join(","), ...lines].join("\n");
}

function csvCell(value) {
  if (value === null || value === undefined) return "";
  const text = String(value).replaceAll('"', '""');
  return `"${text}"`;
}

function download(fileName, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function copyPrompt() {
  await navigator.clipboard.writeText(el.aiPrompt.value);
  setStatus("Prompt copiado para a area de transferencia.");
}

function resetFilters() {
  setMultiSelectValues(el.seriesFilter, []);
  el.seriesReferenceMode.value = "and";
  setMultiSelectValues(el.numberFilter, []);
  setMultiSelectValues(el.referenceFilter, []);
  setMultiSelectValues(el.axleFilter, []);
  setMultiSelectValues(el.wheelFilter, []);
  setMultiSelectValues(el.sideFilter, []);
  setMultiSelectValues(el.statusFilter, []);
  setMultiSelectValues(el.fileFilter, []);
  setMultiSelectValues(el.excludedDateFilter, []);
  setMultiSelectValues(el.metricSelect, ["D"]);
  state.selectedMetrics = ["D"];
  state.selectedMetric = "D";
  state.selectedYears = new Set();
  renderYearFilter();
  fillDateSelect();
  state.selectedWearRateIds.clear();
  el.metricMin.value = "";
  el.metricMax.value = "";
  el.diameterMin.value = "";
  el.diameterMax.value = "";
  el.onlyAlerts.checked = false;
  el.wearRateSortField.value = "rate";
  el.wearRateSort.value = "";
  state.measurementsSort = { field: "", direction: "" };
  state.wearRateTableSort = { field: "", direction: "" };
  state.wearRateAverageSort = { field: "number", direction: "asc" };
  el.searchInput.value = "";
  state.selectedId = "";
  applyFilters();
}

function sortByDateTime(a, b) {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
}

function statusLabel(status) {
  return { ok: "OK", warn: "Atencao", bad: "Critico" }[status] || status;
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function yearOf(value) {
  if (!value || typeof value !== "string") return "";
  const [year] = value.split("-");
  return year || "";
}

function formatShortDate(value) {
  if (!value) return "";
  const [year, month] = value.split("-");
  return `${month}/${year}`;
}

function fmt(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
}

function isNonZeroNumber(value) {
  return value !== null && value !== undefined && Number.isFinite(Number(value)) && Number(value) !== 0;
}

function getValueScale(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min !== max) return { min, max };

  const padding = Math.max(Math.abs(min) * 0.05, 1);
  return { min: min - padding, max: max + padding };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setStatus(message) {
  el.statusBox.textContent = message;
}
