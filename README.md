# Ayan Tech Cricket Club website

The official website for Ayan Tech Cricket Club. Supporters can find the next fixture, the latest result, the squad and club news. Prospective players can read how to join and send an inquiry.

Built with Next.js 16 (App Router, TypeScript, Cache Components), plain CSS with design tokens, and typed content files. It has no database, CMS or third-party runtime dependencies.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Requires Node.js 20.9 or later.

## Editing club content

All content lives in `src/content/`, kept apart from the page code:

| File | What it holds |
| --- | --- |
| `src/content/club.ts` | Club name, time zone, contact details and verified social links |
| `src/content/production/index.ts` | **Real** fixtures, results, players, articles, and the club story, ground and leadership |
| `src/content/sample/index.ts` | Clearly marked sample data, used only for previews |
| `src/content/types.ts` | The content model, with comments on every field |

The site uses sample data until you set `CONTENT_SOURCE=production`. While sample data is live, the footer shows "Preview: sample data" and `robots.txt` keeps search engines out. Switching to `CONTENT_SOURCE=production` opens the site to search engines.

The type checker (`npm run typecheck`) catches a missing or misspelt field before you publish.

### Matches

```ts
{
  slug: "2027-01-10-northfield-cc",          // unique, used in the URL
  opponent: { name: "Northfield CC", abbreviation: "NF" },
  startsAt: "2027-01-10T14:30:00+06:00",     // always include the club's UTC offset
  status: "scheduled",                         // scheduled | completed | postponed | cancelled | abandoned
  format: "T20",
  competition: "League match",
  venue: "Club home ground",
}
```

- **Next fixture** is the earliest `scheduled` match. A match stays as the next fixture for 8 hours after its start (`MATCH_DAY_WINDOW_MS` in `src/lib/matches.ts`), so match-day visitors still see it. Postponed matches are listed under Upcoming but are never shown as the next fixture. When a postponed match gets a new date, update `startsAt` and set `status` back to `scheduled`.
- **Latest result** is the most recent `completed` match.
- **Scores:** add `innings` with `runs`, `wickets` and `legalBalls`. Overs are worked out from the ball count: 112 legal balls displays as `18.4 ov`. Enter the official result wording in `result` exactly as given ("Ayan Tech won by 6 wickets (8 balls remaining)", "Match tied", "No result", and so on). Wording is never generated.
- The **scorecard** appears only when an innings has `batting` or `bowling` rows.
- Use `statusNote` to explain a postponed, cancelled or abandoned match.
- There is no "Live" state. Adding one needs a live-score integration, which is a separate feature.

### Players and news

Optional fields (`jerseyNumber`, `photo`, `battingStyle`, `bowlingStyle`, `bio`, `stats`) can be left out, and the layout adjusts. Players without a photo get a branded crest card. Put photos in `public/players/` and give their real `width`, `height` and descriptive `alt` text. Only add statistics the club has verified.

Articles take a `date` (`YYYY-MM-DD`), a `summary` and `body` paragraphs. `image` is optional.

### Time zone

Every match date and time is shown in `club.timeZone` (currently `Asia/Dhaka`, labelled "Dhaka time"). **Confirm this with the club before launch.**

## Environment variables

Copy `.env.example` to `.env.local` for local work, or set these with your host.

| Variable | Required | Purpose |
| --- | --- | --- |
| `CONTENT_SOURCE` | For launch | `production` serves real content. Anything else serves sample data. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Overrides `club.siteUrl` (currently `https://ayantech-cricket.vercel.app`) for canonical URLs, the sitemap and social previews. Set it if you move to a custom domain. |
| `INQUIRY_WEBHOOK_URL` | To receive form messages | The form POSTs JSON here (`name`, `method`, `contact`, `message`, `submissionId`, `submittedAt`). Without it the form stays in **preview mode**: it validates, but tells the visitor clearly that nothing was sent. |
| `INQUIRY_WEBHOOK_SECRET` | Optional | Sent as `Authorization: Bearer …` to the webhook. |
| `CLOCK_OVERRIDE` | Testing only | Pins "now" to an ISO date-time. Never set it in production. |

`CONTENT_SOURCE`, `NEXT_PUBLIC_SITE_URL` and `INQUIRY_WEBHOOK_URL` are read at build time, so rebuild after you change them. The form's delivery also reads `INQUIRY_WEBHOOK_URL` at request time.

### Membership form

The form asks for name, preferred contact method (email, phone or WhatsApp), the matching contact detail, and a message. It is validated on the server. While a message is sending, the button is disabled. Each submission carries an id, so if the browser sends the same message twice, the server delivers it only once. A hidden honeypot field filters simple spam bots. "Message received" appears only after the webhook answers successfully.

The webhook can be any endpoint that accepts a JSON POST: a form service, a Zapier or Make hook, a Google Apps Script, or the club's own API. **A delivery destination still needs to be agreed.**

## Brand assets

- `public/brand/crest.png`: the approved crest (web size). The full-size original is in `design/brand/crest-original.png`.
- `src/app/favicon.ico`, `src/app/icon.svg`, `src/app/apple-icon.png`: a simplified mark made from the crest (navy shield, gold edge, red ball with ivory seam). The full crest isn't readable at 16 px. **This mark needs the club's sign-off.** Source and previews are in `design/brand/`.
- `src/app/opengraph-image.png`: the 1200×630 social sharing image.
- `design/design-tokens.json`: colours sampled from the crest, type and spacing. `src/styles/tokens.css` mirrors these values.

Approved design reference (Phase 1 prototype): https://claude.ai/artifact/8AnEGtngkj5N7CsaEGHwPF

## Testing

```bash
npm run lint
npm run typecheck
npm test                      # unit tests: overs, scores, next fixture and latest result (including around midnight in Dhaka), dates, form validation
npm run test:e2e:build        # builds three variants: sample, "no fixture scheduled", and empty content with a mock form endpoint
npm run test:e2e              # browser tests: journeys, statuses, filters, mobile menu, form states, empty states, icons, no overflow at 360/390/768/1024/1440 px
```

The browser tests use the preinstalled Playwright Chromium. Elsewhere, run `npx playwright install chromium` once.

## Deployment

Any Node.js host that runs `next start` works, including Vercel. On Vercel:

1. Import the repository.
2. Set `CONTENT_SOURCE=production` and (once agreed) `INQUIRY_WEBHOOK_URL`. Set `NEXT_PUBLIC_SITE_URL` only for a custom domain.
3. Deploy.

Pages are pre-rendered. Pages that depend on the current time (home, matches, match detail) refresh every minute.

Launch checklist:

- [ ] Real fixtures, results, squad and articles in `src/content/production/`
- [ ] Club story, home ground and leadership
- [ ] Contact email, phone or WhatsApp, and social links in `src/content/club.ts`
- [ ] Time zone confirmed
- [ ] Form delivery destination (`INQUIRY_WEBHOOK_URL`)
- [x] Live at https://ayantech-cricket.vercel.app (set `NEXT_PUBLIC_SITE_URL` if a custom domain is added)
- [ ] Favicon mark approved
- [ ] Player and club photos (optional)

## Out of scope for this build

E-commerce, member accounts, an admin dashboard, paid memberships and live-score integrations. Each needs separate approval.
