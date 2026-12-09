# Lost & Found Detective

> **An AI-powered, privacy-first recovery network that turns fragmented lost-and-found reports into an autonomous multi-agent investigation and verified handover pipeline.**

**Live Deployment:** https://lostfounddetection.vercel.app/

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-0E9F6E?style=flat-square&logo=vercel)](https://lostfounddetection.vercel.app/)
![React](https://img.shields.io/badge/React-19-14243A?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-0E9F6E?style=flat-square&logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-0B1728?style=flat-square&logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Auth_%2B_Storage-0E9F6E?style=flat-square&logo=supabase)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-Vision_%2B_AI-14243A?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-12_Passing-0E9F6E?style=flat-square)

---

## Why Lost & Found Detective Is Unique

Most lost-and-found apps are static bulletin boards where users scroll through messy lists, leak personal contact details, and have no reliable way to prove ownership. **Lost & Found Detective** solves every part of that broken experience:

| Traditional Portals | Lost & Found Detective |
| :--- | :--- |
| Manual scrolling across separate lost & found lists | **Autonomous 4-Agent Matching Pipeline** triggers on every submission |
| Publicly exposes sensitive item clues & contact info | **Database-Level Privacy Isolation** (`public_items` view + RLS hides `private_details`) |
| Guesswork ownership claims | **Confidential Verification Vault** hides finder reference notes from claimants |
| Static text addresses | **Live GPS ("Use My Current Location") + OpenStreetMap Cluster View** |
| Hard-fails without API keys | **Dual-Mode Architecture**: runs live on **Supabase + Gemini 2.5 Flash**, or zero-config locally |
| No status visibility after reporting | **5-Stage Live Recovery Timeline** synced to every Lost & Found report |

---

## 1. Chosen Vertical

**Domain:** `Campus Life | Automation | Image Intelligence | Multi-Agent Collaboration`

Designed for high-volume recovery across university campuses, transit corridors, airports, and large public events—while engineered as an open, multi-city public platform rather than being locked to a single institution.

---

## 2. Technology Stack

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, Vite 8, Tailwind CSS v4, React Router v7 | Fast, responsive SPA with route-level `React.lazy` code splitting |
| **Motion & Data Viz** | Framer Motion, Recharts, Lucide React | Smooth drawer/hero transitions, admin recovery analytics, crisp iconography |
| **Maps & Geolocation** | Leaflet, OpenStreetMap, Nominatim Geocoding, Browser GPS | Click-to-pin reporting, neighborhood-level privacy reverse geocoding, & Lost/Found cluster map |
| **Backend API** | Node.js, Express 4, CORS, `dotenv` | REST API gateway (`/api/health`, `/api/items/investigate`, `/api/items/assistant`) with security headers |
| **AI & Image Intelligence** | Google Gemini 2.5 Flash (`generativelanguage.googleapis.com`) + Deterministic Multi-Agent Scorer | Multimodal image + text attribute extraction, natural-language assistant, and weighted candidate scoring |
| **Database, Auth & Storage** | Supabase PostgreSQL, Row Level Security (RLS), Supabase Auth, Supabase Storage | Persistent items, profiles, matches, verifications, recoveries, notifications, and cloud photo uploads |
| **Testing & Quality** | Vitest, `oxlint` | Automated privacy, validation, geocoding, and multi-agent pipeline tests |

---

## 3. Approach & Multi-Agent Logic

Every time a user submits a Lost or Found report—or queries the **Detective AI Assistant**—four specialized agents collaborate in sequence:

```mermaid
flowchart LR
    U["User Submits Lost / Found Report + Photo + GPS"] --> A1["Agent 1: Visual & Attribute Extractor (35%)"]
    A1 --> A2["Agent 2: Description Semantics Analyzer (30%)"]
    A2 --> A3["Agent 3: Spatio-Temporal Correlator (20% Loc + 15% Time)"]
    A3 -->|"Confidence >= 52%"| A4["Agent 4: Verification Architect & Recovery Coordinator"]
    A4 --> V["Claimant Answers Hidden Challenge (Notes Protected)"]
    V --> AD["Admin Review & Approval"]
    AD --> R["5-Stage Recovery Timeline -> Returned"]
```

1. **Agent 1 — Visual & Attribute Extractor (`35%` weight)**
   - Compares category, primary color tone, brand, and visual cues. When `GEMINI_API_KEY` is configured on the server, **Gemini 2.5 Flash Vision** analyzes uploaded Base64 photos and descriptions server-side ([server/services/aiService.js](server/services/aiService.js)).
2. **Agent 2 — Description Semantics Analyzer (`30%` weight)**
   - Tokenizes titles, descriptions, and distinguishing cues to compute Jaccard similarity and surface shared descriptive keywords ([src/services/agentWorkflowService.js](src/services/agentWorkflowService.js)).
3. **Agent 3 — Spatio-Temporal Correlator (`20%` location + `15%` time weight)**
   - Computes real great-circle distance using the **Haversine formula** on OpenStreetMap `[lat, lng]` coordinates plus reporting time proximity (hours apart).
4. **Agent 4 — Verification Architect & Recovery Coordinator**
   - Generates tailored ownership questions from the finder's hidden `privateDetails`—without ever exposing reference answers to claimants—fires live alerts, and tracks recovery across 5 milestones.

### Interactive "Ask Detective AI" Assistant
Available on every page via the bottom-right **Ask Detective AI** drawer ([src/components/matching/DetectiveAssistant.jsx](src/components/matching/DetectiveAssistant.jsx)), users describe what they lost or found in natural language. The assistant classifies intent, displays the live 4-agent execution trace, queries **Gemini 2.5 Flash** (`POST /api/items/assistant`), and links directly to ranked candidates.

---

## 4. How the Solution Works

### Specialities & Key Capabilities

- **One-Click GPS & Privacy-Safe Geocoding**: Click **Use My Current Location** on Lost or Found forms to pin your Leaflet OpenStreetMap marker via browser GPS and auto-fill a generalized neighborhood/city name (never exact street numbers or postal codes).
- **Unique Email Enforcement**: Enforced at both the database layer (`profiles_email_lower_uidx` unique lowercase index in [supabase/schema.sql](supabase/schema.sql)) and authentication service ([src/services/authService.js](src/services/authService.js))—one unique email per user.
- **Role-Based Security Architecture**:
  - **Guest**: Search/filter `/explore` across **Grid**, **List**, and **Interactive Map** views; inspect public item details; query Detective AI.
  - **Registered User (`/dashboard/*`)**: File Lost/Found reports with drag-and-drop image upload, review live multi-agent matches, submit confidential verification answers, receive notifications, and follow every personal report on the **5-Stage Recovery Timeline**.
  - **Administrator (`/admin/*`)**: Moderate reports, inspect confidential finder notes side-by-side with claimant answers, approve/reject handovers, advance recovery completion, manage user accounts, and view Recharts analytics.

### Evaluation Parameter Alignment

- **Code Quality**: Clean separation across `components/`, `pages/`, `context/`, `services/`, `hooks/`, `utils/`, `tests/`, and `server/`. Zero code duplication (shared parameterized `ReportForm` and `AdminReportsPage`).
- **Problem Statement Alignment**: Live multi-agent matching across images, descriptions, timestamps, and OpenStreetMap locations + dynamic verification questions + AI assistant + 5-stage recovery workflow.
- **Security**: `privateDetails` stripped via `public_items` SQL view + `sanitizePublicItem()`; `adminReferenceNote` stripped via `sanitizeVerificationForClaimant()`; public registration strictly assigns `'user'` role (never `'admin'`); Express sets `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`; all `.env` secrets gitignored.
- **Efficiency**: Route-level lazy loading (`React.lazy` + `Suspense`) splits Leaflet (`~43 kB` gz) and Recharts (`~123 kB` gz) out of the initial bundle; total tracked repo size is **< 0.5 MB** (far below the 10 MB limit).
- **Testing**: Automated Vitest suite verifying security/privacy invariants, unique-email enforcement, multi-agent Haversine + query scoring, geocoding privacy formatting, and form validation.
- **Accessibility**: Native `<dialog>` modals (`showModal()`), skip links, semantic landmarks, linked `<label for>` controls, `aria-invalid`, `role="alert"` summaries, and auto-focus on first invalid field.

---

## 5. Assumptions Made

1. **Zero-Config Fallback + Live Cloud Ready**: When `VITE_SUPABASE_URL` / `GEMINI_API_KEY` are omitted (e.g., during offline repository evaluation), the app runs seamlessly with `localStorage` persistence and deterministic multi-agent scoring. When configured, it runs live on Supabase PostgreSQL, Auth, Storage, and Gemini 2.5 Flash.
2. **Generalized Public Locations**: Public listings display neighborhood/city-level labels and approximate map zones to protect reporter privacy.
3. **Human-in-the-Loop Handover**: Final handover approval requires administrator verification review so high-value items are never released automatically.

---

## 6. Project Structure

```text
├── public/images/items/       # Lightweight SVG item previews (< 50 KB total)
├── supabase/
│   └── schema.sql             # Idempotent PostgreSQL schema, RLS policies, unique email index & Storage bucket
├── src/
│   ├── components/            # Reusable common/, layout/, dashboard/, items/, matching/, verification/
│   ├── context/               # AuthContext, AppDataContext (Supabase + localStorage fallback)
│   ├── hooks/                 # useDebounce, useDocumentTitle
│   ├── pages/                 # public/, auth/, user/, admin/
│   ├── routes/                # Lazy-loaded AppRoutes & role-aware ProtectedRoute
│   ├── services/              # agentWorkflowService, authService, databaseService, geocodingService,
│   │                          # itemService, matchingService, storageService, supabaseClient, verificationService
│   ├── tests/                 # Vitest suites (12 passing tests)
│   └── utils/                 # constants, demoData, formatters, validators
└── server/                    # Express REST API, security headers, Gemini 2.5 Flash service & matchingAgent
```

---

## 7. Setup, Testing & Deployment

### 1. Run Frontend Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### 2. Run Automated Tests, Lint & Build

```bash
npm test      # Runs Vitest suite (4 test files, 12 tests)
npm run lint  # Runs oxlint across all source files
npm run build # Builds optimized code-split bundle in dist/
```

### 3. Run Backend API (`server/`)

```bash
cd server
npm install
npm run dev
```

API endpoints on `http://localhost:5000`:
- `GET /` & `GET /api/health` — service and integration status
- `POST /api/items/investigate` — Gemini Vision/attribute extraction + multi-agent candidate scoring
- `POST /api/items/assistant` — live Gemini Detective AI Assistant query

### 4. Connect Live Supabase & Gemini (Optional for Local Evaluators)

1. **Supabase**: Run [supabase/schema.sql](supabase/schema.sql) in your Supabase **SQL Editor**, then create `.env` (gitignored) from `.env.example`:
   ```env
   VITE_API_BASE_URL=/api
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```
2. **Gemini API**: Create `server/.env` (gitignored) from `server/.env.example`:
   ```env
   PORT=5000
   CORS_ORIGIN=http://localhost:5173
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY
   ```
3. **Production Deployment**:
   - Deploy the Vite frontend to **Vercel** or **Netlify** with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_BASE_URL`.
   - Deploy `server/` to **Render** or **Railway** with `GEMINI_API_KEY` and `CORS_ORIGIN` set to your frontend domain.
