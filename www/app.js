import {
  BUSINESS,
  SHEET_URL,
  DAILY_MENU_SHEET_URL,
  SHOP_TIMINGS_SHEET_URL,
  WISH_BOARD_SHEET_URL
} from './app-config.js';
import { auth, db } from './firebase-config.js';
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  getDoc,
  setDoc,
  addDoc,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// ---------- Language (Hindi / English) ----------
let lang = localStorage.getItem('bs_lang') || 'hi';

const I18N = {
  hi: {
    heroHeadline: 'सुबह 5:00 से रात 8:30 तक सेवा',
    heroSub: 'गेंद पकौड़ा: सुबह 8:00 – दोपहर 1:00 | फ़ास्ट फ़ूड: दोपहर 2:00 से',
    shopTimeLbl: 'दुकान समय',
    pakodaLbl: 'गेंद पकौड़ा',
    nextChangeLbl: 'अगला बदलाव',
    weatherLoading: 'बछरावाँ मौसम...',
    weatherMore: 'पूरा मौसम ›',
    popularHead: 'लोकप्रिय स्वाद',
    seeAll: 'सभी देखें ›',
    quickHead: 'त्वरित सेवाएँ',
    quickSub: '1 टैप में खोलें',
    stLive: 'लाइव मेनू',
    stPakoda: 'पकौड़ा/नाश्ता',
    stSweets: 'मिठाइयाँ',
    stFast: 'फ़ास्ट फ़ूड',
    stParty: 'पार्टी ऑर्डर',
    stMap: 'रास्ता देखें',
    gpsLoading: 'दुकान: लालगंज रोड, बछरावाँ',
    gpsSub: 'GPS दूरी देखने के लिए टैप करें',
    mapsBtn: 'रास्ता ›',
    qParty: 'पार्टी ऑर्डर',
    qLiveMenu: 'लाइव मेनू',
    qShop: 'दुकान',
    qChaiPass: 'चाय पास',
    qQuiz: 'चाय क्विज़',
    qWishes: 'विश बोर्ड',
    qTrack: 'ऑर्डर ट्रैक',
    tagline: '“स्वाद ऐसा जो दिल में बस जाए...”',
    nextShayari: '✨ अगली शायरी',
    waShare: '📲 WhatsApp शेयर',
    baateinHead: 'बछरावाँ की बातें',
    baateinSub: 'लोकल अपडेट्स',
    closingLine: 'जहाँ हर कौर में अपनापन है ❤️',
    addressLine: 'लालगंज रोड, बछरावाँ, रायबरेली, उत्तर प्रदेश',
    segLive: 'अभी क्या मिलेगा?',
    segDaily: 'डेली स्पेशल',
    refreshBtn: '↻ रिफ्रेश',
    segQuiz: '🧠 चाय टाइम क्विज़',
    segWishes: '💌 विश बोर्ड',
    chaiPointsLbl: 'चाय पास',
    walletLbl: 'स्वाद वॉलेट',
    addMoneyBtn: '+ जोड़ें',
    navHome: 'होम',
    navMenu: 'मेनू',
    navShop: 'दुकान',
    navFun: 'मस्ती',
    navAccount: 'खाता',
    openNow: 'दुकान खुली है',
    closedNow: 'अभी बंद है',
    closingIn: 'बंद होने में',
    openingIn: 'खुलने में',
    availableNow: 'मिल रहा है ✅',
    lastSeen: 'आख़िरी बार देखा',
    searchPh: 'समोसा, चाय, लड्डू खोजें...',
    addedToast: 'बैग में जोड़ा गया ✅',
    guestName: 'मेहमान ग्राहक',
    loginTab: 'लॉगिन करें',
    regTab: 'नया खाता बनाएँ',
    loginBtn: '🔐 ऐप में लॉगिन करें',
    regBtn: '✨ नया खाता बनाएँ',
    googleBtn: 'G Google से लॉगिन करें',
    forgotBtn: 'पासवर्ड भूल गए?',
    logoutBtn: 'लॉगआउट',
    ordersLoginMsg: 'डैशबोर्ड देखने के लिए कृपया ऊपर लॉगिन करें।',
    noOrdersMsg: 'अभी तक कोई ऑर्डर नहीं मिला।',
    prevBtn: '◀ पिछला',
    nextBtn: 'अगला ▶'
  },
  en: {
    heroHeadline: 'Open Daily: 5:00 AM to 8:30 PM',
    heroSub: 'Gend Pakoda: 8:00 AM – 1:00 PM | Fast Food: 2:00 PM+',
    shopTimeLbl: 'Shop Hours',
    pakodaLbl: 'Gend Pakoda',
    nextChangeLbl: 'Next Change',
    weatherLoading: 'Bachhrawan Weather...',
    weatherMore: 'Forecast ›',
    popularHead: 'Popular Picks',
    seeAll: 'See All ›',
    quickHead: 'Quick Services',
    quickSub: 'Open in 1 tap',
    qLiveMenu: 'Live Menu',
    qShop: 'Shop',
    qChaiPass: 'Chai Pass',
    qQuiz: 'Chai Quiz',
    qWishes: 'Wish Board',
    qTrack: 'Track Order',
    tagline: '“A taste that stays in your heart...”',
    nextShayari: '✨ Next Shayari',
    waShare: '📲 Share WhatsApp',
    baateinHead: 'Bachhrawan Updates',
    baateinSub: 'Local Stories',
    closingLine: 'Where every bite feels like home ❤️',
    addressLine: 'Lalganj Road, Bachhrawan, Raebareli, UP',
    segLive: "What's Available?",
    segDaily: 'Daily Special',
    refreshBtn: '↻ Refresh',
    segQuiz: '🧠 Chai Quiz',
    segWishes: '💌 Wish Board',
    chaiPointsLbl: 'Chai Pass',
    walletLbl: 'Swad Wallet',
    addMoneyBtn: '+ Add',
    navHome: 'Home',
    navMenu: 'Menu',
    navShop: 'Shop',
    navFun: 'Fun',
    navAccount: 'Account',
    openNow: 'Shop is Open',
    closedNow: 'Currently Closed',
    closingIn: 'Closes in',
    openingIn: 'Opens in',
    availableNow: 'Available ✅',
    lastSeen: 'Last synced',
    searchPh: "Search for 'Samosa', 'Ladoo'...",
    addedToast: 'Added to bag ✅',
    guestName: 'Guest Customer',
    loginTab: 'Login',
    regTab: 'Create Account',
    loginBtn: '🔐 Login to App',
    regBtn: '✨ Create Account',
    googleBtn: 'G Continue with Google',
    forgotBtn: 'Forgot Password?',
    logoutBtn: 'Logout',
    ordersLoginMsg: 'Please login above to view your dashboard.',
    noOrdersMsg: 'No orders found yet.',
    prevBtn: '◀ Prev',
    nextBtn: 'Next ▶'
  }
};

function t(key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.hi[key] || key;
}

function applyLang() {
  document.documentElement.lang = lang;
  document.getElementById('langHi')?.classList.toggle('active', lang === 'hi');
  document.getElementById('langEn')?.classList.toggle('active', lang === 'en');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k);
  });
  const gInp = document.getElementById('globalSearchInput');
  if (gInp) gInp.placeholder = t('searchPh');
  const sInp = document.getElementById('shopSearchInput');
  if (sInp) sInp.placeholder = '🔍 ' + t('searchPh');
  updateClockAndStatus();
  renderBaatein();
  renderHomePopular();
  saveCart();
  window.renderShop();
  renderFun();
  renderAccount();
  if (liveMenuRows || dailyMenuRows) renderMenuView();
}

window.toggleLang = function() {
  lang = lang === 'hi' ? 'en' : 'hi';
  localStorage.setItem('bs_lang', lang);
  applyLang();
  showToast(lang === 'hi' ? 'भाषा: हिन्दी चुनी गई' : 'Language: English selected');
};

// ---------- Utilities ----------
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('appToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function getISTNow() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 5.5 * 3600000);
}

function formatTime24(d) {
  return d.toTimeString().slice(0, 8);
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { cur += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cur += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur.trim());
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(cur.trim());
      if (row.some(c => c !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur.trim());
    if (row.some(c => c !== '')) rows.push(row);
  }
  if (!rows.length) return [];
  const headers = rows[0].map(h => h.toLowerCase());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] || ''; });
    return obj;
  });
}

// ---------- Navigation & Bottom Sheet ----------
let currentTab = 'home';
let navHistory = ['home'];

window.switchTab = function(tab, recordHistory = true) {
  if (recordHistory && tab !== currentTab) {
    if (navHistory[navHistory.length - 1] !== tab) {
      navHistory.push(tab);
      if (navHistory.length > 20) navHistory.shift();
    }
  }
  currentTab = tab;
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.dock-item').forEach(b => b.classList.remove('active'));
  const pane = document.getElementById('tab-' + tab);
  const btn = document.querySelector(`.dock-item[data-tab="${tab}"]`);
  if (pane) pane.classList.add('active');
  if (btn) btn.classList.add('active');
  const vp = document.getElementById('appViews');
  if (vp) vp.scrollTop = 0;

  if (tab === 'menu') window.refreshMenus(false);
  if (tab === 'shop') window.renderShop();
  if (tab === 'fun') renderFun();
  if (tab === 'account') renderAccount();
};

window.openAccountSection = function(sec) {
  dashTab = sec;
  window.switchTab('account');
};

window.onGlobalSearch = function(val) {
  const sInp = document.getElementById('shopSearchInput');
  if (sInp) sInp.value = val;
  if (val.trim().length > 0 && currentTab !== 'shop') {
    window.switchTab('shop');
  } else {
    window.renderShop();
  }
};

window.openSheet = function(html) {
  document.getElementById('sheetContent').innerHTML = html;
  document.getElementById('sheetBackdrop').classList.add('open');
};

window.closeSheet = function() {
  document.getElementById('sheetBackdrop').classList.remove('open');
};

// ---------- Live Shop Timings & IST Clock ----------
let shopSchedule = { open: '05:00', close: '20:30', pakodaStart: '08:00', pakodaEnd: '13:00' };
let adminShopOverride = null;

function hhmmToMins(s) {
  const m = String(s || '').match(/^(\d{1,2}):(\d{2})$/);
  return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
}

