# DealHound · Black Friday Deal Finder 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/luthfi130502/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/luthfi130502/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHound is a Black Friday 2026 deal finder: 25 real deals at Amazon, Best Buy, Walmart, Target and Kate Spade Outlet, each checked by hand on Black Friday itself (27 Nov 2026) in a deals source that names the store. Every deal shows its product, store, sale price, usual price, discount, a link to the product at that store, when the price was checked, and an honest signal — **New low**, **Strong price** or **Routine sale** — with the evidence behind the call.

The board has live search, filters by category, store and minimum discount, sorting by discount, saving, price or signal, a “Biggest drops” hero, a countdown to the end of the sale (Cyber Monday, 30 Nov), a page for every deal with similar deals, and a watchlist saved in the browser. It is plain static files under `app/` — no build step, no network requests, works on desktop and on a phone.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. `main.ts` packages the site for the make.fun grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Each price was read on 27 Nov 2026 in one of these sources, named on the deal's own page: Yahoo Shopping's Black Friday live blog (updated 22 Nov 2026), Tom's Guide and TechRadar live deal trackers (20–21 Nov 2026), Best Buy's Black Friday release (17 Nov 2026), 9to5Toys (23 Nov 2026), and Benzinga's Black Friday tech deals (27 Nov 2026). Prices can move — the store link is the final word.

---

<sub>Entered on [make.fun](https://make.fun/?ref=8jrtwwp0&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
