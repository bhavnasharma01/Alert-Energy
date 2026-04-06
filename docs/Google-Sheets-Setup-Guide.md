# Google Sheets Integration - Setup Guide

This guide walks through connecting the website contact form to automatically log submissions to a Google Sheet.

---

## Current Setup

- **Google Sheet**: "Alert Energy - Intake Forms"
- **Sheet ID**: `1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI`
- **Sheet URL**: https://docs.google.com/spreadsheets/d/1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI/edit
- **Columns**: Timestamp, Full Name, Email, Phone, Company / Property, Building Location, Building Size, Compliance Status, Message, Calendly Booked, Notes

The sheet is ready. The remaining steps are creating the Google Cloud service account and adding environment variables to Netlify.

---

## How It Works

1. A visitor fills out the contact form on `/contact`
2. Netlify Forms captures the submission and emails gb@alertenergy.net
3. Netlify automatically triggers the `submission-created` serverless function
4. The function authenticates with Google Sheets API using a service account
5. It appends a row to the sheet with all form fields + a timestamp

The function is at `netlify/functions/submission-created.mjs` and uses zero external dependencies (JWT signing via Node.js built-in crypto).

---

## Step 1: Set Up Google Cloud Project

1. Go to https://console.cloud.google.com
2. Sign in with the Alert Energy Workspace account (gb@alertenergy.net)
3. Click the project dropdown at the top of the page
4. Click "New Project"
5. Name it: "Alert Energy Website"
6. Click "Create"
7. Make sure the new project is selected in the dropdown

---

## Step 2: Enable the Google Sheets API

1. In the Google Cloud Console, go to the left menu > "APIs & Services" > "Library"
2. Search for "Google Sheets API"
3. Click on it
4. Click "Enable"

---

## Step 3: Create a Service Account

1. Go to left menu > "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Name: "website-form"
4. Description: "Used by the Alert Energy website to log form submissions"
5. Click "Create and Continue"
6. Skip the optional permissions steps (click "Continue" then "Done")

---

## Step 4: Generate a Key

1. In the Service Accounts list, click on the service account you just created ("website-form")
2. Go to the "Keys" tab
3. Click "Add Key" > "Create new key"
4. Select "JSON"
5. Click "Create"
6. A JSON file will download -- keep this safe and do not share it publicly

The JSON file contains:
- `client_email` (looks like: website-form@alert-energy-website.iam.gserviceaccount.com)
- `private_key` (long string starting with "-----BEGIN PRIVATE KEY-----")

---

## Step 5: Share the Google Sheet with the Service Account

1. Open the Google Sheet: https://docs.google.com/spreadsheets/d/1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI/edit
2. Click "Share"
3. Paste the **client_email** from the JSON file (the one ending in .iam.gserviceaccount.com)
4. Set permission to "Editor"
5. Uncheck "Notify people"
6. Click "Share"

---

## Step 6: Add Environment Variables to Netlify

1. Go to the Netlify dashboard > Your site > Site settings > Environment variables
2. Add these three variables:

| Variable | Value |
|----------|-------|
| `GOOGLE_SHEET_ID` | `1mvv-glcRSBcPT6W2J6MBF9ihOuXsoU1GMrdeO1pfSMI` |
| `GOOGLE_SERVICE_EMAIL` | The `client_email` from the JSON key file |
| `GOOGLE_PRIVATE_KEY` | The `private_key` from the JSON key file (the full PEM string) |

3. Redeploy the site for the variables to take effect

---

## Step 7: Configure Email Notifications

1. In the Netlify dashboard > Your site > Forms
2. After the first form submission, the `contact-form` form will appear
3. Click on it > Form notifications > Add notification > Email notification
4. Set email to: `gb@alertenergy.net`
5. This sends an email with all form fields every time someone submits the contact form

Note: This email notification is ONLY for form submissions. It has nothing to do with deploys or builds.

---

## Testing

### Local Testing
- Run `npx netlify-cli dev --port 8888`
- Go to `http://localhost:8888/contact?test=true` for test mode (shows submitted JSON)
- Form submissions in local dev will log to the server console but won't send emails or write to Google Sheets

### Production Testing
- Submit a test form on the deployed site
- Check the Netlify Forms dashboard for the submission
- Check gb@alertenergy.net for the email notification
- Check the Google Sheet for the new row

### Function-Only Testing (curl)
```bash
curl -X POST http://localhost:8888/.netlify/functions/submission-created \
  -H "Content-Type: application/json" \
  -d '{"payload":{"form_name":"contact-form","data":{"name":"Test User","email":"test@example.com","phone":"555-1234","company":"Test Corp","city":"toronto","building_size":"50k-100k","compliance_status":"first-time","message":"Test"}}}'
```

---

## Summary -- What Gregory Needs to Do

| Step | Action |
|------|--------|
| 1 | Create Google Cloud project at console.cloud.google.com |
| 2 | Enable "Google Sheets API" in the project |
| 3 | Create a service account named "website-form" |
| 4 | Generate a JSON key for the service account |
| 5 | Share the Google Sheet with the service account email (as Editor) |
| 6 | Give Bhavna the `client_email` and `private_key` from the JSON file |

### What Bhavna Needs to Do

| Step | Action |
|------|--------|
| 1 | Add `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_EMAIL`, `GOOGLE_PRIVATE_KEY` to Netlify env vars |
| 2 | Add email notification for `contact-form` in Netlify Forms settings |
| 3 | Redeploy the site |
