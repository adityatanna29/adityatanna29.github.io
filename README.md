# Aditya Tanna — research homepage

Open index.html to preview the site. The portrait, figures, publication search, year filter, research notes, calibration example and theme switch work locally.

## Publish to the existing GitHub Pages site

Copy the contents of this folder into the root of the adityatanna29.github.io repository on a review branch. Check the diff, then merge into the branch currently serving GitHub Pages. The generated index.html is included.

## Maintain the site

Edit blog entries, publication metadata and optional research notes in data/profile.json. Only add work you want publicly visible. Edit the biography, career milestones, projects and markup in build.py. Run python3 build.py and commit the updated index.html alongside the source. Edit css/site.css for styling and js/site.js for interactive behavior.

The probability slider compares a hypothetical predicted probability against one group's fixed observed rate. It uses illustrative data. With JavaScript disabled the example shows its initial value and all publications remain readable.