function formatCountdown(secs) {
  const s = Math.max(0, Math.floor(secs));
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function updateClockAndStatus() {
  const ist = getISTNow();
  const daysHi = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthsHi = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateStr = lang === 'hi'
    ? `${daysHi[ist.getDay()]}, ${ist.getDate()} ${monthsHi[ist.getMonth()]} ${ist.getFullYear()}`
    : `${daysEn[ist.getDay()]}, ${ist.getDate()} ${monthsEn[ist.getMonth()]} ${ist.getFullYear()}`;
  const clk = document.getElementById('istClockBadge');
  const dd = document.getElementById('heroDateDay');
  if (clk) clk.textContent = `${formatTime24(ist)} IST`;
  if (dd) dd.textContent = dateStr;

  const nowMins = ist.getHours() * 60 + ist.getMinutes();
  const nowSecs = nowMins * 60 + ist.getSeconds();
  const openM = hhmmToMins(shopSchedule.open) ?? 300;
  const closeM = hhmmToMins(shopSchedule.close) ?? 1230;
  const pStartM = hhmmToMins(shopSchedule.pakodaStart) ?? 480;
  const pEndM = hhmmToMins(shopSchedule.pakodaEnd) ?? 780;

  let isOpen = nowMins >= openM && nowMins < closeM;
  if (adminShopOverride && adminShopOverride.isOpen === false) {
    isOpen = false;
  }
  const topDot = document.getElementById('topStatusDot');
  const topTxt = document.getElementById('topStatusText');
  const heroPill = document.getElementById('heroLivePill');
  const heroLbl = document.getElementById('heroOpenLabel');
  if (topDot) topDot.classList.toggle('closed', !isOpen);
  if (topTxt) topTxt.textContent = isOpen ? t('openNow') : t('closedNow');
  if (heroPill) heroPill.classList.toggle('closed', !isOpen);
  if (heroLbl) heroLbl.textContent = isOpen ? t('openNow') : t('closedNow');

  const subEl = document.getElementById('heroSubNote');
  if (subEl && adminShopOverride?.notice) {
    subEl.textContent = adminShopOverride.notice;
  }

  const tPak = document.getElementById('tPakodaStatus');
  if (tPak) {
    tPak.textContent = (nowMins >= pStartM && nowMins < pEndM) ? t('availableNow') : `${shopSchedule.pakodaStart}–${shopSchedule.pakodaEnd}`;
  }
  const tShop = document.getElementById('tShopRange');
  if (tShop) tShop.textContent = `${shopSchedule.open}–${shopSchedule.close}`;

  const cdLbl = document.getElementById('tCountdownLabel');
  const cdVal = document.getElementById('tCountdownVal');
  if (cdLbl && cdVal) {
    if (isOpen) {
      cdLbl.textContent = t('closingIn');
      cdVal.textContent = formatCountdown(closeM * 60 - nowSecs);
    } else {
      cdLbl.textContent = t('openingIn');
      const target = nowMins < openM ? openM * 60 : (openM + 1440) * 60;
      cdVal.textContent = formatCountdown(target - nowSecs);
    }
  }
}

async function loadShopTimings() {
  try {
    const res = await fetch(SHOP_TIMINGS_SHEET_URL + '&t=' + Date.now());
    if (!res.ok) return;
    const rows = parseCSV(await res.text());
    rows.forEach(r => {
      const k = (r.key || r.setting || r.item || '').toLowerCase();
      const v = r.value || r.time || r.status || '';
      if (k.includes('open') && /^\d{1,2}:\d{2}$/.test(v)) shopSchedule.open = v;
      if (k.includes('close') && /^\d{1,2}:\d{2}$/.test(v)) shopSchedule.close = v;
      if (k.includes('pakoda_start') && /^\d{1,2}:\d{2}$/.test(v)) shopSchedule.pakodaStart = v;
      if (k.includes('pakoda_end') && /^\d{1,2}:\d{2}$/.test(v)) shopSchedule.pakodaEnd = v;
    });
  } catch {}
}

// ---------- Weather ----------
let weatherCache = null;
function wmoToInfo(code) {
  if (code === 0) return ['☀️', lang === 'hi' ? 'साफ़ आसमान' : 'Clear Sky'];
  if ([1, 2, 3].includes(code)) return ['⛅', lang === 'hi' ? 'हल्के बादल' : 'Partly Cloudy'];
  if ([45, 48].includes(code)) return ['🌫️', lang === 'hi' ? 'कोहरा / धुंध' : 'Foggy'];
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return ['🌧️', lang === 'hi' ? 'बारिश — चाय-पकौड़ा मौसम!' : 'Rain — Chai & Pakoda Weather!'];
  if ([95, 96, 99].includes(code)) return ['⛈️', lang === 'hi' ? 'आंधी-तूफ़ान' : 'Thunderstorm'];
  return ['🌤️', lang === 'hi' ? 'सुहावना मौसम' : 'Pleasant Weather'];
}

async function loadWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=26.47&longitude=81.11&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FKolkata&forecast_days=5';
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    weatherCache = data;
    const cur = data.current;
    const [ico, desc] = wmoToInfo(cur.weather_code);
    document.getElementById('wIcon').textContent = ico;
    document.getElementById('wTemp').textContent = `${Math.round(cur.temperature_2m)}°C`;
    document.getElementById('wDesc').textContent = `${lang === 'hi' ? 'बछरावाँ' : 'Bachhrawan'} • ${desc}`;
  } catch {
    document.getElementById('wDesc').textContent = t('weatherLoading');
  }
}

window.openWeatherSheet = function() {
  if (!weatherCache) { showToast(t('weatherLoading')); return; }
  const cur = weatherCache.current;
  const [ico, desc] = wmoToInfo(cur.weather_code);
  const daily = weatherCache.daily;
  let daysHtml = '';
  for (let i = 0; i < (daily.time || []).length; i++) {
    const [dIco] = wmoToInfo(daily.weather_code[i]);
    daysHtml += `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #eadcc9;">
        <span>${esc(daily.time[i])}</span>
        <span style="font-size:20px;">${dIco}</span>
        <span style="font-weight:700;color:#d35400;">${Math.round(daily.temperature_2m_min[i])}° / ${Math.round(daily.temperature_2m_max[i])}°C</span>
      </div>`;
  }
  window.openSheet(`
    <div style="text-align:center;margin-bottom:14px;">
      <div style="font-size:46px;">${ico}</div>
      <div style="font-size:22px;color:#1f1610;font-weight:800;">${lang === 'hi' ? 'बछरावाँ लाइव मौसम' : 'Bachhrawan Live Weather'}</div>
      <div style="font-size:34px;font-weight:800;color:#d35400;">${Math.round(cur.temperature_2m)}°C</div>
      <div style="font-size:13px;color:#0369a1;font-weight:600;">${desc} • ${lang === 'hi' ? 'महसूस' : 'Feels like'}: ${Math.round(cur.apparent_temperature)}°C</div>
      <div style="display:flex;justify-content:center;gap:16px;margin-top:8px;font-size:12px;color:#6b5b4f;">
        <span>💧 ${lang === 'hi' ? 'नमी' : 'Humidity'}: ${cur.relative_humidity_2m}%</span>
        <span>💨 ${lang === 'hi' ? 'हवा' : 'Wind'}: ${cur.wind_speed_10m} km/h</span>
      </div>
    </div>
    <div class="card-3d" style="margin-bottom:0;">
      <div style="font-weight:800;color:#d35400;margin-bottom:6px;">${lang === 'hi' ? 'आगामी 5 दिन' : 'Next 5 Days'}</div>
      ${daysHtml}
    </div>
  `);
};

// ---------- Kulhad Shayari ----------
const SHAYARIS = [
  'मिट्टी के कुल्हड़ में जब अदरक वाली चाय आती है,\nतो बछरावाँ की हर शाम अपने घर जैसी मुस्कुराती है।',
  'न कोई दिखावा, न बनावट की बात,\nएक कुल्हड़ चाय और अपनों का साथ।',
  'सुबह की पहली धूप और गरमा-गरम चाय का प्याला,\nबछरावाँ स्वाद ने हर दिल को अपना बना डाला।',
  'बारिश की बूँदें हों या सर्दी की हवा,\nकुल्हड़ की खुशबू ही है हर थकान की दवा।'
];
let shayariIdx = Math.floor(Date.now() / 86400000) % SHAYARIS.length;
function renderShayari() {
  const el = document.getElementById('shayariText');
  if (el) el.innerHTML = esc(SHAYARIS[shayariIdx]).replace(/\n/g, '<br/>');
}
window.nextShayari = function() {
  shayariIdx = (shayariIdx + 1) % SHAYARIS.length;
  renderShayari();
};
window.shareShayari = function() {
  const txt = `${SHAYARIS[shayariIdx]}\n\n— Bachhrawan Swad (जायका-ए-बछरावाँ)\nhttps://bachhrawanswad.shop`;
  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
};

// ---------- Bachhrawan Ki Baatein ----------
let adminAnnouncements = [];
function renderBaatein() {
  const row = document.getElementById('baateinRow');
  if (!row) return;
  const adminCards = adminAnnouncements.map(a => `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#d35400;font-weight:700;">📢 ${lang === 'hi' ? 'ताज़ा सूचना' : 'Live Update'}</div>
      <div style="font-size:16px;font-weight:800;margin:4px 0;color:var(--brand-dark);">${esc(a.title || '')}</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">${esc(a.body || '')}</div>
    </div>
  `).join('');

  const specialCard = lang === 'hi' ? `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#27ae60;font-weight:700;">☕ सुबह की खासियत</div>
      <div style="font-size:16px;font-weight:800;margin:4px 0;color:var(--brand-dark);">सुबह 8 से 1 — गेंद पकौड़ा</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">लालगंज रोड, बछरावाँ में हर सुबह ताज़ा कुल्हड़ चाय के साथ गरमा-गरम गेंद पकौड़ा।</div>
    </div>
  ` : `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#27ae60;font-weight:700;">☕ Morning Special</div>
      <div style="font-size:16px;font-weight:800;margin:4px 0;color:var(--brand-dark);">8 AM to 1 PM — Gend Pakoda</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">Fresh Kulhad Chai & hot Gend Pakoda every morning at Lalganj Road, Bachhrawan.</div>
    </div>
  `;

  const fallbackCard = lang === 'hi' ? `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#d35400;font-weight:700;">📢 बछरावाँ की बातें</div>
      <div style="font-size:16px;font-weight:800;margin:4px 0;color:var(--brand-dark);">जल्द नई बातें आएंगी</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">बछरावाँ के मेले, स्थानीय आयोजन और त्योहारों की ताज़ा जानकारी यहीं दिखेगी।</div>
    </div>
  ` : `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#d35400;font-weight:700;">📢 Local Stories</div>
      <div style="font-size:16px;font-weight:800;margin:4px 0;color:var(--brand-dark);">New updates coming soon</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">Local fairs, festivals, and Bachhrawan community news will appear here.</div>
    </div>
  `;

  row.innerHTML = adminCards ? (adminCards + specialCard) : (fallbackCard + specialCard);
}

// ---------- Menus (Live Menu + Daily Special) ----------
let menuMode = 'live';
let liveMenuRows = null;
let dailyMenuRows = null;

window.setMenuMode = function(mode) {
  menuMode = mode;
  document.getElementById('segLiveMenu').classList.toggle('active', mode === 'live');
  document.getElementById('segDailyMenu').classList.toggle('active', mode === 'daily');
  renderMenuView();
};

window.refreshMenus = async function(force) {
  if (!force && liveMenuRows && dailyMenuRows) { renderMenuView(); return; }
  const container = document.getElementById('menuContainer');
  if (container && !liveMenuRows) {
    container.innerHTML = `<div class="card-3d" style="text-align:center;color:#6b5b4f;">${lang === 'hi' ? 'मेनू लोड हो रहा है...' : 'Loading menu...'}</div>`;
  }
  try {
    const [r1, r2] = await Promise.all([
      fetch(SHEET_URL + '&t=' + Date.now()).then(r => r.ok ? r.text() : ''),
      fetch(DAILY_MENU_SHEET_URL + '&t=' + Date.now()).then(r => r.ok ? r.text() : '')
    ]);
    liveMenuRows = r1 ? parseCSV(r1) : [];
    dailyMenuRows = r2 ? parseCSV(r2) : [];
    const ist = getISTNow();
    document.getElementById('menuLastSync').textContent = `${t('lastSeen')}: ${formatTime24(ist)} IST`;
  } catch {
    if (!liveMenuRows) liveMenuRows = [];
    if (!dailyMenuRows) dailyMenuRows = [];
  }
  renderMenuView();
};

