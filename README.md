# Personal academic website of Mathis Mourey

Source of the GitHub Pages site. The site is built by Jekyll, which GitHub Pages runs automatically: no build step or plugin is required.

## Publishing on GitHub Pages

The site is published from the repository `MatMou/MathisMoureyWebpage` at
`https://matmou.github.io/MathisMoureyWebpage/`.

1. Keep the folder structure exactly as it is here. Jekyll looks for templates in `_layouts/` and
   `_includes/`, for content in `_data/`, and the page loads `assets/css/site.css` and
   `assets/js/contagion.js`. If these files end up at the top level of the repository, the build fails.
2. In the repository, open Settings, then Pages, and set "Source" to "GitHub Actions". The workflow in
   `.github/workflows/jekyll-gh-pages.yml` then builds and publishes the site on every push to `main`.
3. `_config.yml` sets `baseurl: "/MathisMoureyWebpage"`, the repository name. If the repository is
   renamed, change `baseurl` to the new name. If it is renamed to `MatMou.github.io`, the site moves to
   `https://matmou.github.io` and `baseurl` must be set to `""`.

The stylesheet is called `site.css`, not `style.css`, because the default theme added by GitHub Pages
writes its own `assets/css/style.css`, which would replace it.

## Structure

| File or folder | Content |
|---|---|
| `_config.yml` | Site title, URL and menu |
| `_data/publications.yml` | Publications and working papers, with optional code, data, PDF and slides links |
| `_data/teaching.yml` | Teaching positions and courses taught |
| `_data/teaching_materials.yml` | Materials for the classes currently taught |
| `_data/courses.yml` | Courses available, based on areas of expertise |
| `_data/cv.yml` | Education, research positions, conferences, reviewing, skills |
| `files/papers/`, `files/teaching/` | Files hosted on the site (PDF, slides, data, notebooks) |
| `index.html`, `research.html`, `teaching.html`, `courses.html`, `cv.html` | Page templates |
| `_layouts/`, `_includes/`, `assets/css/`, `assets/js/` | Layout, style and homepage animation |
| `.github/workflows/` | GitHub Actions workflow that builds and publishes the site |

Content is edited only in the YAML files of `_data/`. The pages read from them.

## Adding code and data for a paper

Fill in the `code` and/or `data` fields of the paper in `_data/publications.yml`:

```yaml
- authors: "M. Mourey, M. Shahrour & F. Soiman"
  year: 2025
  title: "Cross Weekend Effect: ..."
  ...
  code: "https://github.com/MatMou/cross-weekend-effect"
  data: "https://doi.org/10.5281/zenodo.XXXXXXX"
```

"Code" and "Data" buttons then appear next to the paper. A link may point to an external service (GitHub, Zenodo, OSF) or to a file stored in this repository, such as `/files/papers/cross-weekend-data.zip`. Large datasets are better placed on Zenodo or OSF, which also issue a DOI; GitHub refuses files above 100 MB.

## Adding teaching materials

Add an entry to `_data/teaching_materials.yml` (a commented example is in the file) and delete the line `[]` at the bottom. Files can be stored in `files/teaching/`.

## Adding a course

Add an entry to `_data/courses.yml` (commented examples for Financial Crises, Event Studies and Financial Theory are in the file) and delete the line `[]` at the bottom.

## Local preview (optional)

```bash
gem install jekyll
jekyll serve
```

Then open `http://localhost:4000/MathisMoureyWebpage/`.
