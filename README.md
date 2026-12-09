# Lost & Found Detective

An AI-powered lost-and-found recovery platform that intelligently connects lost-item reports with found-item submissions using **multi-agent matching**, **spatio-temporal correlation**, **privacy-preserving ownership verification**, and an interactive **Detective AI Assistant**.

---

## 1. Chosen Vertical

**Domain:** `Campus Life | Automation | Image Intelligence | Multi-Agent Collaboration`

While designed to solve high-volume lost-and-found challenges across university campuses, transit hubs, and large public events, **Lost & Found Detective** operates as an open, multi-location recovery platform rather than being locked to a single institution.

---

## 2. Approach & Multi-Agent Logic

Traditional lost-and-found portals maintain disconnected lists of lost and found posts and force users to manually browse pages of items. **Lost & Found Detective** replaces manual searching with an automated, context-aware **4-Agent Investigation Pipeline** ([src/services/agentWorkflowService.js](src/services/agentWorkflowService.js) & [server/agents/matchingAgent.js](server/agents/matchingAgent.js)):

1. **Visual & Attribute Agent (`35%` weight)**
   - Evaluates category alignment, color similarity, brand matches, and image metadata/visual cues (with server-side Gemini Vision support in [server/services/aiService.js](server/services/aiService.js) when `GEMINI_API_KEY` is provided).
2. **Description Semantics Agent (`30%` weight)**
   - Tokenizes item titles, descriptions, and distinguishing cues, computing Jaccard similarity and extracting shared descriptive keywords.
3. **Spatio-Temporal Correlator (`20%` location + `15%` time weight)**
   - Uses the **Haversine great-circle distance formula** on OpenStreetMap coordinates (`[lat, lng]`) alongside the reporting time gap (hours apart) to score real-world plausibility.
4. **Verification Architect & Recovery Coordinator**
   - Automatically builds tailored ownership verification questions derived from the finder's confidential `privateDetails`—strictly stripped from all public views and claimant payloads—and routes confirmed cases through a 5-stage recovery timeline.

### Interactive Detective AI Assistant
Accessible across every page via the **"Ask Detective AI"** drawer ([src/components/matching/DetectiveAssistant.jsx](src/components/matching/DetectiveAssistant.jsx)), users can describe lost or found items in natural language. The assistant classifies intent (`lost_inquiry` vs `found_report`), extracts key attributes, displays the live 4-agent execution trace, and recommends ranked matches or direct filing actions.

---

## 3. How the Solution Works

### User Roles & Workflows

- **Guest**
  - Browse and search public listings on `/explore` across **Grid**, **List**, and **Interactive OpenStreetMap Cluster Map** views.
  - Query the **Detective AI Assistant** for instant candidate discovery.
  - Inspect general item zones (exact private addresses and finder verification clues remain hidden).
- **Registered User (`/dashboard/*`)**
  - File **Lost** or **Found** reports with drag-and-drop photograph upload, input validation, and interactive OpenStreetMap pin placement.
  - Submitting a report immediately triggers the 4-agent pipeline and generates live match alerts and verification challenges when compatible opposite-type items exist (`>= 52%` threshold).
  - Complete **Ownership Verification**, track read/unread **Notifications**, and follow the 5-stage **Recovery Timeline** (*Item Reported → Potential Match Found → Ownership Verification → Handover Approval → Item Returned*).
- **Administrator (`/admin/*`)**
  - Moderate all reports, inspect confidential finder notes alongside claimant answers, approve or reject ownership claims, advance handover completion, manage user statuses, and view analytics charts.

### Security, Efficiency & Accessibility Highlights

