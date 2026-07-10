/* ═══════════════════════════════════════════════════════════════════════════
   AI Nutrition Agent — Frontend Application Logic
   IBM Watsonx.ai + Flask — app.js
   ═══════════════════════════════════════════════════════════════════════════ */

"use strict";

// ── State ─────────────────────────────────────────────────────────────────────
const App = {
  currentTab:    "chat",
  selectedDays:  3,
  familyMembers: [],
  waterCount:    0,
  bmiData:       null,
  agentName:     "NutriBot",
};

// ── Indian Food Calorie Database ──────────────────────────────────────────────
const INDIAN_FOODS = [
  // Breakfast
  { name: "Idli",             serving: "1 piece (80g)", cal: 39,  protein: 2,  carbs: 8,  fat: 0.4, cat: "breakfast" },
  { name: "Dosa (Plain)",     serving: "1 medium",      cal: 120, protein: 3,  carbs: 20, fat: 3,   cat: "breakfast" },
  { name: "Masala Dosa",      serving: "1 medium",      cal: 215, protein: 5,  carbs: 32, fat: 8,   cat: "breakfast" },
  { name: "Poha",             serving: "1 cup (100g)",  cal: 180, protein: 3,  carbs: 35, fat: 4,   cat: "breakfast" },
  { name: "Upma",             serving: "1 cup (120g)",  cal: 168, protein: 4,  carbs: 28, fat: 5,   cat: "breakfast" },
  { name: "Paratha (Plain)",  serving: "1 medium",      cal: 180, protein: 4,  carbs: 26, fat: 7,   cat: "breakfast" },
  { name: "Aloo Paratha",     serving: "1 medium",      cal: 260, protein: 5,  carbs: 38, fat: 10,  cat: "breakfast" },
  { name: "Thepla",           serving: "1 medium",      cal: 150, protein: 4,  carbs: 22, fat: 5,   cat: "breakfast" },
  { name: "Puri (Fried)",     serving: "1 piece",       cal: 110, protein: 2,  carbs: 14, fat: 5,   cat: "breakfast" },
  { name: "Bread (Whole Wheat)", serving: "1 slice",    cal: 80,  protein: 3,  carbs: 15, fat: 1,   cat: "breakfast" },
  // Lunch / Dinner
  { name: "Roti (Whole Wheat)", serving: "1 medium",    cal: 80,  protein: 3,  carbs: 15, fat: 0.8, cat: "lunch" },
  { name: "Rice (Cooked)",    serving: "1 cup",         cal: 206, protein: 4,  carbs: 45, fat: 0.4, cat: "lunch" },
  { name: "Dal (Cooked)",     serving: "1 cup",         cal: 180, protein: 12, carbs: 28, fat: 2,   cat: "lunch" },
  { name: "Dal Makhani",      serving: "1 cup",         cal: 280, protein: 13, carbs: 30, fat: 12,  cat: "dinner" },
  { name: "Palak Paneer",     serving: "1 cup",         cal: 290, protein: 15, carbs: 15, fat: 20,  cat: "dinner" },
  { name: "Rajma",            serving: "1 cup",         cal: 210, protein: 14, carbs: 32, fat: 3,   cat: "lunch" },
  { name: "Chole (Chana)",    serving: "1 cup",         cal: 270, protein: 15, carbs: 38, fat: 6,   cat: "lunch" },
  { name: "Paneer (Raw)",     serving: "100g",          cal: 265, protein: 18, carbs: 4,  fat: 20,  cat: "lunch" },
  { name: "Chicken Curry",    serving: "1 cup",         cal: 300, protein: 28, carbs: 10, fat: 18,  cat: "dinner" },
  { name: "Fish Curry",       serving: "1 cup",         cal: 250, protein: 25, carbs: 8,  fat: 14,  cat: "dinner" },
  { name: "Sambar",           serving: "1 cup",         cal: 90,  protein: 5,  carbs: 15, fat: 2,   cat: "lunch" },
  { name: "Rasam",            serving: "1 cup",         cal: 50,  protein: 2,  carbs: 8,  fat: 1,   cat: "lunch" },
  { name: "Curd (Low Fat)",   serving: "1 cup",         cal: 110, protein: 9,  carbs: 11, fat: 3,   cat: "lunch" },
  { name: "Khichdi",          serving: "1 cup",         cal: 190, protein: 8,  carbs: 35, fat: 4,   cat: "dinner" },
  { name: "Biryani (Veg)",    serving: "1 cup",         cal: 350, protein: 8,  carbs: 58, fat: 11,  cat: "dinner" },
  { name: "Biryani (Chicken)", serving: "1 cup",        cal: 430, protein: 25, carbs: 55, fat: 14,  cat: "dinner" },
  // Snacks
  { name: "Dhokla",           serving: "2 pieces",      cal: 100, protein: 5,  carbs: 16, fat: 2,   cat: "snack" },
  { name: "Chivda",           serving: "30g",           cal: 130, protein: 4,  carbs: 19, fat: 5,   cat: "snack" },
  { name: "Sprouts Chaat",    serving: "1 cup",         cal: 125, protein: 9,  carbs: 20, fat: 1,   cat: "snack" },
  { name: "Makhana (Fox Nut)", serving: "30g",          cal: 100, protein: 4,  carbs: 18, fat: 1,   cat: "snack" },
  { name: "Peanuts (Roasted)", serving: "30g",          cal: 175, protein: 8,  carbs: 5,  fat: 14,  cat: "snack" },
  { name: "Soya Chunks",      serving: "100g dry",      cal: 345, protein: 52, carbs: 33, fat: 0.5, cat: "snack" },
  { name: "Boiled Egg",       serving: "1 whole",       cal: 78,  protein: 6,  carbs: 0.6,fat: 5,   cat: "snack" },
  // Fruits
  { name: "Banana",           serving: "1 medium",      cal: 89,  protein: 1,  carbs: 23, fat: 0.3, cat: "snack" },
  { name: "Apple",            serving: "1 medium",      cal: 95,  protein: 0.5,carbs: 25, fat: 0.3, cat: "snack" },
  { name: "Mango",            serving: "1 cup",         cal: 107, protein: 1,  carbs: 28, fat: 0.4, cat: "snack" },
  // Sweets
  { name: "Gulab Jamun",      serving: "1 piece",       cal: 150, protein: 2,  carbs: 22, fat: 6,   cat: "sweet" },
  { name: "Kheer",            serving: "1/2 cup",       cal: 175, protein: 5,  carbs: 28, fat: 6,   cat: "sweet" },
  { name: "Halwa (Suji)",     serving: "1/2 cup",       cal: 200, protein: 3,  carbs: 32, fat: 8,   cat: "sweet" },
  { name: "Rasgulla",         serving: "1 piece",       cal: 110, protein: 3,  carbs: 22, fat: 2,   cat: "sweet" },
  // Beverages
  { name: "Chai (with milk)", serving: "1 cup",         cal: 50,  protein: 2,  carbs: 7,  fat: 2,   cat: "beverage" },
  { name: "Lassi (Sweet)",    serving: "1 glass",       cal: 180, protein: 7,  carbs: 25, fat: 7,   cat: "beverage" },
  { name: "Coconut Water",    serving: "1 cup",         cal: 46,  protein: 2,  carbs: 9,  fat: 0.5, cat: "beverage" },
  { name: "Buttermilk",       serving: "1 glass",       cal: 50,  protein: 3,  carbs: 5,  fat: 2,   cat: "beverage" },
];

