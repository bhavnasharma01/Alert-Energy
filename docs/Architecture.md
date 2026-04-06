# Architecture

## Overview

The Alert Energy website is a static site built with Astro and Tailwind CSS. It compiles to pure HTML/CSS with minimal client-side JavaScript, hosted on Netlify. Form submissions are handled by Netlify Forms (email notifications) and a Netlify serverless function (Google Sheets logging).

## Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Astro v6 | Static site generation, component syntax, build pipeline |
| Styling | Tailwind CSS v3.4 | Utility-first CSS with custom theme |
| Fonts | Google Fonts | Playfair Display (headings), Inter (body) |
| Hosting | Netlify | Static hosting, automatic deploys from GitHub |
| Forms | Netlify Forms | Contact form capture + email notification to gb@alertenergy.net |
| Functions | Netlify Functions | Serverless function for Google Sheets logging |
| Scheduling | Calendly | Embedded inline booking widget (calendly.com/gb-alertenergy/30min) |
| Data | Google Sheets | Intake form log for tracking leads |

## File Architecture

### Layouts

`src/layouts/BaseLayout.astro` is the single shared layout. It provides:
- HTML document structure with meta tags
- Fixed navigation bar with desktop and mobile variants
- Footer with service links, contact info, and copyright
- Google Fonts loading
- Mobile menu toggle (only client-side JS in the layout)

All pages use BaseLayout via `<BaseLayout title="..." description="...">`.

### Pages

Each `.astro` file in `src/pages/` becomes a route:
- `index.astro` -> `/` (Home)
- `benchmarking.astro` -> `/benchmarking`
- `services.astro` -> `/services`
- `about.astro` -> `/about`
- `contact.astro` -> `/contact`

Pages are section-based, using full-width sections with alternating backgrounds (white, slate-50, navy-800).

### Serverless Functions

`netlify/functions/submission-created.mjs` -- Event-triggered background function that runs automatically when Netlify Forms receives a submission. It:
1. Parses the form data from the Netlify event payload
2. Formats field values (city codes to full names, size ranges to labels, etc.)
3. Appends a row to the Google Sheet via the Sheets API
4. Uses zero external dependencies (JWT signing via Node.js crypto)

### Configuration

- `astro.config.mjs` -- Astro config with Tailwind integration and site URL (`https://alertenergy.net`)
- `tailwind.config.mjs` -- Custom color palette (navy scale, amber scale) and font families (heading, body)
- `netlify.toml` -- Netlify build config, functions directory, Node version

## Contact Form + Calendly Flow

The contact page uses a two-step flow:

### Step 1: Form Submission
1. User fills out the intake form (name, email, phone, company, city, building size, compliance status, message)
2. Clicks "Next -- Schedule a Call"
3. JavaScript intercepts the submit, POSTs to Netlify Forms via AJAX
4. Netlify Forms stores the submission and sends email notification to gb@alertenergy.net
5. The `submission-created` background function auto-triggers and logs the data to Google Sheets

### Step 2: Calendly Scheduling
1. Form hides, step indicator updates, Calendly embed appears full-screen
2. Calendly widget pre-fills the user's name and email from the form
3. Links directly to the 30-minute event type (skips event selection)
4. GDPR/cookie banner is suppressed via `hide_gdpr_banner=1`
5. User picks a time -- Calendly sends calendar invites to both parties automatically

### Data Flow

```
User fills form
      |
      v
Netlify Forms ──> Email to gb@alertenergy.net (all form fields)
      |
      v
submission-created function ──> Google Sheets (intake log)
      |
      v
User sees Calendly (prefilled name + email)
      |
      v
Calendly ──> Calendar invite to both parties
```

## Client-Side JavaScript

Minimal by design. Three scripts exist:
1. **Mobile menu toggle** (in BaseLayout.astro) -- toggles visibility of the mobile nav menu
2. **Form submission + Calendly transition** (in contact.astro) -- AJAX form submit, step transition, Calendly widget initialization with prefill
3. **Test mode** (in contact.astro) -- `?test=true` URL param shows a debug panel with the submitted JSON payload

## Build Output

`npm run build` produces static HTML/CSS in `dist/`. No server-side rendering. Netlify Functions are bundled separately by Netlify's build system.

## Deployment Pipeline

1. Code is pushed to `main` branch on GitHub
2. Netlify detects the push and triggers a build
3. Build command: `npm install --legacy-peer-deps && npm run build`
4. Netlify serves the `dist/` directory at `alertenergy.net`
5. Netlify Functions are deployed alongside the static site

### Environment Variables (Netlify UI)

| Variable | Purpose |
|----------|---------|
| `GOOGLE_SHEET_ID` | Google Sheet ID for intake form logging |
| `GOOGLE_SERVICE_EMAIL` | Service account email for Sheets API auth |
| `GOOGLE_PRIVATE_KEY` | Service account private key (PEM format) |

### Netlify Dashboard Configuration

- **Forms > Notifications**: Add email notification to `gb@alertenergy.net` for the `contact-form` form
- **Forms**: View all submissions in the Netlify dashboard as a backup

## Local Development

- `npx astro dev --port 4321` -- Astro only (no functions)
- `npx netlify-cli dev --port 8888` -- Full stack (Astro + Functions + Forms)
- `http://localhost:8888/contact?test=true` -- Test mode with debug panel

## Future Architecture Considerations

- **City landing pages** (Phase 2): Individual `/dc`, `/chicago`, etc. pages. Can be done as additional `.astro` files or as a dynamic route with Astro content collections.
- **Blog** (Phase 2): Astro content collections with Markdown files in `src/content/blog/`.
- **CMS for partner editing**: Decap CMS (formerly Netlify CMS) or similar git-based CMS to allow non-technical editing.
- **Compliance Risk Scorecard** (Phase 3): Would require a client-side interactive component, potentially using an Astro island with a framework like React or Svelte.
