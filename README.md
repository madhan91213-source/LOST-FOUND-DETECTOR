# Lost & Found Detective

> **An AI-powered, privacy-first recovery platform that turns separate lost-and-found reports into an autonomous multi-agent investigation, moderated real-time owner verification chat, and dual-confirmed handover workflow.**

**Live Production Deployment:** https://lostfounddetection.vercel.app/  
**Public Repository:** https://github.com/madhan91213-source/LOST-FOUND-DETECTOR

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-0E9F6E?style=flat-square&logo=vercel)](https://lostfounddetection.vercel.app/)
![React](https://img.shields.io/badge/React-19-14243A?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-0E9F6E?style=flat-square&logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-0B1728?style=flat-square&logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Realtime_%2B_RLS-0E9F6E?style=flat-square&logo=supabase)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-Vision_%2B_AI-14243A?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-29_Passing-0E9F6E?style=flat-square)

---

## Why Lost & Found Detective Stands Out

Unlike conventional lost-and-found boards that just list static text posts and leak personal phone numbers or emails, **Lost & Found Detective** solves the entire recovery lifecycle end-to-end:

- **Autonomous 4-Agent Matching Pipeline**: Every Lost or Found submission automatically runs visual, semantic, spatial (Haversine distance), and temporal agents to pair candidate items (`>= 52%` confidence) and filter out already-dismissed or completed items.
- **Privacy-Strict Community Catalog**:
  - Unauthenticated guests cannot inspect reported lost/found items (`/explore` and `/items/:id` are strictly gated behind authentication + `revoke select on public.public_items from anon`).
  - Signed-in users only see **other community members' active items** in **Explore Items** (never their own submissions and never already-returned items).
  - Confidential `private_details` and `reporter_id` are stripped at both the SQL view (`public_items`) and client service (`sanitizePublicItem`) layers.
- **Real-Time Moderated Owner ↔ Finder Chat (`public.match_messages`)**:
  - Personal phone numbers and emails remain completely hidden.
  - Finders and owners verify ownership directly inside an in-app Supabase Realtime chat thread with role-tailored verification prompt chips and automatic local fallback if offline.
- **Two-Gate Mutual Approval Before Handover**:
  - **Lost Owner Gate**: After inspecting/chatting, the lost owner explicitly chooses **Yes, It's Mine** (or **It's Not Mine — Remove** to dismiss permanently).
  - **Finder Verification Gate**: After questioning the claimant in chat, the finder uses **Owner Verification (`✓ Verify` / `✕ Reject`)**.
  - Handover only unlocks once **both** `owner_confirmed` and `finder_verified` pass.
- **Parallel 3-Step Handover Confirmation (`Request Handover` → `Handovered` → `Handovered / Not Handovered`)**:
  - **Lost Owner** clicks **Request Handover** (auto-notifies the finder via Postgres trigger).
  - **Finder** clicks **Handovered** once exchanged (notifies owner without prematurely marking completed).
  - **Lost Owner** confirms **Handovered** or **Not Handovered** — status becomes **Completed** (`returned` / Stage 5) on **both** accounts simultaneously only when confirmed, automatically dismisses any leftover matches for those items, removes them from Explore/active feeds, and archives them into **Past / History** (or rolls back if **Not Handovered**).
- **Deep-Linked Live Postgres Notifications + Clear All**:
  - Server-side Postgres triggers (`notify_on_match_message`, `notify_on_match_event`) fire instant Supabase Realtime notifications to the counterparty for matches, chat messages, verifications, handover requests, and completions.
  - Clicking **View Match** navigates directly to **Potential Matches** and scrolls/highlights that exact match card (`?match=<id>`), with **Mark All Read** and **Clear All** controls.
- **Clean "Active" vs. "Past / History" Separation**:
  - **My Reports**, **Potential Matches**, and **Recovery Tracking** automatically organize ongoing cases separately from **Past / History**, keeping active workspaces clutter-free.

---

## Quick Comparison With Traditional Systems

| Feature Area | Traditional Lost & Found Portals | Lost & Found Detective |
| :--- | :--- | :--- |
| **Discovery** | Manual scrolling across unlinked lists | **4-Agent AI Matching Pipeline** + Interactive **Ask Detective AI** drawer |
| **Public Listings** | Exposes listings to anyone including your own & closed posts | **Auth-gated Explore** hiding your own posts & completed items, with **Grid / List / Map** views + instant **Clear All Filters** |
| **Ownership Proof** | Unstructured public comments or phone number leaks | **Live Moderated Chat** + **Finder `✓ / ✕` Verification** + **Owner `Yes, It's Mine`** two-gate check |
| **Handover Safety** | One-sided "closed" buttons causing disputes | **Parallel Dual-Confirmed Handover** (`Request Handover` → `Handovered` → `Handovered / Not Handovered`) |
| **Location Privacy** | Exact addresses or vague text | **One-Click Browser GPS** + OpenStreetMap neighborhood-level reverse geocoding |
| **Notifications & Sync** | Manual page refresh required | **Postgres Triggers + Supabase Realtime** live bell/chat updates + global **Refresh** & auto-healing reconciliation |

---

## 1. Chosen Vertical

**Domain:** `Campus Life | Automation | Image Intelligence | Multi-Agent Collaboration`

Designed for fast, high-trust item recovery across university campuses, transit hubs, airports, and large public events—built as an open public platform scalable to any community rather than restricted to one institution.

---

## 2. Technology Stack

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, Vite 8, Tailwind CSS v4, React Router v7 | Responsive SPA with `React.lazy` route splitting and role-protected layouts |
| **Motion, Charts & Icons** | Framer Motion, Recharts, Lucide React | Accessible drawers, admin recovery charts, clean SaaS iconography |
| **Maps & Geolocation** | Leaflet, OpenStreetMap, Nominatim Geocoding, Browser GPS | Click-to-pin GPS location selection, privacy-safe area names, and cluster map |
| **AI & Image Intelligence** | Google Gemini 2.5 Flash (`generativelanguage.googleapis.com`) + Deterministic Multi-Agent Scorer | Multimodal image/text attribute analysis, natural-language Detective AI assistant, and weighted scoring |
| **Backend & Serverless API** | Vercel Serverless Functions (`api/`) + Express 4 (`server/`) | `/api/health`, `/api/items/investigate`, and `/api/items/assistant` with security headers |
| **Database, Auth, Storage & Realtime** | Supabase PostgreSQL, RLS, Supabase Auth, Supabase Storage, Supabase Realtime | Auth profiles, unique email index, cloud image uploads, live chat, triggers, and notifications |
| **Testing & Code Quality** | Vitest 5, `oxlint` | Automated privacy, filtering, validation, geocoding, and workflow unit tests |

---

## 3. Approach & Multi-Agent Logic

Whenever a report is submitted—or queried via the **Ask Detective AI** assistant—four specialized agents collaborate:

```mermaid
flowchart LR
    U["Lost / Found Report + Photo + GPS"] --> A1["Agent 1: Visual & Attribute Extractor (35%)"]
    A1 --> A2["Agent 2: Description Semantics Analyzer (30%)"]
    A2 --> A3["Agent 3: Spatio-Temporal Correlator (20% Loc + 15% Time)"]
    A3 -->|"Confidence >= 52% & Active Items"| G1["Chat Verification & Two-Gate Approval"]
    G1 -->|"Owner: Yes It's Mine + Finder: Verify (✓)"| H1["Owner: Request Handover"]
    H1 --> H2["Finder: Handovered"]
    H2 -->|"Owner: Handovered"| DONE["Both Sides: Completed -> Past / History"]
    H2 -->|"Owner: Not Handovered"| G1
```

- **Agent 1 — Visual & Attribute Extractor (`35%` weight)**
  - Evaluates category, color tone, brand, and visual features. Server-side **Gemini 2.5 Flash Vision** extracts cues from uploaded photos when `GEMINI_API_KEY` is configured ([api/items/investigate.js](api/items/investigate.js), [server/services/aiService.js](server/services/aiService.js)).
- **Agent 2 — Description Semantics Analyzer (`30%` weight)**
  - Tokenizes item titles, descriptions, and features to score semantic similarity and surface shared keywords ([src/services/agentWorkflowService.js](src/services/agentWorkflowService.js)).
- **Agent 3 — Spatio-Temporal Correlator (`20%` location + `15%` time)**
  - Uses the **Haversine great-circle distance formula** on `[lat, lng]` coordinates alongside timestamp proximity.
- **Agent 4 — Verification & Recovery Coordinator**
  - Prevents re-matching dismissed pairs or returned items, generates private verification prompts, and keeps **5-stage recovery timelines** synced across owner and finder accounts.

---

## 4. How the Solution Works

1. **Report Submission (`/dashboard/report-lost` & `/dashboard/report-found`)**
   - Upload photos to Supabase Storage (`item-images` bucket) with instant preview and validation.
   - Pin location via **Use My Current Location** (GPS) or interactive OpenStreetMap click.
   - Auto-triggers the 4-agent investigation against active opposite-type items.
2. **Real-Time Potential Matches & Chat (`/dashboard/matches`)**
   - **Lost Owner**: Chats with finder, clicks **Yes, It's Mine**, or removes mismatches permanently via **It's Not Mine — Remove**.
   - **Finder**: Asks ownership verification questions inside **MatchChatModal**, then clicks **Owner Verification: Verify (`✓`)** or **Reject (`✕`)**.
   - **Auto-Reconciliation & Live Refresh**: **Refresh** buttons in the Member/Admin headers, Explore Items, and Potential Matches pull fresh records from Supabase and heal stale item/match statuses automatically.
3. **Parallel Handover & Recovery Archival (`/dashboard/recovery` & `/dashboard/my-reports`)**
   - Once verified by both parties, **Request Handover** → **Handovered** → **Handovered / Not Handovered** moves both items cleanly to **Stage 5 (Completed)**, dismisses leftover duplicate matches, removes them from Explore/active feeds, and archives them in **Past / History**.
4. **Admin Operations (`/admin/*`)**
   - Role-protected console to monitor reports, review AI matches, resolve verifications, manage recovery handovers, inspect Recharts analytics, and suspend/activate accounts.

---

## 5. Alignment With Evaluation Focus Areas

- **Problem Statement Alignment**: Directly addresses campus & public lost-and-found coordination with multimodal AI matching, an interactive **Ask Detective AI** assistant, private chat verification, dual-confirmed handovers, and 5-stage tracking.
- **Code Quality**: Clean modular separation across `components/`, `pages/`, `context/`, `services/`, `hooks/`, `utils/`, `tests/`, `api/`, and `server/`. Shared reusable UI (`Modal`, `DataTable`, `MatchCard`, `MatchChatModal`, `ReportForm`, `FilterPanel`, `ErrorBoundary`) prevents duplicate code (`0 warnings, 0 errors` across `97` files via `oxlint`).
- **Security**:
  - Supabase Row Level Security (`supabase/schema.sql`) isolates private tables, chat threads (`match_messages` limited strictly to match participants), notifications, and profile updates.
  - `public_items` view revokes anonymous `SELECT` and strips `private_details` and `reporter_id`, mirrored by shared server validation (`server/utils/security.js`).
  - Public signup enforces `role = 'user'` and unique lowercase emails (`profiles_email_lower_uidx`).
  - Zero `.env` secrets committed; production HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`, `Referrer-Policy`) and per-IP rate limiting (`30–60 req/min`) enforced across Express and Vercel Serverless routes.
- **Efficiency**: Vite 8 Rolldown vendor splitting (`114.22 kB` main bundle, `0` chunk warnings) + `React.lazy` routes + immutable `/assets` caching + Realtime subscriptions; single-branch `main` repository stays **`~0.27 MB`** (well under the 10 MB cap).
- **Testing**: **`29` passing Vitest tests (`7` test files)** covering multi-agent investigation, privacy/PII stripping, payload validation & rate limiting, filtering, geocoding, handover invariants, and React accessibility components + `oxlint` (`0 warnings, 0 errors`) + Vite production build verification.
- **Accessibility**: Semantic `<header>` / `<main tabIndex="-1">` / `<nav>` landmarks, skip-to-main-content links across Public/Member/Admin layouts, high-contrast `:focus-visible` outlines, `<MotionConfig reducedMotion="user">`, CSS `prefers-reduced-motion`, native `<dialog>` modals, and form validation alerts.

---

## 6. Assumptions Made

1. **Dual-Mode Operation**: Runs out-of-the-box with zero configuration (`localStorage` fallback + deterministic 4-agent scoring) for local inspection, or connects live to Supabase PostgreSQL/Auth/Storage/Realtime + Gemini 2.5 Flash when environment variables are supplied.
2. **Privacy-First Locations & Contacts**: Publicly visible listings display neighborhood/city-level labels rather than exact home addresses, and users communicate exclusively through moderated match chat.
3. **Human-Confirmed Final Handover**: Even after AI matching (`>= 52%`), physical return is never finalized automatically—it requires explicit confirmation from both the finder and the lost item owner.

---

## 7. Project Structure

```text
├── api/                       # Vercel Serverless API functions (health, items/investigate, items/assistant)
├── public/images/items/       # Lightweight SVG item previews (< 50 KB total)
├── supabase/
│   └── schema.sql             # Idempotent PostgreSQL tables, RLS policies, Realtime & notification triggers
├── src/
│   ├── components/            # Reusable common/, layout/, dashboard/, items/, matching/, verification/
│   ├── context/               # AuthContext & AppDataContext (Supabase Realtime + localStorage fallback)
│   ├── hooks/                 # useAuth, useAppData, useDebounce, useDocumentTitle
│   ├── pages/                 # public/, auth/, user/, admin/
│   ├── routes/                # Lazy-loaded AppRoutes & role-aware ProtectedRoute
│   ├── services/              # agentWorkflowService, apiClient, authService, databaseService,
│   │                          # geocodingService, itemService, matchingService, storageService, etc.
│   ├── tests/                 # Vitest suites (7 files, 29 passing tests)
│   └── utils/                 # constants, demoData, formatters, validators
├── server/                    # Standalone Express API, IP rate limiter, payload sanitizer & Gemini AI
└── vercel.json                # Production HSTS, CSP, security headers, asset caching & SPA rewrites
```

---

## 8. Setup, Testing & Deployment

### 1. Run Frontend Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### 2. Run Automated Tests, Lint & Build

```bash
npm test      # Runs Vitest suite (7 test files, 29 passing tests)
npm run lint  # Runs oxlint across 97 source files (0 warnings, 0 errors)
npm run build # Builds Rolldown-split production bundle in dist/ (0 chunk warnings)
```

### 3. Run Optional Express API (`server/`)

```bash
cd server
npm install
npm run dev
```

Endpoints on `http://localhost:5000`:
- `GET /` & `GET /api/health` — API health & integration status
- `POST /api/items/investigate` — Gemini Vision + attribute extraction
- `POST /api/items/assistant` — Gemini Detective AI Assistant query

### 4. Configure Live Supabase & Gemini

1. **Supabase**: Run [supabase/schema.sql](supabase/schema.sql) once in your Supabase **SQL Editor**, then create `.env` (gitignored) from `.env.example`:
   ```env
   VITE_API_BASE_URL=/api
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```
2. **Vercel Deployment**: Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=/api`, and `GEMINI_API_KEY` in Vercel Project Settings (`vercel.json` handles SPA routing and `/api/*` serverless functions automatically).
3. **Standalone Express (`server/.env`)**: Copy `server/.env.example` to `server/.env` (gitignored) and provide `GEMINI_API_KEY` and `CORS_ORIGIN`.
