# Personal Blog

A Quarto-based blog for technical articles with interactive visualizations.

## 🚀 Quick Start

```bash
# Install Quarto (https://quarto.org/docs/get-started/)
# Mac: brew install quarto

# Preview locally
quarto preview

# Build for production
quarto render
```

## 📁 Structure

```
blog-site/
├── _quarto.yml           # Site configuration
├── index.qmd             # Homepage
├── posts.qmd             # Article listing
├── about.qmd             # About page
├── posts/                # All articles
│   ├── battleship-rl/    # First article
│   │   ├── index.qmd     # Article content
│   │   └── assets/       # Article-specific assets
│   └── [future-posts]/
├── assets/               # Shared site assets
│   └── css/global.css
└── .github/workflows/    # Auto-deploy
```

## ✏️ Adding a New Post

1. Create folder: `posts/my-new-post/`
2. Add `index.qmd` with front matter:
   ```yaml
   ---
   title: "My New Post"
   date: "2024-12-20"
   categories: [category1, category2]
   ---
   ```
3. Add assets in `posts/my-new-post/assets/`
4. Preview: `quarto preview`
5. Commit and push → auto-deploys

## 🌐 Deployment

GitHub Actions automatically deploys to GitHub Pages on push to `main`.

**First-time setup:**
1. Push to GitHub
2. Go to Settings → Pages
3. Source: GitHub Actions

## 📝 Current Articles

- **[Battleship RL](posts/battleship-rl/)** – How a CNN learned optimal Battleship strategy without reward shaping

## 🛠️ Tech Stack

- [Quarto](https://quarto.org) – Document rendering
- [D3.js](https://d3js.org) – Interactive visualizations  
- GitHub Pages – Hosting
