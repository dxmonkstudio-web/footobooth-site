/* Footo Booth website: content set in the admin panel (footobooth.in/admin.html).
   The page works without this: if the server cannot be reached, the built-in content stays.
   Runs before the page's own script, so the frame gallery and forms see the final content. */
(function () {
  'use strict';
  var SB = 'https://njvffbjizgadxknvsapb.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qdmZmYmppemdhZHhrbnZzYXBiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3Njg1ODcsImV4cCI6MjEwOTM0NDU4N30.0jqgfRBPNWMiWLOMk4ip7TsuXe9JlInkMNoqjkxOMCk';
  var CACHE = 'fb_site_v1';
  var MEDIA = SB + '/storage/v1/object/public/site-media/';
  var doc = document, body = doc.body;
  var EDIT = false;
  try { EDIT = /[?&]edit=1/.test(location.search) && window.parent !== window && !!window.parent.fbAdmin; } catch (e) { EDIT = false; }

  // ---------- small helpers ----------
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u, img) {
    u = String(u || '').trim();
    if (!u) return '';
    if (img) return (u.indexOf(MEDIA) === 0 || /^img\/[\w./-]+$/.test(u)) ? u : '';
    if (/^(https?:\/\/|mailto:|tel:|#|[\w-]+\.html)/i.test(u)) return u;
    return '';
  }
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || String(u || '').match(/^([\w-]{11})$/); return m ? m[1] : ''; }
  // Keeps only simple formatting; everything else becomes plain text.
  var OK = { B: 1, STRONG: 1, I: 1, EM: 1, BR: 1, SMALL: 1, SPAN: 1, A: 1, U: 1 };
  function clean(html) {
    var t = doc.createElement('template'); t.innerHTML = String(html || '');
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH)$/.test(c.tagName)) { walk(c); while (c.firstChild) n.insertBefore(c.firstChild, c); } n.removeChild(c); return; }
        [].slice.call(c.attributes).forEach(function (a) {
          var keep = (c.tagName === 'A' && a.name === 'href' && safeUrl(a.value)) || (a.name === 'class' && /^[\w -]{0,40}$/.test(a.value));
          if (!keep) c.removeAttribute(a.name);
        });
        walk(c);
      });
    })(t.content);
    return t.innerHTML;
  }

  // ---------- give every editable thing a stable key ----------
  var TEXT_TAGS = /^(H1|H2|H3|H4|P|LI|SUMMARY|FIGCAPTION|LABEL|BUTTON|A|DIV|SPAN|B|SMALL|DT|DD|TD|TH|OPTION)$/;
  var INLINE = /^(EM|B|STRONG|I|BR|SMALL|SPAN|A|U)$/;
  function sectionKey(el) {
    if (el.tagName === 'NAV') return 'nav';
    if (el.tagName === 'HEADER') return 'hero';
    if (el.tagName === 'FOOTER') return 'footer';
    if (el.id === 'pop') return 'pop';
    if (el.id) return el.id;
    var h = el.querySelector('h2,h1,h3');
    return 's' + hash(norm(h ? h.textContent : el.textContent).slice(0, 80));
  }
  function editableText(el) {
    if (!TEXT_TAGS.test(el.tagName) || el.id || el.closest('#fgrid,#fchips,.cms-custom,.cms-vids,select,textarea,.printer,[aria-hidden="true"]')) return false;
    if (!norm(el.textContent)) return false;
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (!INLINE.test(c.tagName) || c.id || c.querySelector('[id]')) return false;
    }
    if (el.tagName === 'DIV' || el.tagName === 'SPAN' || el.tagName === 'B' || el.tagName === 'SMALL' || el.tagName === 'A' || el.tagName === 'BUTTON') {
      // only leaf-ish blocks, not wrappers whose parent is already editable
      if (el.parentElement && editableText.cache.get(el.parentElement)) return false;
    }
    return true;
  }
  editableText.cache = new WeakMap();

  var SECTIONS = [], TEXTS = [], IMGS = [], LINKS = [];
  function scan() {
    [].slice.call(body.children).forEach(function (el) {
      if (!/^(SECTION|HEADER|NAV|FOOTER)$/.test(el.tagName) && el.id !== 'pop') return;
      var sk = sectionKey(el); el.setAttribute('data-s', sk);
      if (el.tagName === 'SECTION') SECTIONS.push(el);
      var seen = {};
      el.querySelectorAll('*').forEach(function (n) {
        if (n.closest('[data-k]') && n.closest('[data-k]') !== n) return;
        if (editableText(n)) {
          editableText.cache.set(n, true);
          var base = sk + ':' + hash(norm(n.textContent)); seen[base] = (seen[base] || 0) + 1;
          var k = seen[base] > 1 ? base + '.' + seen[base] : base;
          n.setAttribute('data-k', k); TEXTS.push(n);
          if (n.tagName === 'A') LINKS.push(n);
        } else if (n.tagName === 'IMG' && !n.closest('#fgrid')) {
          var ib = sk + ':img:' + hash(n.getAttribute('src') || ''); seen[ib] = (seen[ib] || 0) + 1;
          n.setAttribute('data-ki', seen[ib] > 1 ? ib + '.' + seen[ib] : ib); IMGS.push(n);
        }
      });
      // links whose text is not editable on its own (e.g. a link around a picture) still get a link key
      el.querySelectorAll('a[href]').forEach(function (a) {
        if (a.id || a.hasAttribute('data-k') || a.closest('#fgrid,.cms-custom')) return;
        var lb = sk + ':a:' + hash(a.getAttribute('href') + '|' + norm(a.textContent)); seen[lb] = (seen[lb] || 0) + 1;
        a.setAttribute('data-kl', seen[lb] > 1 ? lb + '.' + seen[lb] : lb);
      });
    });
  }

  // remember the original page so the admin panel can show it and reset parts
  var ORIG = { frames: [], order: [] };
  function readFrames() {
    var fg = doc.getElementById('fgrid'); if (!fg) return [];
    return [].slice.call(fg.querySelectorAll('figure')).map(function (f) {
      var im = f.querySelector('img'), cap = f.querySelector('figcaption'), sm = cap && cap.querySelector('small');
      var name = cap ? norm(cap.childNodes[0] && cap.childNodes[0].nodeType === 3 ? cap.childNodes[0].textContent : cap.textContent.replace(sm ? sm.textContent : '', '')) : '';
      return { img: im.getAttribute('src'), name: name, cat: f.getAttribute('data-c') || '', top: f.hasAttribute('data-top'), w: +im.getAttribute('width') || 200, h: +im.getAttribute('height') || 480 };
    });
  }

  // ---------- applying content ----------
  var D = {};
  var applied = {};
  function applyTexts() {
    var t = D.t || {}, l = D.l || {};
    TEXTS.forEach(function (n) {
      var k = n.getAttribute('data-k');
      if (!('o' in n.dataset)) n.dataset.o = n.innerHTML;
      var v = Object.prototype.hasOwnProperty.call(t, k) ? clean(t[k]) : n.dataset.o;
      if (n.innerHTML !== v) n.innerHTML = v;
    });
    doc.querySelectorAll('a[data-k],a[data-kl]').forEach(function (a) {
      var k = a.getAttribute('data-k') || a.getAttribute('data-kl');
      if (!('oh' in a.dataset)) a.dataset.oh = a.getAttribute('href') || '';
      var u = l[k] ? safeUrl(l[k]) : '';
      a.setAttribute('href', u || a.dataset.oh);
    });
  }
  function applyImgs() {
    var m = D.img || {};
    IMGS.forEach(function (im) {
      var k = im.getAttribute('data-ki');
      if (!('o' in im.dataset)) im.dataset.o = im.getAttribute('src');
      var u = safeUrl(m[k], true) || ((im.closest('nav,footer') && safeUrl(D.logo, true)) || '') || im.dataset.o;
      if (im.getAttribute('src') !== u) { im.setAttribute('src', u); im.removeAttribute('srcset'); }
    });
  }
  function applyTheme() {
    var th = D.theme || {}, r = doc.documentElement.style;
    ['o1', 'o2', 'o3', 'ink', 'cream'].forEach(function (k) {
      if (/^#[0-9a-f]{6}$/i.test(th[k] || '')) r.setProperty('--' + k, th[k]); else r.removeProperty('--' + k);
    });
  }
  function figureHtml(f) {
    var src = safeUrl(f.img, true); if (!src) return '';
    return '<figure data-c="' + esc(f.cat) + '"' + (f.top ? ' data-top="1"' : '') + '><img src="' + esc(src) + '" width="' + (+f.w || 200) + '" height="' + (+f.h || 480) + '" alt="' + esc((f.cat ? f.cat + ' ' : '') + 'photo booth frame — ' + (f.name || '')) + '" loading="lazy"><figcaption>' + esc(f.name || '') + '<small>' + esc(f.cat || '') + '</small></figcaption></figure>';
  }
  function applyFrames() {
    var fg = doc.getElementById('fgrid'), ch = doc.getElementById('fchips'); if (!fg || !ch) return;
    var list = Array.isArray(D.frames) ? D.frames : ORIG.frames;
    var sig = JSON.stringify(list); if (applied.frames === sig) return; applied.frames = sig;
    fg.innerHTML = list.map(figureHtml).join('');
    var cats = []; list.forEach(function (f) { if (f.cat && cats.indexOf(f.cat) < 0) cats.push(f.cat); });
    var cur = (ch.querySelector('button.on') || {}).getAttribute ? ch.querySelector('button.on').getAttribute('data-c') : '';
    if (cats.indexOf(cur) < 0) cur = '';
    ch.innerHTML = '<button type="button" data-c=""' + (cur ? '' : ' class="on"') + '>All</button>' + cats.map(function (c) { return '<button type="button" data-c="' + esc(c) + '"' + (c === cur ? ' class="on"' : '') + '>' + esc(c) + '</button>'; }).join('');
    if (window.fbFramesRefresh) window.fbFramesRefresh(cur);
  }
  function ytCard(v) {
    var id = ytId(v.yt); if (!id) return '';
    return '<div class="cms-yt"><button type="button" class="cms-ytb" data-yt="' + id + '" aria-label="Play video: ' + esc(v.title || 'video') + '"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy"><span class="cms-play">▶</span></button>' + (v.title ? '<p>' + esc(v.title) + '</p>' : '') + '</div>';
  }
  function applyVideos() {
    var sec = doc.getElementById('video'); if (!sec) return;
    var sig = JSON.stringify([D.videos || [], !!D.hideGuide]); if (applied.v === sig) return; applied.v = sig;
    var vid = sec.querySelector('.vid'); if (vid) vid.style.display = D.hideGuide ? 'none' : '';
    var box = sec.querySelector('.cms-vids');
    var html = (D.videos || []).map(ytCard).join('');
    if (!html) { if (box) box.remove(); return; }
    if (!box) { box = doc.createElement('div'); box.className = 'cms-vids'; sec.querySelector('.wrap').appendChild(box); }
    box.innerHTML = html;
  }
  function customHtml(c) {
    var t = c.type, title = esc(c.title), txt = clean(c.text || '').replace(/\n/g, '<br>'), kick = c.kick ? '<div class="kick">' + esc(c.kick) + '</div>' : '';
    var btn = c.btn && safeUrl(c.link) ? '<div class="ctas" style="margin-top:16px"><a class="btn main" href="' + esc(safeUrl(c.link)) + '"' + (/^https?:/.test(c.link) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(c.btn) + '</a></div>' : '';
    var img = safeUrl(c.img, true);
    if (t === 'offer') return '<div class="wrap"><div class="cta cms-offer">' + (title ? '<h2 style="color:#fff">' + title + '</h2>' : '') + (txt ? '<p>' + txt + '</p>' : '') + btn + '</div></div>';
    if (t === 'gallery') return '<div class="wrap">' + kick + (title ? '<h2>' + title + '</h2>' : '') + (txt ? '<p class="lead">' + txt + '</p>' : '') + '<div class="cms-gal">' + (c.imgs || []).map(function (u) { u = safeUrl(u, true); return u ? '<img src="' + esc(u) + '" alt="' + title + '" loading="lazy">' : ''; }).join('') + '</div>' + btn + '</div>';
    if (t === 'video') return '<div class="wrap">' + kick + (title ? '<h2>' + title + '</h2>' : '') + (txt ? '<p class="lead">' + txt + '</p>' : '') + '<div class="cms-vids cms-one">' + ytCard({ yt: c.yt }) + '</div>' + btn + '</div>';
    return '<div class="wrap"><div class="cms-tp' + (img ? '' : ' noimg') + (c.flip ? ' flip' : '') + '">' + (img ? '<img src="' + esc(img) + '" alt="' + title + '" loading="lazy">' : '') + '<div>' + kick + (title ? '<h2>' + title + '</h2>' : '') + (txt ? '<p class="lead">' + txt + '</p>' : '') + btn + '</div></div></div>';
  }
  function applySections() {
    var custom = D.custom || {}, footer = doc.querySelector('body > footer');
    var sig = JSON.stringify([custom, D.order || [], D.hide || [], EDIT]); if (applied.s === sig) return; applied.s = sig;
    // build custom sections
    doc.querySelectorAll('section.cms-custom').forEach(function (s) { if (!custom[s.getAttribute('data-s')]) s.remove(); });
    Object.keys(custom).forEach(function (id) {
      if (!/^c_[\w]{1,20}$/.test(id)) return;
      var s = doc.querySelector('section[data-s="' + id + '"]');
      if (!s) { s = doc.createElement('section'); s.className = 'cms-custom'; s.setAttribute('data-s', id); s.style.paddingTop = '20px'; body.insertBefore(s, footer); }
      s.innerHTML = customHtml(custom[id]);
    });
    // order: listed ones first in that order, then any not listed in their page order
    var all = [].slice.call(doc.querySelectorAll('body > section[data-s]'));
    var order = (D.order || []).slice();
    if (!order.length) order = ORIG.order.slice();
    var placed = {};
    var seq = [];
    order.forEach(function (k) { var s = all.filter(function (x) { return x.getAttribute('data-s') === k; })[0]; if (s && !placed[k]) { placed[k] = 1; seq.push(s); } });
    all.forEach(function (s) { var k = s.getAttribute('data-s'); if (!placed[k]) { placed[k] = 1; seq.push(s); } });
    seq.forEach(function (s) { body.insertBefore(s, footer); });
    var hide = D.hide || [];
    all.forEach(function (s) {
      var off = hide.indexOf(s.getAttribute('data-s')) >= 0;
      s.classList.toggle('cms-off', off);
      if (!EDIT) s.style.display = off ? 'none' : '';
    });
    doc.querySelectorAll('nav .links a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href').slice(1); var s = id && doc.getElementById(id);
      a.style.display = (s && hide.indexOf(s.getAttribute('data-s')) >= 0 && !EDIT) ? 'none' : '';
    });
  }
  function applySettings() {
    var wa = String(D.wa || '').replace(/[^0-9]/g, '');
    window.FB_WA = /^[0-9]{10,13}$/.test(wa) ? (wa.length === 10 ? '91' + wa : wa) : '918438259287';
    doc.querySelectorAll('a[href*="wa.me/"]').forEach(function (x) {
      if (x.id === 'madeby') return;
      var k = x.getAttribute('data-k') || x.getAttribute('data-kl'); if (k && D.l && D.l[k]) return;
      var h = x.dataset.oh || x.getAttribute('href'); if (h.indexOf('wa.me/918438259287') < 0) return;
      x.setAttribute('href', h.replace('wa.me/918438259287', 'wa.me/' + window.FB_WA));
    });
    var a = doc.getElementById('playBtn');
    if (a) {
      if (!('o' in a.dataset)) { a.dataset.o = a.innerHTML; a.dataset.oh = a.getAttribute('href'); }
      if (D.playLive) { a.href = a.getAttribute('data-play'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = '▶ Get it on Google Play · Android 7 and above'; a.style.fontWeight = '800'; }
      else { a.innerHTML = a.dataset.o; a.setAttribute('href', a.dataset.oh); a.removeAttribute('target'); a.style.fontWeight = ''; }
    }
  }
  function apply(opts) {
    opts = opts || {};
    if (!opts.skipTexts) applyTexts();
    applyImgs(); applyTheme(); applyFrames(); applyVideos(); applySections(); applySettings();
    if (EDIT && window.fbEdit) window.fbEdit.decorate();
  }

  // video cards play only when tapped (keeps the page fast)
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cms-ytb'); if (!b || EDIT) return;
    var f = doc.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video';
    b.replaceWith(f);
  });

  // save website form requests so they show in the admin panel (WhatsApp still opens as before)
  window.fbSaveRequest = function (kind, name, phone, details) {
    try {
      fetch(SB + '/rest/v1/site_bookings', {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ kind: kind, name: String(name).slice(0, 80), phone: String(phone).slice(0, 20), details: details || {} })
      }).catch(function () {});
    } catch (e) {}
  };

  // ---------- start ----------
  scan();
  ORIG.frames = readFrames();
  ORIG.order = SECTIONS.map(function (s) { return s.getAttribute('data-s'); });
  window.fbSite = {
    apply: apply, clean: clean, ytId: ytId, safeUrl: safeUrl, MEDIA: MEDIA,
    get data() { return D; }, set data(v) { D = v || {}; },
    original: ORIG, edit: EDIT,
    sections: function () { return [].slice.call(doc.querySelectorAll('body > section[data-s]')).map(function (s) { var h = s.querySelector('h2,h1,h3'); return { key: s.getAttribute('data-s'), title: norm(h ? h.textContent : '') || 'Section', custom: s.classList.contains('cms-custom') }; }); }
  };

  if (EDIT) {
    D = window.parent.fbAdmin.data();
    apply();
    window.parent.fbAdmin.pageReady(window);
    return;
  }
  var cached = null;
  try { cached = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
  if (cached && cached.data) { D = cached.data; try { apply(); } catch (e) { D = {}; } }
  var ctl = window.AbortController ? new AbortController() : null;
  var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  fetch(SB + '/rest/v1/site_content?id=eq.main&select=data,updated_at', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rows) {
      clearTimeout(tm);
      if (!rows) return;
      var row = rows[0] || { data: {}, updated_at: '' };
      if (cached && cached.updated_at === row.updated_at) return;
      D = row.data || {};
      try { localStorage.setItem(CACHE, JSON.stringify({ data: D, updated_at: row.updated_at })); } catch (e) {}
      try { apply(); } catch (e) {}
    })
    .catch(function () {});
})();
