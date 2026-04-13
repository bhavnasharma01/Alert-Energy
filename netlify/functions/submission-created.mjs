/**
 * Netlify Background Function: submission-created
 *
 * Automatically triggered by Netlify when a form submission is received.
 * Logs the submission to a Google Sheet via Google Apps Script.
 *
 * Environment variable (set in Netlify UI > Site Settings > Environment):
 *   GOOGLE_APPS_SCRIPT_URL  - The deployed Apps Script web app URL
 *
 * Falls back to the URL below if the env var is not set (for convenience during dev).
 */

const DEFAULT_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxGwRJZQWJDrSTfWyaODsc4CgGLvZWmPqBZSdDnBIJY3SZNbz6BIChQGMtjQENqpA1QHw/exec';

// --- Label lookups ---

const CITY_LABELS = {
  dc: 'Washington, D.C.',
  chicago: 'Chicago, IL',
  denver: 'Denver, CO',
  vancouver: 'Vancouver, BC',
  toronto: 'Toronto, ON',
  other: 'Other',
};

const SIZE_LABELS = {
  'under-25k': 'Under 25,000 sq ft',
  '25k-50k': '25,000 - 50,000 sq ft',
  '50k-100k': '50,000 - 100,000 sq ft',
  '100k-250k': '100,000 - 250,000 sq ft',
  '250k-500k': '250,000 - 500,000 sq ft',
  'over-500k': 'Over 500,000 sq ft',
};

const STATUS_LABELS = {
  'first-time': 'First-time filer',
  'filed-before': 'Filed before, need help this year',
  unsure: 'Not sure if previous filings are accurate',
  overdue: 'Behind on benchmarking compliance / overdue',
};

const SERVICE_LABELS = {
  benchmarking: 'Government regulated benchmarking',
  'tenant-comfort': 'Tenant comfort issues',
  'energy-costs': 'Energy costs out of control',
  'energy-audit': 'Energy audit',
  'bill-management': 'Utility bill management',
  mv: 'Measurement and verification',
  design: 'Design services',
  commissioning: 'Commissioning',
  other: 'Other',
};

// --- Handler (supports both Netlify Functions v1 event and v2 Request) ---

export default async function handler(eventOrRequest) {
  let rawBody;

  // Netlify CLI v2 passes a Request object; production v1 passes {body, headers}
  if (typeof eventOrRequest.json === 'function') {
    try {
      rawBody = await eventOrRequest.json();
    } catch {
      rawBody = await eventOrRequest.text();
    }
  } else if (typeof eventOrRequest.body === 'string') {
    rawBody = JSON.parse(eventOrRequest.body);
  } else if (eventOrRequest.body && typeof eventOrRequest.body === 'object') {
    rawBody = eventOrRequest.body;
  } else {
    console.log('submission-created: No parseable body found, skipping.');
    return new Response('OK', { status: 200 });
  }

  // Extract form data from various possible shapes
  let data;
  let formName;

  if (rawBody.payload) {
    formName = rawBody.payload.form_name;
    data = rawBody.payload.data;
  } else if (rawBody['form-name'] || rawBody.form_name) {
    formName = rawBody['form-name'] || rawBody.form_name;
    data = rawBody;
  } else {
    formName = 'contact-form';
    data = rawBody;
  }

  console.log('submission-created: form=%s, data=%s', formName, JSON.stringify(data));

  if (formName !== 'contact-form') {
    return new Response('OK', { status: 200 });
  }

  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL || DEFAULT_APPS_SCRIPT_URL;

  try {
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const payload = {
      timestamp,
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      company: data.company || '',
      city: CITY_LABELS[data.city] || data.city || '',
      building_size: SIZE_LABELS[data.building_size] || data.building_size || '',
      compliance_status: STATUS_LABELS[data.compliance_status] || data.compliance_status || '',
      message: data.message || '',
      service_interest: SERVICE_LABELS[data.service_interest] || data.service_interest || '',
    };

    const res = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Apps Script returned ${res.status}: ${text}`);
    }

    console.log('Successfully logged submission to Google Sheet via Apps Script');
  } catch (err) {
    console.error('Failed to log to Google Sheet:', err.message);
  }

  return new Response('OK', { status: 200 });
}
