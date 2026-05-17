# 🔁 NEXT_STEPS_FOR_NEW_SESSION.md — Book Orbit

This document tells the next Claude Code session exactly what to do.

---

## ⚡ IMMEDIATE PRIORITIES (Do These First)

### 1. Fix the About.jsx default export bug
**File:** `client/user-app/src/pages/About.jsx`
**Problem:** `App.jsx` imports `About` as default but it's exported as named export.
**Fix:**
```jsx
// Change this:
export function About() { ... }
// To this:
export default function About() { ... }
// And delete the Contact function inside About.jsx (it's duplicated in Contact.jsx)
```

### 2. Add missing `/reports` route to user-app for reporting books
**File:** `client/user-app/src/pages/BookDetails.jsx`
**Add report button near the share button:**
```jsx
// Add state
const [reportOpen, setReportOpen] = useState(false)

// Add button in the grid of action buttons
<button onClick={() => setReportOpen(true)} className="p-2 rounded-xl border border-white/10 text-slate-400 hover:text-red-400 hover:border-red-500/20 text-sm transition-all">
  <FiFlag size={16} />
</button>

// Add simple modal using ReportModal component (create this)
```

### 3. Create Edit Book page
**File to create:** `client/user-app/src/pages/publisher/EditBook.jsx`
**Route to add in App.jsx:**
```jsx
<Route path="/publisher/edit/:id" element={
  <ProtectedRoute roles={['publisher', 'admin']}>
    <Layout><EditBook /></Layout>
  </ProtectedRoute>
} />
```
**Logic:** Fetch book by ID, pre-fill UploadBook-style form, call `PUT /api/books/:id`

### 4. Fix Notifications in Navbar
**File:** `client/user-app/src/components/layout/Navbar.jsx`
**Add:**
```jsx
const [notifications, setNotifications] = useState([])
const [unreadCount, setUnreadCount] = useState(0)

useEffect(() => {
  if (isAuthenticated) {
    userAPI.getNotifications().then(r => {
      setNotifications(r.data.notifications)
      setUnreadCount(r.data.notifications.filter(n => !n.isRead).length)
    })
  }
}, [isAuthenticated])
```
Then show the unread count on the bell icon and a dropdown list.

---

## 📋 FEATURE BACKLOG (Priority Order)

### HIGH
| # | Feature | Files | Est. Effort |
|---|---------|-------|-------------|
| 1 | Edit Book page | Create `publisher/EditBook.jsx`, add route | 2h |
| 2 | Notifications dropdown | Navbar.jsx | 1h |
| 3 | Report Book modal | BookDetails.jsx + ReportModal component | 1h |
| 4 | Public Publisher page | Create `pages/PublisherProfile.jsx` | 2h |

### MEDIUM
| # | Feature | Files | Est. Effort |
|---|---------|-------|-------------|
| 5 | ePub reader | BookReader.jsx — use `react-reader` package | 3h |
| 6 | AI Chatbot widget | New `components/AIChatbot.jsx` + OpenAI API | 4h |
| 7 | Reading streak logic | Server: cron job or on-login check, Client: show streak | 2h |
| 8 | Orbit Score system | Server: award points in controllers, Client: display | 2h |
| 9 | QR code sharing | BookDetails.jsx — use `qrcode.react` | 30min |

### LOW
| # | Feature | Files | Est. Effort |
|---|---------|-------|-------------|
| 10 | Forgot password | New pages + nodemailer service | 3h |
| 11 | Email verification | Flow after register | 2h |
| 12 | Google OAuth | passport.js + frontend button | 3h |
| 13 | Reading lists/collections | New model + pages | 4h |
| 14 | Admin analytics charts | Recharts in admin Dashboard.jsx | 2h |

---

## 🔧 FILES NEEDING EDITS

### server/controllers/bookController.js
- Line with `require('../config/cloudinary').coverStorage` — this property doesn't exist in the cloudinary config as exported. The upload routes handle Cloudinary directly. Remove that line in the createBook handler if present.

### server/routes/uploads.js
- Works correctly for separate cover/file/avatar uploads
- Add file size validation error messages

### client/user-app/src/App.jsx
- Add `EditBook` route
- Add `PublisherProfile` route: `<Route path="/publishers/:id" ...>`

### client/user-app/src/pages/BookReader.jsx
- For PDF tracking: replace `<iframe>` with `react-pdf` `<Document>` + `<Page>` for page number access
- Current iframe approach works but can't track page number

---

## 📦 DEPENDENCIES TO INSTALL

### User App (for pending features)
```bash
cd client/user-app
npm install qrcode.react react-reader
# react-reader for ePub
# qrcode.react for QR sharing
```

### Server (for pending features)
```bash
cd server
npm install nodemailer node-cron
# nodemailer for email verification / password reset
# node-cron for daily streak processing
```

### Admin App (for pending charts)
```bash
cd client/admin-app
npm install recharts
```

---

## 🌐 ENVIRONMENT VARIABLES REQUIRED

All documented in `/docs/SETUP_GUIDE.md` — summary:

```
server/.env:
  MONGO_URI, JWT_SECRET, CLOUDINARY_*, OPENAI_API_KEY, CLIENT_URL, ADMIN_URL

client/user-app/.env:
  VITE_API_URL

client/admin-app/.env:
  VITE_API_URL
```

---

## ▶️ COMMANDS TO RUN AFTER CHECKOUT

```bash
# 1. Install all deps
cd server && npm install
cd ../client/user-app && npm install  
cd ../admin-app && npm install

# 2. Seed database (first time only)
cd ../../server && npm run seed

# 3. Start all services
# Terminal 1: cd server && npm run dev
# Terminal 2: cd client/user-app && npm run dev
# Terminal 3: cd client/admin-app && npm run dev
```

---

## ✅ EXPECTED OUTCOMES

After completing HIGH priority items:
- Full book upload → edit → delete workflow
- Real-time notifications for users
- Report abuse system working end-to-end
- Public publisher discovery page
- All navigation links working without 404s
