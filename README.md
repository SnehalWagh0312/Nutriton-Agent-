# 🥗 AI Nutrition Agent — IBM Watsonx.ai + Flask

An AI-powered Nutrition Agent web application built with **Python Flask** and **IBM Watsonx.ai Granite Models**. Features a modern responsive UI with chat interface, nutrition dashboard, meal planning, BMI calculator, and family profile support.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **AI Chat** | Conversational nutrition assistant powered by IBM Granite models |
| 📊 **Nutrition Dashboard** | Macro ring, calorie stats, water tracker, food lookup |
| 🗓️ **Meal Plan Generator** | 1/3/7-day Indian meal plans with calorie targets |
| 🧮 **BMI Calculator** | BMR, TDEE, macro targets with animated visual scale |
| 👨‍👩‍👧‍👦 **Family Profiles** | Multi-member family diet planning |
| 🍛 **Indian Food DB** | 40+ Indian foods with nutritional data |
| 🌙 **Dark Mode** | Full light/dark theme with persistence |
| 📱 **Mobile Responsive** | Bootstrap 5, works on all screen sizes |

---

## 🏗️ Project Structure

```
nutrition-agent/
├── app.py                  ← Flask backend + AGENT_INSTRUCTIONS
├── requirements.txt        ← Python dependencies
├── .env.example            ← Environment variable template
├── .env                    ← Your actual credentials (never commit!)
├── templates/
│   └── index.html          ← Main HTML template (Jinja2)
└── static/
    ├── css/
    │   └── style.css       ← Complete stylesheet (light/dark themes)
    └── js/
        └── app.js          ← Frontend logic (chat, BMI, meals, family)
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites

- Python 3.10+ installed
- IBM Cloud account: https://cloud.ibm.com/registration
- IBM Watsonx.ai project created

### 2. Clone / Navigate to project

```bash
cd nutrition-agent
```

### 3. Create virtual environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env and fill in your credentials:
```

Open `.env` and add:
```env
IBM_API_KEY=your_ibm_cloud_api_key_here
WATSONX_PROJECT_ID=your_watsonx_project_id_here
WATSONX_URL=https://us-south.ml.cloud.ibm.com
WATSONX_MODEL_ID=ibm/granite-13b-instruct-v2
FLASK_SECRET_KEY=your-random-secret-key-here
FLASK_DEBUG=false
PORT=5000
```

### 6. Run the application

```bash
python app.py
```

Open your browser at: **http://localhost:5000**

---

## 🔑 Getting IBM Watsonx.ai Credentials

### Step 1 — IBM Cloud API Key
1. Go to https://cloud.ibm.com/iam/apikeys
2. Click **"Create an IBM Cloud API key"**
3. Copy the key → paste into `.env` as `IBM_API_KEY`

### Step 2 — Watsonx.ai Project ID
1. Go to https://dataplatform.cloud.ibm.com/projects/
2. Create a new project (or use existing)
3. Go to **Manage → General** tab
4. Copy the **Project ID** → paste into `.env` as `WATSONX_PROJECT_ID`

### Step 3 — Watsonx.ai Service URL
Choose based on your IBM Cloud region:

| Region | URL |
|--------|-----|
| US South (Dallas) | `https://us-south.ml.cloud.ibm.com` |
| EU Germany | `https://eu-de.ml.cloud.ibm.com` |
| UK South | `https://eu-gb.ml.cloud.ibm.com` |
| Japan Tokyo | `https://jp-tok.ml.cloud.ibm.com` |
| Australia Sydney | `https://au-syd.ml.cloud.ibm.com` |

---

## 🤖 Customizing the Agent (AGENT_INSTRUCTIONS)

The `AGENT_INSTRUCTIONS` section is at the **top of `app.py`**. You can customize:

### Change Agent Name
```python
AGENT_CONFIG = {
    "name": "DietBot",      # ← Change this
    ...
}
```

