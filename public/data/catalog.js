/**
 * Aqua Pulse — Central Editable Motor Catalog, Services & Estimator Rates
 * Edit product names, indicative INR price ranges, image paths, and estimator rates here.
 */
(function (root) {
  'use strict';

  const HERO_CONTENT = {
    image: 'images/hero-borewell-motor.svg',
    fallbackImage: 'images/fallback-motor.svg'
  };

  const SERVICES = [
    {
      id: 'srv-submersible-repair',
      category: 'repair',
      badgeKey: 'badgeRepair',
      image: 'images/service-submersible-repair.svg',
      title: {
        en: 'Submersible Motor Repair',
        te: 'సబ్‌మెర్సిబుల్ మోటార్ రిపేర్',
        hi: 'सबमर्सिबल मोटर मरम्मत'
      },
      shortDesc: {
        en: 'Complete fault diagnosis, rotor check, stator testing, and mechanical overhaul for borewell submersible motors.',
        te: 'బోర్‌వెల్ సబ్‌మెర్సిబుల్ మోటార్ల లోపాల నిర్ధారణ, రోటర్ తనిఖీ మరియు పూర్తి మెకానికల్ రిపేర్.',
        hi: 'बोरवेल सबमर्सिबल मोटर की खराबी की जांच, रोटर चेक और संपूर्ण मैकेनिकल मरम्मत।'
      },
      details: {
        en: 'Includes continuity & insulation check, thrust bearing inspection, bush clearance check, and dry-run testing before delivery.',
        te: 'కంటిన్యుటీ & ఇన్సులేషన్ తనిఖీ, థ్రస్ట్ బేరింగ్ పరిశీలన, బుష్ క్లియరెన్స్ చెక్ మరియు డెలివరీకి ముందు టెస్టింగ్ ఉంటాయి.',
        hi: 'इसमें कंटिन्यूटी और इंसुलेशन जांच, थ्रस्ट बेयरिंग निरीक्षण, बुश जांच और डिलीवरी से पहले टेस्टिंग शामिल है।'
      },
      indicativeRange: '₹1,200 – ₹4,500 (Indicative)',
      defaultServiceType: 'general_servicing'
    },
    {
      id: 'srv-motor-rewinding',
      category: 'winding',
      badgeKey: 'badgeWinding',
      image: 'images/service-motor-rewinding.svg',
      title: {
        en: 'Motor Rewinding',
        te: 'మోటార్ రీవైండింగ్',
        hi: 'मोटर रीवाइंडिंग'
      },
      shortDesc: {
        en: 'Precision submersible copper coil rewinding for burnt stator windings caused by voltage fluctuations or dry running.',
        te: 'వోల్టేజ్ హెచ్చుతగ్గులు లేదా డ్రై-రన్ వల్ల కాలిపోయిన మోటార్లకు నాణ్యమైన కాపర్ వైర్ రీవైండింగ్.',
        hi: 'वोल्टेज उतार-चढ़ाव या सूखे चलने से जली हुई मोटरों के लिए सटीक कॉपर कॉइल रीवाइंडिंग।'
      },
      details: {
        en: 'Old burnt winding stripping, slot cleaning, fresh PVC-insulated submersible winding wire, and proper joint waterproofing.',
        te: 'పాత కాలిపోయిన వైండింగ్ తొలగింపు, స్లాట్ శుభ్రపరచడం, కొత్త సబ్‌మెర్సిబుల్ వైండింగ్ వైర్ మరియు వాటర్‌ప్రూఫ్ జాయింటింగ్.',
        hi: 'पुरानी जली वाइंडिंग निकालना, स्लॉट सफाई, नया सबमर्सिबल वाइंडिंग तार और वाटरप्रूफ जॉइंटिंग।'
      },
      indicativeRange: '₹2,800 – ₹10,500 (Indicative)',
      defaultServiceType: 'winding_repair'
    },
    {
      id: 'srv-pump-installation',
      category: 'field',
      badgeKey: 'badgeField',
      image: 'images/service-pump-installation.svg',
      title: {
        en: 'Borewell Pump Installation',
        te: 'బోర్‌వెల్ పంప్ ఇన్‌స్టాలేషన్',
        hi: 'बोरवेल पंप इंस्टॉलेशन'
      },
      shortDesc: {
        en: 'Safe lowering of submersible pump sets with HDPE/GI pipes, submersible cable jointing, and starter connection.',
        te: 'HDPE/GI పైపులు, కేబుల్ జాయింట్ మరియు స్టార్టర్ కనెక్షన్‌తో సురక్షితంగా మోటార్ దించుట.',
        hi: 'HDPE/GI पाइप, केबल जॉइंट और स्टार्टर कनेक्शन के साथ बोरवेल में सुरक्षित पंप इंस्टॉलेशन।'
      },
      details: {
        en: 'Includes column pipe alignment, safety rope tying, waterproof cable splicing, and amp/voltage load verification at wellhead.',
        te: 'కాలమ్ పైప్ అమరిక, సేఫ్టీ తాడు కట్టడం, వాటర్‌ప్రూఫ్ కేబుల్ జాయింట్ మరియు ఆంప్/వోల్టేజ్ చెక్ ఉంటాయి.',
        hi: 'कॉलम पाइप संरेखण, सुरक्षा रस्सी बांधना, वाटरप्रूफ केबल जॉइंट और एम्पियर/वोल्टेज जांच शामिल है।'
      },
      indicativeRange: '₹1,000 – ₹3,500 (Indicative)',
      defaultServiceType: 'motor_installation'
    },
    {
      id: 'srv-removal-reinstall',
      category: 'field',
      badgeKey: 'badgeField',
      image: 'images/service-motor-removal.svg',
      title: {
        en: 'Motor Removal & Reinstallation',
        te: 'మోటార్ తీయుట & తిరిగి దించుట',
        hi: 'मोटर निकालना और पुनः लगाना'
      },
      shortDesc: {
        en: 'Tripod and chain-pulley extraction of stuck or faulty borewell motors and careful re-lowering after service.',
        te: 'ట్రైపాడ్ మరియు చైన్-పుల్లీ సహాయంతో బోర్‌లో నుండి మోటార్ పైకి తీయడం మరియు రిపేర్ తర్వాత తిరిగి దించడం.',
        hi: 'ट्राइपॉड और चेन-पुली की मदद से खराब या फंसी मोटर को बाहर निकालना और मरम्मत के बाद पुनः लगाना।'
      },
      details: {
        en: 'Careful handling of deep borewell column pipes, clamps, and flat submersible cables without damaging pipe threads.',
        te: 'పైప్ థ్రెడ్స్ మరియు కేబుల్ దెబ్బతినకుండా లోతైన బోర్‌వెల్ పైపులను జాగ్రత్తగా తీసి అమర్చడం.',
        hi: 'पाइप थ्रेड और केबल को नुकसान पहुंचाए बिना गहरे बोरवेल पाइपों को सावधानी से निकालना और लगाना।'
      },
      indicativeRange: '₹1,200 – ₹4,000 (Indicative)',
      defaultServiceType: 'motor_removal'
    },
    {
      id: 'srv-troubleshooting',
      category: 'repair',
      badgeKey: 'badgeDiagnosis',
      image: 'images/service-troubleshooting.svg',
      title: {
        en: 'Pump Troubleshooting',
        te: 'పంప్ ట్రబుల్‌షూటింగ్',
        hi: 'पंप समस्या निवारण (ट्रबलशूटिंग)'
      },
      shortDesc: {
        en: 'Step-by-step diagnosis for motors humming, tripping starter overload, phase failure, or sudden stoppage.',
        te: 'మోటార్ హమ్మింగ్, స్టార్టర్ ట్రిప్పింగ్, ఫేజ్ సమస్యలు లేదా అకస్మాత్తుగా ఆగిపోవడానికి కారణాల తనిఖీ.',
        hi: 'मोटर हमिंग, स्टार्टर ट्रिपिंग, फेज फॉल्ट या अचानक बंद होने की समस्या की सटीक जांच।'
      },
      details: {
        en: 'Checks control panel capacitors, relay settings, cable insulation resistance, and motor shaft freedom before pulling the pump.',
        te: 'మోటార్ పైకి తీయకముందే కంట్రోల్ ప్యానెల్ కెపాసిటర్లు, రిలే సెట్టింగ్స్ మరియు కేబుల్ ఇన్సులేషన్ తనిఖీ చేస్తాము.',
        hi: 'मोटर बाहर निकालने से पहले कंट्रोल पैनल कैपेसिटर, रिले सेटिंग और केबल इंसुलेशन की जांच की जाती है।'
      },
      indicativeRange: '₹300 – ₹900 (Indicative)',
      defaultServiceType: 'basic_inspection'
    },
    {
      id: 'srv-agri-pump',
      category: 'agri',
      badgeKey: 'badgeAgri',
      image: 'images/service-agri-pump.svg',
      title: {
        en: 'Agricultural Water Pump Service',
        te: 'వ్యవసాయ నీటి పంప్ సర్వీస్',
        hi: 'कृषि वाटर पंप सर्विस'
      },
      shortDesc: {
        en: 'Heavy-duty 3-phase agricultural borewell and open-well pump servicing for continuous farm irrigation.',
        te: 'వ్యవసాయ పొలాల నీటిపారుదల కోసం 3-ఫేజ్ బోర్‌వెల్ మరియు ఓపెన్-వెల్ పంప్ మరమ్మతులు.',
        hi: 'खेतों की सिंचाई के लिए हैवी-ड्यूटी 3-फेज कृषि बोरवेल और ओपन-वेल पंप की सर्विसिंग।'
      },
      details: {
        en: 'Built for high-head farm borewells: impeller clearance tuning, heavy thrust pad replacement, and 3-phase starter check.',
        te: 'ఎక్కువ లోతు గల వ్యవసాయ బోర్ల కోసం ఇంపెల్లర్ ట్యూనింగ్, థ్రస్ట్ ప్యాడ్ మార్పు మరియు 3-ఫేజ్ స్టార్టర్ తనిఖీ.',
        hi: 'गहरे कृषि बोरवेल के लिए इम्पेलर ट्यूनिंग, थ्रस्ट पैड बदलाव और 3-फेज स्टार्टर जांच।'
      },
      indicativeRange: '₹1,800 – ₹6,500 (Indicative)',
      defaultServiceType: 'full_assessment'
    },
    {
      id: 'srv-water-flow',
      category: 'repair',
      badgeKey: 'badgeFlow',
      image: 'images/service-water-flow.svg',
      title: {
        en: 'Water Flow & Low Pressure Problems',
        te: 'నీటి ప్రవాహం తగ్గడం & లో ప్రెజర్ సమస్యలు',
        hi: 'पानी का कम दबाव (लो फ्लो) समस्या'
      },
      shortDesc: {
        en: 'Fixing weak water discharge caused by sand-worn impellers, clogged suction strainers, or faulty NRV valves.',
        te: 'ఇసుక వల్ల అరిగిపోయిన ఇంపెల్లర్లు, స్ట్రైనర్ అడ్డంకులు లేదా NRV వాల్వ్ లోపాల వల్ల తగ్గిన నీటి ప్రెజర్‌ను సరిచేయుట.',
        hi: 'रेत से घिसे इम्पेलर, जाम स्ट्रेनर या खराब NRV वाल्व के कारण कम पानी आने की समस्या का समाधान।'
      },
      details: {
        en: 'Pump bowl set inspection, stage impeller replacement, coupling check, and non-return valve servicing.',
        te: 'పంప్ బౌల్ సెట్ పరిశీలన, స్టేజ్ ఇంపెల్లర్ మార్పు, కప్లింగ్ చెక్ మరియు నాన్-రిటర్న్ వాల్వ్ సర్వీసింగ్.',
        hi: 'पंप बाउल सेट निरीक्षण, स्टेज इम्पेलर बदलाव, कपलिंग जांच और नॉन-रिटर्न वाल्व सर्विसिंग।'
      },
      indicativeRange: '₹1,400 – ₹4,200 (Indicative)',
      defaultServiceType: 'spare_parts'
    },
    {
      id: 'srv-spare-parts',
      category: 'parts',
      badgeKey: 'badgeParts',
      image: 'images/service-spare-parts.svg',
      title: {
        en: 'Spare Parts & Replacement',
        te: 'విడిభాగాలు & మార్పు (స్పെയర్ పార్ట్స్)',
        hi: 'स्पेयर पार्ट्स और रिप्लेसमेंट'
      },
      shortDesc: {
        en: 'Replacement of oil seals, gunmetal bushes, thrust bearings, impellers, capacitors, and waterproof cable kits.',
        te: 'ఆయిల్ సీల్స్, గన్‌మెటల్ బుష్‌లు, థ్రస్ట్ బేరింగ్స్, ఇంపెల్లర్లు, కెపాసిటర్లు మరియు కేబుల్ జాయింట్ కిట్లు.',
        hi: 'ऑयल सील, गनमेटल बुश, थ्रस्ट बेयरिंग, इम्पेलर, कैपेसिटर और वाटरप्रूफ केबल किट का बदलाव।'
      },
      details: {
        en: 'Matched to your motor HP and bore diameter (V4, V6, open-well, and single/three-phase control panels).',
        te: 'మీ మోటార్ HP మరియు బోర్ సైజుకు (V4, V6, ఓపెన్-వెల్) సరిపోయే నాణ్యమైన విడిభాగాలు.',
        hi: 'आपकी मोटर HP और बोर साइज (V4, V6, ओपन-वेल और कंट्रोल पैनल) के अनुरूप सही पुर्जे।'
      },
      indicativeRange: '₹350 – ₹3,800 (Indicative)',
      defaultServiceType: 'spare_parts'
    }
  ];

  // Editable Motor & Pump Catalog (Sample / Indicative INR Ranges)
  const MOTOR_CATALOG = [
    {
      id: 'mot-0-5hp',
      name: {
        en: '0.5 HP Submersible Motor',
        te: '0.5 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '0.5 HP सबमर्सिबल मोटर'
      },
      hp: '0.5 HP',
      hpValue: 0.5,
      motorType: 'domestic_submersible',
      image: 'images/motor-0-5hp.svg',
      basicUse: {
        en: 'Ideal for small domestic sumps, overhead tanks, and shallow household borewells.',
        te: 'చిన్న ఇంటి సంపులు, ఓవర్‌హెడ్ ట్యాంకులు మరియు తక్కువ లోతు గల ఇంటి బోర్లకు అనుకూలం.',
        hi: 'छोटे घरेलू संप, ओवरहेड टैंक और कम गहरे घरेलू बोरवेल के लिए उपयुक्त।'
      },
      priceRange: '₹5,500 – ₹8,500'
    },
    {
      id: 'mot-1hp',
      name: {
        en: '1 HP Submersible Motor',
        te: '1 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '1 HP सबमर्सिबल मोटर'
      },
      hp: '1 HP',
      hpValue: 1,
      motorType: 'v4_submersible',
      image: 'images/motor-1hp.svg',
      basicUse: {
        en: 'Standard residential V4 borewell pump for independent houses and 2–3 floor buildings.',
        te: 'ఇండిపెండెంట్ ఇళ్లు మరియు 2–3 అంతస్తుల భవనాల V4 బోర్‌వెల్ కోసం ప్రామాణిక పంప్.',
        hi: 'स्वतंत्र घरों और 2–3 मंजिला इमारतों के V4 बोरवेल के लिए मानक पंप।'
      },
      priceRange: '₹8,500 – ₹13,500'
    },
    {
      id: 'mot-1-5hp',
      name: {
        en: '1.5 HP Submersible Motor',
        te: '1.5 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '1.5 HP सबमर्सिबल मोटर'
      },
      hp: '1.5 HP',
      hpValue: 1.5,
      motorType: 'v4_submersible',
      image: 'images/motor-1-5hp.svg',
      basicUse: {
        en: 'Medium-depth residential borewells, apartments, and small garden irrigation.',
        te: 'మధ్యస్థ లోతు గల ఇంటి బోర్‌వెల్స్, అపార్ట్‌మెంట్లు మరియు చిన్న తోటల నీటిపారుదల కోసం.',
        hi: 'मध्यम गहराई के घरेलू बोरवेल, अपार्टमेंट और छोटे बगीचे की सिंचाई के लिए।'
      },
      priceRange: '₹11,000 – ₹17,500'
    },
    {
      id: 'mot-2hp',
      name: {
        en: '2 HP Submersible Motor',
        te: '2 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '2 HP सबमर्सिबल मोटर'
      },
      hp: '2 HP',
      hpValue: 2,
      motorType: 'v4_submersible',
      image: 'images/motor-2hp.svg',
      basicUse: {
        en: 'Deep domestic borewells, multi-story apartments, and small farm plots.',
        te: 'లోతైన ఇంటి బోర్‌వెల్స్, బహుళ అంతస్తుల భవనాలు మరియు చిన్న పొలాల కోసం.',
        hi: 'गहरे घरेलू बोरवेल, बहुमंजिला इमारतों और छोटे खेतों के लिए।'
      },
      priceRange: '₹14,000 – ₹21,500'
    },
    {
      id: 'mot-3hp',
      name: {
        en: '3 HP Submersible Motor',
        te: '3 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '3 HP सबमर्सिबल मोटर'
      },
      hp: '3 HP',
      hpValue: 3,
      motorType: 'v6_agricultural',
      image: 'images/motor-3hp.svg',
      basicUse: {
        en: 'Suitable for 2–3 acre farm irrigation, nurseries, and high-head village water supply.',
        te: '2–3 ఎకరాల వ్యవసాయ పొలాలు, నర్సరీలు మరియు గ్రామ నీటి సరఫరాకు అనుకూలం.',
        hi: '2–3 एकड़ खेती की सिंचाई, नर्सरी और उच्च दबाव जल आपूर्ति के लिए उपयुक्त।'
      },
      priceRange: '₹18,500 – ₹28,000'
    },
    {
      id: 'mot-5hp',
      name: {
        en: '5 HP Submersible Motor',
        te: '5 HP సబ్‌మెర్సిబుల్ మోటార్',
        hi: '5 HP सबमर्सिबल मोटर'
      },
      hp: '5 HP',
      hpValue: 5,
      motorType: 'v6_agricultural',
      image: 'images/motor-5hp.svg',
      basicUse: {
        en: 'Heavy-duty 3-phase agricultural borewell pump for deep water tables and large fields.',
        te: 'లోతైన భూగర్భ జలాలు మరియు పెద్ద వ్యవసాయ పొలాల కోసం హెవీ-డ్యూటీ 3-ఫేజ్ పంప్.',
        hi: 'गहरे जल स्तर और बड़े खेतों के लिए हैवी-ड्यूटी 3-फेज कृषि बोरवेल पंप।'
      },
      priceRange: '₹24,000 – ₹36,500'
    },
    {
      id: 'mot-agri-pump',
      name: {
        en: 'Agricultural Water Pump (7.5–10 HP)',
        te: 'వ్యవసాయ నీటి పంప్ (7.5–10 HP)',
        hi: 'कृषि वाटर पंप (7.5–10 HP)'
      },
      hp: '7.5 – 10 HP',
      hpValue: 7.5,
      motorType: 'openwell_agri',
      image: 'images/motor-agri-pump.svg',
      basicUse: {
        en: 'High-discharge open-well and deep V6/V8 agricultural pumps for continuous crop irrigation.',
        te: 'పంటలకు నిరంతర నీటిపారుదల కోసం అధిక నీటి ప్రవాహం ఇచ్చే ఓపెన్-వెల్ మరియు V6/V8 పంపులు.',
        hi: 'फसलों की निरंतर सिंचाई के लिए उच्च डिस्चार्ज ओपन-वेल और गहरे V6/V8 कृषि पंप।'
      },
      priceRange: '₹32,000 – ₹52,000'
    },
    {
      id: 'mot-accessories',
      name: {
        en: 'Submersible Pump Accessories',
        te: 'సబ్‌మెర్సిబుల్ పంప్ యాక్సెసరీలు',
        hi: 'सबमर्सिबल पंप एक्सेसरीज़'
      },
      hp: 'All HP',
      hpValue: 2,
      motorType: 'accessories',
      image: 'images/motor-accessories.svg',
      basicUse: {
        en: 'Control panels, flat 3-core submersible cables, HDPE column pipes, clamps, NRV valves & capacitors.',
        te: 'కంట్రోల్ ప్యానెల్స్, 3-కోర్ ఫ్లాట్ కేబుల్స్, HDPE పైపులు, క్లాంప్స్, NRV వాల్వ్స్ & కెపాసిటర్లు.',
        hi: 'कंट्रोल पैनल, 3-कोर फ्लैट केबल, HDPE पाइप, क्लैंप, NRV वाल्व और कैपेसिटर।'
      },
      priceRange: '₹350 – ₹6,500'
    }
  ];

  // Gallery Items (Local optimized SVG illustrations + graceful fallback)
  const GALLERY_ITEMS = [
    {
      id: 'gal-1',
      image: 'images/gallery-submersible-motor.svg',
      title: { en: 'Stainless Steel Borewell Submersible Motor', te: 'స్టెయిన్‌లెస్ స్టీల్ బోర్‌వెల్ సబ్‌మెర్సిబుల్ మోటార్', hi: 'स्टेनलेस स्टील बोरवेल सबमर्सिबल मोटर' },
      caption: { en: 'Multi-stage V4/V6 submersible pump assembly inspected before borewell lowering.', te: 'బోర్‌వెల్‌లో దించే ముందు పరిశీలించిన మల్టీ-స్టేజ్ V4/V6 సబ్‌మెర్సిబుల్ పంప్.', hi: 'बोरवेल में उतारने से पहले जांचा गया मल्टी-स्टेज V4/V6 सबमर्सिबल पंप।' }
    },
    {
      id: 'gal-2',
      image: 'images/gallery-motor-winding.svg',
      title: { en: 'Submersible Copper Coil Rewinding', te: 'సబ్‌మెర్సిబుల్ కాపర్ కాయిల్ రీవైండింగ్', hi: 'सबमर्सिबल कॉपर कॉइल रीवाइंडिंग' },
      caption: { en: 'Fresh waterproof PVC-insulated copper winding coils fitted into stator slots.', te: 'స్టేటర్ స్లాట్లలో అమర్చిన కొత్త వాటర్‌ప్రూఫ్ PVC-ఇన్సులేటెడ్ కాపర్ వైండింగ్ కాయిల్స్.', hi: 'स्टेटर स्लॉट में फिट किए गए नए वाटरप्रूफ PVC-इंसुलेटेड कॉपर वाइंडिंग कॉइल।' }
    },
    {
      id: 'gal-3',
      image: 'images/gallery-pump-disassembly.svg',
      title: { en: 'Pump Bowl & Impeller Disassembly', te: 'పంప్ బౌల్ & ఇంపెల్లర్ విడదీయుట', hi: 'पंप बाउल और इम्पेलर डिसअसेंबली' },
      caption: { en: 'Checking sand-worn stage impellers, diffusers, and shaft sleeves.', te: 'ఇసుక వల్ల అరిగిపోయిన స్టేజ్ ఇంపెల్లర్లు, డిఫ్యూజర్లు మరియు షాఫ్ట్ స్లీవ్‌ల తనిఖీ.', hi: 'रेत से घिसे स्टेज इम्पेलर, डिफ्यूज़र और शाफ्ट स्लीव की जांच।' }
    },
    {
      id: 'gal-4',
      image: 'images/gallery-motor-inspection.svg',
      title: { en: 'Electrical Continuity & Insulation Check', te: 'ఎలక్ట్రికల్ కంటిన్యుటీ & ఇన్సులేషన్ తనిఖీ', hi: 'इलेक्ट्रिकल कंटिन्यूटी और इंसुलेशन जांच' },
      caption: { en: 'Testing winding resistance, earth leakage, and amp draw on workshop bench.', te: 'వర్క్‌షాప్ బెంచ్‌పై వైండింగ్ రెసిస్టెన్స్, ఎర్త్ లీకేజ్ మరియు ఆంప్ లోడ్ పరీక్ష.', hi: 'वर्कशॉप बेंच पर वाइंडिंग रेजिस्टेंस, अर्थ लीकेज और एम्पियर लोड की जांच।' }
    },
    {
      id: 'gal-5',
      image: 'images/gallery-workshop.svg',
      title: { en: 'Borewell Motor Repair Workshop', te: 'బోర్‌వెల్ మోటార్ రిపేర్ వర్క్‌షాప్', hi: 'बोरवेल मोटर रिपेयर वर्कशॉप' },
      caption: { en: 'Dedicated workbench for submersible motor overhauls, bearing presses, and testing.', te: 'సబ్‌మెర్సిబుల్ మోటార్ ఓవర్‌హాల్స్, బేరింగ్ ప్రెస్ మరియు టెస్టింగ్ కోసం ప్రత్యేక వర్క్‌బెంచ్.', hi: 'सबमर्सिबल मोटर ओवरहाल, बेयरिंग प्रेस और टेस्टिंग के लिए समर्पित वर्कबेंच।' }
    },
    {
      id: 'gal-6',
      image: 'images/gallery-installation.svg',
      title: { en: 'Tripod Borewell Extraction & Lowering', te: 'ట్రైపాడ్ బోర్‌వెల్ ఎత్తివేత & దించుట', hi: 'ट्राइपॉड बोरवेल निकासी और इंस्टॉलेशन' },
      caption: { en: 'On-site tripod chain pulley setup lifting HDPE column pipes from deep borewell.', te: 'లోతైన బోర్‌వెల్ నుండి HDPE కాలమ్ పైపులను పైకి తీసే ట్రైపాడ్ చైన్ పుల్లీ సెటప్.', hi: 'गहरे बोरवेल से HDPE कॉलम पाइप निकालने के लिए ऑन-साइट ट्राइपॉड चेन पुली सेटअप।' }
    },
    {
      id: 'gal-7',
      image: 'images/gallery-agri-pump.svg',
      title: { en: 'Agricultural Field Pump Servicing', te: 'వ్యవసాయ పొలం పంప్ సర్వీసింగ్', hi: 'कृषि खेत पंप सर्विसिंग' },
      caption: { en: '3-phase agricultural borewell starter panel and discharge head inspection at farm.', te: 'పొలం వద్ద 3-ఫేజ్ వ్యవసాయ బోర్‌వెల్ స్టార్టర్ ప్యానెల్ మరియు నీటి ప్రవాహ తనిఖీ.', hi: 'खेत पर 3-फेज कृषि बोरवेल स्टार्टर पैनल और पानी के बहाव की जांच।' }
    },
    {
      id: 'gal-8',
      image: 'images/gallery-spare-parts.svg',
      title: { en: 'Submersible Seals, Bushes & Spares', te: 'సబ్‌మెర్సిబుల్ సీల్స్, బుష్‌లు & విడిభాగాలు', hi: 'सबमर्सिबल सील, बुश और स्पेयर पार्ट्स' },
      caption: { en: 'Oil seals, gunmetal bushes, thrust bearing sets, and waterproof cable joint kits.', te: 'ఆయిల్ సీల్స్, గన్‌మెటల్ బుష్‌లు, థ్రస్ట్ బేరింగ్ సెట్లు మరియు వాటర్‌ప్రూఫ్ కేబుల్ జాయింట్ కిట్లు.', hi: 'ऑयल सील, गनमेटल बुश, थ्रस्ट बेयरिंग सेट और वाटरप्रूफ केबल जॉइंट किट।' }
    }
  ];

  // Editable Sample Cost Estimator Configuration
  const ESTIMATOR_CONFIG = {
    motorTypes: [
      { id: 'domestic_submersible', multiplier: 0.9, label: { en: 'Domestic Submersible (0.5–1.5 HP)', te: 'ఇంటి సబ్‌మెర్సిబుల్ (0.5–1.5 HP)', hi: 'घरेलू सबमर्सिबल (0.5–1.5 HP)' } },
      { id: 'v4_submersible', multiplier: 1.0, label: { en: 'V4 Borewell Submersible (1–3 HP)', te: 'V4 బోర్‌వెల్ సబ్‌మెర్సిబుల్ (1–3 HP)', hi: 'V4 बोरवेल सबमर्सिबल (1–3 HP)' } },
      { id: 'v6_agricultural', multiplier: 1.2, label: { en: 'V6 Agricultural Submersible (3–7.5 HP)', te: 'V6 వ్యవసాయ సబ్‌మెర్సిబుల్ (3–7.5 HP)', hi: 'V6 कृषि सबमर्सिबल (3–7.5 HP)' } },
      { id: 'openwell_agri', multiplier: 1.15, label: { en: 'Open-Well / Agricultural Pump', te: 'ఓపెన్-వెల్ / వ్యవసాయ పంప్', hi: 'ओपन-वेल / कृषि पंप' } }
    ],
    hpOptions: [0.5, 1, 1.5, 2, 3, 5, 7.5, 10],
    serviceTypes: [
      { id: 'basic_inspection', baseMin: 300, baseMax: 600, hpFactor: 40, label: { en: 'Basic Inspection & Fault Check', te: 'బేసిక్ తనిఖీ & లోపం గుర్తింపు', hi: 'बेसिक जांच और खराबी परीक्षण' } },
      { id: 'motor_removal', baseMin: 1000, baseMax: 1800, hpFactor: 180, label: { en: 'Motor Removal (Borewell Lifting)', te: 'మోటార్ తీయుట (బోర్ లిఫ్టింగ్)', hi: 'मोटर निकालना (बोरवेल लिफ्टिंग)' } },
      { id: 'motor_installation', baseMin: 1000, baseMax: 1800, hpFactor: 180, label: { en: 'Motor Installation & Lowering', te: 'మోటార్ ఇన్‌స్టాలేషన్ & దించుట', hi: 'मोटर इंस्टॉलेशन और उतारना' } },
      { id: 'general_servicing', baseMin: 1100, baseMax: 2000, hpFactor: 220, label: { en: 'General Servicing (Seals, Bush & Oil)', te: 'జనరల్ సర్వీసింగ్ (సీల్స్, బుష్ & ఆయిల్)', hi: 'जनरल सर्विसिंग (सील, बुश और ऑयल)' } },
      { id: 'winding_repair', baseMin: 2400, baseMax: 3800, hpFactor: 750, label: { en: 'Winding Repair (Copper Rewinding)', te: 'వైండింగ్ రిపేర్ (కాపర్ రీవైండింగ్)', hi: 'वाइंडिंग मरम्मत (कॉपर रीवाइंडिंग)' } },
      { id: 'spare_parts', baseMin: 900, baseMax: 1900, hpFactor: 320, label: { en: 'Spare Parts Replacement (Impeller/Bearing)', te: 'విడిభాగాల మార్పు (ఇంపెల్లర్/బేరింగ్)', hi: 'स्पेयर पार्ट्स बदलाव (इम्पेलर/बेयरिंग)' } },
      { id: 'full_assessment', baseMin: 3200, baseMax: 5200, hpFactor: 950, label: { en: 'Full Repair Assessment (Overhaul + Winding)', te: 'పూర్తి రిపేర్ (ఓవర్‌హాల్ + వైండింగ్)', hi: 'संपूर्ण मरम्मत (ओवरहाल + वाइंडिंग)' } }
    ],
    conditions: [
      { id: 'minor', multiplier: 0.9, label: { en: 'Minor Issue / Routine Maintenance', te: 'చిన్న సమస్య / సాధారణ సర్వీస్', hi: 'छोटी समस्या / सामान्य सर्विस' } },
      { id: 'moderate', multiplier: 1.0, label: { en: 'Moderate Wear (Low Flow / Noise / Tripping)', te: 'మధ్యస్థ లోపం (నీరు తగ్గడం / శబ్దం)', hi: 'मध्यम खराबी (कम पानी / आवाज / ट्रिपिंग)' } },
      { id: 'severe', multiplier: 1.25, label: { en: 'Severe / Burnt Coil / Stuck in Borewell', te: 'తీవ్రమైన లోపం / కాలిపోయిన కాయిల్ / ఇరుక్కున్న మోటార్', hi: 'गंभीर खराबी / जली कॉइल / बोरवेल में फंसी मोटर' } }
    ]
  };

  /**
   * Calculates an indicative sample cost range in INR.
   */
  function estimateRepairCost({ motorType = 'v4_submersible', hp = 2, serviceType = 'general_servicing', condition = 'moderate' } = {}) {
    const mType = ESTIMATOR_CONFIG.motorTypes.find((m) => m.id === motorType) || ESTIMATOR_CONFIG.motorTypes[1];
    const sType = ESTIMATOR_CONFIG.serviceTypes.find((s) => s.id === serviceType) || ESTIMATOR_CONFIG.serviceTypes[3];
    const cond = ESTIMATOR_CONFIG.conditions.find((c) => c.id === condition) || ESTIMATOR_CONFIG.conditions[1];
    const numericHp = Math.max(0.5, Number(hp) || 2);

    const rawMin = (sType.baseMin + numericHp * sType.hpFactor) * mType.multiplier * cond.multiplier;
    const rawMax = (sType.baseMax + numericHp * sType.hpFactor * 1.15) * mType.multiplier * cond.multiplier;

    const min = Math.max(250, Math.round(rawMin / 50) * 50);
    const max = Math.max(min + 200, Math.round(rawMax / 50) * 50);
    const midpoint = Math.round(((min + max) / 2) / 50) * 50;

    return {
      min,
      max,
      midpoint,
      motorTypeLabel: mType.label,
      serviceTypeLabel: sType.label,
      conditionLabel: cond.label,
      hp: numericHp
    };
  }

  const api = {
    HERO_CONTENT,
    SERVICES,
    MOTOR_CATALOG,
    GALLERY_ITEMS,
    ESTIMATOR_CONFIG,
    estimateRepairCost
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BorewellCatalog = api;
})(typeof window !== 'undefined' ? window : globalThis);
