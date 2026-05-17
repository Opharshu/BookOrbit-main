# 🧠 MASTER_CONTEXT_PROMPT.md

> Paste this entire document into a new Claude Code session to continue development.

---

## PROJECT: BOOK ORBIT

**Tagline:** "Publish Freely. Read Endlessly."

Book Orbit is a production-ready AI-powered free digital bookstore and reading platform. Publishers upload books for free. Readers discover, read online, download, bookmark, review, and get AI-powered recommendations.

---

## ARCHITECTURE

```
book-orbit/                         # Monorepo root
├── client/
│   ├── user-app/                   # React 18 + Vite + Tailwind (port 5173)
│   │   └── src/
│   │       ├── App.jsx             # Router with all routes
│   │       ├── main.jsx
│   │       ├── index.css           # Tailwind + custom glass/card/btn classes
│   │       ├── context/
│   │       │   ├── AuthContext.jsx # JWT auth state (login/register/logout)
│   │       │   └── ThemeContext.jsx# Dark/light mode
│   │       ├── services/
│   │       │   └── api.js          # Axios instance + all API functions
│   │       ├── components/
│   │       │   ├── layout/Navbar.jsx
│   │       │   ├── layout/Footer.jsx
│   │       │   └── common/BookCard.jsx (BookCard, StarRating, Skeletons)
│   │       │   └── common/ProtectedRoute.jsx
│   │       └── pages/
│   │           ├── Home.jsx
│   │           ├── Explore.jsx
│   │           ├── Categories.jsx
│   │           ├── BookDetails.jsx
│   │           ├── BookReader.jsx
│   │           ├── SearchResults.jsx
│   │           ├── Login.jsx
│   │           ├── Signup.jsx
│   │           ├── About.jsx       ⚠️ needs default export fix
│   │           ├── Contact.jsx
│   │           ├── reader/Dashboard.jsx
│   │           └── publisher/
│   │               ├── Dashboard.jsx
│   │               ├── UploadBook.jsx
│   │               ├── ManageBooks.jsx
│   │               └── Analytics.jsx
│   └── admin-app/                  # React 18 + Vite + Tailwind (port 5174)
│       └── src/
│           ├── App.jsx
│           ├── context/AuthContext.jsx (admin-only JWT)
│           ├── services/api.js
│           ├── components/AdminLayout.jsx (sidebar layout)
│           └── pages/
│               ├── Login.jsx
│               ├── Dashboard.jsx
│               ├── Users.jsx
│               ├── Books.jsx
│               ├── Reports.jsx
│               └── Categories.jsx
├── server/                         # Node.js + Express (port 5000)
│   ├── app.js                      # Express setup, all middleware, route mounting
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   └── cloudinary.js           # Cloudinary + multer storage config
│   ├── models/
│   │   ├── User.js                 # User model with reader/publisher sub-schemas
│   │   ├── Book.js                 # Book model with slug, stats, status
│   │   └── index.js                # Category, Review, Bookmark, Download, ReadingHistory, Report, PublisherAnalytics, Notification
│   ├── controllers/
│   │   ├── authController.js       # register, login, logout, me, updateProfile, changePassword
│   │   └── bookController.js       # CRUD + download + read + publisher books
│   ├── middleware/
│   │   ├── auth.js                 # protect, authorize(roles), optionalAuth
│   │   ├── errorHandler.js         # global error handler
│   │   └── notFound.js
│   ├── routes/
│   │   ├── auth.js, books.js, users.js, reviews.js
│   │   ├── categories.js, search.js, uploads.js
│   │   ├── analytics.js, recommendations.js, admin.js
│   ├── services/
│   │   └── openai.js               # generateBookSummary, generateKeywords, getRecommendationReason
│   └── utils/
│       ├── helpers.js              # formatFileSize, paginateQuery, etc.
│       └── seeder.js               # Seed categories + admin user
└── ai-service/                     # Python Flask (port 8000) — optional
    ├── app.py                      # /api/summarize, /api/recommend, /api/search
    └── requirements.txt
```

---

## DESIGN SYSTEM

**Colors:**
- Background: `#0a0a1a` (dark-bg)
- Card: `#111128` (dark-card)
- Border: `rgba(255,255,255,0.08)`
- Primary: `#6366f1` (indigo-500)
- Accent Cyan: `#06b6d4`
- Accent Purple: `#8b5cf6`

