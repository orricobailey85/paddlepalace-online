# RapidPadel Targeted Marketplace Upgrade

## Goal
Improve the existing RapidPadel site without changing its established green, black and white identity. Keep Rapid Dropped largely unchanged while strengthening the official product experience and turning Rapid Earn into a connected player marketplace.

## 1. RP Home and official products
- Keep the current homepage composition and motion.
- Replace the current multi-racket hero visual with the approved single green RapidPadel racket prototype, preserving its exact shape, colour and branding.
- Present the official RapidPadel mark on the racket strap rather than the current X-Pro strap treatment.
- Consolidate the existing trust/value content into a cleaner icon-led band covering Rapid Quality, Quality Guaranteed, Global Dropshipping, Fast Shipping, Secure Payments and Player Support.
- Fix the official products heading/supporting copy so it is fully visible, centred and responsive.
- Add premium icon-led category navigation for Rackets, Bags, Grips, Balls, Cleaning & Care, Accessories, Apparel and Performance Gear, wired to the existing product filtering rather than duplicating the shop.

## 2. Rapid Earn page
- Remove the entire “Your profile is your shopfront” block.
- Remove the standalone Rapid Rating block.
- Replace the current four-step explanation with a stronger six-step visual flow: Create Profile, Get Discovered, Accept Games, Play, Earn, Build Your Rating.
- Keep the current Rapid Earn hero, earnings and trust styling, adjusting only spacing and content needed for the new journey.

## 3. Player onboarding and verification
- Reorganise Create Your Player Profile into four clear steps:
  1. Personal Details: first name, surname, date of birth, mobile, email, province, city and profile photo.
  2. Player Information: level, style, preferred position, experience, games played context, availability and preferred times.
  3. Location & Courts: Province → City → Courts, revealing only relevant choices at each level.
  4. Verification: South African ID, mobile verification, email verification and profile-photo checks, with required and optional items clearly labelled.
- Remove the Application Status panel and Save Draft action completely.
- Keep submission and admin approval; profiles remain private until approved.
- Store verification details separately from public player data with owner/admin-only access. Public pages receive only safe verification status and profile fields.
- Validate South African ID format and all form data before saving. Show the ID masked after submission.
- Use the supplied administrator email `orricobailey85@gmail.com` for the first admin role when that account exists.

## 4. Location data model
- Extend the current Province → Area structure into Province → City → Court without breaking existing records.
- Seed practical starter cities and courts for the existing South African provinces, including Johannesburg and Cape Town examples.
- Update onboarding, browsing, cards and profile pages to use the same hierarchy.

## 5. Player discovery, reputation and booking offers
- Keep Browse Players as the approved-player directory and add hierarchical Province → City → Court filters.
- Add filters for level, style, availability, price, rating and games played.
- Keep R500 as the initial browse maximum while allowing a customer-entered offer amount.
- Add preferred position, games completed, verified status and experience-based player level to cards/profiles without overcrowding them.
- Calculate marketplace reputation from completed games plus verified post-game reviews; players cannot manually set it.
- Change “Book this player” into an offer flow: customer selects court/date/time, enters an offer and sends it as pending.
- Add a signed-in player bookings view where incoming offers can be accepted or declined, and confirmed games can be completed.
- Keep completed games as the source of games completed, experience level and rating progression.

## 6. Backend rules and safety
- Add the new player, city/court, verification and offer fields through a reviewed database migration.
- Preserve row-level privacy: public users see only approved safe profile data; applicants see their own application; admins review verification; customers and players see only bookings involving them.
- Enforce offer bounds, booking state transitions, starter-rate rules and completed-game counters in the backend, not only on screen.
- Keep reviews limited to completed games.

## 7. Verification
- Check Home, RapidPadel Products, Rapid Dropped, Rapid Earn, onboarding, Browse Players, profile/offer flow and player booking decisions on desktop and mobile.
- Verify text wrapping, category controls, hierarchy selectors, photo upload, validation, navigation and all booking state changes.
- Confirm no build, browser-console or runtime errors remain.

## Technical notes
- Reuse the current TanStack routes, shared controls, marketplace helpers and Lovable Cloud tables.
- Extend the current `players`, `bookings`, `provinces` and location relationships instead of creating a parallel marketplace.
- Keep the current visual tokens and imagery; only the approved single-racket prototype is used for the updated hero product visual.
- Mobile/email verification in this phase records verified states through account confirmation and admin review; external SMS/identity-provider automation can be connected later without changing the profile model.
