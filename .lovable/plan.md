# Rapid Padel — Marketplace Upgrade

Turning the current site into a working marketplace: real player profiles, applications and approvals, availability-based search, bookings, reviews, weekly drops with a countdown, and an admin area. The look and feel, branding, and existing pages stay as they are.

## Big picture

Right now players and drops are sample data written into the code — nothing can actually be created, approved, searched or booked. To make the journeys real, the site needs a proper backend (Lovable Cloud): accounts, stored profiles, and rules the site can enforce (like the R150 starter rate).

I'll build it in four stages so you can see progress and give feedback along the way.

## Stage 1 — Backend + accounts

- Turn on Lovable Cloud (database, logins, admin roles).
- Sign up / sign in, so a player profile belongs to a real person.
- Data stored for: players, provinces & areas/courts, availability by day and hour, rates, completed games, bookings, reviews, drops, drop products, notification sign-ups.
- Rules enforced server-side: only approved players are publicly visible; new players locked to R150 until 5 completed games; max R2,500.

## Stage 2 — Earn: profile creation and approval

- "Create Your Player Profile" with photo upload, name, province, areas/courts, skill level (Beginner / Intermediate / Advanced), playing style (Social/Fun, Defensive Wall, Tactical, Aggressive, All-Rounder), bio, rate, and a day-by-day hourly availability picker.
- Save as draft, then "Submit Player Profile" → confirmation: reviewed within 3 days.
- Statuses: Draft, Submitted, Under Review, Approved, Rejected.
- Player dashboard: status, games completed (e.g. 3/5), current rate, when rate editing unlocks.

## Stage 3 — Browse, profiles, bookings, reviews

- Browse Players filters: Province, Area/Court, Date, Time (real hourly availability), Skill level, Playing style, Price. "Distance" removed.
- Player cards: photo, name, skill, style, province, area/court, rate, rating.
- Player profile page: full details, availability, games completed, reviews, and a prominent "Book This Player".
- Booking request flow; after a completed game the customer can leave a 5-star rating and review, shown on the player's profile. "Remark Distance" removed.

## Stage 4 — Homepage, Drops, search, admin

- Homepage: clearer visual separation between cards and their copy, a header that stays clean and doesn't cover content on scroll, and five clear entry points — FIND, PLAY, EARN, SHOP, RAPID DROPS — plus Rapid Quality and Global Dropshipping (globe visual) blocks.
- "Your Bag" → "Your Cart" everywhere.
- Site-wide search across products, players, drops, categories and pages, linking straight to the item.
- Rapid Drops: "Featured Drops" → "THIS WEEK'S DROPS", live countdown to the drop end, drop codes (DROP 001), Get Notified sign-up. Browse/Search Drops removed.
- Admin area: review and approve/reject applications, manage profiles, games completed, rates, bookings, reviews, drops, drop products, drop dates, notifications, products and orders.
- Mobile/tablet checks on filters, profile creation, availability picker, countdown and cards; every link, button and form verified.

## Notes / things to confirm as we go

- Payments for bookings aren't in scope here — bookings will be requests/confirmations, not card payments, unless you want checkout added.
- Provinces are all nine SA provinces; I'll seed a starting list of areas/courts per province (Gauteng: Johannesburg, Pretoria, East Rand, West Rand, etc.) which you can extend from the admin area.
- The first admin account will be yours — I'll need the email address you want made admin.