function renderMenuView() {
  const container = document.getElementById('menuContainer');
  if (!container) return;
  if (menuMode === 'live') {
    if (!liveMenuRows || liveMenuRows.length === 0) {
      container.innerHTML = `<div class="card-3d" style="text-align:center;">${lang === 'hi' ? 'अभी लाइव मेनू उपलब्ध नहीं है — कृपया दुकान पर कन्फ़र्म करें।' : 'Live menu unavailable — please confirm at the shop.'}</div>`;
      return;
    }
    const ist = getISTNow();
    const nowM = ist.getHours() * 60 + ist.getMinutes();
    const groups = { available: [], making: [], upcoming: [], ended: [] };
    liveMenuRows.forEach(r => {
      const name = r.item || r.name || '';
      if (!name) return;
      const st = (r.status || '').toLowerCase();
      const fromM = hhmmToMins(r['kab se'] || r.from || '');
      const tillM = hhmmToMins(r['kab tak'] || r['available till'] || r.till || '');
      const item = {
        name,
        time: [r['kab se'], r['kab tak'] || r['available till']].filter(Boolean).join(' – ') || (lang === 'hi' ? 'आज' : 'Today'),
        note: r.note || ''
      };
      if (st.includes('khatam') || st.includes('sold') || (tillM !== null && nowM > tillM)) groups.ended.push(item);
      else if (fromM !== null && nowM < fromM) groups.upcoming.push(item);
      else if (st.includes('ban')) groups.making.push(item);
      else groups.available.push(item);
    });
    const renderSec = (title, badge, list) => {
      if (!list.length) return '';
      return `
        <div class="card-3d">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#d35400;font-size:15px;">${title}</strong>
            <span style="font-size:11px;padding:3px 9px;border-radius:999px;background:#fbf7ee;border:1px solid #eadcc9;color:#6b5b4f;font-weight:700;">${badge} (${list.length})</span>
          </div>
          ${list.map(i => `
            <div style="padding:8px 0;border-top:1px solid #eadcc9;display:flex;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-weight:700;color:#1f1610;">${esc(i.name)}</div>
                ${i.note ? `<div style="font-size:11px;color:#6b5b4f;">${esc(i.note)}</div>` : ''}
              </div>
              <div style="font-size:11px;color:#d35400;font-weight:700;white-space:nowrap;">${esc(i.time)}</div>
            </div>`).join('')}
        </div>`;
    };
    container.innerHTML =
      renderSec(lang === 'hi' ? '🟢 अभी मिल रहा है' : '🟢 Available Now', 'Available', groups.available) +
      renderSec(lang === 'hi' ? '🔥 बन रहा है' : '🔥 Being Prepared', 'Cooking', groups.making) +
      renderSec(lang === 'hi' ? '⏳ आगे मिलेगा' : '⏳ Upcoming', 'Upcoming', groups.upcoming) +
      renderSec(lang === 'hi' ? '🔴 खत्म / समय पूरा' : '🔴 Sold Out / Ended', 'Ended', groups.ended) ||
      `<div class="card-3d" style="text-align:center;">${lang === 'hi' ? 'आज के लिए कोई आइटम नहीं मिला।' : 'No items found for today.'}</div>`;
  } else {
    if (!dailyMenuRows || !dailyMenuRows.length) {
      container.innerHTML = `<div class="card-3d" style="text-align:center;">${lang === 'hi' ? 'डेली स्पेशल मेनू लोड नहीं हो सका।' : 'Could not load daily special menu.'}</div>`;
      return;
    }
    container.innerHTML = dailyMenuRows.map(r => `
      <div class="card-3d" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-weight:800;font-size:15px;color:#1f1610;">${esc(r.item || r.name || 'Special Item')}</div>
          <div style="font-size:12px;color:#6b5b4f;">${esc(r.category || r.time || r.note || 'Bachhrawan Special')}</div>
        </div>
        <span class="live-pill live-pill-light" style="font-size:11px;">${esc(r.status || 'Available')}</span>
      </div>`).join('');
  }
}

