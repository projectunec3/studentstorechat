/* ========================================
   StudentBazarChat — app.js
   ======================================== */

// ── DATA ──────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'all',        label: 'Hamısı' },
  { id: 'elektronika',label: 'Elektronika' },
  { id: 'kitablar',   label: 'Kitablar' },
  { id: 'itmiş',      label: 'İtmiş Əşyalar' },
  { id: 'musiqi',     label: 'Musiqi Alətləri' },
  { id: 'vakansiya',  label: 'Vakansiyalar' },
  { id: 'geyim',      label: 'Geyim' },
  { id: 'diger',      label: 'Digər' },
];

const GROUPS = [
  { id: 'g1',  cat: 'elektronika', name: 'Elektronika',       emoji: '📱', members: 361 },
  { id: 'g2',  cat: 'kitablar',    name: 'Kitablar',          emoji: '📚', members: 388 },
  { id: 'g3',  cat: 'itmiş',       name: 'İtmiş Əşyalar',    emoji: '🔍', members: 593 },
  { id: 'g4',  cat: 'musiqi',      name: 'Musiqi Alətləri',   emoji: '🎸', members: 236 },
  { id: 'g5',  cat: 'vakansiya',   name: 'Vakansiyalar',      emoji: '💼', members: 716 },
  { id: 'g6',  cat: 'geyim',       name: 'Geyim',             emoji: '👗', members: 285 },
  { id: 'g7',  cat: 'diger',       name: 'Digər',             emoji: '🗂️', members: 227 },
];

// Demo seed messages
const SEED = {
  g1: [
    { id: 'm1', user: 'Könül',  text: 'iPhone 13 Pro, 256GB, mükəmməl vəziyyətdə satılır 💚', images: [], time: '09:30', date: 'Bu gün', mine: false },
    { id: 'm2', user: 'Rauf',   text: 'Samsung Galaxy S22+ var, mübadiləyə gedər?', images: [], time: '09:45', date: 'Bu gün', mine: false },
    { id: 'm3', user: 'Nihad',  text: 'Mənə münasib qiymətə PlayStation 4 lazımdır, kimdəsə varsa bildirsin 🎮', images: [], time: '10:14', date: 'Bu gün', mine: false },
    { id: 'm4', user: 'Elvin',  text: 'Məndə PS4 var, 1 ildir istifadə etmirəm. 2 controller ilə birlikdə satıram. 500 AZN.', images: [], time: '10:19', date: 'Bu gün', mine: false },
  ],
  g2: [
    { id: 'm5', user: 'Laman',  text: 'Kimə Tibb fakültəsi üçün dərsliklər lazımdırsa yazsın, xeyli kitabım var 📚', images: [], time: '08:00', date: 'Bu gün', mine: false },
    { id: 'm6', user: 'Sərxan', text: 'Anatomiya kitabı varmı?', images: [], time: '08:05', date: 'Bu gün', mine: false },
    { id: 'm7', user: 'Laman',  text: 'Bəli, Sinelnikov var, çox yaxşı vəziyyətdədir. 25 AZN.', images: [], time: '08:06', date: 'Bu gün', mine: false },
  ],
  g3: [
    { id: 'm8', user: 'Aytən',  text: 'BDU-da qara rəngli sumka itirmişəm, tayanın bildirin 🙏', images: [], time: '11:00', date: 'Bu gün', mine: false },
    { id: 'm9', user: 'Murad',  text: 'ADU-da AirPods itirmişəm, sol qulaqcıq. Tayanın mükafat verəcəm!', images: [], time: '11:20', date: 'Bu gün', mine: false },
  ],
  g4: [
    { id: 'm10', user: 'Tural', text: 'Akustik gitara satılır, yeni kimidir. 180 AZN 🎸', images: [], time: '14:00', date: 'Bu gün', mine: false },
    { id: 'm11', user: 'Leyla', text: 'Piano dərsləri verirəm, başlanğıc səviyyəsi üçün 🎹', images: [], time: '14:30', date: 'Bu gün', mine: false },
  ],
  g5: [
    { id: 'm12', user: 'Kamran', text: 'IT şirkəti Junior Python developer axtarır, əlaqə üçün yazın 💻', images: [], time: '10:00', date: 'Bu gün', mine: false },
    { id: 'm13', user: 'Günel',  text: 'Dizayn agentliyinə part-time SMM mütəxəssisi lazımdır 🎨', images: [], time: '10:45', date: 'Bu gün', mine: false },
  ],
};

