/**
 * Aqua Pulse - transcript parser.
 * Pulls out the fields it can find with simple, predictable patterns
 * (phone, horsepower, cost, name, village). It never guesses: anything it
 * cannot find is reported as "missing" so the app can ask the mechanic.
 * Works in the browser (window.Parser) and in Node (for npm test).
 */
(function (root) {
  'use strict';

  // Speech engines may return Telugu or Devanagari digits; convert to 0-9.
  function normalizeDigits(text) {
    return text
      .replace(/[\u0C66-\u0C6F]/g, (d) => d.charCodeAt(0) - 0x0C66)
      .replace(/[\u0966-\u096F]/g, (d) => d.charCodeAt(0) - 0x0966);
  }

  const WORD_NUMBERS = { half: 0.5, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const HP_UNITS = '(?:hp|h\\.p\\.?|horse\\s*power|హెచ్\\s*పి|హార్స్\\s*పవర్|హార్స్\\u200C?పవర్|एचपी|हॉर्स\\s*पावर|हार्स\\s*पावर)';
  const CURRENCY = '(?:₹|rs\\.?|rupees?|రూపాయలు|రూపాయి|రూ\\.?|रुपये|रुपए|रु\\.?)';
  const VILLAGE_STOP = /^(is|has|have|having|phone|mobile|motor|pump|hp|the|and|a)$/i;

  function firstMatch(text, patterns) {
    for (const re of patterns) {
      const m = text.match(re);
      if (m) return m;
    }
    return null;
  }

  /* ---- Expected delivery ("ready in 3 days", "deliver tomorrow") ---- */
  // A date phrase only counts when a delivery word is close by, so
  // "customer will come tomorrow" is not mistaken for a delivery date.
  const DELIVERY_CUE = /(deliver|delivery|ready|return|collect|pick\s*up|డెలివరీ|ఇవ్వ|రెడీ|तैयार|डिलीवरी|वापस|देना)/i;
  const DAY_PHRASES = [
    { re: /day after tomorrow|ఎల్లుండి|परसों/i, days: () => 2 },
    { re: /tomorrow|రేపు/i, days: () => 1 },
    { re: /next week/i, days: () => 7 },
    { re: /(?:in\s+)?(\d+)\s*(?:days?|రోజుల్లో|రోజులు|दिन)/i, days: (m) => parseInt(m[1], 10) },
    { re: new RegExp('(?:in\\s+)?(' + Object.keys(WORD_NUMBERS).join('|') + ')\\s+days?', 'i'), days: (m) => WORD_NUMBERS[m[1].toLowerCase()] }
  ];

  function addDays(isoDate, n) {
    const d = new Date(isoDate + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  /** Returns YYYY-MM-DD or null. `baseDate` is "today" in the user's time zone. */
  function findExpectedDelivery(text, baseDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(baseDate || '')) return null;
    for (const { re, days } of DAY_PHRASES) {
      const m = text.match(re);
      if (!m) continue;
      const window = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
      if (DELIVERY_CUE.test(window)) return addDays(baseDate, days(m));
    }
    return null;
  }

  function parseTranscript(rawText, baseDate) {
    const text = normalizeDigits(String(rawText || '')).replace(/\s+/g, ' ').trim();
    const fields = { complaint: String(rawText || '').trim() }; // complaint keeps the full original words
    let rest = text;

    // Phone: 10 digits starting 6-9, possibly spoken with spaces/hyphens, optional +91.
    const phone = rest.match(/(?<!\d)(?:\+?91[\s-]*)?([6-9](?:[\s-]*\d){9})(?!\d)/);
    if (phone) {
      fields.phone = phone[1].replace(/\D/g, '');
      rest = rest.replace(phone[0], ' ');
    }

    // Horsepower: "5 hp", "7.5 horsepower", "five horse power", Telugu/Hindi units.
    const hp = rest.match(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*${HP_UNITS}`, 'i'));
    const hpWord = rest.match(new RegExp(`\\b(${Object.keys(WORD_NUMBERS).join('|')})\\s*${HP_UNITS}`, 'i'));
    if (hp) fields.horsepower = parseFloat(hp[1]);
    else if (hpWord) fields.horsepower = WORD_NUMBERS[hpWord[1].toLowerCase()];

    // Estimated cost: "₹3500", "rs 3,500", "3500 rupees", "3500 రూపాయలు".
    const cost = firstMatch(rest, [
      new RegExp(`${CURRENCY}\\s*(\\d[\\d,]*)`, 'i'),
      new RegExp(`(\\d[\\d,]*)\\s*${CURRENCY}`, 'i')
    ]);
    if (cost) fields.estimatedCost = parseInt(cost[1].replace(/,/g, ''), 10);

    // Customer name: only when the speaker used a clear cue word.
    const name = firstMatch(rest, [
      /(?:my name is|name is|customer name is|customer is|customer)\s+([A-Za-z][A-Za-z.]*(?:\s[A-Za-z][A-Za-z.]*)?)/i,
      /పేరు\s+(\S+(?:\s\S+)?)/,
      /नाम\s+(\S+(?:\s\S+)?)/
    ]);
    if (name) fields.customerName = name[1].replace(/\b(from|village|phone|mobile|has|have|motor|pump)\b.*$/i, '').trim();

    // Village: "village X", "X village", Telugu గ్రామం/ఊరు, Hindi गांव.
    const village = firstMatch(rest, [
      /([A-Za-z]+(?:\s[A-Za-z]+)?)\s+village/i,
      /village\s+(?:is\s+|of\s+|name\s+)?([A-Za-z]+(?:\s[A-Za-z]+)?)/i,
      /(\S+)\s+(?:గ్రామం|గ్రామము|ఊరు|ఊరి)/,
      /(?:గ్రామం|ఊరు)\s+(\S+)/,
      /(\S+)\s+(?:गाँव|गांव)/,
      /(?:गाँव|गांव)\s+(\S+)/
    ]);
    if (village && !VILLAGE_STOP.test(village[1].trim())) {
      fields.village = village[1].trim().replace(/^from\s+/i, '');
    }

    const delivery = findExpectedDelivery(rest, baseDate);
    if (delivery) fields.expectedDelivery = delivery;

    if (fields.customerName === '') delete fields.customerName;

    const required = ['customerName', 'phone', 'village', 'horsepower', 'complaint'];
    const found = Object.keys(fields).filter((k) => fields[k] !== '' && fields[k] != null);
    const missing = required.filter((k) => !found.includes(k));
    return { fields, found, missing };
  }

  const api = { parseTranscript, normalizeDigits, findExpectedDelivery };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Parser = api;
})(typeof window !== 'undefined' ? window : globalThis);
