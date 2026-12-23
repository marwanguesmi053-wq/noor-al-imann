// مربع المصحف (ورش) بلا انترنت
(function () {
  const $c = (t, css, txt) => { const e = document.createElement(t); e.style.cssText = css || ''; if (txt) e.textContent = txt; return e; };
  const btn = 'padding:8px 12px;border:1px solid #c9a24b;border-radius:8px;background:#0b3b3c;color:#f3d98b;font-size:16px';
  const norm = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/سورة\s*/, '').trim();
  let page = +localStorage.getItem('mushafPage') || 1, zoom = 100, box, img, num, scroll;

  function show(n) {
    page = Math.min(604, Math.max(1, n || 1));
    img.src = 'mushaf/page' + page + '.jpg';
    num.value = page; scroll.scrollTop = 0;
    localStorage.setItem('mushafPage', page);
  }
  function setZoom(z) { zoom = Math.min(300, Math.max(100, z)); img.style.width = zoom + '%'; }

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
  bar.append(q);
  scroll = $c('div', 'flex:1;overflow:auto;direction:ltr');
  img = $c('img', 'width:100%;display:block'); img.alt = 'صفحة المصحف';
  let x0, y0;
  scroll.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  scroll.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (zoom === 100 && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) show(page + (dx > 0 ? 1 : -1));
  };
  scroll.append(img);
  box.append(bar, res, scroll);

  const card = $c('button', btn + ';display:block;width:calc(100% - 24px);margin:12px;padding:22px;font-size:22px', '📖 المصحف الشريف — ورش عن نافع');
  card.onclick = open;
  // المربع بعد قسم الأذان مباشرة
  // (داخل صفحة المواقيت برك، باش ما يبانش في كل الصفحات)
  const adhan = document.getElementById('adTest')?.closest('.card');
  if (adhan) { card.style.width = '100%'; card.style.margin = '12px 0'; adhan.after(card); }
  else document.getElementById('prayer')?.append(card);
  document.body.append(box);
})();
