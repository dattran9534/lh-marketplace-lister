/* LH Lister for iPhone. Reads and edits the same cars as the PC app through
 * your Supabase project. Anything that has to happen on Facebook (posting,
 * price changes on live listings, mark sold, delete) becomes a request that
 * your PC carries out the next time Edge is open. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get: async (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: async (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const S = { vehicles: [], fb: [], pcSeen: null, commands: [], filter: 'all', search: '', open: null };
  let cloud = null, uid = null;

  // ---------- config + sign in ----------
  function config() {
    const c = window.LH_CONFIG || {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('lhCfg') || '{}'); } catch (e) {}
    return { url: c.url || saved.url || '', key: c.key || saved.key || '' };
  }

  // iPhone Safari ignores the "no zoom" setting on its own, so block the gestures too.
  function lockZoom() {
    const stop = (e) => e.preventDefault();
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, stop, { passive: false }));
    // Two fingers on the screen = pinch: block it (one finger still scrolls).
    document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    // Double tap zoom is already off through touch-action in phone.css; quick repeated taps stay normal.
  }

  // iPhone Duo (and similar): the clock and Wi-Fi sit in a bubble over the top-right corner
  // instead of a status bar the page is told about. Detect it (no top safe area on a phone-size
  // touch screen in full-screen mode) and keep that corner clear.
  // Opens the post straight in the Facebook app. A web link opens iOS's in-app browser first,
  // which jumps to the Facebook app and leaves a blank white page behind.
  function openFacebook(id) {
    const url = `https://www.facebook.com/marketplace/item/${id}/`;
    const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
    if (!iOS) { window.open(url, '_blank'); return; }
    let left = false;
    const away = () => { if (document.hidden) left = true; };
    document.addEventListener('visibilitychange', away);
    location.href = `fb://marketplace_product_details?id=${id}`; // tested on Dat's iPhone Duo
    setTimeout(() => {
      document.removeEventListener('visibilitychange', away);
      // Never fall back to the web page on iPhone: that opens iOS's white in-app browser, which
      // jumps to the Facebook app and stays behind (and its X sits under the status bubble when folded).
      if (!left && !document.hidden) {
        navigator.clipboard && navigator.clipboard.writeText(url).catch(() => {});
        toast("Couldn't open the Facebook app. The link is copied: paste it in Safari.");
      }
    }, 2500);
  }

  function cornerStatus() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    const top = probe.offsetHeight;
    probe.remove();
    const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    const touch = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
    // iPhone Duo screens (outer 466 x 678, inner 626 x 890), in any orientation: the clock bubble
    // floats over the top-right corner even when iOS reports a little top space (sideways, unfolded).
    const [a, b] = [screen.width, screen.height].sort((x, y) => x - y);
    const duo = [[466, 678], [626, 890]].some(([w, h]) => Math.abs(a - w) <= 6 && Math.abs(b - h) <= 6);
    document.documentElement.classList.toggle('corner-status', touch && (standalone || /Duo/i.test(navigator.userAgent)) && (top < 20 || duo));
  }

  async function start() {
    cornerStatus();
    // Folding, unfolding and turning sideways settle a moment after the resize: check again then.
    const recheck = () => { cornerStatus(); setTimeout(cornerStatus, 250); setTimeout(cornerStatus, 800); };
    addEventListener('resize', recheck);
    addEventListener('orientationchange', recheck);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) recheck(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    lockZoom();
    const cfg = config();
    $('#setupFields').hidden = !!(cfg.url && cfg.key);
    if (cfg.url && cfg.key) {
      cloud = LHCloud({ url: cfg.url, key: cfg.key, store });
      const u = await cloud.user();
      if (u) return enter(u);
    }
    const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const fromHomeScreen = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    $('#homeScreenTip').hidden = !(iPhone && !fromHomeScreen);
    show('login');
  }

  async function signIn() {
    let cfg = config();
    if (!cfg.url || !cfg.key) {
      cfg = { url: $('#cfgUrl').value.trim(), key: $('#cfgKey').value.trim() };
      if (!cfg.url || !cfg.key) return msg('#loginMsg', 'Enter the project URL and publishable key.');
      localStorage.setItem('lhCfg', JSON.stringify(cfg));
    }
    cloud = LHCloud({ url: cfg.url, key: cfg.key, store });
    const btn = $('#signInBtn');
    btn.disabled = true;
    msg('#loginMsg', 'Signing in…');
    try {
      const s = await cloud.signIn($('#email').value.trim(), $('#password').value);
      try { localStorage.setItem('lhEmail', $('#email').value.trim()); } catch (e) {}
      $('#password').value = '';
      enter(s.user);
    } catch (e) {
      msg('#loginMsg', /confirm/i.test(e.message) ? 'Confirm your email first (check your inbox).' : e.message);
    } finally {
      btn.disabled = false;
    }
  }

  function enter(user) {
    uid = user.id;
    $('#whoAmI').textContent = `Signed in as ${user.email}`;
    show('main');
    load();
    loadSwitches();
    setInterval(() => { if (!document.hidden) { load(true); loadSwitches(); } }, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(true); });
  }

  function show(name) {
    if (name === 'login') {
      let lastEmail = '';
      try { lastEmail = localStorage.getItem('lhEmail') || ''; } catch (e) {}
      if (lastEmail && !$('#email').value) $('#email').value = lastEmail;
    }
    $('#login').hidden = name !== 'login';
    $('#main').hidden = name !== 'main';
  }
  const msg = (sel, t) => { $(sel).textContent = t; };
  let toastTimer;
  function toast(t) {
    const el = $('#toast');
    el.textContent = t;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('show'); toastTimer = setTimeout(() => (el.hidden = true), 250); }, 3200);
  }

  // ---------- sheets: slide up / down like iOS ----------
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function openS(id) {
    const el = $('#' + id);
    clearTimeout(el._hideT);
    if (!el.hidden && el.classList.contains('show')) return;
    el.hidden = false;
    el.getBoundingClientRect(); // start from the closed position
    requestAnimationFrame(() => el.classList.add('show'));
    swipeToClose(el, () => closeS(id));
  }
  function closeS(id, then) {
    const el = $('#' + id);
    if (el.hidden) { if (then) then(); return; }
    el.classList.remove('show');
    const card = el.firstElementChild;
    if (card) card.style.transform = '';
    clearTimeout(el._hideT);
    el._hideT = setTimeout(() => { el.hidden = true; if (then) then(); }, reduce() ? 0 : 280);
  }
  // Drag the card down from the top to close it (phone layout only).
  function swipeToClose(el, close) {
    const card = el.firstElementChild;
    if (!card || card._swipe) return;
    card._swipe = true;
    let y0 = null, dy = 0;
    card.addEventListener('touchstart', (e) => {
      const fromTop = e.touches[0].clientY - card.getBoundingClientRect().top;
      if (innerWidth >= 600 || card.scrollTop > 0 || fromTop > 70 || e.target.closest('textarea, input, select, .photos, .pe-grid, .g-list')) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0; card.style.transition = 'none';
    }, { passive: true });
    card.addEventListener('touchmove', (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) card.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    card.addEventListener('touchend', () => {
      if (y0 == null) return;
      card.style.transition = '';
      if (dy > 110) close(); else card.style.transform = '';
      y0 = null;
    });
  }

  // iOS-style action sheet: a list of choices that slides up from the bottom.
  function actionSheet(choices) {
    const list = $('#actList');
    list.innerHTML = '';
    choices.forEach(([label, fn, cls]) => {
      const b = document.createElement('button');
      b.className = 'act-btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.onclick = () => closeS('actSheet', fn);
      list.appendChild(b);
    });
    openS('actSheet');
  }

  // ---------- data ----------
  let loading = false;
  async function load(quiet) {
    if (loading) return;
    loading = true;
    try {
      const [veh, fb, cmds] = await Promise.all([
        cloud.db.select('vehicles', 'deleted=eq.false&order=updated_at.desc'),
        cloud.db.select('fb_state'),
        cloud.db.select('commands', 'order=created_at.desc&limit=40'),
      ]);
      S.vehicles = (veh || []).map((r) => r.data).filter((d) => d && d.fb);
      // A car that just went live on Facebook: say so.
      const nowPosted = S.vehicles.filter((v) => v.status === 'posted' && S.statusSeen && S.statusSeen[v.id] && S.statusSeen[v.id] !== 'posted');
      S.statusSeen = Object.fromEntries(S.vehicles.map((v) => [v.id, v.status]));
      if (nowPosted.length) postedBanner(nowPosted.map((v) => `${v.fb.year} ${v.fb.make} ${v.fb.model}`));
      S.fb = ((fb && fb[0] && fb[0].listings) || []).map((f) => (f.status ? f : { ...f, status: 'Active' }));
      S.pcSeen = fb && fb[0] && fb[0].pc_seen_at ? new Date(fb[0].pc_seen_at) : null;
      S.commands = cmds || [];
      render();
      if (S.commands.some(isPending)) fastPoll();
      if (S.open && !draft) renderSheet();
    } catch (e) {
      if (/sign in again/i.test(e.message)) { show('login'); msg('#loginMsg', e.message); }
      else if (!quiet) toast(e.message);
    } finally {
      loading = false;
    }
  }

  function postedBanner(names) {
    let b = document.getElementById('postedBanner');
    if (!b) { b = document.createElement('div'); b.id = 'postedBanner'; b.className = 'posted-banner'; document.body.appendChild(b); }
    b.innerHTML = '<i class="pb-ck">✓</i><p class="pb-text"><b>Posted complete</b><em class="pb-sub"></em></p>';
    b.querySelector('.pb-sub').textContent = `${names.join(', ')} ${names.length === 1 ? 'is' : 'are'} live on Facebook Marketplace.`;
    b.hidden = false;
    clearTimeout(b._h);
    b._h = setTimeout(() => (b.hidden = true), 7000);
    b.onclick = () => (b.hidden = true);
  }

  async function saveVehicle(v) {
    v.updatedAt = Date.now();
    await cloud.db.upsert('vehicles', [{ id: v.id, user_id: uid, data: v, updated_at: new Date().toISOString(), updated_by: 'phone', deleted: false }], 'user_id,id');
  }

  async function request(kind, payload, label) {
    await cloud.db.insert('commands', [{ user_id: uid, kind, payload }]);
    cloud.ping('cmd'); // wakes the PC right away instead of waiting for its next check
    toast(pcOnline() ? `${label}. Your PC is on it.` : `${label}. It will run when your PC has Edge open.`);
    await load(true);
    fastPoll();
  }
  let fastTimer;
  function fastPoll() {
    if (fastTimer) return; // already polling
    clearInterval(fastTimer);
    let n = 0;
    fastTimer = setInterval(() => { if (++n > 60 || !S.commands.some(isPending)) { clearInterval(fastTimer); fastTimer = null; } load(true); }, 3000);
  }
  const isPending = (c) => c.status === 'queued' || c.status === 'running';

  // ---------- matching cars to Facebook listings (same rules as the PC) ----------
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const RANK = { Active: 0, Pending: 1, Sold: 2 };
  const fbMatches = (v, f) => LHShared.sameCar(v, f);
  function items() {
    const fb = S.fb.map((f, i) => ({ ...f, key: 'fb' + i }));
    const used = new Set();
    const own = LHShared.livePairs(S.vehicles, S.fb);
    const theirs = new Map(S.vehicles.filter((v) => v.fbId).map((v) => [String(v.fbId), v.id]));
    const notOthers = (v, f) => !f.id || !theirs.has(String(f.id)) || theirs.get(String(f.id)) === v.id;
    const out = S.vehicles.map((v) => {
      // A car the app never sent to Facebook isn't an old sold listing with a similar name and price.
      const never = !v.postedAt && v.status !== 'posted' && v.status !== 'opened';
      let f = fb.filter((x) => !used.has(x.key) && (x.status === 'Sold' ? fbMatches(v, x) && notOthers(v, x) : own.has(v.id) && x.key === 'fb' + own.get(v.id)) && !(x.status === 'Sold' && never)).sort((a, b) => (RANK[a.status] ?? 3) - (RANK[b.status] ?? 3))[0] || null;
      if (!f || f.status === 'Sold') f = LHShared.justPosted(v) || f;
      if (f && f.key) used.add(f.key);
      return { v, f, key: v.id };
    });
    fb.filter((f) => !used.has(f.key)).forEach((f) => out.push({ v: null, f, key: 'fb:' + f.title + '|' + f.listedOn }));
    return out;
  }
  const statusOf = (it) => (it.f ? it.f.status : it.v && it.v.status === 'posted' ? 'Posted' : it.v && it.v.status === 'opened' ? 'Sent to Facebook' : 'Not posted');
  const titleOf = (it) => LHShared.unent(it.v ? `${it.v.fb.year} ${it.v.fb.make} ${it.v.fb.model}` : it.f.title);
  const priceOf = (it) => (it.f && it.f.price ? it.f.price : it.v ? it.v.fb.price : '');
  const money = (n) => (n ? '$' + Number(n).toLocaleString('en-US') : 'No price');
  const pcOnline = () => S.pcSeen && Date.now() - S.pcSeen.getTime() < 3 * 60 * 1000;
  const commandsFor = (it) => S.commands.filter((c) => (it.v && c.payload && c.payload.vehicleId === it.v.id) || (it.f && c.payload && c.payload.title === it.f.title && c.payload.listedOn === it.f.listedOn));

  // ---------- photos ----------
  const smallUrl = (u) => (/content\.homenetiol\.com\/.+\/0x0\//i.test(u || '') ? u.replace('/0x0/', '/640x480/') : u);
  const blobUrls = new Map();
  async function photoSrc(im) {
    if (im.cloud) {
      if (!blobUrls.has(im.cloud)) blobUrls.set(im.cloud, cloud.photos.download(im.cloud).then((b) => URL.createObjectURL(b)));
      return blobUrls.get(im.cloud);
    }
    return smallUrl(im.url || '');
  }
  function setImg(img, im) {
    if (!im) return;
    photoSrc(im).then((u) => { if (u) img.src = u; }).catch(() => {});
    // Hide the dealer banner: zoom the photo up from its bottom edge so the top
    // strip falls outside its frame (iPhone Safari can't crop with object-view-box).
    if (im.cropTop > 0 && im.cropTop < 0.4) {
      img.style.transformOrigin = '50% 100%';
      img.style.transform = `scale(${(1 / (1 - im.cropTop)).toFixed(4)})`;
    } else {
      img.style.transform = '';
    }
  }

  const STOCK = /stock_images|stockphoto|\/stock\//i;

  // Phone photos can be huge; shrink to 2048px JPEG before uploading.
  function shrink(file, maxSide = 2048) {
    return new Promise((resolve) => {
      const img = new Image();
      const u = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * scale);
        c.height = Math.round(img.naturalHeight * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => { URL.revokeObjectURL(u); resolve(b || file); }, 'image/jpeg', 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(u); resolve(file); };
      img.src = u;
    });
  }

  async function addPhotos(files) {
    const v = S.open && S.open.v;
    if (!v || !files.length) return;
    let n = 0;
    try {
      for (const f of files) {
        msg('#photoMsg', `Uploading ${++n} of ${files.length}…`);
        const blob = await shrink(f);
        const path = `${uid}/${v.id}/phone-${crypto.randomUUID()}.jpg`;
        await cloud.photos.upload(path, blob);
        v.images = v.images || [];
        v.images.push({ cloud: path, url: '', fallback: '', on: true, cropTop: 0, kind: '' });
      }
      const stock = (v.images || []).filter((i) => STOCK.test(i.url || ''));
      if (stock.length) {
        // Your photos replace the dealer's generic catalog picture; the PC re-reads colors from them.
        v.images = v.images.filter((i) => !STOCK.test(i.url || ''));
        v.stockOnly = false;
        await saveVehicle(v);
        if (v.raw && v.raw.sourceUrl) request('import', { url: v.raw.sourceUrl, title: `${v.fb.year} ${v.fb.make} ${v.fb.model}`, vehicleId: v.id }, 'Updating the car with your photos');
      } else {
        await saveVehicle(v);
      }
      msg('#photoMsg', `Added ${files.length} photo${files.length === 1 ? '' : 's'}. They'll show on the PC within a minute.`);
      renderSheet();
      render();
    } catch (e) {
      msg('#photoMsg', `Upload stopped: ${e.message}`);
    }
  }

  // ---------- render ----------
  // Cards are kept and updated in place (no rebuild), so nothing blinks on refresh.
  const cards = new Map(); // key -> { el, sig, imgKey }
  const imgKeyOf = (im) => (im ? im.cloud || im.local || im.url || '' : '');
  let lastStats = '';

  function render() {
    const pc = $('#pcStatus');
    pc.classList.toggle('on', !!pcOnline());
    const out = pcOnline() && S.fb.some((f) => f.pcSignedOut);
    pc.classList.toggle('out', out);
    $('.txt', pc).textContent = out ? 'Facebook signed out on your PC. Sign in there to keep posting and syncing.' : pcOnline() ? 'PC online' : S.pcSeen ? `PC offline since ${S.pcSeen.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : 'PC not connected yet';

    const all = items();
    const count = (fn) => all.filter(fn).length;
    const stats = [['Active', count((it) => it.f && it.f.status === 'Active')], ['Not posted', count((it) => it.v && !it.f && it.v.status !== 'posted')], ['Pending', count((it) => it.f && it.f.status === 'Pending')], ['Sold', count((it) => it.f && it.f.status === 'Sold')]];
    const statsSig = JSON.stringify(stats);
    if (statsSig !== lastStats) {
      lastStats = statsSig;
      const n = { all: all.length - stats[3][1], notposted: stats[1][1], Active: stats[0][1], Pending: stats[2][1], Sold: stats[3][1] };
      $$('#chips .chip').forEach((b) => { $('.n', b).textContent = n[b.dataset.f] || ''; });
      // Pending only shows up when a car is pending.
      const pend = $('#chips .chip[data-f="Pending"]');
      if (pend) pend.hidden = !n.Pending;
      if (!n.Pending && S.filter === 'Pending') { S.filter = 'all'; $$('#chips .chip').forEach((x) => x.classList.toggle('active', x.dataset.f === 'all')); }
    }

    const q = S.search.toLowerCase();
    const list = LHShared.sortItems(all.filter((it) => {
      const st = statusOf(it);
      if (S.filter === 'notposted' && (it.f || (it.v && it.v.status === 'posted'))) return false;
      if (['Active', 'Pending', 'Sold'].includes(S.filter) && st !== S.filter) return false;
      if (S.filter === 'all' && st === 'Sold') return false; // sold cars only under Sold
      return !q || titleOf(it).toLowerCase().includes(q);
    }), S.sort);
    const grid = $('#grid');
    $('#empty').hidden = list.length > 0;
    const keep = new Set();
    list.forEach((it, i) => {
      keep.add(it.key);
      const st = statusOf(it);
      const pending = commandsFor(it).find(isPending);
      const first = it.v ? (it.v.images || []).find((x) => x.on) || (it.v.images || [])[0] : null;
      const imgKey = first ? imgKeyOf(first) : (it.f && it.f.photo) || '';
      const perDay = (f) => (f.cpd != null && f.days >= 2 ? ` · ${f.cpd}/day${f.trend === 'up' ? ' ↑' : f.trend === 'down' ? ' ↓' : ''}${f.slow ? ' · Slow' : ''}` : '');
      const meta = [it.v && it.v.fb.mileage ? Number(it.v.fb.mileage).toLocaleString() + ' mi' : '', it.f && it.f.status !== 'Sold' ? `${it.f.clicks || 0} clicks${perDay(it.f)}` : '', it.f && it.f.status !== 'Sold' && it.f.renewedAt ? `Renewed ${new Date(it.f.renewedAt).getMonth() + 1}/${new Date(it.f.renewedAt).getDate()}` : '', it.v && it.v.dealerGone && it.f && it.f.status !== 'Sold' ? 'Not on dealer site' : ''].filter(Boolean).join(' · ');
      const busyTxt = pending ? (pending.status === 'running' ? 'PC is working…' : 'Waiting for PC') : '';
      const sig = JSON.stringify([st, busyTxt, titleOf(it), priceOf(it), meta]);
      let c = cards.get(it.key);
      if (!c) {
        const el = document.createElement('button');
        el.className = 'card';
        el.innerHTML = '<div class="img"><img alt="" loading="lazy"><span class="badge"></span><span class="busy" hidden></span></div><div class="info"><b class="t"></b><span class="p"></span><span class="m muted"></span></div>';
        el.onclick = () => openSheet(el.__it);
        if (S.open && el.__it && el.__it.key === S.open.key) el.classList.add('sel');
        c = { el, sig: '', imgKey: null };
        cards.set(it.key, c);
      }
      c.el.__it = it;
      if (c.imgKey !== imgKey) {
        c.imgKey = imgKey;
        const img = $('img', c.el);
        img.hidden = !imgKey;
        if (first) setImg(img, first); else if (it.f && it.f.photo) img.src = it.f.photo;
      }
      if (c.sig !== sig) {
        c.sig = sig;
        const b = $('.badge', c.el);
        b.textContent = st;
        b.className = `badge st-${norm(st)}`;
        const busy = $('.busy', c.el);
        busy.hidden = !busyTxt;
        busy.textContent = busyTxt;
        $('.t', c.el).textContent = titleOf(it);
        $('.p', c.el).textContent = money(priceOf(it));
        $('.m', c.el).textContent = meta;
      }
      if (grid.children[i] !== c.el) grid.insertBefore(c.el, grid.children[i] || null);
    });
    for (const [k, c] of cards) if (!keep.has(k)) { c.el.remove(); cards.delete(k); }
    renderStatus();
    renderActivity();
  }

  // Live status: what your PC is doing right now, step by step.
  let lastStatus = '';
  function renderStatus() {
    const now = Date.now();
    const live = S.commands.filter((c) => isPending(c) || (c.done_at && now - new Date(c.done_at).getTime() < 90000)).slice(0, 4);
    const sig = JSON.stringify(live.map((c) => [c.id, c.status, c.result]));
    if (sig === lastStatus) return;
    lastStatus = sig;
    const bar = $('#statusBar');
    bar.hidden = !live.length;
    bar.innerHTML = '';
    live.forEach((c) => {
      const row = document.createElement('div');
      row.className = 'srow st-' + c.status;
      const icon = c.status === 'done' ? '✓' : c.status === 'failed' ? '!' : '';
      row.innerHTML = `<span class="sicon">${icon || '<i class="spinner"></i>'}</span><span class="stext"><b></b><span></span></span>`;
      $('b', row).textContent = describeCmd(c);
      const mins = (now - new Date(c.created_at).getTime()) / 60000;
      const slow = isPending(c) && mins > 4 ? ' (taking longer than usual)' : '';
      $('.stext span', row).textContent = (c.status === 'queued' ? (pcOnline() ? 'Waiting for your PC…' : 'Waiting for your PC to come online (Edge open)') : c.result || STATUS_TXT[c.status]) + slow;
      const acts = document.createElement('span');
      acts.className = 'sacts';
      if (isPending(c)) acts.appendChild(cmdBtn('Cancel', () => cancelCmd(c)));
      if (c.status === 'failed' && !/^(Canceled|Tried again)$/.test(c.result || '')) acts.appendChild(cmdBtn('Try again', () => retryCmd(c)));
      if (acts.children.length) row.appendChild(acts);
      bar.appendChild(row);
    });
  }

  // Auto post / Auto renew, shared with the PC through your account.
  let switches = null;
  async function loadSwitches() {
    try {
      switches = (await cloud.account.get()) || { autoPost: false, autoRenew: false, at: 0 };
      $('#swAutoPost').checked = !!switches.autoPost;
      $('#swAutoRenew').checked = !!switches.autoRenew;
    } catch (e) {}
  }
  async function setSwitch(name, on, el) {
    if (name === 'autoPost' && on && !confirm('With Auto post on, a car you import publishes on Facebook right after it fills in, without you checking it first. It only publishes when every must-have field filled.\n\nTurn Auto post on?')) { el.checked = false; return; }
    el.disabled = true;
    try {
      const next = { autoPost: $('#swAutoPost').checked, autoRenew: $('#swAutoRenew').checked, at: Date.now() };
      switches = await cloud.account.set(next);
      const note = $('#switchNote');
      note.hidden = false;
      note.textContent = `${name === 'autoPost' ? 'Auto post' : 'Auto renew'} turned ${on ? 'on' : 'off'}. ${pcOnline() ? 'Your PC picks it up within a minute.' : 'Your PC picks it up next time Edge is open.'}`;
      setTimeout(() => (note.hidden = true), 6000);
    } catch (e) {
      el.checked = !on;
      toast(e.message);
    } finally {
      el.disabled = false;
    }
  }

  function cmdBtn(label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sbtn'; b.textContent = label;
    b.onclick = async () => { b.disabled = true; try { await fn(); } catch (e) { toast(e.message); } finally { b.disabled = false; } };
    return b;
  }
  async function cancelCmd(c) {
    await cloud.db.update('commands', { id: c.id }, { status: 'failed', result: 'Canceled', done_at: new Date().toISOString() });
    toast('Canceled');
    lastStatus = '';
    await load(true);
  }
  async function retryCmd(c) {
    await cloud.db.update('commands', { id: c.id }, { result: 'Tried again' });
    await request(c.kind, c.payload || {}, 'Trying again');
  }

  const STATUS_TXT = { queued: 'Waiting for PC', running: 'PC is working on it', done: 'Done', failed: 'Did not work' };
  function describeCmd(c) {
    const p = c.payload || {};
    const what = c.kind === 'price' ? `Price ${money(p.newPrice)}` : c.kind === 'action' ? ({ sold: 'Mark sold', pending: 'Mark pending', available: 'Mark available', delete: 'Delete' }[p.action] || p.action) : c.kind === 'photos' ? 'Update photos on Facebook' : c.kind === 'photosDesc' ? 'Update photos and description' : c.kind === 'post' ? 'Post to Facebook' : c.kind === 'import' ? 'Import car' : c.kind === 'sync' ? 'Sync with Facebook' : c.kind === 'renew' ? 'Renew listings' : c.kind === 'groups' ? 'List in groups' : c.kind === 'groupsAll' ? 'List all in groups' : c.kind === 'rewrite' ? (p.pushFb ? 'Rewrite description (and Facebook)' : 'Rewrite description') : c.kind === 'groupsCheck' ? 'Check groups' : c.kind === 'desc' ? 'Update description on Facebook' : c.kind === 'details' ? 'Update post on Facebook' : c.kind === 'relist' ? 'Re-list fresh' : c.kind === 'heroTest' ? 'New first photo' : c.kind === 'dealerPhotos' ? 'Use dealer website photos' : c.kind;
    return `${what}${p.title ? ' · ' + p.title : ''}`;
  }
  function cmdRow(c) {
    const d = document.createElement('div');
    d.className = 'req st-' + c.status;
    d.innerHTML = '<b></b><span></span>';
    $('b', d).textContent = describeCmd(c);
    $('span', d).textContent = STATUS_TXT[c.status] + (c.result ? ` · ${c.result}` : '');
    return d;
  }
  let lastActivity = '';
  function renderActivity() {
    const box = $('#activity');
    const recent = S.commands.slice(0, 6);
    const sig = JSON.stringify(recent.map((c) => [c.id, c.status, c.result]));
    if (sig === lastActivity) return;
    lastActivity = sig;
    box.innerHTML = '';
    $('#activityHead').hidden = box.hidden = !recent.length;
    recent.forEach((c) => box.appendChild(cmdRow(c)));
  }

  // ---------- car sheet ----------
  function openSheet(it) {
    closePhotoEditor();
    const same = S.open && S.open.key === it.key;
    sheetSig = '';
    S.open = it;
    openS('sheet');
    if (!same) { $('#sheet .sheet-card').scrollTop = 0; $$('#sheet details').forEach((d) => (d.open = false)); }
    document.body.classList.add('noscroll', 'detail-open');
    markOpenCard();
    $('#dPriceEdit').hidden = true;
    $('#dPriceBtn').hidden = false;
    msg('#photoMsg', '');
    renderSheet();
  }
  function closeSheet() {
    S.open = null;
    closeS('sheet');
    document.body.classList.remove('noscroll', 'detail-open');
    markOpenCard();
  }
  // Unfolded (wide screen): the open car stays highlighted in the list beside it.
  function markOpenCard() {
    document.querySelectorAll('#grid .card').forEach((c) => c.classList.toggle('sel', !!(S.open && c.__it && c.__it.key === S.open.key)));
  }

  let sheetSig = '';
  function renderSheet() {
    // Refresh the open item from the latest data.
    const fresh = items().find((x) => x.key === S.open.key) || S.open;
    S.open = fresh;
    // Nothing on this car changed (the regular refresh every few seconds): leave the page alone.
    const sig = JSON.stringify([fresh.key, fresh.v, fresh.f, commandsFor(fresh).slice(0, 4).map((c) => [c.id, c.status, c.result]), pcOnline()]);
    if (sig === sheetSig) return;
    sheetSig = sig;
    // Keep the part you're reading still while rows above it change (a new request line, say).
    const card = $('#sheet .sheet-card');
    // The rows below the request lines (groups, description, rewrite) are what you're reading when scrolled down.
    const cells = $('.cells');
    const anchor = cells && cells.getBoundingClientRect().top < card.getBoundingClientRect().bottom ? cells : null;
    const before = card.scrollTop > 0 && anchor ? anchor.getBoundingClientRect().top : null;
    try { drawSheet(fresh); } finally {
      if (before != null) { const d = anchor.getBoundingClientRect().top - before; if (d) card.scrollTop += d; }
    }
  }
  function drawSheet(fresh) {
    const { v, f } = fresh;
    $('#dTitle').textContent = titleOf(fresh);
    $('#dMeta').textContent = [statusOf(fresh), v && v.fb.mileage ? Number(v.fb.mileage).toLocaleString() + ' mi' : '', v && v.raw && v.raw.stock ? 'Stock ' + v.raw.stock : '', f && f.listedOn ? 'Listed ' + f.listedOn : '', f && f.status !== 'Sold' ? `${f.clicks || 0} clicks` + (f.cpd != null && f.days >= 2 ? ` (${f.cpd}/day${f.trend === 'up' ? ' ↑' : f.trend === 'down' ? ' ↓' : ''})` : '') : ''].filter(Boolean).join(' · ');
    $('#dPrice').textContent = money(priceOf(fresh));

    const ph = $('#dPhotos');
    const imgs = v ? (v.images || []).filter((i) => i.on) : [];
    const phSig = JSON.stringify([fresh.key, imgs.map(imgKeyOf), f && f.photo]);
    if (ph.dataset.sig !== phSig) {
    ph.dataset.sig = phSig;
    ph.innerHTML = '';
    if (imgs.length) imgs.forEach((im) => { const wrap = document.createElement('div'); wrap.className = 'ph-frame'; const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; setImg(img, im); wrap.appendChild(img); ph.appendChild(wrap); });
    else if (f && f.photo) { const wrap = document.createElement('div'); wrap.className = 'ph-frame'; const img = document.createElement('img'); img.src = f.photo; wrap.appendChild(img); ph.appendChild(wrap); }
    }
    const stockNow = v && imgs.length > 0 && imgs.every((i) => STOCK.test(i.url || ''));
    if (stockNow) msg('#photoMsg', "This is the dealer's generic catalog picture, not the actual car. Tap Add photos to use your own.");
    $('#dDescBox').hidden = !v;
    $('#dNotesBox').hidden = !v;
    if (v && document.activeElement !== $('#dNotes') && $('#dNotes').dataset.key !== v.id) { $('#dNotes').value = (v.raw && v.raw.highlights) || ''; $('#dNotes').dataset.key = v.id; $('#dCertified').checked = !!(v.raw && v.raw.willCertify === true); }
    const liveNow = !!(f && f.status !== 'Sold');
    $('#dNotesGo').textContent = liveNow ? 'Save, rewrite and update on Facebook' : 'Save and rewrite description';
    $('#dDescFb').hidden = !(v && liveNow);
    // Drafts can be edited here like on the PC; a live listing's price changes go through Facebook.
    renderDetails(v, !!v, !!(v && f && f.status !== 'Sold'));
    if (v && document.activeElement !== $('#dDesc')) $('#dDesc').value = v.fb.description || '';

    // A slow post: one-tap fixes. A car gone from the dealer site: offer Mark sold.
    const fx = $('#dFixes');
    fx.innerHTML = '';
    if (f && f.status === 'Active' && (f.slow || (v && v.dealerGone))) {
      const h = document.createElement('b');
      h.textContent = v && v.dealerGone ? 'Not on the dealer website anymore. Sold?' : `Slow: ${f.cpd}/day after ${f.days} days, fewer than your other cars. Try one:`;
      fx.appendChild(h);
      const row = document.createElement('div'); row.className = 'fix-row';
      const b = (t, fn) => { const x = document.createElement('button'); x.className = 'secondary'; x.textContent = t; x.onclick = fn; row.appendChild(x); };
      if (v && v.dealerGone) b('Mark sold', () => request('action', { title: f.title, price: f.price, action: 'sold' }, 'Mark sold requested'));
      else {
        if (v) b('New first photo', () => request('heroTest', { vehicleId: v.id, title: f.title }, 'New first photo requested'));
        if (v) b('Things to mention', () => { $('#dNotes').focus(); $('#dNotes').scrollIntoView({ block: 'center' }); });
        b('List in groups', () => openGroups({ title: f.title, price: f.price, already: postedGroups(fresh), unknown: !!(f.inGroups && !postedGroups(fresh).length) }));
        if (v && f.days >= 21 && !(v.relistedAt && Date.now() - v.relistedAt < 30 * 86400000)) b('Re-list fresh', () => { if (confirm('Take this post down and post the car again as new? Its saves and messages stay with the old post.')) request('relist', { vehicleId: v.id, title: f.title }, 'Re-list requested'); });
      }
      fx.appendChild(row);
    }
    fx.hidden = !fx.children.length;

    // Which groups this post is in.
    const dg = $('#dGroups');
    const gs = f ? postedGroups(fresh) : [];
    $('#dGroupsCell').hidden = !f || f.status === 'Sold';
    if (f && f.status !== 'Sold') {
      $('#dGroupsSum').textContent = gs.length ? `In ${gs.length}` : f.inGroups ? 'Yes' : 'None yet';
      dg.innerHTML = '';
      if (gs.length) { const ul = document.createElement('ul'); gs.forEach((g) => { const li = document.createElement('li'); li.textContent = g; ul.appendChild(li); }); dg.appendChild(ul); }
      else { const p = document.createElement('p'); p.className = 'muted small'; p.textContent = f.inGroups ? 'In some groups. Tap Check to see which.' : 'Not in any groups yet.'; dg.appendChild(p); }
      const row = document.createElement('div'); row.className = 'btn-row';
      const add = document.createElement('button'); add.className = 'secondary'; add.textContent = 'List in groups';
      add.onclick = () => openGroups({ title: f.title, price: f.price, already: postedGroups(fresh), unknown: !!(f.inGroups && !postedGroups(fresh).length) });
      const chk = document.createElement('button'); chk.className = 'secondary'; chk.textContent = 'Check';
      chk.onclick = () => request('groupsCheck', { title: f.title, price: f.price }, 'Group check requested');
      if (f.status === 'Active') row.appendChild(add);
      row.appendChild(chk);
      dg.appendChild(row);
    }
    const acts = $('#dActions');
    acts.innerHTML = '';
    const busy = commandsFor(fresh).some(isPending);
    const mk = (label, cls, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.onclick = fn; if (busy && label !== 'Open on Facebook' && label !== 'More') b.disabled = true; return b; };
    const main = [], row = [], more = [];
    const base = f ? { title: f.title, price: f.price, listedOn: f.listedOn, vehicleId: v ? v.id : '' } : null;
    const postIt = async () => {
      if (detailsDirty && confirm('Save your changes to the details first?')) await saveDetails();
      closeSheet();
      await request('post', { vehicleId: v.id, title: titleOf(fresh) }, 'Posting requested');
    };
    const sold = () => request('action', { ...base, action: 'sold' }, 'Mark sold requested');
    const openFb = () => openFacebook(f.id);
    if (v && !f && v.status !== 'posted') main.push(['Post to Facebook', postIt]);
    else if (f && f.id && f.status !== 'Sold') main.push(['Open on Facebook', openFb]);
    if (f && (f.status === 'Active' || f.status === 'Pending')) row.push(['Mark sold', () => { if (confirm(`Mark "${f.title}" as sold?`)) sold(); }]);
    if (f && f.status === 'Active') row.push(['Groups', () => openGroups({ title: f.title, price: f.price, already: postedGroups(fresh), unknown: !!(f.inGroups && !postedGroups(fresh).length) })]);
    if (f && f.status === 'Sold') row.push(['Mark available', () => request('action', { ...base, action: 'available' }, 'Mark available requested')]);
    if (f && f.status === 'Pending') more.push(['Mark available', () => request('action', { ...base, action: 'available' }, 'Mark available requested')]);
    if (f && f.status === 'Active') more.push(['Mark pending', () => request('action', { ...base, action: 'pending' }, 'Mark pending requested')]);
    if (v) more.push(['Edit photos', openPhotoEditor], ['Add photos', () => $('#addPhotos').click()]);
    if (v && f && f.status !== 'Sold') more.push(['Update photos + description', async () => {
      const n = (v.images || []).filter((i) => i.on).slice(0, 20).length;
      if (!n) return toast('Show at least one photo first (Edit photos).');
      const text = $('#dDesc').value.trim();
      if (!text) return toast('Write a description first.');
      if (!confirm(`Update the live Facebook post with the ${n} photo${n === 1 ? '' : 's'} and the description shown here? Price and title stay the same.`)) return;
      if (text !== (v.fb.description || '').trim()) { v.fb.description = text; v.descBy = 'edited'; await saveVehicle(v); }
      await request('photosDesc', { ...base, fbId: f.id || '' }, 'Photo and description update requested');
    }]);
    if (v && f && f.status !== 'Sold') more.push(['Update photos only', () => {
      const n = (v.images || []).filter((i) => i.on).slice(0, 20).length;
      if (!n) return toast('Show at least one photo first (Edit photos).');
      if (confirm(`Replace the photos on Facebook with the ${n} photo${n === 1 ? '' : 's'} shown here?`)) request('photos', { ...base, fbId: f.id || '' }, 'Photo update requested');
    }]);
    if (v && v.raw && v.raw.sourceUrl && (!f || f.status !== 'Sold')) more.push(['Use dealer website photos', () => {
      if (confirm(`Replace this car's photos with the photos on the dealer website?${f ? '\n\nThe photos on the live Facebook post get replaced too.' : ''}\n\nYour own photos are taken off this car.`)) request('dealerPhotos', { vehicleId: v.id, title: titleOf(fresh) }, 'Dealer photos requested');
    }]);
    if (v && v.raw && v.raw.sourceUrl) more.push(['Refresh from dealer site', () => {
      if (confirm('Re-import this car from lynnwoodhonda.com? Price, miles, photos and CARFAX get updated. Your own description edits are kept.')) request('import', { url: v.raw.sourceUrl, title: titleOf(fresh), vehicleId: v.id }, 'Refresh requested');
    }]);
    if (f && f.id && f.status === 'Sold') more.push(['Open on Facebook', openFb]);
    if (f) more.push(['Delete from Facebook', () => { if (confirm(`Delete "${f.title}" from Facebook? This can't be undone.`)) request('action', { ...base, action: 'delete' }, 'Delete requested'); }, 'red']);
    main.forEach(([l, fn]) => acts.appendChild(mk(l, 'primary main-btn', fn)));
    if (row.length || more.length) {
      const r = document.createElement('div'); r.className = 'btn-row';
      row.forEach(([l, fn]) => r.appendChild(mk(l, 'secondary', fn)));
      if (more.length) r.appendChild(mk('More', 'secondary', () => actionSheet(more.map(([l, fn, c]) => [l, busy && !/Open on Facebook|Edit photos/.test(l) ? () => toast('Wait for the PC to finish the last request.') : fn, c]))));
      acts.appendChild(r);
    }

    const reqs = commandsFor(fresh).slice(0, 4);
    const rbox = $('#dRequests');
    rbox.innerHTML = '';
    reqs.forEach((c) => rbox.appendChild(cmdRow(c)));
  }

  // ---------- photo editor ----------
  let draft = null;
  function openPhotoEditor() {
    const v = S.open && S.open.v;
    if (!v) return;
    draft = (v.images || []).map((im) => ({ ...im }));
    $('#photoEditor').hidden = false;
    renderPhotoEditor();
    $('#photoEditor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closePhotoEditor() {
    draft = null;
    $('#photoEditor').hidden = true;
  }
  function renderPhotoEditor() {
    const g = $('#peGrid');
    g.innerHTML = '';
    let n = 0;
    draft.forEach((im, i) => {
      const t = document.createElement('div');
      t.className = 'pe' + (im.on ? ' on' : '');
      const num = im.on ? ++n : 0;
      t.innerHTML = `<div class="pe-img"><img alt=""><span class="pe-n">${im.on ? num : 'Hidden'}</span></div>` +
        `<div class="pe-btns"><button class="pe-left" aria-label="Move earlier">◀ Earlier</button><button class="pe-first" aria-label="Make first">★ First</button>` +
        (im.cloud && /\/phone-/.test(im.cloud) ? '<button class="pe-del" aria-label="Delete photo">✕</button>' : '') + '</div>';
      if (num > 20) t.classList.add('over');
      setImg($('img', t), im);
      $('.pe-img', t).onclick = () => { im.on = !im.on; renderPhotoEditor(); };
      $('.pe-left', t).onclick = (e) => { e.stopPropagation(); if (i > 0) { [draft[i - 1], draft[i]] = [draft[i], draft[i - 1]]; renderPhotoEditor(); } };
      $('.pe-first', t).onclick = (e) => { e.stopPropagation(); draft.unshift(draft.splice(i, 1)[0]); draft[0].on = true; renderPhotoEditor(); };
      const del = $('.pe-del', t);
      if (del) del.onclick = (e) => { e.stopPropagation(); if (confirm('Delete this photo?')) { draft.splice(i, 1); renderPhotoEditor(); } };
      g.appendChild(t);
    });
  }
  async function savePhotoEditor() {
    const v = S.open && S.open.v;
    if (!v || !draft) return;
    const removed = (v.images || []).filter((im) => im.cloud && /\/phone-/.test(im.cloud) && !draft.some((d) => d.cloud === im.cloud)).map((im) => im.cloud);
    v.images = draft;
    $('#peSave').disabled = true;
    try {
      await saveVehicle(v);
      if (removed.length) cloud.photos.remove(removed).catch(() => {});
      closePhotoEditor();
      const live = S.open.f && S.open.f.status !== 'Sold';
      toast(live ? 'Saved. Tap "Update photos on Facebook" to send them to the live post.' : 'Photo order saved.');
      renderSheet(); render();
    } catch (e) {
      toast(`Not saved: ${e.message}`);
    } finally {
      $('#peSave').disabled = false;
    }
  }

  async function savePrice() {
    const it = S.open;
    const n = Math.round(Number($('#dPriceInput').value));
    if (!n || n < 100) return $('#dPriceInput').focus();
    $('#dPriceEdit').hidden = true;
    const live = it.f && (it.f.status === 'Active' || it.f.status === 'Pending');
    if (live) {
      await request('price', { vehicleId: it.v ? it.v.id : '', title: it.f.title, price: it.f.price, listedOn: it.f.listedOn, fbId: it.f.id || '', newPrice: n }, `Price change to ${money(n)} requested`);
    } else if (it.v) {
      it.v.fb.price = n;
      await saveVehicle(it.v);
      toast(`Price set to ${money(n)}.`);
      load(true);
    }
  }

  // ---------- listing details (same fields as the PC editor) ----------
  const FBO = (window.LHShared && LHShared.FB) || {};
  const FIELDS = [
    ['year', 'Year', 'number'], ['make', 'Make', 'makes'], ['model', 'Model', 'text'],
    ['mileage', 'Mileage', 'number'], ['price', 'Price ($)', 'number'], ['bodyStyle', 'Body style', 'bodyStyles'],
    ['exteriorColor', 'Exterior color', 'colors'], ['interiorColor', 'Interior color', 'colors'], ['condition', 'Condition', 'conditions'],
    ['fuelType', 'Fuel type', 'fuelTypes'], ['transmission', 'Transmission', 'transmissions'],
  ];
  let detailsKey = '', detailsDirty = false;
  function buildDetails() {
    const g = $('#dGrid');
    if (g.children.length) return;
    FIELDS.forEach(([k, label, type]) => {
      const l = document.createElement('label');
      l.className = 'dfield' + (k === 'model' ? ' wide' : '');
      l.append(document.createTextNode(label));
      let el;
      if (FBO[type]) {
        el = document.createElement('select');
        el.appendChild(new Option('Choose…', ''));
        FBO[type].forEach((o) => el.appendChild(new Option(o, o)));
      } else {
        el = document.createElement('input');
        el.type = type === 'number' ? 'text' : 'text';
        if (type === 'number') el.inputMode = 'numeric';
      }
      el.dataset.f = k;
      el.oninput = el.onchange = () => { detailsDirty = true; showFbTitle(); };
      l.appendChild(el);
      g.appendChild(l);
    });
    $('#dDetails [data-f="cleanTitle"]').onchange = () => (detailsDirty = true);
  }
  function renderDetails(v, show, live) {
    $('#dDetails').hidden = !show;
    if (!show) return;
    buildDetails();
    $('#dDetailsFb').hidden = !live;
    $('#dDetailsSave').textContent = live ? 'Save in the app only' : 'Save details';
    if (detailsKey === v.id && detailsDirty) return; // don't overwrite while you're typing
    detailsKey = v.id; detailsDirty = false;
    $$('#dDetails [data-f]').forEach((el) => {
      const val = v.fb[el.dataset.f];
      if (el.type === 'checkbox') el.checked = !!val;
      else if (el.tagName === 'SELECT' && val && ![...el.options].some((o) => o.value === String(val))) { el.appendChild(new Option(val, val)); el.value = val; }
      else el.value = val == null ? '' : val;
    });
    showFbTitle();
  }
  // The title Facebook builds from Year, Make and Model.
  function showFbTitle() {
    const val = (k) => { const el = $(`#dDetails [data-f="${k}"]`); return el ? String(el.value).trim() : ''; };
    $('#dFbTitle').textContent = `Title on Facebook: ${[val('year'), val('make'), val('model')].filter(Boolean).join(' ')}`;
  }
  async function saveDetails(e, toFb) {
    const v = S.open && S.open.v;
    if (!v) return;
    const f = S.open.f;
    if (toFb && !confirm('Put these details (title, miles, price, colors…) and the description on the live Facebook post?')) return;
    const btn = $('#dDetailsSave');
    btn.disabled = true;
    try {
      $$('#dDetails [data-f]').forEach((el) => {
        const k = el.dataset.f;
        if (el.type === 'checkbox') v.fb[k] = el.checked;
        else if (['year', 'mileage', 'price'].includes(k)) v.fb[k] = Number(String(el.value).replace(/[^\d]/g, '')) || '';
        else v.fb[k] = el.value;
      });
      if (f && f.id) v.fbId = f.id; // stays paired with its post after a title change
      await saveVehicle(v);
      detailsDirty = false;
      if (toFb && f) await request('details', { vehicleId: v.id, title: f.title, price: f.price, fbId: f.id || '' }, 'Post update requested');
      else toast(f ? 'Saved in the app. Tap "Save and update on Facebook" to change the live post.' : 'Details saved. The PC uses them when it posts.');
      render();
    } catch (e) {
      toast(e.message);
    } finally {
      btn.disabled = false;
    }
  }

  async function saveDesc() {
    const v = S.open && S.open.v;
    if (!v) return;
    v.fb.description = $('#dDesc').value;
    v.descBy = 'edited';
    await saveVehicle(v);
    toast('Description saved.');
  }

  // ---------- wire up ----------
  $('#loginForm').addEventListener('submit', (e) => { e.preventDefault(); signIn(); });
  $('#refreshBtn').onclick = () => { closeS('menu'); load(); };
  $('#closeSheet').onclick = closeSheet;
  $('#sheet').onclick = (e) => { if (e.target.id === 'sheet') closeSheet(); };
  $('#menu').onclick = (e) => { if (e.target.id === 'menu') closeS('menu'); };
  $('#closeMenu').onclick = () => closeS('menu');
  $('#actSheet').onclick = (e) => { if (e.target.id === 'actSheet') closeS('actSheet'); };
  $('#actCancel').onclick = () => closeS('actSheet');
  $('#menuBtn').onclick = () => openS('menu');
  $('#installHelpBtn').onclick = () => ($('#installHelp').hidden = false);
  $('#signOutBtn').onclick = async () => { await cloud.signOut(); location.reload(); };
  $('#syncFbBtn').onclick = () => { closeS('menu'); request('sync', {}, 'Sync requested'); };
  $('#renewBtn').onclick = () => { closeS('menu'); request('renew', {}, 'Renew requested'); };
  // ---------- groups: pick which groups a post goes to ----------
  let gState = null;
  // Groups a post is already in: what Facebook showed, what the app posted, and the groups ticked
  // on Facebook's form when the car was first posted.
  const gNorm = (x) => String(x || '').toLowerCase().replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  // Same count as the PC: a Facebook check made after posting wins; before that, the groups ticked when posting are added.
  const postedGroups = (it) => LHShared.groupsIn(it.f, it.v);
  async function openGroups(target) {
    $('#gMsg').textContent = 'Loading your groups…';
    openS('groupSheet');
    let g = null;
    try { g = await cloud.account.getKey('lhGroups'); } catch (e) {}
    if (!g || !(g.list || []).length) { $('#gList').innerHTML = ''; $('#gGo').disabled = true; $('#gMsg').textContent = 'No groups yet. On the PC: Settings → Facebook groups → Sync my groups from Facebook. They show up here within a minute.'; return; }
    const posted = new Set((target.already || []).map(gNorm));
    const isPosted = (n) => posted.has(gNorm(n));
    gState = { g, target, chosen: new Set((g.chosen || []).filter((n) => !isPosted(n) && g.list.includes(n))), isPosted };
    $('#gTitle').textContent = target.all ? 'List all active posts in groups' : `List "${LHShared.unent(target.title)}" in groups`;
    $('#gSave').checked = false; $('#gFilter').value = '';
    const n = g.list.filter(isPosted).length;
    $('#gMsg').textContent = target.unknown ? "Facebook says this post is in some groups but not which ones. Tap Check on the car first to grey them out."
      : n && n >= g.list.length ? 'This post is already in all your groups.'
      : n ? `Already in ${n} group${n === 1 ? '' : 's'} (greyed out).` : '';
    drawGroups();
  }
  function drawGroups() {
    const { g, chosen, isPosted } = gState;
    const q = $('#gFilter').value.toLowerCase();
    const box = $('#gList');
    box.innerHTML = '';
    // New groups first (picked ones on top), the ones it's already in at the bottom, greyed out.
    [...g.list].sort((a, b) => (isPosted(a) - isPosted(b)) || (chosen.has(b) - chosen.has(a))).filter((n) => !q || n.toLowerCase().includes(q)).forEach((n) => {
      const done = isPosted(n);
      const l = document.createElement('label'); l.className = 'check-row g-row' + (done ? ' posted' : '');
      const c = document.createElement('input'); c.type = 'checkbox'; c.checked = done || chosen.has(n); c.disabled = done;
      c.onchange = () => { if (c.checked && chosen.size >= 20) { c.checked = false; return; } c.checked ? chosen.add(n) : chosen.delete(n); countGroups(); };
      const t = document.createElement('span'); t.textContent = n;
      l.append(c, t);
      if (done) { const tag = document.createElement('small'); tag.className = 'g-tag'; tag.textContent = '✓ Posted'; l.appendChild(tag); }
      box.appendChild(l);
    });
    countGroups();
  }
  function countGroups() { const n = gState.chosen.size; $('#gGo').disabled = !n; $('#gGo').textContent = n ? `Post to ${n} new group${n === 1 ? '' : 's'}` : 'Pick new groups'; }
  $('#gFilter').oninput = () => gState && drawGroups();
  $('#closeGroups').onclick = () => (closeS('groupSheet'));
  $('#groupSheet').onclick = (e) => { if (e.target.id === 'groupSheet') closeS('groupSheet'); };
  $('#gGo').onclick = async () => {
    const { g, target, chosen } = gState;
    const groups = [...chosen];
    $('#gGo').disabled = true;
    try {
      if ($('#gSave').checked) await cloud.account.setKey('lhGroups', { ...g, chosen: groups, at: Date.now() });
      closeS('groupSheet');
      if (target.all) await request('groupsAll', { groups }, 'All active posts lined up for groups');
      else await request('groups', { title: target.title, price: target.price, groups }, 'Group listing requested');
    } catch (e) { $('#gMsg').textContent = e.message; $('#gGo').disabled = false; }
  };
  $('#groupsAllBtn').onclick = () => { closeS('menu'); openGroups({ all: true }); };

  // ---------- add a car (link + optional photos from this phone) ----------
  let addFiles = [];
  function renderAddThumbs() {
    const box = $('#addThumbs');
    box.innerHTML = '';
    addFiles.forEach((f, i) => {
      const t = document.createElement('div');
      t.className = 'add-thumb';
      const img = document.createElement('img');
      img.src = URL.createObjectURL(f);
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Remove');
      x.onclick = () => { addFiles.splice(i, 1); renderAddThumbs(); };
      t.append(img, x);
      box.appendChild(t);
    });
    $('#onlyMineRow').hidden = !addFiles.length;
  }
  $('#addCarBtn').onclick = () => {
    addFiles = []; renderAddThumbs();
    $('#addUrl').value = ''; $('#addNotes').value = ''; $('#addCarfax').value = ''; $('#addCertified').checked = false; $('#addMsg').textContent = ''; $('#addGo').disabled = false;
    $('#addManual').hidden = true; $('#addUrlField').hidden = false; $('#addPhotosLbl').textContent = 'Add your photos (optional)'; $('#addManualToggle').textContent = 'Not on the website yet? Add it with the VIN';
    ['mVin', 'mYear', 'mMake', 'mModel', 'mTrim', 'mMiles', 'mPrice'].forEach((id) => { $('#' + id).value = ''; }); $('#mVinMsg').textContent = ''; manualDecoded = null;
    openS('addSheet');
  };
  $('#closeAdd').onclick = () => (closeS('addSheet'));
  $('#addSheet').onclick = (e) => { if (e.target.id === 'addSheet') closeS('addSheet'); };
  $('#addCarPhotos').onchange = (e) => { addFiles.push(...e.target.files); e.target.value = ''; renderAddThumbs(); };
  // A car that isn't on the website yet: VIN lookup fills year, make, model, trim and drive.
  let manualDecoded = null;
  const manualOn = () => !$('#addManual').hidden;
  $('#addManualToggle').onclick = () => {
    const on = !manualOn();
    $('#addManual').hidden = !on; $('#addUrlField').hidden = on;
    $('#addManualToggle').textContent = on ? 'It is on the website: paste the link instead' : 'Not on the website yet? Add it with the VIN';
    $('#addPhotosLbl').textContent = on ? 'Add your photos' : 'Add your photos (optional)';
    if (on) $('#mVin').focus();
  };
  $('#mVin').oninput = async () => {
    const vin = LHShared.cleanVin($('#mVin').value);
    if (vin.length !== 17 || (manualDecoded && manualDecoded.vin === vin)) return;
    $('#mVinMsg').textContent = 'Looking up the VIN…';
    try {
      const d = await LHShared.decodeVin(vin);
      manualDecoded = d;
      $('#mYear').value = d.year; $('#mMake').value = d.make; $('#mModel').value = d.model; $('#mTrim').value = d.trim;
      $('#mVinMsg').textContent = `${d.year} ${d.make} ${d.model} ${d.trim}${d.drive === 'AWD' || d.drive === '4WD' ? ' ' + d.drive : ''}`;
    } catch (e) { manualDecoded = null; $('#mVinMsg').textContent = `${e.message} You can type the details.`; }
  };
  $('#addGo').onclick = async () => {
    const url = $('#addUrl').value.trim();
    const carfaxUrl = $('#addCarfax').value.trim();
    if (carfaxUrl && !/^https?:\/\//i.test(carfaxUrl)) { $('#addMsg').textContent = 'The CARFAX box needs a link (starting with https://).'; return; }
    let manual = null;
    if (manualOn()) {
      const v = (id) => $('#' + id).value.trim();
      const vin = LHShared.cleanVin(v('mVin'));
      const missing = [!/^\d{4}$/.test(v('mYear')) && 'year', !v('mMake') && 'make', !v('mModel') && 'model', !v('mMiles') && 'miles', !v('mPrice') && 'price'].filter(Boolean);
      if (missing.length) { $('#addMsg').textContent = `Fill in: ${missing.join(', ')}.`; return; }
      if (vin && vin.length !== 17) { $('#addMsg').textContent = 'The VIN should have 17 characters.'; return; }
      if (!addFiles.length) { $('#addMsg').textContent = 'Add your photos: there are no website photos for this car yet.'; return; }
      const d = manualDecoded && manualDecoded.vin === vin ? manualDecoded : {};
      manual = { ...d, vin, year: v('mYear'), make: v('mMake'), model: v('mModel'), trim: v('mTrim'), mileage: v('mMiles'), price: v('mPrice') };
    } else if (!/^https?:\/\//i.test(url)) { $('#addMsg').textContent = 'Paste the link to the car first (or tap "Not on the website yet?").'; return; }
    // Already have it? Said right here, before anything is sent to the PC. (New photos still go through.)
    let again = false;
    const vin = manual ? '' : LHShared.vinInUrl(url);
    const have = vin && !addFiles.length ? items().find((it) => it.v && it.v.raw && String(it.v.raw.vin || '').toUpperCase() === vin) : null;
    if (have) {
      again = confirm(`${LHShared.alreadyHave(have.v, have.f)}\n\nRefresh its price, miles, photos and CARFAX from the website instead? (No second post is made.)`);
      if (!again) { closeS('addSheet'); openSheet(have); return; }
    }
    $('#addGo').disabled = true;
    try {
      const batch = crypto.randomUUID();
      const photos = [];
      for (const f of addFiles) {
        $('#addMsg').textContent = `Uploading photo ${photos.length + 1} of ${addFiles.length}…`;
        const path = `${uid}/incoming/${batch}/phone-${crypto.randomUUID()}.jpg`;
        await cloud.photos.upload(path, await shrink(f));
        photos.push(path);
      }
      closeS('addSheet');
      await request('import', { url: manual ? '' : url, manual, again, carfaxUrl, photos, onlyMine: !!manual || (photos.length > 0 && $('#onlyMine').checked), highlights: $('#addNotes').value.trim(), willCertify: $('#addCertified').checked }, manual ? `${manual.year} ${manual.make} ${manual.model} requested with ${photos.length} photo${photos.length === 1 ? '' : 's'}` : photos.length ? `Import requested with ${photos.length} photo${photos.length === 1 ? '' : 's'}` : 'Import requested');
    } catch (e) {
      $('#addMsg').textContent = `Upload stopped: ${e.message}`;
      $('#addGo').disabled = false;
    }
  };
  $('#search').oninput = (e) => { S.search = e.target.value; render(); };
  Object.entries(LHShared.SORTS).forEach(([k, label]) => $('#sort').appendChild(new Option(label, k)));
  try { S.sort = localStorage.getItem('lhSort') || 'newest'; } catch (e) { S.sort = 'newest'; }
  $('#sort').value = S.sort;
  $('#sort').onchange = () => { S.sort = $('#sort').value; try { localStorage.setItem('lhSort', S.sort); } catch (e) {} render(); };
  $$('#chips .chip').forEach((b) => (b.onclick = () => { S.filter = b.dataset.f; $$('#chips .chip').forEach((x) => x.classList.toggle('active', x === b)); render(); }));
  $('#dPriceBtn').onclick = () => { if (!S.open || !priceOf(S.open)) return; $('#dPriceEdit').hidden = false; $('#dPriceBtn').hidden = true; $('#dPriceInput').value = priceOf(S.open) || ''; $('#dPriceInput').focus(); };
  $('#dPriceCancel').onclick = () => { $('#dPriceEdit').hidden = true; $('#dPriceBtn').hidden = false; };
  $('#dPriceSave').onclick = savePrice;
  $('#dDescSave').onclick = saveDesc;
  $('#dDetailsSave').onclick = (e) => saveDetails(e, false);
  $('#dDetailsFb').onclick = (e) => saveDetails(e, true);
  $('#dDescFb').onclick = async () => {
    const { v, f } = S.open || {};
    if (!v || !f) return;
    if (!confirm('Put this description on the live Facebook post?')) return;
    v.fb.description = $('#dDesc').value; v.descBy = 'edited';
    await saveVehicle(v);
    await request('desc', { vehicleId: v.id, title: f.title, price: f.price, fbId: f.id || '' }, 'Description update requested');
  };
  $('#dNotesGo').onclick = async () => {
    const v = S.open && S.open.v;
    if (!v) return;
    v.raw = v.raw || {};
    v.raw.highlights = $('#dNotes').value.trim();
    v.raw.willCertify = $('#dCertified').checked;
    v.descBy = 'template'; // let the PC write it fresh with your notes
    await saveVehicle(v);
    const f = S.open && S.open.f;
    const live = !!(f && f.status !== 'Sold');
    const carfaxUrl = $('#dCarfax').value.trim();
    if (carfaxUrl && !/^https?:\/\//i.test(carfaxUrl)) { alert("The CARFAX box needs a link (starting with https://)."); return; }
    $('#dCarfax').value = '';
    await request('rewrite', { vehicleId: v.id, title: `${v.fb.year} ${v.fb.make} ${v.fb.model}`, pushFb: live, carfaxUrl, willCertify: $('#dCertified').checked }, `${carfaxUrl ? 'CARFAX and new description' : 'New description'} requested${live ? ' (Facebook too)' : ''}`);
  };
  $('#swAutoPost').onchange = (e) => setSwitch('autoPost', e.target.checked, e.target);
  $('#swAutoRenew').onchange = (e) => setSwitch('autoRenew', e.target.checked, e.target);
  $('#peCancel').onclick = closePhotoEditor;
  $('#peSave').onclick = savePhotoEditor;
  $('#addPhotos').onchange = (e) => { addPhotos([...e.target.files]); e.target.value = ''; };

  start();
})();
