/**
 * Aqua Pulse - Service Catalog, Transparent Rate Card & Instant Estimator Data.
 * Works in the browser (window.ServicesCatalog) and in Node (for tests).
 */
(function (root) {
  'use strict';

  const SERVICE_CATEGORIES = [
    { id: 'all', en: 'All Services', te: 'అన్ని సేవలు', hi: 'सभी सेवाएं' },
    { id: 'rewinding', en: 'Motor Rewinding', te: 'మోటార్ రీవైండింగ్', hi: 'मोटर रीवाइंडिंग' },
    { id: 'pump', en: 'Pump & Impeller', te: 'పంప్ & ఇంపెల్లర్', hi: 'पंप और इम्पेलर' },
    { id: 'seals', en: 'Seals & Bearings', te: 'సీల్స్ & బేరింగ్స్', hi: 'सील और बेयरिंग' },
    { id: 'field', en: 'Borewell Extraction', te: 'బోర్‌వెల్ ఎత్తివేత', hi: 'बोरवेल लिफ्टिंग' },
    { id: 'electrical', en: 'Panel & Cable', te: 'ప్యానెల్ & కేబుల్', hi: 'पैनल और केबल' }
  ];

  // Realistic Indian rural & semi-urban borewell/submersible repair pricing (INR)
  const SERVICES = [
    {
      id: 'srv-rewind-small',
      category: 'rewinding',
      featured: true,
      badge: 'Most Booked',
      turnaround: '24–48 hrs',
      warranty: '6 Months Copper Warranty',
      hpRange: '1 HP – 3 HP',
      basePrice: 3200,
      maxPrice: 5500,
      title: {
        en: 'Submersible Copper Rewinding (1–3 HP)',
        te: 'సబ్‌మెర్సిబుల్ కాపర్ రీవైండింగ్ (1–3 HP)',
        hi: 'सबमर्सिबल कॉपर रीवाइंडिंग (1–3 HP)'
      },
      summary: {
        en: 'Complete stator burn-out strip, pure submersible winding wire, insulation varnish & hydro-megger test.',
        te: 'కాలిపోయిన వైండింగ్ తొలగింపు, స్వచ్ఛమైన కాపర్ వైర్ రీవైండింగ్, ఇన్సులేషన్ మరియు మెగ్గర్ టెస్ట్.',
        hi: 'जली हुई वाइंडिंग हटाना, शुद्ध कॉपर वायर रीवाइंडिंग, इंसुलेशन और मेगर टेस्ट।'
      },
      includes: ['Pure PVC-insulated submersible copper wire', 'Slot liner & rotor balancing check', 'Full-load amp & insulation megger test']
    },
    {
      id: 'srv-rewind-heavy',
      category: 'rewinding',
      featured: true,
      badge: 'Heavy Duty',
      turnaround: '2–3 Days',
      warranty: '6 Months Copper Warranty',
      hpRange: '5 HP – 10 HP',
      basePrice: 6500,
      maxPrice: 11800,
      title: {
        en: 'Agricultural Borewell Rewinding (5–10 HP)',
        te: 'వ్యవసాయ బోర్‌వెల్ రీవైండింగ్ (5–10 HP)',
        hi: 'कृषि बोरवेल रीवाइंडिंग (5–10 HP)'
      },
      summary: {
        en: 'High-gauge agricultural submersible motor rewinding built to withstand voltage fluctuations.',
        te: 'వోల్టేజ్ హెచ్చుతగ్గులను తట్టుకునే హై-గేజ్ వ్యవసాయ మోటార్ రీవైండింగ్.',
        hi: 'वोल्टेज उतार-चढ़ाव सहने वाली हैवी-गेज कृषि मोटर रीवाइंडिंग।'
      },
      includes: ['Heavy-duty submersible copper coil', 'Thrust bearing inspection', '3-phase continuity & earth-fault test']
    },
    {
      id: 'srv-seal-bearing',
      category: 'seals',
      featured: true,
      badge: 'Quick Fix',
      turnaround: 'Same Day',
      warranty: '3 Months Seal Warranty',
      hpRange: '1 HP – 10 HP',
      basePrice: 1200,
      maxPrice: 2600,
      title: {
        en: 'Oil Seal, Bush & Thrust Bearing Overhaul',
        te: 'ఆయిల్ సీల్, బుష్ & థ్రస్ట్ బేరింగ్ మార్పు',
        hi: 'ऑयल सील, बुश और थ्रस्ट बेयरिंग सर्विस'
      },
      summary: {
        en: 'Stops water ingress into motor chamber, eliminates grinding noise and restores smooth shaft rotation.',
        te: 'మోటార్‌లోకి నీరు చేరకుండా ఆపుతుంది, శబ్దాన్ని తగ్గించి షాఫ్ట్ సాఫీగా తిరిగేలా చేస్తుంది.',
        hi: 'मोटर में पानी जाने से रोकता है, आवाज बंद करता है और शाफ्ट को सुचारू बनाता है।'
      },
      includes: ['Double-lip nitrile/ceramic oil seals', 'Carbon/brass thrust pad & gunmetal bushes', 'Fresh food-grade motor oil/water fill']
    },
    {
      id: 'srv-impeller',
      category: 'pump',
      featured: true,
      badge: 'Low Pressure Fix',
      turnaround: '1 Day',
      warranty: '6 Months Part Warranty',
      hpRange: '1.5 HP – 7.5 HP',
      basePrice: 1800,
      maxPrice: 4400,
      title: {
        en: 'Multi-Stage Impeller & Bowl Set Replacement',
        te: 'మల్టీ-స్టేజ్ ఇంపెల్లర్ & బౌల్ సెట్ మార్పు',
        hi: 'मल्टी-स्टेज इम्पेलर और बाउल सेट बदलाव'
      },
      summary: {
        en: 'Fixes weak water discharge caused by sand abrasion on Noryl or stainless-steel impellers.',
        te: 'ఇసుక వల్ల అరిగిపోయిన ఇంపెల్లర్లను మార్చి నీటి ప్రెజర్‌ను పూర్తిగా పునరుద్ధరిస్తుంది.',
        hi: 'रेत से घिसे इम्पेलर बदलकर पानी का प्रेशर और डिस्चार्ज वापस बढ़ाता है।'
      },
      includes: ['Noryl / SS stage impellers & diffusers', 'Non-return valve (NRV) flap check', 'Pump coupling & strainer cleaning']
    },
    {
      id: 'srv-field-lift',
      category: 'field',
      featured: true,
      badge: 'On-Site Van',
      turnaround: '4–6 hrs',
      warranty: 'Safe Extraction Guarantee',
      hpRange: 'Up to 600 ft Depth',
      basePrice: 1500,
      maxPrice: 3800,
      title: {
        en: 'Tripod / Chain-Pulley Borewell Lifting & Lowering',
        te: 'ట్రైపాడ్ / చైన్-పుల్లీ బోర్ మోటార్ ఎత్తివేత & దించుట',
        hi: 'ट्राइपॉड / चेन-पुली बोरवेल मोटर निकालना व डालना'
      },
      summary: {
        en: '2-technician field crew with heavy tripod winch to safely pull out HDPE/GI column pipes and re-lower.',
        te: 'హెవీ ట్రైపాడ్ వించ్‌తో సురక్షితంగా బోర్ పైపులు బయటకు తీసి రిపేర్ తర్వాత తిరిగి దించుట.',
        hi: 'हैवी ट्राइपॉड विंच से सुरक्षित रूप से पाइप निकालना और मरम्मत के बाद पुनः डालना।'
      },
      includes: ['Up to 350 ft column pipe extraction & lowering', 'Clamp, rope & pipe thread inspection', 'On-site voltage & starter check']
    },
    {
      id: 'srv-panel-cable',
      category: 'electrical',
      featured: false,
      badge: 'Electrical',
      turnaround: 'Same Day',
      warranty: '3 Months Warranty',
      hpRange: '1-Phase & 3-Phase',
      basePrice: 650,
      maxPrice: 2200,
      title: {
        en: 'Control Panel, Capacitor & Submersible Cable Joint',
        te: 'కంట్రోల్ ప్యానెల్, కెపాసిటర్ & కేబుల్ జాయింట్',
        hi: 'कंट्रोल पैनल, कैपेसिटर और केबल जॉइंट'
      },
      summary: {
        en: 'Fixes motor humming, starter tripping, burnt contactor coils, and waterproof resin cable joints.',
        te: 'మోటార్ హమ్మింగ్, స్టార్టర్ ట్రిప్పింగ్, కాంటాక్టర్ కాయిల్ మరియు వాటర్‌ప్రూఫ్ కేబుల్ జాయింట్ రిపేర్.',
        hi: 'मोटर हमिंग, स्टार्टर ट्रिपिंग, कॉन्टैक्टर कॉइल और वाटरप्रूफ केबल जॉइंट मरम्मत।'
      },
      includes: ['Run/start heavy-duty oil capacitors', 'Overload relay calibration & contactor service', 'Heat-shrink waterproof submersible cable joint']
    }
  ];

  // Transparent Rate Card Matrix by HP & Repair Type
  const RATE_CARD = [
    {
      hpLabel: '1 – 1.5 HP',
      hpValue: 1.5,
      rewinding: 3200,
      overhaul: 1200,
      impeller: 1800,
      panel: 650,
      lifting: 1500
    },
    {
      hpLabel: '2 – 3 HP',
      hpValue: 3,
      rewinding: 4800,
      overhaul: 1500,
      impeller: 2400,
      panel: 850,
      lifting: 1800
    },
    {
      hpLabel: '5 HP',
      hpValue: 5,
      rewinding: 6800,
      overhaul: 1900,
      impeller: 3200,
      panel: 1100,
      lifting: 2200
    },
    {
      hpLabel: '7.5 – 10 HP',
      hpValue: 7.5,
      rewinding: 9800,
      overhaul: 2500,
      impeller: 4200,
      panel: 1500,
      lifting: 2800
    }
  ];

  const REPAIR_TYPES = {
    rewinding: { label: 'Full Copper Rewinding', days: 2 },
    overhaul:  { label: 'Oil Seal, Bush & Bearing Overhaul', days: 1 },
    impeller:  { label: 'Impeller & Pump Bowl Set', days: 1 },
    panel:     { label: 'Capacitor / Starter / Cable Joint', days: 1 }
  };

  /**
   * Computes a transparent estimate range (min/max INR) and estimated turnaround days.
   */
  function calculateEstimate({ hp = 5, issue = 'rewinding', includeLifting = false } = {}) {
    const numericHp = Number(hp) || 5;
    let tier = RATE_CARD[2]; // default 5 HP
    if (numericHp <= 1.5) tier = RATE_CARD[0];
    else if (numericHp <= 3.5) tier = RATE_CARD[1];
    else if (numericHp <= 6) tier = RATE_CARD[2];
    else tier = RATE_CARD[3];

    const key = REPAIR_TYPES[issue] ? issue : 'rewinding';
    const baseWork = tier[key];
    const liftFee = includeLifting ? tier.lifting : 0;
    const min = baseWork + liftFee;
    const max = Math.round((min * 1.18) / 50) * 50; // +18% buffer for extra spares/bushes
    return {
      hpTier: tier.hpLabel,
      issueLabel: REPAIR_TYPES[key].label,
      baseWork,
      liftFee,
      min,
      max,
      suggestedEstimate: Math.round(((min + max) / 2) / 50) * 50,
      turnaroundDays: REPAIR_TYPES[key].days
    };
  }

  const api = {
    SERVICE_CATEGORIES,
    SERVICES,
    RATE_CARD,
    REPAIR_TYPES,
    calculateEstimate
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ServicesCatalog = api;
})(typeof window !== 'undefined' ? window : globalThis);
