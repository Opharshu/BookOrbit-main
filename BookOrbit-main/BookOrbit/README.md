# 📚 Book Orbit

> An online free book publishing and reading platform — built with the MERN stack, AI recommendations, and a beautiful dark UI.

---

## 🗂️ Project Structure

```
book-orbit/
├── server/          # Node.js + Express + MongoDB backend
├── client/
│   ├── user-app/    # React user-facing app (port 5173)
│   └── admin-app/   # React admin panel (port 5174)
├── ai-service/      # Python Flask AI microservice (port 5001)
└── docs/            # Project documentation
```

---

## ⚡ Quick Start

### 1. Install dependencies

```bash
# Backend
cd server && npm install

# User frontend
cd client/user-app && npm install

# Admin frontend
cd client/admin-app && npm install

# AI service
cd ai-service && pip install -r requirements.txt
```

### 2. Configure environment

```bash
# Backend
cp server/.env.example server/.env
# Edit server/.env with your values

# User frontend
cp client/user-app/.env.example client/user-app/.env

# Admin frontend
cp client/admin-app/.env.example client/admin-app/.env
```

### 3. Seed the database (first time)

```bash
cd server && npm run seed
```

Creates: categories + admin user (`admin@bookorbit.app` / `Admin@123456`)

### 4. Run all services

```bash
# Terminal 1 — Backend API (port 5000)
cd server && npm run dev

# Terminal 2 — User app (port 5173)
cd client/user-app && npm run dev

# Terminal 3 — Admin panel (port 5174)
cd client/admin-app && npm run dev

# Terminal 4 — AI service (optional, port 5001)
cd ai-service && python app.py
```

---

## 🌟 Features

### Users
- Browse, search, and filter thousands of free books
- Read books online (PDF) or download for offline use
- ePub reader with in-browser rendering
- AI-powered book recommendations
- Reading history & progress tracking
- Reading streak counter and Orbit Score gamification
- Bookmark favourite books
- Write reviews and ratings
- Follow publishers
- Report inappropriate content
- QR code sharing for books
- AI chatbot for personalised recommendations

### Publishers
- Upload books (PDF or ePub) with cover images via Cloudinary
- 4-step wizard upload flow
- Edit & manage books
- View analytics: downloads, views, reads, monthly charts
- Public publisher profile page

### Admin
- Full content moderation (approve/reject books)
- User management (activate/deactivate, verify publishers)
- Category management with colour picker
- Report resolution workflow
- Analytics dashboard with recharts (growth, downloads, user distribution, categories)

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express 4, MongoDB Atlas, Mongoose |
| Auth | JWT (7d expiry), bcrypt |
| Storage | Cloudinary (images + PDFs) |
| AI | OpenAI GPT-3.5, Flask microservice |
| Chatbot | Claude (Anthropic API) |
| Charts | Recharts |
| Email | Nodemailer (SMTP) |

---

## 🔑 Environment Variables

See `server/.env.example` for all required variables including:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — JWT signing secret
- `CLOUDINARY_*` — Cloudinary credentials
- `OPENAI_API_KEY` — For AI summaries (optional)
- `SMTP_*` — For forgot-password emails (optional)
