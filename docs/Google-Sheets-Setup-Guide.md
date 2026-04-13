# Google Sheets Integration - Setup Guide

## Current Status: LIVE AND WORKING

The integration is fully operational as of 2026-04-06. No further setup needed.

---

## Setup Summary

- **Google Sheet**: "Alert Energy - Intake Forms"
- **Sheet ID**: `1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI`
- **Sheet URL**: https://docs.google.com/spreadsheets/d/1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI/edit
- **Columns**: Timestamp, Full Name, Email, Phone, Company / Property, Building Location, Building Size, Compliance Status, Message, Service Interest, Calendly Booked, Notes
- **Integration method**: Google Apps Script (not service account -- org policy blocks key creation)
- **Apps Script URL**: Hardcoded in `netlify/functions/submission-created.mjs`

---

## How It Works

1. A visitor fills out the contact form on `/contact`
2. JavaScript POSTs the form data to `/contact/` (Netlify Forms intercept)
3. Netlify Forms captures the submission and emails gb@alertenergy.net
4. Netlify automatically triggers the `submission-created` serverless function
5. The function POSTs the form data as JSON to a Google Apps Script web app
6. The Apps Script appends a row to the Google Sheet

No service accounts, no API keys, no environment variables required. The Apps Script URL is hardcoded in the function as a fallback (optionally overridable via `GOOGLE_APPS_SCRIPT_URL` env var in Netlify).

---

## Architecture

```
Browser (form submit)
    |
    v
Netlify Forms ──> Email to gb@alertenergy.net
    |
    v
submission-created function ──> Google Apps Script web app ──> Google Sheet
```

### Google Apps Script (in the Sheet)

Located at: Extensions > Apps Script in the Google Sheet. The script is a simple `doPost` handler that receives JSON and appends a row. Deployed as a web app with "Anyone" access.

### Netlify Function

`netlify/functions/submission-created.mjs` -- event-triggered background function. Automatically invoked by Netlify when a form submission arrives. Formats field values (city codes to full names, size ranges to labels) and POSTs to Apps Script.

---

## Testing

### Production (full end-to-end)
1. Go to https://alertenergy.net/contact
2. Submit a test form
3. Check the Google Sheet for a new row
4. Check gb@alertenergy.net for the email notification

### Local dev
- Run `npx netlify-cli dev --port 8888`
- Go to `http://localhost:8888/contact?test=true` for test mode
- Form submissions in local dev log to console and write to the Sheet, but don't send emails

### Function-only test (curl)
```bash
curl -X POST http://localhost:8888/.netlify/functions/submission-created \
  -H "Content-Type: application/json" \
  -d '{"payload":{"form_name":"contact-form","data":{"name":"Test User","email":"test@example.com","phone":"555-1234","company":"Test Corp","city":"toronto","building_size":"50k-100k","compliance_status":"first-time","message":"Test"}}}'
```

---

## Troubleshooting

### Form submits but Google Sheet doesn't update
- Check Netlify function logs: Dashboard > Functions > submission-created
- The function only fires on **production deploys**, not draft deploys
- Verify the Apps Script web app is still deployed (Extensions > Apps Script > Deploy > Manage deployments)

### Form submits but no email received
- Check Netlify Forms dashboard for the submission
- Verify email notification is configured: Forms > contact-form > Form notifications
- Check spam folder -- first Netlify notification emails may be flagged

### Form POST returns error in browser
- Form must POST to `/contact/` (not `/`)
- Ensure `form-name=contact-form` is in the POST body
- Check browser console for JavaScript errors

---

## Why Apps Script Instead of Service Account

Google Cloud organization policy (`iam.disableServiceAccountKeyCreation`) blocked service account key creation for the Alert Energy workspace. Only the organization super admin can disable this policy. Apps Script provides identical functionality with simpler setup:
- No Google Cloud project needed
- No service account or JSON keys
- No environment variables to configure
- Script lives inside the Google Sheet itself