// ── STATE ─────────────────────────────────────────────────────────────────────
let currentUser   = localStorage.getItem('sbc_user') || null;
let currentGroup  = null;
let currentCat    = 'all';
let pendingImages = [];   // { file, dataUrl }
let allMessages   = JSON.parse(localStorage.getItem('sbc_msgs') || '{}');
let lightboxImgs  = [];
let lightboxIdx   = 0;

// Seed initial messages if none stored
Object.keys(SEED).forEach(gid => {
  if (!allMessages[gid]) allMessages[gid] = SEED[gid];
});

// ── HELPERS ───────────────────────────────────────────────────────────────────
function saveMessages() {
  // Store only text + time + user + mine (not full base64 for perf)
  try { localStorage.setItem('sbc_msgs', JSON.stringify(allMessages)); } catch(e) {}
}

function formatTime(d = new Date()) {
  return d.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' });
}

function formatDateLabel(date) {
  const today = new Date();
  const d = new Date(date);
  if (d.toDateString() === today.toDateString()) return 'Bu gün';
  const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Dünən';
  return d.toLocaleDateString('az-AZ', { day: 'numeric', month: 'long' });
}

function uid() { return 'm' + Date.now() + Math.random().toString(36).slice(2,6); }

// ── RENDER: GROUP LIST ────────────────────────────────────────────────────────
function renderGroups(cat = 'all', search = '') {
  const list = document.getElementById('groupList');
  const filtered = GROUPS.filter(g => {
    const matchCat    = cat === 'all' || g.cat === cat;
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text3);font-size:13px;">Qrup tapılmadı</div>';
    return;
  }

  // Flat list — one group per category, no sub-headers needed
  let html = '';
  filtered.forEach(g => {
    const msgs    = allMessages[g.id] || [];
    const last    = msgs[msgs.length - 1];
    const preview = last ? (last.images?.length ? '📷 Şəkil' : last.text) : 'Hələ mesaj yoxdur';
    const isActive = currentGroup?.id === g.id;
    const count   = msgs.length;
    html += `
      <div class="group-item ${isActive ? 'active' : ''}" id="grp-${g.id}" data-gid="${g.id}">
        <div class="group-emoji">${g.emoji}</div>
        <div class="group-info">
          <div class="group-name">${g.name}</div>
          <div class="group-preview">${preview.substring(0,42)}${preview.length > 42 ? '…' : ''}</div>
        </div>
        ${count > 0 ? `<div class="group-badge">${count > 99 ? '99+' : count}</div>` : ''}
      </div>`;
  });

  list.innerHTML = html;

  // Click listeners
  list.querySelectorAll('.group-item').forEach(el => {
    el.addEventListener('click', () => {
      const group = GROUPS.find(g => g.id === el.dataset.gid);
      if (group) openGroup(group);
    });
  });
}

