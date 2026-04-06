# Security

## Overview

The Alert Energy website is a static site with a minimal attack surface. There is no server-side code beyond a single Netlify background function, no database, no authentication, and no user data stored on the site itself.

## Current Security Posture

### Static Site Advantages
- No server-side code to exploit (static HTML/CSS output)
- No database or persistent data store on-site
- No user sessions or authentication
- Content served entirely from CDN (Netlify)
- HTTPS enforced via Netlify

### Form Handling
- Contact form submissions are handled by **Netlify Forms** (built-in to Netlify platform)
- Netlify Forms provides CSRF protection and spam filtering automatically
- A honeypot field (`bot-field`) is included for additional spam prevention
- Form data is stored in Netlify's dashboard and forwarded via email to gb@alertenergy.net
- Form data is also logged to a Google Sheet via a serverless function

### Serverless Function Security
- `submission-created.mjs` is an event-triggered background function (not publicly callable in production)
- In production, Netlify invokes it internally when a form submission arrives -- no public HTTP endpoint
- Google Sheets API credentials are stored as Netlify environment variables, never in code
- The function uses zero external npm dependencies (JWT signing via Node.js built-in `crypto`)

### Calendly Integration
- Calendly widget loaded from `assets.calendly.com` (official Calendly CDN)
- GDPR cookie banner suppressed -- Calendly's own privacy policy applies
- Widget receives only name and email from the form (prefill data)

### Client-Side JavaScript
- Minimal JS footprint: mobile menu toggle, form submission handler, Calendly initialization
- No third-party JavaScript libraries loaded (besides Calendly widget script)
- No analytics or tracking scripts (yet)
- Google Fonts loaded from Google CDN

### Content Security
- No user-generated content
- No file uploads
- All content is static and authored by the Alert Energy team

## Environment Variables

These are stored in Netlify's environment variable system (encrypted at rest, not in source code):

| Variable | Sensitivity | Purpose |
|----------|-------------|---------|
| `GOOGLE_SHEET_ID` | Low | Identifies which Google Sheet to write to |
| `GOOGLE_SERVICE_EMAIL` | Medium | Service account identity |
| `GOOGLE_PRIVATE_KEY` | **High** | Service account private key -- never expose |

## Recommendations Before Launch

1. **HTTPS** -- Netlify provides free SSL certificates automatically
2. **Headers** -- Consider adding security headers via Netlify `_headers` file:
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
3. **Google Sheet permissions** -- The intake form sheet should be restricted to the service account and Alert Energy team members (not "anyone with link" in production)
4. **Email address exposure** -- `info@alertenergy.net` is visible in the HTML. Consider a contact form-only approach if spam becomes an issue.

## Future Considerations

- **Analytics**: If adding Google Analytics or similar, ensure GDPR/privacy compliance for Canadian visitors (Vancouver, Toronto markets)
- **CMS access**: If a git-based CMS is added for partner editing, restrict access via GitHub permissions
- **Client portal** (Phase 3): Would require authentication, user data storage, and a significantly different security model. Should be assessed separately.
