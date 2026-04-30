# AI Interview Assistant — README

This README provides complete setup instructions, architecture details, and design decisions for the AI-powered Interview Assistant project. All notes are based on the uploaded project files such as `server.py`, `.env`, `app.js`, `index.html`, `styles.css`, and related libraries.

---

## 📌 Overview

This project is a web-based AI Interview Simulator. Users select interview categories (HR, Technical, Behavioral), answer questions, and receive AI‑generated feedback using Google's Gemini API.

Frontend: HTML/CSS/JavaScript
Backend: FastAPI (Python)
AI Model: Google Gemini (via `google-generativeai` SDK)

---

## 🚀 Features

* AI‑generated interview questions
* Real‑time feedback messages
* Chat-style interface
* Category‑based question generation
* Backend using FastAPI
* Environment-based API key configuration

---

## 📂 Project Structure

```
project/
│
├── server.py               # FastAPI backend
├── requirements.txt        # Python dependencies
├── .env                    # API key
│
├── static/
│   ├── app.js              # Frontend logic
│   ├── styles.css          # Styles
│   └── index.html          # UI markup
│
├── .gitignore
└── README.md
```

> Note: Some auto-generated Python package files may appear but are not required for development.

---

📸 Screenshots
Home Page <img width="855" height="481" alt="image" src="https://github.com/user-attachments/assets/1b3e0ac1-376c-4689-8036-030ee4ac5603" />
Result Page <img width="850" height="477" alt="image" src="https://github.com/user-attachments/assets/b1a7e7f5-b11d-43df-b983-ec3db79000d9" />


## 🛠️ Setup Instructions

### 1️⃣ Install Python

Ensure you have Python **3.10+** installed.

Check version:

```
python --version
```

---

### 2️⃣ Create Virtual Environment

```
python -m venv venv
source venv/bin/activate       # Linux/Mac
venv\Scripts\activate          # Windows
```

---

### 3️⃣ Install Dependencies

```
pip install -r requirements.txt
```

---

### 4️⃣ Configure Environment Variables

Create a `.env` file with:

```
GEMINI_API_KEY=YOUR_API_KEY_HERE
```

**⚠️ No spaces around the ****``****.**

---

### 5️⃣ Run the Backend Server

```
uvicorn server:app --reload
```

Backend will run at:

```
http://127.0.0.1:8000
```

---

### 6️⃣ Open Frontend

Place `index.html`, `app.js`, and `styles.css` in a folder named `static/`. FastAPI serves frontend from:

```
http://127.0.0.1:8000
```

Just open this URL in a browser.

---

## 🧩 Application Architecture

### 🟦 1. Frontend (Client)

Files: `index.html`, `app.js`, `styles.css`

**Responsibilities:**

* Provides UI for interview interaction
* Sends user input to backend via `fetch('/interview')`
* Displays AI responses in chat format
* Manages interview categories & questions

**Key logic in ****``****:**

* `startInterview()` — initializes category selection
* `simulateInterview()` — handles question/answer flow
* `sendToBackend(prompt)` — sends prompt to backend and expects JSON

---

### 🟩 2. Backend (FastAPI)

File: `server.py`

**Responsibilities:**

* Load `.env` variables
* Configure Google Generative AI SDK
* Define endpoint `/interview`
* Generate content via Gemini model

**Flow:**

```
Frontend → POST /interview → Generate AI Response → JSON → Frontend
```

**Important Decision:** Backend should always return JSON, even on errors. This prevents `Unexpected token` errors on the frontend.

---

### 🟥 3. AI Layer (Gemini)

Uses:

```
genai.GenerativeModel("gemini-2.5-flash")
```

**Design Choices:**

* Gemini 2.5 Flash model chosen for speed
* `.generate_content(prompt)` used for dynamic Q&A
* Response is extracted via `.text`

---

## 🧠 Design Decisions

### ✔ Simplified Backend

* Only one endpoint: `/interview`
* Keeps architecture clean and beginner‑friendly
* Easy to extend with additional endpoints later

### ✔ Static File Serving via FastAPI

* The project uses `StaticFiles(directory="static")`
* Ensures everything can run locally without a separate web server

### ✔ Environment Variable Security

* API keys not hardcoded
* `.env` kept out of git via `.gitignore`

### ✔ Client‑Side Chat Simulation

* Interview flow built entirely in JavaScript
* Reduces backend load and keeps UX responsive

### ✔ Model Abstraction

* `generate_content` allows flexible prompt design
* Prompts built in JS allow dynamic question construction

