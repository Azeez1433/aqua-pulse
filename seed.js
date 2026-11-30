'use strict';
/**
 * Fictional sample repair jobs, written to data/jobs.json the first time the
 * server starts. All names and phone numbers are invented (phones use a
 * 90000-000xx pattern). Dates are relative to "today" so the dashboard
 * always has something to show.
 */

// Dates are calculated in Indian time, even if the server (e.g. Docker) runs in UTC.
const APP_TZ = process.env.APP_TZ || 'Asia/Kolkata';

/** Returns YYYY-MM-DD in the app time zone, offset by `offsetDays` (negative = past). */
function dateString(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function seedJobs() {
  // [name, phone, village, hp, complaint, daysAgoReceived, cost, status, expectedDeliveryOffsetDays | null]
  const rows = [
    ['Venkat Reddy', '9000000011', 'Shamshabad', 5, 'Motor humming but not lifting water. Suspect capacitor or seized rotor.', 0, 3500, 'Received', 3],
    ['Lakshmi Devi', '9000000012', 'Chevella', 3, 'Winding burnt after voltage fluctuation. Needs rewinding.', 1, 6500, 'Under Repair', 1],
    ['Srinivas Goud', '9000000013', 'Medchal', 7.5, 'Water leaking into motor, oil seal damaged. Bearings noisy.', 4, 5200, 'Waiting for Parts', -1],
    ['Anita Sharma', '9000000014', 'Moinabad', 2, 'Pump runs but delivers very little water. Impeller worn.', 3, 2800, 'Ready', 0],
    ['Ramulu Yadav', '9000000015', 'Keesara', 5, 'Motor trips the starter again and again. Earth fault suspected.', 6, 4100, 'Delivered', -2],
    ['Fatima Begum', '9000000016', 'Ibrahimpatnam', 1.5, 'No sound at all when switched on. Check winding continuity.', 8, 1800, 'Delivered', -5]
  ];
  return rows.map((r, i) => ({
    id: `seed-${i + 1}`,
    customerName: r[0],
    phone: r[1],
    village: r[2],
    horsepower: r[3],
    motorType: r[3] >= 3 ? 'V6 Agricultural Submersible' : 'V4 Borewell Submersible',
    complaint: r[4],
    dateReceived: dateString(-r[5]),
    expectedDelivery: r[8] === null ? '' : dateString(r[8]),
    estimatedCost: r[6],
    status: r[7],
    source: 'manual',
    createdAt: new Date(Date.now() - (rows.length - i) * 3600 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  }));
}

module.exports = { seedJobs, dateString };
