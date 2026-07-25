# PestAI – Smart Orchard Monitoring Dashboard

> Real-time pest trap monitoring, computer vision detections, and AI insights — all in one command center.

---

## 🧭 Centralized Navbar & Layout Architecture

All authenticated views in PestAI render the **same shared `<Navbar />`** component. This guarantees that the top navigation bar — including the live clock, search, and the user session pill — looks and behaves identically across every page.

### Layout Structure

```
App (AuthProvider)
└── AppRoutes
    ├── /dashboard          →  Sidebar + Navbar + page content
    ├── /admin              →  Sidebar + Navbar + page content  (Admin only)
    ├── /orchard-maps       →  Navbar + Sidebar + map canvas
    ├── /trap-analytics     →  Sidebar + Navbar + analytics grid
    ├── /pest-alerts        →  Navbar + Sidebar + alerts workspace
    └── /reports            →  Sidebar + Navbar + reports archive
```

Each page imports and renders `<Navbar />` (from `Frontend/src/components/Navbar.jsx`) directly — **no page has its own inline header block**. The `<Topbar />` file is a re-export alias for `<Navbar />` used by the Dashboard.

### Component Tree (per authenticated page)

```
<AuthProvider>                  ← Global auth context: user, role, login, logout
  <Navbar id="main-navbar">    ← Single shared header rendered on EVERY page
    <UserBadge />              ← Dynamic user session pill + dropdown
      useAuth()                ← Reads user.displayName, user.email, role
  </Navbar>
  <Sidebar />                  ← Shared navigation links
  <main> … page content … </main>
</AuthProvider>
```

---

## 🔐 Dynamic User Authentication Header

The `UserBadge` component in [`Frontend/src/components/UserBadge.jsx`](Frontend/src/components/UserBadge.jsx) provides a fully dynamic, real-time authenticated user header badge and dropdown overlay powered by `AuthContext`.

### How It Works

All values are computed **live** from the authenticated session — no static strings are hardcoded anywhere in the UI.

| Placeholder | Source in Code | Example Result |
|:---|:---|:---|
| `{user.displayName}` | `AuthContext → user.displayName` | `Muhammad Ansaf`, `Samuel J.`, `PestAI Admin` |
| `{user.email}` | `AuthContext → user.email` | `user@orchard.com`, `admin-peastai@gmail.com` |
| `{user.role}` | `AuthContext → role` | `Viewer` or `Admin` |
| `{user.initials}` | Computed by `getInitials(user.displayName)` | `MA`, `SJ`, `PA` |
| `{avatar.gradient}` | Computed from `pickGradient(initials)` | One of 6 colour palettes, stable per user |

### Initials Computation

```
getInitials("Muhammad Ansaf")  →  "MA"
getInitials("Samuel J.")       →  "SJ"
getInitials("admin-peastai@gmail.com") →  "AP"
getInitials("john")            →  "JO"
```

The function:
1. If the value is an email, uses the local part (before `@`).
2. Splits on spaces, hyphens, or underscores.
3. Takes the **first letter of the first word** + **first letter of the last word**.
4. Returns at most **2 uppercase characters**.

---

## 🧩 Component Architecture

```
Frontend/src/
├── context/
│   └── AuthContext.jsx          # Global auth state: user, role, login, signup, logout
├── components/
│   ├── Navbar.jsx               # Shared top nav bar — renders on ALL authenticated pages
│   ├── Topbar.jsx               # Re-export alias → Navbar.jsx (used by Dashboard)
│   ├── Sidebar.jsx              # Shared left navigation panel
│   └── UserBadge.jsx            # Dynamic auth badge + dropdown overlay
└── pages/
    ├── authpage.jsx             # Sign In / Sign Up form
    ├── dashboard.jsx            # Main viewer dashboard  (uses Topbar = Navbar)
    ├── AdminDashboard.jsx       # Protected Admin view   (uses Topbar = Navbar)
    ├── Orchard-Map.jsx          # Orchard map view       (uses Navbar directly)
    ├── trap-analytics.jsx       # Trap analytics view    (uses Navbar directly)
    ├── pest-alert.jsx           # Pest alerts view       (uses Navbar directly)
    └── Report.jsx               # IPM reports view       (uses Navbar directly)
```

