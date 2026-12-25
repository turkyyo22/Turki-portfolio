// Canonical site URL for metadata, the sitemap and link previews.
// Set NEXT_PUBLIC_SITE_URL when the site moves to a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://turki-portfolio-seven.vercel.app").replace(/\/+$/, "");

/** The site's version, shown in the footer. Keep it the same as in package.json (a test checks). */
export const SITE_VERSION = "3.1.0";
