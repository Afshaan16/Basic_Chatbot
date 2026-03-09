# 🤖 AI Chatbot — Spring Boot + React

A production-ready AI chatbot built with **Spring AI** (Java backend) and a polished **React** frontend.

---

## 📁 Project Structure

```
chatbot-backend/          ← Spring Boot Java backend
  src/main/java/com/chatbot/
    ChatbotApplication.java    ← Entry point
    controller/ChatController.java  ← REST endpoints
    service/ChatService.java        ← AI + memory logic
    model/ChatModels.java           ← Request/response models
    config/AppConfig.java           ← CORS + ChatClient bean
  src/main/resources/
    application.properties          ← Config (API keys, etc.)
  Dockerfile                        ← For Railway/Render deploy
  pom.xml

chatbot-frontend/
  ChatApp.jsx              ← Drop into Bolt.new or Vite React app
```

---

## ⚡ Quick Start (Local)

### 1. Backend

```bash
cd chatbot-backend

# Set your API key (OpenAI by default)
export OPENAI_API_KEY=sk-...

# Run
./mvnw spring-boot:run
```

Backend runs at: `http://localhost:8080`

Test it:
```bash
curl -X POST http://localhost:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!", "sessionId": "test-123"}'
```

### 2. Frontend

**Option A — Bolt.new (fastest)**
1. Go to [bolt.new](https://bolt.new)
2. Paste the contents of `ChatApp.jsx`
3. Change `BACKEND_URL` at the top to your backend URL
4. Done!

**Option B — Local Vite**
```bash
npm create vite@latest chatbot-ui -- --template react
cd chatbot-ui
npm install
# Replace src/App.jsx with ChatApp.jsx content
npm run dev
```

---

## 🚀 Deploy in 30 Minutes

### Backend → Railway

1. Push `chatbot-backend/` to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variable: `OPENAI_API_KEY=sk-...`
4. Railway auto-detects the Dockerfile and deploys
5. Copy your Railway URL (e.g. `https://chatbot-xyz.railway.app`)

### Frontend → Vercel

1. In `ChatApp.jsx`, update `BACKEND_URL` to your Railway URL
2. Go to [bolt.new](https://bolt.new), paste `ChatApp.jsx`
3. Click "Deploy" → Vercel (built-in)

### Update CORS

In `application.properties`, add your Vercel URL:
```properties
cors.allowed-origins=http://localhost:3000,https://your-app.vercel.app
```

---

## 🔄 Switch to Claude (Anthropic)

1. In `pom.xml`, comment out OpenAI dependency, uncomment Anthropic
2. In `application.properties`, comment out OpenAI config, uncomment Anthropic
3. Set env var: `ANTHROPIC_API_KEY=sk-ant-...`

---

## 🗂️ API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Send message, get reply |
| `DELETE` | `/api/chat/{sessionId}` | Clear conversation |
| `GET` | `/api/chat/health` | Health check |

### POST /api/chat
```json
// Request
{ "message": "Hello!", "sessionId": "abc-123" }

// Response
{ "reply": "Hi! How can I help?", "sessionId": "abc-123", "success": true }
```

---

## 🧠 Features

- ✅ Conversation memory per session (server-side)
- ✅ Works with OpenAI GPT or Anthropic Claude
- ✅ CORS configured for frontend
- ✅ Auto session ID generation
- ✅ Suggestion prompts on empty state
- ✅ Error handling with retry-friendly UX
- ✅ Docker-ready for cloud deploy
