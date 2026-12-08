# Poshan Saathi — Anganwadi Nutrition & Wellness Portal

A responsive full-stack portal for Anganwadi administrators, workers and parents/caregivers. The application supports English, Kannada and Hindi, role-based access, child profiles, growth measurement history, nutrition guidance, recipes and awareness resources.

## Technology
- Frontend: React 18, Vite, CSS, Lucide icons
- Backend: Node.js, Express REST API
- Database: MongoDB with Mongoose
- Authentication: JWT sessions and bcrypt password hashing
- Security: Helmet, CORS, rate limiting, server-side role checks and input validation

## Run locally
Requirements: Node.js 18+ and npm. MongoDB is optional for demo mode.

```bash
npm install
npm run install:all
```

Copy `server/.env.example` to `server/.env`. To use persistent storage, set `MONGODB_URI`, a long random `JWT_SECRET`, and a strong `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Then start the app:

```bash
npm run dev
```

Open http://localhost:5173. API health: http://localhost:5000/api/health.

## Demo accounts (in-memory demo mode only)
The API uses these accounts when MongoDB is not connected. Demo data resets when the backend restarts.

| Role | Email | Password |
|---|---|---|
| Admin | admin@poshansaathi.in | Admin@123 |
| Anganwadi worker | worker@poshansaathi.in | Worker@123 |
| Parent | parent@poshansaathi.in | Parent@123 |

The demo parent is linked to the sample Aarav profile. The demo worker is assigned to centre `AWC-001`.

## Roles and access
- **Admin:** dashboard, all child records, growth records, nutrition guidance, user management; can create admin, worker and parent accounts and activate/deactivate accounts.
- **Anganwadi worker:** dashboard and child/growth/nutrition records for their assigned centre; can add child profiles, measurements and nutrition guidance.
- **Parent/caregiver:** read-only access to child profiles and nutrition guidance linked to their account email; can view recipes and awareness resources.

To link a parent to a child, an admin or worker enters that parent's account email in the child profile form. Workers are automatically assigned to the centre code on their account.

## Nutrition guidance
The Nutrition Guidance page is available to all roles and can also be opened from a child's growth-record profile. Admins and workers select a concern after reviewing the child's measurements against the applicable official growth chart. The portal then displays age-aware food ideas, feeding habits and follow-up guidance. Parents can view the latest guidance saved for their linked child but cannot create or edit it.

This is an educational counselling aid, not an automated diagnosis or a replacement for clinical assessment. Low height or combined low weight and low height should be reviewed by a qualified health professional. Food suggestions must be adapted to age, texture, allergies, family practices and local health-worker advice. For infants below six months, the guidance emphasizes exclusive breastfeeding and does not recommend starting solids. The application does not prescribe supplements, medicines or therapeutic diets.

## Language
Use the language selector in the header or sign-in screen to switch between English, ಕನ್ನಡ and हिन्दी. The interface remembers the selected language in the browser.

## Production build
```bash
npm run build
npm start
```

Deploy the `client/dist` folder as a static site and the Express API separately, or configure your host to serve the built frontend. Set `CLIENT_ORIGIN` to the deployed frontend origin. Use a managed MongoDB database, a strong unique JWT secret, HTTPS, secure backups and monitoring.

## API
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/users` (admin)
- `POST /api/auth/users` (admin)
- `PATCH /api/auth/users/:id/status` (admin)
- `GET /api/dashboard` (authenticated)
- `GET /api/children` (authenticated, role-scoped)
- `POST /api/children` (admin/worker)
- `GET /api/children/:id` (authenticated, role-scoped)
- `POST /api/children/:id/measurements` (admin/worker)
- `POST /api/children/:id/nutrition-guidance` (admin/worker; visible children only)
- `GET /api/recipes`
- `GET /api/awareness`

## Important deployment and health note
This is an educational awareness and record-keeping tool, not a medical device. It does not diagnose malnutrition or replace official growth standards, RBSK services or a clinician's assessment. Have qualified local health staff validate educational content and referral workflows before real-world use. Do not deploy demo credentials or demo JWT secrets publicly. Complete a privacy/security review, obtain guardian consent, restrict access, enable HTTPS, and define retention and incident-response policies before entering identifiable child data.
