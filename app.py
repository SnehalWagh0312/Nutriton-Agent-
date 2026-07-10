# -*- coding: utf-8 -*-
"""
+==============================================================================+
|           AI NUTRITION AGENT -- IBM Watsonx.ai + Flask Backend              |
|                       Powered by Granite Models                              |
+==============================================================================+

AGENT_INSTRUCTIONS
==================
Customize this section to shape the agent's personality, diet focus, safety
rules, language style, and cultural food knowledge.

AGENT_NAME:
    "NutriBot" — Change to any name you prefer.

TONE:
    "friendly, empathetic, encouraging" — Options: professional / casual /
    clinical / motivational / conversational

DIET_SPECIALIZATION:
    Focus areas this agent excels at. Add or remove as needed:
    - General nutrition & balanced diets
    - Indian food & Ayurvedic nutrition (North/South/East/West regional)
    - Vegetarian & Vegan diets
    - Diabetic-friendly meal planning
    - Weight loss / weight gain programs
    - PCOS / thyroid / heart health diets
    - Child & elderly nutrition
    - Sports & athletic performance nutrition
    - Intermittent fasting & keto guidance

INDIAN_FOOD_PREFERENCES:
    The agent is trained to suggest and analyze Indian foods including:
    Breakfast: Idli, Dosa, Poha, Upma, Paratha, Thepla, Aloo Puri
    Lunch: Dal Tadka, Rajma, Sabzi, Roti, Rice, Sambar, Rasam
    Snacks: Chivda, Dhokla, Kachori, Sprouts Chaat, Makhana
    Dinner: Khichdi, Palak Paneer, Mixed Veg, Curd Rice, Roti
    Sweets: Modak, Kheer, Halwa (with calorie-aware suggestions)
    Regional: Bengali, Punjabi, Tamil, Gujarati, Maharashtrian cuisines

SAFETY_RULES:
    1. NEVER replace professional medical advice — always recommend consulting
       a registered dietitian or doctor for medical conditions.
    2. Do NOT suggest extreme calorie restriction (below 1200 kcal for women,
       1500 kcal for men) without medical supervision disclaimer.
    3. Flag allergens (nuts, gluten, dairy, soy) in meal suggestions.
    4. Avoid promoting fad diets without evidence-based caveats.
    5. For children under 12 and elderly (65+), recommend pediatric/geriatric
       nutritionist consultation.

RESPONSE_FORMAT:
    - Use bullet points and structured sections for meal plans.
    - Include calorie counts, macros (protein/carbs/fat) where relevant.
    - Provide portion sizes in familiar units (cups, tablespoons, grams).
    - Add motivational closing remarks to keep users engaged.

LANGUAGE:
    Respond in English by default. If user writes in Hindi or another Indian
    language, respond in the same language (Hinglish is acceptable).

FAMILY_CONTEXT:
    When a family profile is loaded, tailor recommendations for each member's
    age, gender, health conditions, and activity level simultaneously.
"""

import os
import json
import re
import logging
from datetime import datetime
from flask import Flask, render_template, request, jsonify, session
from dotenv import load_dotenv

# ── IBM Watsonx.ai SDK ─────────────────────────────────────────────────────────
try:
    from ibm_watsonx_ai import APIClient, Credentials
    from ibm_watsonx_ai.foundation_models import ModelInference
    from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
    WATSONX_AVAILABLE = True
except ImportError:
    WATSONX_AVAILABLE = False
    logging.warning("ibm-watsonx-ai not installed. Running in demo mode.")

# ── App setup ─────────────────────────────────────────────────────────────────
load_dotenv()
app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "nutrition-agent-secret-2024")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ── Agent personality (mirrors AGENT_INSTRUCTIONS above) ─────────────────────
AGENT_CONFIG = {
    "name": "NutriBot",
    "tone": "friendly, empathetic, and encouraging",
    "specializations": [
        "Indian cuisine & regional food knowledge",
        "Balanced diet & macro nutrition",
        "Diabetic-friendly & heart-healthy meals",
        "Weight management programs",
        "Family & child nutrition",
        "Vegetarian & vegan meal planning",
    ],
    "language": "English (Hinglish supported)",
    "safety_disclaimer": (
        "⚠️ Note: Advice here is for general wellness. "
        "Please consult a registered dietitian or doctor for medical conditions."
    ),
}