// ── Daily Tips ────────────────────────────────────────────────────────────────
const DAILY_TIPS = [
  { icon: "💧", title: "Hydration Tip",    text: "Drink a glass of water 30 min before meals to reduce appetite and improve digestion by up to 30%." },
  { icon: "🌅", title: "Morning Ritual",   text: "Start your day with warm water + lemon + turmeric. It boosts immunity and kick-starts metabolism." },
  { icon: "🥗", title: "Plate Method",     text: "Fill half your plate with vegetables, ¼ with protein, and ¼ with complex carbs for a balanced meal." },
  { icon: "🍳", title: "Protein First",    text: "Eat protein at the start of your meal — it triggers satiety hormones and reduces total calorie intake." },
  { icon: "🕐", title: "Meal Timing",      text: "Eat dinner before 8 PM. Late-night eating is linked to weight gain and poor sleep quality." },
  { icon: "🌿", title: "Indian Superfoods", text: "Turmeric, Amla, Moringa, and Ashwagandha are powerful Indian superfoods with proven health benefits." },
  { icon: "🧘", title: "Mindful Eating",   text: "Chew each bite 20–30 times. It improves digestion, nutrient absorption, and reduces overeating." },
  { icon: "🌾", title: "Choose Whole Grains", text: "Switch from white rice/maida to brown rice, millets (jowar, bajra, ragi) for better fibre and nutrition." },
  { icon: "🫐", title: "Colourful Plate",  text: "Eat a rainbow of vegetables daily — each colour provides different phytonutrients your body needs." },
  { icon: "💪", title: "Pre-workout Snack", text: "Eat a banana + 10 almonds 45 min before exercise for sustained energy without feeling heavy." },
];

