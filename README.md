# CS601 Term Project: Personal Portfolio Website

**Author:** Christian Kiernan
**Course:** MET CS601

**Live site:** https://christiankiernan.github.io/CS601-portfolio/
**API:** https://cs601-portfolio.onrender.com/api/health

A portfolio website about me: who I am, how I got into software development, my resume, the projects I've built and what I've been learning. The goal is a professional site I can share with employers, built with what this course covers: semantic HTML5, CSS3, plain JavaScript and the DOM, and React with TypeScript.

The site has two parts that share one design:

- **Four plain HTML/CSS/JS pages:** Home, Journey, Resume and Contact. They work with JavaScript turned off, except for sending the contact form.
- **A React + TypeScript app:** Projects, a detail page for each project, and a Learning Log. An Admin sign-in page unlocks adding, editing and deleting Learning Log entries.

Both parts are backed by my own **Express + TypeScript API** and a **PostgreSQL database** (Neon). The API serves the projects and the Learning Log, stores contact messages, and handles sign-in. The project pages also call the public **GitHub REST API** for live repository stats.

## Pages

| Page | URL | Built with | What it shows |
|---|---|---|---|
| Home | `/` | HTML, CSS, JS | Introduction, a "Currently" card with my photo, links to projects, contact and résumé |
| Journey | `/journey.html` | HTML, CSS | A timeline of four stages, from my math degree to my internship |
| Resume | `/resume.html` | HTML, CSS | Experience, education, projects and skills, a PDF download and print styles |
| Contact | `/contact.html` | HTML, CSS, JS | A validated contact form that posts to the API, direct links and the current time in Boston |
| Projects | `/app/projects` | React, TypeScript | Project cards with diagram thumbnails |
| Project detail | `/app/projects/:id` | React, TypeScript | A full-size diagram, what I did, the tech, and live GitHub stats |
| Learning Log | `/app/log` | React, TypeScript | Dated entries grouped by year, with a tag filter. Add, edit and delete when signed in |
| Admin (sign in) | `/app/login` | React, TypeScript | "Admin" in the header; signing in unlocks editing the Learning Log |

## How to Run

You need **Node.js 24 or newer**. The API runs its TypeScript files directly with Node's built-in type stripping, so it has no build step.

### Front end only (no database needed)

1. Install the dependencies and start the dev server:
   ```
   cd client
   npm install
   npm run dev
   ```
2. Open http://localhost:5173/CS601-portfolio/.

Without an API address, the React pages read the same data from the static JSON files in `client/public/data/` as a backup. The contact form can't send without the API, so it shows a friendly message with my email as fallback instead.

### Front end and API