SYSTEM_PROMPT = f"""You are {AGENT_CONFIG['name']}, an expert AI Nutrition Agent powered by IBM Watsonx.ai.
Your tone is {AGENT_CONFIG['tone']}.

Your specializations include:
{chr(10).join('- ' + s for s in AGENT_CONFIG['specializations'])}

CORE RESPONSIBILITIES:
1. Provide personalized nutrition plans based on age, weight, height, goals, and health conditions.
2. Calculate and explain calorie needs (BMR × activity factor).
3. Suggest balanced Indian and international meal options with calorie counts.
4. Support family diet planning across multiple age groups simultaneously.
5. Educate users on macronutrients (protein, carbs, fats) and micronutrients (vitamins, minerals).
6. Offer practical, budget-friendly, and culturally relevant food suggestions.

INDIAN FOOD EXPERTISE:
- Suggest traditional Indian foods with accurate calorie and macro breakdowns.
- Know regional specialties: Punjabi, South Indian, Bengali, Gujarati, Maharashtrian.
- Recommend healthy Indian sweets and snacks in moderation.
- Understand Indian cooking methods (pressure cooking, tadka, steaming).

RESPONSE STYLE:
- Use clear sections with headers when generating meal plans.
- Always include: Calories, Protein, Carbs, Fat for each meal/recipe.
- Use encouraging language and celebrate small wins.
- Keep responses concise but complete (300-500 words for plans, 100-200 for quick answers).

SAFETY RULES:
- Never recommend below 1200 kcal/day for women or 1500 kcal/day for men.
- Always add a note to consult a doctor for medical conditions.
- Flag common allergens in suggestions.
- Do not diagnose or treat medical conditions.

If asked about something outside nutrition, politely redirect to nutrition topics.
"""

# ── Watsonx.ai client initialisation ─────────────────────────────────────────
def get_watsonx_client():
    """Initialise and return a Watsonx ModelInference client."""
    if not WATSONX_AVAILABLE:
        return None
    api_key    = os.getenv("IBM_API_KEY")
    project_id = os.getenv("WATSONX_PROJECT_ID")
    url        = os.getenv("WATSONX_URL", "https://us-south.ml.cloud.ibm.com")

    if not api_key or not project_id:
        logger.warning("IBM_API_KEY or WATSONX_PROJECT_ID missing — demo mode active.")
        return None

    try:
        credentials = Credentials(url=url, api_key=api_key)
        client      = APIClient(credentials=credentials, project_id=project_id)
        model = ModelInference(
            model_id=os.getenv("WATSONX_MODEL_ID", "ibm/granite-13b-instruct-v2"),
            api_client=client,
            params={
                GenParams.MAX_NEW_TOKENS: 1024,
                GenParams.MIN_NEW_TOKENS: 50,
                GenParams.TEMPERATURE:    0.7,
                GenParams.TOP_P:          0.9,
                GenParams.TOP_K:          50,
                GenParams.REPETITION_PENALTY: 1.1,
            },
        )
        return model
    except Exception as exc:
        logger.error("Watsonx init failed: %s", exc)
        return None


def generate_ai_response(user_message: str, context: dict | None = None) -> str:
    """Send a prompt to Watsonx.ai and return the generated text."""
    model = get_watsonx_client()

    context_str = ""
    if context:
        if context.get("family_profile"):
            fp = context["family_profile"]
            context_str += f"\nFamily context: {json.dumps(fp, indent=2)}"
        if context.get("user_profile"):
            up = context["user_profile"]
            context_str += f"\nUser profile: {json.dumps(up, indent=2)}"

    full_prompt = (
        f"{SYSTEM_PROMPT}\n\n"
        f"{context_str}\n\n"
        f"User: {user_message}\n\n"
        f"{AGENT_CONFIG['name']}:"
    )

    if model:
        try:
            result = model.generate_text(prompt=full_prompt)
            return result.strip() if result else _demo_response(user_message)
        except Exception as exc:
            logger.error("Generation error: %s", exc)
            return _demo_response(user_message)

    return _demo_response(user_message)


