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
  const slider = document.querySelector('#confidence');
  const prediction = document.querySelector('#prediction');
  const gap = document.querySelector('#gap');
  function updateProbability() {
    const difference = Number(slider.value) - 70;
    const size = Math.abs(difference);
    prediction.value = slider.value + '%';
    slider.setAttribute('aria-valuetext', prediction.value);
    gap.textContent = size === 0 ? 'Predicted and observed rates match.' :
      size + ' percentage point' + (size === 1 ? '' : 's') + ' too ' + (difference > 0 ? 'high.' : 'low.');
  }
  slider.disabled = false;
  slider.addEventListener('input', updateProbability);
  updateProbability();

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
