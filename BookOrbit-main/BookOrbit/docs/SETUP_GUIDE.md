# 🛠️ SETUP_GUIDE.md — Book Orbit

## Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Node.js | >= 18.0.0 | `node -v` |
| npm | >= 9.0.0 | `npm -v` |
| MongoDB | Atlas (cloud) or 6+ local | |
| Python | >= 3.10 (AI service only) | `python3 -V` |
| Git | Latest | `git -v` |

---

## 1. Clone / Navigate

```bash
cd book-orbit
```

---

## 2. Environment Variables Setup

### Backend
```bash
cd server
cp .env.example .env
```
Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/book-orbit
JWT_SECRET=your_random_secret_minimum_32_characters_long
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
OPENAI_API_KEY=sk-your-key        # optional, AI features degrade gracefully
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
```

### User App
```bash
cd client/user-app
cp .env.example .env
```
```env
VITE_API_URL=http://localhost:5000/api
VITE_AI_SERVICE_URL=http://localhost:8000
```

### Admin App
```bash
cd client/admin-app
cp .env.example .env
```
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 3. Get External Services

### MongoDB Atlas (Free Tier)
1. Go to https://cloud.mongodb.com
2. Create free M0 cluster
3. Add DB user (username + password)
4. Whitelist IP: `0.0.0.0/0` (for dev)
5. Copy connection string to `MONGO_URI`

### Cloudinary (Free Tier)
1. Go to https://cloudinary.com
2. Create free account
3. Copy Cloud Name, API Key, API Secret from dashboard
4. Add to `.env`

### OpenAI (Optional)
1. Go to https://platform.openai.com
2. Create API key
3. Add to `.env` — if not set, AI features return fallback responses

---

## 4. Install Dependencies

```bash
# Backend
cd server
npm install

# User Frontend
cd ../client/user-app
npm install

# Admin Frontend
cd ../admin-app
npm install

# AI Service (optional)
cd ../../ai-service
pip install -r requirements.txt
```

---

## 5. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- 12 categories (Fiction, Non-Fiction, Science, Technology, etc.)
- 1 admin user: `admin@bookorbit.app` / `Admin@123456`

---

## 6. Run in Development

Open **4 terminals**:

**Terminal 1 — Backend**
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 — User App**
```bash
cd client/user-app
npm run dev
# App runs on http://localhost:5173
```

**Terminal 3 — Admin App**
```bash
cd client/admin-app
npm run dev
# App runs on http://localhost:5174
```

**Terminal 4 — AI Service (optional)**
```bash
cd ai-service
python app.py
# Service runs on http://localhost:8000
```

---

## 7. Verify Setup

1. Open `http://localhost:5000/health` — should return `{"status":"ok"}`
2. Open `http://localhost:5173` — Book Orbit user website
3. Open `http://localhost:5174/login` — Admin panel
   - Login: `admin@bookorbit.app` / `Admin@123456`
4. Register as Publisher at `http://localhost:5173/signup?role=publisher`
5. Upload a test book, then approve it in admin panel

---

## 8. Build for Production

### Backend (Render/Railway)
```bash
# Just deploy — no build step needed for Node.js
# Set all env vars in hosting dashboard
# Start command: node app.js
```

### User Frontend (Vercel)
```bash
cd client/user-app
npm run build
# dist/ folder is the output
# Or connect GitHub repo to Vercel
# Root directory: client/user-app
# Build command: npm run build
# Output: dist
```

### Admin Frontend (Vercel — separate project)
```bash
cd client/admin-app
npm run build
# Root directory: client/admin-app
# Build command: npm run build
# Output: dist
```

### AI Service (Render/Railway)
```bash
# Start command: gunicorn app:app --bind 0.0.0.0:$PORT
# Add OPENAI_API_KEY env var
```

---

## 9. Production Environment Variables

### Backend (additional for production)
```env
NODE_ENV=production
CLIENT_URL=https://your-user-app.vercel.app
ADMIN_URL=https://your-admin-app.vercel.app
```

### Vercel Frontend (set in Vercel dashboard)
```env
VITE_API_URL=https://your-backend.onrender.com/api
```

---

## 10. Common Issues & Fixes

### `MongooseServerSelectionError`
- Check MONGO_URI is correct
- Check IP whitelist in MongoDB Atlas includes your IP or `0.0.0.0/0`

### `CloudinaryError: Must supply api_key`
- Verify all 3 Cloudinary env vars are set

### `CORS error` in browser
- Ensure CLIENT_URL in backend `.env` matches exact frontend origin (including port)

### `Cannot find module 'express-async-errors'`
- Run `npm install` in server directory

### Tailwind styles not loading
- Ensure `postcss.config.js` exists in both frontend dirs
- Run `npm install` again

### Port already in use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```
