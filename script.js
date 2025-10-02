async function loadCreators() {
  const res = await fetch('./creators.json');
  const creators = await res.json();
  const sel = document.getElementById('creatorSelect');
  sel.innerHTML = '';
  creators.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u;
    opt.textContent = '@' + u;
    opt.selected = true;
    sel.appendChild(opt);
  });
}

function selectedCreators() {
  const sel = document.getElementById('creatorSelect');
  return Array.from(sel.selectedOptions).map(o => o.value);
}

function setStatus(html) {
  const el = document.getElementById('status');
  el.innerHTML = html || '';
}

function cardSkeleton(username) {
  return `
  <div class="card">
    <div class="card-header">
      <div class="avatar"></div>
      <div>
        <div class="username">@${username}</div>
        <div class="muted">กำลังดึงคลิปล่าสุด…</div>
      </div>
      <div style="margin-left:auto" class="badge"><div class="spinner"></div> Loading</div>
    </div>
    <div class="card-body"></div>
  </div>`;
}

function renderError(username, msg) {
  const grid = document.getElementById('grid');
  const wrapper = document.createElement('div');
  wrapper.className = 'card';
  wrapper.innerHTML = `
    <div class="card-header">
      <div class="avatar"></div>
      <div>
        <div class="username">@${username}</div>
        <div class="muted">ดึงข้อมูลไม่สำเร็จ</div>
      </div>
    </div>
    <div class="card-body">
      <div class="alert">${msg}</div>
    </div>`;
  grid.appendChild(wrapper);
}

function renderEmbed(username, item) {
  const grid = document.getElementById('grid');
  const wrapper = document.createElement('div');
  wrapper.className = 'card';
  const desc = item.desc ? item.desc.replace(/</g,'&lt;').replace(/>/g,'&gt;') : '';
  wrapper.innerHTML = `
    <div class="card-header">
      <div class="avatar"></div>
      <div>
        <div class="username">@${username}</div>
        <div class="muted">โพสต์ล่าสุด</div>
      </div>
    </div>
    <div class="card-body">
      <blockquote class="tiktok-embed" cite="${item.video_url}" data-video-id="${item.video_id}" style="max-width: 100%; min-width: 240px;">
        <section>
          <a target="_blank" title="@${username}" href="https://www.tiktok.com/@${username}">@${username}</a>
          <p>${desc}</p>
        </section>
      </blockquote>
    </div>`;
  grid.appendChild(wrapper);
  // Re-run embed script for dynamically added elements
  if (window.tiktokEmbed && typeof window.tiktokEmbed.load === 'function') {
    window.tiktokEmbed.load();
  } else if (window.tiktok && typeof window.tiktok.load === 'function') {
    window.tiktok.load();
  } else {
    // fallback: re-inject script
    const s = document.createElement('script');
    s.src = 'https://www.tiktok.com/embed.js';
    document.body.appendChild(s);
  }
}

async function fetchLatest(username) {
  const url = `/.netlify/functions/feed?user=${encodeURIComponent(username)}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

async function load() {
  setStatus('');
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  const users = selectedCreators();
  if (users.length === 0) {
    setStatus('<div class="alert">กรุณาเลือกอย่างน้อย 1 บัญชี</div>');
    return;
  }
  users.forEach(u => {
    const div = document.createElement('div');
    div.innerHTML = cardSkeleton(u);
    grid.appendChild(div.firstElementChild);
  });
  // Fetch sequentially to avoid rate/anti-bot issues
  for (const u of users) {
    try {
      const data = await fetchLatest(u);
      renderEmbed(u, data);
    } catch (err) {
      renderError(u, err.message || 'unknown error');
    }
  }
}

document.getElementById('btnLoad').addEventListener('click', load);
document.getElementById('btnRefresh').addEventListener('click', load);

loadCreators().then(load).catch(e => setStatus('<div class="alert">'+e.message+'</div>'));