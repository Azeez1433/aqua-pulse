'use strict';
/**
 * Aqua Pulse - Express server.
 * Serves the static front end and a small JSON REST API for repair jobs.
 * Jobs are stored in a single JSON file inside DATA_DIR (a Docker volume
 * in production) so they survive restarts.
 */
const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { seedJobs, dateString } = require('./seed');

const PORT = Number(process.env.PORT) || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL);
// Vercel's filesystem is temporary; /tmp is writable for demo execution only.
const DATA_DIR = process.env.DATA_DIR || (IS_VERCEL ? '/tmp/aqua-pulse' : path.join(__dirname, 'data'));
const DATA_FILE = path.join(DATA_DIR, 'jobs.json');
const STATUSES = ['Received', 'Under Repair', 'Waiting for Parts', 'Ready', 'Delivered'];

/* ---------- Storage layer ---------- */

// All reads/writes go through one promise chain so concurrent requests
// can never interleave and corrupt the file.
let queue = Promise.resolve();
function withLock(task) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

async function readJobs() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return null; // file not created yet
    throw err;
  }
}

// Write to a temp file, then rename: the data file is never half-written.
async function writeJobs(jobs) {
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(jobs, null, 2), 'utf8');
  await fs.rename(tmp, DATA_FILE);
}

async function initStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  if ((await readJobs()) === null) {
    await writeJobs(seedJobs());
    console.log('Created data file with sample jobs:', DATA_FILE);
  }
}

/* ---------- Validation ---------- */

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const clean = (v) => (typeof v === 'string' ? v.trim() : v);

/**
 * Validates and normalises a job payload.
 * Returns { errors: {field: message}, value: {...} }.
 */
function validateJob(input) {
  const errors = {};
  const body = input && typeof input === 'object' ? input : {};
  const v = {};

  v.customerName = clean(body.customerName) || '';
  if (!v.customerName) errors.customerName = 'Customer name is required.';
  else if (v.customerName.length > 80) errors.customerName = 'Name must be 80 characters or fewer.';

  // Accept "+91 98765 43210" style input; store the 10 digits only.
  const digits = String(body.phone ?? '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  v.phone = digits;
  if (!/^[6-9]\d{9}$/.test(digits)) errors.phone = 'Enter a valid 10-digit mobile number.';

  v.village = clean(body.village) || '';
  if (!v.village) errors.village = 'Village or location is required.';
  else if (v.village.length > 80) errors.village = 'Location must be 80 characters or fewer.';

  v.horsepower = Number(body.horsepower);
  if (body.horsepower === '' || body.horsepower == null || !(v.horsepower >= 0.25 && v.horsepower <= 100)) {
    errors.horsepower = 'Horsepower must be between 0.25 and 100.';
  }

  v.complaint = clean(body.complaint) || '';
  if (!v.complaint) errors.complaint = 'Please describe the complaint.';
  else if (v.complaint.length > 1000) errors.complaint = 'Complaint must be 1000 characters or fewer.';

  v.dateReceived = clean(body.dateReceived) || dateString(0);
  if (!isDate(v.dateReceived)) errors.dateReceived = 'Date must look like YYYY-MM-DD.';

  // Optional. Old records saved before this field existed simply have no value.
  v.expectedDelivery = clean(body.expectedDelivery) || '';
  if (v.expectedDelivery && !isDate(v.expectedDelivery)) errors.expectedDelivery = 'Delivery date must look like YYYY-MM-DD.';
  else if (v.expectedDelivery && isDate(v.dateReceived) && v.expectedDelivery < v.dateReceived) {
    errors.expectedDelivery = 'Delivery date cannot be before the date received.';
  }

  v.estimatedCost = body.estimatedCost === '' || body.estimatedCost == null ? 0 : Number(body.estimatedCost);
  if (!(v.estimatedCost >= 0 && v.estimatedCost <= 10000000)) errors.estimatedCost = 'Cost must be a number from 0 to 1,00,00,000.';

  v.status = clean(body.status) || 'Received';
  if (!STATUSES.includes(v.status)) errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;

  v.motorType = clean(body.motorType) || '';
  if (v.motorType.length > 80) errors.motorType = 'Motor type must be 80 characters or fewer.';

  v.source = body.source === 'voice' ? 'voice' : 'manual';
  return { errors, value: v };
}

/* ---------- App & routes ---------- */

const app = express();
app.use(express.json({ limit: '50kb' }));
if (IS_VERCEL) {
  const storageReady = initStorage();
  app.use(async (req, res, next) => { try { await storageReady; next(); } catch (err) { next(err); } });
}
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/jobs', async (req, res, next) => {
  try {
    const jobs = (await withLock(readJobs)) || [];
    res.json(jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  } catch (err) { next(err); }
});