// ══════════════════════════════════════════════════════════════════════════════
//  Initialisation
// ══════════════════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initWaterTracker();
  populateFoodTable();
  injectDailyTip();
  addWelcomeMessage();
  checkAgentStatus();
  loadSavedProfile();
});

// ── Agent Status ──────────────────────────────────────────────────────────────
async function checkAgentStatus() {
  try {
    const res  = await fetch("/api/status");
    const data = await res.json();
    App.agentName = data.agent;
    document.getElementById("chatAgentName").textContent = data.agent;
    const badge     = document.getElementById("agentStatus");
    const statusDot = badge.querySelector(".status-dot");
    const statusTxt = badge.querySelector(".status-text");
    if (data.mode === "live") {
      badge.className = "status-badge status-live";
      statusTxt.textContent = "Live — Watsonx.ai";
    } else {
      badge.className = "status-badge status-demo";
      statusTxt.textContent = "Demo Mode";
    }
  } catch (e) {
    document.getElementById("agentStatus").innerHTML =
      '<span class="status-dot"></span><span class="status-text">Offline</span>';
  }
}

// ── Theme ─────────────────────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem("nutriTheme") || "light";
  setTheme(saved);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("nutriTheme", theme);
  const icon = document.getElementById("themeIcon");
  if (icon) icon.className = theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-fill";
}

document.getElementById("themeToggle")?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});

// ── Tab Navigation ────────────────────────────────────────────────────────────
function showTab(tabId) {
  // Hide hero on first navigation away from default
  document.getElementById("heroSection").style.display = "none";

  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tabId);
  });
  const pane = document.getElementById(`tab-${tabId}`);
  if (pane) pane.classList.add("active");
  App.currentTab = tabId;

  // Lazy init for dashboard macro ring
  if (tabId === "dashboard" && App.bmiData) updateMacroRing(App.bmiData);
}

// ══════════════════════════════════════════════════════════════════════════════
//  Chat
// ══════════════════════════════════════════════════════════════════════════════
function addWelcomeMessage() {
  const msgs = document.getElementById("chatMessages");
  msgs.innerHTML = "";
  addMessage("bot", `👋 Hi there! I'm **${App.agentName}**, your AI Nutrition Agent powered by IBM Watsonx.ai Granite models.\n\nI can help you with personalized meal plans, calorie analysis, BMI calculation, and family diet recommendations — with a special focus on Indian cuisine! 🍛\n\nTry clicking one of the quick prompts below, or ask me anything about nutrition!`);
}

function addMessage(role, content) {
  const msgs    = document.getElementById("chatMessages");
  const row     = document.createElement("div");
  row.className = `msg-row ${role}`;
  const now     = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const avatarHtml = role === "bot"
    ? `<div class="msg-avatar bot"><i class="bi bi-robot"></i></div>`
    : `<div class="msg-avatar user"><i class="bi bi-person-fill"></i></div>`;

  const rendered = role === "bot"
    ? (typeof marked !== "undefined" ? marked.parse(content) : content)
    : escapeHtml(content);

  row.innerHTML = `
    ${avatarHtml}
    <div>
      <div class="msg-bubble ${role}">${rendered}</div>
      <div class="msg-time">${now}</div>
    </div>`;

  msgs.appendChild(row);
  msgs.scrollTop = msgs.scrollHeight;
  return row;
}

