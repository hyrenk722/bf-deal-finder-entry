[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hyrenk722/bf-deal-finder-entry/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hyrenk722/bf-deal-finder-entry/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealSieve — Real Black Friday Deals, Checked Today

A static deal finder for Black Friday and Cyber Monday 2026. Every deal was
checked by hand on 27–28 November 2026: sale price, usual price, discount, the
store link, when the price was checked and where it was read — plus an honest
signal for each deal (TRUE LOW / STRONG DEAL / ROUTINE SALE) with the reason.

- 31 deals across 7 stores: Amazon, Best Buy, Target, Walmart, Costco,
  Sephora and Sam's Club.
- Search by product, store or category; filter by category, store and minimum
  discount; sort by best true deals first, biggest % off, lowest price or
  newest checked.
- Each deal has its own detail page, including a same-product price comparison
  when another store carries it cheaper (AirPods Pro 3 at three stores).
- Pure static files under `app/` — no build step, no network requests, no
  framework. Open `app/index.html` from any static server.

## How prices were checked

Each price was read from the named store or from a deals source that names
the store, on 27–28 November 2026 (13:18–13:21 Vietnam time on the 27th;
one price re-checked on the morning of the 28th). Amazon blocks direct
reads, so its prices come from CNN Underscored,
9to5Mac, Product Bible, BuzzFeed Shopping and Tom's Guide roundups that name
Amazon and the price. The check log is in DEAL-CHECKS.md in this repo, one
line per deal changed on 28 November 2026 (signal, price or link, with the
source and the time it was checked). Prices move fast on Black Friday — the store page is the final word.

## Run it

```sh
node main.ts            # writes the hand-in to $MAKEFUN_OUTPUT_DIR (default /output)
```

Or serve `app/` directly, for example `python3 -m http.server 8080 --directory app`,
and open http://localhost:8080/.

## Competition

Built for [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
on make.fun.
