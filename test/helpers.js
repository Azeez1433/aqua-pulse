'use strict';
// Shared test helper: starts the real server on a temp data folder and random port.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

async function startServer(dataDir) {
  dataDir = dataDir || fs.mkdtempSync(path.join(os.tmpdir(), 'bm-test-'));
  const port = 3200 + Math.floor(Math.random() * 600);
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), DATA_DIR: dataDir }, stdio: ['ignore', 'ignore', 'inherit']
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) { // wait up to ~6s for the server to answer
    try { if ((await fetch(base + '/api/health')).ok) break; } catch (e) { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
    if (i === 59) { child.kill(); throw new Error('Server did not start'); }
  }
  const stop = () => new Promise((r) => { child.once('exit', r); child.kill(); });
  return { base, dataDir, stop };
}

const json = (base) => async (method, url, body) => {
  const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
};

const sampleJob = (over = {}) => ({
  customerName: 'Test Customer', phone: '9111111111', village: 'Testpur', horsepower: 5,
  complaint: 'Motor not lifting water', dateReceived: '2026-11-30', estimatedCost: 2000, ...over
});

module.exports = { startServer, json, sampleJob };