function addTypingIndicator() {
  const msgs = document.getElementById("chatMessages");
  const row  = document.createElement("div");
  row.className = "msg-row bot";
  row.id = "typingIndicator";
  row.innerHTML = `
    <div class="msg-avatar bot"><i class="bi bi-robot"></i></div>
    <div class="msg-bubble bot">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;
  msgs.appendChild(row);
  msgs.scrollTop = msgs.scrollHeight;
}

function removeTypingIndicator() {
  document.getElementById("typingIndicator")?.remove();
}

async function sendMessage() {
  const input = document.getElementById("chatInput");
  const msg   = input.value.trim();
  if (!msg) return;

  input.value = "";
  autoResizeTextarea(input);
  document.getElementById("sendBtn").disabled = true;
  document.getElementById("quickPrompts").style.display = "none";

  addMessage("user", msg);
  addTypingIndicator();

  try {
    const res  = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg }),
    });
    const data = await res.json();
    removeTypingIndicator();
    if (data.error) {
      addMessage("bot", `❌ Error: ${data.error}`);
    } else {
      addMessage("bot", data.response);
    }
  } catch (err) {
    removeTypingIndicator();
    addMessage("bot", "⚠️ Network error. Please check your connection and try again.");
  } finally {
    document.getElementById("sendBtn").disabled = false;
    input.focus();
  }
}

function handleChatKeydown(e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResizeTextarea(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 120) + "px";
}

function sendQuickPrompt(btn) {
  document.getElementById("chatInput").value = btn.textContent.replace(/^[^\w]+/, "").trim();
  sendMessage();
  showTab("chat");
}

function clearChat() {
  fetch("/api/clear-session", { method: "POST" })
    .then(() => addWelcomeMessage())
    .catch(() => addWelcomeMessage());
  document.getElementById("quickPrompts").style.display = "";
  showToast("Chat Cleared", "Chat history has been cleared.");
}

// ══════════════════════════════════════════════════════════════════════════════
//  Profile
// ══════════════════════════════════════════════════════════════════════════════
async function saveQuickProfile() {
  const profile = {
    name:   document.getElementById("qpName").value,
    age:    +document.getElementById("qpAge").value,
    gender: document.getElementById("qpGender").value,
    weight: +document.getElementById("qpWeight").value,
    height: +document.getElementById("qpHeight").value,
    goal:   document.getElementById("qpGoal").value,
    diet_preference: document.getElementById("qpDiet").value,
  };

  if (!profile.age || !profile.weight || !profile.height) {
    showToast("Missing Info", "Please fill in age, weight, and height.", "warning");
    return;
  }

  try {
    await fetch("/api/save-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    localStorage.setItem("nutriProfile", JSON.stringify(profile));
    showToast("Profile Saved", `Profile for ${profile.name || "you"} has been saved!`, "success");

    // Also auto-calculate BMI
    document.getElementById("bmiWeight").value  = profile.weight;
    document.getElementById("bmiHeight").value  = profile.height;
    document.getElementById("bmiAge").value     = profile.age;
    document.getElementById("bmiGender").value  = profile.gender;
  } catch (e) {
    showToast("Error", "Could not save profile.", "error");
  }
}

function loadSavedProfile() {
  const saved = localStorage.getItem("nutriProfile");
  if (!saved) return;
  try {
    const p = JSON.parse(saved);
    if (p.name)   document.getElementById("qpName").value   = p.name;
    if (p.age)    document.getElementById("qpAge").value    = p.age;
    if (p.gender) document.getElementById("qpGender").value = p.gender;
    if (p.weight) document.getElementById("qpWeight").value = p.weight;
    if (p.height) document.getElementById("qpHeight").value = p.height;
    if (p.goal)   document.getElementById("qpGoal").value   = p.goal;
    if (p.diet_preference) document.getElementById("qpDiet").value = p.diet_preference;
  } catch (e) { /* ignore */ }
}

// ══════════════════════════════════════════════════════════════════════════════
//  BMI Calculator
// ══════════════════════════════════════════════════════════════════════════════
async function calculateBMI() {
  const weight   = +document.getElementById("bmiWeight").value;
  const height   = +document.getElementById("bmiHeight").value;
  const age      = +document.getElementById("bmiAge").value;
  const gender   = document.getElementById("bmiGender").value;
  const activity = document.getElementById("bmiActivity").value;

  if (!weight || !height || !age) {
    showToast("Missing Fields", "Please fill in weight, height, and age.", "warning");
    return;
  }

  const btn = document.querySelector("#tab-bmi .btn-primary-custom");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Calculating…';

  try {
    const res  = await fetch("/api/calculate-bmi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight, height, age, gender, activity }),
    });
    const data = await res.json();
    if (data.error) { showToast("Error", data.error, "error"); return; }

    App.bmiData = data;
    renderBMIResult(data);
    updateDashboardStats(data);
    moveBMIPointer(data.bmi);
  } catch (e) {
    showToast("Error", "Could not calculate BMI.", "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-calculator me-2"></i>Calculate Now';
  }
}

function renderBMIResult(d) {
  const colorMap = { success: "#16a34a", warning: "#d97706", danger: "#dc2626", info: "#3b82f6" };
  const color = colorMap[d.color] || colorMap.info;

  document.getElementById("bmiResult").innerHTML = `
    <div class="card h-100 bmi-result-card">
      <div class="card-header"><i class="bi bi-clipboard2-data me-2"></i>Your Results</div>
      <div class="card-body">
        <div class="text-center mb-4">
          <div class="bmi-big-number" style="color:${color}">${d.bmi}</div>
          <span class="bmi-category-badge" style="background:${color}22;color:${color}">${d.category}</span>
          <div class="text-muted small mt-2">Body Mass Index</div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6">
            <div class="calorie-goal-card">
              <div class="calorie-goal-val text-success">${d.bmr.toLocaleString()}</div>
              <div class="text-muted small">BMR (kcal/day)</div>
            </div>
          </div>
          <div class="col-6">
            <div class="calorie-goal-card">
              <div class="calorie-goal-val" style="color:var(--primary)">${d.tdee.toLocaleString()}</div>
              <div class="text-muted small">TDEE (kcal/day)</div>
            </div>
          </div>
        </div>

        <div class="mb-3">
          <div class="fw-semibold small mb-2">Daily Calorie Goals</div>
          <div class="row g-2">
            <div class="col-4">
              <div class="calorie-goal-card">
                <div class="calorie-goal-val text-info">${d.weight_goal.lose_weight.toLocaleString()}</div>
                <div class="text-muted" style="font-size:0.7rem">Lose Weight</div>
              </div>
            </div>
            <div class="col-4">
              <div class="calorie-goal-card" style="border:1px solid var(--primary)">
                <div class="calorie-goal-val" style="color:var(--primary)">${d.weight_goal.maintain.toLocaleString()}</div>
                <div class="text-muted" style="font-size:0.7rem">Maintain</div>
              </div>
            </div>
            <div class="col-4">
              <div class="calorie-goal-card">
                <div class="calorie-goal-val text-warning">${d.weight_goal.gain_weight.toLocaleString()}</div>
                <div class="text-muted" style="font-size:0.7rem">Gain Weight</div>
              </div>
            </div>
          </div>
        </div>

        <div class="mb-3">
          <div class="fw-semibold small mb-2">Daily Macro Targets</div>
          <div class="row g-2">
            <div class="col-4 text-center">
              <div class="fw-bold text-primary">${d.macros.protein_g}g</div>
              <div class="text-muted" style="font-size:0.7rem">Protein</div>
              <div class="progress mt-1" style="height:4px"><div class="progress-bar bg-primary" style="width:30%"></div></div>
            </div>
            <div class="col-4 text-center">
              <div class="fw-bold" style="color:var(--orange)">${d.macros.carbs_g}g</div>
              <div class="text-muted" style="font-size:0.7rem">Carbs</div>
              <div class="progress mt-1" style="height:4px"><div class="progress-bar" style="width:40%;background:var(--orange)"></div></div>
            </div>
            <div class="col-4 text-center">
              <div class="fw-bold" style="color:var(--purple)">${d.macros.fat_g}g</div>
              <div class="text-muted" style="font-size:0.7rem">Fat</div>
              <div class="progress mt-1" style="height:4px"><div class="progress-bar" style="width:30%;background:var(--purple)"></div></div>
            </div>
          </div>
        </div>

        <button class="btn btn-outline-secondary w-100 btn-sm mt-1"
          onclick="askBMIAdvice(${d.bmi}, '${d.category}', ${d.tdee})">
          <i class="bi bi-chat-dots me-1"></i>Get AI Nutrition Advice
        </button>
      </div>
    </div>`;
}

function moveBMIPointer(bmi) {
  // Scale: underweight < 18.5 | normal 18.5-25 | overweight 25-30 | obese 30+
  // Map to 0-100%
  let pct = 0;
  if (bmi < 10)      pct = 0;
  else if (bmi < 18.5) pct = (bmi / 18.5) * 25;
  else if (bmi < 25)   pct = 25 + ((bmi - 18.5) / 6.5) * 25;
  else if (bmi < 30)   pct = 50 + ((bmi - 25) / 5) * 25;
  else                  pct = Math.min(75 + ((bmi - 30) / 10) * 25, 100);
  document.getElementById("bmiPointer").style.left = pct + "%";
}

function updateDashboardStats(d) {
  document.getElementById("dashCalories").textContent = d.tdee.toLocaleString();
  document.getElementById("dashProtein").textContent  = d.macros.protein_g;
  document.getElementById("dashCarbs").textContent    = d.macros.carbs_g;
  document.getElementById("dashFat").textContent      = d.macros.fat_g;
  document.getElementById("calorieSlider").max        = Math.round(d.tdee * 1.3);
  updateMacroRing(d);
  document.getElementById("ringCalText").textContent = d.tdee;
}

function updateMacroRing(d) {
  const circ = 2 * Math.PI * 75; // circumference of r=75
  const protein_pct = 0.30, carbs_pct = 0.40, fat_pct = 0.30;

  // Stacked dashes: protein → carbs → fat
  const proteinDash = circ * protein_pct;
  const carbsDash   = circ * carbs_pct;
  const fatDash     = circ * fat_pct;

  const rP = document.getElementById("ringProtein");
  const rC = document.getElementById("ringCarbs");
  const rF = document.getElementById("ringFat");

  if (!rP) return;
  const gap = 4;
  rP.style.strokeDasharray  = `${proteinDash - gap} ${circ - proteinDash + gap}`;
  rP.style.strokeDashoffset = 0;
  rC.style.strokeDasharray  = `${carbsDash - gap} ${circ - carbsDash + gap}`;
  rC.style.strokeDashoffset = -(proteinDash);
  rF.style.strokeDasharray  = `${fatDash - gap} ${circ - fatDash + gap}`;
  rF.style.strokeDashoffset = -(proteinDash + carbsDash);
}

async function askBMIAdvice(bmi, category, tdee) {
  showTab("chat");
  const msg = `My BMI is ${bmi} (${category}) and my daily calorie need is ${tdee} kcal. Please give me personalized nutrition advice and a simple meal plan to improve my health.`;
  document.getElementById("chatInput").value = msg;
  await sendMessage();
}

// ══════════════════════════════════════════════════════════════════════════════
//  Meal Plan
// ══════════════════════════════════════════════════════════════════════════════
let selectedDays = 3;

function selectDays(days, btn) {
  selectedDays = days;
  document.querySelectorAll("#daysSelector .btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

async function generateMealPlan() {
  const goal     = document.getElementById("mpGoal").value;
  const dietType = document.getElementById("mpDietType").value;
  const calories = +document.getElementById("mpCalories").value;
  const cuisine  = document.getElementById("mpCuisine").value;
  const conditions = [...document.querySelectorAll("#healthConditions input:checked")]
    .map(el => el.value);

  const btn = document.getElementById("mealPlanBtn");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Generating with AI…';

  const output = document.getElementById("mealPlanOutput");
  output.innerHTML = `
    <div class="text-center py-5">
      <div class="spinner-border text-primary mb-3" role="status"></div>
      <div class="text-muted">AI is crafting your personalised ${selectedDays}-day ${dietType} meal plan…</div>
    </div>`;

  try {
    const res = await fetch("/api/meal-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goal, calories, diet_type: dietType, days: selectedDays,
        cuisine, conditions,
      }),
    });
    const data = await res.json();
    if (data.error) {
      output.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
      return;
    }

    const rendered = typeof marked !== "undefined" ? marked.parse(data.plan) : data.plan.replace(/\n/g, "<br>");
    output.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <span class="badge bg-success me-1">${dietType}</span>
          <span class="badge bg-primary me-1">${goal.replace(/_/g," ")}</span>
          <span class="badge bg-secondary">${calories} kcal/day</span>
        </div>
        <small class="text-muted">Generated by ${App.agentName}</small>
      </div>
      <div>${rendered}</div>`;
    document.getElementById("printMealBtn").style.display = "";
  } catch (e) {
    output.innerHTML = `<div class="alert alert-warning">Could not generate meal plan. Please try again.</div>`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-magic me-2"></i>Generate Meal Plan';
  }
}

