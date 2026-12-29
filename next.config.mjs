/** @type {import('next').NextConfig} */
const nextConfig = {
  // Built as plain files (into `out/`), so Vercel (or any static host) serves it
  // straight from its cache: no server, nothing to wake up.
  output: 'export',
  images: { unoptimized: true },
  // set only by the GitHub Pages build (.github/workflows/deploy.yml)
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  // on Pages, /company has to be a folder holding index.html
  trailingSlash: Boolean(process.env.NEXT_PUBLIC_BASE_PATH),
};

export default nextConfig;
