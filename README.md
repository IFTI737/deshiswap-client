# DeshiSwap Client

Website of **DeshiSwap**, a community marketplace where people in Bangladesh buy and sell pre-owned goods.
Its purpose is to make second-hand trading safe: admins check sellers and listings, and buyers pay online.
Built for Programming Hero Assignment 10, category 0004 (Bechedaw.com), renamed to DeshiSwap with permission.

- Live website: _added after deployment_
- Live API: _added after deployment_
- Client repository: https://github.com/IFTI737/deshiswap-client
- Server repository: https://github.com/IFTI737/deshiswap-server

## Test accounts

`npm run seed` in the server project creates one account per role. The password is the `SEED_PASSWORD` you choose.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@deshiswap.com | _added after deployment_ |
| Seller | seller@deshiswap.com | _added after deployment_ |
| Buyer | buyer@deshiswap.com | _added after deployment_ |

Stripe runs in test mode. Pay with card `4242 4242 4242 4242`, any future date and any CVC.

## Features

- Register as a buyer or a seller with email and password. Google login appears when its keys are set
- Browse listings with search, category, condition, price and location filters, sorting and pagination
- **DeshiSwap Assistant**: an AI chat that understands English, Bangla and Banglish and recommends real listings as cards
- Wishlist, Stripe checkout, order tracking, refund requests, reviews and PDF receipts
- Sellers upload an NID, wait for approval, then manage listings and shipments
- Admins manage users, sellers, listings, categories, orders, transactions and reviews
- Charts and totals on every dashboard, and notifications in the header
- Protected pages for each role. A page reload keeps you logged in and on the same page
- Works on phones, tablets and computers

## Tech and npm packages

Next.js (App Router), React, TypeScript, Tailwind CSS, `better-auth`, `mongodb`, `@base-ui/react`, `cn`,
`class-variance-authority`, `lucide-react`, `motion`, `recharts`, `sonner`, `jspdf`, `server-only`, `@fontsource-variable/*`

## Run it locally

```bash
npm install
cp .env.example .env.local    # then fill in the values
npm run dev                   # http://localhost:3000
```

Start the server project as well.

## Environment variables

`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DB_URI`, `NEXT_PUBLIC_API_URL`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_CONTACT_EMAIL`

Each one is explained in `.env.example`. Real values stay in `.env.local`, which is never committed.

## Folders

| Folder | What is inside |
| --- | --- |
| `app` | Pages and layouts |
| `components` | Parts of the pages, grouped by topic |
| `lib` | Login setup, API helpers, formatting and validation |
