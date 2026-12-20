# True Colors by Kat — truecolorsbykat.lu

Website and booking system for Katerina, Color Analyst in Luxembourg (Instagram: @truecolorsbykat).

- **Public site** (French and English): home, services, news/blog with photos and videos, online booking with full payment by Stripe, discount codes, legal notice and privacy policy (GDPR).
- **Katerina's area** (`/admin`): appointments, clients (with their season and private notes), invoices (automatic and manual, gap-free numbering), discount codes, news posts with photo and video uploads, services and prices, opening hours and time off, business settings.

Step-by-step go-live guide, in French: [MISE-EN-LIGNE.md](MISE-EN-LIGNE.md).

## Technical stack

| Part | Tool | Cost |
|---|---|---|
| Site and server | Next.js 16, hosted on Vercel (Hobby) | free |
| Database and file storage | Supabase (free plan) | free |
| Payments | Stripe Checkout | per payment only |
| Booking e-mails | Resend (optional) | free up to 3,000 a month |

## Development

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

The database is created by running `supabase/schema.sql` in Supabase's SQL editor.

## How a booking works

1. The client chooses a service and a free time (`/api/slots` computes free times from opening hours, time off and existing bookings, in Luxembourg time).
2. `/api/checkout` saves a *pending* booking, which holds the slot for 30 minutes, and opens Stripe's payment page.
3. Stripe calls `/api/stripe/webhook` once payment succeeds. The booking is confirmed, the discount code use is counted, the invoice is created and the confirmation e-mails are sent.
4. If the client cancels payment, or the Stripe session expires, the slot is freed.
