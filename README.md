# Aquamuse

Static website for Aquamuse, ready for GitHub Pages.

## Publish on GitHub Pages

1. Create a new public GitHub repository.
2. Upload all files from this folder to the repository root.
3. Open `Settings -> Pages`.
4. In `Build and deployment`, choose:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Save and wait for GitHub to publish the site.

After publishing, replace `https://aquamuse.example` in `sitemap.xml` and `index.html` with the real GitHub Pages URL.

## Temporarily hidden pages

Blog and selection pages are retained in `drafts/blog.html` and `drafts/brendy.html`. Preview: https://aquamuse.store/drafts/. Each preview links to GitHub editing. This is an unlisted public preview, not a password-protected area; all draft pages use noindex/nofollow and are omitted from the public navigation and sitemap. Do not disallow crawling in robots.txt: crawlers must read the noindex directive.

To publish again, move each page to the root, remove the draft notice, robots meta and drafts stylesheet, change ../ asset/page paths back to root-relative file paths, and restore navigation and sitemap entries.
