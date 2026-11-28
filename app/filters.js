/* DealSieve filter, sort and signal logic.
   Kept apart from rendering so the rules for "what counts as a good deal"
   live in exactly one place. */

const SIGNAL_WEIGHT = {
  "TRUE LOW": 300,
  "STRONG DEAL": 200,
  "ROUTINE SALE": 100
};

/* Discount worked out from the two prices, so a stored pct can never drift
   away from what the card shows. */
function dealDiscount(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

/* Ranking for "Best true deals first": the honesty signal matters most,
   then the size of the cut, then the lower sale price. */
function rankDeal(deal) {
  const base = SIGNAL_WEIGHT[deal.signal] || 0;
  return base + dealDiscount(deal) * 10 - Math.min(deal.sale, 9999) / 10000;
}

function dealMatches(deal, state) {
  if (state.q) {
    const needle = state.q.trim().toLowerCase();
    const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
    if (!hay.includes(needle)) return false;
  }
  if (state.category && state.category !== "All" && deal.category !== state.category) {
    return false;
  }
  if (state.store && state.store !== "All" && deal.store !== state.store) {
    return false;
  }
  if (state.minPct && dealDiscount(deal) < state.minPct) return false;
  return true;
}

function applyFilters(deals, state) {
  return deals.filter(function (deal) { return dealMatches(deal, state); });
}

function sortDeals(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === "pct") {
    list.sort(function (a, b) { return dealDiscount(b) - dealDiscount(a); });
  } else if (sortKey === "price") {
    list.sort(function (a, b) { return a.sale - b.sale; });
  } else if (sortKey === "newest") {
    /* Day first, then time: five records were re-checked on 29 Nov at
       00:03/00:15, which sorts after 27 Nov 13:21 as a bare "HH:MM"
       string. All checks fall in 27–29 Nov 2026, one month, so the
       "day + time" string orders the same as real time. Records without
       checkedDay were checked on CHECK_DAY (27 Nov 2026); filters.js
       runs standalone in tests too, so fall back to that date here. */
    var fallbackDay = "27 Nov 2026";
    var dayOf = function (deal) {
      return deal.checkedDay || (typeof CHECK_DAY !== "undefined" ? CHECK_DAY : fallbackDay);
    };
    list.sort(function (a, b) {
      var ka = dayOf(a) + " " + a.checkedAt;
      var kb = dayOf(b) + " " + b.checkedAt;
      if (ka !== kb) return ka < kb ? 1 : -1;
      return rankDeal(b) - rankDeal(a);
    });
  } else {
    list.sort(function (a, b) {
      const byRank = rankDeal(b) - rankDeal(a);
      if (byRank !== 0) return byRank;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
  }
  return list;
}

/* Other stores carrying the same product (same "group"), cheapest first. */
function sameProductElsewhere(deal, deals) {
  if (!deal.group) return [];
  return deals
    .filter(function (other) { return other.group === deal.group && other.id !== deal.id; })
    .sort(function (a, b) { return a.sale - b.sale; });
}

function distinctValues(deals, field) {
  const seen = [];
  deals.forEach(function (deal) {
    if (seen.indexOf(deal[field]) === -1) seen.push(deal[field]);
  });
  return seen.sort();
}

/* How many deals carry each honesty signal, for the header summary. */
function countBySignal(deals) {
  const counts = { "TRUE LOW": 0, "STRONG DEAL": 0, "ROUTINE SALE": 0 };
  deals.forEach(function (deal) {
    if (counts[deal.signal] !== undefined) counts[deal.signal] += 1;
  });
  return counts;
}
