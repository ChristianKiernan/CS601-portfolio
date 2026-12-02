// Types shared by the React app (client/) and the Express API (server/)

export interface Project {
  id: string; // URL slug, e.g. "url-shortener" → /app/projects/url-shortener
  title: string;
  kind: string; // e.g. "Personal project" or "Open-source contribution"
  summary: string;
  tags: string[];
  tech: string[];
  highlights: string[];
  repo: string; // GitHub repository as "owner/name"
  image?: ProjectImage | null; // optional diagram or screenshot (the API sends null when there is none)
}

export interface LogEntry {
  id: string;
  date: string; // "YYYY-MM-DD", or "YYYY-MM" when only the month is known
  title: string;
  note: string;
  tags: string[];
  link?: { label: string; href: string };
}

// Body of POST /api/contact ("website" is a honeypot and must be empty or absent)
export interface ContactRequest {
  name: string;
  email: string;
  message: string;
  website?: string;
}

// Every error response from the API; `fields` maps a form field to its problem
export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}

export interface LoginRequest {
  password: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string; // ISO timestamp; the token stops working after this
}

/** A diagram or screenshot for a project. Paths are inside public/, e.g. "images/projects/url-shortener.svg". */
export type ProjectImage = {
  thumb: string;  // small PNG for the list card (640 × 360)
  full: string;   // full-size image for the detail page
  alt: string;    // what the image shows, read by screen readers on the detail page
  width: number;  // full image's size, so the browser reserves its space before it loads
  height: number;
};
