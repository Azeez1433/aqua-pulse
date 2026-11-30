/**
 * Aqua Pulse — Central Business & Contact Configuration
 * Edit this file to replace Basha's phone number, WhatsApp number, service area, or working hours.
 */
(function (root) {
  'use strict';

  const BUSINESS_CONFIG = {
    businessName: 'Aqua Pulse',
    tagline: 'Borewell Submersible Motor & Water Pump Service',
    contactPerson: 'Basha',
    // Replace these placeholders with Basha's actual 10-digit Indian mobile numbers (e.g., '+919876543210' and '919876543210')
    phoneDisplay: '+91-XXXXX-XXXXX (Set in public/data/business.js)',
    phoneTel: '+910000000000',
    whatsappNumber: '910000000000',
    isPhoneConfigured: false,
    serviceArea: 'Local Villages, Agricultural Borewells & Nearby Mandals (Edit in public/data/business.js)',
    businessHours: 'Mon – Sun: 7:00 AM – 8:00 PM (Emergency Borewell Support Available)',
    aboutText: {
      en: 'Aqua Pulse is built around the experience of a local borewell motor mechanic. Our goal is to make motor repair enquiries, service information, and customer follow-ups easier for people who depend on borewell water.',
      te: 'ఆక్వా పల్స్ స్థానిక బోర్‌వెల్ మోటార్ మెకానిక్ అనుభవం ఆధారంగా రూపొందించబడింది. బోర్‌వెల్ నీటిపై ఆధారపడే రైతులు మరియు కుటుంబాలకు మోటార్ రిపేర్ విచారణలు, సర్వీస్ సమాచారం మరియు ఫాలో-అప్‌లను సులభతరం చేయడమే మా లక్ష్యం.',
      hi: 'एक्वा पल्स एक स्थानीय बोरवेल मोटर मैकेनिक के अनुभव पर आधारित है। हमारा उद्देश्य बोरवेल के पानी पर निर्भर लोगों के लिए मोटर मरम्मत पूछताछ, सेवा जानकारी और फॉलो-अप को आसान बनाना है।'
    },
    priceDisclaimer: {
      en: 'Prices are indicative. Final price depends on motor brand, HP, condition, parts, and availability. Contact Basha for the latest quotation.',
      te: 'ధరలు కేవలం అంచనా మాత్రమే. తుది ధర మోటార్ బ్రాండ్, HP, పరిస్థితి, విడిభాగాలు మరియు లభ్యతపై ఆధారపడి ఉంటుంది. తాజా కొటేషన్ కోసం బాషా గారిని సంప్రదించండి.',
      hi: 'कीमतें केवल सांकेतिक (अनुमानित) हैं। अंतिम कीमत मोटर ब्रांड, HP, स्थिति, पुर्जों और उपलब्धता पर निर्भर करती है। ताज़ा कोटेशन के लिए बाशा से संपर्क करें।'
    },
    estimatorDisclaimer: {
      en: 'Final charges will be confirmed after inspection by the mechanic.',
      te: 'మెకానిక్ మోటార్‌ను పరిశీలించిన తర్వాత తుది ఛార్జీలు నిర్ధారించబడతాయి.',
      hi: 'मैकेनिक द्वारा जांच के बाद अंतिम शुल्क की पुष्टि की जाएगी।'
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = BUSINESS_CONFIG;
  else root.BusinessConfig = BUSINESS_CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
