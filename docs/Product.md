# Product

## Business Context

Alert Energy is an energy consulting firm founded in 2014, serving utilities, engineering firms, and building owners across North America. The firm specializes in building energy services including M&V, regulated benchmarking, energy auditing, and commissioning.

## Website Purpose

The website serves as the primary lead generation tool for Alert Energy's "compliance wedge" marketing strategy: lead with regulated benchmarking as a specific, urgent service, then expand clients into the full lifecycle offering.

## Target Audience

**Primary:** Building owners who need help with regulated energy benchmarking in five cities with upcoming compliance deadlines:

| City | Deadline | Regulation |
|------|----------|------------|
| Washington, D.C. | May 1, 2026 | BEPS |
| Chicago, IL | June 1, 2026 | Energy Benchmarking Ordinance (Ch. 18-4) |
| Denver, CO | June 1, 2026 | Energize Denver |
| Vancouver, BC | June 1, 2026 | Building Benchmark BC |
| Toronto, ON | July 1, 2026 | EWRB / EGPS |

**Secondary:** Utilities and engineering firms seeking energy consulting partners.

## Key Positioning

- "Benchmarking is a requirement. Accuracy is an investment."
- "Optimizing Energy Since 2014"
- M&V experts who apply IPMVP standards (not a low-cost data entry service)
- Institutional-grade precision (Westfield, Macy's, Mandarin Oriental) available to all building owners
- City-specific expertise, not one-size-fits-all

## Notable Clients

- Westfield Properties (multi-property portfolio energy compliance)
- Macy's (enterprise-scale energy accounting and benchmarking)
- Mandarin Oriental Hotels (premium hospitality energy management)

## Phased Roadmap

### Phase 1 -- Launch (Current)
- 5-page static site: Home, Services, Benchmarking, About, Contact
- Dynamic compliance deadline countdown
- Two-step contact flow: intake form + Calendly scheduling
- Netlify Forms for email notifications to gb@alertenergy.net
- Google Sheets integration for intake form logging
- Deploy to Netlify at alertenergy.net

### Phase 2 -- Expand (4-6 weeks post-launch)
- City-specific landing pages: `/dc`, `/chicago`, `/denver`, `/vancouver`, `/toronto`
- Blog/insights section using Astro content collections
- Case studies page (pending client approval)
- Real brand assets (logo, finalized color palette)

### Phase 3 -- Grow (As business develops)
- Compliance Risk Scorecard (interactive lead-gen tool)
- Client portal for filing status tracking
- Resource library with downloadable guides

## Content Guidelines

- No em dashes -- use double hyphens or rewrite
- Use "we" voice (not "they" or "the firm")
- Warm, approachable tone (not stiff corporate)
- "Energy Management Partners" not just "Energy Partners"
- Reference client names near CTAs for trust signals
- City-specific content should demonstrate local knowledge
- Technical terms (M&V, IPMVP, BEPS, EWRB, EGPS) used but briefly explained
- Connect benchmarking back to broader value: "first step in understanding your building's energy health"
- Keep city references generic ("cities across NA") not specific list
- Include "data verification" alongside "filing" in service descriptions

## Lead Capture Strategy

Two-step integrated flow:
1. **Intake form** -- Structured lead info (name, email, phone, company, city, building size, compliance status, message) submitted via Netlify Forms. Data emailed to Gregory and logged to Google Sheets.
2. **Calendly scheduling** -- Inline embedded widget for 30-minute intro calls. Pre-filled with form data (name, email). Calendar invites sent to both parties automatically.

### Intake Data Tracking

All form submissions are logged to a Google Sheet ("Alert Energy - Intake Forms") with columns:
Timestamp, Full Name, Email, Phone, Company/Property, Building Location, Building Size, Compliance Status, Message, Calendly Booked, Notes

Gregory can review leads in the Google Sheet before calls, or via the email notifications.