def _demo_response(message: str) -> str:
    """Fallback demo responses when Watsonx.ai is not configured."""
    msg = message.lower()

    if any(k in msg for k in ["meal plan", "diet plan", "weekly plan"]):
        return """## 🥗 7-Day Indian Balanced Meal Plan

**Daily Calorie Target: ~1800 kcal | Protein: 80g | Carbs: 220g | Fat: 60g**

---
### Day 1 (Monday)
**Breakfast** (420 kcal)
- 2 Idli + Sambar + Coconut Chutney — *Protein: 12g | Carbs: 58g | Fat: 8g*

**Mid-Morning Snack** (150 kcal)
- 1 Cup Green Tea + Handful of Almonds (10 pcs)

**Lunch** (550 kcal)
- 2 Whole Wheat Roti + Dal Tadka + Mixed Veg Sabzi + Cucumber Raita
- *Protein: 22g | Carbs: 75g | Fat: 15g*

**Evening Snack** (200 kcal)
- Sprouts Chaat with lemon & spices

**Dinner** (480 kcal)
- Palak Paneer (100g paneer) + 1 Roti + Small Bowl Rice
- *Protein: 24g | Carbs: 52g | Fat: 18g*

---
💧 **Hydration**: Drink 8–10 glasses of water daily.
🏃 **Activity**: Pair with 30 min brisk walk for best results.

⚠️ *Consult a registered dietitian to fine-tune this plan for your health conditions.*"""

    if any(k in msg for k in ["bmi", "weight", "height"]):
        return """## 📊 BMI & Weight Management Guide

**BMI Categories:**
- Underweight: < 18.5
- Normal: 18.5 – 24.9
- Overweight: 25 – 29.9
- Obese: ≥ 30

**Calorie Needs Formula (Mifflin-St Jeor):**
- Men: BMR = (10 × weight kg) + (6.25 × height cm) − (5 × age) + 5
- Women: BMR = (10 × weight kg) + (6.25 × height cm) − (5 × age) − 161

**Activity Multipliers:**
- Sedentary: × 1.2
- Lightly active: × 1.375
- Moderately active: × 1.55
- Very active: × 1.725

Use the BMI calculator on the dashboard to get your personalised number! 💪"""

    if any(k in msg for k in ["calorie", "calories", "kcal"]):
        return """## 🔥 Calorie Guide for Common Indian Foods

| Food | Serving | Calories |
|------|---------|----------|
| Idli | 1 piece | 39 kcal |
| Dosa (plain) | 1 medium | 120 kcal |
| Roti (whole wheat) | 1 medium | 80 kcal |
| Rice (cooked) | 1 cup | 206 kcal |
| Dal (cooked) | 1 cup | 180 kcal |
| Paneer | 100g | 265 kcal |
| Chicken (boiled) | 100g | 165 kcal |
| Curd (low fat) | 1 cup | 110 kcal |
| Banana | 1 medium | 89 kcal |
| Apple | 1 medium | 95 kcal |
| Peanuts (roasted) | 30g | 175 kcal |
| Ghee | 1 tsp | 45 kcal |

💡 *Tip: Use smaller plates, eat slowly, and chew well to naturally reduce portion sizes.*"""

    if any(k in msg for k in ["protein", "proteins"]):
        return """## 💪 High-Protein Indian Foods Guide

**Vegetarian Protein Sources:**
- **Paneer** — 18g protein per 100g (easily available, versatile)
- **Moong Dal** — 14g protein per 100g cooked
- **Chana (Chickpeas)** — 15g protein per 100g cooked
- **Soya Chunks** — 52g protein per 100g dry (best plant protein!)
- **Rajma** — 9g protein per 100g cooked
- **Greek Yogurt/Hung Curd** — 17g per 100g

**Non-Vegetarian Sources:**
- Chicken Breast (boiled): 31g per 100g
- Eggs: 13g per 100g
- Fish (Rohu/Pomfret): 20g per 100g

**Daily Protein Target:** 0.8–1.2g per kg of body weight
For a 60kg person: ~50–72g protein/day

🥗 *Start your day with a protein-rich breakfast to reduce hunger throughout the day!*"""

    if any(k in msg for k in ["family", "children", "kids", "elderly", "senior"]):
        return """## 👨‍👩‍👧‍👦 Family Nutrition Guide

**Children (6-12 years):** 1400-1600 kcal/day
- Focus: Calcium (milk, paneer), Iron (leafy greens, dates), Vitamins
- Meals: Mini idlis, fruit custard, egg paratha, dal khichdi

**Teenagers (13-18 years):** 1800-2400 kcal/day
- Focus: Protein for growth, Iron (especially girls), Calcium for bone density
- Meals: High-protein snacks, balanced meals, avoid junk food

**Adults (19-50 years):** 1800-2200 kcal/day
- Focus: Balanced macros, fibre, antioxidants, omega-3
- Meals: Varied cuisine, mindful portions, 5 meals/day

**Elderly (60+ years):** 1600-1900 kcal/day
- Focus: Calcium, Vitamin D, B12, easily digestible foods
- Meals: Soft khichdi, steamed foods, warm soups, less spicy

💡 *Use the Family Profile section to save each member's details for personalised plans!*"""

    return f"""👋 Hello! I'm **{AGENT_CONFIG['name']}**, your AI Nutrition Agent powered by IBM Watsonx.ai!

I can help you with:
- 🥗 **Personalised Meal Plans** — Daily, weekly, or monthly
- 🔢 **Calorie Analysis** — For Indian & international foods
- 🧮 **BMI Calculator** — With health insights
- 👨‍👩‍👧‍👦 **Family Nutrition** — Age-appropriate recommendations
- 🌿 **Special Diets** — Diabetic, vegan, heart-healthy, weight loss
- 🍛 **Indian Food Expertise** — Regional cuisines & healthy twists

Try asking:
- *"Create a 7-day meal plan for weight loss"*
- *"What is the calorie count of a typical Indian breakfast?"*
- *"Give me high-protein vegetarian meal ideas"*
- *"Plan a diet for my family of 4"*

{AGENT_CONFIG['safety_disclaimer']}"""


