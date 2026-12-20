export const SITE_NAME = "Sunbird English";
export const SITE_DOMAIN = "sunbirdenglish.com";
export const SUPPORT_EMAIL = `contact@${SITE_DOMAIN}`;
export const NOREPLY_EMAIL = `noreply@${SITE_DOMAIN}`;

// must be a literal `process.env.NEXT_PUBLIC_*` access, so that Next.js can inline it for the browser
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