### Change Tone
```python
    "tone": "professional and clinical",  # or: friendly / motivational / casual
```

### Add Specializations
```python
    "specializations": [
        "Keto diet planning",
        "Intermittent fasting",
        "Athletic performance nutrition",
        # Add your own...
    ],
```

### Modify System Prompt
Edit `SYSTEM_PROMPT` in `app.py` to change the agent's behavior, knowledge focus, response format, or language preferences.

### Change the Granite Model
In `.env`:
```env
# Fastest responses
WATSONX_MODEL_ID=ibm/granite-3-8b-instruct

# Best quality (recommended)
WATSONX_MODEL_ID=ibm/granite-13b-instruct-v2

# Hindi / multilingual support
WATSONX_MODEL_ID=ibm/granite-20b-multilingual
```

---

## 🌐 Deployment

### Option A — Gunicorn (Linux/macOS)

```bash
# Install gunicorn (already in requirements.txt)
pip install gunicorn

# Run with 4 workers
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Option B — IBM Code Engine

```bash
# Login to IBM Cloud
ibmcloud login --apikey $IBM_API_KEY

# Target Code Engine project
ibmcloud ce project select --name nutrition-agent

# Create app
ibmcloud ce app create \
  --name nutrition-agent \
  --image <your-image> \
  --env IBM_API_KEY=$IBM_API_KEY \
  --env WATSONX_PROJECT_ID=$WATSONX_PROJECT_ID \
  --port 5000
```

### Option C — Docker

Create `Dockerfile`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

```bash
docker build -t nutrition-agent .
docker run -p 5000:5000 --env-file .env nutrition-agent
```

### Option D — Render / Railway / Fly.io

1. Push code to GitHub (ensure `.env` is in `.gitignore`)
2. Connect your GitHub repo on the platform
3. Set environment variables in the platform dashboard
4. Deploy — the platform detects Python/Flask automatically

---

## 🛡️ Security Notes

1. **Never commit `.env`** to version control
2. Add `.env` to `.gitignore`:
   ```
   .env
   __pycache__/
   venv/
   *.pyc
   ```
3. Use a strong random `FLASK_SECRET_KEY` in production:
   ```python
   python -c "import secrets; print(secrets.token_hex(32))"
   ```
4. Set `FLASK_DEBUG=false` in production
5. Use HTTPS in production (Nginx/Caddy reverse proxy)

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| `ibm-watsonx-ai not installed` | Run `pip install ibm-watsonx-ai` |
| `Demo mode` shown in UI | Check `IBM_API_KEY` and `WATSONX_PROJECT_ID` in `.env` |
| 401 Unauthorized | Regenerate API key at cloud.ibm.com/iam/apikeys |
| 404 Model not found | Check model ID at watsonx.ai → Foundation Models catalog |
| Port already in use | Change `PORT=5001` in `.env` |
| `ModuleNotFoundError: flask` | Activate your venv: `venv\Scripts\activate` |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Flask | ≥3.0 | Web framework |
| python-dotenv | ≥1.0 | Environment variable loading |
| ibm-watsonx-ai | ≥1.1 | IBM Watsonx.ai SDK |
| gunicorn | ≥21.2 | Production WSGI server |

---

## 💡 Sample Questions to Ask the Agent

- *"Create a 7-day vegetarian meal plan for weight loss at 1600 kcal"*
- *"What is the calorie count of Chole Bhature?"*
- *"Give me a high-protein diet plan for muscle gain"*
- *"Plan a diet for my family: husband (45, diabetic), wife (40), son (15), daughter (8)"*
- *"What are the best Indian foods for someone with PCOS?"*
- *"How many calories do I burn in 30 minutes of yoga?"*
- *"Give me a healthy twist on Butter Chicken with less calories"*

---

## 🙏 Credits

- **IBM Watsonx.ai** — AI backbone with Granite foundation models
- **Bootstrap 5** — UI framework
- **Marked.js** — Markdown rendering in chat
- Built with ❤️ for healthy India