**CSS Classes (defined in index.css):**
- `.glass` — frosted glass effect
- `.glass-dark` — dark frosted glass
- `.card` — standard card with hover border glow
- `.book-card` — card + overflow-hidden + cursor
- `.btn-primary` — indigo gradient button
- `.btn-secondary` — ghost border button
- `.btn-ghost` — text button
- `.input` — dark input field
- `.label` — form label
- `.gradient-text` — indigo→cyan gradient text
- `.section-title` — display font, bold, large

**Fonts:** Poppins (display/headings), Inter (body)

---

## AUTHENTICATION FLOW

1. User POSTs to `/api/auth/register` or `/api/auth/login`
2. Server returns `{token, user}` — JWT signed with `JWT_SECRET`, expires in `JWT_EXPIRE`
3. Frontend stores token in `localStorage` as `bo_admin_token` (admin) or `bo_token` (user)
4. Axios interceptor attaches `Authorization: Bearer <token>` to every request
5. On 401 response, token is removed and user redirected to `/login`
6. Protected routes check `AuthContext.isAuthenticated` and role

**Roles:** `reader` | `publisher` | `admin`

---

## UPLOAD FLOW

1. Publisher uses 4-step wizard in `UploadBook.jsx`
2. Step 2: Cover image → POST multipart to `/api/uploads/cover` → Cloudinary → returns URL
3. Step 2: Book file (PDF/ePub) → POST multipart to `/api/uploads/book-file` → Cloudinary → returns URL
4. Step 4: Submit → POST to `/api/books` with `{coverImage: url, fileUrl: url, ...metadata}`
5. Book created with `status: 'pending'`
6. Admin approves at `/admin/books` → status becomes `'approved'`
7. Book appears in public listings

---

## KEY PATTERNS

### API calls (frontend)
```jsx
import { booksAPI } from '../services/api'
const { data } = await booksAPI.getAll({ page: 1, limit: 12, featured: 'true' })
// data = { books: [], total, pages, currentPage }
```

### Protected routes
```jsx
<Route path="/dashboard" element={
  <ProtectedRoute roles={['reader', 'publisher', 'admin']}>
    <Layout><ReaderDashboard /></Layout>
  </ProtectedRoute>
} />
```

### Backend route auth
```js
router.get('/my-books', protect, authorize('publisher', 'admin'), getMyBooks)
```

### Error handling (backend)
All controllers are async and wrapped by `express-async-errors`. Throw any error and `errorHandler.js` catches it. Use `return res.status(404).json({success:false, message:'...'})` for expected errors.

---

## WHAT IS COMPLETE

✅ Full backend API (auth, books, users, reviews, search, categories, uploads, analytics, admin, recommendations)
✅ All MongoDB models with indexes and virtuals
✅ Cloudinary file upload (cover, book file, avatar)
✅ JWT auth with role-based access
✅ User App: Home, Explore, Search, Categories, BookDetails, BookReader, Login, Signup, About, Contact
✅ User App: Reader Dashboard (tabs: overview, history, bookmarks, downloads, AI recommendations)
✅ User App: Publisher Dashboard, Upload Book (4-step), Manage Books, Analytics
✅ Admin App: Login, Dashboard, Users, Books (moderation), Reports, Categories
✅ AI microservice (Flask) with summarize/recommend/search endpoints
✅ Database seeder (12 categories + admin user)

## WHAT IS INCOMPLETE / PENDING

⚠️ About.jsx needs `export default` fix
⚠️ BookReader uses iframe — no page tracking (needs react-pdf)
⚠️ No Edit Book page (publisher/EditBook.jsx)
⚠️ No public Publisher Profile page
⚠️ Notifications bell is static (API exists, needs frontend wiring)
⚠️ Report book button missing in BookDetails (API exists)
⚠️ ePub reading is download-only (react-reader not integrated)
❌ AI Chatbot widget
❌ Reading streak / Orbit Score gamification
❌ Password reset / email verification flows
❌ Google OAuth

---

## CONTINUATION INSTRUCTIONS

1. Read `docs/PROJECT_STATUS.md` for full feature status
2. Read `docs/NEXT_STEPS_FOR_NEW_SESSION.md` for immediate tasks
3. Read `docs/SETUP_GUIDE.md` to get the project running
4. Fix `About.jsx` export first (5 min fix)
5. Then build `publisher/EditBook.jsx`
6. Then wire notifications in `Navbar.jsx`
7. All coding standards: functional components, hooks, async/await, Tailwind classes only (no inline style except dynamic colors), framer-motion for animations
