'use strict';
process.env.TZ = 'Asia/Kolkata'; // the app is built for India; keep the simulated phone and the server on the same calendar day
// Front-end tests: loads the real page (index.html + app.js + parser.js) in jsdom and talks to the real server.
// jsdom is not a real browser, so microphone/speech APIs are absent here; that exercises the typing fallback.
const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const { startServer, json } = require('./helpers');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, label = 'condition', ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { const v = fn(); if (v) return v; } catch (e) { /* retry */ } await sleep(30); }
  throw new Error('Timed out waiting for ' + label);
}

async function openApp(base) {
  const dom = await JSDOM.fromURL(base + '/', {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) {
      w.fetch = (u, o) => fetch(new URL(u, base), o); // relative URLs -> real server
      w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
      w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
      w.scrollTo = () => {};
    }
  });
  const w = dom.window, d = w.document;
  await waitFor(() => d.querySelectorAll('#home-list .job-card').length > 0, 'jobs to render');
  const $ = (id) => d.getElementById(id);
  const type = (id, value, evt = 'input') => { $(id).value = value; $(id).dispatchEvent(new w.Event(evt, { bubbles: true })); };
  const stats = () => [...d.querySelectorAll('.stat .num')].map((n) => Number(n.textContent));
  const cardByName = (name, scope = '#home-list') => [...d.querySelectorAll(`${scope} .job-card`)].find((c) => c.textContent.includes(name));
  return { w, d, $, type, stats, cardByName };
}

