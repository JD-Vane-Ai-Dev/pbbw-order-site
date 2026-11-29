# Palm Beach's Best Wings — Ordering Site

High-converting, mobile-first food truck ordering website for Palm Beach's Best Wings (PBBW).

Matches the reference screenshot aesthetic: warm street-cream background, bold dark-bordered cards, flame-orange CTAs, condensed headlines, and a clean sticky cart bar.

## Features
- Live food truck tracker bar (open / closed / sold-out states)
- Exact real menu + pricing
- Slide-up customization drawer with wing flavors, lemonade flavors, and combo upsell
- Weekly schedule with auto-highlight of today
- No-code owner control panel (live status, address, prep time, announcement)
- Delivery / Pickup checkout with name + phone

## Owner Shortcut
- Tap the top-left PBBW logo **5 times** quickly, **or**
- Tap the tiny lock icon in the bottom-right footer

**Default PIN: `1234`**

Changes persist in `localStorage` and update the live tracker, schedule card, and checkout immediately.

## Run Locally
```bash
npx serve .
# or
python3 -m http.server 8080
```
Then open `http://localhost:3000` (or 8080) on your phone.

## Deploy
Drop the folder on Netlify, Vercel, or any static host. No build step required.

## Menu Source
Prices and flavors match the current PBBW menu as provided (combos, wings by count, fries, regular/flavored lemonade).