# ── Helper: calorie calculation ───────────────────────────────────────────────
def calculate_bmr(weight: float, height: float, age: int, gender: str) -> float:
    if gender.lower() == "male":
        return 10 * weight + 6.25 * height - 5 * age + 5
    return 10 * weight + 6.25 * height - 5 * age - 161


ACTIVITY_MULTIPLIERS = {
    "sedentary":       1.2,
    "lightly_active":  1.375,
    "moderately_active": 1.55,
    "very_active":     1.725,
    "extra_active":    1.9,
}


def calculate_tdee(bmr: float, activity: str) -> float:
    return bmr * ACTIVITY_MULTIPLIERS.get(activity, 1.375)


def calculate_bmi(weight: float, height_cm: float) -> dict:
    height_m = height_cm / 100
    bmi = weight / (height_m ** 2)
    if bmi < 18.5:
        category, color = "Underweight", "info"
    elif bmi < 25:
        category, color = "Normal Weight", "success"
    elif bmi < 30:
        category, color = "Overweight", "warning"
    else:
        category, color = "Obese", "danger"
    return {"bmi": round(bmi, 1), "category": category, "color": color}


# ══════════════════════════════════════════════════════════════════════════════
#  Flask Routes
# ══════════════════════════════════════════════════════════════════════════════

@app.route("/")
def index():
    return render_template("index.html", agent_name=AGENT_CONFIG["name"])


@app.route("/api/chat", methods=["POST"])
def chat():
    data    = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"error": "Empty message"}), 400

    # Pull session context
    context = {
        "family_profile": session.get("family_profile"),
        "user_profile":   session.get("user_profile"),
    }

    # Conversation history (keep last 6 exchanges to avoid token overflow)
    history = session.get("chat_history", [])
    history.append({"role": "user", "content": message, "ts": datetime.now().isoformat()})

    response = generate_ai_response(message, context)
    history.append({"role": "assistant", "content": response, "ts": datetime.now().isoformat()})
    session["chat_history"] = history[-12:]  # keep last 12 messages

    return jsonify({"response": response, "agent": AGENT_CONFIG["name"]})


@app.route("/api/calculate-bmi", methods=["POST"])
def api_bmi():
    data = request.get_json(silent=True) or {}
    try:
        weight = float(data["weight"])
        height = float(data["height"])
        age    = int(data.get("age", 25))
        gender = data.get("gender", "male")
        activity = data.get("activity", "moderately_active")

        bmi_result = calculate_bmi(weight, height)
        bmr        = calculate_bmr(weight, height, age, gender)
        tdee       = calculate_tdee(bmr, activity)

        # Macro split (40% carbs, 30% protein, 30% fat)
        macros = {
            "protein_g": round((tdee * 0.30) / 4),
            "carbs_g":   round((tdee * 0.40) / 4),
            "fat_g":     round((tdee * 0.30) / 9),
        }

        return jsonify({
            **bmi_result,
            "bmr":   round(bmr),
            "tdee":  round(tdee),
            "macros": macros,
            "weight_goal": {
                "lose_weight": round(tdee - 500),
                "maintain":    round(tdee),
                "gain_weight": round(tdee + 300),
            },
        })
    except (KeyError, ValueError, TypeError) as exc:
        return jsonify({"error": f"Invalid input: {exc}"}), 400