// ── OPEN GROUP / CHAT ─────────────────────────────────────────────────────────
function openGroup(group) {
  currentGroup = group;

  // Mobile: hide sidebar, show chat
  document.getElementById('sidebar').classList.remove('open');

  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('chatWindow').style.display    = 'flex';
  document.getElementById('chatWindow').style.flexDirection = 'column';

  // Update header
  document.getElementById('chatGroupIcon').textContent = group.emoji;
  document.getElementById('chatGroupName').textContent = group.name;
  document.getElementById('chatGroupMeta').textContent = `${group.members.toLocaleString()} üzv`;

  // Update active state in sidebar
  document.querySelectorAll('.group-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById(`grp-${group.id}`);
  if (el) el.classList.add('active');

  // Render messages
  renderMessages();
  scrollToBottom();

  // Mobile: show back button
  if (window.innerWidth <= 768) {
    document.getElementById('backBtn').style.display = 'flex';
  }
}

// ── RENDER: MESSAGES ──────────────────────────────────────────────────────────
function renderMessages(filter = '') {
  const container = document.getElementById('messagesContainer');
  const msgs = allMessages[currentGroup?.id] || [];

  if (msgs.length === 0) {
    container.innerHTML = `
      <div class="empty-msgs">
        <div class="empty-icon">💬</div>
        <p>Bu qrupda hələ mesaj yoxdur. İlk mesajı siz göndərin!</p>
      </div>`;
    return;
  }

  let filtered = filter
    ? msgs.filter(m => m.text?.toLowerCase().includes(filter.toLowerCase()))
    : msgs;

  let html = '';
  let lastDate = '';

  filtered.forEach(msg => {
    const msgDate = msg.date || 'Bu gün';
    if (msgDate !== lastDate) {
      html += `<div class="date-divider"><span>${msgDate}</span></div>`;
      lastDate = msgDate;
    }

    const highlight = filter && msg.text?.toLowerCase().includes(filter.toLowerCase()) ? 'highlight' : '';
    const ismine = msg.mine ? 'mine' : 'other';

    // Build image grid
    let imgHTML = '';
    if (msg.images && msg.images.length > 0) {
      const count  = msg.images.length;
      const cls    = count === 1 ? 'one' : count === 2 ? 'two' : 'many';
      const shown  = Math.min(count, 4);
      imgHTML = `<div class="msg-images ${cls}" data-msgid="${msg.id}">`;
      for (let i = 0; i < shown; i++) {
        const isLast = i === 3 && count > 4;
        imgHTML += `
          <div class="msg-img-wrap" data-imgidx="${i}" data-msgid="${msg.id}">
            <img src="${msg.images[i]}" alt="Şəkil ${i+1}" loading="lazy"/>
            ${isLast ? `<div class="img-more-overlay">+${count - 4}</div>` : ''}
          </div>`;
      }
      imgHTML += '</div>';
    }

    html += `
      <div class="msg-row ${ismine}" id="${msg.id}">
        ${!msg.mine ? `<div class="msg-sender">${msg.user}</div>` : ''}
        <div class="msg-bubble ${highlight}">
          ${imgHTML}
          ${msg.text ? `<div class="msg-text">${escapeHTML(msg.text)}</div>` : ''}
        </div>
        <div class="msg-time">${msg.time}</div>
      </div>`;
  });

  container.innerHTML = html;

  // Image click → lightbox
  container.querySelectorAll('.msg-img-wrap').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const msgId = wrap.dataset.msgid;
      const idx   = parseInt(wrap.dataset.imgidx);
      const msg   = (allMessages[currentGroup.id] || []).find(m => m.id === msgId);
      if (msg && msg.images.length) {
        openLightbox(msg.images, idx);
      }
    });
  });
}

function escapeHTML(str) {
  return str
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/\n/g,'<br>');
}

function scrollToBottom() {
  const c = document.getElementById('messagesContainer');
  requestAnimationFrame(() => { c.scrollTop = c.scrollHeight; });
}

