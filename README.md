# Aqua Pulse (ఆక్వా పల్స్)

A voice-first repair tracker for small borewell and submersible pump motor mechanics.
Built for the Scaler × Flow *Build for Bharat* hackathon, inspired by a real family repair shop where jobs
are tracked from memory, handwritten notes and phone calls.

## What it does
**Voice-first entry**
- Big microphone button on the home screen and the Speak tab. Languages: Telugu (`te-IN`), Hindi (`hi-IN`), Indian English (`en-IN`), where the browser supports them.
- Recognized speech appears in an **editable** text box. If voice is unavailable, the mechanic just types there.
- "Review details" extracts what it can (name, phone, village, motor HP, estimated cost, expected delivery) and opens a confirm screen.
  Missing fields are highlighted amber and listed in a banner. **Nothing is guessed and nothing is saved until the mechanic confirms.**
- After saving, the browser speaks a short confirmation if speech output is available.

**Repair records:** customer name, phone, village, motor HP, complaint, status, date received, estimated cost, expected delivery date.

**Workflow:** Received → Under Repair → Waiting for Parts → Ready → Delivered.
Every active job card has one big button for the next step ("Start repair", "Mark ready", "Mark delivered"). An **Undo** button appears after each change.

**Dashboard:** Pending repairs, Ready for delivery, Delivered, Received today; an Active repairs list (overdue jobs first, then soonest delivery);
status shown by colour **and** icon; "Overdue" / "Due today" / "Due 3 Dec" tags; customer search by name, phone or village (also finds delivered jobs).

**Jobs tab:** all jobs, search, filter by status, view, edit, change status, delete (with confirmation).

**Reliability:** server-side validation (required fields, 10-digit Indian mobile number, HP range, delivery date not before date received);
field-level error messages; double-tap protection (the save button locks and the server ignores a repeated request id);
a 409 warning for an obvious repeat entry; atomic JSON file writes; data survives refresh and restart; a "Try again" banner if the server is unreachable.

## Run with Docker (recommended)
```bash
docker compose up --build
```
Open http://localhost:3000. Jobs live in the Docker volume `borewell_data`, so they survive restarts and rebuilds.
`docker compose down` stops the app (data stays). `docker compose down -v` also erases the data.

## Run without Docker (Node.js 18 or newer)
```bash
npm install
npm start          # http://localhost:3000, data in ./data/jobs.json
```

## Tests
```bash
npm install        # includes jsdom, used only by the UI tests
npm test           # parser tests + API tests + UI tests
```
- `test/parser.test.js`: transcript parsing (phone, HP, cost, name, village, delivery date, Telugu digits).
- `test/api.test.js`: starts the real server; add, validate, edit, status update, delete, duplicates, concurrency, restart persistence, old-record compatibility.
- `test/ui.test.js`: loads the real page in jsdom against the real server; dashboard counts, next-step button and Undo, search, forms, double submit, delete confirmation, typed/voice flow, offline retry.

These tests do **not** use a real microphone or a real browser. Voice must be checked by hand (see the checklist).

## Demo script (about 3 minutes)
1. Open the app: show the dashboard, the overdue job flagged ⚠, and the status icons.
2. On the green "Ready" job tap **Mark delivered**, watch the counts change, then tap **Undo**.
3. Type a customer name in **Find a customer** to show search.
4. Tap the big **Speak a new job** button, choose English, and say: *"Customer Ravi from Chevella village, 5 HP motor, not lifting water, deliver in 3 days"* (Chrome or Edge).
5. On the confirm screen show the amber **phone** field (it was not spoken). Type a 10-digit number and tap **Save job**.
6. Show the new card on the dashboard with its due date. Refresh the page: the job is still there.
7. Open a job, change status with the chips, edit it, then delete it (confirmation appears).
8. Switch to Telugu or Hindi and repeat step 4 with a spoken phone number and HP.

**Recording tip:** use Chrome on a phone or desktop at http://localhost:3000, allow the microphone, use a quiet room, and
screen-record the whole demo (Android: built-in screen recorder; desktop: OBS or Windows+G / Cmd+Shift+5).

## Manual testing checklist
- [ ] `docker compose up --build` starts; dashboard loads with 6 sample jobs
- [ ] Mic button starts and stops in Chrome; text appears and can be edited
- [ ] Telugu, Hindi and English each recognise speech (device dependent)
- [ ] Firefox or any browser without voice: typing and saving still work
- [ ] Missing phone is highlighted; invalid phone (e.g. `12345`) is rejected with a clear message
- [ ] Double-tapping **Save job** creates one job
- [ ] Next-step button and Undo work; counts update
- [ ] Edit, status chips and delete (with confirmation) work
- [ ] Refresh the page, then `docker compose down` and `up` again: jobs are still there

## Known limitations
- Voice recognition depends on the browser (Chrome/Edge best) and usually needs internet. The microphone is blocked on plain `http://` LAN addresses (use `localhost` or HTTPS).
- The parser uses simple patterns. Telugu and Hindi names and villages often need typing; phone, HP, cost and relative delivery words ("in 3 days", "tomorrow", రేపు, ఎల్లుండి) work best. Exact dates like "5 December" are not parsed.
- One shared data file, no login: intended for one shop on one server.
- The page and its labels are in English with Telugu/Hindi on the language chips and headings only.

## API
`GET /api/jobs`, `POST /api/jobs`, `PUT /api/jobs/:id` (partial updates allowed), `DELETE /api/jobs/:id`, `GET /api/health`.
Errors are JSON: `{ "error": "...", "details": { "field": "message" } }` (400, 404, 409, 500).

## GitHub upload
```bash
git init && git add . && git commit -m "Aqua Pulse"
git branch -M main
git remote add origin https://github.com/<your-username>/aqua-pulse.git
git push -u origin main
```
All sample customers are fictional. `data/` is git-ignored; never commit real customer data.


## Interface languages and Vercel demo

The interface has a language switch for English, Telugu and Hindi. Voice recognition language can be selected independently on the Speak screen. The dashboard includes a small animated workflow illustration; it respects the device's reduced-motion preference.

### Vercel deployment (demo link)

1. Push this folder to a public GitHub repository.
2. In Vercel, choose **Add New → Project**, import the repository, and deploy. The included `vercel.json` routes requests to the Express app.
3. Open the generated URL and test the dashboard, voice/manual job flow and status updates.

**Important data limitation:** this prototype currently stores jobs in a JSON file. Vercel's serverless filesystem is temporary, so records may disappear after a cold start/redeployment and should not be used for real customer records. Use the Docker deployment with a persistent volume for reliable local/shop use, or connect a persistent database (for example, Supabase/Postgres) before treating the hosted version as production. The Vercel link is suitable as a prototype/demo only until persistent storage is configured.
