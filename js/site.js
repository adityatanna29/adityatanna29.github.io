(() => {
  const root = document.documentElement;
  let preference;
  try { preference = localStorage.getItem('aditya-theme'); } catch (_) {}
  root.dataset.theme = preference || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    const refresh = () => {
      const dark = root.dataset.theme === 'dark';
      button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
      button.setAttribute('aria-pressed', String(dark));
    };
    refresh();
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('aditya-theme', root.dataset.theme); } catch (_) {}
      refresh();
    });
  });
})();

addEventListener('DOMContentLoaded', () => {
  const search = document.querySelector('#search');
  const year = document.querySelector('#year');
  const papers = [...document.querySelectorAll('.publication')];
  const groups = document.querySelectorAll('.group-label');
  function filter() {
    const query = search.value.trim().toLowerCase();
    for (const paper of papers) {
      paper.hidden = (year.value !== '' && paper.dataset.year !== year.value) ||
        !paper.textContent.toLowerCase().includes(query);
    }
    for (const heading of groups) {
      let next = heading.nextElementSibling;
      heading.hidden = true;
      while (next && next.matches('.publication')) {
        if (!next.hidden) { heading.hidden = false; break; }
        next = next.nextElementSibling;
      }
    }
    const visible = papers.filter(paper => !paper.hidden).length;
    document.querySelector('#count').textContent = visible ? visible + ' of ' + papers.length + ' papers' : 'No matching papers. Try another search or reset.';
  }
  function reset() {
    search.value = '';
    year.value = '';
    filter();
  }
  search.addEventListener('input', filter);
  year.addEventListener('change', filter);
  document.querySelector('#clear').addEventListener('click', () => { reset(); search.focus(); });
  document.querySelectorAll('a[href^="#pub-"]').forEach(link => {
    link.addEventListener('click', () => { if (document.getElementById(link.hash.slice(1))?.hidden) reset(); });
  });
  function openTarget(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (target.matches('.publication')) {
      if (target.hidden) reset();
    } else if (target.matches('details')) target.open = true;
  }
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (a) openTarget(a.hash);
  });
  addEventListener('hashchange', () => openTarget(location.hash));
  openTarget(location.hash);
  document.querySelector('.filters').hidden = false;
  filter();
});

addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.section-nav');
  const toggle = nav.querySelector('.menu-toggle');
  const links = nav.querySelector('.nav-links');
  nav.dataset.enhanced = '';
  toggle.hidden = false;
  function menu(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => menu(!links.classList.contains('open')));
  links.addEventListener('click', () => menu(false));
  document.addEventListener('click', event => { if (!nav.contains(event.target)) menu(false); });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });
  const sections = [...links.querySelectorAll('a')].map(a => [a, document.querySelector(a.hash)]);
  function markSection() {
    const total = document.documentElement.scrollHeight - innerHeight;
    nav.querySelector('.page-progress').style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / (total || 1))) + ')';
    const offset = nav.getBoundingClientRect().height + 100;
    const visible = sections.filter(([, section]) => section.getBoundingClientRect().top <= offset);
    const current = visible[visible.length - 1] || sections[0];
    for (const pair of sections) {
      if (pair === current) pair[0].setAttribute('aria-current', 'location');
      else pair[0].removeAttribute('aria-current');
    }
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(() => { markSection(); queued = false; });
    queued = true;
  }, {passive:true});
  markSection();

  for (const button of document.querySelectorAll('.copy')) {
    if (!navigator.clipboard) continue;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied ✓';
        setTimeout(() => { button.textContent = 'Copy citation'; }, 1600);
      } catch { window.prompt('Copy this citation', button.dataset.copy); }
    });
  }

  const viewer = document.querySelector('.viewer');
  if (!viewer.showModal) return;
  const figures = [...document.querySelectorAll('.publication-visual a')];
  const photo = viewer.querySelector('img');
  let index = 0;
  function show(i) {
    index = (i + figures.length) % figures.length;
    const link = figures[index];
    const title = link.closest('.publication').querySelector('.paper-title').textContent;
    photo.src = link.href;
    photo.alt = 'Figure for ' + title;
    viewer.querySelector('#figure-caption').textContent = title;
    viewer.querySelector('.figure-counter').textContent = (index + 1) + ' / ' + figures.length;
  }
  figures.forEach((link, i) => {
    const tag = link.closest('.publication').querySelector('.pub-links a[href^="images/"]');
    for (const trigger of [link, tag].filter(Boolean)) {
      trigger.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        show(i);
        viewer.showModal();
      });
    }
  });
  let start = null;
  photo.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  photo.addEventListener('touchend', event => {
    if (!start || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
  viewer.querySelector('[data-prev]').onclick = () => show(index - 1);
  viewer.querySelector('[data-next]').onclick = () => show(index + 1);
  viewer.querySelector('[data-close]').onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
});

addEventListener('DOMContentLoaded', () => {
  const dialog = document.querySelector('.finder');
  if (!dialog.showModal) return;
  const toggle = document.querySelector('.find-toggle');
  const query = dialog.querySelector('input');
  const results = dialog.querySelector('#find-results');
  const status = dialog.querySelector('#find-status');
  const entries = [];
  for (const [type, selector, label] of [
    ['Section', 'main section', '.section-title'],
    ['Paper', '.publication', '.paper-title'],
    ['Project', '.project-entry', 'summary'],
    ['Blog', '.blog-entry', 'summary']
  ]) {
    for (const item of document.querySelectorAll(selector)) {
      const title = item.querySelector(label).textContent.trim();
      const searchable = type === 'Section' ? title : item.textContent;
      entries.push({id:item.id, type, title, text:searchable.toLowerCase()});
    }
  }
  function populate() {
    const term = query.value.trim().toLowerCase();
    const matches = term ? entries.filter(e => e.text.includes(term)) : entries.filter(e => e.type === 'Section');
    results.textContent = '';
    for (const entry of matches) {
      const link = document.createElement('a');
      link.className = 'find-result';
      link.href = '#' + entry.id;
      const type = document.createElement('small');
      type.textContent = entry.type;
      link.append(type, entry.title);
      results.append(link);
    }
    if (!matches.length) results.textContent = 'No matches.';
    status.textContent = matches.length + ' results';
  }
  function open() {
    query.value = '';
    populate();
    dialog.showModal();
    query.focus();
  }
  toggle.hidden = false;
  toggle.onclick = open;
  dialog.querySelector('[data-close-find]').onclick = () => dialog.close();
  query.addEventListener('input', populate);
  results.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (!a) return;
    dialog.close();
    const target = document.getElementById(a.hash.slice(1));
    requestAnimationFrame(() => {
      const focus = target.matches('details') ? target.querySelector('summary') :
        target.querySelector('.paper-title,summary,.section-title');
      if (focus) {
        if (!focus.matches('summary')) focus.tabIndex = -1;
        focus.focus({preventScroll:true});
      }
      target.scrollIntoView({block:'start'});
    });
  });
  dialog.addEventListener('keydown', event => {
    const items = [...results.querySelectorAll('a')];
    const i = items.indexOf(document.activeElement);
    if (!items.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (event.key === 'ArrowUp' && i <= 0) query.focus();
      else items[Math.min(items.length - 1, event.key === 'ArrowDown' ? i + 1 : i - 1)].focus();
    } else if (event.key === 'Enter' && document.activeElement === query) {
      event.preventDefault();
      items[0].click();
    }
  });
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (event.key === '/') { event.preventDefault(); open(); }
  });
});