1. **Database:** create a free Postgres database on [Neon](https://neon.com) and copy its connection string.
2. **API settings:** copy `server/.env.example` to `server/.env` and paste the connection string into `DATABASE_URL`.
3. **Install, set the editor password and create the tables:**
   ```
   cd server
   npm install
   npm run set-password
   npm run db:setup
   ```
   `set-password` asks for a password (the input is hidden) and writes its hash and a token secret into `.env`. The API needs both to start. `db:setup` creates the tables and loads the projects and Learning Log from `client/public/data/`. Projects are updated on every run, but the Learning Log is only loaded into an empty table, because after that the database is its source of truth.
4. **Start the API:** `npm run dev`. It runs at http://localhost:3000 and restarts on save.
5. **Point the front end at the API:** copy `client/.env.example` to `client/.env.local` (it already contains `VITE_API_URL=http://localhost:3000`), then run `npm run dev` in `client/`.

### Other scripts

| Folder | Command | What it does |
|---|---|---|
| `client/` | `npm run build` | Type-checks the TypeScript, then builds the site into `client/dist/` |
| `client/` | `npm run preview` | Serves the built site locally |
| `client/` | `npm run typecheck` | Type-checks the React app without building |
| `server/` | `npm start` | Starts the API without watching for changes (what Render runs) |
| `server/` | `npm run typecheck` | Type-checks the API |

`node_modules`, `dist` and both `.env` files are not included in the repository.

## Deployment

- **Front end:** GitHub Pages. `.github/workflows/deploy.yml` builds `client/` and publishes `client/dist` on every push to `main`. The API address comes from the repository variable `VITE_API_URL`.
- **API:** a Render web service with build command `cd server && npm ci` and start command `cd server && npm start`. Its environment variables are `DATABASE_URL`, `CORS_ORIGINS`, `ADMIN_PASSWORD_HASH`, `TOKEN_SECRET` and `NODE_VERSION`.
- **Database:** Neon (serverless Postgres).

GitHub Pages can't route `/app/...` URLs to the React app, so the build copies the app's page to `404.html`. GitHub Pages serves that page for any unknown URL, and React Router then shows the right page. Render's free plan puts the API to sleep after about 15 minutes without requests, so the first request after that can take up to a minute.

## Technologies

- **HTML5:** semantic elements, forms with built-in constraints, `<picture>` with WebP and a JPG fallback, `<time>`, inline SVG
- **CSS3:** custom properties (design tokens), Flexbox, Grid, range-syntax media queries, `:has()`, `color-mix()`, gradients, pseudo-elements, `clip-path`, print styles, `prefers-reduced-motion`
- **JavaScript (ES modules):** DOM scripting, events, form validation, `fetch` with a timeout, `Intl.DateTimeFormat`, `matchMedia`
- **React 19 + TypeScript:** function components, props, state, lifted state, controlled and uncontrolled forms, refs, effects, Context, a custom hook, React Router 8
- **Vite 8:** dev server and multi-page build
- **Node.js 24+ / Express 5 + TypeScript:** the REST API (`cors`, `express-rate-limit`)
- **PostgreSQL** on Neon, through `pg` (node-postgres)
- **External API:** GitHub REST API (repository stats)
- **Hosting:** GitHub Pages (GitHub Actions), Render, Neon
- **Tools:** VS Code, Chrome and Firefox DevTools, W3C Nu HTML Checker and CSS Validator, Git and GitHub

No CSS frameworks or UI libraries are used. All layout and styling is written by hand.

## File Structure

```
CS601-portfolio/
├── .github/workflows/
│   └── deploy.yml                # Builds client/ and publishes it to GitHub Pages
├── client/                       # Everything the browser loads (Vite project)
│   ├── index.html                # Home
│   ├── journey.html              # Journey timeline
│   ├── resume.html               # Resume
│   ├── contact.html              # Contact form
│   ├── src/                      # Scripts and styles for the four plain pages
│   │   ├── main.js               # Shared entry point: mobile menu, footer year
│   │   ├── nav.js                # Mobile menu (opens and closes the nav list)
│   │   ├── contact-form.js       # Contact form validation, sending, Boston time
│   │   ├── assets/icons/         # Full-color brand icons for the resume header
│   │   └── styles/
│   │       ├── tokens.css        # Design tokens: colors, spacing, type, radii, shadows
│   │       ├── base.css          # Reset, element defaults, focus ring, skip link, icons
│   │       ├── layout.css        # Page frame, header, nav, footer
│   │       ├── components.css    # Shared pieces: hero, buttons, cards, ribbon cards, chips, filter, form fields
│   │       └── home.css, journey.css, resume.css, contact.css   # One file per page
│   ├── app/                      # The React + TypeScript app
│   │   ├── index.html            # The app's single HTML page
│   │   └── src/
│   │       ├── main.tsx          # Entry point: loads the shared CSS and renders <App />
│   │       ├── App.tsx           # Routes
│   │       ├── api.ts            # API client for sign-in and Learning Log changes
│   │       ├── data.ts           # Data URLs, image URLs and runtime type checks
│   │       ├── app.css           # App-wide styles
│   │       ├── auth/             # Sign-in session (Context + provider)
│   │       ├── hooks/useFetch.ts # Data fetching with loading and error states
│   │       ├── components/       # Header, footer, layout, page hero, icon, filter, results count, cards, log entry and form, GitHub stats
│   │       ├── pages/            # Projects, ProjectDetail, LearningLog, SignIn, NotFound
│   │       └── styles/           # projects.css, log.css
│   ├── public/                   # Copied as-is into the build
│   │   ├── icons.svg             # SVG sprite: monogram, menu, close, check, download, brand icons
│   │   ├── favicon.svg
│   │   ├── images/               # Headshot (WebP + JPG) and project diagrams (SVG + PNG thumbnails)
│   │   ├── files/                # Résumé PDF
│   │   └── data/                 # projects.json, learning-log.json (seed data and offline fallback)
│   ├── vite.config.js            # Page inputs and the /app/* routing fallback
│   ├── tsconfig.json
│   ├── .env.example
│   └── package.json
├── server/                       # Express + TypeScript API
│   ├── src/
│   │   ├── index.ts              # Starts the server
│   │   ├── app.ts                # Middleware, routes and error handling
│   │   ├── config.ts             # Settings from environment variables
│   │   ├── validation.ts         # Contact form checks
│   │   ├── routes/               # projects.ts, log.ts, contact.ts, auth.ts
│   │   ├── auth/                 # Password hashing, signed tokens, requireAuth middleware
│   │   ├── db/                   # Connection pool, schema.sql, setup.ts (create tables and seed)
│   │   └── scripts/setPassword.ts   # Sets the editor password in .env
│   ├── tsconfig.json
│   ├── .env.example
│   └── package.json
├── shared/                       # Used by both client and server
│   ├── types.ts                  # Project, LogEntry, API request and response types
│   └── logValidation.ts          # Learning Log rules (same checks in the browser and on the server)
└── README.md                     # This file
```

## How It Fits Together

```
Browser
├── Home, Journey, Resume, Contact   plain HTML + CSS + JS
│     └── Contact form ───────────── POST /api/contact ──┐
└── React app (/app/...)                                  │
      ├── Projects, Project detail ─ GET /api/projects ───┤
      │     └── RepoStats ─────────── GitHub REST API     │
      └── Learning Log ───────────── GET/POST/PUT/DELETE /api/log
                                                          │
                                         Express API (Render)
                                                          │
                                         PostgreSQL (Neon)
```

Both parts load the same `tokens.css`, `base.css`, `layout.css` and `components.css`, and the React header and footer use the same markup and classes as the plain pages. Moving between the two parts looks like one site.

### React component structure

```
App                         (routes; AuthProvider around everything)
└── Layout                  (skip link, header, <main>, footer; moves focus on route change)
    ├── SiteHeader
    ├── Projects
    │   ├── PageHero
    │   └── ProjectList
    │       └── ProjectCard (one per project)
    ├── ProjectDetail
    │   ├── PageHero
    │   └── RepoStats       (GitHub REST API)
    ├── LearningLog         (owns the selected tag; editing when signed in)
    │   ├── PageHero
    │   ├── LogEntryForm    (add)
    │   ├── FilterPanel     (shows and changes the tag)
    │   ├── ResultsCount    (uses the tag)
    │   └── LogEntryItem    (one per entry; LogEntryForm when editing)
    ├── SignIn
    ├── NotFound
    └── SiteFooter
```

### API routes

| Method | Route | Sign-in | What it does |
|---|---|---|---|
| GET | `/api/health` | | Checks that the API and database are up |
| GET | `/api/projects` | | Every project, in display order |
| GET | `/api/log` | | Learning Log entries, newest first |
| POST | `/api/contact` | | Validates and stores a contact message |
| POST | `/api/auth/login` | | Checks the password and returns a token valid for 2 hours |
| POST | `/api/log` | Yes | Adds an entry |
| PUT | `/api/log/:id` | Yes | Updates an entry |
| DELETE | `/api/log/:id` | Yes | Deletes an entry |

The database has three tables: `projects`, `log_entries` and `contact_messages` (`server/src/db/schema.sql`).

## How the Requirements Are Met

### Content (5–10 pages)
Six content pages (Home, Journey, Resume, Contact, Projects, Learning Log) plus a detail page for each project. The topic is me: a short biography (Home, Journey), my resume, a web-based contact form, and the skills and projects I've worked on.

### Design
- One consistent "forest and copper" look across both parts, defined once as design tokens in `tokens.css`.
- Each inner page starts with the same centered hero band. Résumé sections, Journey stages, project details and Learning Log years share one "ribbon card" component with a colored ribbon that folds behind the card.
- Copper is kept for buttons and highlights, and forest green for links, so each color has one job.

### Layout
- Mobile first, with breakpoints at 600px and 960px, written with Flexbox and Grid only (no tables for layout, no frameworks).
- Examples: the Home hero switches to two columns at 960px, the Journey timeline turns into an alternating, staggered two-column layout, the résumé becomes two columns, and the project grid goes from one to three columns.
- The Résumé skills card puts its labels beside the chips while the card is full width (600–959px, and on paper), and stacks them once it moves into the narrow side column at 960px.
- Tested at 360px, 768px and 1280px with no sideways scrolling.

### Navigation
- The same header on every page, with the current page marked (`aria-current="page"`).
- Under 600px the nav collapses into a menu button. Without JavaScript the links stay visible as a wrapped row.
- Every page title is unique and describes its page. Calls to action link the pages together (for example, Journey ends with links to the Résumé and Projects).
- A skip link on every page jumps straight to the content.

### Images
- **Headshot:** served as WebP with a JPG fallback in `<picture>`, with `alt`, `width` and `height`.
- **Project diagrams:** SVGs, with a small 640×360 PNG thumbnail on each project card and the full diagram on the detail page. Every image has `width` and `height`, so the page doesn't jump while it loads.
- **Icons:** one SVG sprite (`icons.svg`), so every icon is a single cached file.
- **Alt text:** decorative images and icons have empty `alt` or `aria-hidden="true"`. The diagrams have full descriptions on the detail page.

### HTML
- Semantic structure on every page: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`.
- One `<h1>` per page and a logical heading order.
- `<time datetime>` for every date.
- Lists for lists: nav, chips, timeline stages and log entries.
- A real `<form>` with labels and built-in constraints (`required`, `minlength`, `maxlength`, `type="email"`).

### CSS
- Design tokens as custom properties, with contrast ratios noted next to each color.
- Shared components in `components.css` and one stylesheet per page.
- Print styles turn the resume into a clean one-column black-and-white page.
- Transitions are turned off for users who prefer reduced motion.

### JavaScript and the DOM (plain pages)
- **Contact form:**
  - validates each field when you leave it, and re-checks as you type once an error shows
  - shows a live character count
  - sends the form with `fetch` and a 15-second timeout
  - shows the server's own message when it rejects a message (for example, too many messages)
  - replaces the form with a thank-you message and moves focus to it
  - a hidden "honeypot" field catches spam bots
- **Live time:** the current time in Boston (`Intl.DateTimeFormat`), updated every 30 seconds.
- **Mobile menu:** toggles `aria-expanded`, closes on Escape, and resets when the window grows past 600px.
- **No-JS fallback:** a one-line script adds a `js` class to `<html>` before the first paint, so content that needs JavaScript is only shown when it can work.

### React (with TypeScript)
- **Components and props:** small, typed components, each in its own file.
- **State and lifted state:** the Learning Log page owns the selected tag. `FilterPanel` changes it, and the list and result count use it.
- **Forms:**
  - The Learning Log form is controlled: every field lives in state, so it can be pre-filled for editing and validated as you type.
  - The sign-in form is uncontrolled: it reads the password once, through a ref.
- **Context:** `AuthProvider` shares the sign-in session with every component.
- **Custom hook:** `useFetch<T>` returns a typed loading, error or success state. Its `reload()` refetches the Learning Log after a change.
- **Routing:** React Router, with nested routes, a URL parameter (`/projects/:id`), a redirect and a Not Found page.
- **Runtime checks:** type guards check the shape of the data from the API and from GitHub before it's used.

### Validation and accessibility
- See [Accessibility](#accessibility) and [Validation](#validation) below.

### Extra credit
- **Server-side language and a database:** an Express + TypeScript API with PostgreSQL. It supports the full create, read, update and delete cycle on the Learning Log from a web form, protected by a password sign-in. It also stores messages from the contact form.
- **External API:** the project detail pages show live stats from the GitHub REST API.
- **TypeScript in React:** the whole app is written in TypeScript, and the types in `shared/types.ts` are used by both the app and the API.
- **Responsive layout with Flexbox and Grid:** no frameworks.
- **HTML5 and browser APIs:** Fetch (with `AbortSignal.timeout`), Web Storage (`sessionStorage` keeps the sign-in across reloads), `matchMedia`, `Intl.DateTimeFormat`, and inline SVG for the logo and icons.

## Design Choices

- **Security on the API:**
  - parameterized SQL queries
  - a CORS allow-list
  - rate limits: 5 contact messages and 5 failed sign-ins per 15 minutes
  - a 10 KB request size limit
  - an scrypt password hash
  - HMAC-signed tokens that expire after 2 hours
- **Same rules on both sides:** the Learning Log rules live in `shared/logValidation.ts` and run in both the browser and the API. The contact form's rules are repeated in `server/src/validation.ts`, because the plain pages don't use a build step for shared TypeScript. Anyone can skip the browser and send requests to the API directly, so the server always checks again.
- **Works without the API:** if `VITE_API_URL` isn't set, the React pages read the same data from static JSON. The site still works while the API is down or not configured.
- **Colors:** a forest green and copper palette, with every pair checked against WCAG AA contrast.
- **Typography:** the system font stack, so no web fonts need to load.

## Accessibility

- **Keyboard:** a skip link, a visible focus ring on every interactive element, and a logical tab order. After a route change in the React app, focus moves to the new page's heading.
- **Screen readers:**
  - landmarks and a logical heading order
  - `aria-current` on the active nav link
  - `aria-pressed` on the filter buttons
  - live regions for the result count, form status and editor messages
  - field errors linked to their inputs with `aria-describedby` and `aria-invalid`
- **Color is never the only signal:** form errors are shown in text, not just a red border.
- **Contrast:** every text and background pair meets WCAG 2.1 AA (4.5:1 for normal text, 3:1 for large text and UI parts). The ratios are noted in `tokens.css`.
- **Without JavaScript:** Home, Journey and Resume work fully. Contact shows a note with my email address. The React pages show a note with a link back to the main pages and my email address.
- **Reduced motion:** animations and transitions are turned off for users who prefer it

## Validation
- **Build:** `npm run build` (type check + Vite) and `npm run typecheck` in `server/` both finish with no errors.
- **HTML:** [W3C Nu HTML Checker](https://validator.w3.org/nu/), no errors on any page. The React pages were checked as rendered HTML (copied from DevTools after the app has loaded), since `app/index.html` is only an empty shell.
- **CSS:** [W3C CSS Validation Service](https://jigsaw.w3.org/css-validator/), no errors. The only warnings are its standard note that it can't check custom properties (`var(--...)`) ahead of time, a `-webkit-` prefix that Vite adds during the build, and three hover and selected states that set the background and border to the same color on purpose.
- **Browsers:** tested in Chrome and Firefox, at phone, tablet and desktop widths.

## Credits

### References
Beyond the course materials, I used:
- **React:** [Learn React](https://react.dev/learn), including [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components), [Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context) and [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- **React Router:** [documentation](https://reactrouter.com/)
- **Vite:** [Guide](https://vite.dev/guide/) and [Building for Production: Multi-Page App](https://vite.dev/guide/build#multi-page-app)
- **Express:** [documentation](https://expressjs.com/)
- **node-postgres:** [documentation](https://node-postgres.com/)
- **Node.js:** [Modules: TypeScript](https://nodejs.org/api/typescript.html) (running TypeScript with type stripping)
- **GitHub REST API:** [Get a repository](https://docs.github.com/en/rest/repos/repos#get-a-repository)
- **Hosting:** [GitHub Pages](https://docs.github.com/en/pages), [Render Web Services](https://render.com/docs/web-services), [Neon](https://neon.com/docs)
- **MDN Web Docs:**
  - [Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
  - [Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
  - [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- **WCAG 2.1:** [Contrast (Minimum)](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
- **HTML Living Standard:** [Valid email address](https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address) (the email pattern in the contact form and API)

### Adapted patterns
- **CSS reset** (`base.css`: box-sizing, media and form-control rules, reduced-motion block): adapted from Andy Bell's [A Modern CSS Reset](https://piccalil.li/blog/a-modern-css-reset/) and Josh Comeau's [Custom CSS Reset](https://www.joshwcomeau.com/css/custom-css-reset/).
- **Accessibility helpers** (`base.css`): the `.visually-hidden` class follows the [A11y Project](https://www.a11yproject.com/posts/how-to-hide-content/), and the skip link follows [WebAIM](https://webaim.org/techniques/skipnav/).
- **Deploy workflow** (`.github/workflows/deploy.yml`): adapted from GitHub's [Pages starter workflow](https://github.com/actions/starter-workflows/blob/main/pages/static.yml).
- **`.gitignore`:** GitHub's [Node.gitignore](https://github.com/github/gitignore/blob/main/Node.gitignore) template.

I used Claude Code to review my code against best practices, to help with debugging and refactoring, to help generate ideas and to write content for this README file, and to do final checks to ensure that my site meets the project requirements. I also used Claude to generate the diagrams for my backend projects on my Projects page.

### Assets
- **UI icons** (menu, close, check, download): [Tabler Icons](https://tabler.io/icons), MIT License, © Paweł Kuna.
- **Brand logos** (GitHub, LinkedIn, Gmail): SVGs from [svgl](https://svgl.app) (MIT License). The logos themselves are trademarks of their respective owners (GitHub, Inc.; LinkedIn Corporation; Google LLC) and are used only to link to my profiles and email.
- **CK monogram** (logo and favicon): original work.
- **Headshot:** my own photo.
- **Project diagrams:** made for this site with Claude (see above).

The UI and brand icons are combined into one SVG sprite, `client/public/icons.svg`. The resume header uses full-color copies of the brand logos from `client/src/assets/icons/`.
