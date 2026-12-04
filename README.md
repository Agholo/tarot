# The Pictorial Key to the Tarot

A small site for A. E. Waite's _The Pictorial Key to the Tarot_ (1910): all seventy-eight cards
with his divinatory meanings, and eight ways of laying out a reading.

Built with React 19, TypeScript, Vite and React Router. Styling is plain CSS with design tokens in
`src/styles/global.css`; fonts (Cinzel, EB Garamond) are self-hosted through Fontsource.

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and build to dist/
npm run lint
```

## Google Analytics

Analytics is off until a GA4 measurement ID is set. Copy `.env.example` to `.env.production`
(built site only) or `.env.local` (development too) and fill it in:

```
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

Every `.env` file except `.env.example` is ignored by git, so the ID is not in the repository.
Where the site is built for production (a host or CI), set `VITE_GA_MEASUREMENT_ID` as an
environment variable for the build; a build without it has no analytics and no banner.

Analytics runs only with the visitor's consent. On a first visit a banner asks; until they accept,
the Google tag is not loaded and no cookie is set. The choice is kept in `localStorage`
(`analytics-consent`) and can be changed from "Cookie settings" in the footer; declining after
accepting stops tracking and removes the `_ga` cookies. Without a measurement ID there is no banner.

Once accepted, the app sends a `page_view` on every route change, plus three events: `filter_cards` (`suit`),
`select_reading_method` (`method`) and `deal_reading` (`method`). Everything goes through
`src/lib/analytics.ts`; use `trackEvent` from there to add more.

In the GA property, open Admin › Data streams › your stream › Enhanced measurement › Page views
and turn off "Page changes based on browser history events", or route changes are counted twice.

## The AI verdict

The Reading page can have the whole spread read together by an AI model. It is off until
`VITE_VERDICT_URL` points at the Worker in `worker/`, a small Cloudflare Worker that calls
Workers AI. The site is static, so the Worker is what keeps the model behind an address you control.

One-time setup, with a free Cloudflare account:

```bash
npx wrangler login       # opens the browser to sign in
npm run worker:deploy    # prints the Worker's address
```

Put that address in `.env.production` as `VITE_VERDICT_URL=...`, then `npm run deploy`.

How it behaves:

- The browser sends only the method, the question and which cards fell where. The Worker looks up
  the card names, places and Waite's meanings itself (it imports `src/data` and `src/lib/reading.ts`),
  so it cannot be used to send arbitrary prompts. Redeploy the Worker if those files change.
- It answers only the sites listed in `ALLOWED_ORIGINS` in `worker/wrangler.jsonc`, and allows one
  visitor ten verdicts a minute. Add your domain there if the site moves.
- The free plan gives 10,000 Neurons a day, shared by all visitors: a few hundred verdicts with the
  default model (`MODEL` in `worker/wrangler.jsonc`). When it runs out, the page says the verdict is
  unavailable and the reading itself carries on working. The allowance resets at 00:00 UTC.
- The question leaves the browser only when a visitor presses "Give the verdict", and the page
  says so. It is never sent to Analytics.

`npm run worker:dev` runs the Worker locally; it still uses your Cloudflare account for the model.

## Pages

| Route        | Page                                                              |
| ------------ | ----------------------------------------------------------------- |
| `/`          | Home                                                              |
| `/cards`     | The card library; `?suit=wands` (or any group) filters it         |
| `/cards/:id` | One card, e.g. `/cards/the-magician`                              |
| `/reading`   | A reading: choose a method, shuffle and deal, select cards to read |

## Where things live

```
public/cards/          the 78 card pictures, named by card id
src/data/cards.ts      every card: name, group, key words, upright and reversed meanings
src/data/cardDetails.tsx  the longer account of a card (Waite's description, symbols)
src/lib/reading.ts     the reading methods, spreads and dealing
src/lib/verdict.ts     the request for the AI verdict
worker/                the Cloudflare Worker that writes the verdict
src/pages/             one component and stylesheet per page
src/components/        layout (header, footer) and the card tile
```

Only The Magician has a longer account so far. To give another card one, add an entry to
`cardDetails` keyed by its id; a card without an entry shows its divinatory meanings only.

## Deploying

The site is on GitHub Pages at <https://agholo.github.io/tarot/>. To publish the current code:

```bash
npm run deploy
```

This builds the site for the `/tarot/` path and replaces the `gh-pages` branch with the result
(`scripts/deploy.sh`). The build runs on your machine, so it uses the measurement ID from your
local `.env.production`. Pages has no rewrite rules, so the script also publishes the app as
`404.html`; that is what makes a direct link such as `/tarot/cards/the-magician` load.

On any other host, serve `index.html` for every route (single-page app fallback). If the site is
not at the root of its domain, build with `vite build --base=/your-path/`.
