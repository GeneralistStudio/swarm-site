// For files in public/. GitHub Pages serves the site from a sub-folder
// (/swarm-site/), so their addresses need it in front; on Vercel it's empty.
export const asset = (path) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;
