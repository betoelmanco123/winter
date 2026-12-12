// ho
"use strict";

(() => {
  const START = "2026-12-12";
  const END = "2027-01-24";
  const STORE_KEY = "winter-bootcamp-26-27";
  const AREAS = {
    russian: { label: "Ruso", symbol: "Я", color: "#70a7ff", tag: "tag-russian" },
    programming: { label: "Programación", symbol: "⌘", color: "#b395ff", tag: "tag-programming" },
    trading: { label: "Trading", symbol: "↗", color: "#ffb768", tag: "tag-trading" },
    fitness: { label: "Fitness", symbol: "✳", color: "#f27fb2", tag: "tag-fitness" }
  };
  const VIEWS = {
    dashboard: "Dashboard", calendar: "Calendario", tasks: "Tareas",
    russian: "Ruso", programming: "Programación", trading: "Trading",
    fitness: "Fitness", stats: "Estadísticas", settings: "Configuración"
  };
  const RUSSIAN_STAGES = [
    ["12–18 dic", "Pronunciación y lectura; vocabulario básico (150 palabras); repaso del alfabeto cirílico."],
    ["19–25 dic", "Pronombres, género gramatical, verbos frecuentes y construcción de frases."],
    ["26 dic–1 ene", "Presente, pasado y futuro; oraciones y comprensión de textos sencillos."],
    ["2–8 ene", "Casos nominativo, acusativo y prepositivo; lectura y comprensión auditiva."],
    ["9–15 ene", "Casos genitivo y dativo; vocabulario cotidiano y escritura."],
    ["16–22 ene", "Conversaciones, comprensión auditiva, escritura y lectura."],
    ["23–24 ene", "Evaluación final."]
  ];
  const PROGRAMMING_STAGES = [
    ["12–18 dic", "Fundamentos de Python, NumPy, Pandas, Git y GitHub; estructura del proyecto."],
    ["19–25 dic", "Teoría de grafos, nodos y aristas, tipos de grafos y NetworkX."],
    ["26 dic–1 ene", "Métricas, centralidad, densidad, comunidades y análisis temporal."],
    ["2–8 ene", "OpenCV, procesamiento de imágenes y fundamentos de visión artificial."],
    ["9–15 ene", "Scikit-learn, clustering, detección de anomalías y evaluación de modelos."],
    ["16–22 ene", "Streamlit, dashboard, integración, pruebas y documentación."],
    ["23–24 ene", "Evaluación y presentación final del prototipo CLASSGRAPH."]
  ];
  const TRADING_STAGES = [
    ["12–18 dic", "Velas japonesas, tendencias, soportes y resistencias."],
    ["19–25 dic", "Volumen y estructura del precio."],
    ["26 dic–1 ene", "Medias móviles y RSI."],
    ["2–8 ene", "Gestión del riesgo y tamaño de posición."],
    ["9–15 ene", "Estrategias de swing trading."],
    ["16–22 ene", "Evaluación de operaciones y diario de trading."],
    ["23–24 ene", "Repaso y evaluación final."]
  ];
  const FITNESS_PLAN = {
    1: ["Pecho · hombros · tríceps", "Empuje: pecho, hombros y tríceps."],
    2: ["Espalda · bíceps", "Tirón: espalda y bíceps."],
    3: ["Piernas · abdomen", "Piernas y abdomen."],
    4: ["Recuperación activa", "Movilidad, caminata suave o recuperación activa."],
    5: ["Tren superior completo", "Sesión de tren superior completo."],
    6: ["Piernas · abdomen · antebrazos", "Piernas, abdomen y antebrazos."]
  };
  const ACHIEVEMENTS = [
    ["first-task", "✓", "Primer paso", "Completa tu primera tarea."],
    ["first-day", "☀", "Día completo", "Completa todas las tareas de un día."],
    ["streak-3", "✦", "En ritmo", "Mantén una racha de 3 días."],
    ["streak-7", "🔥", "Una semana fuerte", "Mantén una racha de 7 días."],
    ["programming-20h", "⌘", "Constructor", "Registra 20 horas de programación."],
    ["russian-20h", "Я", "Поехали!", "Registra 20 horas de ruso."],
    ["first-week", "▦", "Semana completa", "Completa tus tareas programadas de una semana."],
    ["progress-50", "◐", "A mitad de camino", "Completa el 50% del programa."],
    ["progress-75", "◕", "Casi al final", "Completa el 75% del programa."],
    ["progress-100", "🏆", "Bootcamp completo", "Completa el 100% del programa."]
  ];

  const root = document.getElementById("view-root");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalContent = document.getElementById("modal-content");
  const toastRegion = document.getElementById("toast-region");
  let state;
  let currentView = "dashboard";
  let selectedDate = dateWithinRange(todayISO()) ? todayISO() : START;
  let weekOffset = Math.max(0, Math.floor(daysBetween(START, selectedDate) / 7));
  let taskFilters = { status: "all", area: "all", search: "" };

  function localDateISO(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function todayISO() { return localDateISO(); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function fromISO(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day, 12);
  }
  function daysBetween(from, to) {
    return Math.round((fromISO(to).getTime() - fromISO(from).getTime()) / 86400000);
  }
  function addDays(value, amount) {
    const date = fromISO(value);
    date.setDate(date.getDate() + amount);
    return localDateISO(date);
  }
  function dateWithinRange(value) { return value >= START && value <= END; }
  function dateLabel(value, options = {}) {
    return fromISO(value).toLocaleDateString("es-MX", options);
  }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }
  function uid() {
    return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
  function validISO(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(fromISO(value).getTime()) && localDateISO(fromISO(value)) === value;
  }
  function safeHttpUrl(value) {
    if (typeof value !== "string" || !value) return "";
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function newState() {
    return {
      schemaVersion: 1,
      tasks: seedTasks(),
      russianLogs: [],
      programmingLogs: [],
      trades: [],
      workouts: [],
      bodyWeights: [],
      achievements: {},
      preferences: { programmingRepository: "", programmingNotes: "" }
    };
  }
  function stageFor(date) {
    const day = daysBetween(START, date);
    return Math.min(6, Math.floor(day / 7));
  }
  function seedTasks() {
    const tasks = [];
    for (let i = 0; i < 44; i++) {
      const date = addDays(START, i);
      const stage = stageFor(date);
      tasks.push({
        id: `seed-ru-${date}`, area: "russian", date,
        title: `Ruso · ${stage === 6 ? "Repaso y evaluación" : "Práctica diaria"}`,
        description: `${RUSSIAN_STAGES[stage][1]} Rutina sugerida: vocabulario, gramática, escucha, lectura y conversación.`,
        priority: "medium", plannedMinutes: stage === 6 ? 120 : 120, minutes: 0,
        completed: false, completedAt: null, seeded: true
      });
      tasks.push({
        id: `seed-py-${date}`, area: "programming", date,
        title: `CLASSGRAPH · ${stage === 6 ? "Evaluación final" : "Bloque de aprendizaje"}`,
        description: `${PROGRAMMING_STAGES[stage][1]} Trabaja con datos sintéticos o voluntarios y anonimizados.`,
        priority: "medium", plannedMinutes: 90, minutes: 0,
        completed: false, completedAt: null, seeded: true
      });
      tasks.push({
        id: `seed-tr-${date}`, area: "trading", date,
        title: `Trading · ${stage === 6 ? "Repaso y evaluación" : "Estudio y análisis"}`,
        description: `${TRADING_STAGES[stage][1]} Registra análisis o simulaciones; no es necesario operar en real.`,
        priority: "low", plannedMinutes: 60, minutes: 0,
        completed: false, completedAt: null, seeded: true
      });
      const weekday = fromISO(date).getDay();
      if (FITNESS_PLAN[weekday]) {
        const [title, description] = FITNESS_PLAN[weekday];
        tasks.push({
          id: `seed-fit-${date}`, area: "fitness", date, title: `Fitness · ${title}`,
          description, priority: weekday === 4 ? "low" : "medium",
          plannedMinutes: weekday === 4 ? 30 : 60, minutes: 0,
          completed: false, completedAt: null, seeded: true
        });
      }
    }
    return tasks;
  }
  function normalizeState(raw) {
    if (!isPlainObject(raw) || raw.schemaVersion !== 1 || !Array.isArray(raw.tasks)) {
      throw new Error("El archivo no tiene el formato de respaldo de Winter Bootcamp.");
    }
    const tasks = raw.tasks.map((task, index) => {
      if (!isPlainObject(task) || typeof task.title !== "string" || !task.title.trim() ||
          !AREAS[task.area] || !validISO(task.date) || typeof task.completed !== "boolean") {
        throw new Error(`La tarea ${index + 1} tiene datos inválidos.`);
      }
      return {
        id: typeof task.id === "string" ? task.id : uid(),
        area: task.area, date: task.date, title: task.title.trim(),
        description: typeof task.description === "string" ? task.description : "",
        priority: ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium",
        plannedMinutes: finiteNonNegative(task.plannedMinutes),
        minutes: finiteNonNegative(task.minutes),
        completed: task.completed,
        completedAt: typeof task.completedAt === "string" ? task.completedAt : null,
        seeded: Boolean(task.seeded)
      };
    });
    const list = (key) => {
      if (raw[key] !== undefined && !Array.isArray(raw[key])) throw new Error(`La sección "${key}" no es válida.`);
      return raw[key] || [];
    };
    const records = (key, mapper) => list(key).map((item, index) => {
      if (!isPlainObject(item) || !validISO(item.date)) throw new Error(`El registro ${index + 1} de "${key}" no tiene una fecha válida.`);
      return mapper(item);
    });
    const russianLogs = records("russianLogs", item => ({
      id: typeof item.id === "string" ? item.id : uid(), date: item.date,
      words: finiteNonNegative(item.words), lessons: finiteNonNegative(item.lessons),
      note: typeof item.note === "string" ? item.note.slice(0, 160) : ""
    }));
    const programmingLogs = records("programmingLogs", item => ({
      id: typeof item.id === "string" ? item.id : uid(), date: item.date,
      technology: typeof item.technology === "string" ? item.technology.slice(0, 60) : "",
      concept: typeof item.concept === "string" ? item.concept.slice(0, 140) : "",
      feature: typeof item.feature === "string" ? item.feature.slice(0, 140) : "",
      repository: safeHttpUrl(item.repository),
      notes: typeof item.notes === "string" ? item.notes.slice(0, 1000) : ""
    }));
    const trades = records("trades", item => {
      if (!["analysis", "simulated", "real"].includes(item.mode) ||
          !["ungraded", "open", "win", "loss", "breakeven"].includes(item.result) ||
          typeof item.asset !== "string" || !item.asset.trim()) throw new Error("Un registro del diario de trading tiene datos inválidos.");
      const optional = key => item[key] == null || item[key] === "" ? null : Number.isFinite(Number(item[key])) && Number(item[key]) >= 0 ? Number(item[key]) : null;
      return {
        id: typeof item.id === "string" ? item.id : uid(), date: item.date, asset: item.asset.slice(0, 24),
        mode: item.mode, result: item.result, entry: optional("entry"), exit: optional("exit"),
        stop: optional("stop"), target: optional("target"), risk: optional("risk"),
        reason: typeof item.reason === "string" ? item.reason.slice(0, 500) : "",
        lesson: typeof item.lesson === "string" ? item.lesson.slice(0, 500) : ""
      };
    });
    const workouts = records("workouts", item => {
      if (typeof item.exercise !== "string" || !item.exercise.trim() ||
          !Number.isFinite(Number(item.sets)) || !Number.isFinite(Number(item.reps))) {
        throw new Error("Un registro de entrenamiento tiene datos inválidos.");
      }
      return {
        id: typeof item.id === "string" ? item.id : uid(), date: item.date,
        focus: typeof item.focus === "string" ? item.focus.slice(0, 80) : "",
        exercise: item.exercise.slice(0, 80), sets: Number(item.sets), reps: Number(item.reps),
        weight: finiteNonNegative(item.weight), duration: finiteNonNegative(item.duration),
        notes: typeof item.notes === "string" ? item.notes.slice(0, 240) : "", sessions: 1
      };
    });
    const bodyWeights = records("bodyWeights", item => {
      const weight = Number(item.weight);
      if (!Number.isFinite(weight) || weight < 20 || weight > 400) throw new Error("Un registro de peso corporal tiene datos inválidos.");
      return { id: typeof item.id === "string" ? item.id : uid(), date: item.date, weight };
    });
    const achievements = {};
    for (const [id, value] of Object.entries(isPlainObject(raw.achievements) ? raw.achievements : {})) {
      if (ACHIEVEMENTS.some(item => item[0] === id) && typeof value === "string" && validISO(value.slice(0, 10))) achievements[id] = value;
    }
    const preferenceRepository = isPlainObject(raw.preferences) ? safeHttpUrl(raw.preferences.programmingRepository) : "";
    return {
      schemaVersion: 1,
      tasks,
      russianLogs, programmingLogs, trades, workouts, bodyWeights, achievements,
      preferences: isPlainObject(raw.preferences) ? {
        programmingRepository: preferenceRepository,
        programmingNotes: typeof raw.preferences.programmingNotes === "string" ? raw.preferences.programmingNotes.slice(0, 1000) : ""
      } : { programmingRepository: "", programmingNotes: "" }
    };
  }
  function finiteNonNegative(value) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : 0;
  }
  function loadState() {
    try {
      const stored = localStorage.getItem(STORE_KEY);
      if (stored === null) return newState();
      try { return normalizeState(JSON.parse(stored)); }
      catch (error) {
        queueMicrotask(() => toast("No se pudieron cargar los datos", `${error.message} Se inició un programa nuevo; importa un respaldo válido si lo tienes.`, "error"));
        return newState();
      }
    } catch (error) {
      queueMicrotask(() => toast("Almacenamiento no disponible", "El navegador no permitió leer localStorage. Los cambios no persistirán.", "error"));
      return newState();
    }
  }
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      toast("No se pudo guardar", "El almacenamiento local está lleno o no está disponible. Exporta tus datos para conservarlos.", "error");
      return false;
    }
  }
  function toast(title, message, type = "success") {
    const element = document.createElement("div");
    element.className = `toast${type === "error" ? " error" : ""}`;
    element.innerHTML = `<span class="toast-icon">${type === "error" ? "!" : "✦"}</span><div><strong>${escapeHTML(title)}</strong><small>${escapeHTML(message)}</small></div>`;
    toastRegion.append(element);
    window.setTimeout(() => element.remove(), 4400);
  }
  function taskById(id) { return state.tasks.find(task => task.id === id); }
  function tasksForDate(date) { return state.tasks.filter(task => task.date === date); }
  function taskCounts(tasks = state.tasks) {
    return { total: tasks.length, done: tasks.filter(task => task.completed).length, pending: tasks.filter(task => !task.completed).length };
  }
  function percent(tasks) {
    const { total, done } = taskCounts(tasks);
    return total ? Math.round(done / total * 100) : 0;
  }
  function areaTasks(area) { return state.tasks.filter(task => task.area === area); }
  function areaMinutes(area) {
    return areaTasks(area).reduce((sum, task) => sum + finiteNonNegative(task.minutes), 0);
  }
  function areaPlannedMinutes(area) {
    return areaTasks(area).reduce((sum, task) => sum + finiteNonNegative(task.plannedMinutes), 0);
  }
  function totalLoggedMinutes() {
    return state.tasks.reduce((sum, task) => sum + finiteNonNegative(task.minutes), 0);
  }
  function formatHours(minutes, digits = 1) { return `${(minutes / 60).toFixed(digits)} h`; }
  function currentDayNumber() {
    const today = todayISO();
    if (today < START) return 0;
    return Math.min(44, daysBetween(START, today) + 1);
  }
  function scheduledTasks(date) { return tasksForDate(date).filter(task => !task.restDay); }
  function isDayComplete(date) {
    const planned = scheduledTasks(date);
    return planned.length > 0 && planned.every(task => task.completed);
  }
  function streakNow() {
    let cursor = todayISO();
    if (cursor < START) return 0;
    if (cursor > END) cursor = END;
    let streak = 0;
    for (let i = 0; i < 44; i++) {
      const date = addDays(cursor, -i);
      if (date < START) break;
      const planned = scheduledTasks(date);
      if (!planned.length) continue;
      const done = planned.every(task => task.completed);
      if (!done) {
        if (i === 0 && date === todayISO()) continue;
        break;
      }
      streak++;
    }
    return streak;
  }
  function weekTasks(week) {
    const start = addDays(START, week * 7);
    const end = addDays(start, 6);
    return state.tasks.filter(task => task.date >= start && task.date <= end);
  }
  function anyWeekComplete() {
    for (let week = 0; week < 7; week++) {
      const tasks = weekTasks(week);
      if (tasks.length && tasks.every(task => task.completed)) return true;
    }
    return false;
  }
  function evaluateAchievements() {
    const tasks = state.tasks;
    const completed = tasks.filter(task => task.completed);
    const overall = percent(tasks);
    const hoursByArea = area => areaMinutes(area) / 60;
    const unlocked = new Set(Object.keys(state.achievements));
    const add = id => { if (!unlocked.has(id)) { state.achievements[id] = new Date().toISOString(); unlocked.add(id); toast("Logro desbloqueado", ACHIEVEMENTS.find(item => item[0] === id)?.[2] || "¡Buen trabajo!"); } };
    if (completed.length) add("first-task");
    if (Array.from({ length: 44 }, (_, i) => addDays(START, i)).some(isDayComplete)) add("first-day");
    if (streakNow() >= 3) add("streak-3");
    if (streakNow() >= 7) add("streak-7");
    if (hoursByArea("programming") >= 20) add("programming-20h");
    if (hoursByArea("russian") >= 20) add("russian-20h");
    if (anyWeekComplete()) add("first-week");
    if (overall >= 50) add("progress-50");
    if (overall >= 75) add("progress-75");
    if (overall === 100) add("progress-100");
  }
  function persistAndRender(successMessage) {
    evaluateAchievements();
    saveState();
    render();
    if (successMessage) toast("Guardado", successMessage);
  }

  function render() {
    document.getElementById("breadcrumb-current").textContent = VIEWS[currentView];
    document.getElementById("pending-count").textContent = taskCounts().pending;
    document.getElementById("sidebar-streak").textContent = `${streakNow()} ${streakNow() === 1 ? "día" : "días"}`;
    document.getElementById("sidebar-date").textContent = `${dateLabel(todayISO(), { weekday: "long", day: "numeric", month: "long" })}`;
    document.getElementById("topbar-date").textContent = dateLabel(todayISO(), { weekday: "short", day: "numeric", month: "short" });
    document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.view === currentView));
    const renderer = {
      dashboard: renderDashboard, calendar: renderCalendar, tasks: renderTasks,
      russian: () => renderArea("russian"), programming: () => renderArea("programming"),
      trading: renderTrading, fitness: renderFitness, stats: renderStats, settings: renderSettings
    }[currentView];
    root.innerHTML = renderer();
    bindViewEvents();
  }
  function pageHeading(eyebrow, title, subtitle, action = "") {
    return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="page-subtitle">${subtitle}</p></div>${action ? `<div class="heading-actions">${action}</div>` : ""}</div>`;
  }
  function statCard(label, value, note, icon) {
    return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></article>`;
  }
  function areaCard(area, focus) {
    const config = AREAS[area];
    const tasks = areaTasks(area);
    const { done, total } = taskCounts(tasks);
    const progress = percent(tasks);
    return `<article class="area-card" data-area="${area}" style="--area-color:${config.color}">
      <div class="area-card-top"><span class="area-symbol">${config.symbol}</span><span class="area-percent">${progress}%</span></div>
      <h3>${config.label}</h3><p class="area-focus">${focus}</p>
      <div class="area-progress"><span style="width:${progress}%"></span></div>
      <div class="area-card-foot"><span><strong>${done}</strong> / ${total} tareas</span><span>${formatHours(areaMinutes(area))}</span></div>
      <button class="inline-link area-open" data-view="${area}">Ver actividades →</button>
    </article>`;
  }
  function progressChart(tasks, count = 7) {
    const points = [];
    for (let week = 0; week < count; week++) {
      const weekly = weekTasks(week);
      const ratio = weekly.length ? taskCounts(weekly).done / weekly.length : 0;
      points.push({ label: `S${week + 1}`, value: ratio * 100 });
    }
    const width = 560, height = 170, left = 30, right = 10, top = 12, bottom = 25;
    const plotW = width - left - right, plotH = height - top - bottom;
    const coords = points.map((point, index) => ({
      x: left + (points.length <= 1 ? plotW / 2 : index * plotW / (points.length - 1)),
      y: top + plotH * (1 - point.value / 100), label: point.label, value: point.value
    }));
    const line = coords.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
    const areaPath = `${line} L${coords.at(-1).x},${top + plotH} L${coords[0].x},${top + plotH} Z`;
    const grid = [0, 50, 100].map(value => {
      const y = top + plotH * (1 - value / 100);
      return `<line class="chart-grid" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/><text class="chart-axis" x="0" y="${y + 3}">${value}%</text>`;
    }).join("");
    const labels = coords.map(point => `<text class="chart-axis" x="${point.x}" y="${height - 5}" text-anchor="middle">${point.label}</text><circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="3.5"><title>${point.label}: ${Math.round(point.value)}%</title></circle>`).join("");
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Progreso semanal">${grid}<defs><linearGradient id="chart-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#b6f36b" stop-opacity=".24"/><stop offset="100%" stop-color="#b6f36b" stop-opacity="0"/></linearGradient></defs><path class="chart-area" d="${areaPath}"/><path class="chart-line" d="${line}"/>${labels}</svg>`;
  }
  function renderDashboard() {
    const counts = taskCounts();
    const day = currentDayNumber();
    const remaining = Math.max(0, 44 - day);
    const progress = percent(state.tasks);
    const todayTasks = tasksForDate(todayISO());
    const todayDone = todayTasks.filter(task => task.completed).length;
    const focus = {
      russian: "Base funcional de ruso · meta A1",
      programming: "CLASSGRAPH · prototipo de análisis temporal",
      trading: "Swing trading · aprender con criterio",
      fitness: "Fuerza y masa muscular · meta ~35 sesiones"
    };
    const activity = [...state.tasks].filter(task => task.completed)
      .sort((a, b) => String(b.completedAt || "").localeCompare(String(a.completedAt || ""))).slice(0, 5);
    const dayDescription = day === 0 ? "El programa comienza el 12 de diciembre de 2026" :
      day === 44 && todayISO() > END ? "Programa finalizado · sigue construyendo el hábito" : `Día ${day} de 44 · ${dateLabel(todayISO(), { day: "numeric", month: "long", year: "numeric" })}`;
    return `
      <section class="dashboard-hero">
        <div class="hero-copy"><div class="eyebrow">TU TEMPORADA, TU PROGRESO</div><h1>Construye tu mejor versión.</h1><p class="page-subtitle">44 días para construir una mejor versión de mí.</p>
          <div class="hero-meta"><span>◷ <b>${dayDescription}</b></span><span>◌ <b>${remaining} días restantes</b></span></div>
        </div>
        <div class="hero-progress"><div class="hero-progress-head"><strong>${progress}%</strong><span>progreso global</span></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><small class="tiny">${counts.done} de ${counts.total} tareas completadas</small></div>
      </section>
      <section class="stat-grid">
        ${statCard("Tareas completadas", counts.done, `${counts.pending} pendientes en el programa`, "✓")}
        ${statCard("Horas registradas", formatHours(totalLoggedMinutes()), "Tiempo real anotado en tareas", "◷")}
        ${statCard("Racha actual", `${streakNow()} ${streakNow() === 1 ? "día" : "días"}`, "Solo cuentan días con objetivos", "✦")}
        ${statCard("Hoy", `${todayDone}/${todayTasks.length}`, todayTasks.length ? "actividades completadas" : "sin actividades planificadas", "▦")}
      </section>
      <div class="section-title"><div><h2>Tus cuatro áreas</h2><p>Un avance a la vez, en cada frente.</p></div><span class="tiny">12 DIC 2026 — 24 ENE 2027</span></div>
      <section class="area-grid">
        ${areaCard("russian", focus.russian)}${areaCard("programming", focus.programming)}
        ${areaCard("trading", focus.trading)}${areaCard("fitness", focus.fitness)}
      </section>
      <section class="dash-bottom">
        <article class="panel panel-pad"><div class="section-title"><div><h2>Ritmo semanal</h2><p>Porcentaje de tareas terminadas por semana.</p></div><span class="tag">44 DÍAS</span></div><div class="chart-wrap">${progressChart(state.tasks)}</div></article>
        <article class="panel panel-pad"><div class="section-title"><div><h2>Actividad reciente</h2><p>Lo último que completaste.</p></div><button class="inline-link" data-view="tasks">Ver tareas →</button></div>
          <div class="activity-list">${activity.length ? activity.map(task => `<div class="activity-row done"><span class="activity-mark"></span><div class="activity-text"><strong>${escapeHTML(task.title)}</strong><small>${AREAS[task.area].label} · ${dateLabel(task.date, { day: "numeric", month: "short" })}</small></div><span class="activity-time">${task.minutes ? formatHours(task.minutes) : "✓"}</span></div>`).join("") : `<div class="empty-state">Tus tareas completadas aparecerán aquí.</div>`}</div>
        </article>
      </section>`;
  }

  function taskDateText(task) {
    const date = dateLabel(task.date, { day: "numeric", month: "short" });
    const isOverdue = !task.completed && task.date < todayISO();
    return `<span class="${isOverdue ? "overdue" : ""}">${isOverdue ? "Vencida · " : ""}${date}</span>`;
  }
  function taskRow(task, compact = false) {
    const config = AREAS[task.area];
    const status = task.completed ? "is-done" : "";
    return `<article class="task-row ${status}" data-task-row="${escapeHTML(task.id)}">
      <button class="task-check ${task.completed ? "checked" : ""}" data-action="toggle-task" data-id="${escapeHTML(task.id)}" aria-label="${task.completed ? "Marcar pendiente" : "Completar"}: ${escapeHTML(task.title)}">${task.completed ? "✓" : ""}</button>
      <div class="task-main"><div class="task-title">${escapeHTML(task.title)}${task.priority === "high" ? `<span class="tag tag-high">Alta</span>` : ""}</div>
        <div class="task-meta"><span class="tag ${config.tag}">${config.label}</span>${taskDateText(task)}<span>${task.minutes ? formatHours(task.minutes) : `${task.plannedMinutes || 0} min plan`}</span>${task.description && !compact ? `<span title="${escapeHTML(task.description)}">· ${escapeHTML(task.description.slice(0, 70))}${task.description.length > 70 ? "…" : ""}</span>` : ""}</div>
      </div>
      <div class="task-actions"><button class="icon-btn" data-action="edit-task" data-id="${escapeHTML(task.id)}" aria-label="Editar tarea">✎</button><button class="icon-btn danger" data-action="delete-task" data-id="${escapeHTML(task.id)}" aria-label="Eliminar tarea">×</button></div>
    </article>`;
  }
  function renderTasks() {
    const filtered = state.tasks.filter(task => {
      const matchStatus = taskFilters.status === "all" ||
        (taskFilters.status === "pending" && !task.completed && task.date >= todayISO()) ||
        (taskFilters.status === "completed" && task.completed) ||
        (taskFilters.status === "overdue" && !task.completed && task.date < todayISO());
      const matchArea = taskFilters.area === "all" || task.area === taskFilters.area;
      const needle = taskFilters.search.trim().toLocaleLowerCase("es");
      const matchSearch = !needle || `${task.title} ${task.description}`.toLocaleLowerCase("es").includes(needle);
      return matchStatus && matchArea && matchSearch;
    }).sort((a, b) => a.date.localeCompare(b.date) || Number(a.completed) - Number(b.completed) || a.title.localeCompare(b.title));
    const counts = taskCounts();
    const overdue = state.tasks.filter(task => !task.completed && task.date < todayISO()).length;
    return `${pageHeading("TU PLAN DE ACCIÓN", "Todas las tareas", "Organiza las 44 jornadas y registra el tiempo real dedicado.",
      `<button class="btn btn-primary" data-action="new-task">＋ Añadir tarea</button>`)}
      <div class="task-summary"><span><b>${counts.total}</b> en total</span><span><b>${counts.done}</b> completadas</span><span><b>${counts.pending}</b> pendientes</span><span><b>${overdue}</b> vencidas</span></div>
      <div class="toolbar">
        <label class="search-box"><input type="search" id="task-search" placeholder="Buscar tareas…" value="${escapeHTML(taskFilters.search)}" aria-label="Buscar tareas"></label>
        <select class="filter-select" id="task-status" aria-label="Filtrar por estado">
          ${[["all","Todos los estados"],["pending","Pendientes"],["completed","Completadas"],["overdue","Vencidas"]].map(([value,label]) => `<option value="${value}" ${taskFilters.status === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
        <select class="filter-select" id="task-area" aria-label="Filtrar por área"><option value="all">Todas las áreas</option>${Object.entries(AREAS).map(([key,area]) => `<option value="${key}" ${taskFilters.area === key ? "selected" : ""}>${area.label}</option>`).join("")}</select>
      </div>
      <section class="task-list">${filtered.length ? filtered.map(task => taskRow(task)).join("") : `<div class="empty-state">No hay tareas que coincidan con estos filtros.</div>`}</section>`;
  }

  function renderCalendar() {
    weekOffset = Math.max(0, Math.min(6, weekOffset));
    const first = addDays(START, weekOffset * 7);
    const last = addDays(first, Math.min(6, daysBetween(first, END)));
    const days = Array.from({ length: daysBetween(first, last) + 1 }, (_, index) => addDays(first, index));
    const selected = tasksForDate(selectedDate);
    const { total, done } = taskCounts(selected);
    const productivity = dateProductivity();
    const bestDay = productivity.filter(day => day.done > 0).reduce((best, day) => !best || day.rate > best.rate ? day : best, null);
    const lowestDay = bestDay ? productivity.reduce((lowest, day) => !lowest || day.rate < lowest.rate ? day : lowest, null) : null;
    const weekdayNames = ["D", "L", "M", "X", "J", "V", "S"];
    const weekLabel = `Semana ${weekOffset + 1} · ${dateLabel(first, { day: "numeric", month: "short" })} – ${dateLabel(last, { day: "numeric", month: "short" })}`;
    const cells = days.map(date => {
      const tasks = tasksForDate(date);
      const counts = taskCounts(tasks);
      const isRest = fromISO(date).getDay() === 0;
      const stateClass = tasks.length && counts.done === counts.total ? "complete" : counts.done ? "partial" : "";
      const markerClass = bestDay?.date === date ? "best-day" : lowestDay?.date === date ? "low-day" : "";
      const markerTitle = bestDay?.date === date ? " · mejor día" : lowestDay?.date === date ? " · menor cumplimiento" : "";
      return `<button class="day-cell ${date === selectedDate ? "selected" : ""} ${date === todayISO() ? "today" : ""} ${isRest ? "rest-day" : ""} ${markerClass}" data-action="select-date" data-date="${date}" aria-label="${dateLabel(date, { weekday: "long", day: "numeric", month: "long" })}, ${counts.done} de ${counts.total} tareas${markerTitle}" title="${markerTitle.trim() || dateLabel(date, { day: "numeric", month: "long" })}">
        <span class="day-number">${fromISO(date).getDate()}</span><div class="day-dots">${tasks.slice(0, 5).map(task => `<i class="${task.completed ? "done" : stateClass === "partial" ? "partial" : ""}" title="${AREAS[task.area].label}"></i>`).join("")}${tasks.length > 5 ? `<i title="Más tareas"></i>` : ""}</div>
        <span class="day-progress">${isRest && !tasks.some(task => task.area === "fitness") ? "Desc." : tasks.length ? `${Math.round(counts.done / counts.total * 100)}%` : ""}</span>
      </button>`;
    }).join("");
    const detail = selected.length ? selected.map(task => `<div class="day-task">
      <button class="task-check ${task.completed ? "checked" : ""}" data-action="toggle-task" data-id="${escapeHTML(task.id)}" aria-label="${task.completed ? "Marcar pendiente" : "Completar"}">${task.completed ? "✓" : ""}</button>
      <div class="day-task-copy"><strong>${escapeHTML(task.title)}</strong><small>${AREAS[task.area].label} · ${task.minutes ? formatHours(task.minutes) : `${task.plannedMinutes} min plan`}</small></div>
      <button class="icon-btn" data-action="edit-task" data-id="${escapeHTML(task.id)}" aria-label="Editar tarea">✎</button>
    </div>`).join("") : `<div class="empty-state">No hay actividades asignadas a este día.</div>`;
    return `${pageHeading("PLAN DE 44 DÍAS", "Tu calendario", "Cada punto representa una actividad planificada. Los domingos son descanso de fitness.",
      `<button class="btn btn-sm" data-action="calendar-today">Hoy</button>`)}
      <div class="calendar-layout">
        <section class="panel calendar-panel"><div class="calendar-head"><h2>Calendario del programa</h2><div class="calendar-nav"><button class="icon-btn" data-action="week-prev" aria-label="Semana anterior">←</button><strong>${weekLabel}</strong><button class="icon-btn" data-action="week-next" aria-label="Semana siguiente">→</button></div></div>
          <div class="calendar-grid">${weekdayNames.map(day => `<span class="calendar-weekday">${day}</span>`).join("")}${cells}</div>
          <div class="calendar-legend"><span class="legend-item"><i class="legend-dot complete"></i>Completado</span><span class="legend-item"><i class="legend-dot partial"></i>Parcial</span><span class="legend-item"><i class="legend-dot"></i>Pendiente</span><span class="legend-item"><i class="legend-dot rest"></i>Descanso fitness</span>${bestDay ? `<span class="legend-item"><i class="legend-dot complete"></i>Mejor día</span>` : ""}${lowestDay ? `<span class="legend-item"><i class="legend-dot partial"></i>Menor cumplimiento</span>` : ""}</div>
        </section>
        <aside class="panel day-detail"><div class="eyebrow">DETALLE DEL DÍA</div><h2>${dateLabel(selectedDate, { weekday: "long", day: "numeric" })}</h2><p class="day-detail-sub">${dateLabel(selectedDate, { month: "long", year: "numeric" })}${fromISO(selectedDate).getDay() === 0 ? " · descanso de fitness" : ""}</p>
          <div class="day-score"><svg class="progress-ring" viewBox="0 0 62 62"><circle class="ring-track" cx="31" cy="31" r="26"/><circle class="ring-fill" cx="31" cy="31" r="26" stroke-dasharray="163.4" stroke-dashoffset="${163.4 * (1 - (total ? done / total : 0))}"/><text class="ring-text" x="31" y="32">${total ? Math.round(done / total * 100) : 0}%</text></svg><span><strong>${done} / ${total}</strong><br>actividades completadas</span></div>
          <div class="day-task-list">${detail}</div>
        </aside>
      </div>`;
  }

  function stageProgress(area, stageIndex) {
    const first = addDays(START, stageIndex * 7);
    const last = stageIndex === 6 ? END : addDays(first, 6);
    const tasks = state.tasks.filter(task => task.area === area && task.date >= first && task.date <= last);
    return { tasks, done: taskCounts(tasks).done, total: tasks.length };
  }
  function curriculumHTML(area, stages) {
    return `<div class="curriculum-list">${stages.map(([period, detail], index) => {
      const progress = stageProgress(area, index);
      const complete = progress.total > 0 && progress.done === progress.total;
      const active = todayISO() >= addDays(START, index * 7) && todayISO() <= (index === 6 ? END : addDays(START, index * 7 + 6));
      return `<article class="curriculum-item ${complete ? "completed" : ""}"><span class="curriculum-status">${complete ? "✓" : index + 1}</span><div class="curriculum-copy"><strong>Semana ${index + 1} · ${period}${active ? " · En curso" : ""}</strong><small>${detail}</small><small>${progress.done}/${progress.total} tareas · ${progress.total ? Math.round(progress.done / progress.total * 100) : 0}%</small></div></article>`;
    }).join("")}</div>`;
  }
  function areaHero(area, subtitle, stats, buttonText = "") {
    const config = AREAS[area];
    return `<section class="area-hero" data-area="${area}"><div class="area-hero-copy"><span class="area-symbol">${config.symbol}</span><div><h2>${config.label}</h2><p>${subtitle}</p></div></div><div class="area-kpis">${stats.map(([value, label]) => `<div class="area-kpi"><strong>${value}</strong><small>${label}</small></div>`).join("")}${buttonText ? `<button class="btn btn-primary btn-sm" data-action="jump-to-form">${buttonText}</button>` : ""}</div></section>`;
  }
  function renderArea(area) {
    const tasks = areaTasks(area);
    const completed = tasks.filter(task => task.completed).length;
    const hours = areaMinutes(area);
    if (area === "russian") {
      const words = state.russianLogs.reduce((sum, item) => sum + finiteNonNegative(item.words), 0);
      const lessons = state.russianLogs.reduce((sum, item) => sum + finiteNonNegative(item.lessons), 0);
      const logRows = [...state.russianLogs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
      return `${pageHeading("IDIOMA · OBJETIVO A1", "Ruso 🇷🇺", "Desde el alfabeto cirílico hacia una base funcional para comunicarte.",
        `<button class="btn btn-primary" data-action="new-task" data-area="russian">＋ Nueva actividad</button>`)}
        ${areaHero("russian", "88 horas estimadas · rutina diaria de 2 horas", [[`${percent(tasks)}%`, "progreso"], [formatHours(hours), "horas registradas"], [`${words}`, "palabras aprendidas"], [`${lessons}`, "lecciones"]])}
        <div class="area-detail-grid">
          <section class="panel panel-pad"><div class="section-title"><div><h2>Ruta de aprendizaje</h2><p>Etapas organizadas para las seis semanas.</p></div><span class="tag">${completed}/${tasks.length} tareas</span></div>${curriculumHTML("russian", RUSSIAN_STAGES)}</section>
          <div class="panel panel-pad" id="area-form"><div class="section-title"><div><h2>Registrar aprendizaje</h2><p>Anota palabras nuevas y lecciones terminadas.</p></div></div>
            <form class="mini-form" id="russian-log-form"><div class="form-grid">
              <div class="field"><label for="ru-date">Fecha</label><input id="ru-date" name="date" type="date" min="${START}" max="${END}" value="${dateWithinRange(todayISO()) ? todayISO() : START}" required></div>
              <div class="field"><label for="ru-words">Palabras aprendidas</label><input id="ru-words" name="words" type="number" min="0" max="500" step="1" value="0" required></div>
              <div class="field"><label for="ru-lessons">Lecciones completadas</label><input id="ru-lessons" name="lessons" type="number" min="0" max="30" step="1" value="0" required></div>
              <div class="field full"><label for="ru-note">Nota o tema estudiado</label><input id="ru-note" name="note" maxlength="160" placeholder="p. ej., verbos de movimiento, escucha…"></div>
            </div><button class="btn btn-primary" type="submit">Guardar registro</button></form>
            <div class="section-title" style="margin-top:22px"><div><h3>Registros recientes</h3></div></div>
            <div class="record-list">${logRows.length ? logRows.map(log => `<div class="record-row"><div><strong>${escapeHTML(log.note || "Sesión de ruso")}</strong><small>${dateLabel(log.date, { day: "numeric", month: "short" })} · ${finiteNonNegative(log.words)} palabras · ${finiteNonNegative(log.lessons)} lecciones</small></div><button class="icon-btn danger" data-action="delete-log" data-type="russianLogs" data-id="${escapeHTML(log.id)}" aria-label="Eliminar registro">×</button></div>`).join("") : `<div class="empty-state">Aún no hay registros de aprendizaje.</div>`}</div>
          </div>
        </div>`;
    }
    const logs = state.programmingLogs;
    const concepts = logs.map(item => item.concept).filter(Boolean);
    const technologies = [...new Set(logs.map(item => item.technology).filter(Boolean))];
    const features = logs.filter(item => item.feature).length;
    const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    const repo = safeHttpUrl(state.preferences.programmingRepository);
    return `${pageHeading("PROYECTO · CLASSGRAPH", "Programación 💻", "Prototipo experimental de redes temporales. Trabaja únicamente con datos sintéticos o voluntarios y anonimizados.",
      `<button class="btn btn-primary" data-action="new-task" data-area="programming">＋ Nueva actividad</button>`)}
      ${areaHero("programming", "Meta: prototipo funcional y documentado", [[formatHours(areaPlannedMinutes("programming")), "horas programadas"], [formatHours(hours), "horas reales"], [`${technologies.length}`, "tecnologías anotadas"], [`${features}`, "funcionalidades"]])}
      <div class="area-detail-grid">
        <section class="panel panel-pad"><div class="section-title"><div><h2>Roadmap CLASSGRAPH</h2><p>De fundamentos de Python a una presentación final.</p></div><span class="tag">${completed}/${tasks.length} tareas</span></div>${curriculumHTML("programming", PROGRAMMING_STAGES)}
          <div class="section-title" style="margin-top:19px"><div><h3>Tecnologías del proyecto</h3><p>NumPy · Pandas · NetworkX · OpenCV · Scikit-learn · Streamlit · Matplotlib · PyVis · Git</p></div></div>
        </section>
        <div class="panel panel-pad" id="area-form"><div class="section-title"><div><h2>Bitácora de desarrollo</h2><p>Conceptos, tecnologías, funcionalidades y notas.</p></div></div>
          <form class="mini-form" id="programming-log-form"><div class="form-grid">
            <div class="field"><label for="py-date">Fecha</label><input id="py-date" name="date" type="date" min="${START}" max="${END}" value="${dateWithinRange(todayISO()) ? todayISO() : START}" required></div>
            <div class="field"><label for="py-technology">Tecnología aprendida</label><input id="py-technology" name="technology" maxlength="60" placeholder="p. ej., NetworkX"></div>
            <div class="field full"><label for="py-concept">Concepto aprendido</label><input id="py-concept" name="concept" maxlength="140" placeholder="p. ej., centralidad de grado"></div>
            <div class="field full"><label for="py-feature">Funcionalidad terminada</label><input id="py-feature" name="feature" maxlength="140" placeholder="p. ej., visualización temporal de grafo"></div>
            <div class="field full"><label for="py-repo">Enlace al repositorio</label><input id="py-repo" name="repository" type="url" maxlength="300" placeholder="https://github.com/usuario/classgraph" value="${escapeHTML(repo)}"></div>
            <div class="field full"><label for="py-notes">Notas personales</label><textarea id="py-notes" name="notes" maxlength="1000" placeholder="Próximos pasos, bloqueos o reflexiones…">${escapeHTML(state.preferences.programmingNotes)}</textarea></div>
          </div><p class="form-note">Las horas registradas se calculan a partir del tiempo real anotado en tus tareas, no de las horas planificadas.</p><button class="btn btn-primary" type="submit">Guardar bitácora</button></form>
          <div class="section-title" style="margin-top:21px"><div><h3>Últimos registros</h3></div></div>
          <div class="record-list">${sortedLogs.length ? sortedLogs.map(log => `<div class="record-row"><div><strong>${escapeHTML(log.concept || log.feature || log.technology || "Avance de proyecto")}</strong><small>${dateLabel(log.date, { day: "numeric", month: "short" })}${log.technology ? ` · ${escapeHTML(log.technology)}` : ""}${log.feature ? ` · ${escapeHTML(log.feature)}` : ""}</small></div><button class="icon-btn danger" data-action="delete-log" data-type="programmingLogs" data-id="${escapeHTML(log.id)}" aria-label="Eliminar registro">×</button></div>`).join("") : `<div class="empty-state">Documenta aquí cada avance de CLASSGRAPH.</div>`}</div>
        </div>
      </div>
      ${repo ? `<p class="form-note" style="margin-top:13px">Repositorio actual: <a class="inline-link" href="${escapeHTML(repo)}" target="_blank" rel="noopener noreferrer">${escapeHTML(repo)}</a></p>` : ""}
      ${concepts.length ? `<p class="form-note" style="margin-top:8px">Conceptos registrados: ${concepts.length} · ${technologies.map(escapeHTML).join(", ")}</p>` : ""}`;
  }

  function tradeStats() {
    const closed = state.trades.filter(item => ["win", "loss", "breakeven"].includes(item.result));
    const wins = closed.filter(item => item.result === "win").length;
    const losses = closed.filter(item => item.result === "loss").length;
    return { total: state.trades.length, simulated: state.trades.filter(item => item.mode === "simulated").length, closed: closed.length, wins, losses };
  }
  function renderTrading() {
    const stats = tradeStats();
    const rows = [...state.trades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    return `${pageHeading("ANÁLISIS · GBM TRADING USA", "Trading 📈", "Aprende swing trading y desarrolla criterio. Registra análisis y simulaciones sin necesidad de operar en real.",
      `<button class="btn btn-primary" data-action="jump-to-form">＋ Registrar análisis</button>`)}
      ${areaHero("trading", "Capital de referencia: 200 USD · no es una meta de rendimiento", [[`${percent(areaTasks("trading"))}%`, "progreso de estudio"], [formatHours(areaMinutes("trading")), "horas estudiadas"], [`${stats.total}`, "registros"], [`${stats.simulated}`, "simuladas"]])}
      <div class="stats-grid">
        ${statCard("Operaciones cerradas", stats.closed, "Con resultado registrado", "↔")}
        ${statCard("Resultados positivos", stats.wins, "Declarados en tu diario", "↗")}
        ${statCard("Resultados negativos", stats.losses, "Declarados en tu diario", "↘")}
        ${statCard("Saldo calculado", "—", "No se inventan ganancias o pérdidas", "$")}
      </div>
      <div class="area-detail-grid">
        <section class="panel panel-pad"><div class="section-title"><div><h2>Ruta de estudio</h2><p>Aprende y registra el razonamiento detrás de cada análisis.</p></div><span class="tag">${taskCounts(areaTasks("trading")).done}/${areaTasks("trading").length} tareas</span></div>${curriculumHTML("trading", TRADING_STAGES)}
          <div class="section-title" style="margin-top:20px"><div><h3>Diario de trading</h3><p>Los resultados se muestran tal como los registras; no se estima P/L automáticamente.</p></div></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Fecha / activo</th><th>Tipo</th><th>Entrada → salida</th><th>Stop / objetivo</th><th>Riesgo</th><th>Resultado</th><th></th></tr></thead>
            <tbody>${rows.length ? rows.map(item => `<tr><td>${dateLabel(item.date, { day: "numeric", month: "short" })}<br>${escapeHTML(item.asset)}</td><td>${item.mode === "simulated" ? "Simulada" : item.mode === "real" ? "Real" : "Análisis"}</td><td>${item.entry ? `$${Number(item.entry).toFixed(2)}` : "—"} → ${item.exit ? `$${Number(item.exit).toFixed(2)}` : "—"}</td><td>${item.stop ? `$${Number(item.stop).toFixed(2)}` : "—"} / ${item.target ? `$${Number(item.target).toFixed(2)}` : "—"}</td><td>${item.risk ? `${Number(item.risk).toFixed(2)}%` : "—"}</td><td>${{ win: "Positivo", loss: "Negativo", breakeven: "Equilibrio", open: "Abierto", ungraded: "Sin evaluar" }[item.result]}</td><td><button class="icon-btn danger" data-action="delete-log" data-type="trades" data-id="${escapeHTML(item.id)}" aria-label="Eliminar operación">×</button></td></tr>`).join("") : `<tr><td colspan="7" class="empty-state">Aún no hay análisis. Tus estadísticas se actualizarán con tus propios registros.</td></tr>`}</tbody>
          </table></div>
        </section>
        <section class="panel panel-pad" id="area-form"><div class="section-title"><div><h2>Nuevo registro</h2><p>Completa solo los campos que correspondan.</p></div></div>
          <form class="mini-form" id="trade-form"><div class="form-grid">
            <div class="field"><label for="trade-date">Fecha</label><input id="trade-date" name="date" type="date" min="${START}" max="${END}" value="${dateWithinRange(todayISO()) ? todayISO() : START}" required></div>
            <div class="field"><label for="trade-asset">Activo / ticker</label><input id="trade-asset" name="asset" maxlength="24" placeholder="p. ej., AAPL" required></div>
            <div class="field"><label for="trade-mode">Tipo</label><select id="trade-mode" name="mode"><option value="analysis">Análisis</option><option value="simulated">Simulada</option><option value="real">Real</option></select></div>
            <div class="field"><label for="trade-result">Resultado</label><select id="trade-result" name="result"><option value="ungraded">Sin evaluar</option><option value="open">Abierto</option><option value="win">Positivo</option><option value="loss">Negativo</option><option value="breakeven">Equilibrio</option></select></div>
            <div class="field"><label for="trade-entry">Precio de entrada (USD)</label><input id="trade-entry" name="entry" type="number" min="0" step="0.01" placeholder="0.00"></div>
            <div class="field"><label for="trade-exit">Precio de salida (USD)</label><input id="trade-exit" name="exit" type="number" min="0" step="0.01" placeholder="0.00"></div>
            <div class="field"><label for="trade-stop">Stop loss (USD)</label><input id="trade-stop" name="stop" type="number" min="0" step="0.01" placeholder="0.00"></div>
            <div class="field"><label for="trade-target">Take profit (USD)</label><input id="trade-target" name="target" type="number" min="0" step="0.01" placeholder="0.00"></div>
            <div class="field full"><label for="trade-risk">Riesgo asumido (%)</label><input id="trade-risk" name="risk" type="number" min="0" max="100" step="0.01" placeholder="p. ej., 1"></div>
            <div class="field full"><label for="trade-reason">Razón de entrada / análisis</label><textarea id="trade-reason" name="reason" maxlength="500" placeholder="¿Qué observaste en el gráfico?"></textarea></div>
            <div class="field full"><label for="trade-lesson">Lecciones aprendidas</label><textarea id="trade-lesson" name="lesson" maxlength="500" placeholder="¿Qué repetirías o cambiarías?"></textarea></div>
          </div><p class="form-note">Registro educativo, no recomendación financiera. No se calcula ni se asume ningún resultado.</p><button class="btn btn-primary" type="submit">Guardar en el diario</button></form>
        </section>
      </div>`;
  }

  function bodyWeightChart(entries) {
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
    if (!sorted.length) return `<div class="empty-state">Registra tu peso corporal para ver la evolución.</div>`;
    const values = sorted.map(item => Number(item.weight));
    const min = Math.min(...values), max = Math.max(...values);
    const range = max - min || 1;
    const width = 480, height = 145, left = 32, top = 14, bottom = 25, plotH = height - top - bottom, plotW = width - left - 12;
    const pts = sorted.map((item, index) => ({ x: left + (sorted.length === 1 ? plotW / 2 : index * plotW / (sorted.length - 1)), y: top + plotH * (1 - (Number(item.weight) - min) / range), item }));
    const line = pts.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
    const labels = pts.map(point => `<circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="3"><title>${dateLabel(point.item.date, { day: "numeric", month: "short" })}: ${Number(point.item.weight).toFixed(1)} kg</title></circle><text class="chart-axis" x="${point.x}" y="${height - 5}" text-anchor="middle">${dateLabel(point.item.date, { day: "numeric", month: "short" })}</text>`).join("");
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolución del peso corporal"><text class="chart-axis" x="0" y="${top + 3}">${max.toFixed(1)} kg</text><text class="chart-axis" x="0" y="${top + plotH}">${min.toFixed(1)} kg</text><path class="chart-line" d="${line}" stroke="#f27fb2"/>${labels}</svg>`;
  }
  function personalRecords() {
    const records = new Map();
    for (const workout of state.workouts) {
      const exercise = String(workout.exercise || "").trim();
      const weight = finiteNonNegative(workout.weight);
      if (!exercise || weight <= 0) continue;
      const key = exercise.toLocaleLowerCase("es");
      const previous = records.get(key);
      if (!previous || weight > previous.weight) records.set(key, { exercise, weight, date: workout.date });
    }
    return [...records.values()].sort((a, b) => a.exercise.localeCompare(b.exercise));
  }
  function renderFitness() {
    const workouts = [...state.workouts].sort((a, b) => b.date.localeCompare(a.date));
    const records = personalRecords();
    const target = 35;
    const weightRows = [...state.bodyWeights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    const sessionCount = new Set(state.workouts.map(item => item.date)).size;
    const mostRecent = workouts.slice(0, 8);
    return `${pageHeading("ENTRENAMIENTO · FUERZA", "Fitness 💪", "Gana masa muscular y mejora tu condición. Meta aproximada: 35 sesiones.",
      `<button class="btn btn-primary" data-action="jump-to-form">＋ Registrar entrenamiento</button>`)}
      ${areaHero("fitness", "Distribución semanal: empuje · tirón · piernas · recuperación · tren superior · piernas", [[`${percent(areaTasks("fitness"))}%`, "plan cumplido"], [`${sessionCount}`, `de ~${target} sesiones`], [`${records.length}`, "récords personales"], [`${state.bodyWeights.length}`, "pesajes"]])}
      <div class="area-detail-grid">
        <div class="panel panel-pad" id="area-form"><div class="section-title"><div><h2>Registrar entrenamiento</h2><p>Una entrada por ejercicio; añade más ejercicios al mismo día si quieres.</p></div></div>
          <form class="mini-form" id="workout-form"><div class="form-grid">
            <div class="field"><label for="workout-date">Fecha</label><input id="workout-date" name="date" type="date" min="${START}" max="${END}" value="${dateWithinRange(todayISO()) ? todayISO() : START}" required></div>
            <div class="field"><label for="workout-focus">Grupo / sesión</label><input id="workout-focus" name="focus" maxlength="80" placeholder="p. ej., Pecho y tríceps"></div>
            <div class="field full"><label for="workout-exercise">Ejercicio</label><input id="workout-exercise" name="exercise" maxlength="80" placeholder="p. ej., Press de banca" required></div>
            <div class="field"><label for="workout-sets">Series</label><input id="workout-sets" name="sets" type="number" min="1" max="30" step="1" placeholder="4" required></div>
            <div class="field"><label for="workout-reps">Repeticiones</label><input id="workout-reps" name="reps" type="number" min="1" max="200" step="1" placeholder="8" required></div>
            <div class="field"><label for="workout-weight">Peso (kg)</label><input id="workout-weight" name="weight" type="number" min="0" max="1000" step="0.25" placeholder="0"></div>
            <div class="field"><label for="workout-duration">Duración (min)</label><input id="workout-duration" name="duration" type="number" min="0" max="600" step="1" placeholder="60"></div>
            <div class="field full"><label for="workout-notes">Notas</label><input id="workout-notes" name="notes" maxlength="240" placeholder="Esfuerzo, técnica, sensaciones…"></div>
          </div><button class="btn btn-primary" type="submit">Guardar ejercicio</button></form>
          <div class="section-title" style="margin-top:22px"><div><h3>Historial reciente</h3><p>Comparación por ejercicio con registros anteriores.</p></div></div>
          <div class="record-list">${mostRecent.length ? mostRecent.map(item => {
            const previous = workouts.filter(other => other.exercise.toLocaleLowerCase("es") === item.exercise.toLocaleLowerCase("es") && other.date < item.date).sort((a, b) => b.date.localeCompare(a.date))[0];
            const compare = previous ? ` · anterior: ${previous.weight} kg × ${previous.reps}` : "";
            return `<div class="record-row"><div><strong>${escapeHTML(item.exercise)} · ${escapeHTML(item.focus || "Entrenamiento")}</strong><small>${dateLabel(item.date, { day: "numeric", month: "short" })} · ${item.sets} × ${item.reps} · ${finiteNonNegative(item.weight)} kg${compare ? escapeHTML(compare) : ""}</small></div><button class="icon-btn danger" data-action="delete-log" data-type="workouts" data-id="${escapeHTML(item.id)}" aria-label="Eliminar ejercicio">×</button></div>`;
          }).join("") : `<div class="empty-state">Registra tu primer entrenamiento para iniciar el historial.</div>`}</div>
        </div>
        <div class="panel panel-pad"><div class="section-title"><div><h2>Tu evolución</h2><p>Peso corporal · kg</p></div></div>
          <div class="chart-wrap">${bodyWeightChart(state.bodyWeights)}</div>
          <form class="mini-form" id="weight-form"><div class="form-grid"><div class="field"><label for="weight-date">Fecha</label><input id="weight-date" name="date" type="date" min="${START}" max="${END}" value="${dateWithinRange(todayISO()) ? todayISO() : START}" required></div><div class="field"><label for="weight-value">Peso corporal (kg)</label><input id="weight-value" name="weight" type="number" min="20" max="400" step="0.1" placeholder="70.0" required></div></div><button class="btn btn-sm" type="submit">＋ Añadir pesaje</button></form>
          <div class="section-title" style="margin-top:20px"><div><h3>Récords personales</h3><p>Mejor carga registrada por ejercicio.</p></div></div>
          <div class="record-list">${records.length ? records.map(record => `<div class="record-row"><div><strong>${escapeHTML(record.exercise)}</strong><small>Mejor carga · ${dateLabel(record.date, { day: "numeric", month: "short" })}</small></div><span class="record-value">${record.weight} kg</span></div>`).join("") : `<div class="empty-state">Tus mejores cargas aparecerán conforme registres ejercicios.</div>`}</div>
          ${weightRows.length ? `<div class="record-list" style="margin-top:12px">${weightRows.map(item => `<div class="record-row"><div><strong>${dateLabel(item.date, { day: "numeric", month: "short" })}</strong><small>Peso corporal</small></div><span class="record-value">${Number(item.weight).toFixed(1)} kg</span><button class="icon-btn danger" data-action="delete-log" data-type="bodyWeights" data-id="${escapeHTML(item.id)}" aria-label="Eliminar pesaje">×</button></div>`).join("")}</div>` : ""}
        </div>
      </div>`;
  }

  function dateProductivity() {
    const lastDate = todayISO() < START ? START : todayISO() > END ? END : todayISO();
    return Array.from({ length: daysBetween(START, lastDate) + 1 }, (_, index) => {
      const date = addDays(START, index);
      const tasks = scheduledTasks(date);
      return { date, tasks, done: taskCounts(tasks).done, total: tasks.length, rate: percent(tasks) };
    }).filter(day => day.total > 0);
  }
  function renderStats() {
    const data = dateProductivity();
    const active = data.filter(day => day.done > 0);
    const best = active.length ? active.reduce((a, b) => b.rate > a.rate ? b : a) : null;
    const worst = active.length ? active.reduce((a, b) => b.rate < a.rate ? b : a) : null;
    const weeks = Array.from({ length: 7 }, (_, index) => {
      const tasks = weekTasks(index);
      const count = taskCounts(tasks);
      return { label: `Semana ${index + 1}`, done: count.done, total: count.total, rate: percent(tasks) };
    });
    const totals = taskCounts();
    return `${pageHeading("DATOS PARA SEGUIR AVANZANDO", "Estadísticas", "Una lectura honesta de tu progreso. Solo se cuentan los tiempos y resultados que registras.",
      `<button class="btn" data-action="export-data">↓ Exportar respaldo</button>`)}
      <section class="stats-grid">
        ${statCard("Cumplimiento global", `${percent(state.tasks)}%`, `${totals.done} de ${totals.total} tareas`, "◐")}
        ${statCard("Horas reales", formatHours(totalLoggedMinutes()), "Suma del tiempo anotado en tareas", "◷")}
        ${statCard("Racha actual", `${streakNow()} días`, "Sin penalizar los días sin objetivos", "✦")}
        ${statCard("Mejor día", best ? `${best.rate}%` : "—", best ? dateLabel(best.date, { day: "numeric", month: "short" }) : "Aún no hay tareas completadas", "↑")}
      </section>
      <div class="two-col" style="margin-bottom:14px">
        <section class="panel panel-pad"><div class="section-title"><div><h2>Progreso semanal</h2><p>Tareas completadas de las tareas planificadas.</p></div></div>
          <div class="week-bars">${weeks.map(week => `<div class="week-row"><span>${week.label}</span><div class="week-track" aria-label="${week.rate}%"><span style="width:${week.rate}%"></span></div><b>${week.done}/${week.total}</b></div>`).join("")}</div></section>
        <section class="panel panel-pad"><div class="section-title"><div><h2>Comparativa por área</h2><p>Horas reales y tareas terminadas.</p></div></div>
          <div class="record-list">${Object.entries(AREAS).map(([key, area]) => `<div class="record-row"><div><strong>${area.symbol} ${area.label}</strong><small>${taskCounts(areaTasks(key)).done}/${areaTasks(key).length} tareas · ${percent(areaTasks(key))}%</small></div><span class="record-value">${formatHours(areaMinutes(key))}</span></div>`).join("")}</div>
        </section>
      </div>
      <div class="two-col" style="margin-bottom:14px">
        <section class="panel panel-pad"><div class="section-title"><div><h2>Avance acumulado</h2><p>Porcentaje de tareas terminadas en cada semana.</p></div></div><div class="chart-wrap">${progressChart(state.tasks)}</div></section>
        <section class="panel panel-pad"><div class="section-title"><div><h2>Días de productividad</h2><p>El día más bajo solo se calcula con registros existentes.</p></div></div>
          <div class="record-list">${best ? `<div class="record-row"><div><strong>Mejor día</strong><small>${dateLabel(best.date, { weekday: "long", day: "numeric", month: "long" })} · ${best.done}/${best.total} tareas</small></div><span class="record-value">${best.rate}%</span></div>` : `<div class="empty-state">Completa tareas para descubrir tu día más productivo.</div>`}
          ${worst ? `<div class="record-row"><div><strong>Día de menor cumplimiento</strong><small>${dateLabel(worst.date, { weekday: "long", day: "numeric", month: "long" })} · ${worst.done}/${worst.total} tareas</small></div><span class="record-value">${worst.rate}%</span></div>` : ""}</div>
        </section>
      </div>
      <section class="panel panel-pad"><div class="section-title"><div><h2>Logros</h2><p>Pequeños hitos que celebran tu constancia.</p></div><span class="tag">${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length} desbloqueados</span></div>
        <div class="achievement-grid">${ACHIEVEMENTS.map(([id, icon, title, description]) => `<article class="achievement ${state.achievements[id] ? "unlocked" : ""}"><span class="achievement-icon">${icon}</span><strong>${title}</strong><small>${state.achievements[id] ? `Desbloqueado · ${dateLabel(state.achievements[id].slice(0, 10), { day: "numeric", month: "short" })}` : description}</small></article>`).join("")}</div>
      </section>`;
  }
  function renderSettings() {
    return `${pageHeading("TUS DATOS · TU CONTROL", "Configuración", "Tus datos viven en este navegador. Exporta una copia para conservarlos o moverlos a otro dispositivo.")}
      <div class="settings-grid">
        <section class="panel panel-pad"><div class="section-title"><div><h2>Respaldo y datos</h2><p>Exporta o importa todos tus registros en formato JSON.</p></div></div>
          <div class="setting-row"><div><strong>Exportar datos</strong><small>Descarga tus tareas, registros, métricas y logros en un archivo JSON.</small></div><button class="btn btn-sm" data-action="export-data">↓ Exportar</button></div>
          <div class="setting-row"><div><strong>Importar respaldo</strong><small>Valida el archivo antes de reemplazar los datos locales actuales.</small></div><button class="btn btn-sm" data-action="import-data">↑ Importar</button></div>
          <input id="import-file" type="file" accept=".json,application/json" hidden>
          <div class="setting-row"><div><strong>Almacenamiento</strong><small>Guardado automático en localStorage · solo en este navegador y dispositivo.</small></div><span class="tag">LOCAL</span></div>
          <div class="setting-row"><div><strong>Rango del programa</strong><small>12 de diciembre de 2026 — 24 de enero de 2027 · 44 días.</small></div><span class="tag">44 DÍAS</span></div>
        </section>
        <section class="panel panel-pad"><div class="section-title"><div><h2>Restablecer programa</h2><p>Esta acción elimina los datos guardados de Winter Bootcamp en este navegador.</p></div></div>
          <p class="form-note">Recomendación: descarga primero un respaldo JSON. Reiniciar no afecta otros sitios ni archivos.</p>
          <button class="btn btn-danger" data-action="confirm-reset">Reiniciar datos…</button>
        </section>
      </div>
      <p class="form-note" style="margin-top:14px">Las operaciones financieras y los datos de entrenamiento se guardan únicamente en este dispositivo. No se envían a ningún servidor.</p>`;
  }

  function taskForm(task = null, defaultArea = null) {
    const isEdit = Boolean(task);
    const date = task?.date || (dateWithinRange(selectedDate) ? selectedDate : (dateWithinRange(todayISO()) ? todayISO() : START));
    const area = task?.area || defaultArea || "russian";
    modalContent.innerHTML = `<div class="modal-head"><div><h2 id="modal-title">${isEdit ? "Editar tarea" : "Nueva tarea"}</h2><p>${isEdit ? "Actualiza los detalles sin perder el estado ni tus registros." : "Añade una actividad a tu plan de 44 días."}</p></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">×</button></div>
      <form id="task-form" data-id="${escapeHTML(task?.id || "")}">
        <div class="form-grid">
          <div class="field full"><label for="task-title-input">Nombre de la tarea</label><input id="task-title-input" name="title" maxlength="120" value="${escapeHTML(task?.title || "")}" placeholder="p. ej., Practicar verbos de movimiento" required></div>
          <div class="field"><label for="task-area-input">Área</label><select id="task-area-input" name="area">${Object.entries(AREAS).map(([key, config]) => `<option value="${key}" ${area === key ? "selected" : ""}>${config.label}</option>`).join("")}</select></div>
          <div class="field"><label for="task-date-input">Fecha</label><input id="task-date-input" name="date" type="date" min="${START}" max="${END}" value="${escapeHTML(date)}" required></div>
          <div class="field"><label for="task-priority-input">Prioridad</label><select id="task-priority-input" name="priority"><option value="low" ${task?.priority === "low" ? "selected" : ""}>Baja</option><option value="medium" ${!task || task.priority === "medium" ? "selected" : ""}>Media</option><option value="high" ${task?.priority === "high" ? "selected" : ""}>Alta</option></select></div>
          <div class="field"><label for="task-minutes-input">Tiempo real dedicado (min)</label><input id="task-minutes-input" name="minutes" type="number" min="0" max="1440" step="1" value="${finiteNonNegative(task?.minutes)}" placeholder="Se suma a las horas registradas"></div>
          <div class="field"><label for="task-planned-input">Tiempo planeado (min)</label><input id="task-planned-input" name="plannedMinutes" type="number" min="0" max="1440" step="1" value="${finiteNonNegative(task?.plannedMinutes)}"></div>
          <div class="field full"><label for="task-description-input">Descripción</label><textarea id="task-description-input" name="description" maxlength="500" placeholder="Añade contexto, objetivo o recursos…">${escapeHTML(task?.description || "")}</textarea></div>
        </div><div class="modal-error" id="task-error" role="status"></div>
        <div class="modal-footer"><button type="button" class="btn" data-action="close-modal">Cancelar</button><button type="submit" class="btn btn-primary">${isEdit ? "Guardar cambios" : "Crear tarea"}</button></div>
      </form>`;
    openModal();
    document.getElementById("task-title-input").focus();
  }
  function openModal() {
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    modalContent.innerHTML = "";
  }
  function confirmModal(title, message, buttonText, onConfirm, danger = false) {
    modalContent.innerHTML = `<div class="modal-head"><div><h2 id="modal-title">${escapeHTML(title)}</h2><p>${escapeHTML(message)}</p></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-footer"><button class="btn" data-action="close-modal">Cancelar</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-action="confirm-modal">${escapeHTML(buttonText)}</button></div>`;
    openModal();
    const confirmButton = modalContent.querySelector('[data-action="confirm-modal"]');
    confirmButton.addEventListener("click", () => { closeModal(); onConfirm(); }, { once: true });
  }

  function bindViewEvents() {
    root.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.view)));
    root.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", event => {
      event.preventDefault();
      const { action, id, area, date, type } = button.dataset;
      if (action === "new-task") taskForm(null, area || null);
      else if (action === "toggle-task") toggleTask(id);
      else if (action === "edit-task") { const task = taskById(id); if (task) taskForm(task); }
      else if (action === "delete-task") deleteTask(id);
      else if (action === "select-date") { selectedDate = date; render(); }
      else if (action === "week-prev") { weekOffset = Math.max(0, weekOffset - 1); selectedDate = addDays(START, weekOffset * 7); render(); }
      else if (action === "week-next") { weekOffset = Math.min(6, weekOffset + 1); selectedDate = addDays(START, Math.min(weekOffset * 7, 43)); render(); }
      else if (action === "calendar-today") {
        if (dateWithinRange(todayISO())) { selectedDate = todayISO(); weekOffset = Math.floor(daysBetween(START, selectedDate) / 7); }
        else { selectedDate = START; weekOffset = 0; }
        render();
      } else if (action === "jump-to-form") root.querySelector("#area-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (action === "delete-log") deleteLog(type, id);
      else if (action === "export-data") exportData();
      else if (action === "import-data") document.getElementById("import-file")?.click();
      else if (action === "confirm-reset") confirmModal("¿Reiniciar el programa?", "Se reemplazarán todas las tareas y registros de Winter Bootcamp por el plan inicial. Esta acción no se puede deshacer.", "Sí, reiniciar", resetData, true);
    }));

    const search = document.getElementById("task-search");
    search?.addEventListener("input", () => {
      taskFilters.search = search.value;
      const cursor = search.selectionStart;
      render();
      const refreshed = document.getElementById("task-search");
      refreshed?.focus();
      refreshed?.setSelectionRange(cursor, cursor);
    });
    document.getElementById("task-status")?.addEventListener("change", event => { taskFilters.status = event.target.value; render(); });
    document.getElementById("task-area")?.addEventListener("change", event => { taskFilters.area = event.target.value; render(); });

    document.getElementById("task-form")?.addEventListener("submit", saveTaskForm);
    document.getElementById("russian-log-form")?.addEventListener("submit", saveRussianLog);
    document.getElementById("programming-log-form")?.addEventListener("submit", saveProgrammingLog);
    document.getElementById("trade-form")?.addEventListener("submit", saveTrade);
    document.getElementById("workout-form")?.addEventListener("submit", saveWorkout);
    document.getElementById("weight-form")?.addEventListener("submit", saveWeight);
    document.getElementById("import-file")?.addEventListener("change", importData);
  }
  function navigate(view) {
    if (!VIEWS[view]) return;
    currentView = view;
    document.getElementById("sidebar").classList.remove("open");
    render();
    root.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function toggleTask(id) {
    const task = taskById(id);
    if (!task) return;
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    persistAndRender(task.completed ? "Tarea completada. ¡Sigue así!" : "La tarea volvió a pendientes.");
  }
  function deleteTask(id) {
    const task = taskById(id);
    if (!task) return;
    confirmModal("¿Eliminar esta tarea?", `“${task.title}” se eliminará permanentemente.`, "Eliminar tarea", () => {
      state.tasks = state.tasks.filter(item => item.id !== id);
      persistAndRender("Tarea eliminada.");
    }, true);
  }
  function deleteLog(type, id) {
    const collection = state[type];
    if (!Array.isArray(collection)) return;
    confirmModal("¿Eliminar este registro?", "El registro se quitará de tus estadísticas.", "Eliminar", () => {
      state[type] = collection.filter(item => item.id !== id);
      persistAndRender("Registro eliminado.");
    }, true);
  }
  function saveTaskForm(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const existing = form.dataset.id ? taskById(form.dataset.id) : null;
    const task = {
      id: existing?.id || uid(),
      title: String(formData.get("title") || "").trim(),
      area: String(formData.get("area")),
      date: String(formData.get("date")),
      description: String(formData.get("description") || "").trim(),
      priority: String(formData.get("priority")),
      minutes: Number(formData.get("minutes") || 0),
      plannedMinutes: Number(formData.get("plannedMinutes") || 0),
      completed: existing?.completed || false,
      completedAt: existing?.completedAt || null,
      seeded: existing?.seeded || false
    };
    const errorNode = document.getElementById("task-error");
    const duplicate = state.tasks.some(item => item.id !== task.id && item.date === task.date && item.area === task.area && item.title.toLocaleLowerCase("es") === task.title.toLocaleLowerCase("es"));
    if (!task.title || !AREAS[task.area] || !dateWithinRange(task.date) || !Number.isFinite(task.minutes) || !Number.isFinite(task.plannedMinutes)) {
      errorNode.textContent = "Revisa el nombre, el área, la fecha y los tiempos.";
      return;
    }
    if (duplicate) {
      errorNode.textContent = "Ya existe una tarea con ese nombre, área y fecha.";
      return;
    }
    if (existing) state.tasks = state.tasks.map(item => item.id === existing.id ? task : item);
    else state.tasks.push(task);
    closeModal();
    persistAndRender(existing ? "Cambios guardados sin perder el estado de la tarea." : "Tarea añadida a tu plan.");
  }
  function saveRussianLog(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    state.russianLogs.push({
      id: uid(), date: String(values.get("date")),
      words: Number(values.get("words") || 0), lessons: Number(values.get("lessons") || 0),
      note: String(values.get("note") || "").trim()
    });
    persistAndRender("Registro de ruso añadido.");
  }
  function saveProgrammingLog(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const log = {
      id: uid(), date: String(values.get("date")),
      technology: String(values.get("technology") || "").trim(),
      concept: String(values.get("concept") || "").trim(),
      feature: String(values.get("feature") || "").trim(),
      repository: safeHttpUrl(String(values.get("repository") || "").trim()),
      notes: String(values.get("notes") || "").trim()
    };
    if (![log.technology, log.concept, log.feature, log.repository, log.notes].some(Boolean)) {
      toast("Añade un avance", "Completa al menos un campo de la bitácora.", "error");
      return;
    }
    state.programmingLogs.push(log);
    if (log.repository) state.preferences.programmingRepository = log.repository;
    state.preferences.programmingNotes = log.notes;
    persistAndRender("Bitácora de CLASSGRAPH actualizada.");
  }
  function optionalNumber(value) { return value === "" || value == null ? null : Number(value); }
  function saveTrade(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const trade = {
      id: uid(), date: String(values.get("date")), asset: String(values.get("asset") || "").trim().toUpperCase(),
      mode: String(values.get("mode")), result: String(values.get("result")),
      entry: optionalNumber(values.get("entry")), exit: optionalNumber(values.get("exit")),
      stop: optionalNumber(values.get("stop")), target: optionalNumber(values.get("target")),
      risk: optionalNumber(values.get("risk")),
      reason: String(values.get("reason") || "").trim(), lesson: String(values.get("lesson") || "").trim()
    };
    state.trades.push(trade);
    persistAndRender("Registro añadido al diario de trading.");
  }
  function saveWorkout(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const workout = {
      id: uid(), date: String(values.get("date")), focus: String(values.get("focus") || "").trim(),
      exercise: String(values.get("exercise") || "").trim(), sets: Number(values.get("sets")),
      reps: Number(values.get("reps")), weight: Number(values.get("weight") || 0),
      duration: Number(values.get("duration") || 0), notes: String(values.get("notes") || "").trim(),
      sessions: 1
    };
    state.workouts.push(workout);
    persistAndRender("Ejercicio añadido al historial.");
  }
  function saveWeight(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    state.bodyWeights.push({ id: uid(), date: String(values.get("date")), weight: Number(values.get("weight")) });
    persistAndRender("Peso corporal registrado.");
  }
  function exportData() {
    try {
      const payload = JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `winter-bootcamp-26-27-${todayISO()}.json`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Respaldo exportado", "Tu archivo JSON incluye tareas, estadísticas y registros.");
    } catch (error) {
      toast("No se pudo exportar", error.message || "El navegador no pudo crear el archivo.", "error");
    }
  }
  async function importData(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = normalizeState(parsed);
      confirmModal("¿Importar este respaldo?", "Se reemplazarán las tareas y registros actuales por los del archivo seleccionado.", "Importar y reemplazar", () => {
        state = imported;
        if (saveState()) {
          evaluateAchievements();
          saveState();
          render();
          toast("Respaldo importado", "Tus datos se han actualizado en este navegador.");
        }
      });
    } catch (error) {
      toast("No se pudo importar", error.message || "El archivo no contiene un JSON válido.", "error");
    }
  }
  function resetData() {
    state = newState();
    selectedDate = dateWithinRange(todayISO()) ? todayISO() : START;
    weekOffset = Math.max(0, Math.floor(daysBetween(START, selectedDate) / 7));
    if (saveState()) {
      render();
      toast("Programa reiniciado", "Se restauró el plan inicial de las 44 jornadas.");
    }
  }

  document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => navigate(button.dataset.view)));
  document.querySelector(".brand").addEventListener("click", event => { event.preventDefault(); navigate("dashboard"); });
  document.getElementById("mobile-menu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
  modalContent.addEventListener("click", event => {
    if (event.target.closest('[data-action="close-modal"]')) closeModal();
  });
  modalContent.addEventListener("submit", event => {
    if (event.target.id === "task-form") saveTaskForm(event);
  });
  modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
    if (event.key === "Escape") document.getElementById("sidebar").classList.remove("open");
  });
  state = loadState();
  render();
})();