function printMealPlan() {
  const content = document.getElementById("mealPlanOutput").innerHTML;
  const win = window.open("", "_blank");
  win.document.write(`<!DOCTYPE html><html><head><title>Meal Plan — ${App.agentName}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>body{padding:30px;font-size:14px;}h2,h3{color:#2563eb;}table{width:100%;border-collapse:collapse;}
    th{background:#dbeafe;padding:8px;}td{padding:6px;border-bottom:1px solid #ddd;}</style>
    </head><body><h4>${App.agentName} — Personalised Meal Plan</h4><hr>${content}</body></html>`);
  win.document.close();
  win.print();
}

// ══════════════════════════════════════════════════════════════════════════════
//  Food Nutrition Lookup
// ══════════════════════════════════════════════════════════════════════════════
async function lookupFood() {
  const food = document.getElementById("foodLookupInput").value.trim();
  if (!food) return;

  const result = document.getElementById("foodLookupResult");
  result.innerHTML = `<div class="text-center py-2"><div class="spinner-border spinner-border-sm text-primary"></div></div>`;

  try {
    const res  = await fetch("/api/nutrition-info", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ food }),
    });
    const data = await res.json();
    const rendered = typeof marked !== "undefined" ? marked.parse(data.nutrition) : data.nutrition;
    result.innerHTML = `<div class="border-top pt-2 mt-2">${rendered}</div>`;
  } catch (e) {
    result.innerHTML = `<div class="text-danger small">Lookup failed. Try again.</div>`;
  }
}

