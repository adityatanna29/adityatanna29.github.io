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
    const offset = nav.getBoundingClientRect().height + 100;
    const visible = sections.filter(([, section]) => section.getBoundingClientRect().top <= offset);
    const current = visible.at(-1) || sections[0];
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
    const title = link.closest('.publication').querySelector('h3').textContent;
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
  viewer.querySelector('[data-prev]').onclick = () => show(index - 1);
  viewer.querySelector('[data-next]').onclick = () => show(index + 1);
  viewer.querySelector('[data-close]').onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
});
