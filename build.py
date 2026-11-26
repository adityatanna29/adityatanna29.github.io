"""Regenerate the static homepage from publication data; no dependencies required."""
from pathlib import Path
import json
from html import escape

ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT/'data/profile.json').read_text())
figures = {
    'orionmsp2025': 'orion-msp.png', 'pocket2026': 'distillation.png',
    'finetuning2026': 'fine-tuning.jpg', 'tabtune2026': 'tabtune.png',
    'ontology2026': 'clinical-qa.png', 'orionbix2026': 'orion-bix.png',
    'peraugy2025': 'peraugy.png', 'health2026': 'distillation.png',
}

def publication(p, label):
    figure = figures.get(p['id'])
    visual = f'<a href="images/sides/{figure}" target="_blank" rel="noopener" aria-label="Open figure for {escape(p["title"], quote=True)}"><img class="sideimg" src="images/sides/{figure}" alt="Figure for {escape(p["title"], quote=True)}" loading="lazy"></a>' if figure else ''
    authors = escape(p['authors']).replace('Aditya Tanna', '<span class="thisauthor">Aditya Tanna</span>')
    links = []
    if p['url']:
        links.append(f'<a class="tag" href="{escape(p["url"], quote=True)}" target="_blank" rel="noopener">'+('arXiv' if 'arxiv.org' in p['url'] else 'Paper')+'</a>')
    if p['id']=='tabtune2026': links.append('<a class="tag" href="https://github.com/Lexsi-Labs/TabTune" target="_blank" rel="noopener">Code</a>')
    if figure: links.append(f'<a class="tag" href="images/sides/{figure}" target="_blank" rel="noopener">Figure</a>')
    note = ''
    if p.get('note'):
        note = f'<details class="paper-note"><summary>Research note</summary><p>{escape(p["note"])}</p></details>'
    award=f'<span class="award">{escape(p["award"])}</span> · ' if p.get('award') else ''
    return f'''<article class="publication" id="pub-{p['id']}" data-year="{p['year']}">
      <div class="publication-visual">{visual}</div>
      <div class="paper"><h3 class="paper-title" style="margin:0">[{label}] {escape(p['title'])}</h3>
      <div>{authors}</div><div>{award}<span class="venue">{escape(p['venue'])} {p['year']}</span></div>
      <div class="pub-links">{''.join(links)}</div>{note}</div></article>'''

pubs=[]
for category,prefix,heading in [('Conference & journal','C','Conference and journal'),('Workshop & preprint','W','Workshops')]:
    pubs.append(f'<h3 class="group-label">{heading}</h3>')
    for n,p in enumerate([p for p in data['publications'] if p['type']==category],1): pubs.append(publication(p,f'{prefix}.{n}'))

def blog_entry(blog):
    title = escape(blog['title'])
    url = 'https://lexsi.ai/resources/articles/' + escape(blog['slug'], quote=True)
    return f'''<details class="blog-entry" name="blog-previews">
      <summary>{title}</summary>
      <div class="blog-body"><p>{escape(blog['summary'])}</p>
      <a href="{url}" aria-label="Read {title} on Lexsi">Read on Lexsi ↗</a></div>
    </details>'''

