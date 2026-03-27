# Alert Energy - DNS, Website & Email Setup Guide

Domain: alertenergy.net
DNS Provider: HostPapa (nameservers already pointing here)
Website Host: Netlify (free, auto-deploys from GitHub)
Email: Google Workspace (Gmail for business)

---

## Step 1: Get Your Netlify Site URL

1. Log into netlify.com
2. Go to your Alert Energy site
3. Go to Site settings > Domain management
4. Click "Add custom domain"
5. Enter alertenergy.net and confirm
6. Also add www.alertenergy.net
7. Note your Netlify site URL (e.g. alert-energy.netlify.app) -- you will need this for Step 2

---

## Step 2: Configure DNS Records in HostPapa

Log into HostPapa control panel. Find DNS Zone Editor or DNS Management.

### Website Records

Add these two records to point your domain to Netlify:

| Type  | Host/Name | Value                         | TTL  |
|-------|-----------|-------------------------------|------|
| A     | @         | 75.2.60.5                     | 3600 |
| CNAME | www       | your-site-name.netlify.app    | 3600 |

Replace "your-site-name.netlify.app" with your actual Netlify URL from Step 1.

### Google Workspace Email Records

Delete any existing MX records first, then add ALL five:

| Type | Host/Name | Value                       | Priority |
|------|-----------|-----------------------------|----------|
| MX   | @         | ASPMX.L.GOOGLE.COM         | 1        |
| MX   | @         | ALT1.ASPMX.L.GOOGLE.COM    | 5        |
| MX   | @         | ALT2.ASPMX.L.GOOGLE.COM    | 5        |
| MX   | @         | ALT3.ASPMX.L.GOOGLE.COM    | 10       |
| MX   | @         | ALT4.ASPMX.L.GOOGLE.COM    | 10       |

### Email Authentication Records

Add this TXT record so emails don't go to spam:

| Type | Host/Name | Value                                    | TTL  |
|------|-----------|------------------------------------------|------|
| TXT  | @         | v=spf1 include:_spf.google.com ~all      | 3600 |

Google Workspace will also give you a DKIM TXT record during setup. It will look something like:

| Type | Host/Name                    | Value                    | TTL  |
|------|------------------------------|--------------------------|------|
| TXT  | google._domainkey            | (value from Google)      | 3600 |

Add that when Google provides it.

### DO NOT TOUCH

- Do not change the nameservers (they should stay on HostPapa)
- Do not delete any records you did not create unless instructed above (MX cleanup)

---

## Step 3: Set Up Google Workspace

1. Go to workspace.google.com and sign up
2. Use the domain alertenergy.net
3. Create your first user account (e.g. info@alertenergy.net or greg@alertenergy.net)
4. Google will ask you to verify domain ownership -- follow their instructions (usually adding a TXT record, which you do in HostPapa DNS)
5. Google will ask you to set up MX records -- these are already done in Step 2
6. Complete the setup wizard

### Accessing Email

- On phone: Open Gmail app > tap profile picture > Add another account > sign in with your @alertenergy.net credentials
- On computer: Go to mail.google.com and sign in, or add the account in Chrome
- No IMAP/SMTP setup needed if using Gmail apps

---

## Summary of All DNS Records

When complete, your HostPapa DNS should have these records:

| Type  | Host/Name         | Value                                | Purpose          |
|-------|--------------------|--------------------------------------|------------------|
| A     | @                  | 75.2.60.5                            | Website          |
| CNAME | www                | your-site-name.netlify.app           | Website (www)    |
| MX    | @                  | ASPMX.L.GOOGLE.COM (priority 1)     | Email            |
| MX    | @                  | ALT1.ASPMX.L.GOOGLE.COM (priority 5)| Email backup     |
| MX    | @                  | ALT2.ASPMX.L.GOOGLE.COM (priority 5)| Email backup     |
| MX    | @                  | ALT3.ASPMX.L.GOOGLE.COM (priority 10)| Email backup    |
| MX    | @                  | ALT4.ASPMX.L.GOOGLE.COM (priority 10)| Email backup    |
| TXT   | @                  | v=spf1 include:_spf.google.com ~all  | Email auth (SPF) |
| TXT   | google._domainkey  | (from Google Workspace setup)        | Email auth (DKIM)|

---

## Verification Checklist

After making all changes, wait 15-30 minutes, then check:

- [ ] Visit alertenergy.net -- should show the Alert Energy website
- [ ] Visit www.alertenergy.net -- should also show the website
- [ ] Check that Netlify shows SSL certificate as active (Site settings > Domain management)
- [ ] Send a test email TO info@alertenergy.net -- should arrive in Gmail
- [ ] Send a test email FROM info@alertenergy.net -- should arrive at the recipient without going to spam
- [ ] Check on phone -- Gmail app shows the business email account

---

## Troubleshooting

**Site not loading:** DNS can take up to 24 hours to fully propagate. Check back later. You can verify records at dnschecker.org.

**Email not working:** Double check all 5 MX records are added with correct priorities. Make sure old MX records were deleted first.

**SSL certificate error:** In Netlify dashboard, go to Domain management and click "Verify DNS" then "Provision certificate". This sometimes needs to be triggered manually after DNS changes.

**www works but root domain doesn't (or vice versa):** Make sure BOTH the A record and CNAME record are added.
