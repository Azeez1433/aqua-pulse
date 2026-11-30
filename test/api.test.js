'use strict';
// Run with: node --test test/api.test.js  (starts the real server; no mocks)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { startServer, json, sampleJob } = require('./helpers');

test('API: add, validate, edit, status update, delete, persist', async (t) => {
  let srv = await startServer();
  let call = json(srv.base);
  t.after(() => srv.stop());

  await t.test('first start creates 6 fictional sample jobs with delivery dates', async () => {
    const r = await call('GET', '/api/jobs');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.length, 6);
    assert.ok(r.body.some((j) => j.expectedDelivery));
  });

  let created;
  await t.test('add: valid job is saved; +91 phone is normalised', async () => {
    const r = await call('POST', '/api/jobs', sampleJob({ phone: '+91 91111 11111', expectedDelivery: '2026-12-03' }));
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.body.phone, '9111111111');
    assert.strictEqual(r.body.status, 'Received');
    assert.strictEqual(r.body.expectedDelivery, '2026-12-03');
    created = r.body;
    assert.strictEqual((await call('GET', '/api/jobs')).body.length, 7);
  });

  await t.test('add: missing fields, bad phone, bad HP, bad status are rejected with field messages', async () => {
    const r = await call('POST', '/api/jobs', { customerName: ' ', phone: '12345', horsepower: 'x', status: 'Nope' });
    assert.strictEqual(r.status, 400);
    for (const f of ['customerName', 'phone', 'village', 'horsepower', 'complaint', 'status']) assert.ok(r.body.details[f], `expected error for ${f}`);
  });

  await t.test('add: delivery date before received date is rejected; bad format is rejected', async () => {
    let r = await call('POST', '/api/jobs', sampleJob({ phone: '9222222222', expectedDelivery: '2026-11-01' }));
    assert.strictEqual(r.status, 400);
    assert.ok(r.body.details.expectedDelivery);
    r = await call('POST', '/api/jobs', sampleJob({ phone: '9222222222', expectedDelivery: 'soon' }));
    assert.strictEqual(r.status, 400);
  });

  await t.test('add: malformed JSON gives a clear 400', async () => {
    const res = await fetch(srv.base + '/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
    assert.strictEqual(res.status, 400);
    assert.match((await res.json()).error, /JSON/);
  });

  await t.test('duplicates: same requestId twice saves only one job', async () => {
    const body = sampleJob({ phone: '9333333333', complaint: 'Unique complaint A', requestId: 'req-abc-1' });
    const a = await call('POST', '/api/jobs', body);
    const b = await call('POST', '/api/jobs', body);
    assert.strictEqual(a.status, 201);
    assert.strictEqual(b.status, 200);
    assert.strictEqual(a.body.id, b.body.id);
    const matches = (await call('GET', '/api/jobs')).body.filter((j) => j.phone === '9333333333');
    assert.strictEqual(matches.length, 1);
  });

  await t.test('duplicates: same phone + complaint + date (new request) gets a 409', async () => {
    const r = await call('POST', '/api/jobs', sampleJob({ phone: '9333333333', complaint: 'unique  COMPLAINT a', requestId: 'req-other' }));
    assert.strictEqual(r.status, 409);
    assert.match(r.body.error, /repeat/);
  });

  await t.test('edit: full update changes fields and keeps id', async () => {
    const r = await call('PUT', `/api/jobs/${created.id}`, { ...created, village: 'Newvillage', estimatedCost: 4500, expectedDelivery: '2026-12-05' });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.id, created.id);
    assert.strictEqual(r.body.village, 'Newvillage');
    assert.strictEqual(r.body.estimatedCost, 4500);
  });

  await t.test('edit: invalid update is rejected and data is unchanged', async () => {
    const r = await call('PUT', `/api/jobs/${created.id}`, { phone: '000' });
    assert.strictEqual(r.status, 400);
    const now = (await call('GET', '/api/jobs')).body.find((j) => j.id === created.id);
    assert.strictEqual(now.phone, '9111111111');
  });

  await t.test('status update: every workflow status works; unknown status is rejected', async () => {
    for (const s of ['Under Repair', 'Waiting for Parts', 'Ready', 'Delivered', 'Received']) {
      const r = await call('PUT', `/api/jobs/${created.id}`, { status: s });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.body.status, s);
    }
    assert.strictEqual((await call('PUT', `/api/jobs/${created.id}`, { status: 'Lost' })).status, 400);
  });

  await t.test('update/delete on an unknown id gives 404', async () => {
    assert.strictEqual((await call('PUT', '/api/jobs/nope', { status: 'Ready' })).status, 404);
    assert.strictEqual((await call('DELETE', '/api/jobs/nope')).status, 404);
  });

  await t.test('concurrent adds are all saved and the file stays valid JSON', async () => {
    const before = (await call('GET', '/api/jobs')).body.length;
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => call('POST', '/api/jobs', sampleJob({ phone: `94444444${String(i).padStart(2, '0')}`, complaint: `Concurrent ${i}` }))));
    assert.ok(results.every((r) => r.status === 201));
    assert.strictEqual((await call('GET', '/api/jobs')).body.length, before + 12);
    JSON.parse(fs.readFileSync(path.join(srv.dataDir, 'jobs.json'), 'utf8'));
  });

  await t.test('delete: removes the job; second delete is 404', async () => {
    assert.strictEqual((await call('DELETE', `/api/jobs/${created.id}`)).status, 200);
    assert.strictEqual((await call('DELETE', `/api/jobs/${created.id}`)).status, 404);
    assert.ok(!(await call('GET', '/api/jobs')).body.some((j) => j.id === created.id));
  });

  await t.test('persistence: all data survives a server restart (and is not re-seeded)', async () => {
    const before = (await call('GET', '/api/jobs')).body;
    const dir = srv.dataDir;
    await srv.stop();
    srv = await startServer(dir);
    call = json(srv.base);
    const after = (await call('GET', '/api/jobs')).body;
    assert.deepStrictEqual(after.map((j) => j.id).sort(), before.map((j) => j.id).sort());
  });
});

test('API: records saved before expectedDelivery existed still load and update', async (t) => {
  const fs2 = require('fs'), os = require('os');
  const dir = fs2.mkdtempSync(path.join(os.tmpdir(), 'bm-legacy-'));
  const legacy = { id: 'old-1', customerName: 'Old Record', phone: '9555555555', village: 'Oldtown', horsepower: 3, complaint: 'Old complaint',
    dateReceived: '2026-11-20', estimatedCost: 1000, status: 'Received', source: 'manual', createdAt: '2026-11-20T10:00:00.000Z', updatedAt: '2026-11-20T10:00:00.000Z' };
  fs2.writeFileSync(path.join(dir, 'jobs.json'), JSON.stringify([legacy]));
  const srv = await startServer(dir);
  t.after(() => srv.stop());
  const call = json(srv.base);
  const list = await call('GET', '/api/jobs');
  assert.strictEqual(list.body.length, 1); // existing file is respected, not replaced by sample data
  const r = await call('PUT', '/api/jobs/old-1', { status: 'Ready', expectedDelivery: '2026-12-01' });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.expectedDelivery, '2026-12-01');
});