test('UI: real page against real server', async (t) => {
  const srv = await startServer();
  const call = json(srv.base);
  const ui = await openApp(srv.base);
  const { w, d, $, type, stats, cardByName } = ui;
  t.after(async () => { w.close(); await srv.stop(); });
  const apiJobs = async () => (await call('GET', '/api/jobs')).body;

  await t.test('dashboard shows pending / ready / delivered counts and the active list', () => {
    assert.deepStrictEqual(stats().slice(0, 3), [3, 1, 2]);
    assert.strictEqual($('home-list-title').textContent, 'Active repairs (4)');
    assert.strictEqual(d.querySelectorAll('#home-list .job-card').length, 4);
    assert.ok(cardByName('Srinivas Goud').textContent.includes('Overdue'), 'overdue job is flagged');
    assert.ok(d.querySelector('#home-list .job-card .pill').textContent.trim().length > 3, 'status pill has text and icon');
  });

  await t.test('one-tap next step updates the job and the dashboard; Undo reverses it', async () => {
    cardByName('Anita Sharma').querySelector('.next-btn').click(); // Ready -> Delivered
    await waitFor(() => stats()[1] === 0, 'ready count to drop');
    assert.deepStrictEqual(stats().slice(0, 3), [3, 0, 3]);
    assert.strictEqual((await apiJobs()).find((j) => j.customerName === 'Anita Sharma').status, 'Delivered');
    $('toast').querySelector('.toast-action').click(); // Undo
    await waitFor(() => stats()[1] === 1, 'undo');
    assert.deepStrictEqual(stats().slice(0, 3), [3, 1, 2]);
    assert.strictEqual((await apiJobs()).find((j) => j.customerName === 'Anita Sharma').status, 'Ready');
  });

  await t.test('customer search by name, phone and village; also finds delivered jobs', () => {
    type('home-search', 'lakshmi');
    assert.strictEqual($('home-list-title').textContent, 'Search results (1)');
    type('home-search', '9000000013');
    assert.ok(cardByName('Srinivas Goud'));
    type('home-search', 'ramulu'); // delivered job
    assert.strictEqual($('home-list-title').textContent, 'Search results (1)');
    type('home-search', 'zzzz');
    assert.match($('home-list').textContent, /No customer found/);
    type('home-search', '');
    assert.strictEqual($('home-list-title').textContent, 'Active repairs (4)');
  });

  await t.test('jobs list: filter by status', () => {
    $('filter-status').value = 'Delivered';
    $('filter-status').dispatchEvent(new w.Event('change', { bubbles: true }));
    assert.strictEqual(d.querySelectorAll('#jobs-list .job-card').length, 2);
    $('filter-status').value = '';
    $('filter-status').dispatchEvent(new w.Event('change', { bubbles: true }));
    assert.strictEqual(d.querySelectorAll('#jobs-list .job-card').length, 6);
  });

  await t.test('add: empty form shows field errors and saves nothing', async () => {
    $('btn-new-job').click();
    assert.ok($('dlg-form').open);
    $('job-form').requestSubmit();
    await waitFor(() => d.querySelector('[data-err="customerName"]').textContent, 'validation message');
    assert.match(d.querySelector('[data-err="phone"]').textContent, /10-digit/);
    assert.strictEqual((await apiJobs()).length, 6);
  });

  await t.test('add: double submit saves exactly one job and updates the dashboard', async () => {
    const set = (id, v) => { $('f-' + id).value = v; };
    set('customerName', 'UI Test Customer'); set('phone', '9777777777'); set('village', 'Uitown');
    set('horsepower', '5'); set('complaint', 'Not starting'); set('expectedDelivery', '');
    $('job-form').requestSubmit(); $('job-form').requestSubmit(); // second tap must be ignored
    await waitFor(() => !$('dlg-form').open, 'form to close');
    await waitFor(() => cardByName('UI Test Customer'), 'new card');
    assert.strictEqual((await apiJobs()).filter((j) => j.phone === '9777777777').length, 1);
    assert.strictEqual(stats()[0], 4); // pending 3 -> 4
  });

  await t.test('edit: form is pre-filled; saving changes persists on the server', async () => {
    cardByName('UI Test Customer').querySelector('.job-open').click();
    $('btn-edit').click();
    assert.strictEqual($('form-title').textContent, 'Edit repair job');
    assert.strictEqual($('f-village').value, 'Uitown');
    $('f-village').value = 'Edited Village'; $('f-expectedDelivery').value = '2099-01-01';
    $('job-form').requestSubmit();
    await waitFor(() => !$('dlg-form').open && cardByName('Edited Village'), 'edited card');
    const j = (await apiJobs()).find((x) => x.phone === '9777777777');
    assert.strictEqual(j.village, 'Edited Village');
    assert.strictEqual(j.expectedDelivery, '2099-01-01');
  });

  await t.test('status chips in details dialog change the status', async () => {
    cardByName('Edited Village').querySelector('.job-open').click();
    [...d.querySelectorAll('.status-chip')].find((c) => c.dataset.status === 'Waiting for Parts').click();
    await waitFor(async () => true && cardByName('Edited Village').textContent.includes('Waiting for Parts'), 'status text');
    assert.strictEqual((await apiJobs()).find((x) => x.phone === '9777777777').status, 'Waiting for Parts');
    $('btn-close-detail').click();
  });

  await t.test('delete: asks first; "Keep it" keeps, "Yes, delete" removes', async () => {
    cardByName('Edited Village').querySelector('.job-open').click();
    $('btn-delete').click();
    assert.ok($('dlg-confirm').open);
    $('btn-cancel-delete').click();
    assert.ok((await apiJobs()).some((x) => x.phone === '9777777777'));
    $('btn-delete').click();
    $('btn-confirm-delete').click();
    await waitFor(() => !cardByName('Edited Village'), 'card to disappear');
    assert.ok(!(await apiJobs()).some((x) => x.phone === '9777777777'));
  });

  await t.test('typing fallback: unsupported voice is explained, nothing crashes', () => {
    assert.match($('voice-support-note').textContent, /does not support voice/);
    $('btn-mic').click();
    assert.match($('voice-status').textContent, /not supported/);
  });

  await t.test('voice/typed flow: missing phone is highlighted, mechanic fills it in, job saved as voice', async () => {
    $('transcript').value = 'Customer Ravi from Chevella village 5 hp motor burnt, deliver in 3 days';
    $('btn-review').click();
    assert.ok($('dlg-form').open);
    assert.strictEqual($('f-village').value, 'Chevella');
    assert.strictEqual($('f-horsepower').value, '5');
    assert.ok($('f-expectedDelivery').value, 'delivery date extracted');
    assert.ok($('f-phone').classList.contains('needs-input'), 'missing phone highlighted');
    assert.match($('form-banner').textContent, /Could not find: Phone number/);
    $('f-phone').value = '9888888888';
    $('job-form').requestSubmit();
    await waitFor(() => !$('dlg-form').open && cardByName('Ravi'), 'voice job saved');
    const j = (await apiJobs()).find((x) => x.phone === '9888888888');
    assert.strictEqual(j.source, 'voice');
    assert.strictEqual($('transcript').value, '');
  });

  await t.test('server unreachable: clear error with a retry button', async () => {
    w.fetch = () => Promise.reject(new Error('offline'));
    $('btn-retry').click();
    await waitFor(() => !$('load-error').hidden, 'error banner');
    assert.match($('load-error-text').textContent, /Cannot reach the server/);
    w.fetch = (u, o) => fetch(new URL(u, srv.base), o);
    $('btn-retry').click();
    await waitFor(() => $('load-error').hidden, 'banner to clear');
  });
});