- **Security & Privacy**
  - `sanitizePublicItem()` strips `privateDetails` and `reporterId` before public rendering.
  - `sanitizeVerificationForClaimant()` removes `adminReferenceNote` so correct answers are never exposed to claimants.
  - Public registration strictly assigns the `user` role and never allows `admin` privilege escalation.
  - Backend secrets (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) remain strictly server-side in `server/.env` (excluded via `.gitignore`).
  - Express API sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`.
- **Efficiency**
  - Route-level code splitting via `React.lazy` and `Suspense` keeps the initial JS bundle lightweight (`~159 kB` gzipped).
- **Accessibility**
  - Native `<dialog>` modals (`showModal()`), skip-to-content links, semantic landmarks, associated `<label for>` form controls, `aria-live` / `role="alert"` validation feedback, and keyboard navigation support.

---

## 4. Assumptions Made

1. **Zero-Key Local Evaluability:** If `GEMINI_API_KEY` or Supabase credentials are not configured in `server/.env`, the platform gracefully runs using deterministic multi-agent scoring and clearly labeled demonstration data so evaluators can test every workflow out of the box.
2. **Privacy Generalization:** Public listings display approximate landmark descriptions and generalized map coordinates rather than exact private residences or direct user emails.
3. **Human-in-the-Loop Handover:** Final handover approval is gated by administrator verification review to prevent automated false claims on high-value items.
4. **Demo Accounts (Phase 1 Preview on `/login`):**
   - Standard User: `maya.lin@example.com`
   - Administrator: `admin@lostandfounddetective.org`

---

## 5. Project Structure

```text
├── public/images/items/       # Lightweight SVG item illustrations (< 50 KB total)
├── src/
│   ├── components/
│   │   ├── common/            # DataTable, EmptyState, LoadingSkeleton, Modal, SearchBar, StatCard, StatusBadge
│   │   ├── dashboard/         # NotificationCard, RecoveryTimeline
│   │   ├── items/             # FilterPanel, ImageUploader, ItemCard, ItemsClusterMap, LocationMap, ReportForm
│   │   ├── layout/            # AdminLayout, DashboardLayout, Footer, Navbar, PublicLayout, Sidebar
│   │   ├── matching/          # DetectiveAssistant, MatchCard
│   │   └── verification/      # VerificationForm
│   ├── context/               # AuthContext, AppDataContext
│   ├── hooks/                 # useDebounce, useDocumentTitle
│   ├── pages/                 # public/, auth/, user/, admin/
│   ├── routes/                # Lazy-loaded AppRoutes & role-aware ProtectedRoute
│   ├── services/              # agentWorkflowService, apiClient, authService, itemService, matchingService, verificationService
│   ├── tests/                 # Vitest unit tests (security, multi-agent workflow, filtering/validation)
│   └── utils/                 # constants, demoData, formatters, validators
└── server/                    # Express REST API, security headers, Gemini service & matchingAgent
```

---

## 6. Setup, Execution & Testing

### Frontend (React + Vite)

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Run Automated Tests, Lint & Production Build

```bash
npm test
npm run lint
npm run build
```

### Backend API Skeleton (Node.js + Express)

```bash
cd server
npm install
npm run dev
```

Health check: `GET http://localhost:5000/api/health`  
Multi-agent investigation endpoint: `POST http://localhost:5000/api/items/investigate`

---

## 7. Real-World Database, API & Deployment Setup

To run with a live database, cloud image storage, and live Gemini AI:

1. **Supabase Setup (Database, Auth & Storage)**
   - Create a free project on [Supabase](https://supabase.com).
   - Open **SQL Editor** and execute [supabase/schema.sql](supabase/schema.sql) (creates tables, RLS policies protecting `private_details`, `public_items` view, and the `item-images` storage bucket).
   - Create a local `.env` file (never commit it) based on `.env.example`:
     ```env
     VITE_API_BASE_URL=/api
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

2. **Gemini API Setup (Backend AI)**
   - Generate a key from Google AI Studio and add it to `server/.env` (based on `server/.env.example`):
     ```env
     PORT=5000
     CORS_ORIGIN=http://localhost:5173
     GEMINI_API_KEY=your_gemini_api_key
     ```

3. **Production Deployment**
   - **Frontend**: Deploy root Vite app to Vercel or Netlify with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_BASE_URL` pointing to your deployed backend URL.
   - **Backend**: Deploy `server/` to Render or Railway with `GEMINI_API_KEY` and `CORS_ORIGIN` set to your deployed frontend domain.