// ══════════════════════════════════════════════════════════════════════════════
//  Family Profile
// ══════════════════════════════════════════════════════════════════════════════
function addFamilyMember() {
  // Clear modal fields
  ["fmName","fmAge","fmWeight","fmHeight","fmConditions"].forEach(id => {
    document.getElementById(id).value = "";
  });
  document.getElementById("fmGender").value = "male";
  document.getElementById("fmDiet").value   = "vegetarian";
  new bootstrap.Modal(document.getElementById("addMemberModal")).show();
}

function saveFamilyMember() {
  const name   = document.getElementById("fmName").value.trim();
  const age    = +document.getElementById("fmAge").value;
  if (!name || !age) {
    showToast("Missing Info", "Name and age are required.", "warning");
    return;
  }

  const member = {
    name,
    age,
    gender:     document.getElementById("fmGender").value,
    weight:     +document.getElementById("fmWeight").value || null,
    height:     +document.getElementById("fmHeight").value || null,
    conditions: document.getElementById("fmConditions").value
      .split(",").map(s => s.trim()).filter(Boolean),
    diet: document.getElementById("fmDiet").value,
  };

  App.familyMembers.push(member);
  renderFamilyMembers();
  bootstrap.Modal.getInstance(document.getElementById("addMemberModal")).hide();
  showToast("Member Added", `${member.name} has been added to the family profile.`, "success");
}

