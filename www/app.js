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
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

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
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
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
window.switchTab = function(tab) {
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

window.openSheet = function(html) {
  document.getElementById('sheetContent').innerHTML = html;
  document.getElementById('sheetBackdrop').classList.add('open');
};

window.closeSheet = function() {
  document.getElementById('sheetBackdrop').classList.remove('open');
};

// ---------- Live Shop Timings & IST Clock ----------
let shopSchedule = { open: '05:00', close: '20:30', pakodaStart: '08:00', pakodaEnd: '13:00', fastFoodStart: '14:00', note: '' };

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
  const days = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const months = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const dateStr = `${days[ist.getDay()]}, ${ist.getDate()} ${months[ist.getMonth()]} ${ist.getFullYear()}`;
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

  const isOpen = nowMins >= openM && nowMins < closeM;
  const topDot = document.getElementById('topStatusDot');
  const topTxt = document.getElementById('topStatusText');
  const heroPill = document.getElementById('heroLivePill');
  const heroLbl = document.getElementById('heroOpenLabel');
  if (topDot) topDot.classList.toggle('closed', !isOpen);
  if (topTxt) topTxt.textContent = isOpen ? 'दुकान खुली है' : 'अभी बंद है';
  if (heroPill) heroPill.classList.toggle('closed', !isOpen);
  if (heroLbl) heroLbl.textContent = isOpen ? 'दुकान खुली है' : 'अभी बंद है';

  const tPak = document.getElementById('tPakodaStatus');
  if (tPak) {
    tPak.textContent = (nowMins >= pStartM && nowMins < pEndM) ? 'मिल रहा है ✅' : `${shopSchedule.pakodaStart}–${shopSchedule.pakodaEnd}`;
  }
  const tShop = document.getElementById('tShopRange');
  if (tShop) tShop.textContent = `${shopSchedule.open}–${shopSchedule.close}`;

  const cdLbl = document.getElementById('tCountdownLabel');
  const cdVal = document.getElementById('tCountdownVal');
  if (cdLbl && cdVal) {
    if (isOpen) {
      cdLbl.textContent = 'बंद होने में';
      cdVal.textContent = formatCountdown(closeM * 60 - nowSecs);
    } else {
      cdLbl.textContent = 'खुलने में';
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

// ---------- Weather (Open-Meteo Live for Bachhrawan) ----------
let weatherCache = null;
function wmoToInfo(code) {
  if (code === 0) return ['☀️', 'साफ़ आसमान'];
  if ([1, 2, 3].includes(code)) return ['⛅', 'हल्के बादल'];
  if ([45, 48].includes(code)) return ['🌫️', 'कोहरा / धुंध'];
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return ['🌧️', 'बारिश — चाय-पकौड़ा मौसम!'];
  if ([95, 96, 99].includes(code)) return ['⛈️', 'आंधी-तूफ़ान'];
  return ['🌤️', 'सुहावना मौसम'];
}

async function loadWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=26.47&longitude=81.11&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FKolkata&forecast_days=5';
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    weatherCache = data;
    const cur = data.current;
    const [ico, desc] = wmoToInfo(cur.weather_code);
    document.getElementById('wIcon').textContent = ico;
    document.getElementById('wTemp').textContent = `${Math.round(cur.temperature_2m)}°C`;
    document.getElementById('wDesc').textContent = `बछरावाँ • ${desc}`;
  } catch {
    document.getElementById('wDesc').textContent = 'बछरावाँ लाइव मौसम';
  }
}

window.openWeatherSheet = function() {
  if (!weatherCache) {
    showToast('मौसम डेटा लोड हो रहा है...');
    return;
  }
  const cur = weatherCache.current;
  const [ico, desc] = wmoToInfo(cur.weather_code);
  const daily = weatherCache.daily;
  let daysHtml = '';
  for (let i = 0; i < (daily.time || []).length; i++) {
    const [dIco] = wmoToInfo(daily.weather_code[i]);
    daysHtml += `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #ebdccb;">
        <span>${esc(daily.time[i])}</span>
        <span style="font-size:20px;">${dIco}</span>
        <span style="font-weight:700;color:#d35400;">${Math.round(daily.temperature_2m_min[i])}° / ${Math.round(daily.temperature_2m_max[i])}°C</span>
      </div>`;
  }
  window.openSheet(`
    <div style="text-align:center;margin-bottom:14px;">
      <div style="font-size:48px;">${ico}</div>
      <div class="display-font" style="font-size:26px;color:#231812;font-weight:800;">बछरावाँ लाइव मौसम</div>
      <div style="font-size:36px;font-weight:800;color:#d35400;">${Math.round(cur.temperature_2m)}°C</div>
      <div style="font-size:13px;color:#0369a1;font-weight:600;">${desc} • महसूस: ${Math.round(cur.apparent_temperature)}°C</div>
      <div style="display:flex;justify-content:center;gap:16px;margin-top:10px;font-size:12px;color:#6e5e54;">
        <span>💧 नमी: ${cur.relative_humidity_2m}%</span>
        <span>💨 हवा: ${cur.wind_speed_10m} km/h</span>
      </div>
    </div>
    <div class="card-3d" style="margin-bottom:0;">
      <div style="font-weight:800;color:#d35400;margin-bottom:6px;">आगामी 5 दिन</div>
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
function renderBaatein() {
  const row = document.getElementById('baateinRow');
  if (!row) return;
  row.innerHTML = `
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#d35400;font-weight:700;">📢 बछरावाँ की बातें</div>
      <div class="display-font" style="font-size:18px;margin:4px 0;color:#231812;">जल्द नई बातें आएंगी</div>
      <div style="font-size:12px;color:#6e5e54;line-height:1.45;">बछरावाँ के मेले, स्थानीय आयोजन और त्योहारों की ताज़ा जानकारी यहीं दिखेगी।</div>
    </div>
    <div class="card-3d h-card">
      <div style="font-size:11px;color:#27ae60;font-weight:700;">☕ सुबह की खासियत</div>
      <div class="display-font" style="font-size:18px;margin:4px 0;color:#231812;">सुबह 8 से 1 — गेंद पकौड़ा</div>
      <div style="font-size:12px;color:#6e5e54;line-height:1.45;">लालगंज रोड, बछरावाँ में हर सुबह ताज़ा कुल्हड़ चाय के साथ गरमा-गरम गेंद पकौड़ा।</div>
    </div>
  `;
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
  if (!force && liveMenuRows && dailyMenuRows) {
    renderMenuView();
    return;
  }
  const container = document.getElementById('menuContainer');
  if (container && !liveMenuRows) {
    container.innerHTML = '<div class="card-3d" style="text-align:center;color:#6e5e54;">Google Sheet से ताज़ा मेनू लोड हो रहा है...</div>';
  }
  try {
    const [r1, r2] = await Promise.all([
      fetch(SHEET_URL + '&t=' + Date.now()).then(r => r.ok ? r.text() : ''),
      fetch(DAILY_MENU_SHEET_URL + '&t=' + Date.now()).then(r => r.ok ? r.text() : '')
    ]);
    liveMenuRows = r1 ? parseCSV(r1) : [];
    dailyMenuRows = r2 ? parseCSV(r2) : [];
    const ist = getISTNow();
    document.getElementById('menuLastSync').textContent = `आख़िरी बार देखा: ${formatTime24(ist)} IST`;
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
      container.innerHTML = '<div class="card-3d" style="text-align:center;">अभी लाइव मेनू उपलब्ध नहीं है — कृपया दुकान पर कन्फ़र्म करें।</div>';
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
        time: [r['kab se'], r['kab tak'] || r['available till']].filter(Boolean).join(' – ') || 'आज',
        note: r.note || ''
      };
      if (st.includes('khatam') || st.includes('sold') || (tillM !== null && nowM > tillM)) {
        groups.ended.push(item);
      } else if (fromM !== null && nowM < fromM) {
        groups.upcoming.push(item);
      } else if (st.includes('ban')) {
        groups.making.push(item);
      } else {
        groups.available.push(item);
      }
    });
    const renderSec = (title, badge, list) => {
      if (!list.length) return '';
      return `
        <div class="card-3d">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="color:#d35400;font-size:15px;">${title}</strong>
            <span style="font-size:11px;padding:3px 9px;border-radius:999px;background:#fbf7ee;border:1px solid #ebdccb;color:#6e5e54;font-weight:700;">${badge} (${list.length})</span>
          </div>
          ${list.map(i => `
            <div style="padding:9px 0;border-top:1px solid #ebdccb;display:flex;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-weight:700;color:#231812;">${esc(i.name)}</div>
                ${i.note ? `<div style="font-size:11px;color:#6e5e54;">${esc(i.note)}</div>` : ''}
              </div>
              <div style="font-size:11px;color:#d35400;font-weight:700;white-space:nowrap;">${esc(i.time)}</div>
            </div>`).join('')}
        </div>`;
    };
    container.innerHTML =
      renderSec('🟢 अभी मिल रहा है', 'Available', groups.available) +
      renderSec('🔥 बन रहा है', 'Cooking', groups.making) +
      renderSec('⏳ आगे मिलेगा', 'Upcoming', groups.upcoming) +
      renderSec('🔴 खत्म / समय पूरा', 'Ended', groups.ended) ||
      '<div class="card-3d" style="text-align:center;">आज के लिए कोई आइटम नहीं मिला।</div>';
  } else {
    if (!dailyMenuRows || !dailyMenuRows.length) {
      container.innerHTML = '<div class="card-3d" style="text-align:center;">डेली स्पेशल मेनू लोड नहीं हो सका।</div>';
      return;
    }
    container.innerHTML = dailyMenuRows.map(r => `
      <div class="card-3d" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-weight:800;font-size:15px;color:#231812;">${esc(r.item || r.name || 'स्पेशल आइटम')}</div>
          <div style="font-size:12px;color:#6e5e54;">${esc(r.category || r.time || r.note || 'बछरावाँ स्पेशल')}</div>
        </div>
        <span class="live-pill live-pill-light" style="font-size:11px;">${esc(r.status || 'उपलब्ध')}</span>
      </div>`).join('');
  }
}

// ---------- Shop & Cart ----------
const SHOP_PRODUCTS = [
  { id: 'kulhad-chai', name: 'ताज़ा कुल्हड़ चाय', cat: 'चाय', emoji: '☕', time: 'सुबह 5:00 – रात 8:30' },
  { id: 'gend-pakoda', name: 'गेंद पकौड़ा (स्पेशल)', cat: 'नाश्ता', emoji: '🥟', time: 'सुबह 8:00 – दोपहर 1:00' },
  { id: 'samosa', name: 'खस्ता समोसा', cat: 'नाश्ता', emoji: '🔺', time: 'पूरे दिन' },
  { id: 'bread-pakoda', name: 'ब्रेड पकौड़ा', cat: 'नाश्ता', emoji: '🥪', time: 'सुबह और शाम' },
  { id: 'jalebi', name: 'गरमा-गरम जलेबी', cat: 'मिठाई', emoji: '🥨', time: 'ताज़ा' },
  { id: 'laddu', name: 'देसी घी लड्डू', cat: 'मिठाई', emoji: '🟡', time: 'ताज़ा पैक' },
  { id: 'barfi', name: 'खोया बर्फी', cat: 'मिठाई', emoji: '🍮', time: 'ताज़ा पैक' },
  { id: 'momos', name: 'वेज मोमोज़', cat: 'फ़ास्ट फ़ूड', emoji: '🥟', time: 'दोपहर 2:00 से' },
  { id: 'chowmein', name: 'देसी चाऊमीन', cat: 'फ़ास्ट फ़ूड', emoji: '🍜', time: 'दोपहर 2:00 से' },
  { id: 'spring-roll', name: 'क्रिस्पी स्प्रिंग रोल', cat: 'फ़ास्ट फ़ूड', emoji: '🌯', time: 'दोपहर 2:00 से' }
];
let activeCat = 'सभी';
let cart = JSON.parse(localStorage.getItem('bs_app_cart') || '{}');

function saveCart() {
  localStorage.setItem('bs_app_cart', JSON.stringify(cart));
  const totalQty = Object.values(cart).reduce((a, b) => a + b, 0);
  const badge = document.getElementById('bagDockBadge');
  const bar = document.getElementById('floatingBagBar');
  const sum = document.getElementById('bagSummaryText');
  if (badge) {
    badge.textContent = totalQty;
    badge.classList.toggle('show', totalQty > 0);
  }
  if (bar && sum) {
    sum.textContent = `🛍️ ${totalQty} आइटम बैग में`;
    bar.classList.toggle('show', totalQty > 0);
  }
}

window.setShopCat = function(cat) {
  activeCat = cat;
  window.renderShop();
};

window.addToCart = function(id, delta) {
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  saveCart();
  window.renderShop();
  if (delta > 0) showToast('बैग में जोड़ा गया ✅');
};

window.renderShop = function() {
  const cats = ['सभी', 'चाय', 'नाश्ता', 'मिठाई', 'फ़ास्ट फ़ूड'];
  const catsEl = document.getElementById('shopCats');
  if (catsEl) {
    catsEl.innerHTML = cats.map(c => `<button class="filter-chip ${activeCat === c ? 'active' : ''}" onclick="window.setShopCat('${c}')">${c}</button>`).join('');
  }
  const q = (document.getElementById('shopSearchInput')?.value || '').toLowerCase();
  const filtered = SHOP_PRODUCTS.filter(p => (activeCat === 'सभी' || p.cat === activeCat) && (!q || p.name.toLowerCase().includes(q)));
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  grid.innerHTML = filtered.map(p => {
    const qty = cart[p.id] || 0;
    return `
      <div class="card-3d product-card">
        <div>
          <div class="product-emoji">${p.emoji}</div>
          <div class="product-name" style="margin-top:8px;">${esc(p.name)}</div>
          <div class="product-meta">${esc(p.time)}</div>
        </div>
        ${qty === 0
          ? `<button class="btn-3d btn-gold" style="width:100%;padding:8px;font-size:12px;" onclick="window.addToCart('${p.id}', 1)">+ बैग में जोड़ें</button>`
          : `<div style="display:flex;align-items:center;justify-content:space-between;background:#fff3e6;border:1px solid #f5d0a9;border-radius:12px;padding:4px 8px;">
              <button class="chip-btn" style="padding:2px 9px;" onclick="window.addToCart('${p.id}', -1)">−</button>
              <strong style="color:#d35400;">${qty}</strong>
              <button class="chip-btn" style="padding:2px 9px;" onclick="window.addToCart('${p.id}', 1)">+</button>
            </div>`
        }
      </div>`;
  }).join('');
};

window.openCartSheet = function() {
  const items = Object.entries(cart).map(([id, qty]) => {
    const p = SHOP_PRODUCTS.find(x => x.id === id);
    return p ? { ...p, qty } : null;
  }).filter(Boolean);
  if (!items.length) {
    showToast('आपका बैग खाली है');
    return;
  }
  window.openSheet(`
    <div class="display-font" style="font-size:22px;color:#231812;font-weight:800;margin-bottom:10px;">आपका ऑर्डर बैग 🛍️</div>
    ${items.map(i => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #ebdccb;">
        <span>${i.emoji} ${esc(i.name)}</span>
        <strong style="color:#d35400;">× ${i.qty}</strong>
      </div>`).join('')}
    <div style="margin-top:12px;">
      <input id="ordName" class="app-input" placeholder="आपका नाम" />
      <input id="ordMode" class="app-input" placeholder="Pickup या Delivery (पता लिखें)" />
      <input id="ordTime" class="app-input" placeholder="किस समय चाहिए? (जैसे 5:30 PM)" />
      <div style="font-size:11px;color:#6e5e54;margin-bottom:10px;">नोट: रेट और उपलब्धता टीम के कन्फ़र्म करने पर पक्की होगी।</div>
      <button class="btn-3d btn-wa" style="width:100%;" onclick="window.sendWhatsAppOrder()">📲 WhatsApp पर ऑर्डर कन्फ़र्म करें</button>
    </div>
  `);
};

window.sendWhatsAppOrder = function() {
  const name = document.getElementById('ordName')?.value.trim() || 'ग्राहक';
  const mode = document.getElementById('ordMode')?.value.trim() || 'Pickup';
  const time = document.getElementById('ordTime')?.value.trim() || 'जल्द';
  const list = Object.entries(cart).map(([id, qty]) => {
    const p = SHOP_PRODUCTS.find(x => x.id === id);
    return p ? `• ${p.name} × ${qty}` : '';
  }).filter(Boolean).join('\n');
  const msg = `नमस्ते Bachhrawan Swad!\nमेरा ऑर्डर अनुरोध:\nनाम: ${name}\nआइटम:\n${list}\nतरीका/पता: ${mode}\nसमय: ${time}\n\nकृपया रेट और उपलब्धता कन्फ़र्म करें।`;
  window.open(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  window.closeSheet();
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
    showToast('सही जवाब! 🎉 +1 पॉइंट');
  } else {
    showToast('ओह! अगली बार सही होगा ☕');
  }
  quizIdx = (quizIdx + 1) % QUIZ_QS.length;
  renderFun();
};

async function renderFun() {
  const el = document.getElementById('funContainer');
  if (!el) return;
  if (funMode === 'quiz') {
    const q = QUIZ_QS[quizIdx];
    el.innerHTML = `
      <div class="card-3d">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:12px;color:#d35400;font-weight:700;">
          <span>सवाल ${quizIdx + 1}/${QUIZ_QS.length}</span>
          <span>स्कोर: ${quizScore} 🏆</span>
        </div>
        <div style="font-size:17px;font-weight:800;margin-bottom:14px;line-height:1.4;color:#231812;">${esc(q.q)}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${q.opts.map((o, i) => `<button class="btn-3d btn-ghost" style="justify-content:flex-start;" onclick="window.answerQuiz(${i})">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
  } else {
    el.innerHTML = '<div class="card-3d" style="text-align:center;color:#6e5e54;">बछरावाँ विश बोर्ड लोड हो रहा है...</div>';
    try {
      const res = await fetch(WISH_BOARD_SHEET_URL + '&t=' + Date.now());
      const rows = res.ok ? parseCSV(await res.text()) : [];
      if (!rows.length) {
        el.innerHTML = '<div class="card-3d" style="text-align:center;">जल्द नई शुभकामनाएँ दिखेंगी 💌</div>';
        return;
      }
      el.innerHTML = rows.slice(0, 12).map(r => `
        <div class="card-3d">
          <div style="font-weight:800;color:#d35400;">${esc(r.name || r.naam || 'बछरावाँवासी')}</div>
          <div style="font-size:13px;color:#231812;margin-top:4px;line-height:1.5;">${esc(r.wish || r.message || r.sandesh || '')}</div>
        </div>`).join('');
    } catch {
      el.innerHTML = '<div class="card-3d" style="text-align:center;">विश बोर्ड लोड नहीं हो सका।</div>';
    }
  }
}

// ---------- Account Tab (In-App Firebase Auth + Orders + Chai Pass) ----------
let currentUser = null;
let userOrders = [];
let ordersPage = 0;
let authTabMode = 'login';

window.setAuthMode = function(mode) {
  authTabMode = mode;
  renderAccount();
};

window.handleEmailLogin = async function() {
  const email = (document.getElementById('authEmail')?.value || '').trim();
  const pass = document.getElementById('authPass')?.value || '';
  if (!email || !pass) {
    showToast('ईमेल और पासवर्ड दोनों भरें');
    return;
  }
  try {
    showToast('लॉगिन हो रहा है...');
    await signInWithEmailAndPassword(auth, email, pass);
    showToast('लॉगिन सफल! स्वागत है ❤️');
  } catch (e) {
    const code = e?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      showToast('ईमेल या पासवर्ड गलत है');
    } else {
      showToast('लॉगिन त्रुटि: ' + (e.message || 'पुनः प्रयास करें'));
    }
  }
};

window.handleEmailRegister = async function() {
  const name = (document.getElementById('regName')?.value || '').trim();
  const email = (document.getElementById('authEmail')?.value || '').trim();
  const pass = document.getElementById('authPass')?.value || '';
  if (!name || !email || pass.length < 6) {
    showToast('नाम, ईमेल और कम से कम 6 अक्षर का पासवर्ड भरें');
    return;
  }
  try {
    showToast('खाता बन रहा है...');
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid), {
      name,
      email,
      chaiPoints: 0,
      walletBalance: 0,
      createdAt: serverTimestamp()
    }, { merge: true });
    showToast('खाता बन गया! स्वागत है ❤️');
  } catch (e) {
    if (e?.code === 'auth/email-already-in-use') {
      showToast('यह ईमेल पहले से रजिस्टर्ड है, लॉगिन करें');
    } else {
      showToast('रजिस्टर त्रुटि: ' + (e.message || 'पुनः प्रयास करें'));
    }
  }
};

