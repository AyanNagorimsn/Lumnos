/** @type {import('next').NextConfig} */

// `GITHUB_PAGES=true npm run build` exports a static site into .next-pages/ for
// https://epiclegionstudio.github.io/Lumnos/ (see .github/workflows/pages.yml).
// Normal `npm run dev` / `npm run build` are unchanged.
const pages = process.env.GITHUB_PAGES === 'true';
const basePath = pages ? '/Lumnos' : '';

const nextConfig = pages
  ? {
      output: 'export',
      basePath,
      distDir: '.next-pages', // the export lands here; kept apart from .next so it never disturbs a running dev server
      trailingSlash: true, // /work/ -> work/index.html, which GitHub Pages serves
      images: { unoptimized: true }, // no image server on GitHub Pages
      env: { NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {};

export default nextConfig;