function renderFamilyMembers() {
  const list = document.getElementById("familyMembersList");
  const actions = document.getElementById("familyActions");

  if (App.familyMembers.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="bi bi-people"></i></div>
        <h6>No Members Added</h6>
        <p class="text-muted small">Add family members to get age-appropriate diet recommendations.</p>
      </div>`;
    actions.style.display = "none";
    return;
  }

  list.innerHTML = App.familyMembers.map((m, i) => `
    <div class="family-member-card">
      <div class="member-avatar">${m.name.charAt(0).toUpperCase()}</div>
      <div class="member-info">
        <div class="member-name">${m.name}</div>
        <div class="member-meta">
          ${m.age} yrs · ${m.gender} · ${m.diet}
          ${m.conditions.length ? `· <span class="text-warning">${m.conditions.join(", ")}</span>` : ""}
        </div>
      </div>
      <button class="btn btn-icon btn-sm ms-auto" onclick="removeFamilyMember(${i})" title="Remove">
        <i class="bi bi-trash3"></i>
      </button>
    </div>`).join("");

  actions.style.display = "";

  // Save to server
  fetch("/api/save-family", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ members: App.familyMembers }),
  });
}

function removeFamilyMember(idx) {
  App.familyMembers.splice(idx, 1);
  renderFamilyMembers();
}

async function getFamilyPlan() {
  if (App.familyMembers.length === 0) {
    showToast("No Members", "Please add family members first.", "warning");
    return;
  }

  const btn = document.querySelector("#tab-family .btn-primary-custom");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Generating…';

  const output = document.getElementById("familyPlanOutput");
  output.innerHTML = `
    <div class="text-center py-5">
      <div class="spinner-border text-primary mb-3"></div>
      <div class="text-muted">Creating personalised plan for ${App.familyMembers.length} family members…</div>
    </div>`;

  try {
    const res  = await fetch("/api/family-plan", { method: "POST" });
    const data = await res.json();
    if (data.error) {
      output.innerHTML = `<div class="alert alert-warning">${data.error}</div>`;
      return;
    }
    const rendered = typeof marked !== "undefined" ? marked.parse(data.plan) : data.plan;
    output.innerHTML = `
      <div class="d-flex align-items-center gap-2 mb-3">
        ${App.familyMembers.map(m =>
          `<span class="badge bg-primary">${m.name}</span>`
        ).join("")}
      </div>
      <div>${rendered}</div>`;
  } catch (e) {
    output.innerHTML = `<div class="alert alert-warning">Could not generate family plan. Try again.</div>`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-magic me-2"></i>Generate Family Plan';
  }
}

// ══════════════════════════════════════════════════════════════════════════════
//  Dashboard Utilities
// ══════════════════════════════════════════════════════════════════════════════
function initWaterTracker() {
  const tracker = document.getElementById("waterTracker");
  tracker.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    const glass = document.createElement("div");
    glass.className = "water-glass";
    glass.textContent = "🥛";
    glass.title = `Glass ${i + 1}`;
    glass.onclick = () => toggleWater(i);
    tracker.appendChild(glass);
  }
}

function toggleWater(idx) {
  const glasses = document.querySelectorAll(".water-glass");
  const clickedFilled = glasses[idx].classList.contains("filled");

  // Fill up to clicked index or clear all after idx
  glasses.forEach((g, i) => {
    g.classList.toggle("filled", !clickedFilled ? i <= idx : i < idx);
    g.textContent = g.classList.contains("filled") ? "💧" : "🥛";
  });

  App.waterCount = clickedFilled ? idx : idx + 1;
  document.getElementById("waterCount").textContent = `${App.waterCount} / 8 glasses`;
}

function updateCalorieSlider(val) {
  document.getElementById("calorieConsumedLabel").textContent = `${val} kcal`;
  const max = +document.getElementById("calorieSlider").max || 2000;
  const pct = Math.min((val / max) * 100, 100);
  document.getElementById("calorieProgress").style.width = pct + "%";
}

function updateStepsSlider(val) {
  document.getElementById("stepsLabel").textContent =
    `${Number(val).toLocaleString()} / 10,000`;
  document.getElementById("stepsProgress").style.width =
    Math.min((val / 10000) * 100, 100) + "%";
}

// ── Food Table ────────────────────────────────────────────────────────────────
function populateFoodTable() {
  const tbody = document.getElementById("foodTableBody");
  tbody.innerHTML = INDIAN_FOODS.map(f => `
    <tr>
      <td class="fw-medium">${f.name}</td>
      <td class="text-muted">${f.serving}</td>
      <td><strong>${f.cal}</strong></td>
      <td>${f.protein}g</td>
      <td>${f.carbs}g</td>
      <td>${f.fat}g</td>
      <td><span class="badge-cat badge-${f.cat}">${f.cat}</span></td>
    </tr>`).join("");
}

function filterFoodTable(query) {
  const q = query.toLowerCase();
  const rows = document.querySelectorAll("#foodTableBody tr");
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
  });
}

// ── Daily Tip ─────────────────────────────────────────────────────────────────
function injectDailyTip() {
  const tip = DAILY_TIPS[new Date().getDay() % DAILY_TIPS.length];
  document.getElementById("dailyTip").innerHTML = `
    <div style="font-size:2rem;margin-bottom:8px">${tip.icon}</div>
    <div class="fw-semibold text-primary small mb-1">${tip.title}</div>
    <div class="text-muted small">${tip.text}</div>`;
}

// ══════════════════════════════════════════════════════════════════════════════
//  Toast Notifications
// ══════════════════════════════════════════════════════════════════════════════
function showToast(title, message, type = "info") {
  document.getElementById("toastTitle").textContent = title;
  document.getElementById("toastBody").textContent  = message;
  const toast = new bootstrap.Toast(document.getElementById("appToast"), { delay: 3500 });
  toast.show();
}

// ── Utility ───────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
            .replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}
