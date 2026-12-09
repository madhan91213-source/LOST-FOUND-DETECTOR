# Lost & Found Detective

**Lost & Found Detective** is a public, AI-ready lost and found recovery platform built with React, Vite, Tailwind CSS, Leaflet (OpenStreetMap), Recharts, and Framer Motion, paired with a clean Node.js / Express backend skeleton for future Supabase and Gemini API integration.

---

## Project Vision & Roles

- **Guest**: Browse public listings, search and filter lost/found items, inspect approximate OpenStreetMap zones, and register or sign in.
- **Registered User**: Submit lost or found reports with photographs, review personal reports, inspect demonstration AI match candidates, submit confidential ownership verification responses, receive notifications, and track 5-stage recovery progress.
- **Administrator**: Access a dedicated console (`/admin`) to moderate reports, review candidate matches, inspect confidential verification notes alongside claimant answers, approve or reject handover claims, manage users, and view analytics.
- **Security & Privacy**:
  - Public registration never grants administrator privileges.
  - Found item private distinguishing details are stripped from public listings and item detail views.
  - Correct verification answers/notes are never exposed to claimants.
  - No API keys or secrets are stored in frontend code.

---

## Folder Structure

```text
.
├── public/
│   ├── favicon.svg
│   └── images/items/          # Crisp local SVG item previews
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/            # DataTable, EmptyState, LoadingSkeleton, Modal, SearchBar, StatCard, StatusBadge
│   │   ├── dashboard/         # NotificationCard, RecoveryTimeline
│   │   ├── items/             # FilterPanel, ImageUploader, ItemCard, LocationMap, ReportForm
│   │   ├── layout/            # AdminLayout, DashboardLayout, Footer, Navbar, PublicLayout, Sidebar
│   │   ├── matching/          # MatchCard
│   │   └── verification/      # VerificationForm
│   ├── context/               # AuthContext, AppDataContext
│   ├── hooks/                 # useDebounce, useDocumentTitle
│   ├── pages/
│   │   ├── public/            # LandingPage, ExploreItemsPage, ItemDetailsPage
│   │   ├── auth/              # LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage
│   │   ├── user/              # UserOverviewPage, ReportLostPage, ReportFoundPage, MyReportsPage,
│   │   │                      # PotentialMatchesPage, OwnershipVerificationPage, NotificationsPage,
│   │   │                      # RecoveryTrackingPage, ProfilePage
│   │   └── admin/             # AdminOverviewPage, AdminReportsPage, AdminMatchesPage,
│   │                          # AdminVerificationsPage, AdminRecoveryPage, AdminUsersPage,
│   │                          # AdminAnalyticsPage, AdminSettingsPage
│   ├── routes/                # AppRoutes, ProtectedRoute
│   ├── services/              # apiClient, authService, itemService, matchingService, verificationService
│   ├── styles/                # index.css (Tailwind v4 theme tokens & dialog accessibility rules)
│   ├── utils/                 # constants, demoData, formatters, validators
│   ├── App.jsx
│   └── main.jsx
├── server/                    # Phase 2+ Express REST API & AI agent skeleton
│   ├── agents/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── package.json
│   └── server.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Running Locally

### 1. Frontend (React + Vite)

```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

Build for production:

```bash
npm run build
npm run preview
```

### 2. Backend Skeleton (Node.js + Express)

The backend lives in `server/` as a clean REST API & AI service interface ready for Phase 2+ integration:

```bash
cd server
npm install
npm run dev
```

The API skeleton listens on `http://localhost:5000` (`GET /api/health`).

---

## Phase 1 Preview Notes

- **Sample Data**: Initial item listings, user profiles, and match confidence percentages are clearly labeled demonstration data for Phase 1 UI verification.
- **Demo Accounts** (available via one-click buttons on `/login`):
  - **Standard User**: `maya.lin@example.com`
  - **Administrator**: `admin@lostandfounddetective.org`

---

## Upcoming Development Phases

- **Phase 2**: Supabase Authentication & PostgreSQL persistence with Row Level Security.
- **Phase 3**: Supabase Storage image uploads and full report management endpoints.
- **Phase 4**: Gemini Vision & text embedding pipeline on `server/services/aiService.js`.
- **Phase 5**: Multi-agent AI collaboration in `server/agents/`.
- **Phase 6**: Live ownership verification workflows and Supabase Realtime notifications.
- **Phase 7**: End-to-end recovery coordination, automated tests, and deployment.