// ── SEND MESSAGE ──────────────────────────────────────────────────────────────
function sendMessage() {
  if (!currentUser) { openLoginModal(); return; }

  const input = document.getElementById('messageInput');
  const text  = input.value.trim();
  const images = pendingImages.map(p => p.dataUrl);

  if (!text && images.length === 0) return;

  const msg = {
    id:     uid(),
    user:   currentUser,
    text:   text,
    images: images,
    time:   formatTime(),
    date:   'Bu gün',
    mine:   true,
  };

  if (!allMessages[currentGroup.id]) allMessages[currentGroup.id] = [];
  allMessages[currentGroup.id].push(msg);
  saveMessages();

  // Clear input
  input.value = '';
  input.style.height = 'auto';
  pendingImages = [];
  updatePreviewStrip();

  renderMessages();
  scrollToBottom();
  renderGroups(currentCat, document.getElementById('groupSearch').value);
}

// ── IMAGE UPLOAD ──────────────────────────────────────────────────────────────
document.getElementById('imageUpload').addEventListener('change', function() {
  const files = Array.from(this.files);
  if (!files.length) return;

  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      pendingImages.push({ file, dataUrl: e.target.result });
      updatePreviewStrip();
    };
    reader.readAsDataURL(file);
  });

  this.value = ''; // reset so same file can be re-selected
});

function updatePreviewStrip() {
  const strip   = document.getElementById('imagePreviewStrip');
  const preview = document.getElementById('previewImages');

  if (pendingImages.length === 0) {
    strip.style.display = 'none';
    preview.innerHTML = '';
    return;
  }

  strip.style.display = 'flex';
  preview.innerHTML = pendingImages.map((p, i) => `
    <div class="preview-item" id="prev-${i}">
      <img src="${p.dataUrl}" alt="Şəkil"/>
      <button class="preview-remove" data-idx="${i}" title="Sil">✕</button>
    </div>
  `).join('');

  preview.querySelectorAll('.preview-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      pendingImages.splice(idx, 1);
      updatePreviewStrip();
    });
  });
}

document.getElementById('clearAllImg').addEventListener('click', () => {
  pendingImages = [];
  updatePreviewStrip();
});

// ── LIGHTBOX ──────────────────────────────────────────────────────────────────
function openLightbox(images, startIdx = 0) {
  lightboxImgs = images;
  lightboxIdx  = startIdx;
  showLightboxImg();
  document.getElementById('lightbox').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function showLightboxImg() {
  document.getElementById('lightboxImg').src = lightboxImgs[lightboxIdx];
  document.getElementById('lightboxCounter').textContent = `${lightboxIdx + 1} / ${lightboxImgs.length}`;
  document.getElementById('lightboxPrev').style.display = lightboxImgs.length > 1 ? 'flex' : 'none';
  document.getElementById('lightboxNext').style.display = lightboxImgs.length > 1 ? 'flex' : 'none';
}

function closeLightbox() {
  document.getElementById('lightbox').style.display = 'none';
  document.body.style.overflow = '';
  lightboxImgs = [];
}

document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
document.getElementById('lightboxPrev').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx - 1 + lightboxImgs.length) % lightboxImgs.length;
  showLightboxImg();
});
document.getElementById('lightboxNext').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx + 1) % lightboxImgs.length;
  showLightboxImg();
});
document.getElementById('lightbox').addEventListener('click', e => {
  if (e.target === document.getElementById('lightbox')) closeLightbox();
});

// ── LOGIN MODAL ───────────────────────────────────────────────────────────────
function openLoginModal() {
  document.getElementById('loginModal').style.display = 'flex';
  setTimeout(() => document.getElementById('usernameInput').focus(), 100);
}

function closeLoginModal() {
  document.getElementById('loginModal').style.display = 'none';
}

function submitLogin() {
  const name = document.getElementById('usernameInput').value.trim();
  if (!name) { document.getElementById('usernameInput').style.borderColor = '#ef4444'; return; }
  currentUser = name;
  localStorage.setItem('sbc_user', name);
  closeLoginModal();
  updateUserUI();
}

