# FIRSTPLAY

**Buy music straight from the artist.** FIRSTPLAY lets artists sell their music directly to fans, with an automatic revenue split at checkout (artist 85%, platform 15%).

> This repo is a clickable **prototype**: demo artists, synthesised 30-second previews, and a simulated checkout. No real payments are taken.

## What you can try
- **Discover** – new releases and artists
- **Release page** – 30s previews, buy the album or single tracks, name-your-price releases
- **Checkout** – ZAR pricing, card / instant EFT / SnapScan options, live artist-vs-platform split
- **Library** – everything you bought, MP3 and FLAC downloads via private expiring links
- **Artist Studio** – sales, earnings, payout date, sales chart, and a form to publish a new release

State is saved in your browser (localStorage). Clear site data to reset the demo.

## Run locally
Open `index.html` in a browser, or `python3 -m http.server` in this folder.

## Path to a real product
- Next.js front end, Supabase (auth, Postgres, private storage)
- Paystack split payments / subaccounts (or PayFast) for ZAR and artist payouts
- Signed, expiring download URLs; automatic preview + MP3 generation from uploaded masters
- POPIA privacy policy, artist agreement, copyright takedown process
