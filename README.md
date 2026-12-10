# chaitanyaafle.github.io

Personal site of Chaitanya Afle: blog, projects, research, CV. Built with [Quarto](https://quarto.org), deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Quick start

```bash
brew install quarto   # once
quarto preview        # live preview
quarto render         # build into _site/
```

## Structure

```
_quarto.yml               # site config: navbar, theme, SEO, analytics
index.qmd                 # home: intro + latest posts + projects
blog/
  index.qmd               # post listing (+ RSS at /blog/index.xml)
  posts/_metadata.yml     # defaults for every post (author, ...)
  posts/<slug>/index.qmd  # one folder per post, assets alongside
projects/
  index.qmd               # project grid
  <slug>/index.qmd        # one page per project (front matter: title, description, order)
  <slug>/demo/            # optional standalone HTML/JS demo, copied as-is
research/index.qmd        # publications (from research/publications.bib)
cv/index.qmd, cv/cv.pdf   # CV page + PDF download
about/index.qmd           # bio + contact
assets/
  scss/light.scss, dark.scss   # theme (Bootstrap variables + --site-* CSS vars)
  css/site.css                 # layout touches
  templates/post-list.ejs      # compact post list used on home and /blog/
  head.html                    # Search Console verification tag goes here
```

## Adding things

- **Post:** `blog/posts/my-post/index.qmd` with `title`, `date`, `description`, `categories`. It appears on `/blog/` and the home page. Use `var(--site-muted)`, `var(--site-card-bg)`, `var(--site-border)` in custom CSS so it works in dark mode.
- **Project:** `projects/my-project/index.qmd` with `title`, `description`, `order`.
- **Small demo:** drop files in `projects/<slug>/demo/`, served at `/projects/<slug>/demo/`.
- **Large app:** keep it in its own repo with GitHub Pages enabled; it is served at `https://chaitanyaafle.github.io/<repo>/`. Avoid repo names that clash with site folders (`blog`, `projects`, `research`, `cv`, `about`).

## URLs kept from the old /blog site

- `/blog/posts/battleship-rl/` is unchanged.
- `/blog/posts.html` → `/blog/` and `/blog/about.html` → `/about/` via Quarto `aliases`.