app.post('/api/jobs', async (req, res, next) => {
  try {
    const { errors, value } = validateJob(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', details: errors });

    // The browser sends one requestId per form opening. If the same request
    // arrives twice (double tap, retry after a slow network), we return the
    // job that was already saved instead of creating a second one.
    const requestId = typeof req.body.requestId === 'string' ? req.body.requestId.slice(0, 64) : '';
    let result;
    await withLock(async () => {
      const jobs = (await readJobs()) || [];
      if (requestId) {
        const same = jobs.find((j) => j.requestId === requestId);
        if (same) { result = { code: 200, body: same }; return; }
      }
      // Same phone + same complaint + same date, still open: almost certainly a repeat entry.
      const norm = (t) => t.toLowerCase().replace(/\s+/g, ' ');
      const dup = jobs.find((j) => j.phone === value.phone && j.dateReceived === value.dateReceived &&
        j.status !== 'Delivered' && norm(j.complaint) === norm(value.complaint));
      if (dup) {
        result = { code: 409, body: { error: `This job looks like a repeat: ${dup.customerName} already has the same complaint saved today. Open it from the Jobs list instead.` } };
        return;
      }
      const now = new Date().toISOString();
      const job = { id: crypto.randomUUID(), ...value, ...(requestId ? { requestId } : {}), createdAt: now, updatedAt: now };
      jobs.push(job);
      await writeJobs(jobs);
      result = { code: 201, body: job };
    });
    res.status(result.code).json(result.body);
  } catch (err) { next(err); }
});

app.put('/api/jobs/:id', async (req, res, next) => {
  try {
    let result;
    await withLock(async () => {
      const jobs = (await readJobs()) || [];
      const index = jobs.findIndex((j) => j.id === req.params.id);
      if (index === -1) { result = { code: 404, body: { error: 'Job not found.' } }; return; }
      // Merge so partial updates (e.g. just { status }) work.
      const { errors, value } = validateJob({ ...jobs[index], ...req.body });
      if (Object.keys(errors).length) { result = { code: 400, body: { error: 'Validation failed.', details: errors } }; return; }
      jobs[index] = { ...jobs[index], ...value, updatedAt: new Date().toISOString() };
      await writeJobs(jobs);
      result = { code: 200, body: jobs[index] };
    });
    res.status(result.code).json(result.body);
  } catch (err) { next(err); }
});

app.delete('/api/jobs/:id', async (req, res, next) => {
  try {
    let removed = false;
    await withLock(async () => {
      const jobs = (await readJobs()) || [];
      const kept = jobs.filter((j) => j.id !== req.params.id);
      removed = kept.length !== jobs.length;
      if (removed) await writeJobs(kept);
    });
    if (!removed) return res.status(404).json({ error: 'Job not found.' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Unknown API routes return JSON instead of an HTML page.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Central error handler (bad JSON, disk errors, etc.).
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

if (IS_VERCEL) {
  // Vercel runs this Express app as a serverless function. File data in /tmp is
  // temporary and must not be used for real customer records.
  module.exports = app;
} else {
  initStorage()
    .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`Aqua Pulse running at http://localhost:${PORT}`)))
    .catch((err) => { console.error('Could not start:', err); process.exit(1); });
}
