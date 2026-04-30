// =========================
//   VOICE INTERVIEW FRONTEND
//   USING FASTAPI BACKEND
// =========================

// UI References
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const chat = document.getElementById("chat");
const statusEl = document.getElementById("status");
const transcriptEl = document.getElementById("transcript");
const downloadBtn = document.getElementById("downloadTranscript");
const autoSpeakEl = document.getElementById("autoSpeak");
const preprocessFillerEl = document.getElementById("preprocessFiller");
const micWave = document.getElementById("micWave");
const uiMode = document.getElementById("uiMode");

// Conversation memory
let conversation = []; // {role: 'user' | 'ai', text: string}
let recognition = null;
let isRunning = false;

// Interview system prompt (short & iterative)
const SYSTEM_PROMPT = `
You are a concise technical interviewer.
First ask the user: "Which skills would you like to be interviewed on?"
Ask only one question at a time.
After the user's answer, give short (1–2 line) constructive feedback and immediately ask the next question.
Keep conversation iterative and focused.
`;

// ------------------------------
// Utility — Escape HTML
// ------------------------------
function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// ------------------------------
// Utility — Add message to UI
// ------------------------------
function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = "message " + (role === "user" ? "user" : "ai");
  div.innerHTML = `
    <div class="role">${role === "user" ? "You" : "Interviewer"}</div>
    <div class="text">${escapeHtml(text)}</div>
  `;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;

  transcriptEl.value += `${role.toUpperCase()}: ${text}\n`;
}

// ------------------------------
// Preprocessing before sending
// ------------------------------
function preprocess(text) {
  let t = text.toLowerCase();
  t = t.replace(/[*#@]/g, "");          // remove symbols

  if (preprocessFillerEl.checked) {
    t = t.replace(/\b(um+|uh+|like|you know|i mean)\b/gi, " ");
  }

  t = t.replace(/[^\w\s?]/g, " ");       // remove punctuation except '?'
  t = t.replace(/\s+/g, " ").trim();
  return t;
}

// ------------------------------
// Send prompt to FastAPI backend
// ------------------------------
async function sendToBackend(prompt) {
  const res = await fetch("/interview", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ prompt })
  });

  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json.response;
}

// ------------------------------
// Speak text using Web Speech API
// ------------------------------
function speakText(text) {
  if (!("speechSynthesis" in window)) return;

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = 1.0;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length) {
    utter.voice = voices.find(v => v.lang.includes("en")) || voices[0];
  }

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

// ------------------------------
// Start speech recognition (Chrome)
// ------------------------------
function startRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert("Your browser does not support Web Speech API. Please use Chrome/Edge.");
    return;
  }

  recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onstart = () => {
    statusEl.innerText = "Status: Listening…";
    micWave.classList.add("listening");
    isRunning = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;
  };

  recognition.onerror = (err) => {
    console.error("STT Error:", err);
  };

  recognition.onend = () => {
    statusEl.innerText = "Status: Stopped";
    micWave.classList.remove("listening");
    isRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };

  recognition.onresult = async (event) => {
    const result = event.results[event.results.length - 1][0].transcript.trim();
    if (!result) return;

    addMessage("user", result);

    const cleaned = preprocess(result);
    conversation.push({ role: "user", text: cleaned });

    let finalPrompt = SYSTEM_PROMPT + "\n\nConversation:\n";

    for (const c of conversation) {
      finalPrompt += `${c.role === "user" ? "User" : "Interviewer"}: ${c.text}\n`;
    }

    finalPrompt += "\nInterviewer:";

    try {
      statusEl.innerText = "Status: Thinking…";

      const aiResponse = await sendToBackend(finalPrompt);
      const reply = aiResponse.trim();

      addMessage("ai", reply);
      conversation.push({ role: "ai", text: reply });

      if (autoSpeakEl.checked) speakText(reply);

      statusEl.innerText = "Status: Listening…";

    } catch (e) {
      addMessage("ai", "Error: " + e.message);
      statusEl.innerText = "Status: Error";
    }
  };

  recognition.start();
}

// ------------------------------
// Stop recognition
// ------------------------------
function stopRecognition() {
  if (recognition) recognition.stop();
}

// ------------------------------
// Download transcript
// ------------------------------
downloadBtn.onclick = () => {
  const blob = new Blob([transcriptEl.value], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "interview_transcript.txt";
  a.click();
};

// ------------------------------
// Start Interview
// ------------------------------
startBtn.onclick = () => {
  chat.innerHTML = "";
  transcriptEl.value = "";
  conversation = [];

  const intro =
    "Hello! I am your interviewer. Tell me which skills you want to be interviewed on.";
  addMessage("ai", intro);
  conversation.push({ role: "ai", text: intro });

  speakText(intro);

  startRecognition();
};

// ------------------------------
// Stop Interview
// ------------------------------
stopBtn.onclick = () => stopRecognition();
