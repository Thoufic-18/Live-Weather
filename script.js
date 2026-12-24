const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const $ = (id) => document.getElementById(id);
const form = $("search"), input = $("city"), button = $("btn"), statusEl = $("status");
const currentEl = $("current"), forecastEl = $("forecast"), recentEl = $("recent");

let unit = "C";
let last = null; // last loaded { place, data }, kept so the unit toggle can re-render

// ---------- weather codes -> icon, text, theme ----------
function describe(code, isDay = 1) {
  if (code === 0) return isDay ? ["☀️", "Clear sky", "clear-day"] : ["🌙", "Clear night", "clear-night"];
  if (code <= 2) return [isDay ? "⛅" : "☁️", "Partly cloudy", isDay ? "clear-day" : "clear-night"];
  if (code === 3) return ["☁️", "Overcast", "cloudy"];
  if (code <= 48) return ["🌫️", "Foggy", "fog"];
  if (code <= 67) return ["🌧️", "Rain", "rain"];
  if (code <= 77) return ["❄️", "Snow", "snow"];
  if (code <= 82) return ["🌦️", "Rain showers", "rain"];
  if (code <= 86) return ["🌨️", "Snow showers", "snow"];
  return ["⛈️", "Thunderstorm", "storm"];
}

const temp = (c) => Math.round(unit === "C" ? c : c * 9 / 5 + 32) + "°";

// ---------- validation & helpers ----------
function validate(city) {
  if (!city) return "Enter a city name.";
  if (city.length < 2) return "Enter at least 2 characters.";
  if (!/^[\p{L}\p{M} .'-]+$/u.test(city)) return "Use letters, spaces, dots, hyphens or apostrophes only.";
  return "";
}

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.className = isError ? "error" : "";
}

function el(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

// ---------- API ----------
async function getJSON(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  if (!response.ok) throw new Error(`The weather service returned error ${response.status}. Try again.`);
  return response.json();
}

async function getForecast(place) {
  const data = await getJSON(WEATHER_URL, {
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: 6 // today + next 5 days
  });
  return { place, data };
}

async function getByCity(city) {
  const geo = await getJSON(GEO_URL, { name: city, count: 1 });
  if (!geo.results) throw new Error(`No city found for "${city}". Check the spelling.`);
  const r = geo.results[0];
  return getForecast({ name: r.name, country: r.country, latitude: r.latitude, longitude: r.longitude });
}

// ---------- rendering ----------
function render() {
  if (!last) return;
  const { place, data } = last;
  const now = data.current;
  const [icon, text, theme] = describe(now.weather_code, now.is_day);
  document.body.dataset.theme = theme;
  startEffect(theme);

  currentEl.className = "glass";
  currentEl.replaceChildren(
    el("h2", [place.name, place.country].filter(Boolean).join(", ")),
    el("span", icon, "icon"),
    el("div", temp(now.temperature_2m), "temp"),
    el("p", text),
    Object.assign(document.createElement("div"), { className: "meta" })
  );
  currentEl.lastChild.append(
    el("span", `Feels ${temp(now.apparent_temperature)}`),
    el("span", `💧 ${now.relative_humidity_2m}%`),
    el("span", `💨 ${now.wind_speed_10m} km/h`)
  );
  currentEl.hidden = false;

  const d = data.daily;
  forecastEl.replaceChildren(...d.time.slice(1).map((date, n) => {
    const i = n + 1;
    const [dayIcon, dayText] = describe(d.weather_code[i]);
    const li = document.createElement("li");
    li.className = "glass";
    li.style.animationDelay = `${n * 80}ms`;
    li.title = dayText;
    li.append(
      el("div", new Date(`${date}T00:00`).toLocaleDateString("en-IN", { weekday: "short" }), "day"),
      el("div", dayIcon, "ic"),
      el("div", temp(d.temperature_2m_max[i]), "hi"),
      el("div", temp(d.temperature_2m_min[i]), "lo")
    );
    return li;
  }));
}

// ---------- recent searches (localStorage) ----------
function loadRecent() {
  try { return JSON.parse(localStorage.getItem("recentCities")) || []; } catch { return []; }
}
function saveRecent(name) {
  const list = [name, ...loadRecent().filter((c) => c !== name)].slice(0, 5);
  try { localStorage.setItem("recentCities", JSON.stringify(list)); } catch {}
  renderRecent();
}
function renderRecent() {
  recentEl.replaceChildren(...loadRecent().map((name) => {
    const chip = el("button", name);
    chip.type = "button";
    chip.addEventListener("click", () => { input.value = name; form.requestSubmit(); });
    return chip;
  }));
}

// ---------- main flow ----------
async function run(task, onSuccess) {
  button.disabled = true;
  showStatus("Reading the sky…");
  try {
    last = await task();
    render();
    showStatus("");
    onSuccess?.();
  } catch (error) {
    currentEl.hidden = true;
    forecastEl.replaceChildren();
    showStatus(error instanceof TypeError
      ? "Could not connect. Check your internet and try again."
      : error.message, true);
  } finally {
    button.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (button.disabled) return;
  const city = input.value.trim();
  const problem = validate(city);
  input.setAttribute("aria-invalid", Boolean(problem));
  if (problem) { currentEl.hidden = true; forecastEl.replaceChildren(); return showStatus(problem, true); }
  run(() => getByCity(city), () => saveRecent(last.place.name));
});

$("locate").addEventListener("click", () => {
  if (!navigator.geolocation) return showStatus("Your browser does not support location.", true);
  showStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => run(() => getForecast(
      { name: "Your location", latitude: coords.latitude, longitude: coords.longitude })),
    () => showStatus("Location permission denied. Search for a city instead.", true)
  );
});

document.querySelectorAll(".units button").forEach((b) => b.addEventListener("click", () => {
  unit = b.dataset.unit;
  document.querySelectorAll(".units button").forEach((x) => x.classList.toggle("on", x === b));
  render();
}));

// ---------- canvas weather effects (rain / snow) ----------
const canvas = $("fx"), ctx = canvas.getContext("2d");
let drops = [], raf = 0;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function startEffect(theme) {
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const kind = theme === "snow" ? "snow" : (theme === "rain" || theme === "storm") ? "rain" : null;
  if (!kind || reduceMotion) return;
  const count = theme === "storm" ? 220 : 130;
  drops = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    v: kind === "rain" ? 10 + Math.random() * 8 : 1 + Math.random() * 2,
    s: 1 + Math.random() * 2
  }));
  (function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.fillStyle = "rgba(255,255,255,.85)";
    for (const p of drops) {
      if (kind === "rain") {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 12); ctx.stroke();
        p.x -= 1;
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
        p.x += Math.sin(p.y / 40);
      }
      p.y += p.v;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
    }
    raf = requestAnimationFrame(frame);
  })();
}

renderRecent();