page='''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aditya Tanna | Research Scientist II at Lexsi Labs</title>
<meta name="description" content="Aditya Tanna leads tabular foundation model research at Lexsi Labs. Research on synthetic pretraining, fine-tuning, calibration, distillation, and structured learning.">
<meta name="robots" content="index,follow">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/site.css"><script src="js/site.js"></script>
</head><body><a class="skip" href="#about">Skip to content</a>
<div class="container">
<nav class="section-nav" aria-label="Page sections">
 <button class="theme-toggle" type="button" aria-label="Toggle dark mode"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.4 15.4A9 9 0 0 1 8.6 3.6a9 9 0 1 0 11.8 11.8Z"/></svg></button>
 <div class="nav-links"><a href="#about">About</a><a href="#publications">Publications</a><a href="#projects">Projects</a><a href="#blogs">Blogs</a><a href="#timeline">Timeline</a></div>
</nav>
<div class="layout">
<aside class="profile" aria-label="Profile and contact links">
 <img class="profilepic" src="images/profile.png" width="960" height="990" alt="Aditya Tanna" fetchpriority="high">
 <h1 class="name">Aditya Tanna</h1><p class="position">Research Scientist II · Lexsi Labs</p>
 <div class="socials">
  <a class="email" href="mailto:adityatanna29@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>adityatanna29 [at] gmail [dot] com</a>
  <a href="https://github.com/adityatanna29" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21v-4c-5 1-6-2-6-2m12 6v-4c0-1-.2-2-1-3 4 0 6-2 6-6 0-2-1-3-2-4 0-1 0-2-1-3-2 0-3 1-4 1h-2C10 1 8 1 6 1c-1 1-1 3-1 4-1 1-2 2-2 4 0 4 3 5 7 5-1 1-1 2-1 3"/></svg>GitHub</a>
  <a href="https://www.linkedin.com/in/aditya-tanna29/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.1M11 17v-7m0 3c0-4 6-4 6 0v4"/></svg>LinkedIn</a>
  <a href="https://scholar.google.com/citations?user=8y8sDywAAAAJ" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-6 10 6-10 6Z"/><path d="M6 12v6c4 3 8 3 12 0v-6M22 9v9"/></svg>Google Scholar</a>
  <a class="source-link" href="https://github.com/adityatanna29/adityatanna29.github.io" target="_blank" rel="noopener">Website source</a>
 </div>
</aside>
<main class="content">
 <section class="section" id="about">
 <p class="availability">Applying for PhD programs · Fall 2027</p>
 <h2 class="hero-title">Learning from <i>structured data.</i></h2>
 <p class="intro">I study what foundation models learn from tables, when adapting them helps, and which predictions we can trust.</p>
 <p>At Lexsi Labs, I lead research on tabular foundation models. I built <a href="#pub-tabtune2026">TabTune</a> to compare these models under a common interface. My <a href="#pub-finetuning2026">fine-tuning work</a> asks how adaptation changes both accuracy and calibration. I’m interested in pursuing these questions during a PhD.</p>
 <p>I earned my B.Tech. in Mathematics and Computing at Dhirubhai Ambani University. With Prof. Abhishek Jindal, I studied <a href="#pub-ontology2026">clinical question answering</a>. With Prof. Sourish Dasgupta, I worked on <a href="#pub-peraugy2025">personalized summarization</a>.</p>
 <div class="hero-actions"><a href="#publications">Explore publications ↓</a><a href="mailto:adityatanna29@gmail.com">Get in touch ↗</a></div></section>
 <section class="section" id="calibration"><h2 class="section-title">Calibration, by example</h2>
 <div class="experiment"><p>Imagine a classifier that gives 100 patients the same probability of a positive outcome. In this example, 70 of them have that outcome. How closely does the model’s probability match the observed rate?</p>
 <div class="meter-label"><label for="confidence">Predicted probability</label><output id="prediction" for="confidence">90%</output></div>
 <input type="range" id="confidence" min="0" max="100" value="90" aria-describedby="calibration-help" disabled>
 <div class="meter-label"><span>Observed positive rate</span><b>70%</b></div><div class="track"><span></span></div>
 <p id="calibration-help" class="reading"><strong id="gap">20 percentage points too high.</strong> <span>Illustrative data for one group.</span></p></div></section>
 <section class="section" id="publications"><h2 class="section-title">Publications</h2>
 <div class="filters" hidden><label>Search publications<input id="search" type="search" placeholder="Title, author, or venue"></label><label>Year<select id="year"><option value="">All years</option>__YEARS__</select></label><button type="button" id="clear">Reset</button><span id="count" role="status"></span></div>
 __PUBLICATIONS__
 </section>
 <section class="section" id="projects"><h2 class="section-title">Projects</h2>
 <article class="project"><div><h3>TabTune: A Unified Tabular ML Toolkit</h3><p>An open-source library for inference, meta-learning, supervised fine-tuning, and parameter-efficient adaptation across 24 tabular foundation models. The library also supports 11 time-series foundation models.</p><div class="pub-links"><a class="tag" href="https://github.com/Lexsi-Labs/TabTune" target="_blank" rel="noopener">GitHub</a><a class="tag" href="https://tabtune.lexsi.ai/">Documentation</a><a class="tag" href="https://dl.acm.org/doi/10.1145/3774905.3793137" target="_blank" rel="noopener">Paper</a></div></div><a href="images/sides/tabtune.png" target="_blank" rel="noopener" aria-label="Open TabTune overview"><img src="images/sides/tabtune.png" alt="TabTune toolkit architecture" loading="lazy"></a></article>
 <article class="project no-image"><div><h3>Forty8: Calibrated World Cup Forecasting</h3><p>I stacked four rating models and simulated 300,000 tournament outcomes. The model achieved a held-out log loss of 0.967 across ten tournaments from 2010 to 2024. <a href="https://drive.google.com/file/d/18x8mdeDx2EoKPHI8JB3WdwYiXYmDW5Qk/view?usp=sharing">Read the report ↗</a></p></div></article>
 </section>
 <section class="section" id="blogs"><h2 class="section-title">Blogs</h2>
 <div class="blog-list">__BLOGS__</div></section>
 <section class="section" id="timeline"><h2 class="section-title">Timeline</h2>
 <div class="news-scroll" tabindex="0" role="region" aria-label="Research and career timeline">
  <div class="news-item"><strong>November 2026</strong> · Promoted to Research Scientist II at Lexsi Labs.</div>
  <div class="news-item"><strong>October 2026</strong> · Selected to present my clinical QA research at the Google DeepMind APAC Research Symposium.</div>
  <div class="news-item"><strong>2026:</strong> Our work on distilling tabular foundation models for structured health data received a <em>Spotlight</em> at SD4H @ ICML. Our credit-risk study received an <em>Oral</em> presentation at FinDS @ SIGMOD/PODS.</div>
  <div class="news-item"><strong>2026:</strong> TabTune, our fine-tuning study, and Orion-BiX appear at The Web Conference (WWW). Our ontology-grounded clinical QA work appears at CIKM.</div>
  <div class="news-item"><strong>2025:</strong> Our personalized summarization work, PerAugy, was published in TMLR.</div>
  <div class="news-item"><strong>August 2025:</strong> Joined Lexsi Labs as a graduate intern. Became a Research Scientist in November 2025.</div>
  <div class="news-item"><strong>May 2025:</strong> Completed my B.Tech. in Mathematics and Computing at Dhirubhai Ambani University.</div>
  <div class="news-item"><strong>January 2024:</strong> Began working with Prof. Sourish Dasgupta as a Research Assistant at the Knowledge and Discovery Lab.</div>
 </div></section>
 <section class="section details" id="teaching"><h2 class="section-title">Teaching &amp; Service</h2>
 <p>At Dhirubhai Ambani University, I was a Teaching Assistant for <strong>Object Oriented Programming</strong> with Prof. Sourish Dasgupta (January–June 2025), <strong>Database Management Systems</strong> with Prof. Amit Mankodi (July–December 2024), and <strong>Big Data Processing</strong> with Prof. PM Jat (July–December 2024).</p>
 <p><strong>Reviewer:</strong> ICLR 2027, WWW 2027, NeurIPS 2026, ML4H 2026, CIKM 2026, and the FMSD and SD4H workshops at ICML 2026. I also serve on the AAAI-27 Undergraduate Consortium program committee.</p>
 </section>

 <footer>Updated __UPDATED__ · © 2026 Aditya Tanna. Layout reference: <a href="https://wattsishaan.github.io/" target="_blank" rel="noopener">Ishaan Watts</a>, whose site credits <a href="https://github.com/SebastinSanty/minimal-research-theme" target="_blank" rel="noopener">minimal-research-theme</a>.</footer>
</main></div></div></body></html>
'''
(ROOT/'index.html').write_text(page.replace('__BLOGS__', '\n'.join(blog_entry(blog) for blog in data['blogs'])).replace('__PUBLICATIONS__','\n'.join(pubs)).replace('__YEARS__', ''.join(f'<option>{year}</option>' for year in sorted({p['year'] for p in data['publications']}, reverse=True))).replace('__UPDATED__', escape(data['updated'])))
print(f"Generated homepage with {len(data['publications'])} papers and {sum(p['id'] in figures for p in data['publications'])} publication figure placements.")