function updateUserUI() {
  if (currentUser) {
    document.getElementById('userAvatar').style.display  = 'flex';
    document.getElementById('avatarLetter').textContent  = currentUser[0].toUpperCase();
    document.getElementById('loginBtn').textContent      = currentUser;
    document.getElementById('loginBtn').style.background = 'var(--bg3)';
    document.getElementById('loginBtn').style.border     = '1px solid var(--border)';
    document.getElementById('loginBtn').style.color      = 'var(--text2)';
  }
}

document.getElementById('loginBtn').addEventListener('click', openLoginModal);
document.getElementById('closeLoginModal').addEventListener('click', closeLoginModal);
document.getElementById('submitLogin').addEventListener('click', submitLogin);
document.getElementById('usernameInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') submitLogin();
  else document.getElementById('usernameInput').style.borderColor = '';
});
document.getElementById('loginModal').addEventListener('click', e => {
  if (e.target === document.getElementById('loginModal')) closeLoginModal();
});

// ── SEND BUTTON & ENTER KEY ───────────────────────────────────────────────────
document.getElementById('sendBtn').addEventListener('click', () => {
  if (!currentGroup) return;
  sendMessage();
});

document.getElementById('messageInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!currentGroup) return;
    sendMessage();
  }
});

// Auto-resize textarea
document.getElementById('messageInput').addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// ── CATEGORY BUTTONS ──────────────────────────────────────────────────────────
function selectCat(cat) {
  currentCat = cat;
  // Desktop nav
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  // Mobile nav
  document.querySelectorAll('.mcat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });

  if (cat !== 'all') {
    // Auto-open first group of that category on desktop
    const first = GROUPS.find(g => g.cat === cat);
    if (first && window.innerWidth > 768) openGroup(first);
    else if (window.innerWidth <= 768) {
      // On mobile show sidebar
      document.getElementById('sidebar').classList.add('open');
    }
  }

  renderGroups(cat, document.getElementById('groupSearch').value);
}

document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => selectCat(btn.dataset.cat));
});
document.querySelectorAll('.mcat-btn').forEach(btn => {
  btn.addEventListener('click', () => selectCat(btn.dataset.cat));
});

// Welcome category cards
document.querySelectorAll('.wcat').forEach(wc => {
  wc.addEventListener('click', () => selectCat(wc.dataset.cat));
});

// ── SEARCH GROUPS ─────────────────────────────────────────────────────────────
document.getElementById('groupSearch').addEventListener('input', function() {
  renderGroups(currentCat, this.value);
});

// ── MESSAGE SEARCH ────────────────────────────────────────────────────────────
document.getElementById('searchMsgBtn').addEventListener('click', () => {
  const bar = document.getElementById('msgSearchBar');
  bar.style.display = bar.style.display === 'none' ? 'flex' : 'none';
  if (bar.style.display === 'flex') document.getElementById('msgSearchInput').focus();
  else { document.getElementById('msgSearchInput').value = ''; renderMessages(); }
});

document.getElementById('closeMsgSearch').addEventListener('click', () => {
  document.getElementById('msgSearchBar').style.display = 'none';
  document.getElementById('msgSearchInput').value = '';
  renderMessages();
});

document.getElementById('msgSearchInput').addEventListener('input', function() {
  renderMessages(this.value);
});

// ── BACK BUTTON (MOBILE) ──────────────────────────────────────────────────────
document.getElementById('backBtn').addEventListener('click', () => {
  document.getElementById('welcomeScreen').style.display = 'flex';
  document.getElementById('chatWindow').style.display    = 'none';
  currentGroup = null;
  document.getElementById('sidebar').classList.add('open');
});

// ── KEYBOARD SHORTCUT ESC ─────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeLoginModal();
  }
});

// ── INIT ──────────────────────────────────────────────────────────────────────
function init() {
  renderGroups();
  updateUserUI();

  // Open login if no user
  if (!currentUser) {
    setTimeout(openLoginModal, 800);
  }

  // On desktop auto-open first group
  if (window.innerWidth > 768) {
    // keep welcome screen
  }
}

init();
