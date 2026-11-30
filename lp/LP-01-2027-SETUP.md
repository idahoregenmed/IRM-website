# LP-01-2027 setup (January 2027 Foothills Living)

Draft page only. Do not merge or publish until Dr. Walton approves.
The December page `/consult` and its HighLevel form `aivRUDSRUq61NCbSzgZV` must stay untouched.

## Page

- URL: `/lp/01-2027`
- Files: `lp/01-2027.html`, `lp/01-2027.css`, `lp/01-2027.js`, `api/lp-01-2027.js`
- Assets: `assets/lp-01-2027-typing.jpg`, `assets/irm-logo-navy.png`, `assets/irm-logo-white.png`
- QR (after go-live): `https://idahoregenmed.com/lp/01-2027?utm_source=print&utm_medium=qr&utm_campaign=lp-01-2027`
- Meta: `noindex, nofollow`
- Native form posts to `/api/lp-01-2027` (not `/api/lead`). Uses the same HighLevel env vars as `/api/lead` (`HL_PRIVATE_TOKEN`, `HL_LOCATION_ID`). Optional dedicated webhook: `HL_WEBHOOK_URL_LP_01_2027` (does not use the shared `HL_WEBHOOK_URL`).

## HighLevel form — must be created manually

The HighLevel API can list forms but cannot create them. Do **not** edit the December form.

1. In HighLevel, open **Sites → Forms**.
2. Open **Skier Ad Consultation Form** (`aivRUDSRUq61NCbSzgZV`).
3. **Duplicate / copy** it. Do not change the original.
4. Rename the copy **LP-01-2027**.
5. Keep first name, last name, phone, email, and the same SMS/email consent wording: *“By submitting, you agree to be contacted by Idaho Regenerative Medicine by text or email about your request. Message and data rates may apply. Reply STOP to opt out.”*
6. Add an optional short-text field: **What’s going on? (optional)**.
7. Apply tag **lp-01-2027** (already created, id `ma1LRgUBP5WlkmGyTqTb`).
8. Publish the form and copy the LeadConnector embed iframe.
9. Replace the placeholder inside `<template id="hl-fallback">` in `lp/01-2027.html` with that iframe (keep UTM query passthrough on the iframe `src`).

## Tags and workflows

- New tag created via API: **lp-01-2027** (`ma1LRgUBP5WlkmGyTqTb`). HighLevel stores tag names lowercase.
- Native form also applies existing consent tags (`sms-consent` / `no-sms-consent`) and UTM tags (`src:`, `medium:`, `campaign:`) the same way `/consult` does. It does **not** apply `skier-ad` or `consult-landing-page`.
- No published workflow is clearly tied by name to the December consult form or `skier-ad` tag. Recommended: add a **new** workflow (or a new trigger) for tag `lp-01-2027`. Do not edit existing workflows to do this unless staff choose to.

## Naming scheme

Pattern: `LP-MM-YYYY`. A second page in the same month gets a letter suffix (`LP-01-2027-B`). The one-page scheme PDF is `IRM_Landing_Page_Naming_Scheme.pdf` (delivered with the January ad files).
