<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Architecture rules

- Store commerce (products, cart, checkout, orders) stays in Shopify; never mirror catalog/orders into the database — one source of truth.
- Rapid Earn (players, bookings, reviews, wallet ledger, notifications, reports, audit) lives in Lovable Cloud; booking side effects (notifications, ledger, audit) run in DB triggers so they can't be skipped by clients.
- Wallet balances derive from `wallet_ledger` rows only; payouts stay "not set up" until a payment provider is configured.
- Customer orders are read live from Shopify by the user's verified login email; payouts use Stripe-hosted Express onboarding so no bank data touches our DB.