window.handleForgotPass = async function() {
  const email = (document.getElementById('authEmail')?.value || '').trim();
  if (!email) {
    showToast('पहले अपना ईमेल ऊपर लिखें');
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showToast('पासवर्ड रीसेट लिंक ईमेल पर भेजा गया 📩');
  } catch (e) {
    showToast('लिंक भेजने में त्रुटि: ' + (e.message || ''));
  }
};

window.signOutUser = async function() {
  await signOut(auth);
  showToast('लॉगआउट हो गया');
};

window.setOrdersPage = function(p) {
  ordersPage = p;
  renderAccount();
};

function renderAccount() {
  const authCard = document.getElementById('authCard');
  const ordersEl = document.getElementById('ordersContainer');
  const nameEl = document.getElementById('passHolderName');
  const ptsEl = document.getElementById('passPoints');
  const walEl = document.getElementById('passWallet');
  const cntEl = document.getElementById('ordersCountLbl');
  if (!authCard || !ordersEl) return;

  if (!currentUser) {
    if (nameEl) nameEl.textContent = 'मेहमान ग्राहक';
    if (ptsEl) ptsEl.textContent = '0 ☕';
    if (walEl) walEl.textContent = '₹0';
    if (cntEl) cntEl.textContent = '0 ऑर्डर';
    authCard.innerHTML = `
      <div class="segmented" style="margin-bottom:12px;">
        <button class="seg-btn ${authTabMode === 'login' ? 'active' : ''}" onclick="window.setAuthMode('login')">लॉगिन करें</button>
        <button class="seg-btn ${authTabMode === 'register' ? 'active' : ''}" onclick="window.setAuthMode('register')">नया खाता बनाएँ</button>
      </div>
      ${authTabMode === 'register' ? '<input id="regName" class="app-input" type="text" placeholder="आपका पूरा नाम" />' : ''}
      <input id="authEmail" class="app-input" type="email" placeholder="ईमेल पता (name@example.com)" />
      <input id="authPass" class="app-input" type="password" placeholder="पासवर्ड (कम से कम 6 अक्षर)" />
      ${authTabMode === 'login'
        ? `<button class="btn-3d btn-gold" style="width:100%;" onclick="window.handleEmailLogin()">🔐 ऐप में लॉगिन करें</button>
           <div style="text-align:center;margin-top:10px;">
             <button style="background:none;border:none;color:#d35400;font-size:12px;font-weight:700;cursor:pointer;" onclick="window.handleForgotPass()">पासवर्ड भूल गए?</button>
           </div>`
        : `<button class="btn-3d btn-gold" style="width:100%;" onclick="window.handleEmailRegister()">✨ नया खाता बनाएँ</button>`
      }
    `;
    ordersEl.innerHTML = '<div class="card-3d" style="text-align:center;color:#6e5e54;">ऑर्डर देखने के लिए कृपया ऊपर लॉगिन करें।</div>';
    return;
  }

  if (nameEl) nameEl.textContent = currentUser.displayName || currentUser.email || 'ग्राहक';
  authCard.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <img src="${esc(currentUser.photoURL || 'logo.png')}" style="width:44px;height:44px;border-radius:999px;object-fit:cover;border:1.5px solid #c59b27;" />
        <div>
          <div style="font-weight:800;color:#231812;">${esc(currentUser.displayName || 'ग्राहक')}</div>
          <div style="font-size:11px;color:#6e5e54;">${esc(currentUser.email || '')}</div>
        </div>
      </div>
      <button class="chip-btn" onclick="window.signOutUser()">लॉगआउट</button>
    </div>
  `;

  if (cntEl) cntEl.textContent = `${userOrders.length} ऑर्डर`;
  if (!userOrders.length) {
    ordersEl.innerHTML = '<div class="card-3d" style="text-align:center;color:#6e5e54;">अभी तक कोई ऑर्डर नहीं मिला।</div>';
    return;
  }

  const perPage = 3;
  const start = ordersPage * perPage;
  const slice = userOrders.slice(start, start + perPage);
  const totalPages = Math.ceil(userOrders.length / perPage);

  ordersEl.innerHTML = slice.map(o => `
    <div class="card-3d">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
        <strong style="color:#d35400;">ऑर्डर #${esc(o.id.slice(0, 6))}</strong>
        <span class="live-pill live-pill-light" style="font-size:10px;">${esc(o.status || 'Confirmed')}</span>
      </div>
      <div style="font-size:13px;color:#231812;">${esc(o.itemSummary || o.itemsText || 'Bachhrawan Swad ऑर्डर')}</div>
      <div style="font-size:11px;color:#6e5e54;margin-top:4px;">${esc(o.dateText || '')}</div>
    </div>`).join('') + (totalPages > 1 ? `
    <div class="btn-row" style="margin-top:8px;">
      <button class="btn-3d btn-ghost" ${ordersPage === 0 ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setOrdersPage(${ordersPage - 1})">◀ पिछला</button>
      <button class="btn-3d btn-ghost" ${ordersPage >= totalPages - 1 ? 'disabled style="opacity:0.4;"' : ''} onclick="window.setOrdersPage(${ordersPage + 1})">अगला ▶</button>
    </div>` : '');
}

window.openTrackSheet = function() {
  window.openSheet(`
    <div class="display-font" style="font-size:22px;color:#231812;font-weight:800;margin-bottom:8px;">ऑर्डर ट्रैक करें 📦</div>
    <div style="font-size:12px;color:#6e5e54;margin-bottom:10px;">अपना ऑर्डर ID डालें या खाता टैब में लॉगिन करके सभी ऑर्डर देखें।</div>
    <input id="trackIdInp" class="app-input" placeholder="ऑर्डर ID दर्ज करें..." />
    <button class="btn-3d btn-gold" style="width:100%;" onclick="window.switchTab('account');window.closeSheet();">मेरे ऑर्डर्स देखें</button>
  `);
};

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  const avBtn = document.getElementById('topAvatarBtn');
  if (avBtn) {
    avBtn.innerHTML = user && user.photoURL
      ? `<img src="${esc(user.photoURL)}" alt="User" />`
      : '<span>👤</span>';
  }
  if (user) {
    try {
      const uDoc = await getDoc(doc(db, 'users', user.uid));
      if (uDoc.exists()) {
        const d = uDoc.data();
        const ptsEl = document.getElementById('passPoints');
        const walEl = document.getElementById('passWallet');
        if (ptsEl) ptsEl.textContent = `${d.chaiPoints || 0} ☕`;
        if (walEl) walEl.textContent = `₹${d.walletBalance || 0}`;
      }
      const q = query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      userOrders = snap.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));
    } catch {
      userOrders = [];
    }
  } else {
    userOrders = [];
  }
  renderAccount();
});

// ---------- Boot ----------
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => document.getElementById('splashScreen')?.classList.add('hide'), 1100);
  renderShayari();
  renderBaatein();
  saveCart();
  updateClockAndStatus();
  setInterval(updateClockAndStatus, 1000);
  loadShopTimings();
  loadWeather();
  setInterval(() => window.refreshMenus(true), 60000);
});
