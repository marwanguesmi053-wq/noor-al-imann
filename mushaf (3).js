// مربع المصحف (ورش) بلا انترنت
(function () {
  const $c = (t, css, txt) => { const e = document.createElement(t); e.style.cssText = css || ''; if (txt) e.textContent = txt; return e; };
  const btn = 'padding:8px 12px;border:1px solid #c9a24b;border-radius:8px;background:#0b3b3c;color:#f3d98b;font-size:16px';
  const norm = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/سورة\s*/, '').trim();
  let page = +localStorage.getItem('mushafPage') || 1, zoom = 100, box, img, num, scroll;

  let wrap, cover, hifz = false, step = 0;
  function draw() {
    if (!cover) return;
    cover.style.display = hifz && step < 15 ? 'block' : 'none';
    cover.style.top = (step ? 7 + step * 86 / 15 : 0) + '%';
  }

  function show(n) {
    page = Math.min(604, Math.max(1, n || 1));
    img.src = 'mushaf/page' + page + '.jpg';
    num.value = page; scroll.scrollTop = 0;
    localStorage.setItem('mushafPage', page);
    step = 0; draw();
  }
  function setZoom(z) { zoom = Math.min(300, Math.max(100, z)); wrap.style.width = zoom + '%'; }

  function open() {
    box.style.display = 'flex'; history.pushState({ mushaf: 1 }, ''); show(page);
  }
  addEventListener('popstate', () => box.style.display = 'none');

  box = $c('div', 'position:fixed;inset:0;z-index:99999;background:#fff;display:none;flex-direction:column;direction:rtl');
  const bar = $c('div', 'display:flex;gap:6px;padding:6px;background:#062a2b;flex-wrap:wrap');
  const add = (label, fn) => { const b = $c('button', btn, label); b.onclick = fn; bar.append(b); };
  add('✕', () => history.back());
  add('السابقة', () => show(page - 1));
  num = $c('input', 'width:64px;font-size:16px;text-align:center'); num.type = 'number';
  num.onchange = e => { e.stopPropagation(); show(+num.value); };
  bar.append(num);
  add('التالية', () => show(page + 1));
  add('➕', () => setZoom(zoom + 40));
  add('➖', () => setZoom(zoom - 40));
  const q = $c('input', 'flex:1;min-width:140px;font-size:16px;padding:6px'); q.placeholder = 'ابحث عن سورة';
  const res = $c('div', 'max-height:35vh;overflow:auto;background:#f6f0dc');
  q.oninput = () => {
    res.textContent = '';
    if (!q.value.trim()) return;
    (window.SURAS || []).filter(s => norm(s[0]).includes(norm(q.value))).forEach(s => {
      const r = $c('div', 'padding:10px;border-bottom:1px solid #ddd;color:#000', s[0] + ' — ص ' + s[1]);
      r.onclick = () => { q.value = ''; res.textContent = ''; show(s[1]); };
      res.append(r);
    });
  };
  const marks = () => JSON.parse(localStorage.getItem('mushafMarks') || '[]');
  const store = m => localStorage.setItem('mushafMarks', JSON.stringify(m));
  function listMarks() {
    res.textContent = '';
    if (!marks().length) res.append($c('div', 'padding:10px;color:#000', 'ما كاين حتى صفحة محفوظة'));
    marks().forEach(n => {
      const r = $c('div', 'display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #ddd;color:#000');
      const go = $c('span', 'flex:1', 'صفحة ' + n), del = $c('span', 'padding:0 12px', '🗑');
      go.onclick = () => { res.textContent = ''; show(n); };
      del.onclick = () => { store(marks().filter(x => x !== n)); listMarks(); };
      r.append(go, del); res.append(r);
    });
  }
  add('🔖 حفظ الصفحة', () => {
    store([...new Set([...marks(), page])].sort((x, y) => x - y)); listMarks();
  });
  add('📑 المحفوظات', () => res.textContent ? (res.textContent = '') : listMarks());
  bar.append(q);
  scroll = $c('div', 'flex:1;overflow:auto;direction:ltr');
  img = $c('img', 'width:100%;display:block'); img.alt = 'صفحة المصحف';
  let x0, y0;
  scroll.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  scroll.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (zoom === 100 && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) show(page + (dx > 0 ? 1 : -1));
  };
  wrap = $c('div', 'position:relative;width:100%');
  cover = $c('div', 'position:absolute;left:0;right:0;bottom:0;background:#f6f0dc;display:none');
  wrap.append(img, cover);
  scroll.append(wrap);

  // وضع الحفظ: نغطيو الصفحة ونكشفوها سطر بسطر
  const hbar = $c('div', 'display:none;gap:6px;padding:6px;background:#0b3b3c;flex-wrap:wrap;justify-content:center');
  const addH = (label, fn) => { const b = $c('button', btn, label); b.onclick = fn; hbar.append(b); };
  addH('اكشف سطر', () => { step = Math.min(15, step + 1); draw(); });
  addH('غطي سطر', () => { step = Math.max(0, step - 1); draw(); });
  const done = () => JSON.parse(localStorage.getItem('mushafHifz') || '{}');
  addH('✅ حفظتها / راجعتها', () => {
    const d = done(); d[page] = Date.now(); localStorage.setItem('mushafHifz', JSON.stringify(d)); listHifz();
  });
  addH('📊 المراجعة', () => res.textContent ? (res.textContent = '') : listHifz());
  function listHifz() {
    const d = done(), keys = Object.keys(d).sort((a, b) => d[a] - d[b]);
    res.textContent = '';
    res.append($c('div', 'padding:10px;color:#000;font-weight:bold', 'المحفوظ: ' + keys.length + ' من 604 صفحة (الأقدم مراجعة أولاً)'));
    keys.forEach(n => {
      const days = Math.floor((Date.now() - d[n]) / 864e5);
      const r = $c('div', 'padding:10px;border-bottom:1px solid #ddd;color:#000', 'صفحة ' + n + ' — راجعتها من ' + days + ' يوم');
      r.onclick = () => { res.textContent = ''; show(+n); };
      res.append(r);
    });
  }
  add('🧠 وضع الحفظ', () => {
    hifz = !hifz; step = 0; hbar.style.display = hifz ? 'flex' : 'none'; res.textContent = ''; draw();
  });
  box.append(bar, res, scroll, hbar);

  const card = $c('button', btn + ';display:block;width:calc(100% - 24px);margin:12px;padding:22px;font-size:22px', '📖 المصحف الشريف — ورش عن نافع');
  card.onclick = open;
  // المربع بعد قسم الأذان مباشرة
  // (داخل صفحة المواقيت برك، باش ما يبانش في كل الصفحات)
  const adhan = document.getElementById('adTest')?.closest('.card');
  if (adhan) { card.style.width = '100%'; card.style.margin = '12px 0'; adhan.after(card); }
  else document.getElementById('prayer')?.append(card);
  box.classList.add('noor-ov');
  document.body.append(box);
})();
