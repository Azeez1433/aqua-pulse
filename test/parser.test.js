'use strict';
// Run with: npm test  (uses only Node's built-in assert; no extra packages)
const assert = require('assert');
const { parseTranscript, normalizeDigits } = require('../public/parser');

// English: everything present
let r = parseTranscript('Customer name is Ravi Kumar from Chevella village phone 98765 43210 5 hp motor not lifting water estimate rs 3,500');
assert.strictEqual(r.fields.phone, '9876543210');
assert.strictEqual(r.fields.horsepower, 5);
assert.strictEqual(r.fields.estimatedCost, 3500);
assert.strictEqual(r.fields.customerName, 'Ravi Kumar');
assert.strictEqual(r.fields.village, 'Chevella');
assert.deepStrictEqual(r.missing, []);

// Phone with +91 prefix and a spoken-word horsepower
r = parseTranscript('phone +91 9000000011 seven horsepower motor burnt');
assert.strictEqual(r.fields.phone, '9000000011');
assert.strictEqual(r.fields.horsepower, 7);

// Telugu digits are normalised
assert.strictEqual(normalizeDigits('౯౮౭౬'), '9876');
r = parseTranscript('౯౦౦౦౦౦౦౦౨౨ ౫ హెచ్ పి మోటార్ నీళ్లు రావడం లేదు');
assert.strictEqual(r.fields.phone, '9000000022');
assert.strictEqual(r.fields.horsepower, 5);

// Missing information is reported, never invented
r = parseTranscript('motor is making a loud noise');
assert.deepStrictEqual(r.missing.sort(), ['customerName', 'horsepower', 'phone', 'village']);
assert.ok(!('phone' in r.fields));

// Empty input
r = parseTranscript('');
assert.strictEqual(r.found.length, 0);

// Expected delivery: only when a delivery word is nearby; relative to the given base date
const BASE = '2026-11-30';
r = parseTranscript('Customer Ravi village Chevella 5 hp motor burnt, will deliver in 3 days', BASE);
assert.strictEqual(r.fields.expectedDelivery, '2026-12-03');
assert.strictEqual(parseTranscript('motor will be ready tomorrow', BASE).fields.expectedDelivery, '2026-12-01');
assert.strictEqual(parseTranscript('ready day after tomorrow', BASE).fields.expectedDelivery, '2026-12-02');
assert.strictEqual(parseTranscript('delivery in two days', BASE).fields.expectedDelivery, '2026-12-02');
assert.strictEqual(parseTranscript('delivery next week', BASE).fields.expectedDelivery, '2026-12-07');
assert.strictEqual(parseTranscript('డెలివరీ రేపు', BASE).fields.expectedDelivery, '2026-12-01');
assert.strictEqual(parseTranscript('డెలివరీ ౩ రోజుల్లో', BASE).fields.expectedDelivery, '2026-12-03');
assert.strictEqual(parseTranscript('డెలివరీ परसों', BASE).fields.expectedDelivery, '2026-12-02');
// month rollover and no base date
assert.strictEqual(parseTranscript('deliver in 3 days', '2026-12-30').fields.expectedDelivery, '2027-01-02');
assert.ok(!('expectedDelivery' in parseTranscript('deliver tomorrow').fields)); // no base date: no guess
// A date word without a delivery word is NOT treated as a delivery date
assert.ok(!('expectedDelivery' in parseTranscript('customer will come tomorrow with a 5 hp motor', BASE).fields));
// Delivery phrase must not swallow the phone number
r = parseTranscript('phone 9876543210 deliver in 2 days', BASE);
assert.strictEqual(r.fields.phone, '9876543210');
assert.strictEqual(r.fields.expectedDelivery, '2026-12-02');

console.log('All parser tests passed.');