// ---------- Digihaat-Style Products, Details & Improved Cart ----------
const BASE_SHOP_PRODUCTS = [
  { id: 1, name: 'Masala Samosa', category: 'Snacks', price: 15, unit: 'Per Piece', desc: 'Crispy khasta patti aur masaledar aaloo-matar ki stuffing.', img: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=400' },
  { id: 2, name: 'Desi Mix Pakode', category: 'Snacks', price: 40, unit: 'Per Plate', desc: 'Chane ke besan, hari mirch aur adrak ke kurkure pakode.', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400' },
  { id: 3, name: 'Khasta Namak Pare', category: 'Snacks', price: 40, unit: '250g Pack', desc: 'Ajwain aur kalonji ke tadke wale crispy namak pare.', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400' },
  { id: 4, name: 'Kachori Sabzi', category: 'Snacks', price: 35, unit: '2 Pcs Plate', desc: 'Garma garam khasta kachori, aaloo ki rasedar sabzi ke saath.', img: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=400' },
  { id: 5, name: 'Desi Ghee Boondi Ladoo', category: 'Sweets', price: 450, unit: '1 Kg Box', desc: '100% shuddh desi ghee, kaju aur elaichi ki sugandh.', img: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400' },
  { id: 6, name: 'Kesar Gulab Jamun', category: 'Sweets', price: 320, unit: '1 Kg Pack', desc: 'Naram khoye ke gulab jamun, kesar aur elaichi ki chashni me.', img: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=400' },
  { id: 7, name: 'Shahi Besan Ladoo', category: 'Sweets', price: 420, unit: '1 Kg Box', desc: 'Daanedaar bhuna besan aur desi ghee ka paramparik swad.', img: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400' },
  { id: 8, name: 'Milk Barfi (Kalakand)', category: 'Sweets', price: 480, unit: '1 Kg Box', desc: 'Taaze doodh se bana naram aur malai-daar kalakand.', img: 'https://images.unsplash.com/photo-1615837136007-701de6015cfb?auto=format&fit=crop&w=400' },
  { id: 9, name: 'Desi Veg Chowmein', category: 'Fast Food', price: 60, unit: 'Full Plate', desc: 'Shimla mirch, patta gobhi aur desi masalon ka dumdar tadka.', img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400' },
  { id: 10, name: 'Paneer Chilli Dry', category: 'Fast Food', price: 110, unit: 'Full Plate', desc: 'Fresh paneer cubes, capsicum aur spicy garlic sauce.', img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=400' },
  { id: 11, name: 'Desi Masala Burger', category: 'Fast Food', price: 45, unit: 'Per Piece', desc: 'Crispy aaloo tikki, fresh veggies aur khas hari chutney.', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400' },
  { id: 12, name: 'Veg Manchurian', category: 'Fast Food', price: 80, unit: 'Full Plate', desc: 'Crispy veg balls, chatpati desi gravy ke saath.', img: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=400' },
  { id: 13, name: 'Shahi Tyohar Gift Box', category: 'Gift Boxes', price: 650, unit: '1.2 Kg Box', desc: 'Desi ghee ladoo, barfi aur dry-fruit namkeen ka premium box.', img: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400' },
  { id: 14, name: 'Family Evening Combo', category: 'Gift Boxes', price: 240, unit: '4 Person Pack', desc: '4 Samosa, 2 Plate Pakode aur Khasta Namak Pare.', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400' },
  { id: 15, name: 'Dry Fruit Kaju Box', category: 'Gift Boxes', price: 850, unit: '1 Kg Box', desc: 'Kaju katli aur roasted dry fruits ka special gifting pack.', img: 'https://images.unsplash.com/photo-1615837136007-701de6015cfb?auto=format&fit=crop&w=400' },
  { id: 16, name: 'Masala Sev Bhujia', category: 'Snacks', price: 90, unit: '500g Pack', desc: 'Bikaneri style chatpati aur kurkuri besan sev bhujia.', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400' }
];
let SHOP_PRODUCTS = [...BASE_SHOP_PRODUCTS];
let activeCat = 'All';
let shopPage = 1;
const SHOP_PER_PAGE = 6;
let cart = JSON.parse(localStorage.getItem('bs_app_cart') || '{}');
let cartMode = 'Pickup';

function buildProductCard(p, extraClass = '') {
  const qty = cart[String(p.id)] || 0;
  return `
    <div class="product-card ${extraClass}">
      <div>
        <div class="prod-img-wrap" onclick="window.openProductSheet(${p.id})">
          <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none'" />
          ${qty === 0
            ? `<button class="plus-float-btn" onclick="event.stopPropagation();window.addToCart(${p.id}, 1)">+</button>`
            : `<div class="qty-float-pill" onclick="event.stopPropagation()">
                <button onclick="window.addToCart(${p.id}, -1)">−</button>
                <span>${qty}</span>
                <button onclick="window.addToCart(${p.id}, 1)">+</button>
              </div>`
          }
        </div>
        <div class="product-name" style="margin-top:8px;" onclick="window.openProductSheet(${p.id})">${esc(p.name)}</div>
        <div style="margin-top:4px;"><span class="unit-badge">${esc(p.unit)}</span></div>
      </div>
      <div class="price-row">
        <span class="price-bold">₹${p.price}</span>
        <span class="fresh-tag">${lang === 'hi' ? 'ताज़ा' : 'Fresh'}</span>
      </div>
    </div>`;
}

function renderHomePopular() {
  const el = document.getElementById('homePopularRow');
  if (!el) return;
  el.innerHTML = SHOP_PRODUCTS.slice(0, 6).map(p => buildProductCard(p, 'h-prod-card')).join('');
}

function saveCart() {
  localStorage.setItem('bs_app_cart', JSON.stringify(cart));
  let totalQty = 0;
  Object.entries(cart).forEach(([id, qty]) => {
    const p = SHOP_PRODUCTS.find(x => String(x.id) === String(id));
    if (p && qty > 0) totalQty += qty;
  });
  const dockBadge = document.getElementById('bagDockBadge');
  const headBadge = document.getElementById('headerCartBadge');
  [dockBadge, headBadge].forEach(b => {
    if (b) {
      b.textContent = totalQty;
      b.classList.toggle('show', totalQty > 0);
    }
  });
}

window.setShopCat = function(cat) {
  activeCat = cat;
  shopPage = 1;
  window.renderShop();
};

window.setShopPage = function(p) {
  shopPage = p;
  window.renderShop();
};

window.addToCart = function(id, delta, refreshCartSheet = false) {
  const key = String(id);
  const next = (cart[key] || 0) + delta;
  if (next <= 0) delete cart[key];
  else cart[key] = next;
  saveCart();
  renderHomePopular();
  window.renderShop();
  if (refreshCartSheet) window.openCartSheet();
  else if (delta > 0) showToast(t('addedToast'));
};

window.clearCart = function() {
  cart = {};
  saveCart();
  renderHomePopular();
  window.renderShop();
  window.openCartSheet();
};

window.openProductSheet = function(id) {
  const p = SHOP_PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const qty = cart[String(p.id)] || 0;
  const similar = SHOP_PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);
  window.openSheet(`
    <div style="border-radius:18px;overflow:hidden;height:210px;background:#f5efe2;margin-bottom:12px;">
      <img src="${esc(p.img)}" alt="${esc(p.name)}" style="width:100%;height:100%;object-fit:cover;" />
    </div>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px;">
      <div>
        <div style="font-size:20px;font-weight:800;color:#1f1610;">${esc(p.name)}</div>
        <span class="unit-badge" style="margin-top:4px;">${esc(p.unit)} • ${esc(p.category)}</span>
      </div>
      <div style="font-size:22px;font-weight:800;color:#d35400;">₹${p.price}</div>
    </div>
    <div style="font-size:13px;color:var(--text-muted);line-height:1.5;margin:10px 0 14px;">${esc(p.desc)}</div>
    <div id="prodReviewsBox" style="background:var(--bg-cream);border:1px solid var(--border-soft);border-radius:14px;padding:10px 12px;margin-bottom:14px;">
      <div style="font-weight:800;font-size:13px;color:var(--brand-dark);margin-bottom:6px;">⭐ ${lang === 'hi' ? 'ग्राहक रिव्यू' : 'Customer Reviews'}</div>
      <div id="prodReviewsList" style="font-size:12px;color:var(--text-muted);">${lang === 'hi' ? 'लोड हो रहे हैं...' : 'Loading...'}</div>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <select id="revStars" class="app-input" style="margin-bottom:0;width:82px;padding:7px;font-size:12px;">
          <option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option>
        </select>
        <input id="revText" class="app-input" style="margin-bottom:0;flex:1;padding:7px 10px;font-size:12px;" placeholder="${lang === 'hi' ? 'अपना अनुभव लिखें...' : 'Write a quick review...'}" />
        <button class="chip-btn" onclick="window.submitProductReview(${p.id})">${lang === 'hi' ? 'भेजें' : 'Post'}</button>
      </div>
    </div>
    <div style="font-weight:800;font-size:13px;color:var(--brand-dark);margin-bottom:8px;">${lang === 'hi' ? 'मिलते-जुलते स्वाद' : 'Similar Items'}</div>
    <div class="h-scroll" style="margin-bottom:14px;">
      ${similar.map(s => `
        <div class="card-3d" style="min-width:130px;padding:8px;margin-bottom:0;cursor:pointer;" onclick="window.openProductSheet(${s.id})">
          <img src="${esc(s.img)}" style="width:100%;height:68px;object-fit:cover;border-radius:10px;margin-bottom:5px;" />
          <div style="font-size:12px;font-weight:700;color:var(--brand-dark);">${esc(s.name)}</div>
          <div style="font-size:12px;font-weight:800;color:#d35400;">₹${s.price}</div>
        </div>`).join('')}
    </div>
    <div class="btn-row">
      <button class="btn-3d btn-ghost" onclick="window.addToCart(${p.id}, 1);window.openProductSheet(${p.id});">
        ${qty > 0 ? `${lang === 'hi' ? 'बैग में' : 'In Bag'} (${qty}) +1` : (lang === 'hi' ? '+ बैग में जोड़ें' : '+ Add to Cart')}
      </button>
      <button class="btn-3d btn-gold" onclick="if(!cart['${p.id}']) window.addToCart(${p.id}, 1); window.openCartSheet();">
        ${lang === 'hi' ? `अभी खरीदें ₹${p.price}` : `Buy Now ₹${p.price}`}
      </button>
    </div>
  `);
  window.loadProductReviews?.(p.id);
};

window.renderShop = function() {
  const cats = ['All', 'Snacks', 'Sweets', 'Fast Food', 'Gift Boxes'];
  const catsEl = document.getElementById('shopCats');
  if (catsEl) {
    catsEl.innerHTML = cats.map(c => `<button class="filter-chip ${activeCat === c ? 'active' : ''}" onclick="window.setShopCat('${c}')">${c}</button>`).join('');
  }
  const q = (document.getElementById('shopSearchInput')?.value || '').trim().toLowerCase();
  const sort = document.getElementById('shopSortSelect')?.value || 'default';
  let filtered = SHOP_PRODUCTS.filter(p => (activeCat === 'All' || p.category === activeCat) && (!q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
  if (sort === 'low') filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sort === 'high') filtered = [...filtered].sort((a, b) => b.price - a.price);

  const totalPages = Math.max(1, Math.ceil(filtered.length / SHOP_PER_PAGE));
  if (shopPage > totalPages) shopPage = 1;
  const slice = filtered.slice((shopPage - 1) * SHOP_PER_PAGE, shopPage * SHOP_PER_PAGE);

  const grid = document.getElementById('shopGrid');
  if (grid) {
    grid.innerHTML = slice.length
      ? slice.map(p => buildProductCard(p)).join('')
      : `<div class="card-3d" style="grid-column:span 2;text-align:center;color:#6b5b4f;">${lang === 'hi' ? 'कोई प्रोडक्ट नहीं मिला।' : 'No products found.'}</div>`;
  }

  const pag = document.getElementById('shopPagination');
  if (pag) {
    pag.innerHTML = totalPages > 1 ? `
      <button class="btn-3d btn-ghost" ${shopPage <= 1 ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setShopPage(${shopPage - 1})">${t('prevBtn')}</button>
      <button class="btn-3d btn-ghost" ${shopPage >= totalPages ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setShopPage(${shopPage + 1})">${t('nextBtn')}</button>
    ` : '';
  }
};

window.setCartMode = function(m) {
  cartMode = m;
  window.openCartSheet();
};

window.openCartSheet = function() {
  let totalRs = 0;
  let totalQty = 0;
  const items = Object.entries(cart).map(([id, qty]) => {
    const p = SHOP_PRODUCTS.find(x => String(x.id) === String(id));
    if (!p || qty <= 0) return null;
    totalRs += p.price * qty;
    totalQty += qty;
    return { ...p, qty };
  }).filter(Boolean);

  if (!items.length) {
    window.openSheet(`
      <div style="text-align:center;padding:22px 10px;">
        <div style="font-size:56px;margin-bottom:8px;">🛒</div>
        <div style="font-size:19px;font-weight:800;color:#1f1610;margin-bottom:4px;">${lang === 'hi' ? 'आपका बैग खाली है' : 'Your Cart is Empty'}</div>
        <div style="font-size:13px;color:#6b5b4f;margin-bottom:16px;">${lang === 'hi' ? 'ताज़ा समोसा, चाय और मिठाइयाँ जोड़ने के लिए शॉप देखें।' : 'Add fresh snacks, chai and sweets from the shop!'}</div>
        <button class="btn-3d btn-gold" style="width:100%;" onclick="window.closeSheet();window.switchTab('shop');">${lang === 'hi' ? 'शॉपिंग शुरू करें' : 'Start Shopping'}</button>
      </div>
    `);
    return;
  }

  const upiUrl = `upi://pay?pa=${encodeURIComponent(BUSINESS.upiId)}&pn=${encodeURIComponent(BUSINESS.upiName)}&am=${totalRs}&cu=INR`;
  const savedName = currentUser?.displayName || '';
  window.openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <div style="font-size:19px;font-weight:800;color:#1f1610;">${lang === 'hi' ? `मेरा बैग (${totalQty} आइटम)` : `My Cart (${totalQty} Items)`}</div>
      <button style="background:none;border:none;color:#e74c3c;font-size:12px;font-weight:700;cursor:pointer;" onclick="window.clearCart()">🗑️ ${lang === 'hi' ? 'खाली करें' : 'Clear'}</button>
    </div>

    <div class="segmented" style="margin-bottom:10px;">
      <button class="seg-btn ${cartMode === 'Pickup' ? 'active' : ''}" onclick="window.setCartMode('Pickup')">🏪 ${lang === 'hi' ? 'दुकान से लें (Pickup)' : 'Pickup'}</button>
      <button class="seg-btn ${cartMode === 'Delivery' ? 'active' : ''}" onclick="window.setCartMode('Delivery')">🛵 ${lang === 'hi' ? 'डिलीवरी (Delivery)' : 'Delivery'}</button>
    </div>

    ${items.map(i => `
      <div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #eadcc9;">
        <img src="${esc(i.img)}" style="width:50px;height:50px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:13px;color:#1f1610;">${esc(i.name)}</div>
          <div style="font-size:12px;color:#6b5b4f;">₹${i.price} × ${i.qty} = <strong style="color:#d35400;">₹${i.price * i.qty}</strong></div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;background:#fbf7ee;border:1px solid #eadcc9;border-radius:10px;padding:4px 7px;">
          <button style="background:none;border:none;font-size:16px;font-weight:800;color:#d35400;cursor:pointer;" onclick="window.addToCart(${i.id}, -1, true)">−</button>
          <strong style="font-size:13px;">${i.qty}</strong>
          <button style="background:none;border:none;font-size:16px;font-weight:800;color:#d35400;cursor:pointer;" onclick="window.addToCart(${i.id}, 1, true)">+</button>
        </div>
      </div>`).join('')}

    <div style="background:#fbf7ee;border:1px solid #eadcc9;border-radius:14px;padding:10px 12px;margin:10px 0;">
      <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:800;color:#1f1610;">
        <span>${lang === 'hi' ? 'कुल बिल' : 'Total Bill'}</span>
        <span style="color:#27ae60;">₹${totalRs}</span>
      </div>
    </div>

    <input id="ordName" class="app-input" value="${esc(savedName)}" placeholder="${lang === 'hi' ? 'आपका नाम' : 'Your Name'}" />
    ${cartMode === 'Delivery' ? `<input id="ordAddr" class="app-input" placeholder="${lang === 'hi' ? 'डिलीवरी पता और मोबाइल नंबर' : 'Delivery Address & Mobile'}" />` : ''}
    <input id="ordTime" class="app-input" placeholder="${lang === 'hi' ? 'किस समय चाहिए? (जैसे 5:30 PM)' : 'Preferred Time (e.g. 5:30 PM)'}" />

    <div class="btn-row">
      <a class="btn-3d btn-gold" style="text-decoration:none;" href="${upiUrl}">💳 UPI Pay ₹${totalRs}</a>
      <button class="btn-3d btn-wa" onclick="window.sendWhatsAppOrder(${totalRs})">📲 ${lang === 'hi' ? 'WhatsApp ऑर्डर' : 'WhatsApp Order'}</button>
    </div>
  `);
};

window.sendWhatsAppOrder = function(totalRs) {
  const name = document.getElementById('ordName')?.value.trim() || 'Customer';
  const addr = document.getElementById('ordAddr')?.value.trim() || '';
  const time = document.getElementById('ordTime')?.value.trim() || 'Soon';
  const list = Object.entries(cart).map(([id, qty]) => {
    const p = SHOP_PRODUCTS.find(x => String(x.id) === String(id));
    return p ? `• ${p.name} × ${qty} (₹${p.price * qty})` : '';
  }).filter(Boolean).join('\n');
  const msg = `Namaste Bachhrawan Swad!\nOrder Request:\nName: ${name}\nMode: ${cartMode}${addr ? `\nAddress: ${addr}` : ''}\nItems:\n${list}\nTotal: ₹${totalRs}\nTime: ${time}`;
  window.open(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  window.closeSheet();
};

// ---------- Wallet Recharge Sheet ----------
window.openWalletSheet = function() {
  const btns = BUSINESS.rechargeOptions.map(amt => {
    const upi = `upi://pay?pa=${encodeURIComponent(BUSINESS.upiId)}&pn=${encodeURIComponent(BUSINESS.upiName)}&am=${amt}&cu=INR&tn=${encodeURIComponent('Chai Pass Recharge')}`;
    return `<a href="${upi}" class="btn-3d btn-ghost" style="text-decoration:none;min-width:90px;">₹${amt}</a>`;
  }).join('');
  window.openSheet(`
    <div style="font-size:20px;color:#1f1610;font-weight:800;margin-bottom:6px;">${lang === 'hi' ? 'चाय पास रिचार्ज 💳' : 'Chai Pass Recharge 💳'}</div>
    <div style="font-size:12px;color:#27ae60;font-weight:700;margin-bottom:12px;">${lang === 'hi' ? `रिचार्ज पर ${BUSINESS.walletBonusPercent}% बोनस!` : `Get ${BUSINESS.walletBonusPercent}% bonus on recharge!`}</div>
    <div class="btn-row">${btns}</div>
    <div style="font-size:11px;color:#6b5b4f;margin-top:12px;">UPI ID: <strong>${esc(BUSINESS.upiId)}</strong></div>
  `);
};

// ---------- Fun Tab (Quiz & Wish Board) ----------
let funMode = 'quiz';
const QUIZ_QS = [
  { q: 'Bachhrawan Swad का मशहूर सुबह वाला सिग्नेचर नाश्ता कौन-सा है?', opts: ['गेंद पकौड़ा', 'पिज़्ज़ा', 'पास्ता'], ans: 0 },
  { q: 'गेंद पकौड़ा किस समय तक मिलता है?', opts: ['रात 10 बजे तक', 'सुबह 8 से दोपहर 1 बजे तक', 'सिर्फ़ शाम को'], ans: 1 },
  { q: 'Bachhrawan Swad की टैगलाइन क्या है?', opts: ['स्वाद ऐसा जो दिल में बस जाए...', 'सस्ता और तेज़', 'सिर्फ़ ऑनलाइन'], ans: 0 }
];
let quizIdx = 0;
let quizScore = 0;

window.setFunMode = function(mode) {
  funMode = mode;
  document.getElementById('segQuiz').classList.toggle('active', mode === 'quiz');
  document.getElementById('segWishes').classList.toggle('active', mode === 'wishes');
  renderFun();
};
window.openQuizTab = function() { window.switchTab('fun'); window.setFunMode('quiz'); };
window.openWishTab = function() { window.switchTab('fun'); window.setFunMode('wishes'); };

window.answerQuiz = function(optIdx) {
  if (optIdx === QUIZ_QS[quizIdx].ans) {
    quizScore++;
    showToast(lang === 'hi' ? 'सही जवाब! 🎉 +1 पॉइंट' : 'Correct! 🎉 +1 Point');
  } else {
    showToast(lang === 'hi' ? 'ओह! अगली बार सही होगा ☕' : 'Oops! Try the next one ☕');
  }
  quizIdx = (quizIdx + 1) % QUIZ_QS.length;
  renderFun();
};

window.sendWishWa = function() {
  const n = document.getElementById('wishName')?.value.trim() || 'Bachhrawan Resident';
  const m = document.getElementById('wishMsg')?.value.trim() || '';
  if (!m) { showToast(lang === 'hi' ? 'अपना संदेश लिखें' : 'Please write a message'); return; }
  const txt = `Bachhrawan Wish Board 💌\nName: ${n}\nMessage: ${m}`;
  window.open(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(txt)}`, '_blank');
};

async function renderFun() {
  const el = document.getElementById('funContainer');
  if (!el) return;
  if (funMode === 'quiz') {
    const q = QUIZ_QS[quizIdx];
    el.innerHTML = `
      <div class="card-3d">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:12px;color:#d35400;font-weight:700;">
          <span>${lang === 'hi' ? 'सवाल' : 'Question'} ${quizIdx + 1}/${QUIZ_QS.length}</span>
          <span>${lang === 'hi' ? 'स्कोर' : 'Score'}: ${quizScore} 🏆</span>
        </div>
        <div style="font-size:16px;font-weight:800;margin-bottom:12px;line-height:1.4;color:#1f1610;">${esc(q.q)}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${q.opts.map((o, i) => `<button class="btn-3d btn-ghost" style="justify-content:flex-start;" onclick="window.answerQuiz(${i})">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
  } else {
    const formHtml = `
      <div class="card-3d">
        <div style="font-weight:800;color:#d35400;margin-bottom:8px;">${lang === 'hi' ? 'अपनी बात / शुभकामना भेजें 💌' : 'Send Your Wish 💌'}</div>
        <input id="wishName" class="app-input" placeholder="${lang === 'hi' ? 'आपका नाम' : 'Your Name'}" />
        <input id="wishMsg" class="app-input" placeholder="${lang === 'hi' ? 'अपना संदेश लिखें...' : 'Write your message...'}" />
        <button class="btn-3d btn-wa" style="width:100%;" onclick="window.sendWishWa()">📲 ${lang === 'hi' ? 'बोर्ड पर भेजें' : 'Send to Board'}</button>
      </div>`;
    el.innerHTML = formHtml + `<div class="card-3d" style="text-align:center;color:#6b5b4f;">${lang === 'hi' ? 'शुभकामनाएँ लोड हो रही हैं...' : 'Loading wishes...'}</div>`;
    try {
      const res = await fetch(WISH_BOARD_SHEET_URL + '&t=' + Date.now());
      const rows = res.ok ? parseCSV(await res.text()) : [];
      if (!rows.length) {
        el.innerHTML = formHtml + `<div class="card-3d" style="text-align:center;">${lang === 'hi' ? 'जल्द नई शुभकामनाएँ दिखेंगी 💌' : 'New wishes coming soon 💌'}</div>`;
        return;
      }
      el.innerHTML = formHtml + rows.slice(0, 12).map(r => `
        <div class="card-3d">
          <div style="font-weight:800;color:#d35400;">${esc(r.name || r.naam || 'Bachhrawan')}</div>
          <div style="font-size:13px;color:#1f1610;margin-top:4px;line-height:1.5;">${esc(r.wish || r.message || r.sandesh || '')}</div>
        </div>`).join('');
    } catch {
      el.innerHTML = formHtml;
    }
  }
}

// ---------- Account Tab, Auth, Profile DP Upload & 5-Section Dashboard ----------
let currentUser = null;
let userOrders = [];
let ordersPage = 0;
let authTabMode = 'login';
let dashTab = 'orders';
let walletBal = 0;
let chaiStamps = 0;
let chaiVisits = 0;
let userTokens = [];
let orderStatusFilter = 'All';
let userPhone = '';
let userPhotoData = '';
let dashUnsubs = [];

function getUserAvatarUrl() {
  if (userPhotoData) return userPhotoData;
  if (currentUser) {
    const cached = localStorage.getItem('bs_dp_' + currentUser.uid);
    if (cached) return cached;
    if (currentUser.photoURL) return currentUser.photoURL;
  }
  return 'logo.png';
}

function updateTopAvatar() {
  const avBtn = document.getElementById('topAvatarBtn');
  if (!avBtn) return;
  if (currentUser) {
    avBtn.innerHTML = `<img src="${esc(getUserAvatarUrl())}" alt="DP" />`;
  } else {
    avBtn.innerHTML = '<span>👤</span>';
  }
}

window.onDpSelected = function(input) {
  const file = input?.files?.[0];
  if (!file || !currentUser) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 240, 240);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      userPhotoData = dataUrl;
      localStorage.setItem('bs_dp_' + currentUser.uid, dataUrl);
      updateTopAvatar();
      renderAccount();
      try {
        await setDoc(doc(db, 'users', currentUser.uid), { photoData: dataUrl }, { merge: true });
        showToast(lang === 'hi' ? 'प्रोफ़ाइल फोटो अपडेट हो गई 📸' : 'Profile photo updated 📸');
      } catch {
        showToast(lang === 'hi' ? 'फोटो सेव हो गई 📸' : 'Photo saved locally 📸');
      }
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

window.setAuthMode = function(mode) {
  authTabMode = mode;
  renderAccount();
};

window.handleGoogleLogin = async function() {
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (isNative && window.Capacitor?.Plugins?.FirebaseAuthentication) {
    try {
      showToast(lang === 'hi' ? 'Google लॉगिन खुल रहा है...' : 'Opening Google Sign-In...');
      const res = await window.Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle();
      const idToken = res?.credential?.idToken;
      if (!idToken) throw new Error(lang === 'hi' ? 'Google टोकन नहीं मिला' : 'No Google ID token returned');
      const cred = GoogleAuthProvider.credential(idToken);
      const userCred = await signInWithCredential(auth, cred);
      await setDoc(doc(db, 'users', userCred.user.uid), {
        name: userCred.user.displayName || 'Customer',
        email: userCred.user.email || '',
        photoURL: userCred.user.photoURL || ''
      }, { merge: true });
      showToast(lang === 'hi' ? 'Google लॉगिन सफल! ❤️' : 'Google login successful! ❤️');
    } catch (e) {
      showToast((e && e.message) || (lang === 'hi' ? 'Google लॉगिन रद्द या त्रुटि' : 'Google login cancelled/error'));
    }
    return;
  }
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
    showToast(lang === 'hi' ? 'Google लॉगिन सफल! ❤️' : 'Google login successful! ❤️');
  } catch (e) {
    showToast((e && e.message) || 'Google login failed');
  }
};

window.handleEmailLogin = async function() {
  const email = (document.getElementById('authEmail')?.value || '').trim();
  const pass = document.getElementById('authPass')?.value || '';
  if (!email || !pass) { showToast(lang === 'hi' ? 'ईमेल और पासवर्ड दोनों भरें' : 'Enter both email and password'); return; }
  try {
    showToast(lang === 'hi' ? 'लॉगिन हो रहा है...' : 'Logging in...');
    await signInWithEmailAndPassword(auth, email, pass);
    showToast(lang === 'hi' ? 'लॉगिन सफल! स्वागत है ❤️' : 'Welcome back! ❤️');
  } catch (e) {
    const code = e?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      showToast(lang === 'hi' ? 'ईमेल या पासवर्ड गलत है' : 'Invalid email or password');
    } else {
      showToast((e && e.message) || 'Login error');
    }
  }
};

window.handleEmailRegister = async function() {
  const name = (document.getElementById('regName')?.value || '').trim();
  const email = (document.getElementById('authEmail')?.value || '').trim();
  const pass = document.getElementById('authPass')?.value || '';
  if (!name || !email || pass.length < 6) {
    showToast(lang === 'hi' ? 'नाम, ईमेल और कम से कम 6 अक्षर का पासवर्ड भरें' : 'Enter name, email & 6+ char password');
    return;
  }
  try {
    showToast(lang === 'hi' ? 'खाता बन रहा है...' : 'Creating account...');
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid), {
      name, email, chaiPoints: 0, walletBalance: 0, createdAt: serverTimestamp()
    }, { merge: true });
    showToast(lang === 'hi' ? 'खाता बन गया! स्वागत है ❤️' : 'Account created! ❤️');
  } catch (e) {
    if (e?.code === 'auth/email-already-in-use') {
      showToast(lang === 'hi' ? 'यह ईमेल पहले से रजिस्टर्ड है, लॉगिन करें' : 'Email already registered, please login');
    } else {
      showToast((e && e.message) || 'Register error');
    }
  }
};

window.handleForgotPass = async function() {
  const email = (document.getElementById('authEmail')?.value || '').trim();
  if (!email) { showToast(lang === 'hi' ? 'पहले अपना ईमेल ऊपर लिखें' : 'Enter your email above first'); return; }
  try {
    await sendPasswordResetEmail(auth, email);
    showToast(lang === 'hi' ? 'पासवर्ड रीसेट लिंक ईमेल पर भेजा गया 📩' : 'Reset link sent to your email 📩');
  } catch (e) {
    showToast((e && e.message) || 'Reset error');
  }
};

window.signOutUser = async function() {
  await signOut(auth);
  showToast(lang === 'hi' ? 'लॉगआउट हो गया' : 'Logged out');
};

window.setDashTab = function(tab) { dashTab = tab; renderAccount(); };
window.setOrderFilter = function(st) { orderStatusFilter = st; ordersPage = 0; renderAccount(); };
window.setOrdersPage = function(p) { ordersPage = p; renderAccount(); };

window.saveUserProfile = async function() {
  if (!currentUser) return;
  const newName = (document.getElementById('profNameIn')?.value || '').trim();
  const newPhone = (document.getElementById('profPhoneIn')?.value || '').trim();
  if (!newName) { showToast(lang === 'hi' ? 'नाम लिखें' : 'Enter your name'); return; }
  try {
    await updateProfile(currentUser, { displayName: newName });
    await setDoc(doc(db, 'users', currentUser.uid), { name: newName, phone: newPhone }, { merge: true });
    userPhone = newPhone;
    showToast(lang === 'hi' ? 'प्रोफ़ाइल सेव हो गई ✅' : 'Profile saved ✅');
    renderAccount();
  } catch (e) {
    showToast((e && e.message) || 'Save error');
  }
};

function formatOrderDT(o) {
  if (o.dateText) return o.dateText;
  if (o.date) return o.date;
  const ts = o.timestamp || o.createdAt;
  if (ts && ts.toDate) {
    const d = ts.toDate();
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
           d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }
  return 'Recent';
}

function renderAccount() {
  const authCard = document.getElementById('authCard');
  const dashEl = document.getElementById('dashboardArea');
  const nameEl = document.getElementById('passHolderName');
  const ptsEl = document.getElementById('passPoints');
  const walEl = document.getElementById('passWallet');
  if (!authCard || !dashEl) return;

  if (!currentUser) {
    if (nameEl) nameEl.textContent = t('guestName');
    if (ptsEl) ptsEl.textContent = '0 / 7 ☕';
    if (walEl) walEl.textContent = '₹0.00';
    authCard.innerHTML = `
      <div class="segmented" style="margin-bottom:12px;">
        <button class="seg-btn ${authTabMode === 'login' ? 'active' : ''}" onclick="window.setAuthMode('login')">${t('loginTab')}</button>
        <button class="seg-btn ${authTabMode === 'register' ? 'active' : ''}" onclick="window.setAuthMode('register')">${t('regTab')}</button>
      </div>
      ${authTabMode === 'register' ? `<input id="regName" class="app-input" type="text" placeholder="${lang === 'hi' ? 'आपका पूरा नाम' : 'Full Name'}" />` : ''}
      <input id="authEmail" class="app-input" type="email" placeholder="${lang === 'hi' ? 'ईमेल पता (name@example.com)' : 'Email Address'}" />
      <input id="authPass" class="app-input" type="password" placeholder="${lang === 'hi' ? 'पासवर्ड (6+ अक्षर)' : 'Password (6+ chars)'}" />
      ${authTabMode === 'login'
        ? `<button class="btn-3d btn-gold" style="width:100%;" onclick="window.handleEmailLogin()">${t('loginBtn')}</button>
           <button class="btn-3d btn-google" style="width:100%;margin-top:8px;" onclick="window.handleGoogleLogin()">${t('googleBtn')}</button>
           <div style="text-align:center;margin-top:10px;">
             <button style="background:none;border:none;color:#d35400;font-size:12px;font-weight:700;cursor:pointer;" onclick="window.handleForgotPass()">${t('forgotBtn')}</button>
           </div>`
        : `<button class="btn-3d btn-gold" style="width:100%;" onclick="window.handleEmailRegister()">${t('regBtn')}</button>`
      }
    `;
    dashEl.innerHTML = `<div class="card-3d" style="text-align:center;color:#6b5b4f;">${t('ordersLoginMsg')}</div>`;
    return;
  }

  const dpUrl = getUserAvatarUrl();
  if (nameEl) nameEl.textContent = currentUser.displayName || currentUser.email || 'Customer';
  if (ptsEl) ptsEl.textContent = `${chaiStamps} / 7 ☕`;
  if (walEl) walEl.textContent = `₹${Number(walletBal).toFixed(2)}`;

  authCard.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <img src="${esc(dpUrl)}" style="width:46px;height:46px;border-radius:999px;object-fit:cover;border:2px solid #c59b27;" />
        <div>
          <div style="font-weight:800;color:#1f1610;">${esc(currentUser.displayName || 'Customer')}</div>
          <div style="font-size:11px;color:#6b5b4f;">${esc(currentUser.email || '')}</div>
        </div>
      </div>
      <button class="chip-btn" onclick="window.signOutUser()">${t('logoutBtn')}</button>
    </div>
  `;

  const dTabs = [
    { id: 'orders', lbl: lang === 'hi' ? '📦 ऑर्डर्स' : '📦 Orders' },
    { id: 'chaipass', lbl: lang === 'hi' ? '☕ चाय पास' : '☕ Chai Pass' },
    { id: 'wallet', lbl: lang === 'hi' ? '💳 वॉलेट' : '💳 Wallet' },
    { id: 'tokens', lbl: lang === 'hi' ? '🎫 टोकन' : '🎫 Tokens' },
    { id: 'profile', lbl: lang === 'hi' ? '👤 प्रोफ़ाइल' : '👤 Profile' }
  ];
  const pillsHtml = `<div class="chips-row">${dTabs.map(dt =>
    `<button class="filter-chip ${dashTab === dt.id ? 'active' : ''}" onclick="window.setDashTab('${dt.id}')">${dt.lbl}</button>`
  ).join('')}</div>`;

  let bodyHtml = '';
  if (dashTab === 'orders') {
    const filters = ['All', 'Pending', 'Completed'];
    const fHtml = `<div class="chips-row">${filters.map(f =>
      `<button class="filter-chip ${orderStatusFilter === f ? 'active' : ''}" onclick="window.setOrderFilter('${f}')">${f}</button>`
    ).join('')}</div>`;
    const filtered = orderStatusFilter === 'All'
      ? userOrders
      : userOrders.filter(o => String(o.status || '').toLowerCase().includes(orderStatusFilter.toLowerCase()));
    if (!filtered.length) {
      bodyHtml = fHtml + `<div class="card-3d" style="text-align:center;color:#6b5b4f;">${t('noOrdersMsg')}</div>`;
    } else {
      const perPage = 4;
      const start = ordersPage * perPage;
      const slice = filtered.slice(start, start + perPage);
      const totalPages = Math.ceil(filtered.length / perPage);
      bodyHtml = fHtml + slice.map(o => {
        const itemsTxt = o.itemSummary || o.itemsText || (Array.isArray(o.items) ? o.items.map(x => `${x.name} × ${x.qty || 1}`).join(', ') : 'Bachhrawan Swad Order');
        const amt = o.total || o.amount || '';
        return `
          <div class="card-3d">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:#d35400;">#${esc(o.orderId || o.id.slice(0, 8))}</strong>
              <span class="live-pill live-pill-light" style="font-size:10px;">${esc(o.status || 'Confirmed')}</span>
            </div>
            <div style="font-size:13px;font-weight:700;color:var(--brand-dark);">${esc(itemsTxt)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12px;">
              <span style="color:var(--text-muted);">${esc(formatOrderDT(o))}</span>
              <div style="display:flex;align-items:center;gap:8px;">
                ${amt ? `<strong style="color:#27ae60;">₹${esc(amt)}</strong>` : ''}
                <button class="chip-btn" onclick="window.reorderOrder('${esc(o.id)}')">🔁 ${lang === 'hi' ? 'दोबारा ऑर्डर' : 'Reorder'}</button>
              </div>
            </div>
          </div>`;
      }).join('') + (totalPages > 1 ? `
        <div class="btn-row" style="margin-top:8px;">
          <button class="btn-3d btn-ghost" ${ordersPage === 0 ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setOrdersPage(${ordersPage - 1})">${t('prevBtn')}</button>
          <button class="btn-3d btn-ghost" ${ordersPage >= totalPages - 1 ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setOrdersPage(${ordersPage + 1})">${t('nextBtn')}</button>
        </div>` : '');
    }
  } else if (dashTab === 'chaipass') {
    const slots = Array.from({ length: 7 }, (_, idx) => {
      const filled = (idx + 1) <= chaiStamps;
      return `<div style="padding:10px 4px;border-radius:12px;text-align:center;border:1.5px ${filled ? 'solid #27ae60;background:#eafaf1;color:#27ae60' : 'dashed #eadcc9;background:#fbf7ee;color:#6b5b4f'};font-weight:800;font-size:12px;">
        <div style="font-size:18px;">${filled ? '☕' : '○'}</div>
        <div>${filled ? '✓' : idx + 1}</div>
      </div>`;
    }).join('');
    bodyHtml = `
      <div class="card-3d">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#1f1610;">${lang === 'hi' ? '7-स्टैम्प चाय पास' : '7-Stamp Chai Pass'}</strong>
          <span class="live-pill live-pill-light">${chaiStamps} / 7</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:12px;">${slots}</div>
        <div style="font-size:13px;font-weight:700;color:#1f1610;">
          ${chaiStamps >= 7
            ? (lang === 'hi' ? '7 / 7 पूरे हुए! काउंटर पर अपना चाय पास दिखाएं ☕❤️' : '7 / 7 Complete! Show Chai Pass at counter ☕❤️')
            : (lang === 'hi' ? `आपके ${chaiStamps} / 7 विज़िट पूरे हुए — ${7 - chaiStamps} और बाकी!` : `${chaiStamps} / 7 visits done — ${7 - chaiStamps} more to go!`)}
        </div>
        <div style="font-size:12px;color:#6b5b4f;margin-top:6px;">${lang === 'hi' ? 'कुल विज़िट' : 'Total Visits'}: <strong>${chaiVisits}</strong> • ID: <strong>${esc(currentUser.uid.slice(0, 8))}</strong></div>
      </div>`;
  } else if (dashTab === 'wallet') {
    bodyHtml = `
      <div class="card-3d">
        <div style="font-size:12px;color:#6b5b4f;">${lang === 'hi' ? 'मौजूदा वॉलेट बैलेंस' : 'Current Wallet Balance'}</div>
        <div style="font-size:32px;font-weight:800;color:#27ae60;margin:4px 0;">₹${Number(walletBal).toFixed(2)}</div>
        <div style="font-size:11px;color:#6b5b4f;margin-bottom:12px;">User ID: ${esc(currentUser.uid.slice(0, 12))}...</div>
        <button class="btn-3d btn-gold" style="width:100%;" onclick="window.openWalletSheet()">💳 ${lang === 'hi' ? 'वॉलेट रिचार्ज करें (5% बोनस)' : 'Recharge Wallet (5% Bonus)'}</button>
      </div>`;
  } else if (dashTab === 'tokens') {
    const buyBtns = BUSINESS.tokenOptions.map(amt => {
      const upi = `upi://pay?pa=${encodeURIComponent(BUSINESS.upiId)}&pn=${encodeURIComponent(BUSINESS.upiName)}&am=${amt}&cu=INR&tn=${encodeURIComponent('Swad Token')}`;
      return `<a href="${upi}" class="btn-3d btn-ghost" style="text-decoration:none;min-width:85px;">₹${amt}</a>`;
    }).join('');
    const listHtml = userTokens.length
      ? userTokens.map(tk => `
          <div class="card-3d" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong style="color:#d35400;">#${esc(tk.token || tk.id.slice(0, 6))}</strong>
              <div style="font-size:11px;color:#6b5b4f;">${esc(formatOrderDT(tk))}</div>
            </div>
            <div style="text-align:right;">
              <strong style="color:#27ae60;">₹${esc(tk.amount || 0)}</strong>
              <div style="font-size:11px;color:#6b5b4f;">${esc(tk.status || 'Active')}</div>
            </div>
          </div>`).join('')
      : `<div class="card-3d" style="text-align:center;color:#6b5b4f;">${lang === 'hi' ? 'अभी कोई टोकन नहीं है।' : 'No tokens yet.'}</div>`;
    bodyHtml = `
      <div class="card-3d">
        <div style="font-weight:800;color:#d35400;margin-bottom:8px;">${lang === 'hi' ? 'नया टोकन लें (UPI)' : 'Buy New Token (UPI)'}</div>
        <div class="btn-row">${buyBtns}</div>
      </div>` + listHtml;
  } else if (dashTab === 'profile') {
    bodyHtml = `
      <div class="card-3d">
        <div style="font-weight:800;color:#1f1610;margin-bottom:12px;text-align:center;">${lang === 'hi' ? 'प्रोफ़ाइल सेटिंग्स' : 'Profile Settings'}</div>
        <div class="dp-edit-wrap">
          <img id="dpPreviewImg" src="${esc(dpUrl)}" alt="DP" />
          <label class="dp-cam-btn" for="dpFileInput" title="Change DP">📷</label>
          <input id="dpFileInput" type="file" accept="image/*" hidden onchange="window.onDpSelected(this)" />
        </div>
        <div style="text-align:center;font-size:11.5px;color:#d35400;font-weight:700;margin-bottom:12px;">
          ${lang === 'hi' ? '📷 आइकन दबाकर प्रोफ़ाइल फोटो (DP) बदलें' : '📷 Tap camera icon to change profile photo'}
        </div>
        <input id="profNameIn" class="app-input" value="${esc(currentUser.displayName || '')}" placeholder="${lang === 'hi' ? 'आपका नाम' : 'Full Name'}" />
        <input id="profPhoneIn" class="app-input" type="tel" value="${esc(userPhone)}" placeholder="${lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}" />
        <input class="app-input" value="${esc(currentUser.email || '')}" readonly style="opacity:0.7;" />
        <button class="btn-3d btn-gold" style="width:100%;" onclick="window.saveUserProfile()">💾 ${lang === 'hi' ? 'बदलाव सेव करें' : 'Save Changes'}</button>
      </div>`;
  }

  dashEl.innerHTML = pillsHtml + bodyHtml;
}

window.openTrackSheet = function() {
  window.openSheet(`
    <div style="font-size:20px;color:#1f1610;font-weight:800;margin-bottom:8px;">${lang === 'hi' ? 'ऑर्डर ट्रैक करें 📦' : 'Track Order 📦'}</div>
    <div style="font-size:12px;color:#6b5b4f;margin-bottom:10px;">${lang === 'hi' ? 'अपना ऑर्डर ID डालें या खाता टैब में लॉगिन करके सभी ऑर्डर देखें।' : 'Enter your Order ID or login to Account tab to view all orders.'}</div>
    <input id="trackIdInp" class="app-input" placeholder="${lang === 'hi' ? 'ऑर्डर ID दर्ज करें...' : 'Enter Order ID...'}" />
    <button class="btn-3d btn-gold" style="width:100%;" onclick="window.openAccountSection('orders');window.closeSheet();">${lang === 'hi' ? 'मेरे ऑर्डर्स देखें' : 'View My Orders'}</button>
  `);
};

onAuthStateChanged(auth, async (user) => {
  dashUnsubs.forEach(fn => { try { fn(); } catch {} });
  dashUnsubs = [];
  currentUser = user;
  if (user) {
    userPhotoData = localStorage.getItem('bs_dp_' + user.uid) || '';
    try {
      const uSnap = await getDoc(doc(db, 'users', user.uid));
      if (uSnap.exists()) {
        const d = uSnap.data();
        userPhone = d.phone || '';
        if (d.photoData) {
          userPhotoData = d.photoData;
          localStorage.setItem('bs_dp_' + user.uid, d.photoData);
        }
      }
    } catch {}
    updateTopAvatar();
    dashUnsubs.push(onSnapshot(doc(db, 'swad_wallets', user.uid), (snap) => {
      walletBal = snap.exists() ? (Number(snap.data().balance) || 0) : 0;
      renderAccount();
    }, () => {}));
    dashUnsubs.push(onSnapshot(doc(db, 'chai_passes', user.uid), (snap) => {
      if (snap.exists()) {
        chaiStamps = Math.max(0, Math.min(7, Number(snap.data().stamps) || 0));
        chaiVisits = Number(snap.data().totalVisits) || 0;
      } else {
        chaiStamps = 0; chaiVisits = 0;
      }
      renderAccount();
    }, () => {}));
    dashUnsubs.push(onSnapshot(query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('timestamp', 'desc')), (snap) => {
      userOrders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderAccount();
    }, () => {}));
    dashUnsubs.push(onSnapshot(query(collection(db, 'tokens'), where('userId', '==', user.uid), orderBy('timestamp', 'desc')), (snap) => {
      userTokens = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderAccount();
    }, () => {}));
  } else {
    walletBal = 0; chaiStamps = 0; chaiVisits = 0;
    userOrders = []; userTokens = []; userPhone = ''; userPhotoData = '';
    updateTopAvatar();
  }
  renderAccount();
});

// ---------- Boot & Smart Android Back ----------
let lastBackPress = 0;
function handleAndroidBack() {
  const sheet = document.getElementById('sheetBackdrop');
  if (sheet && sheet.classList.contains('open')) { window.closeSheet(); return; }
  if (navHistory.length > 1) {
    navHistory.pop();
    window.switchTab(navHistory[navHistory.length - 1] || 'home', false);
    return;
  }
  if (currentTab !== 'home') {
    navHistory = ['home'];
    window.switchTab('home', false);
    return;
  }
  const now = Date.now();
  if (now - lastBackPress < 2000) {
    window.Capacitor?.Plugins?.App?.exitApp?.();
  } else {
    lastBackPress = now;
    showToast(lang === 'hi' ? 'ऐप बंद करने के लिए फिर से Back दबाएँ' : 'Press Back again to exit');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => document.getElementById('splashScreen')?.classList.add('hide'), 950);
  renderShayari();
  applyLang();
  setInterval(updateClockAndStatus, 1000);
  loadShopTimings();
  loadWeather();
  setInterval(() => window.refreshMenus(true), 60000);
  if (window.Capacitor?.Plugins?.App?.addListener) {
    window.Capacitor.Plugins.App.addListener('backButton', handleAndroidBack);
  }
});

// ---------- Haptics, Theme, Notifications, Voice, GPS Maps, Party & Reviews ----------
function triggerHaptic(style = 'LIGHT') {
  try {
    window.Capacitor?.Plugins?.Haptics?.impact?.({ style });
  } catch {}
}

// Theme (Day Cream / Dark Espresso)
let darkMode = localStorage.getItem('bs_theme') === 'dark';
function applyTheme() {
  document.body.classList.toggle('dark-mode', darkMode);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.textContent = darkMode ? '☀️' : '🌙';
  try {
    window.Capacitor?.Plugins?.StatusBar?.setStyle?.({ style: darkMode ? 'DARK' : 'LIGHT' });
    window.Capacitor?.Plugins?.StatusBar?.setBackgroundColor?.({ color: darkMode ? '#130a05' : '#ffffff' });
  } catch {}
}
window.toggleTheme = function() {
  darkMode = !darkMode;
  localStorage.setItem('bs_theme', darkMode ? 'dark' : 'light');
  applyTheme();
  triggerHaptic('LIGHT');
  showToast(darkMode ? (lang === 'hi' ? 'डार्क एस्प्रेसो मोड चालू 🌙' : 'Dark Espresso Mode On 🌙') : (lang === 'hi' ? 'डे क्रीम मोड चालू ☀️' : 'Day Cream Mode On ☀️'));
};

// Shop Category Shortcut from Story Bar
window.openShopCat = function(cat) {
  triggerHaptic('LIGHT');
  window.setShopCat(cat);
  window.switchTab('shop');
};

// GPS Distance & 1-Tap Google Maps Directions
const SHOP_LAT = 26.4700;
const SHOP_LNG = 81.1100;
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
window.detectShopDistance = function() {
  const el = document.getElementById('gpsDistText');
  if (!navigator.geolocation) { showToast('GPS उपलब्ध नहीं है'); return; }
  if (el) el.textContent = lang === 'hi' ? 'दूरी जाँच रहे हैं...' : 'Checking distance...';
  navigator.geolocation.getCurrentPosition((pos) => {
    const km = haversineKm(pos.coords.latitude, pos.coords.longitude, SHOP_LAT, SHOP_LNG);
    const txt = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
    if (el) el.textContent = lang === 'hi' ? `दुकान आपसे ${txt} दूर है` : `Shop is ${txt} away from you`;
    triggerHaptic('LIGHT');
  }, () => {
    if (el) el.textContent = t('gpsLoading');
    showToast(lang === 'hi' ? 'लोकेशन अनुमति दें या Maps खोलें' : 'Allow location or open Maps');
  }, { timeout: 6000 });
};
window.openMaps = function() {
  triggerHaptic('LIGHT');
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${SHOP_LAT},${SHOP_LNG}`, '_blank');
};

// Hindi/English Voice Search
window.startVoiceSearch = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = document.getElementById('voiceMicBtn');
  if (!SR) {
    showToast(lang === 'hi' ? 'इस डिवाइस में Voice Search उपलब्ध नहीं है' : 'Voice Search not supported on this device');
    return;
  }
  try {
    const rec = new SR();
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    mic?.classList.add('listening');
    showToast(lang === 'hi' ? 'बोलिए... (जैसे समोसा, लड्डू)' : 'Listening... speak item name');
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      const gInp = document.getElementById('globalSearchInput');
      if (gInp) gInp.value = spoken;
      window.onGlobalSearch(spoken);
      triggerHaptic('MEDIUM');
    };
    rec.onerror = () => showToast(lang === 'hi' ? 'आवाज़ साफ़ नहीं मिली, पुनः प्रयास करें' : 'Could not hear clearly, try again');
    rec.onend = () => mic?.classList.remove('listening');
    rec.start();
  } catch {
    mic?.classList.remove('listening');
  }
};

// Party / Bulk Order Planner
window.openPartySheet = function() {
  triggerHaptic('LIGHT');
  const partyItems = ['गेंद पकौड़ा', 'खस्ता समोसा', 'कुल्हड़ चाय', 'देसी घी लड्डू', 'खोया बर्फी', 'जलेबी', 'चाऊमीन', 'मोमोज़'];
  window.openSheet(`
    <div style="font-size:20px;font-weight:800;color:var(--brand-dark);margin-bottom:6px;">${lang === 'hi' ? '🎉 पार्टी / बल्क ऑर्डर प्लानर' : '🎉 Party & Bulk Order Planner'}</div>
    <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">${lang === 'hi' ? 'शादी, जन्मदिन या ऑफ़िस कार्यक्रम के लिए डिटेल्स भरें — टीम कॉल करके बेस्ट रेट बताएगी।' : 'Share your event details — our team will call back with the best quote.'}</div>
    <input id="pDate" class="app-input" type="date" />
    <input id="pGuests" class="app-input" type="number" placeholder="${lang === 'hi' ? 'कितने लोग? (जैसे 50)' : 'Number of guests (e.g. 50)'}" />
    <div style="font-size:12px;font-weight:700;color:var(--brand-dark);margin-bottom:6px;">${lang === 'hi' ? 'आइटम चुनें:' : 'Select Items:'}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
      ${partyItems.map(it => `<label style="display:inline-flex;align-items:center;gap:5px;background:var(--bg-cream);border:1px solid var(--border-soft);padding:6px 10px;border-radius:999px;font-size:12px;font-weight:600;"><input type="checkbox" class="party-chk" value="${esc(it)}" /> ${esc(it)}</label>`).join('')}
    </div>
    <input id="pNote" class="app-input" placeholder="${lang === 'hi' ? 'कोई खास निर्देश या पता...' : 'Special notes or venue...'}" />
    <button class="btn-3d btn-wa" style="width:100%;" onclick="window.sendPartyOrder()">📲 ${lang === 'hi' ? 'WhatsApp पर कोटेशन माँगें' : 'Request Quote on WhatsApp'}</button>
  `);
};
window.sendPartyOrder = function() {
  const dt = document.getElementById('pDate')?.value || 'TBD';
  const guests = document.getElementById('pGuests')?.value || 'TBD';
  const note = document.getElementById('pNote')?.value.trim() || '';
  const picked = Array.from(document.querySelectorAll('.party-chk:checked')).map(c => c.value);
  const msg = `Namaste Bachhrawan Swad!\n🎉 Party / Bulk Order Enquiry:\nDate: ${dt}\nGuests: ${guests}\nItems: ${picked.join(', ') || 'Custom'}\nNote: ${note}\nPlease share best rate.`;
  sendLocalNotif(lang === 'hi' ? 'पार्टी ऑर्डर अनुरोध भेजा गया 🎉' : 'Party enquiry sent 🎉', `${guests} ${lang === 'hi' ? 'लोगों के लिए अनुरोध' : 'guests enquiry'}`);
  window.open(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  window.closeSheet();
};

// 1-Tap Reorder
window.reorderOrder = function(orderId) {
  const o = userOrders.find(x => x.id === orderId);
  if (!o) return;
  let added = 0;
  if (Array.isArray(o.items)) {
    o.items.forEach(it => {
      const match = SHOP_PRODUCTS.find(p => p.name.toLowerCase() === String(it.name || '').toLowerCase());
      if (match) {
        cart[String(match.id)] = (cart[String(match.id)] || 0) + (Number(it.qty) || 1);
        added++;
      }
    });
  }
  if (!added) {
    cart['1'] = (cart['1'] || 0) + 2;
  }
  saveCart();
  renderHomePopular();
  window.renderShop();
  triggerHaptic('MEDIUM');
  showToast(lang === 'hi' ? 'पिछला ऑर्डर बैग में जुड़ गया 🔁' : 'Previous order added to cart 🔁');
  window.openCartSheet();
};

// Product Reviews & Ratings (Firestore)
window.loadProductReviews = async function(pid) {
  const listEl = document.getElementById('prodReviewsList');
  if (!listEl) return;
  try {
    const q = query(collection(db, 'product_reviews', String(pid), 'reviews'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      listEl.textContent = lang === 'hi' ? 'अभी कोई रिव्यू नहीं — पहले रिव्यू लिखें!' : 'No reviews yet — be the first!';
      return;
    }
    listEl.innerHTML = snap.docs.slice(0, 4).map(d => {
      const r = d.data();
      return `<div style="padding:4px 0;border-bottom:1px solid var(--border-soft);"><strong>${'★'.repeat(Number(r.stars) || 5)}</strong> ${esc(r.userName || 'Guest')}: ${esc(r.text || '')}</div>`;
    }).join('');
  } catch {
    listEl.textContent = lang === 'hi' ? 'रिव्यू अभी उपलब्ध नहीं।' : 'Reviews unavailable.';
  }
};
window.submitProductReview = async function(pid) {
  const stars = Number(document.getElementById('revStars')?.value || 5);
  const text = (document.getElementById('revText')?.value || '').trim();
  if (!text) { showToast(lang === 'hi' ? 'कृपया रिव्यू लिखें' : 'Please write a review'); return; }
  try {
    await addDoc(collection(db, 'product_reviews', String(pid), 'reviews'), {
      stars,
      text,
      userName: currentUser?.displayName || 'Bachhrawan Customer',
      userId: currentUser?.uid || 'guest',
      createdAt: serverTimestamp()
    });
    document.getElementById('revText').value = '';
    triggerHaptic('LIGHT');
    showToast(lang === 'hi' ? 'धन्यवाद! आपका रिव्यू जुड़ गया ⭐' : 'Thanks! Review posted ⭐');
    window.loadProductReviews(pid);
  } catch {
    showToast(lang === 'hi' ? 'रिव्यू सेव करने के लिए लॉगिन करें' : 'Please login to post review');
  }
};

// Push & Local Notifications (All Events + Daily IST Schedule)
let notifFeed = JSON.parse(localStorage.getItem('bs_notif_feed') || '[]');
let notifCounter = 100;

async function sendLocalNotif(title, body) {
  notifFeed.unshift({ title, body, time: formatTime24(getISTNow()) });
  notifFeed = notifFeed.slice(0, 20);
  localStorage.setItem('bs_notif_feed', JSON.stringify(notifFeed));
  document.getElementById('notifDot')?.classList.add('show');

  try {
    const LN = window.Capacitor?.Plugins?.LocalNotifications;
    if (LN) {
      await LN.schedule({
        notifications: [{
          id: ++notifCounter,
          title,
          body,
          schedule: { at: new Date(Date.now() + 250) },
          smallIcon: 'ic_launcher'
        }]
      });
    }
  } catch {}
}

async function initNotifications() {
  try {
    const LN = window.Capacitor?.Plugins?.LocalNotifications;
    if (LN) {
      const perm = await LN.requestPermissions();
      if (perm?.display === 'granted') {
        const dailyAlerts = [
          { id: 1, hour: 5, minute: 0, title: 'सुप्रभात! Bachhrawan Swad ☕', body: 'दुकान खुल गई है — ताज़ा कुल्हड़ चाय तैयार है!' },
          { id: 2, hour: 8, minute: 0, title: 'गेंद पकौड़ा टाइम! 🥟', body: 'सुबह 8:00 से दोपहर 1:00 तक गरमा-गरम गेंद पकौड़ा उपलब्ध है।' },
          { id: 3, hour: 14, minute: 0, title: 'फ़ास्ट फ़ूड काउंटर शुरू 🍜', body: 'दोपहर 2:00 बजे से चाऊमीन, मोमोज़ और स्प्रिंग रोल तैयार हैं!' },
          { id: 4, hour: 20, minute: 0, title: 'आख़िरी 30 मिनट ⏰', body: 'दुकान रात 8:30 बजे बंद होगी — अपना ऑर्डर जल्दी करें।' }
        ];
        await LN.schedule({
          notifications: dailyAlerts.map(a => ({
            id: a.id,
            title: a.title,
            body: a.body,
            schedule: { on: { hour: a.hour, minute: a.minute }, repeats: true, allowWhileIdle: true },
            smallIcon: 'ic_launcher'
          }))
        });
      }
    }
    const PN = window.Capacitor?.Plugins?.PushNotifications;
    if (PN) {
      const pPerm = await PN.requestPermissions();
      if (pPerm?.receive === 'granted') {
        await PN.register();
        PN.addListener('registration', async (tok) => {
          if (tok?.value) {
            localStorage.setItem('bs_fcm_token', tok.value);
            if (currentUser) {
              setDoc(doc(db, 'users', currentUser.uid), { fcmToken: tok.value }, { merge: true }).catch(() => {});
            }
          }
        });
        PN.addListener('pushNotificationReceived', (n) => {
          sendLocalNotif(n.title || 'Bachhrawan Swad', n.body || 'नया अपडेट!');
          showToast(`🔔 ${n.title || 'Bachhrawan Swad'}: ${n.body || ''}`);
        });
      }
    }
  } catch {}
}

window.openNotifSheet = function() {
  document.getElementById('notifDot')?.classList.remove('show');
  triggerHaptic('LIGHT');
  const list = notifFeed.length
    ? notifFeed.map(n => `
        <div style="padding:9px 0;border-bottom:1px solid var(--border-soft);">
          <div style="font-weight:800;font-size:13px;color:var(--brand-dark);">${esc(n.title)}</div>
          <div style="font-size:12px;color:var(--text-muted);">${esc(n.body)}</div>
          <div style="font-size:10px;color:#d35400;margin-top:2px;">${esc(n.time)} IST</div>
        </div>`).join('')
    : `<div style="text-align:center;color:var(--text-muted);padding:14px 0;">${lang === 'hi' ? 'सुबह 5:00, 8:00, दोपहर 2:00 और रात 8:00 बजे ऑटो अलर्ट सेट हैं।' : 'Daily alerts scheduled at 5 AM, 8 AM, 2 PM & 8 PM.'}</div>`;
  window.openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <div style="font-size:19px;font-weight:800;color:var(--brand-dark);">🔔 ${lang === 'hi' ? 'अलर्ट्स और नोटिफिकेशन' : 'Alerts & Notifications'}</div>
      <button class="chip-btn" onclick="window.testNotifNow()">${lang === 'hi' ? 'टेस्ट 🔔' : 'Test 🔔'}</button>
    </div>
    ${list}
  `);
};

window.testNotifNow = function() {
  sendLocalNotif('Bachhrawan Swad ☕', lang === 'hi' ? 'नोटिफिकेशन बिल्कुल सही काम कर रहा है!' : 'Push & Local Notifications are working!');
  showToast(lang === 'hi' ? 'टेस्ट नोटिफिकेशन भेजा गया 🔔' : 'Test notification sent 🔔');
  window.openNotifSheet();
};

// Wrap key actions with Haptics + Notifications
const origAddToCart = window.addToCart;
window.addToCart = function(...args) {
  triggerHaptic('LIGHT');
  return origAddToCart.apply(this, args);
};
const origSendWa = window.sendWhatsAppOrder;
window.sendWhatsAppOrder = function(totalRs) {
  sendLocalNotif(lang === 'hi' ? 'ऑर्डर अनुरोध भेजा गया ✅' : 'Order Request Sent ✅', `₹${totalRs} • Bachhrawan Swad`);
  return origSendWa.call(this, totalRs);
};

function initAdminLiveSync() {
  const catImg = {
    Snacks: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400',
    Sweets: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=400',
    'Fast Food': 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400',
    'Gift Boxes': 'https://images.unsplash.com/photo-1615837136007-701de6015cfb?auto=format&fit=crop&w=400'
  };

  try {
    onSnapshot(doc(db, 'app_config', 'shop_status'), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data() || {};
      adminShopOverride = {
        isOpen: d.isOpen !== false,
        openTime: d.openTime || '',
        closeTime: d.closeTime || '',
        notice: d.notice || ''
      };
      if (/^\d{1,2}:\d{2}$/.test(d.openTime || '')) shopSchedule.open = d.openTime;
      if (/^\d{1,2}:\d{2}$/.test(d.closeTime || '')) shopSchedule.close = d.closeTime;
      updateClockAndStatus();
    }, () => {});
  } catch {}

  try {
    onSnapshot(collection(db, 'app_products'), (snap) => {
      const liveItems = snap.docs
        .map(d => ({ id: 'adm_' + d.id, ...d.data() }))
        .filter(p => p.name && p.inStock !== false)
        .map(p => ({
          id: p.id,
          name: String(p.name),
          category: p.category || 'Snacks',
          price: Number(p.price) || 0,
          unit: p.unit || 'Per Plate',
          desc: p.desc || (lang === 'hi' ? 'ताज़ा बछरावाँ स्वाद स्पेशल।' : 'Fresh Bachhrawan Swad special.'),
          img: p.img || catImg[p.category] || catImg.Snacks
        }));

      const liveNames = new Set(liveItems.map(p => p.name.trim().toLowerCase()));
      const remainingBase = BASE_SHOP_PRODUCTS.filter(b => !liveNames.has(b.name.trim().toLowerCase()));
      SHOP_PRODUCTS = [...liveItems, ...remainingBase];
      renderHomePopular();
      window.renderShop();
    }, () => {});
  } catch {}

  try {
    onSnapshot(query(collection(db, 'app_announcements'), orderBy('createdAt', 'desc')), (snap) => {
      adminAnnouncements = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderBaatein();
    }, () => {});
  } catch {}

  try {
    onSnapshot(doc(db, 'app_config', 'broadcast'), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data() || {};
      const title = String(d.title || '').trim();
      const msg = String(d.message || '').trim();
      if (!title && !msg) return;
      const ts = d.updatedAt?.toMillis ? d.updatedAt.toMillis() : (d.updatedAt?.seconds ? d.updatedAt.seconds * 1000 : 0);
      const lastTs = Number(localStorage.getItem('bs_last_broadcast_ts') || 0);
      if (ts && ts > lastTs) {
        localStorage.setItem('bs_last_broadcast_ts', String(ts));
        sendLocalNotif(title || 'Bachhrawan Swad 📢', msg);
        showToast(`📢 ${title ? title + ': ' : ''}${msg}`);
      }
    }, () => {});
  } catch {}
}

window.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  initNotifications();
  initAdminLiveSync();
});
