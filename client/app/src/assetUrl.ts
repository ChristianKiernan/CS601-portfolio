/*
 * Turns a path inside public/ into a URL that works on the deployed site.
 * The app is served under a base path (/CS601-portfolio/), and Vite only rewrites
 * paths in HTML and CSS, so paths used in JSX get the base added here (like Icon does).
 *
 *   assetUrl('images/projects/url-shortener.svg') → '/CS601-portfolio/images/projects/url-shortener.svg'
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