// A folded ribbon along each margin. Combine a slow ambient drift with eased scroll movement.
addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('.contours');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let phase = 0;
  let drift = 0;
  let frame = 0;
  let lastTime = 0;

  function paint(time) {
    frame = 0;
    if (document.hidden) return;
    if (!reduced.matches && lastTime && time - lastTime < 32) {
      requestPaint();
      return;
    }
    const w = document.documentElement.clientWidth;
    const h = innerHeight;
    const target = reduced.matches ? 0 : 5 * scrollY / Math.max(1, document.documentElement.scrollHeight - h);
    const dt = lastTime ? Math.min(time - lastTime, 80) : 16;
    phase += (target - phase) * (1 - Math.exp(-dt / 110));
    if (reduced.matches) {
      phase = 0;
      drift = 0;
    } else {
      drift += dt * .00016;
    }
    lastTime = time;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr);
      canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const gutter = document.querySelector('.container').getBoundingClientRect().left;
    const reach = Math.min(275, Math.max(w < 768 ? 13 : 23, gutter + 6));
    const dark = document.documentElement.dataset.theme === 'dark';
    const ink = dark ? '255,255,255' : '0,0,0';
    const strands = reach < 30 ? 6 : 22;
    for (const edge of [0,1]) {
      ctx.save();
      if (edge) { ctx.translate(w,h); ctx.rotate(Math.PI); }
      const wash = ctx.createLinearGradient(0,0,reach,0);
      wash.addColorStop(0,'rgba('+ink+',.021)');
      wash.addColorStop(1,'rgba('+ink+',0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0,0,reach,h);
      const fade = ctx.createLinearGradient(0,0,reach,0);
      fade.addColorStop(0,'rgba('+ink+','+(dark ? .21 : .16)+')');
      fade.addColorStop(.64,'rgba('+ink+',.095)');
      fade.addColorStop(1,'rgba('+ink+',0)');
      ctx.strokeStyle = fade;
      for (let n=0;n<strands;n++) {
        const u = n / (strands - 1);
        ctx.lineWidth = .65 + .35 * Math.sin(Math.PI*u);
        ctx.beginPath();
        for (let y=-8;y<h+9;y+=8) {
          const t = y/h;
          const angle = t*6.6 + phase + drift + edge*1.8;
          const spine = .37 + .24*Math.sin(angle) + .11*Math.sin(2*angle-.6);
          const fold = .48*Math.cos(angle*.85 + edge*.25);
          const bow = .13*Math.sin(Math.PI*u)*Math.sin(angle+u*2);
          const x = reach*(spine + (u-.5)*fold*2 + bow);
          if (y === -8) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    if (!reduced.matches) requestPaint();
  }
  function requestPaint() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  addEventListener('scroll', () => { if (!reduced.matches) requestPaint(); }, {passive:true});
  addEventListener('resize',requestPaint);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    requestPaint();
  });
  reduced.addListener(requestPaint);
  new MutationObserver(requestPaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  requestPaint();
});