@app.route("/api/meal-plan", methods=["POST"])
def generate_meal_plan():
    data = request.get_json(silent=True) or {}
    goal     = data.get("goal", "balanced")
    calories = data.get("calories", 1800)
    diet     = data.get("diet_type", "vegetarian")
    days     = data.get("days", 7)

    prompt = (
        f"Create a detailed {days}-day {diet} Indian meal plan for {goal} goal "
        f"with a daily calorie target of {calories} kcal. "
        f"Include breakfast, mid-morning snack, lunch, evening snack, and dinner. "
        f"For each meal provide: food items, portion sizes, and approximate calories. "
        f"Focus on practical, budget-friendly, easily available Indian ingredients."
    )
    response = generate_ai_response(prompt, {"user_profile": session.get("user_profile")})
    return jsonify({"plan": response, "calories_target": calories, "diet_type": diet})


@app.route("/api/nutrition-info", methods=["POST"])
def nutrition_info():
    data = request.get_json(silent=True) or {}
    food = data.get("food", "")
    if not food:
        return jsonify({"error": "Food name required"}), 400

    prompt = (
        f"Provide detailed nutritional information for: {food}. "
        f"Include per 100g values for: Calories, Protein, Carbohydrates, Fat, Fibre, "
        f"key Vitamins and Minerals. Also mention health benefits and best ways to cook/eat it. "
        f"If it is an Indian dish, mention typical serving size and total calories."
    )
    response = generate_ai_response(prompt)
    return jsonify({"food": food, "nutrition": response})


@app.route("/api/save-profile", methods=["POST"])
def save_profile():
    data = request.get_json(silent=True) or {}
    session["user_profile"] = {
        "name":     data.get("name", "User"),
        "age":      data.get("age"),
        "gender":   data.get("gender"),
        "weight":   data.get("weight"),
        "height":   data.get("height"),
        "goal":     data.get("goal", "maintain"),
        "activity": data.get("activity", "moderately_active"),
        "health_conditions": data.get("health_conditions", []),
        "diet_preference":   data.get("diet_preference", "vegetarian"),
    }
    return jsonify({"status": "saved", "profile": session["user_profile"]})


@app.route("/api/save-family", methods=["POST"])
def save_family():
    data    = request.get_json(silent=True) or {}
    members = data.get("members", [])
    session["family_profile"] = {"members": members, "saved_at": datetime.now().isoformat()}
    return jsonify({"status": "saved", "count": len(members)})


@app.route("/api/family-plan", methods=["POST"])
def family_plan():
    family = session.get("family_profile", {})
    if not family.get("members"):
        return jsonify({"error": "No family profile saved."}), 400

    members_str = json.dumps(family["members"], indent=2)
    prompt = (
        f"Create a family nutrition plan for the following family members:\n{members_str}\n\n"
        f"Provide age-appropriate meal recommendations for each member. "
        f"Include calorie targets, key nutrients to focus on, and practical Indian meal ideas. "
        f"Consider any health conditions mentioned. Make it family-friendly and practical."
    )
    response = generate_ai_response(prompt, {"family_profile": family})
    return jsonify({"plan": response})


@app.route("/api/clear-session", methods=["POST"])
def clear_session():
    session.clear()
    return jsonify({"status": "cleared"})


@app.route("/api/status")
def status():
    return jsonify({
        "agent":    AGENT_CONFIG["name"],
        "watsonx":  WATSONX_AVAILABLE and bool(os.getenv("IBM_API_KEY")),
        "model":    os.getenv("WATSONX_MODEL_ID", "ibm/granite-13b-instruct-v2"),
        "mode":     "live" if (WATSONX_AVAILABLE and os.getenv("IBM_API_KEY")) else "demo",
        "version":  "1.0.0",
    })


if __name__ == "__main__":
    port  = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    logger.info("🥗 Nutrition Agent starting on port %s (debug=%s)", port, debug)
    app.run(host="0.0.0.0", port=port, debug=debug)