---

## 🎨 Header Badge — Logged-In State

When a user is authenticated, the right-hand corner of every page's top nav bar renders:

```
┌─────────────────────────────────────────────────────────────────┐
│  🐛 PestAI  ● Live · HH:MM:SS   [ Search trap ID... ⌘K ]      │
│                                 🔔  ↺  ← Home  [{initials}] ▾ │
└─────────────────────────────────────────────────────────────────┘
                                          ↑
                          Pill badge renders:
                          ┌──────────────────────────────┐
                          │  ┌──────┐  {user.displayName} │
                          │  │ {XX} │  {user.role}        │  ▾
                          │  └──────┘                    │
                          └──────────────────────────────┘
```

- `{XX}` = `{user.initials}` computed from `user.displayName`
- Clicking the badge toggles the **dropdown overlay**

---

## 📋 Dropdown Overlay — Structure

```
┌───────────────────────────────────────┐
│  ┌──────┐  {user.displayName}         │
│  │ {XX} │  {user.email}              │
│  └──────┘  [ {user.role} badge ]     │
├───────────────────────────────────────┤
│  👤  View Full Profile Details        │
│  ⚙️  Account Settings                │
├───────────────────────────────────────┤
│  🔴  Sign Out                        │
├───────────────────────────────────────┤
│  Session active · computed from       │
│  user.displayName                     │
└───────────────────────────────────────┘
```

All labels in `{curly braces}` above are **dynamically injected** from the live auth session — they change automatically when a different user signs in.

---

## 👤 Unauthenticated State

If no session is active (`user === null`), `UserBadge` renders a plain **Sign In** button that navigates to `/login`.

---

## 🔐 Roles & Access

| Role | Email | Dashboard Route | Badge Colour |
|:---|:---|:---|:---|
| `Admin` | `admin-peastai@gmail.com` | `/admin` | Purple `🟣` |
| `Viewer` | Any registered email | `/dashboard` | Emerald `🟢` |

---

## 🚀 Quick Start

### Backend (Express + Firebase Auth)
```bash
cd backend
npm install
npm run dev          # starts on http://localhost:5000 with nodemon
```

### Frontend (Vite + React)
```bash
cd Frontend
npm install
npm run dev          # starts on http://localhost:5173
```

---

## 📁 Backend Structure

```
backend/
├── src/
│   ├── config/
│   │   └── firebaseConfig.js    # Firebase client SDK init (reads from .env)
│   ├── controllers/
│   │   └── authController.js    # register / login / logout / verify-token
│   ├── middleware/
│   │   └── authMiddleware.js    # requireAdmin middleware
│   └── routes/
│       └── authRoutes.js        # POST /api/auth/* routes
├── .env                         # Credentials (not committed)
├── package.json
└── server.js                    # Express entry point
```

### API Endpoints

| Method | Endpoint | Description |
|:---|:---|:---|
| `POST` | `/api/auth/register` | Create Viewer account via Firebase |
| `POST` | `/api/auth/login` | Authenticate (Viewer or Admin) |
| `POST` | `/api/auth/logout` | Sign out |
| `POST` | `/api/auth/verify-token` | Decode token & return role |
| `GET` | `/api/auth/admin-panel-data` | Protected — Admin only |

---

## 🛡️ Firebase Configuration

Paste your Firebase Web credentials into **`Frontend/src/firebase.js`**:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

Or set them as environment variables in **`backend/.env`**:

```env
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=...
FIREBASE_PROJECT_ID=...
ADMIN_EMAIL=admin-peastai@gmail.com
ADMIN_PASSWORD=Lahore@123
```

---

*PestAI – Precision Agriculture © 2024*
