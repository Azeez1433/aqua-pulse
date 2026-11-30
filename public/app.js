/**
 * Aqua Pulse - front-end logic (vanilla JS).
 * Sections: helpers -> API -> rendering -> forms -> job actions -> voice -> startup.
 */
(function () {
  'use strict';

  const STATUSES = ['Received', 'Under Repair', 'Waiting for Parts', 'Ready', 'Delivered'];
  const PENDING = ['Received', 'Under Repair', 'Waiting for Parts'];
  const COMPLETED = ['Ready', 'Delivered'];
  const FIELD_NAMES = { customerName: 'Customer name', phone: 'Phone number', village: 'Village', horsepower: 'Motor HP', complaint: 'Complaint', expectedDelivery: 'Expected delivery' };
  // Icon + the one-tap "next step" shown on each active job card.
  const STATUS_META = {
    'Received':          { icon: '📥', next: 'Under Repair', nextLabel: 'Start repair' },
    'Under Repair':      { icon: '🔧', next: 'Ready',        nextLabel: 'Mark ready' },
    'Waiting for Parts': { icon: '⏳', next: 'Under Repair', nextLabel: 'Parts arrived' },
    'Ready':             { icon: '✅', next: 'Delivered',    nextLabel: 'Mark delivered' },
    'Delivered':         { icon: '🚚', next: null }
  };

  const state = { jobs: [], homeSearch: '', search: '', status: '', uiLang: localStorage.getItem('bm-ui-lang') || 'en', lang: localStorage.getItem('bm-lang') || 'te-IN',
    detailId: null, editingId: null, fromVoice: false, requestId: '', saving: false, busyIds: new Set() };
  const $ = (id) => document.getElementById(id);

  // Interface language is separate from the spoken-recognition language.
  const UI_TEXT = {
    en: {language:'Language',repairTracker:'REPAIR TRACKER',workflowHeadline:'From customer call to motor delivery',workflowSteps:'Speak · Save · Track · Deliver',newJob:'+ New job',speakNew:'Speak a new job',findCustomer:'Find a customer',activeRepairs:'Active repairs',allJobs:'All jobs',speakRepair:'Speak a repair job',voiceHint:'Choose Telugu, Hindi or English, tap the microphone and say the customer name, village, phone number, motor HP and complaint.',startSpeaking:'Start speaking',transcriptLabel:'What was heard (edit this, or type it yourself)',reviewDetails:'Review details',clear:'Clear',home:'Home',speak:'Speak',jobs:'Jobs',newRepair:'New repair job',customerName:'Customer name',phone:'Phone number',village:'Village or location',motorHP:'Motor HP',estimatedCost:'Estimated cost (₹)',complaint:'Complaint',dateReceived:'Date received',status:'Status',expectedDelivery:'Expected delivery date (optional)',saveJob:'Save job',cancel:'Cancel',pendingRepairs:'Pending repairs',readyDelivery:'Ready for delivery',delivered:'Delivered',receivedToday:'Received today',searchResults:'Search results',activeCount:'Active repairs',noCustomer:'No customer found. Check the spelling or number.',noActive:'No active repairs. All jobs are delivered.',noJobs:'No jobs yet. Tap the microphone or New job to add one.',jobsCount:'jobs',noMatches:'No jobs match your search.'},
    te: {language:'భాష',repairTracker:'మరమ్మతుల ట్రాకర్',workflowHeadline:'కస్టమర్ కాల్ నుండి మోటార్ డెలివరీ వరకు',workflowSteps:'చెప్పండి · సేవ్ · ట్రాక్ · డెలివరీ',newJob:'+ కొత్త పని',speakNew:'కొత్త పని చెప్పండి',findCustomer:'కస్టమర్‌ను వెతకండి',activeRepairs:'పనిలో ఉన్న మరమ్మతులు',allJobs:'అన్ని పనులు',speakRepair:'మోటార్ మరమ్మతు వివరాలు చెప్పండి',voiceHint:'తెలుగు, హిందీ లేదా ఇంగ్లీష్ ఎంచుకోండి. మైక్ నొక్కి కస్టమర్ పేరు, గ్రామం, ఫోన్, మోటార్ HP మరియు సమస్య చెప్పండి.',startSpeaking:'మాట్లాడటం ప్రారంభించండి',transcriptLabel:'విన్న వివరాలు (సవరించండి లేదా టైప్ చేయండి)',reviewDetails:'వివరాలు పరిశీలించండి',clear:'తొలగించండి',home:'హోమ్',speak:'మాట్లాడండి',jobs:'పనులు',newRepair:'కొత్త మరమ్మతు పని',customerName:'కస్టమర్ పేరు',phone:'ఫోన్ నంబర్',village:'గ్రామం / ప్రాంతం',motorHP:'మోటార్ HP',estimatedCost:'అంచనా ఖర్చు (₹)',complaint:'సమస్య',dateReceived:'పని వచ్చిన తేదీ',status:'స్థితి',expectedDelivery:'అంచనా డెలివరీ తేదీ (ఐచ్ఛికం)',saveJob:'పని సేవ్ చేయండి',cancel:'రద్దు',pendingRepairs:'పెండింగ్ మరమ్మతులు',readyDelivery:'డెలివరీకి సిద్ధం',delivered:'డెలివరీ అయ్యాయి',receivedToday:'ఈరోజు వచ్చినవి',searchResults:'శోధన ఫలితాలు',activeCount:'పనిలో ఉన్న మరమ్మతులు',noCustomer:'కస్టమర్ కనబడలేదు. పేరు లేదా నంబర్ చూడండి.',noActive:'పెండింగ్ పనులు లేవు. అన్నీ డెలివరీ అయ్యాయి.',noJobs:'ఇంకా పనులు లేవు. మైక్ లేదా కొత్త పని నొక్కండి.',jobsCount:'పనులు',noMatches:'మీ శోధనకు పనులు లేవు.'},
    hi: {language:'भाषा',repairTracker:'मरम्मत ट्रैकर',workflowHeadline:'ग्राहक की कॉल से मोटर डिलीवरी तक',workflowSteps:'बताएँ · सेव करें · ट्रैक करें · डिलीवर करें',newJob:'+ नया काम',speakNew:'नया काम बोलें',findCustomer:'ग्राहक खोजें',activeRepairs:'चल रहे मरम्मत काम',allJobs:'सभी काम',speakRepair:'मोटर मरम्मत का काम बोलें',voiceHint:'तेलुगु, हिंदी या अंग्रेज़ी चुनें। माइक्रोफ़ोन दबाकर ग्राहक का नाम, गाँव, फ़ोन, मोटर HP और समस्या बताएं।',startSpeaking:'बोलना शुरू करें',transcriptLabel:'सुनी गई जानकारी (सुधारें या खुद टाइप करें)',reviewDetails:'जानकारी जाँचें',clear:'साफ़ करें',home:'होम',speak:'बोलें',jobs:'काम',newRepair:'नया मरम्मत काम',customerName:'ग्राहक का नाम',phone:'फ़ोन नंबर',village:'गाँव / स्थान',motorHP:'मोटर HP',estimatedCost:'अनुमानित लागत (₹)',complaint:'समस्या',dateReceived:'काम मिलने की तारीख',status:'स्थिति',expectedDelivery:'अनुमानित डिलीवरी तारीख (वैकल्पिक)',saveJob:'काम सेव करें',cancel:'रद्द करें',pendingRepairs:'लंबित मरम्मत',readyDelivery:'डिलीवरी के लिए तैयार',delivered:'डिलीवर किए गए',receivedToday:'आज मिले',searchResults:'खोज परिणाम',activeCount:'चल रहे मरम्मत काम',noCustomer:'ग्राहक नहीं मिला। नाम या नंबर जाँचें।',noActive:'कोई सक्रिय मरम्मत नहीं। सभी काम डिलीवर हो गए।',noJobs:'अभी कोई काम नहीं। माइक्रोफ़ोन या नया काम दबाएँ।',jobsCount:'काम',noMatches:'आपकी खोज से कोई काम नहीं मिला।'}
  };
  function applyUiLanguage(lang) {
    const dict = UI_TEXT[lang] || UI_TEXT.en;
    state.uiLang = lang;
    document.documentElement.lang = lang === 'te' ? 'te' : lang === 'hi' ? 'hi' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => { const key = el.dataset.i18n; if (dict[key]) el.textContent = dict[key]; });
    if ($('btn-new-job')) $('btn-new-job').textContent = dict.newJob;
    if ($('ui-language')) $('ui-language').value = lang;
    if ($('home-search')) $('home-search').placeholder = lang === 'te' ? 'పేరు, ఫోన్ లేదా గ్రామం' : lang === 'hi' ? 'नाम, फ़ोन या गाँव' : 'Type name, phone or village';
    if ($('transcript')) $('transcript').placeholder = lang === 'te' ? 'ఉదా: రవి, చేవెళ్ల, 5 HP మోటార్, నీరు రావడం లేదు' : lang === 'hi' ? 'उदाहरण: रवि, गाँव चेवेल्ला, 5 HP मोटर, पानी नहीं उठा रही' : 'Example: Ravi, Chevella, 5 HP motor, not lifting water';
    if ($('f-status')) Array.from($('f-status').options).forEach((o) => { o.textContent = statusLabel(o.value); });
    if ($('filter-status')) Array.from($('filter-status').options).forEach((o) => { if (o.value) o.textContent = statusLabel(o.value); });
  }
  const ui = (key) => (UI_TEXT[state.uiLang] || UI_TEXT.en)[key] || UI_TEXT.en[key] || key;
  const STATUS_LABELS = { en: {'Received':'Received','Under Repair':'Under Repair','Waiting for Parts':'Waiting for Parts','Ready':'Ready','Delivered':'Delivered'}, te: {'Received':'స్వీకరించబడింది','Under Repair':'మరమ్మతులో','Waiting for Parts':'పార్ట్స్ కోసం వేచి','Ready':'సిద్ధం','Delivered':'డెలివరీ అయ్యింది'}, hi: {'Received':'प्राप्त हुआ','Under Repair':'मरम्मत जारी','Waiting for Parts':'पुर्ज़ों का इंतज़ार','Ready':'तैयार','Delivered':'डिलीवर हुआ'} };
  const statusLabel = (status) => (STATUS_LABELS[state.uiLang] || STATUS_LABELS.en)[status] || status;

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');
  const pill = (s) => `<span class="pill s-${slug(s)}">${STATUS_META[s].icon} ${esc(statusLabel(s))}</span>`;
  // One id per form opening; lets the server ignore a repeated submit of the same form.
  const uid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'r' + Date.now() + Math.random().toString(16).slice(2));

  function todayString() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function fmtDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  let toastTimer;
  /** Shows a message. opts.error = red; opts.action = { label, fn } adds an Undo-style button. */
  function toast(msg, opts = {}) {
    const t = $('toast');
    t.className = 'toast' + (opts.error ? ' error' : '');
    t.textContent = msg;
    if (opts.action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'toast-action'; b.textContent = opts.action.label;
      b.addEventListener('click', () => { t.hidden = true; opts.action.fn(); });
      t.appendChild(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, opts.action ? 7000 : 3500);
  }

  /* ---------- API ---------- */
  async function api(path, options) {
    let res;
    try {
      res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
    } catch (e) {
      throw new Error('Cannot reach the server. Check that the app is running.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Request failed.');
      err.details = data.details || {};
      throw err;
    }
    return data;
  }
  async function loadJobs() {
    try {
      state.jobs = await api('/api/jobs');
      $('load-error').hidden = true;
      renderAll();
    } catch (e) {
      $('load-error-text').textContent = e.message;
      $('load-error').hidden = false;
    }
  }

  /* ---------- Rendering ---------- */
  /** "Overdue", "Due today" or "Due 3 Dec" for open jobs with an expected delivery date. */
  function dueTag(j) {
    if (!j.expectedDelivery || j.status === 'Delivered') return '';
    const today = todayString();
    if (j.expectedDelivery < today) return '<span class="due due-late">⚠ Overdue</span>';
    if (j.expectedDelivery === today) return '<span class="due due-today">Due today</span>';
    return `<span class="due">Due ${fmtDate(j.expectedDelivery).replace(/ \d{4}$/, '')}</span>`;
  }
  function jobCard(j) {
    const next = STATUS_META[j.status].next;
    const busy = state.busyIds.has(j.id) ? ' disabled' : '';
    return `<article class="job-card st-${slug(j.status)}">
      <button type="button" class="job-open" data-id="${esc(j.id)}" aria-label="Open job for ${esc(j.customerName)}">
        <div class="job-top"><span class="job-name">${esc(j.customerName)}</span>${pill(j.status)}</div>
        <div class="job-meta">${esc(j.village)} · ${esc(j.horsepower)} HP · ${esc(j.phone)}</div>
        <p class="job-complaint">${esc(j.complaint)}</p>
        <div class="job-foot"><span>${money(j.estimatedCost)}</span>${dueTag(j)}</div>
      </button>
      ${next ? `<button type="button" class="next-btn" data-id="${esc(j.id)}" data-next="${esc(next)}"${busy}>${esc(state.uiLang === 'te' ? ({'Start repair':'మరమ్మతు ప్రారంభించండి','Mark ready':'సిద్ధంగా గుర్తించండి','Parts arrived':'పార్ట్స్ వచ్చాయి','Mark delivered':'డెలివరీ గుర్తించండి'}[STATUS_META[j.status].nextLabel] || STATUS_META[j.status].nextLabel) : state.uiLang === 'hi' ? ({'Start repair':'मरम्मत शुरू करें','Mark ready':'तैयार चिह्नित करें','Parts arrived':'पुर्ज़े आ गए','Mark delivered':'डिलीवरी चिह्नित करें'}[STATUS_META[j.status].nextLabel] || STATUS_META[j.status].nextLabel) : STATUS_META[j.status].nextLabel)}</button>` : ''}
    </article>`;
  }
  function renderList(el, jobs, emptyText) {
    el.innerHTML = jobs.length ? jobs.map(jobCard).join('') : `<div class="empty">${esc(emptyText)}</div>`;
  }
  function matchesSearch(j, query) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const qDigits = q.replace(/\D/g, '');
    return j.customerName.toLowerCase().includes(q) || j.village.toLowerCase().includes(q) || (qDigits.length > 0 && j.phone.includes(qDigits));
  }
  function renderStats() {
    const today = todayString();
    const cards = [
      [state.jobs.filter((j) => PENDING.includes(j.status)).length, ui('pendingRepairs'), 'c-pending'],
      [state.jobs.filter((j) => j.status === 'Ready').length, ui('readyDelivery'), 'c-ready'],
      [state.jobs.filter((j) => j.status === 'Delivered').length, ui('delivered'), 'c-done'],
      [state.jobs.filter((j) => j.dateReceived === today).length, ui('receivedToday'), 'c-today']
    ];
    $('stats').innerHTML = cards.map(([n, l, c]) => `<div class="stat ${c}"><div class="num">${n}</div><div class="lbl">${l}</div></div>`).join('');
  }
  /** Active = not delivered. Overdue first, then soonest delivery date, then jobs with no date. */
  function activeJobs() {
    return state.jobs.filter((j) => j.status !== 'Delivered').sort((a, b) => {
      const da = a.expectedDelivery || '9999', db = b.expectedDelivery || '9999';
      return da === db ? b.createdAt.localeCompare(a.createdAt) : da.localeCompare(db);
    });
  }
  function renderHome() {
    const q = state.homeSearch.trim();
    if (q) {
      const hits = state.jobs.filter((j) => matchesSearch(j, q));
      $('home-list-title').textContent = `${ui('searchResults')} (${hits.length})`;
      renderList($('home-list'), hits, ui('noCustomer'));
    } else {
      const act = activeJobs();
      $('home-list-title').textContent = `${ui('activeCount')} (${act.length})`;
      renderList($('home-list'), act, state.jobs.length ? ui('noActive') : ui('noJobs'));
    }
  }
  function renderAll() {
    renderStats();
    renderHome();
    const list = state.jobs.filter((j) => (!state.status || j.status === state.status) && matchesSearch(j, state.search));
    $('jobs-count').textContent = `${list.length} / ${state.jobs.length} ${ui('jobsCount')}`;
    renderList($('jobs-list'), list, state.jobs.length ? ui('noMatches') : ui('noJobs'));
  }

  /* ---------- Navigation ---------- */
  function showView(name) {
    document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== `view-${name}`; });
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === name));
    if (name !== 'voice') stopListening();
    window.scrollTo(0, 0);
  }

  /* ---------- Form (create / edit / confirm from voice) ---------- */
  function clearFormErrors() {
    document.querySelectorAll('#job-form .err').forEach((p) => { p.textContent = ''; });
    document.querySelectorAll('#job-form .needs-input').forEach((i) => i.classList.remove('needs-input'));
  }
  function setFieldErrors(details) {
    Object.entries(details).forEach(([field, msg]) => {
      const p = document.querySelector(`[data-err="${field}"]`);
      if (p) p.textContent = msg;
    });
  }
  /** Opens the form. `job` = existing job (edit), `prefill` = partial values (new / voice). */
  function openForm({ job = null, prefill = {}, missing = [], found = [], fromVoice = false } = {}) {
    clearFormErrors();
    state.editingId = job ? job.id : null;
    state.fromVoice = fromVoice;
    state.requestId = uid();
    const v = { customerName: '', phone: '', village: '', horsepower: '', estimatedCost: '', complaint: '', dateReceived: todayString(), expectedDelivery: '', status: 'Received', ...(job || prefill) };
    $('form-title').textContent = job ? 'Edit repair job' : fromVoice ? 'Check the details' : 'New repair job';
    $('btn-save').textContent = job ? 'Save changes' : 'Save job';
    Object.keys(v).forEach((k) => { const el = $('f-' + k); if (el) el.value = v[k]; });

    const banner = $('form-banner');
    banner.hidden = !fromVoice;
    if (fromVoice) {
      const missNames = missing.map((k) => FIELD_NAMES[k]);
      banner.innerHTML = (found.length ? `Filled from your speech: <b>${found.map((k) => esc(FIELD_NAMES[k] || k)).join(', ')}</b>. Please check they are correct. ` : '') +
        (missNames.length ? `Could not find: <b>${esc(missNames.join(', '))}</b>. Please fill these in.` : '');
      missing.forEach((k) => $('f-' + k)?.classList.add('needs-input'));
    }
    $('form-error').textContent = '';
    $('dlg-form').showModal();
  }
  async function submitForm(e) {
    e.preventDefault();
    if (state.saving) return; // ignore double taps while a save is in progress
    clearFormErrors();
    const body = Object.fromEntries(new FormData($('job-form')).entries());
    if (!state.editingId) { body.source = state.fromVoice ? 'voice' : 'manual'; body.requestId = state.requestId; }
    const wasNew = !state.editingId;
    state.saving = true;
    $('btn-save').disabled = true;
    $('btn-save').textContent = 'Saving…';
    try {
      const saved = wasNew
        ? await api('/api/jobs', { method: 'POST', body: JSON.stringify(body) })
        : await api(`/api/jobs/${state.editingId}`, { method: 'PUT', body: JSON.stringify(body) });
      $('dlg-form').close();
      await loadJobs();
      toast(wasNew ? 'Job saved.' : 'Changes saved.');
      if (wasNew && state.fromVoice) {
        speak(confirmationText(saved));
        $('transcript').value = '';
        showView('home');
      }
    } catch (err) {
      setFieldErrors(err.details || {});
      $('form-error').textContent = Object.keys(err.details || {}).length ? 'Please fix the highlighted fields.' : err.message;
    } finally {
      state.saving = false;
      $('btn-save').disabled = false;
      $('btn-save').textContent = state.editingId ? 'Save changes' : 'Save job';
    }
  }

  /* ---------- Job details & actions ---------- */
  function openDetail(id) {
    const j = state.jobs.find((x) => x.id === id);
    if (!j) return;
    state.detailId = id;
    $('detail-body').innerHTML = `
      <h2>${esc(j.customerName)}</h2>
      <dl class="detail-grid">
        <dt>Phone</dt><dd><a href="tel:${esc(j.phone)}">${esc(j.phone)}</a></dd>
        <dt>Village</dt><dd>${esc(j.village)}</dd>
        <dt>Motor</dt><dd>${esc(j.horsepower)} HP</dd>
        <dt>Received</dt><dd>${fmtDate(j.dateReceived)}</dd>
        <dt>Delivery</dt><dd>${j.expectedDelivery ? fmtDate(j.expectedDelivery) : 'Not set'} ${dueTag(j)}</dd>
        <dt>Estimate</dt><dd>${money(j.estimatedCost)}</dd>
        <dt>Complaint</dt><dd>${esc(j.complaint)}</dd>
      </dl>
      <div class="field-label">Update status</div>
      <div class="status-chips">${STATUSES.map((s) => `<button type="button" class="status-chip" data-status="${esc(s)}" aria-pressed="${s === j.status}">${esc(statusLabel(s))}</button>`).join('')}</div>`;
    if (!$('dlg-detail').open) $('dlg-detail').showModal(); // may already be open when refreshing after a status change
  }
  /** Changes a job's status. Shows an Undo button so an accidental tap is easy to reverse. */
  async function changeStatus(id, status, { undo = true, reopenDetail = false } = {}) {
    const job = state.jobs.find((x) => x.id === id);
    if (!job || job.status === status || state.busyIds.has(id)) return;
    const previous = job.status;
    state.busyIds.add(id);
    renderAll();
    try {
      await api(`/api/jobs/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      state.busyIds.delete(id);
      await loadJobs();
      if (reopenDetail) openDetail(id); // refresh the open dialog
      toast(`${job.customerName}: ${status}`, undo ? { action: { label: 'Undo', fn: () => changeStatus(id, previous, { undo: false }) } } : {});
    } catch (e) {
      state.busyIds.delete(id);
      renderAll();
      toast(e.message, { error: true });
    }
  }
  async function deleteJob() {
    try {
      await api(`/api/jobs/${state.detailId}`, { method: 'DELETE' });
      $('dlg-confirm').close();
      $('dlg-detail').close();
      await loadJobs();
      toast('Job deleted.');
    } catch (e) { toast(e.message, { error: true }); }
  }

  /* ---------- Voice ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;
  let baseText = ''; // text already in the box before this recording started

  function setStatus(msg) { $('voice-status').textContent = msg; }
  function setLang(lang) {
    state.lang = lang;
    localStorage.setItem('bm-lang', lang);
    document.querySelectorAll('.lang-chip').forEach((c) => c.setAttribute('aria-checked', String(c.dataset.lang === lang)));
    if (listening) stopListening();
  }
  const ERRORS = {
    'not-allowed': 'Microphone is blocked. Allow microphone access in the browser, or type below.',
    'service-not-allowed': 'Speech service is blocked. Please type below.',
    'no-speech': 'Did not hear anything. Tap the microphone and try again.',
    'audio-capture': 'No microphone found. Please type below.',
    'network': 'Voice recognition needs an internet connection. Please type below.',
    'language-not-supported': 'This language is not supported by your browser. Try another, or type below.'
  };

  function startListening() {
    if (!SR) { setStatus('Voice is not supported in this browser. Please type below. (Chrome or Edge work best.)'); $('transcript').focus(); return; }
    recognition = new SR();
    recognition.lang = state.lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    baseText = $('transcript').value.trim();
    recognition.onstart = () => { listening = true; updateMic(); setStatus('Listening… speak now.'); };
    recognition.onresult = (ev) => {
      let text = '';
      for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
      $('transcript').value = (baseText ? baseText + ' ' : '') + text;
    };
    recognition.onerror = (ev) => setStatus(ERRORS[ev.error] || `Voice problem (${ev.error}). Please type below.`);
    recognition.onend = () => {
      listening = false; updateMic();
      if ($('transcript').value.trim() && $('voice-status').textContent.startsWith('Listening')) {
        setStatus('Done. Check the text, edit if needed, then tap "Review details".');
      }
    };
    try { recognition.start(); } catch (e) { setStatus('Could not start the microphone. Please try again.'); }
  }
  function stopListening() { if (recognition && listening) recognition.stop(); }
  function updateMic() {
    const b = $('btn-mic');
    b.classList.toggle('listening', listening);
    b.setAttribute('aria-pressed', String(listening));
    $('mic-label').textContent = listening ? 'Tap to stop' : 'Start speaking';
  }
  function toggleMic() { listening ? stopListening() : startListening(); }

  const CONFIRM_TEXT = {
    'te-IN': (j) => `${j.customerName} గారి మోటార్ పని సేవ్ అయింది.`,
    'hi-IN': (j) => `${j.customerName} का मोटर का काम सेव हो गया है।`,
    'en-IN': (j) => `Repair job for ${j.customerName} from ${j.village} has been saved.`
  };
  const confirmationText = (job) => CONFIRM_TEXT[state.lang](job);
  /** Speaks text if the browser supports it. Failure is silent: the toast already confirms. */
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = state.lang;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function reviewTranscript() {
    const text = $('transcript').value.trim();
    if (!text) { setStatus('Nothing to review yet. Speak or type the job details first.'); $('transcript').focus(); return; }
    stopListening();
    const { fields, found, missing } = Parser.parseTranscript(text, todayString());
    openForm({ prefill: fields, found: found.filter((k) => k !== 'complaint'), missing, fromVoice: true });
  }

  /* ---------- Startup ---------- */
  function init() {
    // Status dropdowns
    $('f-status').innerHTML = STATUSES.map((s) => `<option value="${s}">${esc(statusLabel(s))}</option>`).join('');
    $('filter-status').innerHTML += STATUSES.map((s) => `<option value="${s}">${esc(statusLabel(s))}</option>`).join('');

    // Interface language
    const uiLang = localStorage.getItem('bm-ui-lang') || 'en';
    applyUiLanguage(uiLang);
    $('ui-language').addEventListener('change', (e) => { localStorage.setItem('bm-ui-lang', e.target.value); applyUiLanguage(e.target.value); renderAll(); });

    // Navigation
    document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => showView(t.dataset.view)));
    $('btn-see-all').addEventListener('click', () => showView('jobs'));
    $('btn-new-job').addEventListener('click', () => openForm());
    $('btn-home-mic').addEventListener('click', () => { showView('voice'); startListening(); });

    // Job cards (event delegation for both lists): open details, or one-tap next step
    ['home-list', 'jobs-list'].forEach((id) => $(id).addEventListener('click', (e) => {
      const next = e.target.closest('.next-btn');
      if (next) return changeStatus(next.dataset.id, next.dataset.next);
      const open = e.target.closest('.job-open');
      if (open) openDetail(open.dataset.id);
    }));
    $('btn-retry').addEventListener('click', loadJobs);

    // Search & filter
    $('home-search').addEventListener('input', (e) => { state.homeSearch = e.target.value; renderHome(); });
    $('search').addEventListener('input', (e) => { state.search = e.target.value; renderAll(); });
    $('filter-status').addEventListener('change', (e) => { state.status = e.target.value; renderAll(); });

    // Form
    $('job-form').addEventListener('submit', submitForm);
    $('btn-cancel-form').addEventListener('click', () => $('dlg-form').close());

    // Details
    $('detail-body').addEventListener('click', (e) => {
      const chip = e.target.closest('.status-chip');
      if (chip) changeStatus(state.detailId, chip.dataset.status, { reopenDetail: true });
    });
    $('btn-close-detail').addEventListener('click', () => $('dlg-detail').close());
    $('btn-edit').addEventListener('click', () => {
      const j = state.jobs.find((x) => x.id === state.detailId);
      $('dlg-detail').close();
      if (j) openForm({ job: j });
    });
    $('btn-delete').addEventListener('click', () => {
      const j = state.jobs.find((x) => x.id === state.detailId);
      $('confirm-text').textContent = j ? `${j.customerName} (${j.village}) will be removed permanently.` : '';
      $('dlg-confirm').showModal();
    });
    $('btn-confirm-delete').addEventListener('click', deleteJob);
    $('btn-cancel-delete').addEventListener('click', () => $('dlg-confirm').close());

    // Voice
    document.querySelectorAll('.lang-chip').forEach((c) => c.addEventListener('click', () => setLang(c.dataset.lang)));
    setLang(state.lang);
    $('btn-mic').addEventListener('click', toggleMic);
    $('btn-review').addEventListener('click', reviewTranscript);
    $('btn-clear-transcript').addEventListener('click', () => { $('transcript').value = ''; setStatus('Ready.'); });
    $('voice-support-note').textContent = SR
      ? 'Voice recognition uses your browser and usually needs an internet connection. You can always type instead.'
      : 'Your browser does not support voice recognition, so please type the job details. Chrome or Edge on Android supports voice.';

    loadJobs();
  }
  init();
})();
