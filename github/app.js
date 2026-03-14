{\rtf1\ansi\ansicpg1252\cocoartf2868
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 // Approx Ed Levin coordinates (near launch / park)[web:13][web:15]\
const LAT = 37.453;\
const LON = -121.806;\
const TZ = "America/Los_Angeles";\
\
const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=$\{LAT\}&longitude=$\{LON\}&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,weathercode&timezone=$\{encodeURIComponent(\
  TZ\
)\}`;\
\
// Simple flyability thresholds for Ed Levin (tune for your comfort)\
function classifyFlyable(windKt, gustKt) \{\
  if (windKt <= 4 && gustKt <= 8) return "good";\
  if (windKt <= 10 && gustKt <= 18) return "ok";\
  return "bad";\
\}\
\
function flyableLabel(classification) \{\
  if (classification === "good") return "Likely flyable";\
  if (classification === "ok") return "Marginal";\
  return "Not flyable";\
\}\
\
function applyBadgeClass(el, classification) \{\
  el.classList.remove("badge-good", "badge-ok", "badge-bad");\
  if (classification === "good") el.classList.add("badge-good");\
  if (classification === "ok") el.classList.add("badge-ok");\
  if (classification === "bad") el.classList.add("badge-bad");\
\}\
\
function weatherCodeSummary(code) \{\
  // Open-Meteo WMO-ish codes, simplified\
  if ([0].includes(code)) return "Clear";\
  if ([1, 2].includes(code)) return "Mostly sunny";\
  if ([3].includes(code)) return "Cloudy";\
  if ([45, 48].includes(code)) return "Foggy";\
  if ([51, 53, 55].includes(code)) return "Drizzle";\
  if ([61, 63, 65].includes(code)) return "Rain";\
  if ([80, 81, 82].includes(code)) return "Showers";\
  if ([71, 73, 75].includes(code)) return "Snow";\
  return "Mixed conditions";\
\}\
\
function knotsFromMs(ms) \{\
  return ms * 1.94384;\
\}\
\
async function init() \{\
  try \{\
    const res = await fetch(openMeteoUrl);\
    if (!res.ok) throw new Error("Network error");\
    const data = await res.json();\
    renderForecast(data);\
  \} catch (err) \{\
    console.error(err);\
    document.getElementById("today-summary").textContent =\
      "Error loading forecast.";\
  \}\
\}\
\
function renderForecast(data) \{\
  renderToday(data);\
  renderHourly(data);\
  renderNextDays(data);\
\}\
\
function renderToday(data) \{\
  const daily = data.daily;\
  const todayIndex = 0;\
\
  const maxC = daily.temperature_2m_max[todayIndex];\
  const minC = daily.temperature_2m_min[todayIndex];\
  const maxWindMs = daily.wind_speed_10m_max[todayIndex];\
  const maxGustMs = daily.wind_gusts_10m_max[todayIndex];\
  const dir = daily.wind_direction_10m_dominant[todayIndex];\
  const wCode = daily.weathercode[todayIndex];\
\
  const windKt = knotsFromMs(maxWindMs);\
  const gustKt = knotsFromMs(maxGustMs);\
\
  const flyClass = classifyFlyable(windKt, gustKt);\
\
  document.getElementById("today-max-temp").textContent =\
    Math.round(maxC);\
  document.getElementById("today-min-temp").textContent =\
    Math.round(minC);\
  document.getElementById("today-summary").textContent =\
    weatherCodeSummary(wCode);\
  document.getElementById("today-wind").textContent =\
    `$\{windKt.toFixed(0)\}`;\
  document.getElementById("today-gust").textContent =\
    `$\{gustKt.toFixed(0)\}`;\
  document.getElementById("today-dir").textContent =\
    Math.round(dir);\
\
  const badge = document.getElementById("today-flyable");\
  badge.textContent = flyableLabel(flyClass);\
  applyBadgeClass(badge, flyClass);\
\}\
\
function renderHourly(data) \{\
  const hourly = data.hourly;\
  const listEl = document.getElementById("hourly-list");\
  listEl.innerHTML = "";\
\
  const now = new Date();\
  const hours = hourly.time\
    .map((t, idx) => (\{ t, idx \}))\
    .filter((\{ t \}) => new Date(t) >= now)\
    .slice(0, 10); // next ~10 slots\
\
  hours.forEach((\{ t, idx \}) => \{\
    const time = new Date(t);\
    const label = time.toLocaleTimeString("en-US", \{\
      hour: "numeric",\
      hour12: true,\
      timeZone: TZ,\
    \});\
\
    const tempC = hourly.temperature_2m[idx];\
    const windMs = hourly.wind_speed_10m[idx];\
    const gustMs = hourly.wind_gusts_10m[idx];\
    const dir = hourly.wind_direction_10m[idx];\
\
    const windKt = knotsFromMs(windMs);\
    const gustKt = knotsFromMs(gustMs);\
    const flyClass = classifyFlyable(windKt, gustKt);\
\
    const hourEl = document.createElement("div");\
    hourEl.className = "hour";\
\
    hourEl.innerHTML = `\
      <div class="hour-label">$\{label\}</div>\
      <div class="hour-temp">$\{Math.round(tempC)\} \'b0C</div>\
      <div class="hour-wind">\
        <span>W: $\{windKt.toFixed(0)\} kt</span>\
        <span>G: $\{gustKt.toFixed(0)\} kt</span>\
        <span>Dir: $\{Math.round(dir)\}\'b0</span>\
      </div>\
      <div class="hour-flyable $\{flyClass === "good"\
        ? "badge-good"\
        : flyClass === "ok"\
        ? "badge-ok"\
        : "badge-bad"\
      \}">$\{flyableLabel(flyClass)\}</div>\
    `;\
\
    listEl.appendChild(hourEl);\
  \});\
\}\
\
function renderNextDays(data) \{\
  const daily = data.daily;\
  const listEl = document.getElementById("next-days");\
  listEl.innerHTML = "";\
\
  // skip today, show next 3\
  const days = daily.time.map((t, idx) => (\{ t, idx \})).slice(1, 4);\
\
  days.forEach((\{ t, idx \}) => \{\
    const date = new Date(t);\
    const dayName = date.toLocaleDateString("en-US", \{\
      weekday: "short",\
      timeZone: TZ,\
    \});\
\
    const maxC = daily.temperature_2m_max[idx];\
    const minC = daily.temperature_2m_min[idx];\
    const maxWindMs = daily.wind_speed_10m_max[idx];\
    const maxGustMs = daily.wind_gusts_10m_max[idx];\
    const dir = daily.wind_direction_10m_dominant[idx];\
    const wCode = daily.weathercode[idx];\
\
    const windKt = knotsFromMs(maxWindMs);\
    const gustKt = knotsFromMs(maxGustMs);\
    const flyClass = classifyFlyable(windKt, gustKt);\
\
    const dayEl = document.createElement("div");\
    dayEl.className = "day";\
\
    dayEl.innerHTML = `\
      <div class="day-name">$\{dayName\}</div>\
      <div class="day-temp">$\{Math.round(maxC)\} / $\{Math.round(\
      minC\
    )\} \'b0C</div>\
      <div class="day-summary">$\{weatherCodeSummary(wCode)\}</div>\
      <div class="day-wind">Max: $\{windKt.toFixed(\
        0\
      )\} kt \'95 Gust: $\{gustKt.toFixed(0)\} kt \'95 Dir: $\{Math.round(dir)\}\'b0</div>\
      <div class="hour-flyable $\{flyClass === "good"\
        ? "badge-good"\
        : flyClass === "ok"\
        ? "badge-ok"\
        : "badge-bad"\
      \}">$\{flyableLabel(flyClass)\}</div>\
    `;\
\
    listEl.appendChild(dayEl);\
  \});\
\}\
\
init();\
}